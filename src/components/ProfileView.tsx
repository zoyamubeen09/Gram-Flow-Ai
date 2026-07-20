/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Phone, MapPin, Building2, Calendar, Users, CheckCircle, Loader2 } from 'lucide-react';
import { BusinessProfile } from '../types.js';
import { translations } from '../translations.js';

interface ProfileViewProps {
  profile: BusinessProfile | null;
  onProfileSave: (updated: BusinessProfile) => void;
  lang: 'en' | 'hi' | 'te';
}

export default function ProfileView({ profile, onProfileSave, lang }: ProfileViewProps) {
  const t = translations[lang];
  const [businessName, setBusinessName] = useState(profile?.businessName || '');
  const [ownerName, setOwnerName] = useState(profile?.ownerName || '');
  const [mobileNumber, setMobileNumber] = useState(profile?.mobileNumber || '');
  const [village, setVillage] = useState(profile?.village || '');
  const [district, setDistrict] = useState(profile?.district || '');
  const [state, setState] = useState(profile?.state || '');
  const [businessType, setBusinessType] = useState(profile?.businessType || '');
  const [yearsInBusiness, setYearsInBusiness] = useState(profile?.yearsInBusiness || 1);
  const [numberOfEmployees, setNumberOfEmployees] = useState(profile?.numberOfEmployees || 0);
  
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    try {
      const authEmail = localStorage.getItem('ruralcash_auth_email') || 'demo@ruralcash.ai';
      const response = await fetch('/api/business', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': authEmail
        },
        body: JSON.stringify({
          businessName,
          ownerName,
          mobileNumber,
          village,
          district,
          state,
          businessType,
          yearsInBusiness,
          numberOfEmployees
        })
      });

      if (response.ok) {
        const data = await response.json();
        onProfileSave(data.profile);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.profile}</h2>
          <p className="text-xs text-slate-500">Configure your business registry, regional village, and operations size.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.businessName}</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Kiran Provision Store"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.ownerName}</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Kiran Kumar"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.mobileNumber}</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="tel" 
                  required
                  pattern="[0-9]{10}"
                  placeholder="10 digit number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.businessType}</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  value={businessType} 
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700 bg-white"
                >
                  <option value="">Select Category</option>
                  <option value="Retail Grocery Store">Retail Grocery Store</option>
                  <option value="Agri Retail & Seeds">Agri Retail & Seeds</option>
                  <option value="Clothing & Sari Merchant">Clothing & Sari Merchant</option>
                  <option value="Dairy/Poultry Farm">Dairy/Poultry Farm</option>
                  <option value="Handicrafts / Weaver">Handicrafts / Weaver</option>
                  <option value="Food Stall / Dhaba">Food Stall / Dhaba</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.village}</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="e.g. Ramapuram"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.district}</label>
                <input 
                  type="text" 
                  placeholder="District"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.state}</label>
                <input 
                  type="text" 
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.yearsInBusiness}</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="number" 
                  min="0"
                  value={yearsInBusiness}
                  onChange={(e) => setYearsInBusiness(Number(e.target.value))}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{t.employees}</label>
              <div className="relative">
                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="number" 
                  min="0"
                  value={numberOfEmployees}
                  onChange={(e) => setNumberOfEmployees(Number(e.target.value))}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button 
              type="submit" 
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-100 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.saveProfile}
            </button>

            {saved && (
              <span className="text-emerald-600 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> Profile saved successfully.
              </span>
            )}
          </div>
        </form>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl space-y-4">
            <h3 className="text-base font-bold">Why Profile Matters?</h3>
            <p className="text-xs leading-relaxed text-blue-100/90">
              Our AI Recommendation Engine analyzes your specific <strong>Business Type</strong> and geographic <strong>State/Village</strong> to understand regional microclimates, harvesting periods, and relevant localized government micro-credit opportunities.
            </p>
            <div className="pt-2 border-t border-blue-500/30 flex items-center gap-3 text-xs font-semibold text-blue-200">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" /> PM Mudra Yojana Readiness Included
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
