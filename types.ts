
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  LOCKED = 'LOCKED'
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  dailyLimit: number;
  linkExpirationDays: number | null; // null = forever
  allowCustomDomains: boolean;
  features: string[];
  isPopular?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  planId: string;
  planExpiresAt?: string | null;
  status: UserStatus;
  avatar: string;
  createdAt?: string;
}

export interface Domain {
  id: string;
  domain: string;
  ownerId: string | null;
  isVerified: boolean;
  dnsType: 'CNAME' | 'A';
  dnsValue: string;
  createdAt: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface Link {
  id: string;
  originalUrl: string;
  shortCode: string;
  domainId: string;
  title: string;
  description: string;
  thumbnail?: string;
  enableDeepLink?: boolean; // New Field for Deep Linking
  creatorId: string;
  createdAt: string;
  expiresAt?: string | null;
  views: number;
  clicksHistory: { date: string; count: number }[];
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  planId: string;
  planName: string;
  amount: number;
  method: 'crypto' | 'paypal';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  transactionCode?: string; // Optional code entered by user
}

export interface SMTPSettings {
  host: string;
  port: string;
  user: string;
  pass: string;
  fromEmail: string;
  isEnabled: boolean;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
  isEnabled: boolean;
  notifyOnNewUser: boolean;
  notifyOnNewLink: boolean;
  notifyOnNewDomain: boolean;
}

export interface SiteIdentity {
  siteName: string;
  logoUrl: string;
  metaDescription: string;
  metaKeywords: string;
}

export interface AuthSettings {
  google: {
    enabled: boolean;
    clientId: string;
    clientSecret: string;
  };
}

export interface PaymentSettings {
  crypto: {
    enabled: boolean;
    walletAddress: string;
    network: string;
    notes: string;
  };
  paypal: {
    enabled: boolean;
    paypalMeLink: string;
  };
}

export interface DashboardStats {
  totalLinks: number;
  totalViews: number;
  todayClicks: number;
  linksRemainingToday: number;
}

export interface TempMailbox {
  id: string;
  email: string;
  userId: string;
  domainId: string;
  createdAt: string;
  expiresAt: string; // 3 days retention
}

export interface TempEmailMessage {
  id: string;
  mailboxId: string;
  from: string;
  subject: string;
  body: string; // HTML or Text
  receivedAt: string;
  isRead: boolean;
}
