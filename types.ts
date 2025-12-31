
export enum Sector {
  GERENCIA = 'Gerência',
  COMPRAS = 'Compras',
  FINANCEIRO = 'Financeiro',
  QUALIDADE = 'Qualidade',
  RH = 'RH',
  LAB_ADM = 'Lab Adm',
  INDUSTRIA = 'Indústria',
  LAB_INDUSTRIA = 'Lab Indústria',
  ALMOXARIFADO = 'Almoxarifado',
  OFICINA = 'Oficina',
  PORTARIA = 'Portaria',
  PACK_HOUSE = 'Pack House',
  ENFERMAGEM = 'Enfermagem',
  IRRIGACAO = 'Irrigação'
}

export enum TicketStatus {
  OPEN = 'Aberto',
  IN_PROGRESS = 'Em Andamento',
  PENDING = 'Pendente',
  RESOLVED = 'Resolvido'
}

export enum Priority {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
  CRITICAL = 'Crítica'
}

export interface AIAnalysis {
  priority: Priority;
  summary: string;
  suggestedSolution: string;
  category: string;
}

export interface Ticket {
  id: string;
  requesterName: string;
  sector: Sector;
  description: string;
  userSelectedUrgency?: 'Normal' | 'Urgente';
  attachmentUrl?: string;
  attachmentFile?: File;
  attachmentName?: string;
  attachmentType?: 'video' | 'image' | 'document';
  status: TicketStatus;
  createdAt: Date;
  aiAnalysis?: AIAnalysis;
  adminNotes?: string;
}

export type UserRole = 'USER' | 'ADMIN' | null;
