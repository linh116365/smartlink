
import React, { useState } from 'react';
import { appStore } from '../services/store';
import { Save, Server, Mail, MessageSquare, Globe, Check, CreditCard, Bitcoin, Key, Fingerprint } from 'lucide-react';

const AdminSettings: React.FC = () => {
  const [smtp, setSmtp] = useState(appStore.getSMTP());
  const [telegram, setTelegram] = useState(appStore.getTelegramSettings());
  const [site, setSite] = useState(appStore.getSiteIdentity());
  const [payment, setPayment] = useState(appStore.getPaymentSettings());
  const [auth, setAuth] = useState(appStore.getAuthSettings());
  
  const [activeTab, setActiveTab] = useState<'general' | 'auth' | 'telegram' | 'smtp' | 'payment'>('general');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    appStore.saveSMTP(smtp);
    appStore.saveTelegramSettings(telegram);
    appStore.saveSiteIdentity(site);
    appStore.savePaymentSettings(payment);
    appStore.saveAuthSettings(auth);
    
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={`flex items-center space-x-2 px-5 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
        activeTab === id 
          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-100 dark:border-primary-800' 
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>
           <p className="text-sm text-gray-500 dark:text-slate-400">Manage global application configurations and integrations.</p>
        </div>
      </div>

      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
         <TabButton id="general" label="General & SEO" icon={Globe} />
         <TabButton id="auth" label="Authentication" icon={Fingerprint} />
         <TabButton id="payment" label="Payment Methods" icon={CreditCard} />
         <TabButton id="telegram" label="Telegram Bot" icon={MessageSquare} />
         <TabButton id="smtp" label="SMTP Email" icon={Mail} />
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
         
         {/* General & SEO Tab */}
         {activeTab === 'general' && (
            <div className="animate-fade-in-up">
                <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex items-center">
                    <Globe className="text-slate-500 dark:text-slate-300 mr-2" size={20} />
                    <h3 className="font-bold text-slate-800 dark:text-white">Site Identity & SEO</h3>
                </div>
                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Website Name</label>
                            <input 
                                type="text" 
                                className="input-field w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary-500"
                                value={site.siteName}
                                onChange={(e) => setSite({...site, siteName: e.target.value})}
                                placeholder="SmartLink"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Logo URL (Icon)</label>
                            <div className="flex space-x-4">
                                <input 
                                    type="text" 
                                    className="input-field flex-1 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary-500"
                                    value={site.logoUrl}
                                    onChange={(e) => setSite({...site, logoUrl: e.target.value})}
                                    placeholder="https://example.com/logo.png"
                                />
                                {site.logoUrl && (
                                    <div className="w-12 h-12 border border-slate-200 dark:border-slate-600 rounded-lg p-1 flex items-center justify-center bg-slate-50 dark:bg-slate-700">
                                        <img src={site.logoUrl} alt="Logo" className="max-w-full max-h-full" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Meta Description</label>
                            <textarea 
                                className="input-field w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary-500"
                                rows={3}
                                value={site.metaDescription}
                                onChange={(e) => setSite({...site, metaDescription: e.target.value})}
                                placeholder="The best URL shortener..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Meta Keywords</label>
                            <input 
                                type="text" 
                                className="input-field w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary-500"
                                value={site.metaKeywords}
                                onChange={(e) => setSite({...site, metaKeywords: e.target.value})}
                                placeholder="shortener, link, analytics, marketing"
                            />
                        </div>
                    </div>
                </div>
            </div>
         )}

         {/* Authentication Tab */}
         {activeTab === 'auth' && (
            <div className="animate-fade-in-up">
                <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex items-center">
                    <Key className="text-slate-500 dark:text-slate-300 mr-2" size={20} />
                    <h3 className="font-bold text-slate-800 dark:text-white">Social Authentication</h3>
                </div>
                <div className="p-8 space-y-8">
                    {/* Google Config */}
                    <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-xl border border-slate-200 dark:border-slate-600">
                         <div className="flex items-center mb-4">
                            <input 
                                type="checkbox"
                                checked={auth.google.enabled}
                                onChange={(e) => setAuth({...auth, google: {...auth.google, enabled: e.target.checked}})}
                                className="w-5 h-5 text-primary-600 rounded mr-3"
                            />
                            <div className="flex items-center text-slate-800 dark:text-white font-bold">
                                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                Google Login Configuration
                            </div>
                        </div>

                        <div className="space-y-4 pl-8">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Client ID</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                    value={auth.google.clientId}
                                    onChange={(e) => setAuth({...auth, google: {...auth.google, clientId: e.target.value}})}
                                    disabled={!auth.google.enabled}
                                    placeholder="123456789-abc.apps.googleusercontent.com"
                                />
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Client Secret</label>
                                <input 
                                    type="password" 
                                    className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                    value={auth.google.clientSecret}
                                    onChange={(e) => setAuth({...auth, google: {...auth.google, clientSecret: e.target.value}})}
                                    disabled={!auth.google.enabled}
                                    placeholder="GOCSPX-..."
                                />
                             </div>
                             <p className="text-xs text-slate-400">
                                Obtain these credentials from the <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-primary-600 underline">Google Cloud Console</a>.
                             </p>
                        </div>
                    </div>
                </div>
            </div>
         )}

         {/* Payment Methods Tab */}
         {activeTab === 'payment' && (
             <div className="animate-fade-in-up">
                 <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex items-center">
                    <CreditCard className="text-slate-500 dark:text-slate-300 mr-2" size={20} />
                    <h3 className="font-bold text-slate-800 dark:text-white">Payment Configuration</h3>
                </div>
                <div className="p-8 space-y-8">
                    
                    {/* Crypto Section */}
                    <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-xl border border-slate-200 dark:border-slate-600">
                        <div className="flex items-center mb-4">
                            <input 
                                type="checkbox"
                                checked={payment.crypto.enabled}
                                onChange={(e) => setPayment({...payment, crypto: {...payment.crypto, enabled: e.target.checked}})}
                                className="w-5 h-5 text-primary-600 rounded mr-3"
                            />
                            <div className="flex items-center text-slate-800 dark:text-white font-bold">
                                <Bitcoin className="mr-2 text-amber-500" size={20}/>
                                Crypto Payment (Manual)
                            </div>
                        </div>
                        <div className="space-y-4 pl-8">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Wallet Address (USDT/BTC/ETH)</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                    value={payment.crypto.walletAddress}
                                    onChange={(e) => setPayment({...payment, crypto: {...payment.crypto, walletAddress: e.target.value}})}
                                    disabled={!payment.crypto.enabled}
                                    placeholder="0x..."
                                />
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Network / Type</label>
                                    <input 
                                        type="text" 
                                        className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                        value={payment.crypto.network}
                                        onChange={(e) => setPayment({...payment, crypto: {...payment.crypto, network: e.target.value}})}
                                        disabled={!payment.crypto.enabled}
                                        placeholder="BEP20, TRC20"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Notes / Instructions</label>
                                    <input 
                                        type="text" 
                                        className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                        value={payment.crypto.notes}
                                        onChange={(e) => setPayment({...payment, crypto: {...payment.crypto, notes: e.target.value}})}
                                        disabled={!payment.crypto.enabled}
                                        placeholder="Please send exact amount..."
                                    />
                                </div>
                             </div>
                        </div>
                    </div>

                    {/* PayPal Section */}
                    <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-xl border border-slate-200 dark:border-slate-600">
                        <div className="flex items-center mb-4">
                            <input 
                                type="checkbox"
                                checked={payment.paypal.enabled}
                                onChange={(e) => setPayment({...payment, paypal: {...payment.paypal, enabled: e.target.checked}})}
                                className="w-5 h-5 text-primary-600 rounded mr-3"
                            />
                            <div className="flex items-center text-slate-800 dark:text-white font-bold">
                                <CreditCard className="mr-2 text-blue-600" size={20}/>
                                PayPal (PayPal.me)
                            </div>
                        </div>
                        <div className="pl-8">
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">PayPal.me Link</label>
                            <input 
                                type="text" 
                                className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:disabled:bg-slate-700"
                                value={payment.paypal.paypalMeLink}
                                onChange={(e) => setPayment({...payment, paypal: {...payment.paypal, paypalMeLink: e.target.value}})}
                                disabled={!payment.paypal.enabled}
                                placeholder="https://www.paypal.com/paypalme/yourusername"
                            />
                        </div>
                    </div>

                </div>
             </div>
         )}

         {/* Telegram Tab */}
         {activeTab === 'telegram' && (
             <div className="animate-fade-in-up">
                <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex items-center">
                    <MessageSquare className="text-slate-500 dark:text-slate-300 mr-2" size={20} />
                    <h3 className="font-bold text-slate-800 dark:text-white">Telegram Notifications</h3>
                </div>
                <div className="p-8 space-y-6">
                    <div className="flex items-center mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                        <input 
                            id="tg-enabled"
                            type="checkbox" 
                            className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
                            checked={telegram.isEnabled}
                            onChange={(e) => setTelegram({...telegram, isEnabled: e.target.checked})}
                        />
                        <div className="ml-3">
                            <label htmlFor="tg-enabled" className="block text-sm font-bold text-blue-900 dark:text-blue-300">
                                Enable Telegram Bot
                            </label>
                            <p className="text-xs text-blue-700 dark:text-blue-400">Receive real-time alerts for system events.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Bot Token</label>
                            <input 
                                type="text" 
                                placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                                className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                                value={telegram.botToken}
                                onChange={(e) => setTelegram({...telegram, botToken: e.target.value})}
                                disabled={!telegram.isEnabled}
                            />
                            <p className="text-xs text-slate-400 mt-1">Get this from @BotFather on Telegram.</p>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Chat ID</label>
                            <input 
                                type="text" 
                                placeholder="-100123456789"
                                className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                                value={telegram.chatId}
                                onChange={(e) => setTelegram({...telegram, chatId: e.target.value})}
                                disabled={!telegram.isEnabled}
                            />
                            <p className="text-xs text-slate-400 mt-1">The user ID or group ID where notifications will be sent.</p>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Notification Events</label>
                        <div className="space-y-3">
                             <label className="flex items-center">
                                <input type="checkbox" className="mr-2" checked={telegram.notifyOnNewUser} onChange={e => setTelegram({...telegram, notifyOnNewUser: e.target.checked})} disabled={!telegram.isEnabled} />
                                <span className="text-sm text-slate-700 dark:text-slate-300">New User Registration</span>
                             </label>
                             <label className="flex items-center">
                                <input type="checkbox" className="mr-2" checked={telegram.notifyOnNewLink} onChange={e => setTelegram({...telegram, notifyOnNewLink: e.target.checked})} disabled={!telegram.isEnabled} />
                                <span className="text-sm text-slate-700 dark:text-slate-300">New Link Created</span>
                             </label>
                             <label className="flex items-center">
                                <input type="checkbox" className="mr-2" checked={telegram.notifyOnNewDomain} onChange={e => setTelegram({...telegram, notifyOnNewDomain: e.target.checked})} disabled={!telegram.isEnabled} />
                                <span className="text-sm text-slate-700 dark:text-slate-300">New Domain Added</span>
                             </label>
                        </div>
                    </div>
                </div>
             </div>
         )}
         
         {/* SMTP Tab */}
         {activeTab === 'smtp' && (
            <div className="animate-fade-in-up">
                <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex items-center">
                    <Mail className="text-slate-500 dark:text-slate-300 mr-2" size={20} />
                    <h3 className="font-bold text-slate-800 dark:text-white">SMTP Email Configuration</h3>
                </div>
                
                <div className="p-8 space-y-6">
                    <div className="flex items-center mb-4">
                        <input 
                        id="smtp-enabled"
                        type="checkbox" 
                        className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
                        checked={smtp.isEnabled}
                        onChange={(e) => setSmtp({...smtp, isEnabled: e.target.checked})}
                        />
                        <label htmlFor="smtp-enabled" className="ml-2 block text-sm font-medium text-gray-900 dark:text-white">
                        Enable SMTP Email Sending
                        </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">SMTP Host</label>
                        <input 
                            type="text" 
                            placeholder="smtp.example.com"
                            className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                            value={smtp.host}
                            onChange={(e) => setSmtp({...smtp, host: e.target.value})}
                            disabled={!smtp.isEnabled}
                        />
                        </div>
                        <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">SMTP Port</label>
                        <input 
                            type="text" 
                            placeholder="587"
                            className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                            value={smtp.port}
                            onChange={(e) => setSmtp({...smtp, port: e.target.value})}
                            disabled={!smtp.isEnabled}
                        />
                        </div>
                        <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Username</label>
                        <input 
                            type="text" 
                            placeholder="apikey"
                            className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                            value={smtp.user}
                            onChange={(e) => setSmtp({...smtp, user: e.target.value})}
                            disabled={!smtp.isEnabled}
                        />
                        </div>
                        <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                        <input 
                            type="password" 
                            placeholder="••••••••"
                            className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                            value={smtp.pass}
                            onChange={(e) => setSmtp({...smtp, pass: e.target.value})}
                            disabled={!smtp.isEnabled}
                        />
                        </div>
                        <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">From Email</label>
                        <input 
                            type="email" 
                            placeholder="noreply@smart.link"
                            className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-50"
                            value={smtp.fromEmail}
                            onChange={(e) => setSmtp({...smtp, fromEmail: e.target.value})}
                            disabled={!smtp.isEnabled}
                        />
                        </div>
                    </div>
                </div>
            </div>
         )}

         <div className="bg-gray-50 dark:bg-slate-700 px-6 py-4 border-t border-gray-100 dark:border-slate-600 flex items-center justify-between sticky bottom-0 z-10">
            {saved ? (
                <span className="flex items-center text-green-600 dark:text-green-400 text-sm font-bold animate-pulse">
                    <Check size={16} className="mr-1"/> Settings Saved!
                </span>
            ) : <span></span>}
            <button 
              type="submit"
              className="bg-primary-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-primary-700 transition-colors flex items-center shadow-lg shadow-primary-500/30"
            >
               <Save size={18} className="mr-2"/> Save Changes
            </button>
         </div>
      </form>
    </div>
  );
};

export default AdminSettings;
