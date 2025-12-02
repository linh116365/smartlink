
import React, { useState, useEffect } from 'react';
import { PaymentRequest } from '../types';
import { appStore } from '../services/store';
import { Check, X, Clock, RefreshCw, Bitcoin, CreditCard, Search } from 'lucide-react';

const AdminTransactions: React.FC = () => {
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending'>('pending');

  const refreshData = () => {
      setRequests([...appStore.getPaymentRequests()]);
  };

  useEffect(() => {
      refreshData();
  }, []);

  const handleApprove = (id: string) => {
      if(confirm('Approve this transaction and upgrade the user?')) {
          appStore.approvePaymentRequest(id);
          refreshData();
      }
  };

  const handleReject = (id: string) => {
      if(confirm('Reject this transaction?')) {
          appStore.rejectPaymentRequest(id);
          refreshData();
      }
  };

  const filteredRequests = requests.filter(r => {
      if (filter === 'pending') return r.status === 'pending';
      return true;
  });

  return (
    <div>
       <div className="flex items-center justify-between mb-6">
        <div>
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transaction Management</h1>
           <p className="text-sm text-gray-500 dark:text-slate-400">Verify and approve manual payment requests.</p>
        </div>
        <div className="flex space-x-2">
            <button 
                onClick={refreshData}
                className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-500 dark:text-slate-300 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                title="Refresh"
            >
                <RefreshCw size={18}/>
            </button>
            <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg p-1 flex">
                <button 
                    onClick={() => setFilter('pending')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${filter === 'pending' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-600'}`}
                >
                    Pending
                </button>
                <button 
                    onClick={() => setFilter('all')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${filter === 'all' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-600'}`}
                >
                    All History
                </button>
            </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white font-semibold uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">Request ID</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Plan / Amount</th>
                <th className="px-6 py-4">Method / Proof</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredRequests.length === 0 ? (
                  <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                          No {filter} transactions found.
                      </td>
                  </tr>
              ) : (
                  filteredRequests.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{r.id}</td>
                      <td className="px-6 py-4">
                          <div className="font-bold text-gray-900 dark:text-white">{r.userName}</div>
                          <div className="text-xs text-gray-400">ID: {r.userId}</div>
                      </td>
                      <td className="px-6 py-4">
                          <div className="font-bold text-primary-700 dark:text-primary-400">{r.planName}</div>
                          <div className="text-xs font-bold text-gray-500 dark:text-slate-400">${r.amount}</div>
                      </td>
                      <td className="px-6 py-4">
                          <div className="flex items-center">
                              {r.method === 'crypto' ? (
                                  <span className="flex items-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded text-xs font-bold mr-2">
                                      <Bitcoin size={12} className="mr-1"/> Crypto
                                  </span>
                              ) : (
                                  <span className="flex items-center text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded text-xs font-bold mr-2">
                                      <CreditCard size={12} className="mr-1"/> PayPal
                                  </span>
                              )}
                          </div>
                          {r.transactionCode && (
                              <div className="mt-1 font-mono text-xs bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded inline-block text-gray-700 dark:text-slate-300">
                                  {r.transactionCode}
                              </div>
                          )}
                      </td>
                      <td className="px-6 py-4">
                          {r.status === 'pending' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300">
                                  <Clock size={12} className="mr-1"/> Pending
                              </span>
                          )}
                          {r.status === 'approved' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                                  <Check size={12} className="mr-1"/> Approved
                              </span>
                          )}
                          {r.status === 'rejected' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
                                  <X size={12} className="mr-1"/> Rejected
                              </span>
                          )}
                      </td>
                      <td className="px-6 py-4 text-xs">
                          {new Date(r.createdAt).toLocaleDateString()}
                          <div className="text-gray-400">{new Date(r.createdAt).toLocaleTimeString()}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                          {r.status === 'pending' && (
                              <div className="flex justify-end space-x-2">
                                  <button 
                                      onClick={() => handleApprove(r.id)}
                                      className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 p-2 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                                      title="Approve & Upgrade"
                                  >
                                      <Check size={16} strokeWidth={3}/>
                                  </button>
                                  <button 
                                      onClick={() => handleReject(r.id)}
                                      className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                                      title="Reject"
                                  >
                                      <X size={16} strokeWidth={3}/>
                                  </button>
                              </div>
                          )}
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminTransactions;
