"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';
import { AlertTriangle, CheckCircle, Shield, RefreshCw } from 'lucide-react';

export default function AdminSOC() {
  const [logs, setLogs] = useState<any[]>([]);

  // Función para obtener logs
  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/logs');
      setLogs(res.data);
    } catch (error) {
      console.error("Error fetching logs", error);
    }
  };

  // Auto-refresh cada 2 segundos
  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-6">
      
      {/* HEADER DEL SOC */}
      <div className="border-b border-green-900/50 pb-4 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-wider flex items-center gap-3">
            <Shield className="text-green-500" /> SOC DASHBOARD
          </h1>
          <p className="text-green-800 text-xs mt-1">SECURITY OPERATIONS CENTER :: BIOGUARD MODULE</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            LIVE MONITORING
          </div>
        </div>
      </div>

      {/* METRICAS SUPERIORES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Tarjeta Total */}
        <div className="bg-gray-900/50 border border-gray-800 p-4 rounded">
          <h3 className="text-gray-500 text-xs mb-2">EVENTOS TOTALES</h3>
          <p className="text-4xl text-white font-bold">{logs.length}</p>
        </div>
        
        {/* Tarjeta Bloqueados */}
        <div className="bg-red-950/20 border border-red-900/30 p-4 rounded">
          <h3 className="text-red-500 text-xs mb-2 flex items-center gap-2"><AlertTriangle size={12}/> AMENAZAS BLOQUEADAS</h3>
          <p className="text-4xl text-red-500 font-bold">
            {logs.filter(l => l.verdict === 'BLOCKED').length}
          </p>
        </div>

        {/* Tarjeta Permitidos */}
        <div className="bg-green-950/20 border border-green-900/30 p-4 rounded">
          <h3 className="text-green-500 text-xs mb-2 flex items-center gap-2"><CheckCircle size={12}/> ACCESOS SEGUROS</h3>
          <p className="text-4xl text-green-500 font-bold">
            {logs.filter(l => l.verdict === 'ALLOWED').length}
          </p>
        </div>

        {/* Tarjeta Promedio Riesgo */}
        <div className="bg-blue-950/20 border border-blue-900/30 p-4 rounded">
          <h3 className="text-blue-400 text-xs mb-2">RIESGO PROMEDIO</h3>
          <p className="text-4xl text-blue-400 font-bold">
            {logs.length > 0 
              ? Math.round(logs.reduce((acc, curr) => acc + curr.riskScore, 0) / logs.length) 
              : 0}%
          </p>
        </div>
      </div>

      {/* GRÁFICO Y TABLA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* GRÁFICO (Izquierda - 2 columnas) */}
        <div className="lg:col-span-2 bg-gray-900/50 border border-gray-800 p-6 rounded h-[400px]">
          <h3 className="text-white text-sm mb-6 border-l-4 border-green-500 pl-3">ANÁLISIS DE RIESGO EN TIEMPO REAL</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={logs.slice(0, 15).reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="mitreTechnique" stroke="#666" fontSize={10} />
              <YAxis stroke="#666" fontSize={10}/>
              <Tooltip 
                contentStyle={{backgroundColor: '#000', borderColor: '#333', color: '#fff'}}
                itemStyle={{color: '#4ade80'}}
              />
              <Bar dataKey="riskScore" fill="#22c55e" radius={[4, 4, 0, 0]} name="Score de Riesgo" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* TABLA DE ÚLTIMOS LOGS (Derecha - 1 columna) */}
        <div className="bg-gray-900/50 border border-gray-800 p-0 rounded overflow-hidden h-[400px] flex flex-col">
          <h3 className="text-white text-sm p-6 border-b border-gray-800 bg-gray-900">AUDITORÍA FORENSE RECIENTE</h3>
          <div className="overflow-y-auto flex-1 p-4 space-y-3 custom-scrollbar">
            {logs.map((log) => (
              <div key={log.id} className="border-b border-gray-800 pb-3 last:border-0">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-white font-bold text-sm">{log.user?.username.toUpperCase() || 'UNKNOWN'}</span>
                  <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                    log.verdict === 'BLOCKED' 
                      ? 'bg-red-900/30 text-red-400 border-red-900' 
                      : 'bg-green-900/30 text-green-400 border-green-900'
                  }`}>
                    {log.verdict}
                  </span>
                  <span className="text-[10px] text-gray-500">{log.mitreTechnique}</span>
                </div>

                <p className="text-xs text-gray-400 truncate font-mono bg-black/30 p-1.5 rounded">
                  {/* Limpiamos el JSON string para mostrar texto limpio */}
                  {log.evidence.replace(/[\[\]"]/g, '').split(',')[0]}...
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}