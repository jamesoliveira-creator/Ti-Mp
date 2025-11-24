import React, { useState, useRef } from 'react';
import { Sector, Ticket, TicketStatus } from '../types';
import { Upload, Video, Image as ImageIcon, Loader2, CheckCircle, AlertTriangle, Clock, FileText } from 'lucide-react';
import { analyzeTicket } from '../services/geminiService';

interface UserPortalProps {
  onSubmitTicket: (ticket: Ticket) => void;
  onBack: () => void;
}

const UserPortal: React.FC<UserPortalProps> = ({ onSubmitTicket, onBack }) => {
  const [name, setName] = useState('');
  const [sector, setSector] = useState<Sector>(Sector.GERENCIA);
  const [urgency, setUrgency] = useState<'Normal' | 'Urgente'>('Normal');
  const [description, setDescription] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [attachmentType, setAttachmentType] = useState<'video' | 'image' | 'document' | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentFile(file);
      setAttachmentName(file.name);
      
      // Detect type based on MIME type or fallback to document
      if (file.type.startsWith('image/')) {
        setAttachmentType('image');
      } else if (file.type.startsWith('video/')) {
        setAttachmentType('video');
      } else {
        setAttachmentType('document');
      }

      // Convert to Base64 for persistence
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachmentPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Analyze with Gemini before submission to enrich the ticket immediately
      const analysis = await analyzeTicket(description, sector);

      const newTicket: Ticket = {
        id: Math.random().toString(36).substring(2, 9),
        requesterName: name,
        sector,
        description,
        userSelectedUrgency: urgency,
        // Note: attachmentFile is not stringifiable, so persistence relies on attachmentUrl (Base64)
        attachmentFile: attachmentFile || undefined,
        attachmentUrl: attachmentPreview || undefined,
        attachmentType: attachmentType || undefined,
        attachmentName: attachmentName || undefined,
        status: TicketStatus.OPEN,
        createdAt: new Date(),
        aiAnalysis: analysis
      };

      onSubmitTicket(newTicket);
      setSubmitted(true);
    } catch (error) {
      console.error("Error creating ticket", error);
      alert("Ocorreu um erro ao enviar o chamado.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setSector(Sector.GERENCIA);
    setUrgency('Normal');
    setDescription('');
    setAttachmentFile(null);
    setAttachmentPreview(null);
    setAttachmentType(null);
    setAttachmentName(null);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Chamado Enviado com Sucesso!</h2>
        <p className="text-slate-600 mb-8">Nossa equipe de TI já foi notificada e analisará seu problema.</p>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button 
            onClick={resetForm}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
          >
            Abrir Novo Chamado
          </button>
          <button 
            onClick={onBack}
            className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors w-full sm:w-auto"
          >
            Sair
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="mb-6 md:mb-8">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-blue-600 mb-4 flex items-center p-2 -ml-2 rounded hover:bg-slate-100 w-fit">
          ← Voltar para seleção
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Novo Chamado de TI</h1>
        <p className="text-slate-600 mt-2 text-sm md:text-base">Descreva seu problema para que possamos ajudar.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Seu Nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 md:py-2 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Ex: João Silva"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Seu Setor</label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as Sector)}
              className="w-full px-4 py-3 md:py-2 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            >
              {Object.values(Sector).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Urgency Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-900 mb-2">Nível de Urgência</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setUrgency('Normal')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all ${
                urgency === 'Normal'
                  ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span className="font-medium">Normal</span>
            </button>
            <button
              type="button"
              onClick={() => setUrgency('Urgente')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all ${
                urgency === 'Urgente'
                  ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Urgente</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-900 mb-2">Descrição do Problema</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 md:py-2 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="Descreva detalhadamente o que está acontecendo..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-900 mb-2">Anexos (Opcional)</label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 rounded-lg p-6 md:p-8 text-center cursor-pointer hover:bg-slate-50 transition-colors active:bg-slate-100"
          >
            {attachmentPreview ? (
              <div className="relative w-full max-w-xs mx-auto">
                {attachmentType === 'video' ? (
                  <video src={attachmentPreview} controls className="rounded-lg w-full shadow-md" />
                ) : attachmentType === 'image' ? (
                  <img src={attachmentPreview} alt="Preview" className="rounded-lg w-full shadow-md object-cover" />
                ) : (
                  /* Visualização Genérica para Documentos */
                  <div className="flex flex-col items-center justify-center p-4 bg-slate-100 rounded-lg border border-slate-200">
                    <FileText className="w-12 h-12 text-slate-500 mb-2" />
                    <span className="text-sm font-medium text-slate-700 truncate max-w-xs">{attachmentName || 'Documento'}</span>
                  </div>
                )}
                <p className="text-xs text-slate-500 mt-2">Clique para alterar o arquivo</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3">
                  <div className="flex gap-1">
                    <ImageIcon className="w-5 h-5 text-blue-600" />
                    <Video className="w-5 h-5 text-blue-600" />
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-900">Clique para enviar vídeo, imagem ou documento</p>
                <p className="text-xs text-slate-500 mt-1">JPG, PNG, MP4, PDF, DOC, XLS (Máx 50MB)</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,image/*,.pdf,.doc,.docx,.xls,.xlsx"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <div className="pt-2 md:pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white font-semibold py-3.5 md:py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-blue-200 active:scale-[0.99]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Processando...
              </>
            ) : (
              <>
                Enviar Chamado <Upload className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserPortal;