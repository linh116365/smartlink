
import { User, UserRole, Domain, Plan, UserStatus } from './types';

export const SYSTEM_DOMAIN_ID = 'sys-smart-1';

export const INITIAL_SYSTEM_DOMAINS: Domain[] = [
  {
    id: SYSTEM_DOMAIN_ID,
    domain: 'smart.link',
    ownerId: null,
    isVerified: true,
    dnsType: 'A',
    dnsValue: '1.1.1.1',
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    dailyLimit: 5,
    linkExpirationDays: null, // Forever
    allowCustomDomains: false,
    features: ['5 Links per day', 'Standard Analytics', 'System Domain', 'Ad-supported'],
    isPopular: false
  },
  {
    id: 'vip',
    name: 'VIP',
    price: 9,
    dailyLimit: 20,
    linkExpirationDays: null,
    allowCustomDomains: true,
    features: ['20 Links per day', 'Advanced Real-time Analytics', 'Custom Domains (DNS)', 'Mobile Deep Linking', 'AI Auto-Fill', 'No Ads'],
    isPopular: true
  },
  {
    id: 'distribution',
    name: 'Distribution',
    price: 50,
    dailyLimit: 9999,
    linkExpirationDays: null,
    allowCustomDomains: true,
    features: ['9999 Links per day', 'Mobile Deep Linking', 'Custom Domains (DNS)', 'No Ads', 'Temp Mail', 'Priority Support'],
    isPopular: false
  }
];

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Smart User',
  email: 'user@smart.link',
  role: UserRole.USER,
  planId: 'free',
  status: UserStatus.ACTIVE,
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
};