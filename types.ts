
export enum UserRole {
  ADMIN = 'ADMIN',
  ANALYST = 'ANALYST',
  USER = 'USER'
}

export interface TokenUsage {
  date: string;
  usage: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tokensUsed: number;
  tokenQuota: number;
  tokenHistory: TokenUsage[];
}

export interface Document {
  id: string;
  userId: string;
  filename: string;
  fileType: 'pdf' | 'docx' | 'txt' | 'csv';
  fileSize: number;
  title: string;
  uploadDate: string;
  status: 'processing' | 'completed' | 'error';
  tags: string[];
  content?: string;
  isShared?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  sources?: string[];
  tokens?: number;
}

export interface Conversation {
  id: string;
  title: string;
  lastMessageAt: string;
  messages: Message[];
}

export interface AIAgent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  temperature: number;
  model: string;
  icon: string;
}

export interface AnalysisResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  entities: { name: string; type: string }[];
  topics: string[];
  summary: string;
}

export interface Notification {
  id: string;
  text: string;
  time: string;
  type: 'success' | 'warning' | 'info' | 'error';
  read: boolean;
}
