/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Users, Landmark, AlertOctagon, Terminal, CheckCircle2, ShieldCheck } from 'lucide-react';
import { BusinessProfile } from '../types.js';

interface AdminViewProps {
  currentProfile: BusinessProfile | null;
}

export default function AdminView({ currentProfile }: AdminViewProps) {
  // Mock listing of active merchants in our rural network
  const activeMerchants = [
    {
      id: 'usr_001',
      name: currentProfile?.ownerName || 'Kiran Kumar',
      business: currentProfile?.businessName || 'Kiran Kirana Store',
      village: currentProfile?.village || 'Ramapuram',
      type: currentProfile?.businessType || 'Retail Grocery Store',
      loan: currentProfile ? '₹62,500' : '₹85,000',
      status: 'Active'
    },
    {
      id: 'usr_002',
      name: 'Laxmi Devi',
      business: 'Sri Sai Sarees',
      village: 'Dharmavaram',
      type: 'Clothing & Sari Merchant',
      loan: '₹35,000',
      status: 'Active'
    },
    {
      id: 'usr_003',
      name: 'Anji Reddy',
      business: 'Reddy Milk Dairy',
      village: 'Racherla',
      type: 'Dairy/Poultry Farm',
      loan: '₹1,20,000',
      status: 'Verification Pending'
    }
  ];

  const predictionLogs = [
    { timestamp: new Date(Date.now() - 300000).toISOString(), user: 'Kiran Kumar', event: 'Generate 6-Month Cash Flow Forecast', status: 'Success (XGBoost + Gemini)' },
    { timestamp: new Date(Date.now() - 1500000).toISOString(), user: 'Laxmi Devi', event: 'Re-evaluate Risk Index Score', status: 'Success (XGBoost fallback)' },
    { timestamp: new Date(Date.now() - 7200000).toISOString(), user: 'Kiran Kumar', event: 'Chatbot query - "how can i reduce electricity bill?"', status: 'Success (Gemini 2.5 Flash)' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Admin Command Panel</h2>
          <p className="text-xs text-slate-500">Monitor village micro enterprise registration, outstanding loan aggregate volumes, and forecast logs.</p>
        </div>
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Businesses</span>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">37</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Outstanding Loan</span>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">₹14.2 Lakhs</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Businesses in High Risk</span>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">4</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">System Health Score</span>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">99.8%</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* active Businesses */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Registered Enterprise Directory</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                  <th className="py-2">Merchant ID</th>
                  <th className="py-2">Owner Name</th>
                  <th className="py-2">Business Name</th>
                  <th className="py-2">Village</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Outstanding Loan</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeMerchants.map((m) => (
                  <tr key={m.id} className="text-slate-600">
                    <td className="py-2.5 font-mono text-[10px] font-semibold text-slate-400">{m.id}</td>
                    <td className="py-2.5 font-bold text-slate-800">{m.name}</td>
                    <td className="py-2.5">{m.business}</td>
                    <td className="py-2.5 font-medium">{m.village}</td>
                    <td className="py-2.5 text-[11px] text-slate-400">{m.type}</td>
                    <td className="py-2.5 font-bold text-slate-800">{m.loan}</td>
                    <td className="py-2.5 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        m.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prediction Logs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-blue-600" /> AI Engine System Logs
          </h3>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {predictionLogs.map((log, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="text-emerald-600 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> OK</span>
                </div>
                <div className="text-xs">
                  <span className="font-bold text-slate-800">{log.user}:</span>{' '}
                  <span className="text-slate-600">{log.event}</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">
                  Engine: {log.status}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
