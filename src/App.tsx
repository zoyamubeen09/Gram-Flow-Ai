/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage.js';
import AuthPage from './components/AuthPage.js';
import DashboardView from './components/DashboardView.js';
import { DashboardData } from './types.js';

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'dashboard'>('landing');
  const [lang, setLang] = useState<'en' | 'hi' | 'te'>('en');
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  
  // Centralized dashboard structure
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialize
  useEffect(() => {
    const cachedEmail = localStorage.getItem('ruralcash_auth_email');
    if (cachedEmail) {
      setAuthEmail(cachedEmail);
      setView('dashboard');
      fetchDashboardData(cachedEmail);
    }
  }, []);

  const fetchDashboardData = async (email: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/dashboard', {
        headers: {
          'Authorization': email
        }
      });
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      } else {
        // Clear corrupt auth
        localStorage.removeItem('ruralcash_auth_email');
        setAuthEmail(null);
        setView('landing');
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (email: string) => {
    setAuthEmail(email);
    setView('dashboard');
    fetchDashboardData(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('ruralcash_auth_email');
    setAuthEmail(null);
    setDashboardData(null);
    setView('landing');
  };

  const handleRefreshData = () => {
    if (authEmail) {
      fetchDashboardData(authEmail);
    }
  };

  if (view === 'landing') {
    return (
      <LandingPage 
        onNavigate={(target) => setView(target)} 
        lang={lang} 
        setLang={setLang} 
      />
    );
  }

  if (view === 'login' || view === 'register') {
    return (
      <AuthPage 
        onNavigate={(target) => setView(target)} 
        onAuthSuccess={handleAuthSuccess} 
        initialMode={view} 
        lang={lang} 
      />
    );
  }

  if (view === 'dashboard') {
    if (loading && !dashboardData) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-500 mt-4 tracking-wider uppercase">Loading RuralCash AI...</p>
        </div>
      );
    }

    if (!dashboardData) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
          <p className="text-xs font-bold text-red-500">Failed to load enterprise records.</p>
          <button 
            onClick={handleLogout}
            className="mt-4 px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 transition"
          >
            Back to Home
          </button>
        </div>
      );
    }

    return (
      <DashboardView 
        data={dashboardData} 
        onRefreshData={handleRefreshData}
        onLogout={handleLogout}
        lang={lang}
        setLang={setLang}
      />
    );
  }

  return null;
}
