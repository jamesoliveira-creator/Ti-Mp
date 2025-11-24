import React, { useState, useMemo } from 'react';
import { Ticket, TicketStatus, Priority, Sector } from '../types';
import { 
  Search, 
  Video, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Cpu, 
  MoreHorizontal,
  Bot,
  LayoutDashboard,
  ListFilter,
  BarChart3,
  TrendingUp,
  Users,
  Image as ImageIcon,
  Menu,
  X,
  AlertTriangle,
  Share2,
  Check,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Download,
  PauseCircle,
  ArrowRight,
  Mail
} from 'lucide-react';

interface AdminPortalProps {
  tickets: Ticket[];
  onUpdateStatus: (id: string, status: TicketStatus, note?: string) => void;
  onBack: () => void;
}

type ViewMode = 'TICKETS' | 'ANALYTICS';

const AdminPortal: React.FC<AdminPortalProps> = ({ tickets, onUpdateStatus, onBack }) => {
  // Default view set to ANALYTICS (Dashboard) as requested (Menu Principal)
  const [activeView, setActiveView] = useState<ViewMode>('ANALYTICS');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // Validation Modal State
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationType, setValidationType] = useState<TicketStatus | null>(null);
  const [validationNote, setValidationNote] = useState('');

  // Analytics State
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM format

  // Specific App Link
  const APP_LINK = "https://ai.studio/apps/drive/1iiIBXW5jVzZZvAOFQk0zrPgHh6tYD6KM?fullscreenApplet=true";

  // Calculate pending count (All tickets that are not RESOLVED)
  const pendingCount = tickets.filter(t => t.status !== TicketStatus.RESOLVED).length;

  // Helper to safely render content
  const safeRender = (content: any): string => {
    if (typeof content === 'string') return content;
    if (typeof content === 'number') return String(content);
    if (content === null || content === undefined) return 'N/A';
    if (typeof content === 'object') {
      try {
        return Array.isArray(content) ? content.join(', ') : JSON.stringify(content);
      } catch {
        return 'Dados inválidos';
      }
    }
    return String(content);
  };

  // Share Functionality
  const handleShare = async () => {
    const shareData = {
      title: 'Equipe Ti MP',
      text: 'Acesse nosso sistema de chamados:',
      url: APP_LINK
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(APP_LINK);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // --- Logic for Validation Modal ---
  const openValidationModal = (status: TicketStatus) => {
    setValidationType(status);
    setValidationNote(''); // Reset previous note in modal input
    setShowValidationModal(true);
  };

  const confirmValidation = () => {
    if (selectedTicket && validationType) {
      onUpdateStatus(selectedTicket.id, validationType, validationNote);
      setShowValidationModal(false);
    }
  };

  // --- Analytics Logic ---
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

    return { totalTickets, sectorStats, mostActiveSector, resolutionRate, filteredByMonth };
  }, [tickets, selectedMonth]);

  // --- Filter Logic for Ticket List ---
  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = filterStatus === 'ALL' || ticket.status === filterStatus;
    const summary = ticket.aiAnalysis?.summary || '';
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (ticket.requesterName || '').toLowerCase().includes(searchLower) ||
      (ticket.description || '').toLowerCase().includes(searchLower) ||
      (ticket.sector || '').toLowerCase().includes(searchLower) ||
      (typeof summary === 'string' ? summary.toLowerCase() : '').includes(searchLower);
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
      case TicketStatus.OPEN: return 'bg-red-100 text-red-700 border-red-200';
      case TicketStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700 border-blue-200';
      case TicketStatus.PENDING: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case TicketStatus.RESOLVED: return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      
      {/* Validation Modal */}
      {showValidationModal && validationType && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className={`p-4 border-b flex items-center gap-3 ${
              validationType === TicketStatus.RESOLVED ? 'bg-green-50 border-green-100' : 
              validationType === TicketStatus.PENDING ? 'bg-yellow-50 border-yellow-100' : 
              'bg-red-50 border-red-100'
            }`}>
              {validationType === TicketStatus.RESOLVED ? <CheckCircle2 className="text-green-600" /> :
               validationType === TicketStatus.PENDING ? <PauseCircle className="text-yellow-600" /> :
               <AlertCircle className="text-red-600" />}
              <h3 className={`font-bold text-lg ${
                 validationType === TicketStatus.RESOLVED ? 'text-green-800' : 
                 validationType === TicketStatus.PENDING ? 'text-yellow-800' : 
                 'text-red-800'
              }`}>
                {validationType === TicketStatus.RESOLVED ? 'Confirmar Resolução' : 
                 validationType === TicketStatus.PENDING ? 'Marcar como Pendente' : 
                 'Não Resolvido'}
              </h3>
            </div>
            
            <div className="p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {validationType === TicketStatus.RESOLVED ? 'O que foi feito para resolver? (Obrigatório)' : 'Adicionar Observação (Opcional)'}
              </label>
              <textarea
                autoFocus
                value={validationNote}
                onChange={(e) => setValidationNote(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none text-slate-800"
                placeholder={
                  validationType === TicketStatus.RESOLVED ? "Descreva a solução técnica aplicada..." : 
                  validationType === TicketStatus.PENDING ? "O que está faltando? (Ex: Aguardando peça)" : 
                  "Motivo da não resolução..."
                }
              />
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowValidationModal(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmValidation}
                className={`px-4 py-2 text-white rounded-lg font-medium shadow-md transition-colors ${
                  validationType === TicketStatus.RESOLVED ? 'bg-green-600 hover:bg-green-700' : 
                  validationType === TicketStatus.PENDING ? 'bg-yellow-600 hover:bg-yellow-700' : 
                  'bg-red-600 hover:bg-red-700'
                }`}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col flex-shrink-0 
        transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-lg">Equipe Ti MP</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-4 flex-1 space-y-6 overflow-y-auto">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Menu Principal</p>
            <div className="space-y-1">
              <button 
                onClick={() => { setActiveView('ANALYTICS'); setIsMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm transition-colors ${activeView === 'ANALYTICS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <BarChart3 className="w-4 h-4" /> Relatórios Mensais
              </button>
              <button 
                onClick={() => { setActiveView('TICKETS'); setIsMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm transition-colors ${activeView === 'TICKETS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Gestão de Chamados
              </button>
            </div>
          </div>

          {activeView === 'TICKETS' && (
            <div className="animate-fade-in">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Filtros Rápidos</p>
              <div className="space-y-1">
                <button onClick={() => { setFilterStatus('ALL'); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm ${filterStatus === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><ListFilter className="w-4 h-4" /> Todos</button>
                <button onClick={() => { setFilterStatus(TicketStatus.OPEN); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm ${filterStatus === TicketStatus.OPEN ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><AlertCircle className="w-4 h-4" /> Abertos</button>
                <button onClick={() => { setFilterStatus(TicketStatus.IN_PROGRESS); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm ${filterStatus === TicketStatus.IN_PROGRESS ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Clock className="w-4 h-4" /> Em Andamento</button>
                <button onClick={() => { setFilterStatus(TicketStatus.PENDING); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm ${filterStatus === TicketStatus.PENDING ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><PauseCircle className="w-4 h-4" /> Pendentes</button>
                <button onClick={() => { setFilterStatus(TicketStatus.RESOLVED); setIsMobileMenuOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 text-sm ${filterStatus === TicketStatus.RESOLVED ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><CheckCircle2 className="w-4 h-4" /> Resolvidos</button>
              </div>
            </div>
          )}
        </div>
        {/* Share Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="px-4 py-2 mb-2 bg-slate-800/50 rounded border border-slate-700/50">
            <p className="text-xs text-slate-400 mb-1">Link do Sistema:</p>
            <p className="text-[10px] font-mono text-blue-300 break-all mb-2 select-all leading-tight">{APP_LINK}</p>
            <button onClick={handleShare} className={`w-full flex items-center justify-center gap-2 text-xs py-1.5 rounded transition-colors ${isCopied ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>{isCopied ? <><Check className="w-3 h-3" /> Copiado!</> : <><Share2 className="w-3 h-3" /> Compartilhar</>}</button>
          </div>
          <button onClick={onBack} className="w-full px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-2"><span>← Sair do Sistema</span></button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Mobile Header - REMOVED Mail Icon from here */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between lg:hidden flex-shrink-0 shadow-md z-10">
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-lg">Equipe Ti MP</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 rounded hover:bg-slate-800">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* ANALYTICS VIEW */}
        {activeView === 'ANALYTICS' ? (
          <div className="flex-1 overflow-auto bg-slate-50 p-4 md:p-8">
             <div className="max-w-5xl mx-auto space-y-6 md:space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Dashboard Mensal</h2>
                      <p className="text-slate-500">Visão geral de performance.</p>
                    </div>
                    
                    {/* Notification Badge for Pending Tickets (Kept here as requested) */}
                    <div 
                      className="relative group cursor-pointer" 
                      onClick={() => { setActiveView('TICKETS'); setFilterStatus('ALL'); }}
                      title="Ver chamados pendentes"
                    >
                      <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm group-hover:shadow-md transition-all">
                        <Mail className="w-6 h-6 text-slate-600" />
                        {pendingCount > 0 && (
                          <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold h-6 min-w-[1.5rem] px-1.5 flex items-center justify-center rounded-full border-2 border-slate-50 shadow-sm animate-pulse z-10">
                            {pendingCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm"><input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="outline-none text-slate-800 font-medium bg-transparent" /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <div 
                    onClick={() => { setActiveView('TICKETS'); setFilterStatus('ALL'); setSearchTerm(''); }} 
                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition-all hover:border-blue-300 group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors"><LayoutDashboard className="w-6 h-6" /></div>
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-full">Total</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{analyticsData.totalTickets}</h3>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">Chamados registrados em {selectedMonth} <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" /></p>
                  </div>
                  
                  <div 
                    onClick={() => { setActiveView('TICKETS'); setFilterStatus('ALL'); setSearchTerm(analyticsData.mostActiveSector === 'Nenhum' ? '' : analyticsData.mostActiveSector); }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition-all hover:border-orange-300 group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-orange-50 rounded-lg text-orange-600 group-hover:bg-orange-100"><TrendingUp className="w-6 h-6" /></div>
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-full">Maior Demanda</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 truncate">{analyticsData.mostActiveSector}</h3>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">Setor com mais solicitações <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-orange-500" /></p>
                  </div>

                  <div 
                    onClick={() => { setActiveView('TICKETS'); setFilterStatus(TicketStatus.RESOLVED); setSearchTerm(''); }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition-all hover:border-green-300 group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-green-50 rounded-lg text-green-600 group-hover:bg-green-100"><CheckCircle2 className="w-6 h-6" /></div>
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-full">Eficiência</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{analyticsData.resolutionRate}%</h3>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">Taxa de resolução <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-green-500" /></p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><Users className="w-5 h-5 text-slate-500" />Solicitações por Setor</h3>
                  <div className="space-y-4">
                    {analyticsData.totalTickets === 0 ? (<div className="text-center py-12 text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200"><BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>Nenhum dado encontrado.</p></div>) : (analyticsData.sectorStats.map((stat) => { if (stat.count === 0) return null; const percentage = (stat.count / analyticsData.totalTickets) * 100; return (<div key={stat.sector} className="relative"><div className="flex justify-between items-end mb-1"><span className="font-medium text-slate-700">{stat.sector}</span><span className="text-sm text-slate-500 font-medium">{stat.count} chamados ({percentage.toFixed(0)}%)</span></div><div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden"><div className="bg-blue-600 h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }} /></div></div>); }))}
                  </div>
                </div>
             </div>
          </div>
        ) : (
          /* TICKET LIST VIEW */
          <>
            <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
              <h2 className="text-xl font-semibold text-slate-800">Lista de Chamados</h2>
              <div className="relative w-full md:w-auto">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-900 z-10" />
                <input 
                  type="text"
                  placeholder="Buscar chamados..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full md:w-64 placeholder-slate-500"
                />
              </div>
            </header>

            <div className="flex-1 overflow-auto p-4 md:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
                
                {/* Ticket List - Only show on mobile if no ticket is selected */}
                <div className={`lg:col-span-1 space-y-4 ${selectedTicket ? 'hidden lg:block' : 'block'}`}>
                  {filteredTickets.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100">
                      <ListFilter className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Nenhum chamado encontrado.</p>
                    </div>
                  ) : (
                    filteredTickets.map(ticket => (
                      <div 
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className={`bg-white p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md active:scale-98 ${selectedTicket?.id === ticket.id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex gap-2 flex-wrap">
                            {/* Only User Urgency Badge Displayed - Clean logic */}
                            {ticket.userSelectedUrgency === 'Urgente' ? (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white uppercase tracking-wider">
                                <AlertTriangle className="w-3 h-3" /> Urgente
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500 text-white uppercase tracking-wider">
                                <Clock className="w-3 h-3" /> Não Urgente
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 ml-auto whitespace-nowrap">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h3 className="font-medium text-slate-800 line-clamp-1">{safeRender(ticket.aiAnalysis?.summary || ticket.description)}</h3>
                        <p className="text-sm text-slate-500 mt-1">{ticket.requesterName} - {ticket.sector}</p>
                        <div className="flex items-center gap-2 mt-3 text-xs font-medium text-slate-600">
                          {getStatusIcon(ticket.status)}
                          {ticket.status}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Ticket Details View - Fixed z-index for mobile to cover sidebar/header */}
                <div className={`lg:col-span-2 h-full ${selectedTicket ? 'fixed inset-0 z-[60] bg-slate-50 p-4 lg:relative lg:inset-auto lg:p-0 lg:bg-transparent lg:z-auto' : 'hidden lg:block'}`}>
                  {selectedTicket ? (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col animate-fade-in">
                      <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start gap-4">
                        <div className="w-full">
                          <button 
                            onClick={() => setSelectedTicket(null)}
                            className="lg:hidden mb-4 text-sm text-slate-500 flex items-center gap-2 p-2 hover:bg-slate-100 rounded -ml-2"
                          >
                            ← Voltar para lista
                          </button>
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h2 className="text-2xl font-bold text-slate-900">Chamado #{selectedTicket.id}</h2>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${getStatusBadge(selectedTicket.status)}`}>{selectedTicket.status}</span>
                          </div>
                          <p className="text-slate-500">Aberto por <span className="font-medium text-slate-900">{selectedTicket.requesterName}</span> ({selectedTicket.sector})</p>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8">
                        
                        {/* Admin Note Display */}
                        {selectedTicket.adminNotes && (
                           <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                             <h4 className="text-xs font-bold text-yellow-800 uppercase tracking-wide mb-2 flex items-center gap-2">
                               <FileText className="w-4 h-4" /> Nota do Administrador
                             </h4>
                             <p className="text-slate-800 text-sm whitespace-pre-wrap">{selectedTicket.adminNotes}</p>
                           </div>
                        )}

                        {/* AI Analysis */}
                        {selectedTicket.aiAnalysis ? (
                          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                            <div className="flex items-center gap-2 mb-3 text-indigo-800 font-semibold">
                              <Bot className="w-5 h-5" />
                              <span>Análise de Inteligência Artificial</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                              <div className="md:col-span-2">
                                <span className="block text-indigo-400 font-medium text-xs uppercase mb-1">Categoria Identificada</span>
                                <span className="text-slate-800 font-medium">{safeRender(selectedTicket.aiAnalysis.category)}</span>
                              </div>
                              <div className="md:col-span-2">
                                <span className="block text-indigo-400 font-medium text-xs uppercase mb-1">Resumo Técnico</span>
                                <p className="text-slate-700">{safeRender(selectedTicket.aiAnalysis.summary)}</p>
                              </div>
                              <div className="md:col-span-2 bg-white p-3 rounded-lg border border-indigo-100">
                                <span className="block text-indigo-500 font-medium text-xs uppercase mb-1">Sugestão de Solução</span>
                                <p className="text-slate-800">{safeRender(selectedTicket.aiAnalysis.suggestedSolution)}</p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-slate-100 rounded-xl p-5 border border-slate-200 text-center text-slate-500">
                            Análise de IA não disponível para este chamado.
                          </div>
                        )}

                        <div>
                          <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3">Descrição Original</h4>
                          <p className="text-slate-700 leading-relaxed bg-white p-4 rounded-lg border border-slate-200">
                            {selectedTicket.description}
                          </p>
                        </div>

                        {selectedTicket.attachmentUrl && (
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                              {selectedTicket.attachmentType === 'video' ? <Video className="w-4 h-4" /> : 
                               selectedTicket.attachmentType === 'image' ? <ImageIcon className="w-4 h-4" /> :
                               <FileText className="w-4 h-4" />
                              } 
                              Anexo de {selectedTicket.attachmentType === 'video' ? 'Vídeo' : selectedTicket.attachmentType === 'image' ? 'Imagem' : 'Documento'}
                            </h4>
                            
                            {selectedTicket.attachmentType === 'document' ? (
                                <a 
                                  href={selectedTicket.attachmentUrl} 
                                  download={selectedTicket.attachmentName || "anexo"}
                                  className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors group"
                                >
                                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <FileText className="w-6 h-6" />
                                  </div>
                                  <div className="flex-1 overflow-hidden">
                                    <p className="font-medium text-slate-900 truncate">{selectedTicket.attachmentName || "Documento Anexado"}</p>
                                    <p className="text-xs text-slate-500">Clique para baixar</p>
                                  </div>
                                  <Download className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                                </a>
                            ) : (
                                <div className="bg-black rounded-xl overflow-hidden max-w-md shadow-lg mx-auto md:mx-0">
                                  {selectedTicket.attachmentType === 'video' ? (
                                    <video src={selectedTicket.attachmentUrl} controls className="w-full" />
                                  ) : (
                                    <img src={selectedTicket.attachmentUrl} alt="Attachment" className="w-full object-contain" />
                                  )}
                                </div>
                            )}
                          </div>
                        )}

                        {/* Updated Validation Section with 3 Options */}
                        <div className="mt-8 pt-6 border-t border-slate-100 pb-6">
                          <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Ações de Validação</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {/* Option 1: Resolved */}
                            <button
                              onClick={() => openValidationModal(TicketStatus.RESOLVED)}
                              className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-green-50 hover:border-green-200 hover:text-green-700 text-slate-600 flex flex-col items-center justify-center gap-2 transition-all group"
                            >
                              <div className="p-2 rounded-full bg-green-100 text-green-600 group-hover:bg-green-200">
                                <ThumbsUp className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-sm">Resolvido</span>
                            </button>

                            {/* Option 2: Pending */}
                            <button
                              onClick={() => openValidationModal(TicketStatus.PENDING)}
                              className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-yellow-50 hover:border-yellow-200 hover:text-yellow-700 text-slate-600 flex flex-col items-center justify-center gap-2 transition-all group"
                            >
                              <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 group-hover:bg-yellow-200">
                                <PauseCircle className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-sm">Pendente</span>
                            </button>

                            {/* Option 3: Not Resolved */}
                            <button
                              onClick={() => openValidationModal(TicketStatus.OPEN)} // Maps to Open (Not Resolved)
                              className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-600 flex flex-col items-center justify-center gap-2 transition-all group"
                            >
                              <div className="p-2 rounded-full bg-red-100 text-red-600 group-hover:bg-red-200">
                                <ThumbsDown className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-sm">Não Resolvido</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed hidden lg:flex">
                      <MoreHorizontal className="w-12 h-12 mb-4 opacity-30" />
                      <p>Selecione um chamado para ver os detalhes.</p>
                    </div>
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