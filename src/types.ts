/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BusinessProfile {
  businessName: string;
  ownerName: string;
  mobileNumber: string;
  village: string;
  district: string;
  state: string;
  businessType: string;
  yearsInBusiness: number;
  numberOfEmployees: number;
}

export interface IncomeData {
  upi: number;
  cash: number;
  sales: number;
  subsidy: number;
}

export interface ExpenseData {
  salary: number;
  electricity: number;
  rent: number;
  transport: number;
  inventory: number;
  emi: number;
  other: number;
}

export interface FinancialRecord {
  id: string;
  month: string; // YYYY-MM
  income: IncomeData;
  expenses: ExpenseData;
  outstandingLoan: number;
  seasonalTrend: 'low' | 'normal' | 'high';
  weatherIndicator: 'good' | 'average' | 'bad';
  commodityPrice: 'stable' | 'rising' | 'falling';
  createdAt: string;
}

export interface ForecastPoint {
  month: string;
  predictedIncome: number;
  predictedExpenses: number;
  predictedCashFlow: number;
}

export interface RiskAnalysis {
  riskScore: number; // 0 - 100
  category: 'low' | 'medium' | 'high';
  reasons: string[];
}

export interface PredictionResult {
  forecast: ForecastPoint[];
  confidenceScore: number;
  risk: RiskAnalysis;
  recommendations: {
    id: string;
    title: string;
    description: string;
    type: 'warning' | 'opportunity' | 'success' | 'info';
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  type: 'danger' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface DashboardData {
  profile: BusinessProfile | null;
  records: FinancialRecord[];
  summary: {
    currentBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    netProfit: number;
    outstandingLoan: number;
  };
  prediction: PredictionResult | null;
  notifications: NotificationItem[];
}
