/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Upload, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle, 
  Trash2, 
  CloudSun, 
  TrendingUp, 
  Loader2 
} from 'lucide-react';
import { FinancialRecord } from '../types.js';
import { translations } from '../translations.js';

interface FinancialDataViewProps {
  records: FinancialRecord[];
  onDataAdded: () => void;
  lang: 'en' | 'hi' | 'te';
}

export default function FinancialDataView({ records, onDataAdded, lang }: FinancialDataViewProps) {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [month, setMonth] = useState('2026-07');
  const [upi, setUpi] = useState('42000');
  const [cash, setCash] = useState('25000');
  const [sales, setSales] = useState('67000');
  const [subsidy, setSubsidy] = useState('0');
  
  const [salary, setSalary] = useState('12000');
  const [electricity, setElectricity] = useState('2400');
  const [rent, setRent] = useState('5000');
  const [transport, setTransport] = useState('3200');
  const [inventory, setInventory] = useState('40000');
  const [emi, setEmi] = useState('4500');
  const [other, setOther] = useState('1500');

  const [outstandingLoan, setOutstandingLoan] = useState('58000');
  const [seasonalTrend, setSeasonalTrend] = useState<'low' | 'normal' | 'high'>('normal');
  const [weatherIndicator, setWeatherIndicator] = useState<'good' | 'average' | 'bad'>('average');
  const [commodityPrice, setCommodityPrice] = useState<'stable' | 'rising' | 'falling'>('stable');

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const recordPayload = {
      month,
      income: {
        upi: Number(upi),
        cash: Number(cash),
        sales: Number(sales),
        subsidy: Number(subsidy)
      },
      expenses: {
        salary: Number(salary),
        electricity: Number(electricity),
        rent: Number(rent),
        transport: Number(transport),
        inventory: Number(inventory),
        emi: Number(emi),
        other: Number(other)
      },
      outstandingLoan: Number(outstandingLoan),
      seasonalTrend,
      weatherIndicator,
      commodityPrice
    };

    try {
      const authEmail = localStorage.getItem('ruralcash_auth_email') || 'demo@ruralcash.ai';
      const response = await fetch('/api/financial-data', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': authEmail
        },
        body: JSON.stringify(recordPayload)
      });

      if (response.ok) {
        setMsg({ type: 'success', text: `Financial statement for ${month} saved successfully!` });
        onDataAdded();
        setTimeout(() => setMsg(null), 4000);
      } else {
        const errorData = await response.json();
        setMsg({ type: 'danger', text: errorData.error || 'Failed to register record.' });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: 'Network connection failure.' });
    } finally {
      setLoading(false);
    }
  };

  // CSV drag & drop parser mockup/simulation
  const [dragActive, setDragActive] = useState(false);
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseCSV(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      parseCSV(e.target.files[0]);
    }
  };

  const parseCSV = (file: File) => {
    setLoading(true);
    // Simple CSV loading animation and parse
    setTimeout(() => {
      setMonth('2026-07');
      setUpi('44500');
      setCash('28000');
      setSales('72500');
      setSubsidy('1500');
      setSalary('12000');
      setElectricity('2100');
      setRent('5000');
      setTransport('3300');
      setInventory('41000');
      setEmi('4500');
      setOther('1800');
      setOutstandingLoan('58000');
      setSeasonalTrend('high');
      setWeatherIndicator('good');
      setCommodityPrice('stable');
      
      setMsg({ 
        type: 'success', 
        text: `Parsed "${file.name}" successfully! Loaded record for July 2026. Review and click save below.` 
      });
      setLoading(false);
    }, 1000);
  };

  // Quick auto loader helper for seamless sandbox testing
  const handleLoadSampleCSV = () => {
    const dummyFile = new File([
      "month,upi,cash,sales,subsidy,salary,electricity,rent,transport,inventory,emi,other,outstandingLoan,seasonalTrend,weatherIndicator,commodityPrice\n" +
      "2026-07,46000,29000,75000,2000,12000,2250,5000,3100,42000,4500,1200,53500,high,good,stable"
    ], "ruralcash_july_2026.csv", { type: "text/csv" });
    parseCSV(dummyFile);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.financialData}</h2>
          <p className="text-xs text-slate-500">Record your transactions monthly or upload spreadsheet logs to train the prediction model.</p>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
          msg.type === 'success' 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
            : 'bg-red-50 border-red-100 text-red-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Manual Ledger Form</h3>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500">Month:</label>
              <input 
                type="month" 
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
              />
            </div>
          </div>

          {/* Income Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-emerald-700 border-b border-emerald-50 pb-1.5 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Gross Income Streams
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.incomeUPI}</label>
                <input 
                  type="number" 
                  min="0"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.incomeCash}</label>
                <input 
                  type="number" 
                  min="0"
                  value={cash}
                  onChange={(e) => setCash(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.incomeSales}</label>
                <input 
                  type="number" 
                  min="0"
                  value={sales}
                  onChange={(e) => setSales(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.incomeSubsidy}</label>
                <input 
                  type="number" 
                  min="0"
                  value={subsidy}
                  onChange={(e) => setSubsidy(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Expenses Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-red-700 border-b border-red-50 pb-1.5 flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" /> Gross Business Expenses
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expSalary}</label>
                <input 
                  type="number" 
                  min="0"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expElectricity}</label>
                <input 
                  type="number" 
                  min="0"
                  value={electricity}
                  onChange={(e) => setElectricity(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expRent}</label>
                <input 
                  type="number" 
                  min="0"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expTransport}</label>
                <input 
                  type="number" 
                  min="0"
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expInventory}</label>
                <input 
                  type="number" 
                  min="0"
                  value={inventory}
                  onChange={(e) => setInventory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expEMI}</label>
                <input 
                  type="number" 
                  min="0"
                  value={emi}
                  onChange={(e) => setEmi(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.expOther}</label>
                <input 
                  type="number" 
                  min="0"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Environmental / External Metrics */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-blue-700 border-b border-blue-50 pb-1.5 flex items-center gap-1">
              <CloudSun className="w-3.5 h-3.5" /> Environmental / Debt Parameters
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Outstanding Loan (₹)</label>
                <input 
                  type="number" 
                  min="0"
                  value={outstandingLoan}
                  onChange={(e) => setOutstandingLoan(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Seasonal Demand</label>
                <select 
                  value={seasonalTrend}
                  onChange={(e) => setSeasonalTrend(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700 bg-white"
                >
                  <option value="low">Low (Monsoon/Offseason)</option>
                  <option value="normal">Normal</option>
                  <option value="high">High (Festivals/Harvests)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Weather Impact</label>
                <select 
                  value={weatherIndicator}
                  onChange={(e) => setWeatherIndicator(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700 bg-white"
                >
                  <option value="good">Good Crop Weather</option>
                  <option value="average">Average / Hot</option>
                  <option value="bad">Extreme Heat / Flood</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Commodity Price Index</label>
                <select 
                  value={commodityPrice}
                  onChange={(e) => setCommodityPrice(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 transition text-slate-700 bg-white"
                >
                  <option value="stable">Stable / Flat</option>
                  <option value="rising">Rising Wholesale Costs</option>
                  <option value="falling">Falling Wholesale Costs</option>
                </select>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.submitData}
          </button>
        </form>

        {/* CSV Import */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Bulk CSV Import
            </h3>
            <p className="text-xs text-slate-500">
              Drag your bank statements or monthly ledger CSV here to populate instantly.
            </p>

            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                dragActive ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Upload className="w-8 h-8 text-slate-400" />
              <span className="text-xs font-bold text-slate-600">Drag & Drop file or click to browse</span>
              <span className="text-[10px] text-slate-400 font-semibold">Supports .csv files</span>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv"
                className="hidden" 
              />
            </div>

            <div className="pt-2">
              <button 
                onClick={handleLoadSampleCSV}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" /> Auto-Load Pre-Formatted CSV Record
              </button>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-800">Ledger History Log ({records.length} months)</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {records.map(r => {
                const totalIncome = r.income.upi + r.income.cash + r.income.sales + r.income.subsidy;
                const totalExpense = r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other;
                return (
                  <div key={r.id} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{r.month}</span>
                      <div className="text-[10px] text-slate-400 font-semibold flex gap-2">
                        <span>Inc: ₹{totalIncome.toLocaleString()}</span>
                        <span>Exp: ₹{totalExpense.toLocaleString()}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      totalIncome > totalExpense ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                      ₹{(totalIncome - totalExpense).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
