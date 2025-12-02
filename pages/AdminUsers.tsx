
import React, { useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { appStore } from '../services/store';
import { ShieldCheck, UserPlus, Lock, Unlock, Trash2, X, RefreshCw } from 'lucide-react';

interface AdminUsersProps {
  user: User;
  onUserUpdate: (u: User) => void;
}

const AdminUsers: React.FC<AdminUsersProps> = ({ user, onUserUpdate }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: UserRole.USER });

  const refreshUsers = () => {
    setUsers(appStore.getAllUsers());
  };

  useEffect(() => {
    refreshUsers();
    // Subscribe to store changes
    const unsubscribe = appStore.subscribe(refreshUsers);
    return () => unsubscribe();
  }, []);

  const plans = appStore.getPlans();

  const handleUpdate = (id: string, field: keyof User, value: any) => {
    appStore.updateUserById(id, { [field]: value });
    // UI updates automatically via subscription
    
    if (id === user.id) {
        const updatedSelf = appStore.getUserById(id);
        if (updatedSelf) onUserUpdate(updatedSelf);
    }
  };

  const handleToggleLock = (targetUser: User) => {
    const newStatus = targetUser.status === UserStatus.ACTIVE ? UserStatus.LOCKED : UserStatus.ACTIVE;
    handleUpdate(targetUser.id, 'status', newStatus);
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently delete this user and all their links? This cannot be undone.')) {
      appStore.deleteUser(id);
      // UI updates automatically via subscription
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const createdUser: User = {
      id: `u-${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      planId: plans[0].id, // Default to first plan
      status: UserStatus.ACTIVE,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.name}`,
      createdAt: new Date().toISOString()
    };
    appStore.createUser(createdUser);
    
    setNewUser({ name: '', email: '', role: UserRole.USER });
    setIsModalOpen(false);
  };

  return (
    <div>
       <div className="flex items-center justify-between mb-6">
        <div>
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
           <p className="text-sm text-gray-500 dark:text-slate-400">Create, edit, lock, or remove users.</p>
        </div>
        <div className="flex space-x-2">
            <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium flex items-center hover:bg-primary-700 transition-colors"
            >
                <UserPlus size={18} className="mr-2"/>
                Create User
            </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white font-semibold uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Plan</th>
                <th className="px-6 py-4">Links Created</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {users.map(u => (
                <tr key={u.id} className={`hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${u.status === UserStatus.LOCKED ? 'bg-red-50 dark:bg-red-900/10' : ''}`}>
                  <td className="px-6 py-4">
                     <div className="flex items-center space-x-3">
                        <img src={u.avatar} alt="avatar" className="w-8 h-8 rounded-full border border-gray-200 dark:border-slate-600" />
                        <div>
                           <div className="font-medium text-gray-900 dark:text-white flex items-center">
                              {u.name}
                              {u.id === user.id && <span className="ml-2 text-[10px] bg-slate-200 dark:bg-slate-600 px-1.5 rounded text-slate-500 dark:text-slate-300">YOU</span>}
                           </div>
                           <div className="text-xs text-gray-400 dark:text-slate-500">{u.email}</div>
                        </div>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                     <select 
                        value={u.role}
                        onChange={(e) => handleUpdate(u.id, 'role', e.target.value)}
                        className="bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-white text-xs rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-1.5 outline-none"
                     >
                        <option value={UserRole.USER}>USER</option>
                        <option value={UserRole.ADMIN}>ADMIN</option>
                     </select>
                  </td>
                  <td className="px-6 py-4">
                     <select 
                        value={u.planId}
                        onChange={(e) => handleUpdate(u.id, 'planId', e.target.value)}
                        className="bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-white text-xs rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-1.5 outline-none font-bold"
                     >
                        {plans.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                     </select>
                  </td>
                  <td className="px-6 py-4">
                     <span className="font-medium text-gray-900 dark:text-white bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded text-xs">
                       {appStore.getUserLinkCount(u.id)}
                     </span>
                  </td>
                  <td className="px-6 py-4">
                     <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        u.status === UserStatus.ACTIVE 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                     }`}>
                        {u.status}
                     </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {u.id !== user.id && (
                        <div className="flex items-center justify-end space-x-2">
                           <button 
                              onClick={() => handleToggleLock(u)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                              title={u.status === UserStatus.ACTIVE ? 'Lock User' : 'Unlock User'}
                           >
                              {u.status === UserStatus.ACTIVE ? <Lock size={16} /> : <Unlock size={16} />}
                           </button>
                           <button 
                              onClick={() => handleDelete(u.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Delete User"
                           >
                              <Trash2 size={16} />
                           </button>
                        </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

       {/* Create User Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-700">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Create New User</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
            </div>
            
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-xs text-blue-800 dark:text-blue-300 mb-4">
                 Admins can manually create accounts here. Users can also self-register via Google Login on the home page.
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="user@example.com"
                  className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                />
              </div>
               <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                <select
                  className="w-full rounded-lg border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value as UserRole})}
                >
                    <option value={UserRole.USER}>User</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-primary-600 text-white font-bold py-2 rounded-lg hover:bg-primary-700 transition-colors">
                Create User
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
