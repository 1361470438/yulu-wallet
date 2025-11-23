export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME'
}

export enum Category {
  FOOD = '餐饮',
  TRANSPORT = '交通',
  SHOPPING = '购物',
  ENTERTAINMENT = '娱乐',
  HOUSING = '居住',
  BILLS = '账单',
  MEDICAL = '医疗',
  OTHER = '其他'
}

export interface Transaction {
  id: string;
  amount: number;
  category: Category | string;
  merchant: string;
  date: string; // ISO String
  description?: string;
  type: TransactionType;
  aiReply?: string; // The fun reply from AI
  imageUrl?: string; // Base64 placeholder or URL
}

export interface AIParseResult {
  amount: number;
  category: string;
  merchant: string;
  date: string;
  description: string;
  reply: string;
}

export interface DailyStats {
  date: string;
  total: number;
}

export interface CategoryStats {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}

export interface AppSettings {
  apiKey: string;
  baseUrl: string;
  modelName: string;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
}

export enum Tab {
  HOME = 'HOME',
  STATS = 'STATS',
  CHAT = 'CHAT',
  SETTINGS = 'SETTINGS'
}