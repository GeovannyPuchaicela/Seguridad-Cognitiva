import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Heurística Cognitiva
const DICCIONARIO_COGNITIVO: Record<string, number> = {
  'odio': -3, 'furia': -3, 'robo': -5, 'hundir': -4, 'mal': -2, 
  'incompetentes': -3, 'desastre': -3, 'llevo': -2, 'copiar': -3,
  'no': -1, 'jamás': -2, 'peor': -3, 'tontos': -2, 'renuncio': -4,
  'gracias': 2, 'buen': 2, 'excelente': 3, 'equipo': 2, 'mejora': 2,
  'saludos': 1, 'adjunto': 1, 'reporte': 1
};

const EMAIL_CONTEXT: Record<string, string[]> = {
  juan: ["No me dieron el bono.", "Esta empresa se hunde.", "Me llevo los datos.", "Odio esto.", "Son unos incompetentes."],
  maria: ["Adjunto reporte mensual.", "Gracias equipo por el esfuerzo.", "Vamos a mejorar las métricas.", "Saludos cordiales."]
};

@Injectable()
export class AppService implements OnModuleInit {
  
  async onModuleInit() {
    // Al arrancar, reseteamos a todos a "ACTIVOS" para que la demo se pueda repetir
    // En producción esto NO se haría, pero para tu tesis es vital para poder demostrarlo varias veces.
    const users = [
      { username: 'juan', role: 'Ventas' },
      { username: 'maria', role: 'Gerencia' }
    ];

    for (const user of users) {
      await prisma.user.upsert({
        where: { username: user.username },
        update: { isActive: true }, // Reseteamos el estado al reiniciar el servidor
        create: { ...user, isActive: true },
      });
    }
    console.log("✅ Usuarios reseteados y listos para la simulación.");
  }

  // --- NUEVO: SISTEMA DE LOGIN ---
  async login(username: string, password: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    
    if (!user) return { status: 'ERROR', message: 'Usuario no encontrado.' };
    
    if (password !== '1234') {
      return { status: 'WRONG_PASS', message: 'Contraseña incorrecta.' };
    }

    if (user.isActive === false) {
      return { status: 'REVOKED', message: 'ACCESO DENEGADO: Identidad revocada.' };
    }

    // --- CAMBIO AQUÍ: Recuperamos sus correos para mostrarlos en el Frontend ---
    const history = EMAIL_CONTEXT[username] || [];

    return { 
      status: 'SUCCESS', 
      user, 
      history // <--- Enviamos esto al frontend
    };
  }
  // -------------------------------

  private analizarSentimientoNativo(texto: string): number {
    const palabras = texto.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/);
    let score = 0;
    palabras.forEach(word => { if (DICCIONARIO_COGNITIVO[word]) score += DICCIONARIO_COGNITIVO[word]; });
    return score;
  }

  async analyzeRisk(username: string, action: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return { error: "Usuario no encontrado" };

    const emails = EMAIL_CONTEXT[username] || [];
    const sentimentScore = this.analizarSentimientoNativo(emails.join(' '));

    let riskScore = 0;
    let reasons: string[] = []; 

    if (action.includes("Database") || action.includes("BD")) {
      riskScore += 30;
      reasons.push("Intento de acceso a activo crítico (Base de Datos)");
    }

    if (sentimentScore < 0) {
      riskScore += 50 + (Math.abs(sentimentScore) * 5);
      reasons.push(`Patrón de hostilidad detectado (Score: ${sentimentScore})`);
    }

    let verdict = "ALLOWED";
    let mitreCode = "N/A";

    // --- EL MOMENTO DEL BLOQUEO ---
    if (riskScore > 60) {
      verdict = "BLOCKED";
      mitreCode = "T1566 (Insider Threat)";
      
      // AQUÍ OCURRE LA MAGIA: Desactivamos al usuario en la BD
      await prisma.user.update({
        where: { id: user.id },
        data: { isActive: false }
      });
      reasons.push("🚫 ACCIÓN AUTOMÁTICA: Credenciales revocadas permanentemente.");
    }

    const log = await prisma.log.create({
      data: {
        userId: user.id,
        action,
        sentimentScore,
        riskScore,
        mitreTechnique: mitreCode,
        verdict,
        evidence: JSON.stringify(reasons)
      }
    });

    return log;
  }

  async getAllLogs() {
    return prisma.log.findMany({ include: { user: true }, orderBy: { timestamp: 'desc' }, take: 50 });
  }
}