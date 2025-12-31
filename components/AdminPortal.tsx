
import React, { useState, useMemo } from 'react';
import { Ticket, TicketStatus, Sector } from '../types';
import { 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Cpu, 
  MoreHorizontal,
  Bot,
  LayoutDashboard,
  BarChart3,
  Users,
  Menu,
  X,
  Share2,
  Check,
  ThumbsUp,
  ThumbsDown,
  PauseCircle,
  Mail
} from 'lucide-react';

interface AdminPortalProps {
  tickets: Ticket[];
  onUpdateStatus: (id: string, status: TicketStatus, note?: string) => void;
  onBack: () => void;
}

type ViewMode = 'TICKETS' | 'ANALYTICS';

const AdminPortal: React.FC<AdminPortalProps> = ({ tickets, onUpdateStatus, onBack }) => {
  const [activeView, setActiveView] = useState<ViewMode>('ANALYTICS');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationType, setValidationType] = useState<TicketStatus | null>(null);
  const [validationNote, setValidationNote] = useState('');

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const RAW_URL = window.location.href.split('?')[0];
  const APP_LINK = `${RAW_URL}?fullscreenApplet=true`;

  const pendingCount = tickets.filter(t => t.status !== TicketStatus.RESOLVED).length;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(APP_LINK);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const openValidationModal = (status: TicketStatus) => {
    setValidationType(status);
    setValidationNote('');
    setShowValidationModal(true);
  };

  const confirmValidation = () => {
    if (selectedTicket && validationType) {
      onUpdateStatus(selectedTicket.id, validationType, validationNote);
      setShowValidationModal(false);

      if (validationType === TicketStatus.RESOLVED) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setSelectedTicket(null);
          setActiveView('TICKETS');
        }, 3000);
      } else {
        setSelectedTicket(null);
      }
    }
  };

  const analyticsData = useMemo(() => {
    const filteredByMonth = tickets.filter(t => {
      const ticketDate = new Date(t.createdAt);
      const ticketMonth = ticketDate.toISOString().slice(0, 7);
      return ticketMonth === selectedMonth;
    });

    const totalTickets = filteredByMonth.length;
    const sectorCounts: Record<string, number> = {};
    Object.values(Sector).forEach(s => sectorCounts[s] = 0);
    filteredByMonth.forEach(t => {
      sectorCounts[t.sector] = (sectorCounts[t.sector] || 0) + 1;
    });

    const sectorStats = Object.entries(sectorCounts)
      .map(([sector, count]) => ({ sector, count }))
      .sort((a, b) => b.count - a.count);

    const mostActiveSector = sectorStats[0]?.count > 0 ? sectorStats[0].sector : 'Nenhum';
    const resolvedCount = filteredByMonth.filter(t => t.status === TicketStatus.RESOLVED).length;
    const resolutionRate = totalTickets > 0 ? Math.round((resolvedCount / totalTickets) * 100) : 0;

    return { totalTickets, sectorStats, mostActiveSector, resolutionRate };
  }, [tickets, selectedMonth]);

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = filterStatus === 'ALL' || ticket.status === filterStatus;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (ticket.requesterName || '').toLowerCase().includes(searchLower) ||
      (ticket.description || '').toLowerCase().includes(searchLower) ||
      (ticket.sector || '').toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  const getStatusIcon = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.OPEN: return <AlertCircle className="w-4 h-4 text-red-500" />;
      case TicketStatus.IN_PROGRESS: return <Clock className="w-4 h-4 text-blue-500" />;
      case TicketStatus.PENDING: return <PauseCircle className="w-4 h-4 text-yellow-500" />;
      case TicketStatus.RESOLVED: return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.OPEN: return 'bg-red-50 text-red-700 border-red-100';
      case TicketStatus.IN_PROGRESS: return 'bg-blue-50 text-blue-700 border-blue-100';
      case TicketStatus.PENDING: return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      case TicketStatus.RESOLVED: return 'bg-green-50 text-green-700 border-green-100';
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center text-center p-6 bg-white animate-fade-in">
        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-xl">
          <CheckCircle2 className="w-16 h-16 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Resolvido com Sucesso!</h2>
        <p className="text-slate-500">O chamado foi atualizado no banco de dados.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden relative">
      {showValidationModal && validationType && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-6 border-b bg-slate-50 font-bold text-slate-800">Atualizar Ticket</div>
            <div className="p-8">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Relatório Técnico</label>
              <textarea
                autoFocus
                value={validationNote}
                onChange={(e) => setValidationNote(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-all"
                placeholder="O que foi feito para resolver?"
              />
            </div>
            <div className="p-6 border-t bg-slate-50 flex justify-end gap-3">
              <button onClick={() => setShowValidationModal(false)} className="px-6 py-2 text-slate-500 font-bold">Cancelar</button>
              <button onClick={confirmValidation} className="px-8 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200">Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar - Azul Claro */}
      <div className={`fixed lg:relative inset-y-0 left-0 z-50 w-72 bg-blue-50 border-r border-blue-100 flex flex-col transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 border-b border-blue-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <span className="font-black tracking-tight text-lg text-blue-900 uppercase">TI MP</span>
          </div>
        </div>
        
        <div className="p-4 flex-1 space-y-8 mt-4">
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4 px-4">Menu do Sistema</p>
            <div className="space-y-1">
              <button onClick={() => { setActiveView('ANALYTICS'); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-3.5 rounded-2xl flex items-center gap-3 text-sm font-bold transition-all ${activeView === 'ANALYTICS' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-blue-700 hover:bg-blue-100/50'}`}><BarChart3 className="w-4 h-4" /> Dashboard</button>
              <button onClick={() => { setActiveView('TICKETS'); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-3.5 rounded-2xl flex items-center gap-3 text-sm font-bold transition-all ${activeView === 'TICKETS' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-blue-700 hover:bg-blue-100/50'}`}><LayoutDashboard className="w-4 h-4" /> Chamados</button>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-blue-100 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm">
            <p className="text-[10px] text-blue-400 mb-3 font-black uppercase tracking-wider">Acesso Externo</p>
            <button 
              onClick={handleShare} 
              className={`w-full flex items-center justify-center gap-2 text-xs py-3 rounded-xl font-bold transition-all ${isCopied ? 'bg-green-500 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
            >
              {isCopied ? <><Check className="w-4 h-4" /> Copiado!</> : <><Share2 className="w-4 h-4" /> Copiar Link Limpo</>}
            </button>
          </div>
          <button onClick={onBack} className="w-full px-4 py-2 text-xs font-bold text-blue-400 hover:text-blue-700 transition-colors flex items-center justify-center gap-2 uppercase tracking-widest">Sair do Painel</button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/30">
        <div className="bg-blue-50 text-blue-900 p-4 flex items-center justify-between lg:hidden border-b border-blue-100">
          <div className="flex items-center gap-2"><Cpu className="w-6 h-6 text-blue-600" /><span className="font-bold">TI MP</span></div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2"><Menu className="w-6 h-6" /></button>
        </div>

        {activeView === 'ANALYTICS' ? (
          <div className="flex-1 overflow-auto p-6 md:p-12">
             <div className="max-w-6xl mx-auto space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tight">Status do TI</h2>
                    <p className="text-slate-400 font-medium">Visão geral do atendimento técnico.</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="relative cursor-pointer" onClick={() => setActiveView('TICKETS')}>
                        <div className="p-4 bg-white border border-blue-100 rounded-2xl shadow-sm hover:shadow-md transition-all">
                          <Mail className="w-6 h-6 text-blue-600" />
                          {pendingCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full border-2 border-white shadow-lg">{pendingCount}</span>
                          )}
                        </div>
                     </div>
                     <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-4 py-3 bg-white border border-blue-100 rounded-2xl font-bold text-blue-900 shadow-sm outline-none" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-blue-50"><h3 className="text-5xl font-black text-blue-600 mb-1">{analyticsData.totalTickets}</h3><p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total</p></div>
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-blue-50"><h3 className="text-4xl font-black text-slate-800 mb-1 truncate">{analyticsData.mostActiveSector}</h3><p className="text-xs font-black text-slate-400 uppercase tracking-widest">Setor Crítico</p></div>
                  <div className="bg-white p-8 rounded-3xl shadow-sm border border-blue-50"><h3 className="text-5xl font-black text-green-500 mb-1">{analyticsData.resolutionRate}%</h3><p className="text-xs font-black text-slate-400 uppercase tracking-widest">Eficiência</p></div>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-blue-50">
                  <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-3"><Users className="w-6 h-6 text-blue-600" /> Chamados por Setor</h3>
                  <div className="space-y-6">
                    {analyticsData.totalTickets === 0 ? (
                      <div className="text-center py-10 text-slate-300 font-bold uppercase tracking-widest">Sem dados</div>
                    ) : (
                      analyticsData.sectorStats.map((stat) => {
                        if (stat.count === 0) return null;
                        const percentage = (stat.count / analyticsData.totalTickets) * 100;
                        return (
                          <div key={stat.sector}>
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-bold text-slate-600">{stat.sector}</span>
                              <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{stat.count}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                              <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
             </div>
          </div>
        ) : (
          <>
            <header className="bg-white border-b border-slate-100 px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900">Gerenciar Tickets</h2>
              <div className="relative w-full md:w-80">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                <input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium" />
              </div>
            </header>

            <div className="flex-1 overflow-auto p-8 bg-slate-50/50">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
                <div className={`lg:col-span-1 space-y-4 ${selectedTicket ? 'hidden lg:block' : 'block'}`}>
                  {filteredTickets.map(ticket => (
                    <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className={`p-6 bg-white rounded-3xl border transition-all cursor-pointer hover:shadow-lg ${selectedTicket?.id === ticket.id ? 'border-blue-500 ring-4 ring-blue-50' : 'border-slate-100 shadow-sm'}`}>
                      <div className="flex justify-between items-center mb-3">
                        <span className="px-3 py-1 bg-slate-50 text-[10px] font-black uppercase text-slate-400 rounded-full">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                        <div>{getStatusIcon(ticket.status)}</div>
                      </div>
                      <h3 className="font-bold text-slate-800 line-clamp-1 mb-1">{ticket.aiAnalysis?.summary || ticket.description}</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{ticket.requesterName} • {ticket.sector}</p>
                    </div>
                  ))}
                </div>

                <div className={`lg:col-span-2 ${selectedTicket ? 'block' : 'hidden lg:flex items-center justify-center text-slate-200'}`}>
                  {selectedTicket ? (
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl h-full flex flex-col overflow-hidden animate-fade-in">
                      <div className="p-8 border-b bg-white flex justify-between items-start">
                        <div>
                          <button onClick={() => setSelectedTicket(null)} className="lg:hidden text-blue-600 font-bold mb-4 flex items-center gap-2">← Voltar</button>
                          <h2 className="text-3xl font-black text-slate-900 mb-2">Detalhes</h2>
                          <div className="flex items-center gap-3">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-widest ${getStatusBadge(selectedTicket.status)}`}>{selectedTicket.status}</span>
                            <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">{selectedTicket.sector}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-10 space-y-10">
                        {selectedTicket.aiAnalysis && (
                          <div className="bg-blue-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
                            <Bot className="w-24 h-24 absolute -bottom-6 -right-6 opacity-10" />
                            <div className="flex items-center gap-2 mb-4 font-black uppercase tracking-[0.2em] text-blue-200 text-[10px]">Analista Gemini IA</div>
                            <div className="space-y-6 relative z-10">
                              <p className="text-lg font-bold leading-relaxed">{selectedTicket.aiAnalysis.summary}</p>
                              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10">
                                <p className="text-sm font-medium"><span className="font-black uppercase text-[10px] block mb-1 text-blue-200">Recomendação:</span>{selectedTicket.aiAnalysis.suggestedSolution}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Relato original</h4>
                          <div className="bg-slate-50 p-6 rounded-2xl text-slate-700 leading-relaxed font-medium italic border border-slate-100">"{selectedTicket.description}"</div>
                        </div>

                        <div className="pt-8 border-t border-slate-100">
                          <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-6">Controle de Status</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button onClick={() => openValidationModal(TicketStatus.RESOLVED)} className="p-6 bg-green-50 text-green-700 rounded-2xl border border-green-100 hover:bg-green-500 hover:text-white transition-all font-black flex flex-col items-center gap-3"><ThumbsUp className="w-6 h-6" /> RESOLVIDO</button>
                            <button onClick={() => openValidationModal(TicketStatus.PENDING)} className="p-6 bg-yellow-50 text-yellow-700 rounded-2xl border border-yellow-100 hover:bg-yellow-500 hover:text-white transition-all font-black flex flex-col items-center gap-3"><PauseCircle className="w-6 h-6" /> PENDENTE</button>
                            <button onClick={() => openValidationModal(TicketStatus.OPEN)} className="p-6 bg-red-50 text-red-700 rounded-2xl border border-red-100 hover:bg-red-500 hover:text-white transition-all font-black flex flex-col items-center gap-3"><ThumbsDown className="w-6 h-6" /> RECUSAR</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-200 rounded-[3rem] opacity-30"><MoreHorizontal className="w-12 h-12 mb-4 text-slate-300" /><p className="font-black uppercase tracking-widest text-xs">Selecione um ticket</p></div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;
