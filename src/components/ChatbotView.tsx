/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, HelpCircle, Loader2, RefreshCw, MessageCircle } from 'lucide-react';
import { ChatMessage } from '../types.js';
import { translations } from '../translations.js';

interface ChatbotViewProps {
  chatHistory: ChatMessage[];
  onChatUpdate: (newHistory: ChatMessage[]) => void;
  lang: 'en' | 'hi' | 'te';
}

export default function ChatbotView({ chatHistory, onChatUpdate, lang }: ChatbotViewProps) {
  const t = translations[lang];
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    {
      q: lang === 'en' ? 'How can I reduce monthly expenses?' : lang === 'hi' ? 'मासिक खर्चों को कैसे कम करें?' : 'నెలవారీ ఖర్చులను తగ్గించుకోవడం ఎలా?',
      icon: '💡'
    },
    {
      q: lang === 'en' ? 'Why is my risk score high?' : lang === 'hi' ? 'मेरा जोखिम स्कोर उच्च क्यों है?' : 'నా రిస్క్ స్కోర్ ఎందుకు ఎక్కువగా ఉంది?',
      icon: '⚠️'
    },
    {
      q: lang === 'en' ? 'What government schemes apply to my store?' : lang === 'hi' ? 'मेरी दुकान के लिए कौन सी सरकारी योजनाएं हैं?' : 'నా దుకాణానికి ఏ ప్రభుత్వ పథకాలు వర్తిస్తాయి?',
      icon: '🏛️'
    }
  ];

  const handleSend = async (msgText: string) => {
    if (!msgText.trim() || sending) return;
    setSending(true);
    setInput('');

    // Pre-inject user bubble locally to feel instant
    const userMsg: ChatMessage = {
      id: `msg_local_${Date.now()}`,
      sender: 'user',
      text: msgText,
      timestamp: new Date().toISOString()
    };
    onChatUpdate([...chatHistory, userMsg]);

    try {
      const authEmail = localStorage.getItem('ruralcash_auth_email') || 'demo@ruralcash.ai';
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': authEmail
        },
        body: JSON.stringify({ message: msgText })
      });

      if (response.ok) {
        const data = await response.json();
        onChatUpdate(data.history);
      }
    } catch (err) {
      console.error('Error talking to chatbot:', err);
    } finally {
      setSending(false);
    }
  };

  const handleReset = async () => {
    if (sending) return;
    setSending(true);
    try {
      const authEmail = localStorage.getItem('ruralcash_auth_email') || 'demo@ruralcash.ai';
      const response = await fetch('/api/chatbot/reset', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': authEmail
        }
      });
      if (response.ok) {
        const data = await response.json();
        onChatUpdate(data.history);
      }
    } catch (err) {
      console.error('Error resetting chat:', err);
    } finally {
      setSending(false);
    }
  };

  // Scroll to bottom when history changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-100">
            <Sparkles className="w-4.5 h-4.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">RuralCash AI Assistant</h3>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Live Gemini Advisor
            </span>
          </div>
        </div>

        <button 
          onClick={handleReset}
          disabled={sending}
          className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-600 transition flex items-center gap-1 cursor-pointer"
          title="Reset chat logs"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Bubble Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
        <AnimatePresence initial={false}>
          {chatHistory.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-100' 
                  : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm whitespace-pre-line'
              }`}>
                <div className="font-semibold text-[10px] mb-1 opacity-70">
                  {msg.sender === 'user' ? 'You' : 'RuralCash Advisor'}
                </div>
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {sending && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-500 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" /> RuralCash is thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Suggestions & Input */}
      <div className="p-4 border-t border-slate-100 bg-white space-y-3">
        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p.q)}
              disabled={sending}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 rounded-xl transition flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <span>{p.icon}</span>
              {p.q}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Type your question in Hindi, English, or Telugu..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-xs focus:border-blue-500 transition text-slate-700" 
          />
          <button 
            onClick={() => handleSend(input)}
            disabled={sending || !input.trim()}
            className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center transition shadow-lg shadow-blue-100 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
