/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { BusinessProfile, FinancialRecord, PredictionResult, ChatMessage, NotificationItem, ForecastPoint } from './src/types.js';

// Setup environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to avoid startup crash if API key is missing
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!ai && process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.error('Failed to initialize Google GenAI SDK:', e);
    }
  }
  return ai;
}

// Simple file-backed DB or in-memory DB with persistence
const DB_FILE = path.join(process.cwd(), 'db.json');

interface UserSession {
  userId: string;
  email: string;
  profile: BusinessProfile | null;
  records: FinancialRecord[];
  chatbotHistory: ChatMessage[];
  notifications: NotificationItem[];
}

interface DatabaseSchema {
  users: Record<string, {
    email: string;
    passwordHash: string; // Plaintext for simple prototype auth
    session: UserSession;
  }>;
}

// Initial Seed Data
const MOCK_PROFILE: BusinessProfile = {
  businessName: 'Kiran Kirana Store',
  ownerName: 'Kiran Kumar',
  mobileNumber: '9876543210',
  village: 'Ramapuram',
  district: 'Anantapur',
  state: 'Andhra Pradesh',
  businessType: 'Retail Grocery Store',
  yearsInBusiness: 4,
  numberOfEmployees: 2
};

const MOCK_RECORDS: FinancialRecord[] = [
  {
    id: 'rec_1',
    month: '2026-01',
    income: { upi: 45000, cash: 32000, sales: 77000, subsidy: 0 },
    expenses: { salary: 12000, electricity: 1800, rent: 5000, transport: 3000, inventory: 40000, emi: 4500, other: 1500 },
    outstandingLoan: 85000,
    seasonalTrend: 'normal',
    weatherIndicator: 'good',
    commodityPrice: 'stable',
    createdAt: new Date('2026-01-31').toISOString()
  },
  {
    id: 'rec_2',
    month: '2026-02',
    income: { upi: 48000, cash: 35000, sales: 83000, subsidy: 0 },
    expenses: { salary: 12000, electricity: 1900, rent: 5000, transport: 3200, inventory: 42000, emi: 4500, other: 1200 },
    outstandingLoan: 80500,
    seasonalTrend: 'normal',
    weatherIndicator: 'good',
    commodityPrice: 'stable',
    createdAt: new Date('2026-02-28').toISOString()
  },
  {
    id: 'rec_3',
    month: '2026-03',
    income: { upi: 52000, cash: 31000, sales: 83000, subsidy: 5000 },
    expenses: { salary: 12000, electricity: 2100, rent: 5000, transport: 3500, inventory: 45000, emi: 4500, other: 1800 },
    outstandingLoan: 76000,
    seasonalTrend: 'high',
    weatherIndicator: 'good',
    commodityPrice: 'rising',
    createdAt: new Date('2026-03-31').toISOString()
  },
  {
    id: 'rec_4',
    month: '2026-04',
    income: { upi: 50000, cash: 28000, sales: 78000, subsidy: 0 },
    expenses: { salary: 12000, electricity: 2500, rent: 5000, transport: 3100, inventory: 44000, emi: 4500, other: 2000 },
    outstandingLoan: 71500,
    seasonalTrend: 'normal',
    weatherIndicator: 'average',
    commodityPrice: 'rising',
    createdAt: new Date('2026-04-30').toISOString()
  },
  {
    id: 'rec_5',
    month: '2026-05',
    income: { upi: 38000, cash: 24000, sales: 62000, subsidy: 0 },
    expenses: { salary: 12000, electricity: 2800, rent: 5000, transport: 4000, inventory: 38000, emi: 4500, other: 2500 },
    outstandingLoan: 67000,
    seasonalTrend: 'low',
    weatherIndicator: 'bad', // Monsoon / Extreme Heat
    commodityPrice: 'stable',
    createdAt: new Date('2026-05-31').toISOString()
  },
  {
    id: 'rec_6',
    month: '2026-06',
    income: { upi: 42000, cash: 27000, sales: 69000, subsidy: 0 },
    expenses: { salary: 12000, electricity: 2400, rent: 5000, transport: 3300, inventory: 39000, emi: 4500, other: 1500 },
    outstandingLoan: 62500,
    seasonalTrend: 'normal',
    weatherIndicator: 'average',
    commodityPrice: 'stable',
    createdAt: new Date('2026-06-30').toISOString()
  }
];

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not_1',
    type: 'success',
    title: 'Profile Completed',
    message: 'Welcome to RuralCash AI! Your kirana business profile is registered successfully.',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    read: false
  },
  {
    id: 'not_2',
    type: 'info',
    title: 'Subsidy Detected',
    message: 'A Government Agricultural Retailer subsidy of ₹5,000 was successfully parsed in March 2026.',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    read: false
  },
  {
    id: 'not_3',
    type: 'warning',
    title: 'Summer Slump Risk',
    message: 'Seasonal trends show standard low sales around May. Monitor cash reserves.',
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
    read: true
  }
];

const MOCK_CHAT_HISTORY: ChatMessage[] = [
  {
    id: 'c1',
    sender: 'bot',
    text: 'Namaste! I am your RuralCash AI Assistant. I can help you forecast cash flow, analyze risks, understand crop/seasonal impacts, or guide you on saving costs. How can I help you today?',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

let database: DatabaseSchema = { users: {} };

// Try loading database from disk, otherwise initialize with demo users
try {
  if (fs.existsSync(DB_FILE)) {
    database = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } else {
    // Seed Demo Account
    database.users['demo@ruralcash.ai'] = {
      email: 'demo@ruralcash.ai',
      passwordHash: 'password123',
      session: {
        userId: 'demo_user_1',
        email: 'demo@ruralcash.ai',
        profile: MOCK_PROFILE,
        records: MOCK_RECORDS,
        chatbotHistory: MOCK_CHAT_HISTORY,
        notifications: DEFAULT_NOTIFICATIONS
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2));
  }
} catch (err) {
  console.error('Error handling database file:', err);
}

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2));
  } catch (err) {
    console.error('Failed to save DB file:', err);
  }
}

// Helper to calculate analytical risk & forecasts deterministically
function calculateForecastAndRisk(records: FinancialRecord[], profile: BusinessProfile | null): PredictionResult {
  const forecast: ForecastPoint[] = [];
  
  // Predict next 6 months starting from latest month
  let startYear = 2026;
  let startMonth = 7;
  
  if (records.length > 0) {
    const latest = [...records].sort((a, b) => b.month.localeCompare(a.month))[0];
    const parts = latest.month.split('-');
    startYear = parseInt(parts[0]);
    startMonth = parseInt(parts[1]) + 1;
    if (startMonth > 12) {
      startMonth = 1;
      startYear += 1;
    }
  }

  // Basic stats from existing records
  let avgIncome = 70000;
  let avgExpenses = 60000;
  let outstandingLoan = 50000;
  let recentEMI = 4500;

  if (records.length > 0) {
    const totalInc = records.reduce((sum, r) => sum + (r.income.upi + r.income.cash + r.income.sales + r.income.subsidy), 0);
    const totalExp = records.reduce((sum, r) => sum + (r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other), 0);
    avgIncome = totalInc / records.length;
    avgExpenses = totalExp / records.length;
    
    const latest = [...records].sort((a, b) => b.month.localeCompare(a.month))[0];
    outstandingLoan = latest.outstandingLoan;
    recentEMI = latest.expenses.emi;
  }

  // Generate 6 months of forecast points
  for (let i = 0; i < 6; i++) {
    const currentM = startMonth + i;
    const adjustedYear = startYear + Math.floor((currentM - 1) / 12);
    const mNum = ((currentM - 1) % 12) + 1;
    const mStr = mNum < 10 ? `0${mNum}` : `${mNum}`;
    const monthLabel = `${adjustedYear}-${mStr}`;

    // Apply seasonal multipliers (Monsoon July-Aug is low for rural stores, Oct-Nov Diwali/Kharif harvest is high)
    let seasonalMult = 1.0;
    if (mNum === 7 || mNum === 8) seasonalMult = 0.85; // Heavy rains, low footfall
    if (mNum === 10 || mNum === 11) seasonalMult = 1.25; // Festival/harvest buying spikes

    const predictedIncome = Math.round(avgIncome * seasonalMult * (1 + (i * 0.01))); // minor growth
    const predictedExpenses = Math.round(avgExpenses * (1 + (i * 0.005))); // stable expenses
    const predictedCashFlow = predictedIncome - predictedExpenses;

    forecast.push({
      month: monthLabel,
      predictedIncome,
      predictedExpenses,
      predictedCashFlow
    });
  }

  // Calculate Risk Score
  let riskScore = 35; // Default medium
  const reasons: string[] = [];

  if (records.length > 0) {
    const latest = [...records].sort((a, b) => b.month.localeCompare(a.month))[0];
    const totalLatestIncome = latest.income.upi + latest.income.cash + latest.income.sales + latest.income.subsidy;
    const totalLatestExpenses = latest.expenses.salary + latest.expenses.electricity + latest.expenses.rent + latest.expenses.transport + latest.expenses.inventory + latest.expenses.emi + latest.expenses.other;
    const netCash = totalLatestIncome - totalLatestExpenses;

    if (netCash < 5000) {
      riskScore += 25;
      reasons.push('Low current monthly net cash reserve (under ₹5,000)');
    }
    if (latest.outstandingLoan > 100000) {
      riskScore += 15;
      reasons.push('High outstanding loan relative to rural merchant averages (> ₹1,00,000)');
    }
    if (latest.expenses.emi > totalLatestIncome * 0.15) {
      riskScore += 15;
      reasons.push('High EMI burden exceeding 15% of gross monthly income');
    }
    if (latest.weatherIndicator === 'bad') {
      riskScore += 10;
      reasons.push('Unfavorable climate/weather affecting general rural footfall');
    }
    if (latest.commodityPrice === 'rising') {
      riskScore += 5;
      reasons.push('Rising commodity wholesale prices squeezing retail margins');
    }
  }

  riskScore = Math.min(Math.max(riskScore, 10), 95); // bounds

  let category: 'low' | 'medium' | 'high' = 'medium';
  if (riskScore <= 30) category = 'low';
  else if (riskScore >= 71) category = 'high';

  // Recommendations mapping
  const recommendations: {
    id: string;
    title: string;
    description: string;
    type: 'warning' | 'opportunity' | 'success' | 'info';
  }[] = [
    {
      id: 'rec_a1',
      title: 'Accelerate Digital Payments',
      description: 'Convert more cash sales to UPI (using QR codes) to lower transit risks and build digital history for easier credit.',
      type: 'opportunity'
    },
    {
      id: 'rec_a2',
      title: 'Inventory Bulk Purchase Optimization',
      description: 'Wholesale prices are expected to stabilize next month. Postpone bulk buying by 2 weeks to maximize margins.',
      type: 'info'
    },
    {
      id: 'rec_a3',
      title: 'Apply for Rural Interest Subvention',
      description: 'Explore the government retail subvention scheme. Based on your business profile, you could save up to 3% annually on EMIs.',
      type: 'success'
    }
  ];

  if (riskScore > 60) {
    recommendations.unshift({
      id: 'rec_risk',
      title: 'Action Required: Reduce Non-Essential Inventory',
      description: 'Cash reserves are low and loan EMIs are outstanding. Cut down discretionary inventory stock by 15% immediately.',
      type: 'warning' as const
    });
  }

  return {
    forecast,
    confidenceScore: 88,
    risk: {
      riskScore,
      category,
      reasons: reasons.length > 0 ? reasons : ['Stable monthly cash flows and manageable EMI ratios.']
    },
    recommendations
  };
}

// User helper middleware to mock auth (since user is stored inside request headers or query)
function getUserSession(req: express.Request): UserSession | null {
  const email = req.headers['authorization'] || 'demo@ruralcash.ai';
  const user = database.users[email];
  return user ? user.session : null;
}

// API Routes

// Register
app.post('/api/register', (req, res) => {
  const { email, password, businessName, ownerName, mobileNumber } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  if (database.users[email]) {
    res.status(400).json({ error: 'User with this email already exists.' });
    return;
  }

  const userId = `usr_${Math.random().toString(36).substr(2, 9)}`;
  const newUser: UserSession = {
    userId,
    email,
    profile: {
      businessName: businessName || 'My Micro Enterprise',
      ownerName: ownerName || 'Owner Name',
      mobileNumber: mobileNumber || '',
      village: '',
      district: '',
      state: '',
      businessType: '',
      yearsInBusiness: 1,
      numberOfEmployees: 1
    },
    records: [],
    chatbotHistory: [
      {
        id: 'c_init',
        sender: 'bot',
        text: `Namaste! Welcome to RuralCash AI. Let's build your enterprise dashboard! Enter your monthly income and expenses so I can forecast your cash flow.`,
        timestamp: new Date().toISOString()
      }
    ],
    notifications: [
      {
        id: 'not_reg',
        type: 'success',
        title: 'Account Created',
        message: 'Your account is successfully configured. Welcome to RuralCash AI.',
        timestamp: new Date().toISOString(),
        read: false
      }
    ]
  };

  database.users[email] = {
    email,
    passwordHash: password,
    session: newUser
  };
  saveDb();

  res.json({ success: true, email, userId });
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = database.users[email];
  if (!user || user.passwordHash !== password) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  res.json({ success: true, email, userId: user.session.userId });
});

// Get profile & financial stats for current logged-in user
app.get('/api/dashboard', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized user.' });
    return;
  }

  // Calculate aggregate metrics
  const records = session.records;
  let currentBalance = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  let netProfit = 0;
  let outstandingLoan = 0;

  if (records.length > 0) {
    // Sort chronological
    const sorted = [...records].sort((a, b) => a.month.localeCompare(b.month));
    const latest = sorted[sorted.length - 1];

    // Current active metrics are from latest logged month
    const inc = latest.income;
    monthlyIncome = inc.upi + inc.cash + inc.sales + inc.subsidy;

    const exp = latest.expenses;
    monthlyExpenses = exp.salary + exp.electricity + exp.rent + exp.transport + exp.inventory + exp.emi + exp.other;
    
    netProfit = monthlyIncome - monthlyExpenses;
    outstandingLoan = latest.outstandingLoan;

    // Cumulative balance calculated over historic net cash flows (with an initial safety buffer of ₹20,000)
    const netHistory = sorted.reduce((sum, r) => {
      const rInc = r.income.upi + r.income.cash + r.income.sales + r.income.subsidy;
      const rExp = r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other;
      return sum + (rInc - rExp);
    }, 20000);

    currentBalance = netHistory;
  } else {
    currentBalance = 15000;
  }

  const prediction = calculateForecastAndRisk(records, session.profile);

  res.json({
    profile: session.profile,
    records: records,
    summary: {
      currentBalance,
      monthlyIncome,
      monthlyExpenses,
      netProfit,
      outstandingLoan
    },
    prediction,
    notifications: session.notifications
  });
});

// Save business profile
app.post('/api/business', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const { businessName, ownerName, mobileNumber, village, district, state, businessType, yearsInBusiness, numberOfEmployees } = req.body;
  
  session.profile = {
    businessName: businessName || session.profile?.businessName || '',
    ownerName: ownerName || session.profile?.ownerName || '',
    mobileNumber: mobileNumber || session.profile?.mobileNumber || '',
    village: village || '',
    district: district || '',
    state: state || '',
    businessType: businessType || '',
    yearsInBusiness: Number(yearsInBusiness) || 1,
    numberOfEmployees: Number(numberOfEmployees) || 0
  };

  saveDb();
  res.json({ success: true, profile: session.profile });
});

// Save financial data (add or overwrite month)
app.post('/api/financial-data', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const { month, income, expenses, outstandingLoan, seasonalTrend, weatherIndicator, commodityPrice } = req.body;
  if (!month) {
    res.status(400).json({ error: 'Month is required.' });
    return;
  }

  const newRecord: FinancialRecord = {
    id: `rec_${Math.random().toString(36).substr(2, 9)}`,
    month,
    income: {
      upi: Number(income?.upi) || 0,
      cash: Number(income?.cash) || 0,
      sales: Number(income?.sales) || 0,
      subsidy: Number(income?.subsidy) || 0
    },
    expenses: {
      salary: Number(expenses?.salary) || 0,
      electricity: Number(expenses?.electricity) || 0,
      rent: Number(expenses?.rent) || 0,
      transport: Number(expenses?.transport) || 0,
      inventory: Number(expenses?.inventory) || 0,
      emi: Number(expenses?.emi) || 0,
      other: Number(expenses?.other) || 0
    },
    outstandingLoan: Number(outstandingLoan) || 0,
    seasonalTrend: seasonalTrend || 'normal',
    weatherIndicator: weatherIndicator || 'average',
    commodityPrice: commodityPrice || 'stable',
    createdAt: new Date().toISOString()
  };

  // Check if month already exists, replace it
  const idx = session.records.findIndex(r => r.month === month);
  if (idx !== -1) {
    session.records[idx] = newRecord;
  } else {
    session.records.push(newRecord);
  }

  // Sort chronological
  session.records.sort((a, b) => a.month.localeCompare(b.month));

  // Push notifications based on inputs
  const totalInc = newRecord.income.upi + newRecord.income.cash + newRecord.income.sales + newRecord.income.subsidy;
  const totalExp = newRecord.expenses.salary + newRecord.expenses.electricity + newRecord.expenses.rent + newRecord.expenses.transport + newRecord.expenses.inventory + newRecord.expenses.emi + newRecord.expenses.other;
  const net = totalInc - totalExp;

  if (net < 0) {
    session.notifications.unshift({
      id: `not_${Math.random().toString(36).substr(2, 5)}`,
      type: 'danger',
      title: 'Cash Outflow Spike',
      message: `Your business incurred a negative net cash flow of ₹${Math.abs(net)} for ${month}.`,
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  saveDb();
  res.json({ success: true, records: session.records });
});

// Prediction API (calculates and saves forecasting with optional AI boost)
app.post('/api/predict', async (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const prediction = calculateForecastAndRisk(session.records, session.profile);
  res.json(prediction);
});

// Risk API
app.post('/api/risk', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const prediction = calculateForecastAndRisk(session.records, session.profile);
  res.json(prediction.risk);
});

// AI Chatbot endpoint powered by Gemini API
app.post('/api/chatbot', async (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const { message } = req.body;
  if (!message) {
    res.status(400).json({ error: 'Message content is required.' });
    return;
  }

  // Add user message to history
  const userMsg: ChatMessage = {
    id: `msg_${Math.random().toString(36).substr(2, 9)}`,
    sender: 'user',
    text: message,
    timestamp: new Date().toISOString()
  };
  session.chatbotHistory.push(userMsg);

  // Core system instructions + user details
  const businessDesc = session.profile
    ? `${session.profile.businessName} (a ${session.profile.businessType} in ${session.profile.village}, ${session.profile.district}, ${session.profile.state}) with ${session.profile.numberOfEmployees} employees.`
    : 'a small rural micro enterprise.';

  const latestRecordInfo = session.records.length > 0
    ? `Latest recorded transaction month is ${session.records[session.records.length - 1].month}. Outstanding loan is ₹${session.records[session.records.length - 1].outstandingLoan}.`
    : 'No financial records entered yet.';

  const systemPrompt = `
You are the primary RuralCash AI assistant, built for rural micro-entrepreneurs in India to optimize their cash flows, understand financial risks, save inventory costs, find government subsidies, and receive digital banking/UPI tips.

Guidelines:
1. Speak in a helpful, friendly, and practical rural banking advisor voice.
2. Keep responses brief, direct, and action-oriented. Suggest clear step-by-step advice.
3. Understand Indian micro-merchant contexts (e.g., Kirana store, UPI payments, weather impacts on crops/harvesting seasons, local village markets/mandis, Mudra loans).
4. Do not use complex financial jargon without explaining it simply.
5. If requested, provide your reply with simple support for English, Hindi, and Telugu (you can add translations or keep it easy to read).

Context about the business:
- Business: ${businessDesc}
- Financials: ${latestRecordInfo}
- Customer message: "${message}"
  `;

  let botReply = '';

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const response = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: systemPrompt,
      });
      botReply = response.text || 'I apologize, I could not generate a response. Please try again.';
    } catch (err) {
      console.error('Gemini generateContent error, falling back to local response:', err);
      botReply = getLocalBotReply(message, session);
    }
  } else {
    // Elegant fallback algorithm for offline sandbox mode
    botReply = getLocalBotReply(message, session);
  }

  const botMsg: ChatMessage = {
    id: `msg_${Math.random().toString(36).substr(2, 9)}`,
    sender: 'bot',
    text: botReply,
    timestamp: new Date().toISOString()
  };
  session.chatbotHistory.push(botMsg);

  saveDb();
  res.json({ success: true, response: botReply, history: session.chatbotHistory });
});

// Reset Chat History
app.post('/api/chatbot/reset', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  session.chatbotHistory = [
    {
      id: 'c_init',
      sender: 'bot',
      text: `Namaste! I have reset our conversation history. How can I help you improve your cash flow or navigate risks today?`,
      timestamp: new Date().toISOString()
    }
  ];
  saveDb();
  res.json({ success: true, history: session.chatbotHistory });
});

// Deterministic chatbot advisor fallback when Gemini is loading/key missing
function getLocalBotReply(msg: string, session: UserSession): string {
  const lower = msg.toLowerCase();
  const name = session.profile?.ownerName || 'friend';
  const bizName = session.profile?.businessName || 'your store';

  if (lower.includes('cash flow') || lower.includes('predict') || lower.includes('improve')) {
    return `Namaste ${name}. To improve cash flow for ${bizName}:
1. **Promote UPI Payments**: Digital payments reduce transaction losses and cash transport risks. Provide a visible QR code.
2. **Synchronize Inventory**: Limit restocking during wet/monsoon seasons when customer footfall falls.
3. **Avail Trade Credit**: Coordinate with regional distributors to split invoices instead of paying full cash upfront.`;
  }

  if (lower.includes('risk') || lower.includes('score')) {
    const risk = calculateForecastAndRisk(session.records, session.profile).risk;
    return `Hello ${name}. Your business risk category is currently **${risk.category.toUpperCase()}** (Score: ${risk.riskScore}/100).
Main factors affecting your score:
${risk.reasons.map((r, i) => `${i + 1}. ${r}`).join('\n')}

I advise maintaining a cash buffer of at least ₹15,000 and keeping inventory stock lean.`;
  }

  if (lower.includes('expense') || lower.includes('reduce') || lower.includes('save')) {
    return `Saving money keeps your micro-enterprise safe. Try these steps for ${bizName}:
- **Energy Optimization**: Turn off freezer chest lids or store coolers during closing hours if products permit.
- **Bulk Aggregation**: Partner with neighboring village merchants to transport goods together, dividing diesel and vehicle charges.
- **Micro-Mudra Support**: Convert high-interest local informal loans to low-interest Mudra credit schemes.`;
  }

  if (lower.includes('subsidy') || lower.includes('scheme') || lower.includes('government')) {
    return `There are helpful government schemes available for rural stores in ${session.profile?.state || 'India'}:
1. **PM Mudra Yojana**: Get collateral-free working capital loans of up to ₹50,000 (Shishu category) for rural retail traders.
2. **Agricultural Subvention Schemes**: Lowers interest on warehouses or storage if you deal in agricultural commodities.
3. **PM SVANidhi**: Excellent if you have street vending operations, offering micro-credits with interest subsidies.`;
  }

  return `Thank you for your question, ${name}! I recommend converting your cash payments to UPI QR codes, applying for low-interest PM Mudra loans if you need credit, and storing extra cash reserves to lower your risk score. Feel free to ask me for specific ideas on saving expenses, weather forecasting impacts, or how to read your current dashboard.`;
}

// Serve reports details
app.get('/api/reports', (req, res) => {
  const session = getUserSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const prediction = calculateForecastAndRisk(session.records, session.profile);
  res.json({
    generatedAt: new Date().toISOString(),
    profile: session.profile,
    recordsSummary: session.records.map(r => ({
      month: r.month,
      income: r.income.upi + r.income.cash + r.income.sales + r.income.subsidy,
      expenses: r.expenses.salary + r.expenses.electricity + r.expenses.rent + r.expenses.transport + r.expenses.inventory + r.expenses.emi + r.expenses.other,
      loan: r.outstandingLoan
    })),
    prediction
  });
});

// Vite Middleware integration
const startServer = async () => {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RuralCash AI Server running on http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
