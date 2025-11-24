import React, { useState, useEffect } from 'react';
import { UserRole, Ticket, TicketStatus } from './types';
import UserPortal from './components/UserPortal';
import AdminPortal from './components/AdminPortal';
import { Shield, Users, Monitor, Lock, X, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoaded, setIsLoaded] = useState(false); // Safety check for persistence
  
  // Estados para controle de Login Admin
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState(false);

  // Persistence: Load tickets
  useEffect(() => {
    const savedTickets = localStorage.getItem('tickets');
    if (savedTickets) {
      try {
        const parsed = JSON.parse(savedTickets);
        // Hydrate Dates
        const hydrated = parsed.map((t: any) => ({
          ...t,
          createdAt: new Date(t.createdAt)
        }));
        setTickets(hydrated);
      } catch (e) {
        console.error("Failed to load tickets", e);
      }
    }
    setIsLoaded(true); // Mark as loaded to allow saving
  }, []);

  // Persistence: Save tickets
  useEffect(() => {
    if (!isLoaded) return; // Prevent saving empty array over existing data on init
    // Note: blob URLs in attachmentUrl will typically expire on reload, 
    // but we save the metadata so the ticket record persists.
    localStorage.setItem('tickets', JSON.stringify(tickets));
  }, [tickets, isLoaded]);

  const handleTicketSubmit = (ticket: Ticket) => {
    setTickets(prev => [ticket, ...prev]);
  };

  // Updated to accept an optional note
  const handleUpdateStatus = (id: string, status: TicketStatus, note?: string) => {
    setTickets(prev => prev.map(t => 
      t.id === id 
        ? { ...t, status, adminNotes: note !== undefined ? note : t.adminNotes } 
        : t
    ));
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'james1022') {
      setCurrentUserRole('ADMIN');
      setShowAdminLogin(false);
      setAdminPassword('');
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const openAdminLogin = () => {
    setShowAdminLogin(true);
    setLoginError(false);
    setAdminPassword('');
  };

  const closeAdminLogin = () => {
    setShowAdminLogin(false);
    setAdminPassword('');
  };

  // Initial Landing Page (Role Selection)
  if (!currentUserRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4 relative">
        
        {/* Modal de Senha Admin */}
        {showAdminLogin && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
              <button 
                onClick={closeAdminLogin}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="mb-6 text-center">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Acesso Restrito</h3>
                <p className="text-sm text-slate-500">Digite a senha de administrador.</p>
              </div>

              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <div>
                  <input
                    type="password"
                    autoFocus
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Senha de acesso"
                    className={`w-full px-4 py-3 border bg-white text-slate-900 rounded-lg outline-none focus:ring-2 transition-all ${
                      loginError 
                        ? 'border-red-300 focus:ring-red-200 bg-red-50' 
                        : 'border-slate-300 focus:ring-purple-200 focus:border-purple-500'
                    }`}
                  />
                  {loginError && (
                    <p className="text-xs text-red-500 mt-1 font-medium ml-1">Senha incorreta. Tente novamente.</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  Entrar <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Side - Intro */}
          <div className="flex flex-col justify-center text-white space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-medium mb-4">
                <Monitor className="w-3 h-3" /> Sistema Interno v2.0
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Equipe Ti MP</h1>
              <p className="text-blue-100 text-lg leading-relaxed opacity-90">
                Central de suporte inteligente integrada com Gemini AI para triagem automática e diagnóstico rápido.
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-blue-200/60">
              <span>• Análise de Imagem e Vídeo</span>
              <span>• Triagem IA</span>
              <span>• Multi-setor</span>
            </div>
          </div>

          {/* Right Side - Selection Cards */}
          <div className="space-y-4 flex flex-col justify-center">
            <button 
              onClick={() => setCurrentUserRole('USER')}
              className="group bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/10 p-6 rounded-2xl transition-all duration-300 flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Sou Colaborador</h3>
                <p className="text-blue-200 text-sm">Abrir chamados, enviar vídeos e relatar problemas.</p>
              </div>
            </button>

            <button 
              onClick={openAdminLogin}
              className="group bg-white/5 hover:bg-white/10 backdrop-blur-lg border border-white/5 p-6 rounded-2xl transition-all duration-300 flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Sou Admin / TI</h3>
                <p className="text-purple-200 text-sm">Acesso restrito para gestão (Requer senha).</p>
              </div>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {currentUserRole === 'USER' ? (
        <div className="p-6">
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