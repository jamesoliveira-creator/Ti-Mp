
import React, { useState, useEffect } from 'react';
import { UserRole, Ticket, TicketStatus } from './types';
import UserPortal from './components/UserPortal';
import AdminPortal from './components/AdminPortal';
import { Shield, Users, Lock, X, ArrowRight, Share2, Check } from 'lucide-react';

const App: React.FC = () => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Gera o link de compartilhamento sem a barra de ferramentas do editor
  const getPublicLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('fullscreenApplet', 'true');
    return url.toString();
  };

  useEffect(() => {
    const savedTickets = localStorage.getItem('tickets');
    if (savedTickets) {
      try {
        const parsed = JSON.parse(savedTickets);
        const hydrated = parsed.map((t: any) => ({
          ...t,
          createdAt: new Date(t.createdAt)
        }));
        setTickets(hydrated);
      } catch (e) {
        console.error("Failed to load tickets", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return; 
    localStorage.setItem('tickets', JSON.stringify(tickets));
  }, [tickets, isLoaded]);

  const handleTicketSubmit = (ticket: Ticket) => {
    setTickets(prev => [ticket, ...prev]);
  };

  const handleUpdateStatus = (id: string, status: TicketStatus, note?: string) => {
    setTickets(prev => prev.map(t => 
      t.id === id 
        ? { ...t, status, adminNotes: note !== undefined ? note : t.adminNotes } 
        : t
    ));
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin2025') {
      setCurrentUserRole('ADMIN');
      setShowAdminLogin(false);
      setAdminPassword('');
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPublicLink());
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (!currentUserRole) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full"></div>
        
        {/* Admin Login Modal */}
        {showAdminLogin && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#1e293b] rounded-[2.5rem] p-10 w-full max-w-sm shadow-2xl border border-white/10">
              <div className="flex justify-between items-center mb-8">
                <div className="w-12 h-12 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/30">
                  <Lock className="w-6 h-6" />
                </div>
                <button onClick={() => setShowAdminLogin(false)} className="text-slate-400 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Acesso Restrito</h3>
              <p className="text-slate-400 mb-8 text-sm">Apenas administradores podem editar o sistema.</p>
              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <input
                  type="password"
                  autoFocus
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Senha Master"
                  className={`w-full px-6 py-4 bg-slate-900 border rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-white transition-all ${
                    loginError ? 'border-red-500' : 'border-white/10'
                  }`}
                />
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/40">
                  Acessar Painel <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
          
          {/* Left Side: Info (Conforme a imagem aprovada) */}
          <div className="text-center lg:text-left space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              SISTEMA INTERNO V2.0
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter">
              Equipe Ti MP
            </h1>
            
            <p className="text-slate-400 text-lg md:text-xl max-w-lg leading-relaxed mx-auto lg:mx-0">
              Central de suporte inteligente integrada com Gemini AI para triagem automática e diagnóstico rápido.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <span>• ANÁLISE DE IMAGEM E VÍDEO</span>
              <span>• TRIAGEM IA</span>
              <span>• MULTI-SETOR</span>
            </div>
          </div>

          {/* Right Side: Action Cards (Conforme a imagem aprovada) */}
          <div className="flex flex-col gap-5 w-full max-w-md mx-auto animate-in fade-in slide-in-from-right-4 duration-700">
            
            {/* Collaborator Card */}
            <button 
              onClick={() => setCurrentUserRole('USER')}
              className="group bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 p-7 rounded-[1.8rem] transition-all duration-300 text-left flex items-center gap-5 shadow-2xl hover:translate-x-1"
            >
              <div className="w-14 h-14 min-w-[56px] rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/50 group-hover:scale-105 transition-transform">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-0.5">Sou Colaborador</h3>
                <p className="text-slate-400 text-sm leading-snug">Abrir chamados, enviar vídeos e relatar problemas.</p>
              </div>
            </button>

            {/* Admin Card */}
            <button 
              onClick={() => setShowAdminLogin(true)}
              className="group bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 p-7 rounded-[1.8rem] transition-all duration-300 text-left flex items-center gap-5 shadow-2xl hover:translate-x-1"
            >
              <div className="w-14 h-14 min-w-[56px] rounded-full bg-[#8b5cf6] flex items-center justify-center shadow-lg shadow-purple-900/50 group-hover:scale-105 transition-transform">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-0.5">Sou Admin / TI</h3>
                <p className="text-slate-400 text-sm leading-snug">Acesso restrito para gestão (Requer senha).</p>
              </div>
            </button>

            {/* Public Share Link - Optimized */}
            <div className="flex justify-center lg:justify-end mt-4">
              <button 
                onClick={handleCopyLink}
                className={`group flex items-center gap-2 py-3 px-6 rounded-full font-black uppercase tracking-widest text-[10px] transition-all duration-300 border ${
                  isCopied 
                  ? 'bg-green-500/10 border-green-500/50 text-green-400' 
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {isCopied ? (
                  <><Check className="w-3.5 h-3.5" /> LINK COPIADO!</>
                ) : (
                  <><Share2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" /> COPIAR LINK PÚBLICO (MODO APP)</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {currentUserRole === 'USER' ? (
        <div className="p-4 md:p-8">
           <UserPortal onSubmitTicket={handleTicketSubmit} onBack={() => setCurrentUserRole(null)} />
        </div>
      ) : (
        <AdminPortal 
          tickets={tickets} 
          onUpdateStatus={handleUpdateStatus} 
          onBack={() => setCurrentUserRole(null)} 
        />
      )}
    </div>
  );
};

export default App;
