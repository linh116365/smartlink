
import { User, Domain, Link, UserRole, Plan, SMTPSettings, UserStatus, TelegramSettings, SiteIdentity, PaymentSettings, PaymentRequest, TempMailbox, TempEmailMessage, AuthSettings } from '../types';
import { INITIAL_SYSTEM_DOMAINS, MOCK_USER, DEFAULT_PLANS } from '../constants';

const STORE_KEY = 'smartlink_db_v8'; // Bumped version to v8 to apply new defaults

class Store {
  currentUser: User;
  users: User[]; 
  domains: Domain[];
  links: Link[];
  plans: Plan[];
  paymentRequests: PaymentRequest[]; 
  tempMailboxes: TempMailbox[];
  tempEmails: TempEmailMessage[];
  smtpSettings: SMTPSettings;
  telegramSettings: TelegramSettings;
  siteIdentity: SiteIdentity;
  paymentSettings: PaymentSettings;
  authSettings: AuthSettings;

  // Observer Pattern Listeners
  private listeners: (() => void)[] = [];

  constructor() {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.currentUser = parsed.currentUser || { ...MOCK_USER };
        this.users = parsed.users || [this.currentUser];
        this.domains = parsed.domains || [...INITIAL_SYSTEM_DOMAINS];
        this.links = parsed.links || [];
        this.plans = parsed.plans || [...DEFAULT_PLANS];
        this.paymentRequests = parsed.paymentRequests || [];
        this.tempMailboxes = parsed.tempMailboxes || [];
        this.tempEmails = parsed.tempEmails || [];
        this.smtpSettings = parsed.smtpSettings || this._defaultSMTP();
        this.telegramSettings = parsed.telegramSettings || this._defaultTelegram();
        this.siteIdentity = parsed.siteIdentity || this._defaultSiteIdentity();
        this.paymentSettings = parsed.paymentSettings || this._defaultPaymentSettings();
        this.authSettings = parsed.authSettings || this._defaultAuthSettings();
        
        // Fix: Ensure new plans from code (like Distribution) are added to existing data
        DEFAULT_PLANS.forEach(defPlan => {
            if (!this.plans.find(p => p.id === defPlan.id)) {
                this.plans.push(defPlan);
            }
        });

      } else {
        throw new Error('No saved data');
      }
    } catch (e) {
      this.currentUser = { ...MOCK_USER };
      this.users = [{ ...MOCK_USER, createdAt: new Date().toISOString() }];
      this.domains = [...INITIAL_SYSTEM_DOMAINS];
      this.links = [];
      this.plans = [...DEFAULT_PLANS];
      this.paymentRequests = [];
      this.tempMailboxes = [];
      this.tempEmails = [];
      this.smtpSettings = this._defaultSMTP();
      this.telegramSettings = this._defaultTelegram();
      this.siteIdentity = this._defaultSiteIdentity();
      this.paymentSettings = this._defaultPaymentSettings();
      this.authSettings = this._defaultAuthSettings();
      this._seedData();
      this._save();
    }

    this._ensureSystemAdmin();
  }

  // --- Observer Pattern Implementation ---
  
  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private _notify() {
    this.listeners.forEach(listener => listener());
  }

  // ----------------------------------------

  private _defaultSMTP(): SMTPSettings {
    return { host: '', port: '', user: '', pass: '', fromEmail: '', isEnabled: false };
  }

  private _defaultTelegram(): TelegramSettings {
    return { 
      botToken: '', 
      chatId: '', 
      isEnabled: false,
      notifyOnNewUser: true,
      notifyOnNewLink: true,
      notifyOnNewDomain: true
    };
  }

  private _defaultSiteIdentity(): SiteIdentity {
    return {
      siteName: 'SmartLink',
      logoUrl: '',
      metaDescription: 'The intelligent URL shortener with AI-powered analytics.',
      metaKeywords: 'url shortener, link management, analytics'
    };
  }

  private _defaultPaymentSettings(): PaymentSettings {
    return {
      crypto: {
        enabled: true,
        walletAddress: '0xb0c5b6fc8d901b00e45b8a9ed171a4f177caac47',
        network: 'BEP20',
        notes: ''
      },
      paypal: {
        enabled: true,
        paypalMeLink: 'https://www.paypal.com/paypalme/thichchiase'
      }
    };
  }

  private _defaultAuthSettings(): AuthSettings {
    return {
      google: {
        enabled: true,
        clientId: '',
        clientSecret: ''
      }
    };
  }

  private _ensureSystemAdmin() {
    const adminEmail = 'info@like4share.com';
    const adminId = 'adminexe';
    const existsIndex = this.users.findIndex(u => u.id === adminId);

    if (existsIndex === -1) {
        // Create if not exists
        const sysAdmin: User = {
            id: adminId,
            name: 'System Admin',
            email: adminEmail,
            role: UserRole.ADMIN,
            planId: 'vip',
            status: UserStatus.ACTIVE,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AdminExe',
            createdAt: new Date().toISOString()
        };
        this.users.push(sysAdmin);
        this._save();
    } else {
        // Ensure email is updated if exists (in case it was the old email)
        if (this.users[existsIndex].email !== adminEmail) {
            this.users[existsIndex].email = adminEmail;
            this._save();
        }
    }
  }

  private _save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        currentUser: this.currentUser,
        users: this.users,
        domains: this.domains,
        links: this.links,
        plans: this.plans,
        paymentRequests: this.paymentRequests,
        tempMailboxes: this.tempMailboxes,
        tempEmails: this.tempEmails,
        smtpSettings: this.smtpSettings,
        telegramSettings: this.telegramSettings,
        siteIdentity: this.siteIdentity,
        paymentSettings: this.paymentSettings,
        authSettings: this.authSettings
      }));
      // Notify all listeners that data has changed
      this._notify();
    } catch (e) {
      console.error('Failed to save to storage', e);
      // Even if save fails, notify listeners so UI updates
      this._notify();
    }
  }

  private async _sendTelegramAlert(message: string) {
    const { botToken, chatId, isEnabled } = this.telegramSettings;
    if (!isEnabled || !botToken || !chatId) return;

    try {
      const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `[${this.siteIdentity.siteName} Alert]\n${message}`,
          parse_mode: 'HTML'
        })
      });
    } catch (e) {
      console.warn('Failed to send Telegram notification', e);
    }
  }

  private _seedData() {
    this.domains.push({
      id: 'd-vip-1',
      domain: 'brand.io',
      ownerId: 'u1',
      isVerified: true,
      dnsType: 'CNAME',
      dnsValue: 'alias.smart.link',
      createdAt: new Date().toISOString()
    });

    const today = new Date().toISOString().split('T')[0];
    for (let i = 0; i < 3; i++) {
      this.links.push({
        id: `l-${i}`,
        originalUrl: `https://example.com/smart-page-${i}`,
        shortCode: `smart${i}`,
        domainId: INITIAL_SYSTEM_DOMAINS[0].id,
        title: `Smart Page Demo ${i}`,
        description: `This is a demo description for page ${i}`,
        creatorId: 'u1',
        createdAt: new Date().toISOString(),
        views: Math.floor(Math.random() * 100),
        clicksHistory: [
          { date: today, count: Math.floor(Math.random() * 10) },
          { date: '2023-10-25', count: Math.floor(Math.random() * 20) }
        ]
      });
    }
  }

  // --- Temp Mail Logic ---
  
  createTempMailbox(userId: string, username: string, domainId: string): TempMailbox {
      const domain = this.domains.find(d => d.id === domainId);
      if (!domain) throw new Error("Invalid domain");

      const email = `${username.toLowerCase().replace(/[^a-z0-9]/g, '')}@${domain.domain}`;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 3);

      const newMailbox: TempMailbox = {
          id: `tm-${Date.now()}`,
          email,
          userId,
          domainId,
          createdAt: new Date().toISOString(),
          expiresAt: expiresAt.toISOString()
      };

      this.tempMailboxes.unshift(newMailbox);
      
      // Welcome Email
      const welcomeMsg: TempEmailMessage = {
          id: `msg-${Date.now()}`,
          mailboxId: newMailbox.id,
          from: 'system@smart.link',
          subject: 'Welcome to your Temp Mail',
          body: `<p>Your temporary email address <b>${email}</b> is ready.</p><p>It will remain active for 3 days.</p>`,
          receivedAt: new Date().toISOString(),
          isRead: false
      };
      this.tempEmails.push(welcomeMsg);

      this._save();
      return newMailbox;
  }

  getTempMailboxes(userId: string, role: UserRole): TempMailbox[] {
      const now = new Date();
      if (role === UserRole.ADMIN) {
          // Admin sees EVERYTHING (Active + Expired)
          return this.tempMailboxes;
      }
      // User sees ONLY their OWN mails that are NOT EXPIRED
      return this.tempMailboxes.filter(tb => 
          tb.userId === userId && new Date(tb.expiresAt) > now
      );
  }

  getTempEmails(mailboxId: string): TempEmailMessage[] {
      return this.tempEmails.filter(m => m.mailboxId === mailboxId).sort((a, b) => 
        new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
      );
  }

  markEmailRead(msgId: string) {
      // Immutable update
      this.tempEmails = this.tempEmails.map(m => 
          m.id === msgId ? { ...m, isRead: true } : m
      );
      this._save();
  }

  // Simulation: Add random email when refreshed
  refreshMailbox(mailboxId: string) {
      // Don't refresh expired mailboxes
      const mb = this.tempMailboxes.find(m => m.id === mailboxId);
      if (!mb || new Date(mb.expiresAt) < new Date()) return;

      if (Math.random() > 0.6) { // 40% chance to get email on refresh
          const senders = ['newsletter@tech.io', 'support@amazon.fake', 'alert@bank.scam', 'promo@shop.xyz'];
          const subjects = ['Your Weekly Update', 'Order Confirmed', 'Security Alert', 'Huge Discount inside!'];
          
          const newMsg: TempEmailMessage = {
              id: `msg-${Date.now()}-${Math.floor(Math.random()*1000)}`,
              mailboxId,
              from: senders[Math.floor(Math.random() * senders.length)],
              subject: subjects[Math.floor(Math.random() * subjects.length)],
              body: `<p>This is a simulated incoming email received at ${new Date().toLocaleTimeString()}.</p><p>Content would go here.</p>`,
              receivedAt: new Date().toISOString(),
              isRead: false
          };
          this.tempEmails.unshift(newMsg);
          this._save();
      }
  }


  // --- User Management ---
  updateCurrentUser(updates: Partial<User>) {
    this.currentUser = { ...this.currentUser, ...updates };
    this.users = this.users.map(u => u.id === this.currentUser.id ? this.currentUser : u);
    this._save();
  }

  getAllUsers(): User[] {
    // Return copy for React re-render
    return [...this.users];
  }

  getUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  updateUserById(id: string, updates: Partial<User>) {
    this.users = this.users.map(u => u.id === id ? { ...u, ...updates } : u);
    if (this.currentUser.id === id) {
      this.currentUser = { ...this.currentUser, ...updates };
    }
    this._save();
  }

  createUser(user: User) {
    this.users.push(user);
    this._save();
  }

  deleteUser(id: string) {
    if (id === 'adminexe') {
        console.warn("Cannot delete system admin");
        return;
    }

    this.users = this.users.filter(u => u.id !== id);
    this.links = this.links.filter(l => l.creatorId !== id);
    // Hard delete related data
    this.domains = this.domains.filter(d => d.ownerId !== id);
    this.paymentRequests = this.paymentRequests.filter(p => p.userId !== id);
    this.tempMailboxes = this.tempMailboxes.filter(t => t.userId !== id);
    
    // If current user is deleted (rare case), logout logic handled by app
    this._save();
  }

  upgradeUserPlan(userId: string, planId: string) {
    const plan = this.getPlan(planId);
    if (!plan) return;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    this.updateUserById(userId, {
        planId: planId,
        planExpiresAt: expiresAt.toISOString()
    });
  }

  // --- Payment Request Logic ---
  
  createPaymentRequest(userId: string, planId: string, method: 'crypto' | 'paypal', transactionCode?: string) {
      const user = this.getUserById(userId);
      const plan = this.getPlan(planId);
      if (!user || !plan) return;

      const request: PaymentRequest = {
          id: `pay-${Date.now()}`,
          userId,
          userName: user.name,
          planId,
          planName: plan.name,
          amount: plan.price,
          method,
          status: 'pending',
          createdAt: new Date().toISOString(),
          transactionCode
      };

      this.paymentRequests.unshift(request);
      this._save();

      // Telegram Notification
      const methodText = method === 'crypto' ? 'Crypto' : 'PayPal';
      const codeText = transactionCode ? `\nCode: <code>${transactionCode}</code>` : '';
      this._sendTelegramAlert(
          `💸 <b>New Payment Verification Needed</b>\n` +
          `User: ${user.name} (${user.email})\n` +
          `Plan: ${plan.name} ($${plan.price})\n` +
          `Method: ${methodText}${codeText}\n` +
          `<i>Please check Admin Transactions to approve.</i>`
      );
  }

  getPaymentRequests(): PaymentRequest[] {
      return [...this.paymentRequests];
  }

  getPendingPaymentRequestsCount(): number {
      return this.paymentRequests.filter(r => r.status === 'pending').length;
  }

  approvePaymentRequest(requestId: string) {
      // Immutable update pattern
      const requestIndex = this.paymentRequests.findIndex(r => r.id === requestId);
      if (requestIndex >= 0 && this.paymentRequests[requestIndex].status === 'pending') {
          // Create new object
          const updatedRequest = { ...this.paymentRequests[requestIndex], status: 'approved' as const };
          // Create new array
          const newRequests = [...this.paymentRequests];
          newRequests[requestIndex] = updatedRequest;
          
          this.paymentRequests = newRequests;
          this.upgradeUserPlan(updatedRequest.userId, updatedRequest.planId);
          this._save();
      }
  }

  rejectPaymentRequest(requestId: string) {
      // Immutable update pattern
      const requestIndex = this.paymentRequests.findIndex(r => r.id === requestId);
      if (requestIndex >= 0 && this.paymentRequests[requestIndex].status === 'pending') {
          const updatedRequest = { ...this.paymentRequests[requestIndex], status: 'rejected' as const };
          const newRequests = [...this.paymentRequests];
          newRequests[requestIndex] = updatedRequest;
          
          this.paymentRequests = newRequests;
          this._save();
      }
  }

  // --- Auth & Login ---
  
  authenticate(email: string, name: string = 'User'): User {
    const existingUser = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existingUser) {
        if (existingUser.status === UserStatus.LOCKED) {
            throw new Error('Account is locked. Please contact support.');
        }
        this.currentUser = existingUser;
        this._save();
        return existingUser;
    } else {
        const newUser: User = {
            id: `u-${Date.now()}`,
            name: name,
            email: email,
            role: UserRole.USER,
            planId: this.plans[0]?.id || 'free',
            status: UserStatus.ACTIVE,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
            createdAt: new Date().toISOString()
        };
        this.users.push(newUser);
        this.currentUser = newUser;
        this._save();
        
        if (this.telegramSettings.notifyOnNewUser) {
          this._sendTelegramAlert(`👤 <b>New User Registered</b>\nName: ${name}\nEmail: ${email}`);
        }

        return newUser;
    }
  }

  // --- Plan Management ---

  getPlans(): Plan[] {
    return [...this.plans];
  }

  getPlan(planId: string): Plan {
    return this.plans.find(p => p.id === planId) || this.plans[0];
  }

  savePlan(updatedPlan: Plan) {
    const idx = this.plans.findIndex(p => p.id === updatedPlan.id);
    if (idx >= 0) {
      this.plans[idx] = updatedPlan;
    } else {
      this.plans.push(updatedPlan);
    }
    this._save();
  }

  deletePlan(planId: string) {
    if (planId === 'free') return; 
    this.plans = this.plans.filter(p => p.id !== planId);
    this._save();
  }

  // --- Settings Management ---
  
  getSMTP(): SMTPSettings { return this.smtpSettings; }
  saveSMTP(settings: SMTPSettings) { this.smtpSettings = settings; this._save(); }

  getTelegramSettings(): TelegramSettings { return this.telegramSettings; }
  saveTelegramSettings(settings: TelegramSettings) { this.telegramSettings = settings; this._save(); }

  getSiteIdentity(): SiteIdentity { return this.siteIdentity; }
  saveSiteIdentity(settings: SiteIdentity) { this.siteIdentity = settings; this._save(); }

  getPaymentSettings(): PaymentSettings { return this.paymentSettings; }
  savePaymentSettings(settings: PaymentSettings) { this.paymentSettings = settings; this._save(); }
  
  getAuthSettings(): AuthSettings { return this.authSettings; }
  saveAuthSettings(settings: AuthSettings) { this.authSettings = settings; this._save(); }

  // --- Link Management ---

  getLinks(userId: string, role: UserRole) {
    if (role === UserRole.ADMIN) {
      // return a copy to prevent reference issues
      return [...this.links]; 
    }
    return this.links.filter(l => l.creatorId === userId);
  }
  
  getUserLinkCount(userId: string): number {
    return this.links.filter(l => l.creatorId === userId).length;
  }

  getLinkByCode(code: string): Link | undefined {
    return this.links.find(l => l.shortCode === code);
  }

  incrementLinkViews(linkId: string) {
    const link = this.links.find(l => l.id === linkId);
    if (link) {
      link.views += 1;
      const today = new Date().toISOString().split('T')[0];
      const historyIndex = link.clicksHistory.findIndex(h => h.date === today);
      if (historyIndex >= 0) {
        link.clicksHistory[historyIndex].count += 1;
      } else {
        link.clicksHistory.push({ date: today, count: 1 });
      }
      this._save();
    }
  }

  addLink(link: Link) {
    this.links.unshift(link);
    this._save();

    if (this.telegramSettings.notifyOnNewLink) {
       const user = this.getUserById(link.creatorId);
       const creatorName = user ? user.name : 'Guest';
       this._sendTelegramAlert(`🔗 <b>New Link Created</b>\nTitle: ${link.title}\nBy: ${creatorName}\nDest: ${link.originalUrl}`);
    }
  }

  updateLink(id: string, updates: Partial<Link>) {
    this.links = this.links.map(l => l.id === id ? { ...l, ...updates } : l);
    this._save();
  }

  deleteLink(id: string) {
    this.links = this.links.filter(l => l.id !== id);
    this._save();
  }

  // --- Domain Management ---

  getDomains(userId: string, role: UserRole) {
    if (role === UserRole.ADMIN) {
        // Return a copy to ensure React re-renders on change
        return [...this.domains];
    }
    return this.domains.filter(d => 
        (d.ownerId === null || d.ownerId === userId) && !d.deletedAt
    );
  }

  addDomain(domain: Domain) {
    this.domains.push(domain);
    this._save();

    if (this.telegramSettings.notifyOnNewDomain) {
       const user = this.getUserById(domain.ownerId || '');
       const ownerName = user ? user.name : 'System';
       this._sendTelegramAlert(`🌐 <b>New Domain Added</b>\nDomain: ${domain.domain}\nOwner: ${ownerName}`);
    }
  }

  deleteDomain(id: string, deletedByUserId: string) {
    // Immutable update is key for React to detect changes in the array items
    this.domains = this.domains.map(d => {
        if (d.id === id) {
            return {
                ...d,
                deletedAt: new Date().toISOString(),
                deletedBy: deletedByUserId,
                isVerified: false
            };
        }
        return d;
    });
    this._save();
  }

  // --- Stats & Utils ---

  getDailyCreatedCount(userId: string): number {
    const today = new Date().toISOString().split('T')[0];
    return this.links.filter(l => 
      l.creatorId === userId && l.createdAt.startsWith(today)
    ).length;
  }

  canCreateLink(userId: string, planId: string): boolean {
    const count = this.getDailyCreatedCount(userId);
    const plan = this.getPlan(planId);
    return count < plan.dailyLimit;
  }
}

export const appStore = new Store();
