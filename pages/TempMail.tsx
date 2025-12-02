
import React, { useState, useEffect } from 'react';
import { User, TempMailbox, TempEmailMessage, UserRole } from '../types';
import { appStore } from '../services/store';
import { t } from '../services/i18n';
import { Plus, RefreshCw, Mail, Clock, Copy, Trash2, Inbox, User as UserIcon } from 'lucide-react';
import { INITIAL_SYSTEM_DOMAINS } from '../constants';

interface TempMailProps {
  user: User;
}

const TempMail: React.FC<TempMailProps> = ({ user }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  
  const [mailboxes, setMailboxes] = useState<TempMailbox[]>([]);
  const [selectedMailboxId, setSelectedMailboxId] = useState<string | null>(null);
  const [messages, setMessages] = useState<TempEmailMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<TempEmailMessage | null>(null);
  
  // Creation Form State
  const [newUsername, setNewUsername] = useState('');
  const [selectedDomainId, setSelectedDomainId] = useState('');
  const [refreshCountdown, setRefreshCountdown] = useState(15);

  const userPlan = appStore.getPlan(user.planId);
  const canUseCustomDomains = userPlan.allowCustomDomains || isAdmin;

  // Get available domains for creation
  const availableDomains = appStore.getDomains(user.id, user.role).filter(d => {
      // Free users can only see system domains
      if (!canUseCustomDomains) return d.ownerId === null;
      return true;
  });

  const fetchData = () => {
    const boxes = appStore.getTempMailboxes(user.id, user.role);
    setMailboxes(boxes);
    
    // If we have boxes but none selected, select the first one
    if (boxes.length > 0 && !selectedMailboxId) {
        setSelectedMailboxId(boxes[0].id);
    }
    
    // Also update inbox if active
    if (selectedMailboxId) {
        setMessages(appStore.getTempEmails(selectedMailboxId));
    }
  };

  useEffect(() => {
    fetchData();
    const unsubscribe = appStore.subscribe(fetchData);

    if (availableDomains.length > 0 && !selectedDomainId) {
        setSelectedDomainId(availableDomains[0].id);
    }
    return () => unsubscribe();
  }, [user]);

  // Message Polling & Refresh Logic
  useEffect(() => {
    if (!selectedMailboxId) return;

    // Initial fetch for selected mailbox
    setMessages(appStore.getTempEmails(selectedMailboxId));
    setSelectedMessage(null);

    const timer = setInterval(() => {
        setRefreshCountdown(prev => {
            if (prev <= 1) {
                // Trigger refresh
                appStore.refreshMailbox(selectedMailboxId);
                // Subscribing will handle the update of messages
                return 15;
            }
            return prev - 1;
        });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedMailboxId]);

  const generateRandomUsername = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const length = Math.floor(Math.random() * (14 - 8 + 1)) + 8; // Random between 8 and 14
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDomainId) return;

    const usernameToUse = newUsername.trim() || generateRandomUsername();

    try {
        const newBox = appStore.createTempMailbox(user.id, usernameToUse, selectedDomainId);
        // fetchData will be called by subscription
        setSelectedMailboxId(newBox.id);
        setNewUsername('');
    } catch (err) {
        alert("Failed to create mailbox");
    }
  };

  const activeMailbox = mailboxes.find(m => m.id === selectedMailboxId);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
       
       {/* Left Column: Mailbox List & Creation */}
       <div className="w-full md:w-1/3 flex flex-col gap-6">
          
          {/* Create New Box */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
             <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center">
                 <Plus size={18} className="mr-2 text-primary-600"/> {t('create_temp_mail')}
             </h3>
             <form onSubmit={handleCreate} className="space-y-3">
                 <div className="flex rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden">
                     <input 
                       type="text" 
                       placeholder="user (empty for random)" 
                       className="w-1/2 px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none"
                       value={newUsername}
                       onChange={(e) => setNewUsername(e.target.value)}
                       pattern="[a-zA-Z0-9]*"
                       title="Alphanumeric only"
                     />
                     <div className="w-px bg-slate-300 dark:bg-slate-600"></div>
                     <select 
                       className="w-1/2 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 dark:text-white outline-none"
                       value={selectedDomainId}
                       onChange={(e) => setSelectedDomainId(e.target.value)}
                     >
                         {availableDomains.map(d => (
                             <option key={d.id} value={d.id}>@{d.domain}</option>
                         ))}
                     </select>
                 </div>
                 <button className="w-full bg-slate-900 dark:bg-primary-600 text-white font-bold py-2 rounded-lg text-sm hover:opacity-90 transition-opacity">
                     Generate Address
                 </button>
             </form>
          </div>

          {/* Mailbox List */}
          <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 text-sm">
                  Active Mailboxes ({mailboxes.length})
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {mailboxes.map(box => {
                      const isExpired = new Date(box.expiresAt) < new Date();
                      return (
                        <button 
                            key={box.id}
                            onClick={() => setSelectedMailboxId(box.id)}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${
                                selectedMailboxId === box.id 
                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800' 
                                : 'bg-white dark:bg-slate-800 border-transparent hover:bg-slate-50 dark:hover:bg-slate-700'
                            } ${isExpired ? 'opacity-60' : ''}`}
                        >
                            <div className="flex justify-between items-center">
                                <div className={`font-bold text-sm truncate ${isExpired ? 'text-red-500 line-through' : 'text-slate-800 dark:text-white'}`}>
                                    {box.email}
                                </div>
                                {isExpired && <span className="text-[10px] bg-red-100 text-red-600 px-1 rounded">Expired</span>}
                            </div>
                            <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                                    <Clock size={10} className="mr-1"/> {isExpired ? 'Expired' : `${Math.ceil((new Date(box.expiresAt).getTime() - Date.now()) / (1000*3600*24))} days left`}
                                </span>
                                {isAdmin && box.userId !== user.id && (
                                    <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded flex items-center">
                                        <UserIcon size={8} className="mr-1"/> {appStore.getUserById(box.userId)?.name}
                                    </span>
                                )}
                            </div>
                        </button>
                      );
                  })}
                  {mailboxes.length === 0 && (
                      <div className="text-center p-8 text-slate-400 text-sm">
                          No active mailboxes. Create one above.
                      </div>
                  )}
              </div>
          </div>
       </div>

       {/* Right Column: Inbox & Viewer */}
       <div className="w-full md:w-2/3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col overflow-hidden">
           {selectedMailboxId && activeMailbox ? (
               <>
                 {/* Header */}
                 <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-700/50">
                     <div className="flex items-center space-x-3 overflow-hidden">
                         <div className="bg-white dark:bg-slate-600 p-2 rounded-lg shadow-sm">
                             <Mail className="text-primary-600 dark:text-primary-400" size={20}/>
                         </div>
                         <div className="truncate">
                             <h2 className="font-bold text-lg text-slate-800 dark:text-white truncate">{activeMailbox.email}</h2>
                         </div>
                         <button 
                            onClick={() => navigator.clipboard.writeText(activeMailbox.email)}
                            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md text-slate-500 transition-colors"
                            title="Copy Email"
                         >
                             <Copy size={16}/>
                         </button>
                     </div>
                     <div className="flex items-center space-x-3">
                         <span className="text-xs text-slate-500 dark:text-slate-400 font-mono hidden sm:block">
                             {t('auto_refresh')} {refreshCountdown}s
                         </span>
                         <button 
                            onClick={() => {
                                appStore.refreshMailbox(selectedMailboxId);
                                // fetchData called by subscription
                                setRefreshCountdown(15);
                            }}
                            className="p-2 bg-white dark:bg-slate-600 border border-slate-200 dark:border-slate-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-500 transition-colors"
                            title={t('refresh')}
                         >
                             <RefreshCw size={18} className="text-slate-600 dark:text-slate-300"/>
                         </button>
                     </div>
                 </div>

                 {/* Content Split: Message List vs Message Body */}
                 <div className="flex-1 flex overflow-hidden">
                     {/* Message List */}
                     <div className={`${selectedMessage ? 'hidden md:block w-1/3' : 'w-full'} border-r border-slate-100 dark:border-slate-700 overflow-y-auto`}>
                         {messages.length === 0 ? (
                             <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                                 <Inbox size={48} className="mb-4 opacity-20"/>
                                 <p>{t('no_emails')}</p>
                             </div>
                         ) : (
                             messages.map(msg => (
                                 <button
                                    key={msg.id}
                                    onClick={() => {
                                        setSelectedMessage(msg);
                                        appStore.markEmailRead(msg.id);
                                    }}
                                    className={`w-full text-left p-4 border-b border-slate-50 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${
                                        selectedMessage?.id === msg.id ? 'bg-primary-50 dark:bg-primary-900/10' : ''
                                    } ${!msg.isRead ? 'border-l-4 border-l-primary-500' : 'border-l-4 border-l-transparent'}`}
                                 >
                                     <div className={`text-sm truncate mb-1 ${!msg.isRead ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                                         {msg.from}
                                     </div>
                                     <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate mb-1">
                                         {msg.subject}
                                     </div>
                                     <div className="text-[10px] text-slate-400">
                                         {new Date(msg.receivedAt).toLocaleTimeString()}
                                     </div>
                                 </button>
                             ))
                         )}
                     </div>

                     {/* Message Viewer */}
                     {selectedMessage ? (
                         <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/50 dark:bg-slate-800">
                             <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800">
                                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{selectedMessage.subject}</h2>
                                 <div className="flex justify-between items-start">
                                     <div>
                                         <p className="text-sm text-slate-500 dark:text-slate-400">From: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedMessage.from}</span></p>
                                         <p className="text-xs text-slate-400 mt-1">{new Date(selectedMessage.receivedAt).toLocaleString()}</p>
                                     </div>
                                     <button onClick={() => setSelectedMessage(null)} className="md:hidden text-primary-600 text-sm font-bold">Back</button>
                                 </div>
                             </div>
                             <div className="flex-1 p-6 overflow-y-auto prose dark:prose-invert max-w-none">
                                 <div dangerouslySetInnerHTML={{ __html: selectedMessage.body }} />
                             </div>
                         </div>
                     ) : (
                         <div className="hidden md:flex flex-1 items-center justify-center text-slate-400 bg-slate-50/30 dark:bg-slate-900/30">
                             <div className="text-center">
                                 <Mail size={48} className="mx-auto mb-4 opacity-20"/>
                                 <p>Select an email to read</p>
                             </div>
                         </div>
                     )}
                 </div>
               </>
           ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                   <div className="bg-slate-100 dark:bg-slate-700 p-6 rounded-full mb-4">
                       <Mail size={32} className="text-slate-400 dark:text-slate-500"/>
                   </div>
                   <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">Temp Mail</h3>
                   <p className="max-w-xs text-center text-sm">{t('select_mailbox')}</p>
               </div>
           )}
       </div>
    </div>
  );
};

export default TempMail;
