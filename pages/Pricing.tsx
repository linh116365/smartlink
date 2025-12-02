
import React, { useState, useEffect } from 'react';
import { User, Plan, PaymentRequest } from '../types';
import { appStore } from '../services/store';
import { CheckCircle, Crown, Clock, X, Copy, ExternalLink, Bitcoin, CreditCard, Send, Loader2, ArrowRight } from 'lucide-react';

interface PricingProps {
  user: User;
  onUserUpdate: (u: User) => void;
}

const Pricing: React.FC<PricingProps> = ({ user, onUserUpdate }) => {
  const plans = appStore.getPlans();
  const paymentSettings = appStore.getPaymentSettings();
  
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [transactionCode, setTransactionCode] = useState('');
  const [pendingRequest, setPendingRequest] = useState<PaymentRequest | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const requests = appStore.getPaymentRequests();
    const pending = requests.find(r => r.userId === user.id && r.status === 'pending');
    setPendingRequest(pending || null);
  }, [user.id, isPaymentModalOpen]);

  const getDaysRemaining = () => {
    if (!user.planExpiresAt) return null;
    const now = new Date();
    const expires = new Date(user.planExpiresAt);
    const diff = expires.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const daysRemaining = getDaysRemaining();

  const handleUpgradeClick = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsPaymentModalOpen(true);
  };

  const handleCreateRequest = (method: 'crypto' | 'paypal') => {
    if (selectedPlan) {
        setSubmitting(true);
        setTimeout(() => {
            appStore.createPaymentRequest(user.id, selectedPlan.id, method, transactionCode);
            setSubmitting(false);
            setIsPaymentModalOpen(false);
            setTransactionCode('');
            alert('Payment confirmation submitted! Please wait for Admin approval.');
            const requests = appStore.getPaymentRequests();
            const pending = requests.find(r => r.userId === user.id && r.status === 'pending');
            setPendingRequest(pending || null);
        }, 1000);
    }
  };

  const handleFreeSwitch = () => {
      if (selectedPlan) {
          setSubmitting(true);
          setTimeout(() => {
              appStore.upgradeUserPlan(user.id, selectedPlan.id);
              const updatedUser = appStore.getUserById(user.id);
              if (updatedUser) onUserUpdate(updatedUser);
              
              setSubmitting(false);
              setIsPaymentModalOpen(false);
              alert(`Successfully switched to ${selectedPlan.name} Plan!`);
          }, 800);
      }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
       <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Membership Plans</h1>
          <p className="text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
            Choose the perfect plan for your needs. Upgrade anytime to unlock more power.
          </p>
       </div>

       {/* Pending Alert */}
       {pendingRequest && (
           <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 rounded-xl p-4 mb-8 flex items-center justify-between shadow-sm animate-fade-in-up">
               <div className="flex items-center">
                    <Loader2 className="animate-spin mr-3 text-amber-600" size={24}/>
                    <div>
                        <p className="font-bold">Upgrade Pending Approval</p>
                        <p className="text-sm">You have requested to upgrade to <span className="font-bold">{pendingRequest.planName}</span>. Please wait for admin verification.</p>
                    </div>
               </div>
               <span className="text-xs bg-white dark:bg-slate-800 px-2 py-1 rounded border border-amber-100 dark:border-amber-800 font-mono">ID: {pendingRequest.id}</span>
           </div>
       )}

       {/* Current Plan Status */}
       <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white mb-12 shadow-xl flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center mb-4 md:mb-0">
             <div className="bg-white/10 p-4 rounded-xl mr-5">
                <Crown size={32} className="text-amber-400" />
             </div>
             <div>
                <div className="text-sm text-slate-400 font-bold uppercase tracking-wider mb-1">Current Subscription</div>
                <div className="text-2xl font-bold flex items-center">
                    {appStore.getPlan(user.planId)?.name || user.planId} Plan
                    <span className="ml-3 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full font-medium">Active</span>
                </div>
                {daysRemaining !== null ? (
                    <div className="flex items-center text-sm text-amber-300 mt-2 font-medium">
                        <Clock size={16} className="mr-1.5" />
                        Expires in {daysRemaining} days
                    </div>
                ) : (
                    <div className="text-sm text-slate-400 mt-1">Lifetime / No Expiration</div>
                )}
             </div>
          </div>
          <div className="text-right">
              {user.planId === 'free' && (
                  <p className="text-slate-300 italic text-sm">Unlock custom domains & more links!</p>
              )}
          </div>
       </div>

       {/* Plans Grid */}
       <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map(plan => {
             const isCurrent = user.planId === plan.id;
             const isPending = pendingRequest?.planId === plan.id;

             return (
                <div key={plan.id} className={`bg-white dark:bg-slate-800 rounded-3xl p-8 border relative transition-all duration-300 ${isCurrent ? 'border-primary-500 ring-2 ring-primary-100 dark:ring-primary-900 shadow-xl' : 'border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl'}`}>
                   {plan.isPopular && <div className="absolute top-0 right-0 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">POPULAR</div>}
                   {isCurrent && <div className="absolute top-0 left-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-br-xl rounded-tl-xl">CURRENT</div>}

                   <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                   <div className="mt-4 flex items-baseline">
                      <span className="text-4xl font-extrabold text-slate-900 dark:text-white">${plan.price}</span>
                      <span className="ml-1 text-slate-500 dark:text-slate-400">/mo</span>
                   </div>
                   <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm">
                      {plan.dailyLimit} links per day
                   </p>

                   <ul className="mt-8 space-y-4 mb-8">
                      {plan.features.map((item, i) => (
                         <li key={i} className="flex items-start text-slate-700 dark:text-slate-300 text-sm">
                            <CheckCircle size={18} className="text-primary-600 mr-3 flex-shrink-0 mt-0.5" />
                            {item}
                         </li>
                      ))}
                   </ul>

                   <button 
                     onClick={() => handleUpgradeClick(plan)}
                     disabled={isCurrent || isPending}
                     className={`w-full font-bold py-3 rounded-xl transition-colors ${
                        isCurrent 
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-default' 
                        : isPending
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 cursor-wait'
                        : 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/20'
                     }`}
                   >
                      {isCurrent ? 'Current Plan' : isPending ? 'Processing...' : 'Choose Plan'}
                   </button>
                </div>
             );
          })}
       </div>

       {/* Payment/Switch Modal */}
       {isPaymentModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up">
           <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-slate-50 dark:bg-slate-700 px-6 py-4 border-b border-gray-100 dark:border-slate-600 flex justify-between items-center">
                 <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white">Switch to {selectedPlan.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-300">Price: <span className="font-bold text-primary-600 dark:text-primary-400 text-base">${selectedPlan.price}</span></p>
                 </div>
                 <button onClick={() => setIsPaymentModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"/></button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                 
                 {selectedPlan.price === 0 ? (
                      <div className="text-center py-4">
                          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CheckCircle size={32} />
                          </div>
                          <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Payment Required</h4>
                          <p className="text-slate-500 dark:text-slate-400 mb-6">
                              You are switching to the <b>{selectedPlan.name}</b> plan. This change is immediate.
                          </p>
                          <button 
                             onClick={handleFreeSwitch}
                             disabled={submitting}
                             className="w-full bg-primary-600 text-white font-bold py-3 rounded-xl hover:bg-primary-700 transition-colors flex items-center justify-center shadow-lg shadow-primary-500/30"
                          >
                              {submitting ? <Loader2 className="animate-spin mr-2" /> : <ArrowRight className="mr-2" />}
                              Confirm Switch
                          </button>
                      </div>
                 ) : (
                    <>
                        {/* Crypto Method */}
                        {paymentSettings.crypto.enabled && (
                            <div className="border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4">
                                <div className="flex items-center font-bold text-amber-800 dark:text-amber-400 mb-3">
                                    <Bitcoin size={20} className="mr-2"/> 
                                    Pay via Crypto ({paymentSettings.crypto.network})
                                </div>
                                
                                <div className="flex flex-col items-center mb-4">
                                    <div className="bg-white p-2 rounded-lg border border-amber-100 dark:border-amber-900 shadow-sm mb-2">
                                        <img 
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${paymentSettings.crypto.walletAddress}`} 
                                            alt="Crypto QR Code" 
                                            className="w-32 h-32"
                                        />
                                    </div>
                                    <p className="text-[10px] text-amber-600 dark:text-amber-500 uppercase font-bold tracking-wide">Scan to Pay</p>
                                </div>

                                <div className="bg-white dark:bg-slate-700 border border-amber-200 dark:border-slate-600 p-3 rounded-lg flex items-center justify-between mb-2">
                                    <code className="text-xs font-mono text-slate-600 dark:text-slate-300 break-all mr-2">{paymentSettings.crypto.walletAddress}</code>
                                    <button 
                                        onClick={() => navigator.clipboard.writeText(paymentSettings.crypto.walletAddress)}
                                        className="text-amber-500 hover:text-amber-700"
                                        title="Copy Address"
                                    >
                                        <Copy size={16} />
                                    </button>
                                </div>
                                {paymentSettings.crypto.notes && (
                                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-2"><b>Note:</b> {paymentSettings.crypto.notes}</p>
                                )}
                                
                                <div className="mt-4 pt-4 border-t border-amber-200/50 dark:border-slate-700">
                                    <label className="block text-xs font-bold text-amber-800 dark:text-amber-400 mb-1">Enter Transaction Hash / Code</label>
                                    <div className="flex space-x-2">
                                        <input 
                                            type="text" 
                                            className="flex-1 text-sm border border-amber-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 outline-none"
                                            placeholder="0x..."
                                            value={transactionCode}
                                            onChange={(e) => setTransactionCode(e.target.value)}
                                        />
                                        <button 
                                            onClick={() => handleCreateRequest('crypto')}
                                            disabled={submitting || !transactionCode}
                                            className="bg-amber-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-amber-700 disabled:opacity-50 transition-colors flex items-center"
                                        >
                                            {submitting ? <Loader2 className="animate-spin" size={16}/> : <Send size={16} className="mr-1"/>}
                                            Confirm
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* PayPal Method */}
                        {paymentSettings.paypal.enabled && (
                            <div className="border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/10 rounded-xl p-4">
                                <div className="flex items-center font-bold text-blue-800 dark:text-blue-400 mb-3">
                                    <CreditCard size={20} className="mr-2"/> 
                                    Pay via PayPal
                                </div>
                                <p className="text-sm text-blue-900 dark:text-blue-300 mb-3">Click the link below to transfer safely via PayPal.</p>
                                <a 
                                href={paymentSettings.paypal.paypalMeLink} 
                                target="_blank" 
                                rel="noreferrer"
                                className="flex items-center justify-center w-full bg-[#0070BA] text-white font-bold py-2.5 rounded-lg hover:opacity-90 transition-opacity mb-4"
                                >
                                    Open PayPal <ExternalLink size={16} className="ml-2"/>
                                </a>
                                
                                <div className="pt-4 border-t border-blue-200/50 dark:border-slate-700">
                                    <button 
                                        onClick={() => handleCreateRequest('paypal')}
                                        disabled={submitting}
                                        className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center"
                                    >
                                        {submitting ? <Loader2 className="animate-spin mr-2" size={16}/> : <CheckCircle size={16} className="mr-2"/>}
                                        I have completed PayPal transfer
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="p-4 bg-slate-50 dark:bg-slate-700 border-t border-gray-100 dark:border-slate-600 text-xs text-slate-500 dark:text-slate-400 text-center rounded-b-xl">
                            Payments are manually verified by our team. Approval usually takes 1-24 hours.
                        </div>
                    </>
                 )}
              </div>
           </div>
        </div>
       )}
    </div>
  );
};

export default Pricing;
