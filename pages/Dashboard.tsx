
import React from 'react';
import { User, UserRole } from '../types';
import { appStore } from '../services/store';
import { t } from '../services/i18n';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, Link as LinkIcon, Calendar, Zap, Users, Globe } from 'lucide-react';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const isAdmin = user.role === UserRole.ADMIN;

  const links = appStore.getLinks(user.id, user.role); 
  const totalViews = links.reduce((acc, link) => acc + link.views, 0);
  
  const todayCreated = appStore.getDailyCreatedCount(user.id);
  const userPlan = appStore.getPlan(user.planId);
  const limit = userPlan.dailyLimit;
  
  const allUsers = isAdmin ? appStore.getAllUsers() : [];

  const clicksDataMap = new Map<string, number>();
  links.forEach(link => {
    link.clicksHistory.forEach(history => {
      const current = clicksDataMap.get(history.date) || 0;
      clicksDataMap.set(history.date, current + history.count);
    });
  });

  const chartData = Array.from(clicksDataMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-start space-x-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{t(title) || title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
        {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{sub}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t(isAdmin ? 'system_overview' : 'dashboard')}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t('welcome_back')}, {user.name}</p>
        </div>
        <span className="text-sm font-medium bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full text-slate-600 dark:text-slate-300">{new Date().toLocaleDateString()}</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="total_links"
          value={links.length} 
          icon={LinkIcon} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="total_clicks"
          value={totalViews} 
          icon={Activity} 
          color="bg-indigo-500" 
        />
        
        {isAdmin ? (
           <StatCard 
             title="Total Users" 
             value={allUsers.length} 
             icon={Users} 
             color="bg-purple-500" 
           />
        ) : (
           <StatCard 
             title="daily_limit"
             value={`${todayCreated} / ${limit}`} 
             sub={`Plan: ${userPlan.name}`}
             icon={Zap} 
             color={userPlan.name === 'VIP' ? "bg-amber-500" : "bg-gray-500"} 
           />
        )}
        
        {isAdmin ? (
            <StatCard 
              title="System Domains" 
              value={appStore.domains.length} 
              icon={Globe} 
              color="bg-emerald-500" 
            />
        ) : (
            <StatCard 
              title="active_days"
              value={chartData.length} 
              icon={Calendar} 
              color="bg-emerald-500" 
            />
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-6">{isAdmin ? 'System Traffic' : 'Click Performance'}</h3>
          <div className="h-64">
             {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" className="dark:opacity-10"/>
                    <XAxis dataKey="date" tick={{fontSize: 12, fill: '#9ca3af'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontSize: 12, fill: '#9ca3af'}} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    />
                    <Line type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                 No click data available yet.
               </div>
             )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">{isAdmin ? 'System Health' : 'Plan Usage'}</h3>
          {isAdmin ? (
             <div className="space-y-4">
               {appStore.getPlans().map(plan => {
                 const count = allUsers.filter(u => u.planId === plan.id).length;
                 const percentage = allUsers.length > 0 ? (count / allUsers.length) * 100 : 0;
                 return (
                  <div key={plan.id} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-300">{plan.name} Users</span>
                      <span className="font-bold text-slate-900 dark:text-white">{count}</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-1.5">
                      <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${percentage}%`}}></div>
                    </div>
                  </div>
                 );
               })}
             </div>
          ) : (
            <div className="mt-8 relative pt-1">
               <div className="flex mb-2 items-center justify-between">
                 <div>
                   <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200 dark:bg-blue-900 dark:text-blue-300">
                     Daily Creations
                   </span>
                 </div>
                 <div className="text-right">
                   <span className="text-xs font-semibold inline-block text-blue-600 dark:text-blue-400">
                     {Math.round((todayCreated / limit) * 100)}%
                   </span>
                 </div>
               </div>
               <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-100 dark:bg-blue-900">
                 <div style={{ width: `${(todayCreated / limit) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-500"></div>
               </div>
               <p className="text-xs text-gray-500 dark:text-slate-400 mt-4">
                 {userPlan.name === 'Free'
                   ? "Upgrade to VIP for more links and custom domains." 
                   : "You are enjoying higher limits."}
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
