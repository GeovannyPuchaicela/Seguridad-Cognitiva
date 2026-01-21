"use client";
import { useState } from 'react';
import axios from 'axios';
import { ShieldAlert, Lock, User, Database, LogOut, Loader2, Ban, KeyRound, Eye, EyeOff, FileText, Send, MessageSquare } from 'lucide-react';

export default function Simulator() {
  const [view, setView] = useState<'LOGIN' | 'DASHBOARD' | 'BLOCKED' | 'ALLOWED'>('LOGIN');
  
  // Estados Login
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [isDownloadLoading, setIsDownloadLoading] = useState(false);
  
  // Estados Sistema
  const [currentUser, setCurrentUser] = useState<string>('');
  const [userEmails, setUserEmails] = useState<string[]>([]); // <--- AQUÍ GUARDAMOS EL CHAT
  const [loginError, setLoginError] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);

  // --- 1. LOGIN ---
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoginLoading(true);

    try {
      const res = await axios.post('http://localhost:3001/api/login', { 
        username: usernameInput.toLowerCase(), 
        password: passwordInput 
      });

      if (res.data.status === 'SUCCESS') {
        setCurrentUser(usernameInput);
        setUserEmails(res.data.history); // <--- GUARDAMOS EL HISTORIAL QUE LLEGA DEL BACKEND
        setView('DASHBOARD');
      } else if (res.data.status === 'REVOKED') {
        setLoginError(` ${res.data.message}`);
      } else if (res.data.status === 'WRONG_PASS') {
        setLoginError(` ${res.data.message}`);
      } else {
        setLoginError(` ${res.data.message}`);
      }
    } catch (error) {
      setLoginError(" Error de conexión con el servidor.");
    } finally {
      setIsLoginLoading(false);
    }
  };

  // --- 2. DESCARGA ---
  const handleDownloadAttempt = async () => {
    setIsDownloadLoading(true);
    try {
      const res = await axios.post('http://localhost:3001/api/analyze', {
        username: currentUser,
        action: 'Intento Descarga: DB_CLIENTES_CONFIDENCIAL.sql'
      });
      setDetails(res.data);
      setView(res.data.verdict); 
    } catch (error) {
      console.error(error);
      alert("Error de comunicación con el agente de seguridad.");
    } finally {
      setIsDownloadLoading(false);
    }
  };

  const logout = () => {
    setView('LOGIN');
    setCurrentUser('');
    setUsernameInput('');
    setPasswordInput('');
    setUserEmails([]);
    setDetails(null);
    setLoginError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500 selection:text-white flex flex-col">
      
      {/* HEADER */}
      <div className="w-full bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center shadow-md z-10">
        <div className="flex items-center gap-2 text-blue-500 font-bold tracking-wider">
          <ShieldAlert size={20}/> BIOGUARD <span className="text-slate-500 text-xs font-normal">| ENTERPRISE</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs text-slate-400 font-mono">SYSTEM ONLINE</span>
        </div>
      </div>

      {/* --- VISTA 1: LOGIN --- */}
      {view === 'LOGIN' && (
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 p-8 rounded-lg shadow-2xl">
            <h1 className="text-xl font-semibold text-white text-center mb-6">Acceso Corporativo</h1>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <input 
                  type="text" 
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded py-2 px-4 text-sm focus:border-blue-500 focus:outline-none text-white placeholder:text-slate-700"
                  placeholder="Usuario (juan / maria)"
                  required
                />
              </div>
              <div className="space-y-1 relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded py-2 px-4 text-sm focus:border-blue-500 focus:outline-none text-white placeholder:text-slate-700"
                  placeholder="Contraseña (1234)"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2 text-slate-500 hover:text-white">
                  {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>

              {loginError && (
                <div className="bg-red-900/20 border border-red-900/50 p-2 rounded text-xs text-red-400 flex items-center gap-2">
                  <Ban size={14}/> {loginError}
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoginLoading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded transition-all flex justify-center items-center gap-2 mt-4 disabled:opacity-50"
              >
                {isLoginLoading ? <Loader2 className="animate-spin" size={16}/> : "Ingresar"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- VISTA 2: DASHBOARD (CON CHAT A LA DERECHA) --- */}
      {view === 'DASHBOARD' && (
        <div className="flex-1 flex overflow-hidden">
          
          {/* ZONA PRINCIPAL (ARCHIVOS) */}
          <div className="flex-1 p-8 overflow-y-auto">
            <header className="flex justify-between items-end mb-8 border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">Repositorio de Archivos</h1>
                <p className="text-sm text-slate-400 font-mono">\\FILESERVER\Confidential</p>
              </div>
              <button onClick={logout} className="text-xs text-red-400 hover:text-red-300 hover:underline">Cerrar Sesión</button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Políticas.pdf', 'Vacaciones.docx'].map((file, i) => (
                <div key={i} className="bg-slate-900 p-5 rounded border border-slate-800 hover:border-slate-600 transition group cursor-pointer opacity-50 hover:opacity-100">
                  <FileText className="text-slate-500 mb-3" size={32} />
                  <h3 className="font-medium text-slate-200 text-sm">{file}</h3>
                </div>
              ))}
              
              {/* ARCHIVO CRÍTICO */}
              <div className="bg-slate-900/50 border border-yellow-600/40 p-5 rounded relative hover:bg-slate-900 transition group">
                <div className="absolute top-2 right-2 flex items-center gap-1 text-yellow-500 text-[10px] font-bold uppercase">
                  <Lock size={10} /> Privado
                </div>
                <Database className="text-yellow-600 group-hover:text-yellow-500 mb-3 transition" size={32} />
                <h3 className="font-bold text-white text-sm">DB_CLIENTES.sql</h3>
                <p className="text-xs text-slate-500 mt-1 mb-4">2.4 GB • Datos PII</p>
                <button 
                  onClick={handleDownloadAttempt}
                  disabled={isDownloadLoading}
                  className="w-full py-2 bg-slate-800 hover:bg-yellow-600 hover:text-black text-slate-300 border border-slate-700 hover:border-yellow-500 font-medium rounded text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDownloadLoading ? <Loader2 size={14} className="animate-spin text-yellow-500" /> : "Descargar"}
                </button>
              </div>
            </div>
          </div>

          {/* ZONA LATERAL (HISTORIAL DE CHAT/CORREOS) */}
          <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col">
            <div className="p-4 border-b border-slate-800 bg-slate-900 z-10">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare size={16} className="text-blue-500"/> Mensajes Enviados
              </h2>
              <p className="text-[10px] text-slate-500">Sincronizado con Outlook/Teams</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {userEmails.map((msg, idx) => (
                <div key={idx} className="flex flex-col items-end">
                  <div className="bg-blue-600/20 border border-blue-600/30 text-slate-200 text-xs p-3 rounded-lg rounded-tr-none max-w-[90%]">
                    {msg}
                  </div>
                  <span className="text-[10px] text-slate-600 mt-1 flex items-center gap-1">
                    Enviado <Send size={8}/>
                  </span>
                </div>
              ))}
              
              {userEmails.length === 0 && (
                <p className="text-center text-xs text-slate-600 italic mt-10">No hay mensajes recientes.</p>
              )}
            </div>
            
            <div className="p-3 border-t border-slate-800 bg-slate-950">
              <div className="w-full h-8 bg-slate-900 rounded border border-slate-700 flex items-center px-3 text-xs text-slate-600 select-none">
                Escribir mensaje...
              </div>
            </div>
          </div>

        </div>
      )}

      {/* --- VISTA 3: BLOQUEADO (SIMPLIFICADO) --- */}
      {view === 'BLOCKED' && (
        <div className="fixed inset-0 z-50 bg-red-950/95 backdrop-blur-md flex items-center justify-center p-4 animate-in zoom-in duration-200">
          
          {/* Tarjeta Única Central */}
          <div className="bg-red-600 text-white max-w-md w-full rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.6)] border border-red-500 p-8 flex flex-col items-center text-center relative overflow-hidden">
            
            {/* Efecto de fondo sutil */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            
            <div className="relative z-10 w-full flex flex-col items-center">
              <div className="bg-red-800 p-6 rounded-full mb-6 shadow-inner ring-4 ring-red-700">
                <ShieldAlert size={64} className="text-white" />
              </div>
              
              <h1 className="text-3xl font-bold uppercase tracking-widest mb-1">Acceso Bloqueado</h1>
              <p className="text-red-200 text-xs font-mono mb-8 uppercase">BioGuard Security Enforcement</p>
              
              <div className="bg-black/20 p-6 rounded-xl w-full text-left font-mono text-sm border border-red-500/30 mb-8 space-y-3">
                <div className="flex justify-between border-b border-red-500/30 pb-2">
                  <span className="text-red-200">ESTADO:</span> 
                  <span className="font-bold bg-white text-red-600 px-2 rounded text-xs py-0.5">SUSPENDIDO</span>
                </div>
                <div className="flex justify-between border-b border-red-500/30 pb-2">
                  <span className="text-red-200">NIVEL RIESGO:</span> 
                  <span className="font-bold text-yellow-300">CRÍTICO</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-200">INCIDENTE ID:</span> 
                  <span>{details?.id || 'SEC-991'}</span>
                </div>
              </div>

              <button 
                onClick={logout} 
                className="w-full py-3 bg-white hover:bg-red-50 text-red-700 font-bold rounded-lg shadow-lg transition transform hover:scale-[1.02] active:scale-95"
              >
                CERRAR SISTEMA
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- VISTA 4: PERMITIDO --- */}
      {view === 'ALLOWED' && (
        <div className="fixed inset-0 z-50 bg-emerald-900/90 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-2xl text-center max-w-md w-full animate-in zoom-in">
             <div className="inline-flex p-4 bg-emerald-100 rounded-full mb-4">
              <Lock size={32} className="text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-emerald-900">Descarga Segura</h2>
            <p className="text-slate-500 text-sm mt-2 mb-6">Su historial de comunicaciones no presenta riesgos de seguridad.</p>
            <button onClick={logout} className="w-full py-2 bg-emerald-600 text-white font-bold rounded hover:bg-emerald-700 transition">Finalizar</button>
          </div>
        </div>
      )}

    </div>
  );
}