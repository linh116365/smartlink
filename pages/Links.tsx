
import React, { useState, useRef, useEffect } from 'react';
import { User, Link as LinkType, UserRole } from '../types';
import { appStore } from '../services/store';
import { t } from '../services/i18n';
import { generateLinkMetadata } from '../services/geminiService';
import { Plus, ExternalLink, Trash2, Image as ImageIcon, Sparkles, AlertCircle, X, Eye, Edit, Smartphone, Lock } from 'lucide-react';

interface LinksProps {
  user: User;
}

const Links: React.FC<LinksProps> = ({ user }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  // Admin sees all links, User sees own
  const [links, setLinks] = useState<LinkType[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkType | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  
  const refreshLinks = () => {
    setLinks(appStore.getLinks(user.id, user.role));
  };

  useEffect(() => {
    refreshLinks();
    const unsubscribe = appStore.subscribe(refreshLinks);
    return () => unsubscribe();
  }, [user]);

  const [formData, setFormData] = useState({
    originalUrl: '',
    title: '',
    description: '',
    domainId: '',
    thumbnail: '',
    enableDeepLink: false
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const userPlan = appStore.getPlan(user.planId);
  const isVip = userPlan.features.includes('Mobile Deep Linking') || isAdmin;
  const availableDomains = appStore.getDomains(user.id, user.role);
  const dailyUsed = appStore.getDailyCreatedCount(user.id);
  const dailyLimit = userPlan.dailyLimit;
  const canCreate = dailyUsed < dailyLimit;

  // Auto-detect Deep Link Platforms
  useEffect(() => {
    if (isVip && formData.originalUrl) {
      const deepLinkRegex = /(shopee\.|tiktok\.com|facebook\.com|twitter\.com|x\.com)/i;
      if (deepLinkRegex.test(formData.originalUrl)) {
        setFormData(prev => ({ ...prev, enableDeepLink: true }));
      }
    }
  }, [formData.originalUrl, isVip]);

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this link?')) {
      appStore.deleteLink(id);
      // UI updates via subscription
    }
  };

  const handleEdit = (link: LinkType) => {
    setEditingLink(link);
    setFormData({
      originalUrl: link.originalUrl,
      title: link.title,
      description: link.description,
      domainId: link.domainId,
      thumbnail: link.thumbnail || '',
      enableDeepLink: link.enableDeepLink || false
    });
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingLink(null);
    setFormData({ originalUrl: '', title: '', description: '', domainId: '', thumbnail: '', enableDeepLink: false });
    setIsModalOpen(true);
  }

  const handleAIAutoFill = async () => {
    if (!formData.originalUrl) return;
    setLoadingAI(true);
    const meta = await generateLinkMetadata(formData.originalUrl);
    setFormData(prev => ({
      ...prev,
      title: meta.title,
      description: meta.description
    }));
    setLoadingAI(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, thumbnail: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const canUseCustom = userPlan.allowCustomDomains || isAdmin;
    const finalDomainId = canUseCustom && formData.domainId 
      ? formData.domainId 
      : availableDomains.find(d => d.ownerId === null)?.id || '';

    if (editingLink) {
        appStore.updateLink(editingLink.id, {
            originalUrl: formData.originalUrl,
            title: formData.title,
            description: formData.description,
            domainId: finalDomainId,
            thumbnail: formData.thumbnail,
            enableDeepLink: formData.enableDeepLink
        });
    } else {
        if (!canCreate && !isAdmin) return;

        const shortCode = Math.random().toString(36).substring(2, 8);
        
        let expiresAt: string | null = null;
        if (userPlan.linkExpirationDays) {
            const date = new Date();
            date.setDate(date.getDate() + userPlan.linkExpirationDays);
            expiresAt = date.toISOString();
        }

        const newLink: LinkType = {
          id: `l-${Date.now()}`,
          originalUrl: formData.originalUrl,
          title: formData.title || 'Untitled Link',
          description: formData.description || 'No description',
          thumbnail: formData.thumbnail,
          domainId: finalDomainId,
          shortCode,
          creatorId: user.id,
          createdAt: new Date().toISOString(),
          expiresAt: expiresAt,
          views: 0,
          clicksHistory: [],
          enableDeepLink: formData.enableDeepLink
        };
        appStore.addLink(newLink);
    }

    // UI Updates via subscription
    setIsModalOpen(false);
    setFormData({ originalUrl: '', title: '', description: '', domainId: '', thumbnail: '', enableDeepLink: false });
    setEditingLink(null);
  };

  const openPublicLink = (shortCode: string) => {
    const baseUrl = window.location.href.split('?')[0];
    const url = `${baseUrl}?c=${shortCode}`;
    window.open(url, '_blank');
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('all_links')}</h1>
           {isAdmin && <p className="text-sm text-slate-500 dark:text-slate-400">Admin Mode: Viewing links from all users.</p>}
        </div>
        
        <button 
          onClick={handleCreateNew}
          disabled={!canCreate && !isAdmin}
          className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-white transition-all ${
            canCreate || isAdmin
              ? 'bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-500/30' 
              : 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed'
          }`}
        >
          <Plus size={18} />
          <span>{t('create_link')} ({isAdmin ? '∞' : `${dailyUsed}/${dailyLimit}`})</span>
        </button>
      </div>

      {!canCreate && !isAdmin && (
         <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center text-amber-800 dark:text-amber-300 text-sm">
           <AlertCircle size={18} className="mr-2" />
           You have reached your daily limit of {dailyLimit} links.
         </div>
      )}

      {/* Links List */}
      <div className="space-y-4">
        {links.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
             <div className="mx-auto h-16 w-16 text-slate-200 dark:text-slate-600 mb-4 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center">
                <Edit size={32} />
             </div>
             <p className="mt-2 text-slate-500 dark:text-slate-400 font-medium">No links created yet.</p>
             <p className="text-sm text-slate-400 dark:text-slate-500">Create your first smart link today.</p>
          </div>
        ) : (
          links.map(link => {
            const domain = availableDomains.find(d => d.id === link.domainId)?.domain || 'smart.link';
            const displayUrl = `${domain}/${link.shortCode}`;
            
            return (
              <div key={link.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col md:flex-row gap-5 hover:shadow-md transition-shadow relative overflow-hidden">
                {link.creatorId !== user.id && isAdmin && (
                    <div className="absolute top-0 right-0 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs px-2 py-1 rounded-bl-lg font-bold">
                        User: {link.creatorId}
                    </div>
                )}

                <div className="w-full md:w-28 h-28 flex-shrink-0 bg-slate-100 dark:bg-slate-700 rounded-xl overflow-hidden flex items-center justify-center relative group">
                  {link.thumbnail ? (
                    <img src={link.thumbnail} alt="thumb" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-slate-300 dark:text-slate-500" />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <Eye className="text-white cursor-pointer" onClick={() => openPublicLink(link.shortCode)} />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                     <div>
                       <h3 className="font-bold text-slate-900 dark:text-white truncate pr-4 text-lg flex items-center">
                           {link.title}
                           {link.enableDeepLink && (
                               <span title="Deep Link Enabled" className="ml-2 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 p-1 rounded-md">
                                   <Smartphone size={14} />
                               </span>
                           )}
                       </h3>
                       <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mb-2">{link.description}</p>
                     </div>
                     <div className="flex space-x-2">
                       <button onClick={() => handleEdit(link)} className="p-2 text-slate-400 dark:text-slate-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit Link">
                         <Edit size={18} />
                       </button>
                       <button onClick={() => handleDelete(link.id)} className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete Link">
                         <Trash2 size={18} />
                       </button>
                     </div>
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl flex items-center justify-between mt-2 flex-wrap gap-2 border border-slate-100 dark:border-slate-700">
                     <div className="flex items-center space-x-2 overflow-hidden">
                       <span className="text-primary-700 dark:text-primary-400 font-bold truncate text-sm">http://{displayUrl}</span>
                       <button 
                        onClick={() => openPublicLink(link.shortCode)}
                        className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 flex items-center text-xs ml-2 bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-md shadow-sm border border-slate-200 dark:border-slate-600 transition-colors"
                       >
                          <ExternalLink size={12} className="mr-1" /> Test
                       </button>
                     </div>
                     <div className="flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
                        <span className="hidden sm:inline truncate max-w-[200px]">Dest: {link.originalUrl}</span>
                        <span className="font-bold bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-600 shadow-sm text-slate-700 dark:text-slate-300 flex items-center">
                          <Eye size={10} className="mr-1.5 text-primary-500"/> {link.views}
                        </span>
                     </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-700/50">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">{editingLink ? 'Edit Link' : 'Create New Smart Link'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-slate-700 rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Original URL */}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Destination URL</label>
                <div className="flex space-x-2">
                  <input
                    type="url"
                    required
                    placeholder="https://very-long-url.com/..."
                    className="flex-1 rounded-xl border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none shadow-sm transition-all"
                    value={formData.originalUrl}
                    onChange={(e) => setFormData({...formData, originalUrl: e.target.value})}
                  />
                  <button 
                    type="button" 
                    onClick={handleAIAutoFill}
                    disabled={!formData.originalUrl || loadingAI}
                    className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-xl text-sm font-bold flex items-center hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50 border border-purple-100 dark:border-purple-800"
                  >
                     {loadingAI ? <span className="animate-spin mr-1">⌛</span> : <Sparkles size={16} className="mr-1"/>}
                     AI Magic
                  </button>
                </div>
              </div>

              {/* Domain Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Domain {!userPlan.allowCustomDomains && !isAdmin && <span className="text-xs font-normal text-amber-600 ml-1 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">Locked</span>}
                    </label>
                    <select 
                        disabled={!userPlan.allowCustomDomains && !isAdmin}
                        className="w-full rounded-xl border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 shadow-sm transition-all"
                        value={formData.domainId}
                        onChange={(e) => setFormData({...formData, domainId: e.target.value})}
                    >
                    <option value="">Select a domain...</option>
                    {availableDomains.map(d => (
                        <option key={d.id} value={d.id}>{d.domain} {d.ownerId === null ? '(System)' : ''}</option>
                    ))}
                    </select>
                  </div>
                  
                  {/* Deep Link Toggle */}
                  <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center">
                          {t('deep_link')}
                          <span className="ml-1 text-pink-500"><Smartphone size={14}/></span>
                      </label>
                      <div className={`border rounded-xl px-4 py-2.5 flex items-center justify-between ${isVip ? 'border-pink-200 bg-pink-50 dark:border-pink-900 dark:bg-pink-900/10' : 'border-slate-200 bg-slate-100 dark:border-slate-600 dark:bg-slate-800 cursor-not-allowed'}`}>
                          <div className="flex flex-col">
                              <span className={`text-sm font-semibold ${isVip ? 'text-pink-700 dark:text-pink-300' : 'text-slate-500'}`}>App Redirect</span>
                              <span className="text-[10px] text-slate-500">Shopee, TikTok, FB, X</span>
                          </div>
                          
                          {isVip ? (
                              <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={formData.enableDeepLink}
                                    onChange={(e) => setFormData({...formData, enableDeepLink: e.target.checked})}
                                  />
                                  <div className="w-9 h-5 bg-pink-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-pink-600"></div>
                              </label>
                          ) : (
                              <Lock size={16} className="text-slate-400" />
                          )}
                      </div>
                  </div>
              </div>

              {/* Title & Description */}
              <div className="grid grid-cols-1 gap-5">
                <div>
                   <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Title (Social Card)</label>
                   <input
                    type="text"
                    required
                    placeholder="E.g., My Awesome Portfolio"
                    className="w-full rounded-xl border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none shadow-sm transition-all"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Description (Social Card)</label>
                   <textarea
                    rows={2}
                    placeholder="Short description..."
                    className="w-full rounded-xl border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none shadow-sm transition-all"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>

              {/* Thumbnail */}
              <div>
                 <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Thumbnail (Social Card)</label>
                 <div className="flex items-center space-x-4 p-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700">
                   {formData.thumbnail ? (
                     <img src={formData.thumbnail} alt="Preview" className="w-16 h-16 object-cover rounded-lg shadow-sm" />
                   ) : (
                      <div className="w-16 h-16 bg-slate-200 dark:bg-slate-600 rounded-lg flex items-center justify-center text-slate-400 dark:text-slate-300">
                         <ImageIcon size={24} />
                      </div>
                   )}
                   <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-primary-50 dark:file:bg-primary-900/30 file:text-primary-700 dark:file:text-primary-300 hover:file:bg-primary-100 dark:hover:file:bg-primary-900/50 cursor-pointer"
                      accept="image/*"
                      onChange={handleImageUpload}
                   />
                 </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                 <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                 >
                   Cancel
                 </button>
                 <button 
                  type="submit"
                  className="px-8 py-3 rounded-xl text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                 >
                   {editingLink ? 'Update Link' : 'Shorten URL'}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Links;
