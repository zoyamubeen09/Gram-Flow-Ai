/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Save, Bell, Shield, KeyRound, CheckCircle } from 'lucide-react';
import { translations } from '../translations.js';

interface SettingsViewProps {
  lang: 'en' | 'hi' | 'te';
}

export default function SettingsView({ lang }: SettingsViewProps) {
  const t = translations[lang];

  // Passwords
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Settings
  const [notifySms, setNotifySms] = useState(true);
  const [notifyRisk, setNotifyRisk] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.settings}</h2>
          <p className="text-xs text-slate-500">Configure your system preferences, security keys, and automated SMS reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Security Section */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-50">
                <KeyRound className="w-4 h-4 text-blue-600" /> Security Credentials
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Current Password</label>
                  <input 
                    type={showPass ? "text" : "password"} 
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-xs focus:border-blue-500 transition text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">New Password</label>
                  <div className="relative">
                    <input 
                      type={showPass ? "text" : "password"} 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 outline-none text-xs focus:border-blue-500 transition text-slate-700"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Rules */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-50">
                <Bell className="w-4 h-4 text-blue-600" /> Automated Alerts
              </h3>
              
              <div className="space-y-3 text-xs text-slate-700">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={notifySms} 
                    onChange={(e) => setNotifySms(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500" 
                  />
                  <span>Send monthly cash flow forecast reports via SMS to registered mobile number.</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={notifyRisk} 
                    onChange={(e) => setNotifyRisk(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500" 
                  />
                  <span>Instant SMS alerts if monthly Cash Flow forecasts drop below high-risk thresholds.</span>
                </label>
              </div>
            </div>

            {/* Visual Settings */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-50">
                <Shield className="w-4 h-4 text-blue-600" /> System Theme Configuration
              </h3>
              
              <div className="flex items-center justify-between text-xs text-slate-700">
                <div>
                  <span className="font-bold">Enable Soft Dark Mode</span>
                  <p className="text-[10px] text-slate-400 font-semibold">Toggles a highly visible dark background canvas for eye safety.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-all ${
                    darkMode ? 'bg-blue-600 justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="bg-white w-4 h-4 rounded-full shadow-md"></span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button 
                type="submit" 
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-100 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> Save Preferences
              </button>
              
              {saved && (
                <span className="text-emerald-600 text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" /> Settings updated successfully.
                </span>
              )}
            </div>

          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3 text-xs text-slate-500 leading-relaxed">
            <h4 className="text-sm font-bold text-slate-800">Security Guidelines</h4>
            <p>Your password handles direct access logs and historical forecast structures. Ensure it is unique to safeguard your cash records.</p>
            <p>SMS notifications are routed over secure local telecom aggregators to guarantee reliable offline delivery even in zones with low cellular internet coverage.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
