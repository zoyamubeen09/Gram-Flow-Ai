/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileDown, FileSpreadsheet, Printer, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { FinancialRecord, BusinessProfile, PredictionResult } from '../types.js';
import { translations } from '../translations.js';

interface ReportsViewProps {
  profile: BusinessProfile | null;
  records: FinancialRecord[];
  prediction: PredictionResult | null;
  lang: 'en' | 'hi' | 'te';
}

export default function ReportsView({ profile, records, prediction, lang }: ReportsViewProps) {
  const t = translations[lang];
  const [downloadingCsv, setDownloadingCsv] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    setDownloadingCsv(true);
    setTimeout(() => {
      // Build CSV String
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Month,UPI Income (INR),Cash Income (INR),Direct Sales (INR),Subsidy (INR),Total Income (INR),Staff Salary (INR),Electricity (INR),Rent (INR),Transport (INR),Inventory (INR),Loan EMI (INR),Other Expenses (INR),Total Expenses (INR),Net Cash Flow (INR),Outstanding Loan (INR),Seasonal Trend,Weather Impact,Commodity Index\n";
      
      records.forEach(r => {
        const totalInc = r.income.upi + r.income.cash + r.income.sales + r.income.subsidy;
        const totalExp = r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other;
        const net = totalInc - totalExp;

        const row = [
          r.month,
          r.income.upi,
          r.income.cash,
          r.income.sales,
          r.income.subsidy,
          totalInc,
          r.expenses.salary,
          r.expenses.electricity,
          r.expenses.rent,
          r.expenses.transport,
          r.expenses.inventory,
          r.expenses.emi,
          r.expenses.other,
          totalExp,
          net,
          r.outstandingLoan,
          r.seasonalTrend,
          r.weatherIndicator,
          r.commodityPrice
        ].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${profile?.businessName || 'ruralcash'}_financial_report.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadingCsv(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.reports}</h2>
          <p className="text-xs text-slate-500">Generate downloadable summaries and audited statements for village bank inspections.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Actions panel */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4 h-fit">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Report Actions</h3>
          
          <button 
            onClick={handlePrint}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-100 transition cursor-pointer"
          >
            <Printer className="w-4.5 h-4.5" /> Print / Download PDF Report
          </button>

          <button 
            onClick={handleExportCSV}
            disabled={downloadingCsv}
            className="w-full py-3 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4.5 h-4.5" /> {downloadingCsv ? 'Exporting CSV...' : 'Download Excel (CSV) Ledger'}
          </button>

          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
            * Note: PDF report uses printer-friendly styling. You can print directly or save as a local PDF document using your browser standard print prompt.
          </p>
        </div>

        {/* Preview Container */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-8 print:p-0 print:border-none print:shadow-none" id="printable-report">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">RURALCASH AI</h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Financial Audit Statement</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-800">{new Date().toLocaleDateString()}</span>
              <p className="text-[9px] text-slate-400 font-bold uppercase">Report Date</p>
            </div>
          </div>

          {/* Business profile */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1">1. Business Profile</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400">Enterprise Name:</span>
                <p className="font-bold text-slate-800">{profile?.businessName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400">Registered Owner:</span>
                <p className="font-bold text-slate-800">{profile?.ownerName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400">Mobile Number:</span>
                <p className="font-bold text-slate-800">{profile?.mobileNumber || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400">Village Context:</span>
                <p className="font-bold text-slate-800">{profile?.village ? `${profile.village}, ${profile.district}, ${profile.state}` : 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400">Operational Category:</span>
                <p className="font-bold text-slate-800">{profile?.businessType || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400">Staff Size:</span>
                <p className="font-bold text-slate-800">{profile?.numberOfEmployees || 0} Employees</p>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1">2. Financial Ledger Summary</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                    <th className="py-2">Month</th>
                    <th className="py-2">Total Gross Income</th>
                    <th className="py-2">Total Gross Expenses</th>
                    <th className="py-2 text-right">Net Profit / Loss</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map(r => {
                    const inc = r.income.upi + r.income.cash + r.income.sales + r.income.subsidy;
                    const exp = r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other;
                    const net = inc - exp;
                    return (
                      <tr key={r.id} className="text-slate-700">
                        <td className="py-2 font-bold">{r.month}</td>
                        <td className="py-2">₹{inc.toLocaleString()}</td>
                        <td className="py-2">₹{exp.toLocaleString()}</td>
                        <td className={`py-2 text-right font-semibold ${net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          ₹{net.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Forecast Predictions */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1">3. Future Forecast Projection (6 Months)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                    <th className="py-2">Month</th>
                    <th className="py-2">Predicted Income</th>
                    <th className="py-2">Predicted Expenses</th>
                    <th className="py-2 text-right">Expected Cash flow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prediction?.forecast.map((f, idx) => (
                    <tr key={idx} className="text-slate-600">
                      <td className="py-2 font-bold text-slate-800">{f.month}</td>
                      <td className="py-2">₹{f.predictedIncome.toLocaleString()}</td>
                      <td className="py-2">₹{f.predictedExpenses.toLocaleString()}</td>
                      <td className={`py-2 text-right font-semibold ${f.predictedCashFlow >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        ₹{f.predictedCashFlow.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Risk assessment */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1">4. Risk Flagging Report</h3>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-4">
              <ShieldAlert className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800">Risk Assessment: {prediction?.risk.category.toUpperCase()} RISK (Score: {prediction?.risk.riskScore}/100)</span>
                <ul className="list-disc pl-4 text-[11px] text-slate-500 space-y-1 pt-1.5">
                  {prediction?.risk.reasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* AI recommendations */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1">5. AI Strategic Recommendations</h3>
            <div className="space-y-2">
              {prediction?.recommendations.map((rec) => (
                <div key={rec.id} className="p-3 bg-blue-50/40 rounded-xl border border-blue-50 flex items-start gap-2 text-xs">
                  <Sparkles className="w-4.5 h-4.5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">{rec.title}</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">{rec.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-8 border-t border-slate-200 flex justify-between text-xs text-slate-400">
            <div>
              <div className="h-10 w-24 border-b border-slate-200"></div>
              <span className="font-bold mt-1 block">RuralCash Assessor</span>
            </div>
            <div className="text-right">
              <div className="h-10 w-24 border-b border-slate-200 ml-auto"></div>
              <span className="font-bold mt-1 block">Business Owner Seal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
