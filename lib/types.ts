export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'escalated';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type AIModel = 'gemini';

export interface Message {
  id: string;
  role: 'customer' | 'agent';
  content: string;
  timestamp: string;
}

export interface Ticket {
  id: string;
  subject: string;
  customer: {
    name: string;
    email: string;
    avatar: string;
    tier: 'free' | 'pro' | 'enterprise';
    joinedDate: string;
    totalTickets: number;
  };
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  tags: string[];
}

export interface AISummary {
  model: AIModel;
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'frustrated';
  keyIssues: string[];
  suggestedPriority: TicketPriority;
  estimatedResolutionTime: string;
  customerRisk?: 'low' | 'medium' | 'high';
  agentNotes?: string;
}

export interface SuggestedReply {
  model: AIModel;
  tone: 'professional' | 'empathetic' | 'technical' | 'concise';
  content: string;
  reasoning: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  relevanceScore: number;
  url: string;
}

