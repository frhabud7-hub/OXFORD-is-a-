
export interface FileContent {
  path: string;
  content: string;
  language: string;
}

export interface AppSchema {
  name: string;
  description: string;
  previewHtml: string;
  frontend: FileContent[];
  backend: FileContent[];
  database: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  balance: number;
  isLoggedIn: boolean;
  isAdmin?: boolean;
  avatar?: string;
  banner?: string;
  bio?: string;
  registrationDate: string;
  status: 'active' | 'banned';
}

export interface Coupon {
  code: string;
  discount: number; // Percentage or flat amount
  expiry: string;
  usedBy: string[];
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  message: string;
  status: 'open' | 'closed';
  timestamp: number;
}

export interface PaymentGateway {
  id: string;
  name: string;
  active: boolean;
  details: string;
  icon?: string;
  description?: string;
}

export interface SiteConfig {
  name: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  heroTitle: string;
  heroSubtitle: string;
  services: string[];
  paymentGateways: PaymentGateway[];
  footerText: string;
  coinPrice: number; // Price per coin
  coupons: Coupon[];
  announcements: string[];
  systemInstruction: string;
  blockedIPs: string[];
  apiStatus: 'active' | 'maintenance';
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  coins: number;
  receiptImage: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
  gatewayName: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export enum ViewMode {
  Landing = 'landing',
  Dashboard = 'dashboard',
  Builder = 'builder',
  Profile = 'profile',
  Admin = 'admin'
}
