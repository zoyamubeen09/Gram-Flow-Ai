/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Sparkles, 
  Bell, 
  Coins, 
  BookOpen, 
  Settings, 
  Building2, 
  MessageSquare, 
  LogOut, 
  BarChart3, 
  LayoutDashboard, 
  Menu, 
  X, 
  Globe, 
  ChevronRight, 
  UserSquare2, 
  FileSpreadsheet, 
  Landmark, 
  CloudSun 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area 
} from 'recharts';
import { DashboardData, BusinessProfile, FinancialRecord, PredictionResult, ChatMessage } from '../types.js';
import { translations } from '../translations.js';

// Sub views
import ProfileView from './ProfileView.js';
import FinancialDataView from './FinancialDataView.js';
import ChatbotView from './ChatbotView.js';
import ReportsView from './ReportsView.js';
import SettingsView from './SettingsView.js';
import AdminView from './AdminView.js';

interface DashboardViewProps {
  data: DashboardData;
  onRefreshData: () => void;
  onLogout: () => void;
  lang: 'en' | 'hi' | 'te';
  setLang: (lang: 'en' | 'hi' | 'te') => void;
}

export default function DashboardView({ data, onRefreshData, onLogout, lang, setLang }: DashboardViewProps) {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'financial' | 'chatbot' | 'reports' | 'settings' | 'admin'>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Local helper states
  const [localHistory, setLocalHistory] = useState<ChatMessage[]>(data.records.length > 0 ? [] : []);

  const profile = data.profile;
  const records = data.records;
  const summary = data.summary;
  const prediction = data.prediction;
  const notifications = data.notifications;

  const activeNotificationsCount = notifications.filter(n => !n.read).length;

  // Render Risk Color Badge
  const getRiskBadge = (score: number) => {
    if (score <= 30) {
      return { text: t.riskLow, color: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
    } else if (score >= 71) {
      return { text: t.riskHigh, color: 'bg-red-50 text-red-700 border-red-100 animate-pulse' };
    } else {
      return { text: t.riskMedium, color: 'bg-amber-50 text-amber-700 border-amber-100' };
    }
  };

  // Format Recharts comparative analytical datasets
  const chartComparisonData = records.map(r => {
    const inc = r.income.upi + r.income.cash + r.income.sales + r.income.subsidy;
    const exp = r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other;
    return {
      month: r.month,
      Income: inc,
      Expenses: exp,
      NetProfit: inc - exp
    };
  });

  // Loan Repayment amortization visualization data
  const loanHistoryData = records.map(r => ({
    month: r.month,
    OutstandingDebt: r.outstandingLoan,
    MonthlyEMI: r.expenses.emi
  }));

  const handleProfileSave = (updated: BusinessProfile) => {
    data.profile = updated;
    onRefreshData();
  };

  const handleChatUpdate = (newHistory: ChatMessage[]) => {
    // Save locally
    setLocalHistory(newHistory);
  };

  const getActiveHistory = () => {
    if (localHistory.length > 0) return localHistory;
    // Default fallback to server side chatbotHistory if not mutated locally
    const session = data.records.length > 0 ? (data as any).chatbotHistory : [];
    return session || [];
  };

  const sidebarItems = [
    { id: 'overview', label: t.dashboard, icon: LayoutDashboard },
    { id: 'profile', label: t.profile, icon: Building2 },
    { id: 'financial', label: t.financialData, icon: FileSpreadsheet },
    { id: 'chatbot', label: t.chatbot, icon: MessageSquare },
    { id: 'reports', label: t.reports, icon: BookOpen },
    { id: 'settings', label: t.settings, icon: Settings },
    { id: 'admin', label: t.admin, icon: UserSquare2 }
  ];

  return (
    <div className="h-screen w-full bg-[#f8fafc] text-slate-900 font-sans flex flex-col overflow-hidden relative">
      
      {/* Mobile Top bar */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between w-full sticky top-0 z-40 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-500 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-200">
            R
          </div>
          <span className="text-base font-extrabold text-slate-900 tracking-tight">RuralCash AI</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications Trigger */}
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 relative"
          >
            <Bell className="w-4 h-4" />
            {activeNotificationsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full text-[8px] font-bold text-white flex items-center justify-center">
                {activeNotificationsCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Main Inner Workspace Split */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar - Desktop and collapsible Mobile Drawer */}
        <aside className={`bg-white border-r border-slate-200 w-60 flex flex-col justify-between shrink-0 h-full transition-transform z-30 ${
          mobileMenuOpen ? 'translate-x-0 fixed left-0 top-[53px] bottom-0 shadow-lg' : 'hidden md:flex'
        }`}>
          <div className="px-4 py-5 space-y-6 flex-1 overflow-y-auto">
            {/* Brand Logo - Hide on mobile since Topbar has it */}
            <div className="hidden md:flex items-center gap-2.5 px-1 pb-2">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-green-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-200/50">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
              </div>
              <span className="text-base font-black tracking-tight bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                RuralCash AI
              </span>
            </div>

            {/* Nav items */}
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      isActive 
                        ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600 font-extrabold' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="px-4 py-4 border-t border-slate-100 space-y-3.5 shrink-0 bg-slate-50/50">
            {/* Lang Selector */}
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span className="uppercase tracking-wider">{t.language}:</span>
              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value as any)}
                className="bg-transparent border-none outline-none focus:ring-0 cursor-pointer text-slate-700 text-xs font-bold"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>

            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-extrabold text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer border border-transparent hover:border-red-100"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {t.logout}
            </button>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="flex-1 p-5 md:p-6 lg:p-8 overflow-y-auto w-full relative space-y-6">
          
          {/* Top Header - Desktop Only */}
          <div className="hidden md:flex justify-between items-center border-b border-slate-200 pb-3">
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight font-display">
                {profile ? `${profile.businessName}` : 'My Enterprise'}
              </h1>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                {profile?.village ? `${profile.village}, ${profile.district}, ${profile.state}` : 'Village Profile Pending'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-slate-500 relative cursor-pointer shadow-sm"
                >
                  <Bell className="w-4 h-4" />
                  {activeNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[8px] font-bold text-white flex items-center justify-center shadow-sm border border-white">
                      {activeNotificationsCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50 space-y-1">
                    <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>Notifications</span>
                      <span className="text-[10px] text-slate-400">{notifications.length} Total</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 px-3">
                      {notifications.map((n) => (
                        <div key={n.id} className="py-2.5 px-1.5 flex gap-2.5 items-start">
                          <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                            n.type === 'danger' ? 'bg-red-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                          }`} />
                          <div>
                            <h4 className="text-xs font-bold text-slate-800">{n.title}</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                            <span className="text-[8px] font-semibold text-slate-400 block mt-1">{new Date(n.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Block */}
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-xs shadow-md shadow-blue-200 uppercase">
                  {profile?.ownerName?.substring(0,2) || 'US'}
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-extrabold text-slate-800">{profile?.ownerName || 'User'}</h4>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">{profile?.businessType || 'Merchant'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs Controller */}
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Bento grid Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  
                  {/* Balance */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50/20 rounded-full filter blur-md"></div>
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">{t.balance}</span>
                      <h3 className="text-2xl font-black text-slate-800 mt-1 font-display">₹{summary.currentBalance.toLocaleString()}</h3>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md w-fit">
                      <TrendingUp className="w-3 h-3" /> 12% vs last month
                    </div>
                  </div>

                  {/* Monthly Income */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between h-36">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">{t.income}</span>
                      <h3 className="text-2xl font-black text-slate-800 mt-1 font-display">₹{summary.monthlyIncome.toLocaleString()}</h3>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-1.5 rounded-full w-[85%]"></div>
                      </div>
                      <div className="flex justify-between text-[9px] font-bold text-slate-400">
                        <span>Target Achieved</span>
                        <span>85%</span>
                      </div>
                    </div>
                  </div>

                  {/* Expenses */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between h-36">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">{t.expenses}</span>
                      <h3 className="text-2xl font-black text-orange-600 mt-1 font-display">₹{summary.monthlyExpenses.toLocaleString()}</h3>
                    </div>
                    <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold pt-1 border-t border-slate-50">
                      <span>EMI Due: ₹{(summary.monthlyExpenses * 0.2).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                      <span className="text-slate-400">15th June</span>
                    </div>
                  </div>

                  {/* Net Profit */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between h-36">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">{t.netProfit}</span>
                      <h3 className={`text-2xl font-black mt-1 font-display ${summary.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {summary.netProfit >= 0 ? '+' : ''}₹{summary.netProfit.toLocaleString()}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex -space-x-1.5 overflow-hidden">
                        <div className="w-4 h-4 rounded-full bg-blue-100 border border-white text-[7px] flex items-center justify-center font-bold text-blue-600">UPI</div>
                        <div className="w-4 h-4 rounded-full bg-emerald-100 border border-white text-[7px] flex items-center justify-center font-bold text-emerald-600">CSH</div>
                        <div className="w-4 h-4 rounded-full bg-slate-100 border border-white text-[7px] flex items-center justify-center font-bold text-slate-600">+3</div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold ml-1">Multi-Channel</span>
                    </div>
                  </div>

                  {/* Risk Gauge Card */}
                  {prediction && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between h-36">
                      <div>
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Risk Status</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <h3 className="text-2xl font-black text-slate-800 font-display">{prediction.risk.riskScore}</h3>
                          <span className="text-xs text-slate-400 font-bold">/100</span>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-lg text-[9px] font-black tracking-wider uppercase border text-center ${getRiskBadge(prediction.risk.riskScore).color}`}>
                        {getRiskBadge(prediction.risk.riskScore).text}
                      </div>
                    </div>
                  )}
                </div>

                {/* Advanced Analytics Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* 1. Cash Flow Forecast - Line Chart */}
                  {prediction && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">6-Month Future Runway Projection</h3>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-blue-600" /> ML Confidence: 88%
                        </span>
                      </div>

                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={prediction.forecast}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <YAxis tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12, border: '1px solid #e2e8f0' }} />
                            <Legend wrapperStyle={{ fontSize: 11 }} />
                            <Line type="monotone" dataKey="predictedIncome" name="Expected Income" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="predictedExpenses" name="Expected Expenses" stroke="#f43f5e" strokeWidth={2} />
                            <Line type="monotone" dataKey="predictedCashFlow" name="Expected Runway" stroke="#10b981" strokeWidth={2.5} strokeDasharray="5 5" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* 2. Historic Income vs Expenses - Comparative Bar Chart */}
                  {records.length > 0 && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Historical monthly comparison</h3>
                      
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartComparisonData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <YAxis tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                            <Legend wrapperStyle={{ fontSize: 11 }} />
                            <Bar dataKey="Income" name="Total Inflows" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Expenses" name="Total Outflows" fill="#fca5a5" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* 3. Outstanding Loan & EMI repayment progress - Area Chart */}
                  {records.length > 0 && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Outstanding Debt & EMI Amortization</h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                          <Landmark className="w-3.5 h-3.5" /> Outstanding: ₹{summary.outstandingLoan.toLocaleString()}
                        </div>
                      </div>

                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={loanHistoryData}>
                            <defs>
                              <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <YAxis tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                            <Legend wrapperStyle={{ fontSize: 11 }} />
                            <Area type="monotone" dataKey="OutstandingDebt" name="Remaining Balance" stroke="#4f46e5" fillOpacity={1} fill="url(#colorDebt)" strokeWidth={2} />
                            <Area type="monotone" dataKey="MonthlyEMI" name="Monthly Paid EMI" stroke="#f59e0b" fillOpacity={0} strokeWidth={2} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* 4. Risk Factors & Dynamic Flagging Explanations */}
                  {prediction && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Dynamic Risk Factors ({prediction.risk.category.toUpperCase()})</h3>
                      
                      <div className="space-y-3 pt-1">
                        {prediction.risk.reasons.map((reason, idx) => (
                          <div key={idx} className="flex gap-3 items-start text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${
                              prediction.risk.category === 'high' ? 'text-red-500' : 'text-amber-500'
                            }`} />
                            <p className="text-slate-600 font-medium leading-relaxed">{reason}</p>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 text-[10px] text-slate-400 font-semibold leading-relaxed">
                        * These variables are recalibrated daily based on local crop prices, monsoon patterns, and gross regional commerce activity index logs.
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Strategic Recommendations Panels */}
                {prediction && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">AI Strategic Advisory recommendations</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {prediction.recommendations.map((rec, index) => {
                        const isHighlight = index === 0; // Highlight the first recommendation with beautiful blue gradient
                        return isHighlight ? (
                          <div 
                            key={rec.id} 
                            className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white shadow-lg shadow-blue-200/50 flex flex-col justify-between gap-3 h-full border-none"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-85">AI Strategic Tip</div>
                                  <h4 className="text-sm font-extrabold mt-1 leading-tight font-display">{rec.title}</h4>
                                </div>
                                <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-sm shrink-0">
                                  <Sparkles className="w-4 h-4 text-white" />
                                </div>
                              </div>
                              <p className="text-xs opacity-90 leading-relaxed pt-1">{rec.description}</p>
                            </div>
                            
                            <button 
                              onClick={() => setActiveTab('chatbot')}
                              className="w-full bg-white text-blue-700 font-extrabold py-2 rounded-xl text-xs transition-all hover:bg-slate-50 shadow-md cursor-pointer mt-2"
                            >
                              Consult Chatbot
                            </button>
                          </div>
                        ) : (
                          <div 
                            key={rec.id} 
                            className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-3 h-full"
                          >
                            <div className="space-y-2">
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider inline-block border ${
                                rec.type === 'warning' ? 'bg-red-50 text-red-700 border-red-100' : rec.type === 'opportunity' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              }`}>
                                {rec.type}
                              </span>
                              <h4 className="text-xs font-black text-slate-800 font-display">{rec.title}</h4>
                              <p className="text-[11px] leading-relaxed text-slate-500">{rec.description}</p>
                            </div>
                            
                            <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline cursor-pointer pt-1 border-t border-slate-50">
                              Action Roadmap <ChevronRight className="w-3 h-3" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProfileView profile={profile} onProfileSave={handleProfileSave} lang={lang} />
              </motion.div>
            )}

            {activeTab === 'financial' && (
              <motion.div key="financial" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <FinancialDataView records={records} onDataAdded={onRefreshData} lang={lang} />
              </motion.div>
            )}

            {activeTab === 'chatbot' && (
              <motion.div key="chatbot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ChatbotView chatHistory={getActiveHistory()} onChatUpdate={handleChatUpdate} lang={lang} />
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div key="reports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ReportsView profile={profile} records={records} prediction={prediction} lang={lang} />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SettingsView lang={lang} />
              </motion.div>
            )}

            {activeTab === 'admin' && (
              <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AdminView currentProfile={profile} />
              </motion.div>
            )}
          </AnimatePresence>

        </main>
      </div>

      {/* Fixed Bottom Micro Status Bar */}
      <footer className="h-8 bg-slate-100 border-t border-slate-200 px-6 shrink-0 flex items-center justify-between text-[10px] font-bold text-slate-400">
        <div className="flex gap-4">
          <span>SYSTEM STATUS: <span className="text-emerald-500 font-bold uppercase">OPERATIONAL</span></span>
          <span className="hidden sm:inline">LAST SYNC: {new Date().toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit'})}</span>
        </div>
        <div className="flex gap-4">
          <span className="text-slate-500 font-semibold uppercase">Secured by Firebase Auth</span>
          <span className="text-blue-500 hover:underline cursor-pointer uppercase" onClick={() => setActiveTab('admin')}>Admin Support</span>
        </div>
      </footer>
    </div>
  );
}
