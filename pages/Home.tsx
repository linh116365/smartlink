
import React, { useState, useEffect, useRef } from 'react';
import { Zap, ShieldCheck, Globe, CheckCircle, ArrowRight, Link as LinkIcon, Sparkles, Copy, X, Mail, Moon, Sun, ChevronDown } from 'lucide-react';
import { appStore } from '../services/store';
import { Link } from '../types';
import { INITIAL_SYSTEM_DOMAINS } from '../constants';
import { t, subscribeLanguage, getLanguage, setLanguage, Language } from '../services/i18n';

interface HomeProps {
  onLogin: (email: string, name?: string, targetRoute?: string) => void;
}

const Home: React.FC<HomeProps> = ({ onLogin }) => {
  const [guestUrl, setGuestUrl] = useState('');
  const [createdLink, setCreatedLink] = useState<Link | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Login Modal State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginTarget, setLoginTarget] = useState('dashboard'); // Where to go after login

  // UI State
  const [lang, setLang] = useState(getLanguage());
  const [darkMode, setDarkMode] = useState(localStorage.getItem('smartlink_theme') === 'dark');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Fetch dynamic plans from store
  const plans = appStore.getPlans();
  const authSettings = appStore.getAuthSettings();

  // Subscribe to Language Changes
  useEffect(() => {
    const unsub = subscribeLanguage(() => setLang(getLanguage()));
    return () => { unsub(); };
  }, []);

  // Sync Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('smartlink_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('smartlink_theme', 'light');
    }
  }, [darkMode]);

  // Click Outside Listener for Lang Menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGuestShorten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestUrl) return;
    setIsLoading(true);

    setTimeout(() => {
      const shortCode = Math.random().toString(36).substring(2, 7);
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 3);

      const newLink: Link = {
        id: `guest-${Date.now()}`,
        originalUrl: guestUrl,
        shortCode: shortCode,
        domainId: INITIAL_SYSTEM_DOMAINS[0].id,
        title: 'Smart Guest Link',
        description: 'Link created by guest (Expires in 3 days)',
        creatorId: 'guest',
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
        views: 0,
        clicksHistory: []
      };

      appStore.addLink(newLink);
      setCreatedLink(newLink);
      setIsLoading(false);
      setGuestUrl('');
    }, 800);
  };

  const copyToClipboard = () => {
    if (createdLink) {
      const domain = INITIAL_SYSTEM_DOMAINS[0].domain;
      const url = `${domain}/${createdLink.shortCode}`;
      alert(`Copied: ${url}`);
    }
  };

  const openPublicLink = () => {
    if (!createdLink) return;
    const baseUrl = window.location.href.split('?')[0];
    const url = `${baseUrl}?c=${createdLink.shortCode}`;
    window.open(url, '_blank');
  };

  const handleSimulatedLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if(!loginEmail) return;
    onLogin(loginEmail, loginName || 'Smart User', loginTarget);
    setIsLoginModalOpen(false);
  };

  const openLogin = (target: string = 'dashboard') => {
      setLoginTarget(target);
      setIsLoginModalOpen(true);
  };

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
    <div className="min-h-screen bg-white dark:bg-slate-900 font-sans text-slate-900 dark:text-white transition-colors duration-200">
      {/* Navbar */}
      <nav className="fixed w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-1.5 rounded-lg shadow-lg shadow-primary-500/30">
                <Zap size={20} fill="currentColor" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">SmartLink</span>
            </div>
            
            <div className="flex items-center space-x-4 md:space-x-6">
                <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600 dark:text-slate-300">
                    <button 
                        onClick={() => openLogin('temp-mail')}
                        className="flex items-center space-x-1 hover:text-primary-600 transition-colors"
                    >
                        <Mail size={16} />
                        <span>{t('temp_mail')}</span>
                    </button>
                    <a href="#features" className="hover:text-primary-600 transition-colors">{t('features')}</a>
                    <a href="#pricing" className="hover:text-primary-600 transition-colors">{t('pricing')}</a>
                </div>

                {/* Dark Mode Toggle */}
                <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                {/* Language Selector */}
                <div className="relative" ref={langMenuRef}>
                    <button 
                        onClick={() => setLangMenuOpen(!langMenuOpen)}
                        className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1.5 rounded-lg transition-colors"
                    >
                        <span className="text-lg">{currentLangObj.flag}</span>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`}/>
                    </button>
                    {langMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50 animate-fade-in-up">
                            {languages.map(l => (
                                <button
                                    key={l.code}
                                    onClick={() => {
                                        setLanguage(l.code);
                                        setLangMenuOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 text-sm flex items-center space-x-3 hover:bg-slate-50 dark:hover:bg-slate-700 ${lang === l.code ? 'text-primary-600 dark:text-primary-400 font-medium bg-slate-50 dark:bg-slate-700' : 'text-slate-600 dark:text-slate-300'}`}
                                >
                                    <span>{l.flag}</span>
                                    <span>{l.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button 
                    onClick={() => openLogin('dashboard')}
                    className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white px-5 py-2 rounded-full hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-md flex items-center font-medium text-sm"
                >
                    <span>{t('login')}</span>
                </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 w-full -translate-x-1/2 h-full z-0 pointer-events-none">
           <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-200 dark:bg-primary-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-30 animate-blob"></div>
           <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-200 dark:bg-purple-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border border-primary-100 dark:border-primary-800">
            <Sparkles size={12} />
            <span>{t('new_ai_badge')}</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight">
            {t('hero_title_prefix')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600">{t('hero_title_suffix')}</span>
          </h1>
          <p className="text-xl text-slate-500 dark:text-slate-400 mb-12 max-w-2xl mx-auto">
            {t('hero_desc')}
          </p>

          {/* Guest Shortener Box */}
          <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-2xl shadow-primary-900/10 dark:shadow-none border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-2">
            <div className="flex-1 w-full relative">
               <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
               <input 
                  type="url" 
                  placeholder={t('paste_placeholder')} 
                  className="w-full pl-12 pr-4 py-4 rounded-xl outline-none text-slate-700 dark:text-slate-200 dark:bg-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  value={guestUrl}
                  onChange={(e) => setGuestUrl(e.target.value)}
               />
            </div>
            <button 
              onClick={handleGuestShorten}
              disabled={!guestUrl || isLoading}
              className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-primary-500/20 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isLoading ? t('shortening') : t('shorten_button')}
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-400">{t('guest_note')}</p>
        </div>
      </div>

      {/* Guest Result Modal */}
      {createdLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in-up">
           <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
              <div className="bg-primary-600 p-6 text-white flex justify-between items-start">
                 <div>
                    <h3 className="font-bold text-xl">Link Created!</h3>
                    <p className="text-primary-100 text-sm mt-1">Your smart link is ready to share.</p>
                 </div>
                 <button onClick={() => setCreatedLink(null)} className="text-white/80 hover:text-white"><X size={24}/></button>
              </div>
              <div className="p-8">
                 <div className="bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl p-4 flex items-center justify-between mb-6">
                    <span className="font-mono text-lg text-primary-600 dark:text-primary-400 font-semibold truncate mr-4">
                       {INITIAL_SYSTEM_DOMAINS[0].domain}/{createdLink.shortCode}
                    </span>
                    <div className="flex space-x-2">
                       <button onClick={openPublicLink} className="p-2 text-slate-500 dark:text-slate-300 hover:text-primary-600 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-500">
                          <Globe size={20} />
                       </button>
                       <button onClick={copyToClipboard} className="p-2 text-slate-500 dark:text-slate-300 hover:text-primary-600 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-500">
                          <Copy size={20} />
                       </button>
                    </div>
                 </div>

                 <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300 mb-6">
                    <p className="font-semibold mb-1">Guest Link expires in 3 days.</p>
                    <p>Create a free account to keep links forever, edit content, and track analytics.</p>
                 </div>

                 <button 
                  onClick={() => openLogin('dashboard')}
                  className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex justify-center items-center"
                 >
                   <span>Sign in to Manage</span>
                   <ArrowRight size={18} className="ml-2" />
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up">
           <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
             <div className="p-6 text-center">
               <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('welcome_back')}</h3>
               <p className="text-slate-500 dark:text-slate-400 mb-6">{t('login_register_desc')}</p>
               
               <form onSubmit={handleSimulatedLogin} className="space-y-4 mb-6">
                 <div className="text-left">
                   <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 mb-1 block">Email Address</label>
                   <div className="relative">
                     <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <input 
                       type="email" 
                       required 
                       placeholder="you@gmail.com" 
                       className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                       value={loginEmail}
                       onChange={(e) => setLoginEmail(e.target.value)}
                     />
                   </div>
                 </div>
                 
                 <div className="text-left">
                   <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 mb-1 block">Name (Optional for Login)</label>
                   <input 
                     type="text" 
                     placeholder="Your Name (For new registration)" 
                     className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                     value={loginName}
                     onChange={(e) => setLoginName(e.target.value)}
                   />
                 </div>

                 {authSettings.google.enabled && (
                    <button className="w-full bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center space-x-3 shadow-sm">
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        <span>{t('continue_google')}</span>
                    </button>
                 )}
                 {!authSettings.google.enabled && (
                    <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-primary-700 transition-all flex items-center justify-center shadow-lg shadow-primary-500/30">
                        Continue
                    </button>
                 )}
               </form>

               <div className="border-t border-slate-100 dark:border-slate-700 pt-4 text-xs text-slate-400">
                  <p>This is a simulated authentication.</p>
                  <p>Existing users will be logged in. New emails will be registered.</p>
               </div>
               
               <button onClick={() => setIsLoginModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                  <X size={20} />
               </button>
             </div>
           </div>
        </div>
      )}

      {/* Features Grid */}
      <div id="features" className="py-24 bg-slate-50 dark:bg-slate-900">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
               <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('why_choose')}</h2>
               <p className="mt-4 text-slate-500 dark:text-slate-400">{t('why_choose_desc')}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
               {[
                  {
                     icon: ShieldCheck, 
                     title: t('feature_safe_title'), 
                     desc: t('feature_safe_desc'),
                     color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                  },
                  {
                     icon: Globe, 
                     title: t('feature_domain_title'), 
                     desc: t('feature_domain_desc'),
                     color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  },
                  {
                     icon: Sparkles, 
                     title: t('feature_ai_title'), 
                     desc: t('feature_ai_desc'),
                     color: "text-purple-500 bg-purple-50 dark:bg-purple-900/20"
                  }
               ].map((feature, idx) => (
                  <div key={idx} className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-shadow">
                     <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${feature.color}`}>
                        <feature.icon size={24} />
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                     <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                  </div>
               ))}
            </div>
         </div>
      </div>

      {/* Pricing Section - Dynamic */}
      <div id="pricing" className="py-24 bg-white dark:bg-slate-900">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
               <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('pricing_title')}</h2>
               <p className="mt-4 text-slate-500 dark:text-slate-400">{t('pricing_desc')}</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
               {plans.map(plan => (
                  <div key={plan.id} className={`p-8 rounded-3xl border relative flex flex-col transition-all duration-300 ${
                     plan.isPopular 
                        ? 'border-2 border-primary-600 bg-white dark:bg-slate-800 shadow-2xl scale-105 z-10' 
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shadow-sm'
                  }`}>
                     {plan.isPopular && (
                        <div className="absolute top-0 right-0 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">POPULAR</div>
                     )}

                     <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                     <div className="mt-4 flex items-baseline">
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-white">${plan.price}</span>
                        <span className="ml-1 text-slate-500 dark:text-slate-400">/mo</span>
                     </div>
                     <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm">
                        {plan.dailyLimit} links per day
                     </p>
                     
                     <ul className="mt-8 space-y-4 mb-8 flex-1">
                        {plan.features.map((feature, i) => (
                           <li key={i} className="flex items-start text-slate-700 dark:text-slate-300 text-sm">
                              <CheckCircle size={18} className="text-primary-600 mr-3 flex-shrink-0 mt-0.5" />
                              {feature}
                           </li>
                        ))}
                     </ul>
                     
                     <button 
                        onClick={() => openLogin('pricing')}
                        className={`w-full font-bold py-3 rounded-xl transition-colors ${
                           plan.isPopular 
                              ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/30' 
                              : 'bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-600'
                        }`}
                     >
                        {plan.price === 0 ? t('get_started') : t('start_trial')}
                     </button>
                  </div>
               ))}
            </div>
         </div>
      </div>

      {/* CTA / Login Simulation */}
      <div className="py-20 bg-slate-900 text-white text-center">
         <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-6">{t('ready_started')}</h2>
            <p className="text-slate-400 mb-8 text-lg">{t('join_thousands')}</p>
            
            <button 
               onClick={() => openLogin('dashboard')}
               className="bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 px-8 rounded-full transition-all flex items-center justify-center mx-auto space-x-3"
            >
               {authSettings.google.enabled && (
                   <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                       <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                       <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                       <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                       <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                   </svg>
               )}
               <span>{authSettings.google.enabled ? t('continue_google') : t('login')}</span>
            </button>
         </div>
      </div>
    </div>
  );
};

export default Home;
