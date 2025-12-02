
import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import { appStore } from '../services/store';
import { t, setLanguage, getLanguage, subscribeLanguage, Language } from '../services/i18n';
import { 
  LayoutDashboard, 
  Link as LinkIcon, 
  Globe, 
  Settings, 
  LogOut, 
  Crown,
  Menu,
  X,
  Zap,
  Users,
  CreditCard,
  Server,
  DollarSign,
  Moon,
  Sun,
  ChevronDown,
  Mail
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
  user: User;
  onUserUpdate: (u: User) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate, user, onUserUpdate, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState(appStore.getSiteIdentity());
  const [pendingTxCount, setPendingTxCount] = useState(0);
  
  // Appearance State
  const [darkMode, setDarkMode] = useState(localStorage.getItem('smartlink_theme') === 'dark');
  const [lang, setLang] = useState(getLanguage());
  
  // Dropdown States
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const langMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Apply Site Settings (Title, Meta)
  useEffect(() => {
    document.title = siteSettings.siteName + ' - ' + siteSettings.metaDescription;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', siteSettings.metaDescription);

    setPendingTxCount(appStore.getPendingPaymentRequestsCount());
    const interval = setInterval(() => {
        setPendingTxCount(appStore.getPendingPaymentRequestsCount());
    }, 5000);

    const unsub = subscribeLanguage(() => setLang(getLanguage()));

    return () => {
        clearInterval(interval);
        unsub();
    }
  }, [siteSettings]);

  // Apply Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('smartlink_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('smartlink_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const toggleRole = () => {
    const newRole = user.role === UserRole.USER ? UserRole.ADMIN : UserRole.USER;
    const updatedUser = { ...user, role: newRole };
    appStore.updateUserById(user.id, { role: newRole });
    onUserUpdate(updatedUser);
  };

  const NavItem = ({ page, icon: Icon, label, badge }: { page: string; icon: any; label: string; badge?: number }) => (
    <button
      onClick={() => {
        onNavigate(page);
        setSidebarOpen(false);
      }}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 mb-1 group ${
        activePage === page 
          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 font-semibold' 
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
      }`}
    >
      <div className="flex items-center space-x-3">
        <Icon size={20} className={activePage === page ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'} />
        <span>{t(label) || label}</span>
      </div>
      {badge && badge > 0 ? (
          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{badge}</span>
      ) : null}
    </button>
  );

  const currentPlanName = appStore.getPlan(user.planId)?.name || user.planId;

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'zh', name: 'Tiếng Trung', flag: '🇨🇳' },
    { code: 'ar', name: 'Tiếng Ả Rập', flag: '🇸🇦' },
    { code: 'km', name: 'Tiếng Campuchia', flag: '🇰🇭' },
    { code: 'ko', name: 'Tiếng Hàn Quốc', flag: '🇰🇷' },
  ];

  const currentLangObj = languages.find(l => l.code === lang) || languages[0];

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-900 flex overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transform transition-transform duration-300 ease-in-out flex flex-col
        md:relative md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-700">
             {siteSettings.logoUrl ? (
                <img src={siteSettings.logoUrl} alt="Logo" className="w-8 h-8 rounded-lg mr-3" />
            ) : (
                <div className="bg-primary-600 text-white p-1.5 rounded-lg mr-3 shadow-lg shadow-primary-500/30">
                  <Zap size={18} fill="currentColor" />
                </div>
            )}
            <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-white truncate">{siteSettings.siteName}</span>
            <button 
                onClick={() => setSidebarOpen(false)} 
                className="ml-auto md:hidden text-slate-400 hover:text-slate-600"
            >
                <X size={20} />
            </button>
          </div>

          {/* Nav Links */}
          <div className="flex-1 overflow-y-auto py-6 px-4">
             <div className="mb-6">
                <p className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">{t('dashboard')}</p>
                <NavItem page="dashboard" icon={LayoutDashboard} label="dashboard" />
                <NavItem page="links" icon={LinkIcon} label={user.role === UserRole.ADMIN ? "all_links" : "my_links"} />
                <NavItem page="domains" icon={Globe} label="domains" />
                <NavItem page="temp-mail" icon={Mail} label="temp_mail" />
                <NavItem page="pricing" icon={Crown} label="pricing" />
             </div>

             {user.role === UserRole.ADMIN && (
                <div>
                    <p className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">{t('admin_controls')}</p>
                    <NavItem page="admin-users" icon={Users} label="manage_users" />
                    <NavItem page="admin-transactions" icon={DollarSign} label="transactions" badge={pendingTxCount} />
                    <NavItem page="admin-plans" icon={CreditCard} label="membership_plans" />
                    <NavItem page="admin-settings" icon={Server} label="system_settings" />
                </div>
             )}
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
             <button 
                onClick={toggleRole} 
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
             >
                 <span>Role: {user.role}</span>
                 <span className="text-lg leading-none">{user.role === UserRole.ADMIN ? '🛡️' : '👤'}</span>
             </button>
          </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
         {/* Top Header */}
         <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20">
            {/* Left: Toggle & Page Title */}
            <div className="flex items-center">
                <button 
                    onClick={() => setSidebarOpen(true)}
                    className="md:hidden p-2 -ml-2 mr-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                >
                    <Menu size={20} />
                </button>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
                
                {/* Language Selector */}
                <div className="relative" ref={langMenuRef}>
                    <button 
                        onClick={() => setLangMenuOpen(!langMenuOpen)}
                        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Change Language"
                    >
                        <span className="text-lg leading-none">{currentLangObj.flag}</span>
                        <span className="hidden sm:inline text-sm font-medium">{currentLangObj.name}</span>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`}/>
                    </button>

                    {langMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50 animate-fade-in-up">
                            {languages.map(l => (
                                <button
                                    key={l.code}
                                    onClick={() => {
                                        setLanguage(l.code);
                                        setLangMenuOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center space-x-3 hover:bg-slate-50 dark:hover:bg-slate-700 ${lang === l.code ? 'text-primary-600 dark:text-primary-400 font-medium bg-slate-50 dark:bg-slate-700' : 'text-slate-600 dark:text-slate-300'}`}
                                >
                                    <span className="text-lg">{l.flag}</span>
                                    <span>{l.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Dark Mode Toggle */}
                <button 
                    onClick={toggleDarkMode}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                    title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
                </button>

                {/* User Profile Dropdown */}
                <div className="relative ml-2" ref={userMenuRef}>
                    <button 
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        className="flex items-center space-x-3 pl-2 sm:pl-4 sm:border-l border-slate-200 dark:border-slate-700 focus:outline-none group"
                    >
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{user.name}</p>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{currentPlanName}</p>
                        </div>
                        <img 
                            src={user.avatar} 
                            alt={user.name} 
                            className="w-9 h-9 rounded-full border-2 border-slate-100 dark:border-slate-600 group-hover:border-primary-500 transition-colors"
                        />
                    </button>

                    {userMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-fade-in-up">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 mb-2 sm:hidden">
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                            </div>
                            
                            <button 
                                onClick={() => { onNavigate('pricing'); setUserMenuOpen(false); }}
                                className="w-full text-left px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center"
                            >
                                <Crown size={16} className="mr-2 text-amber-500"/> Upgrade Plan
                            </button>
                            <button 
                                onClick={() => { onNavigate('admin-settings'); setUserMenuOpen(false); }}
                                className="w-full text-left px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center"
                            >
                                <Settings size={16} className="mr-2"/> Settings
                            </button>
                            
                            <div className="h-px bg-slate-100 dark:bg-slate-700 my-2"></div>
                            
                            <button 
                                onClick={onLogout}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center"
                            >
                                <LogOut size={16} className="mr-2"/> Sign Out
                            </button>
                        </div>
                    )}
                </div>

            </div>
         </header>

         {/* Page Content Scroller */}
         <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
             <div className="max-w-7xl mx-auto">
                 {children}
             </div>
         </main>
      </div>
    </div>
  );
};

export default Layout;
