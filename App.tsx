import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Links from './pages/Links';
import Domains from './pages/Domains';
import PublicLinkPreview from './pages/PublicLinkPreview';
import Home from './pages/Home';
import AdminUsers from './pages/AdminUsers';
import AdminPlans from './pages/AdminPlans';
import AdminSettings from './pages/AdminSettings';
import AdminTransactions from './pages/AdminTransactions';
import Pricing from './pages/Pricing';
import TempMail from './pages/TempMail';
import { appStore } from './services/store';
import { User, UserRole } from './types';

// Simple Router since we cannot use BrowserRouter (as per instructions)
// In a real app, use react-router-dom with HashRouter
const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null); // Null = Guest/Logged Out
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  useEffect(() => {
    // Check for "short link" simulation parameter
    // Example: ?c=abc1234
    const params = new URLSearchParams(window.location.search);
    const code = params.get('c');
    if (code) {
      setPreviewCode(code);
    }
  }, []);

  // Handle Login Simulation
  // Updated to accept targetRoute for smart redirection (e.g., clicking Temp Mail on Home -> Temp Mail on Dash)
  const handleLogin = (email: string, name?: string, targetRoute: string = 'dashboard') => {
    try {
        const authenticatedUser = appStore.authenticate(email, name);
        setUser(authenticatedUser);
        setCurrentPage(targetRoute);
    } catch (e: any) {
        alert(e.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('home');
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // If a short link code is present in URL, render the Public Preview ONLY
  if (previewCode) {
    return <PublicLinkPreview code={previewCode} />;
  }

  // If not logged in, show Home Page
  if (!user) {
    return <Home onLogin={handleLogin} />;
  }

  // Authenticated Routes
  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard user={user} />;
      case 'links':
        return <Links user={user} />;
      case 'domains':
        return <Domains user={user} />;
      case 'pricing':
        return <Pricing user={user} onUserUpdate={handleUserUpdate} />;
      case 'temp-mail':
        return <TempMail user={user} />;
      case 'admin-users':
        return user.role === UserRole.ADMIN ? <AdminUsers user={user} onUserUpdate={handleUserUpdate} /> : <AccessDenied />;
      case 'admin-plans':
        return user.role === UserRole.ADMIN ? <AdminPlans /> : <AccessDenied />;
      case 'admin-settings':
        return user.role === UserRole.ADMIN ? <AdminSettings /> : <AccessDenied />;
      case 'admin-transactions':
        return user.role === UserRole.ADMIN ? <AdminTransactions /> : <AccessDenied />;
      default:
        return <Dashboard user={user} />;
    }
  };

  return (
    <Layout 
      activePage={currentPage} 
      onNavigate={setCurrentPage}
      user={user}
      onUserUpdate={handleUserUpdate}
      onLogout={handleLogout}
    >
      {renderPage()}
    </Layout>
  );
};

const AccessDenied = () => (
    <div className="p-8 text-center bg-red-50 rounded-xl text-red-600 border border-red-100">
        <span className="font-bold block text-lg">Access Denied</span>
        <span>You do not have permission to view this area.</span>
    </div>
);

export default App;