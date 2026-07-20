/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Sparkles, 
  MessageSquare, 
  ArrowRight, 
  Globe, 
  HelpCircle, 
  CheckCircle2, 
  User, 
  ShieldCheck, 
  PhoneCall, 
  Coins 
} from 'lucide-react';
import { translations } from '../translations.js';

interface LandingPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register') => void;
  lang: 'en' | 'hi' | 'te';
  setLang: (lang: 'en' | 'hi' | 'te') => void;
}

export default function LandingPage({ onNavigate, lang, setLang }: LandingPageProps) {
  const t = translations[lang];
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const testimonials = [
    {
      name: 'Ramesh Patel',
      role: 'Kirana Owner, Ramapuram',
      text: lang === 'en' 
        ? 'RuralCash AI predicted my May slowdown accurately! I postponed restocking early and saved ₹15,000 in dry inventory charges.'
        : lang === 'hi'
        ? 'रूरलकैश एआई ने मई की मंदी का सटीक अनुमान लगाया था! मैंने स्टॉक बढ़ाना टाल दिया और ₹15,000 बचाए।'
        : 'రూరల్‌క్యాష్ AI నా మే మందగమనాన్ని సరిగ్గా అంచనా వేసింది! నేను కొనుగోళ్లను వాయిదా వేసి ₹15,000 ఆదా చేసాను.',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120'
    },
    {
      name: 'Laxmi Devi',
      role: 'Sari Retailer, Dharmavaram',
      text: lang === 'en'
        ? 'Using UPI QR code tips from RuralCash chatbot increased my weekly sales by 25%. Now my risk score has dropped to Low!'
        : lang === 'hi'
        ? 'यूपीआई भुगतान के तरीके सीखने के बाद मेरी साप्ताहिक बिक्री 25% बढ़ गई। अब मेरा जोखिम स्कोर बहुत कम है!'
        : 'UPI ఉపయోగించమని చెప్పిన చాట్‌బాట్ సలహా వల్ల నా వారపు అమ్మకాలు 25% పెరిగాయి. ఇప్పుడు నా రిస్క్ చాలా తగ్గింది!',
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120&h=120'
    }
  ];

  const benefits = [
    {
      title: lang === 'en' ? 'Digital Ledger History' : lang === 'hi' ? 'डिजिटल बहीखाता इतिहास' : 'డిజిటల్ చరిత్ర',
      desc: lang === 'en' ? 'Easily convert physical cash transactions into digital safety records.' : lang === 'hi' ? 'भौतिक नकद लेनदेन को डिजिटल रिकॉर्ड में बदलें।' : 'నగదు లావాదేవీలను సులभంగా డిజిటల్‌గా మార్చండి.',
      icon: Coins
    },
    {
      title: lang === 'en' ? 'Collateral-free Mudra Guidance' : lang === 'hi' ? 'बिना गारंटी के मुद्रा ऋण सलाह' : 'ముద్ర రుణ సహాయం',
      desc: lang === 'en' ? 'Get custom credit suggestions and application roadmaps.' : lang === 'hi' ? 'ऋण सुझाव और आवेदन के तरीके प्राप्त करें।' : 'రుణ అంచనాలు మరియు దరఖాస్తు సలహా పొందండి.',
      icon: ShieldCheck
    },
    {
      title: lang === 'en' ? 'Seasonal Weather Metrics' : lang === 'hi' ? 'मौसमी मौसम विश्लेषण' : 'వాతావరణ కొలమానాలు',
      desc: lang === 'en' ? 'We calibrate forecasts with regional monsoon projections.' : lang === 'hi' ? 'मौसम के प्रभावों को ध्यान में रखकर अनुमान लगाते हैं।' : 'రుతుపవనాల ప్రభావంతో నగదు ప్రవాహ అంచనాలు.',
      icon: Globe
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent font-display">
                RuralCash AI
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700">
                <Globe className="w-3.5 h-3.5" />
                <select 
                  value={lang} 
                  onChange={(e) => setLang(e.target.value as any)}
                  className="bg-transparent border-none outline-none focus:ring-0 cursor-pointer text-slate-700"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                </select>
              </div>

              <button 
                onClick={() => onNavigate('login')}
                className="hidden sm:inline-block px-4 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 transition"
              >
                {t.login}
              </button>
              <button 
                onClick={() => onNavigate('register')}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-lg shadow-blue-100"
              >
                {t.getStarted}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-b from-blue-50/40 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold text-blue-700">
                <Sparkles className="w-3 h-3 text-blue-600" />
                Rural Empowerment Fintech
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight font-display">
                {t.heroHeading}
              </h1>
              <p className="text-lg text-slate-600">
                {t.heroSub}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={() => onNavigate('register')}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-blue-200 transition-all hover:scale-[1.02]"
                >
                  {t.register} <ArrowRight className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => onNavigate('login')}
                  className="px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-2 transition"
                >
                  {t.login}
                </button>
              </div>
            </motion.div>

            {/* Mock Visual representation of App */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:ml-4"
            >
              <div className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 max-w-lg mx-auto space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-100 to-transparent rounded-full filter blur-xl opacity-70"></div>
                
                {/* Visual Widget 1 */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{t.balance}</span>
                    <h3 className="text-3xl font-black text-slate-900 mt-1">₹46,500</h3>
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> +12.4%
                  </span>
                </div>

                {/* Forecast chart mimic */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-500">{t.forecastChart}</span>
                  <div className="h-28 flex items-end gap-3 pt-4">
                    <div className="flex-1 bg-slate-100 rounded-t-lg h-12 relative group cursor-pointer hover:bg-slate-200 transition"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-slate-800 text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition">₹55K</div></div>
                    <div className="flex-1 bg-slate-100 rounded-t-lg h-16 relative group cursor-pointer hover:bg-slate-200 transition"></div>
                    <div className="flex-1 bg-blue-500 rounded-t-lg h-24 relative group cursor-pointer hover:bg-blue-600 transition"></div>
                    <div className="flex-1 bg-blue-500 rounded-t-lg h-20 relative group cursor-pointer hover:bg-blue-600 transition"></div>
                    <div className="flex-1 bg-red-400 rounded-t-lg h-8 relative group cursor-pointer hover:bg-red-500 transition"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded">Low Rain</div></div>
                    <div className="flex-1 bg-emerald-500 rounded-t-lg h-28 relative group cursor-pointer hover:bg-emerald-600 transition"></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 pt-1">
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                    <span>Nov</span>
                    <span>Dec</span>
                  </div>
                </div>

                {/* Visual Widget 2 */}
                <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-red-800">{t.riskScore} - 68 (High Risk)</h4>
                    <p className="text-xs text-red-700/80 mt-0.5">{lang === 'en' ? 'Outstanding EMI is higher than recommended 15% of savings.' : 'ऋण ईएमआई मासिक आय के 15% से अधिक है।'}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {t.aboutTitle}
            </h2>
            <div className="w-16 h-1 bg-blue-600 mx-auto rounded-full"></div>
            <p className="text-lg text-slate-600 leading-relaxed">
              {t.aboutText}
            </p>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {t.featuresTitle}
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              {lang === 'en' ? 'Simple modules crafted with intuitive rural interfaces.' : 'सरल मॉड्यूल जिन्हें ग्रामीण पृष्ठभूमि के अनुकूल बनाया गया है।'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{t.feature1Title}</h3>
              <p className="text-sm text-slate-500">{t.feature1Desc}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{t.feature2Title}</h3>
              <p className="text-sm text-slate-500">{t.feature2Desc}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{t.feature3Title}</h3>
              <p className="text-sm text-slate-500">{t.feature3Desc}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{t.feature4Title}</h3>
              <p className="text-sm text-slate-500">{t.feature4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-700">
                {lang === 'en' ? 'AI Insights' : 'एआई अंतर्दृष्टि'}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900">
                {lang === 'en' ? 'Tailored to Indian Small Merchants' : 'छोटे भारतीय व्यापारियों के लिए निर्मित'}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {lang === 'en' 
                  ? 'We integrate micro-variables directly into our machine learning algorithms. Experience a digital financial advisor that knows your village crop schedules, mandi wholesale indices, and local credit environments.'
                  : 'हम अपनी मशीन लर्निंग प्रणालियों में ग्रामीण कारकों को शामिल करते हैं। एक ऐसा डिजिटल वित्तीय सलाहकार जो आपके गाँव की फसलों, थोक दरों और ऋण अवसरों को समझता है।'}
              </p>

              <div className="space-y-4 pt-4">
                {benefits.map((b, idx) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <b.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{b.title}</h4>
                      <p className="text-sm text-slate-500">{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 space-y-8 lg:ml-8">
              <h3 className="text-xl font-bold text-slate-900">
                {lang === 'en' ? 'Stories from the Field' : 'सच्ची कहानियाँ'}
              </h3>
              
              {testimonials.map((test, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative">
                  <p className="text-sm text-slate-600 italic">"{test.text}"</p>
                  <div className="flex items-center gap-3 mt-4">
                    <img 
                      src={test.img} 
                      alt={test.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-slate-100" 
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{test.name}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold">{test.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {t.faqTitle}
            </h2>
            <p className="text-slate-500">
              {lang === 'en' ? 'Get quick answers to build financial security.' : 'वित्तीय सुरक्षा के बारे में सामान्य प्रश्न।'}
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: t.faq1Q, a: t.faq1A },
              { q: t.faq2Q, a: t.faq2A },
              { q: t.faq3Q, a: t.faq3A }
            ].map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm transition"
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left px-6 py-5 flex justify-between items-center font-bold text-slate-800 hover:text-blue-600 transition"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500 shrink-0" />
                    {faq.q}
                  </span>
                  <span className="text-xl text-slate-400 shrink-0">{activeFaq === idx ? '−' : '+'}</span>
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm">
              R
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              RuralCash AI
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {t.taglineSub}
          </p>
          <div className="text-xs text-slate-600">
            {t.copyright}
          </div>
        </div>
      </footer>
    </div>
  );
}
