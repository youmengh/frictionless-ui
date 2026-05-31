// Mirrors the backend response shapes. All percentages are PERCENT, not decimals.

export type InstrumentType = 'ETF' | 'MUTUALFUND' | 'EQUITY' | 'INDEX' | 'OTHER';
export type ReturnSource = 'trailing' | 'computed' | 'proxy';

export interface FundData {
  symbol: string;
  name: string;
  type: InstrumentType;
  expenseRatio: number | null;
  longTermReturn: number | null;
  returnWindow: string | null;
  returnSource: ReturnSource | null;
  beta: number | null;
  oneYearReturn: number | null;
  threeYearReturn: number | null;
  fiveYearReturn: number | null;
  tenYearReturn: number | null;
  currentPrice: number | null;
  todayChangePercent: number | null;
  category: string | null;
  proxyUsed: boolean;
  proxyNote?: string;
  computedReturn: boolean;
  dataSource: string;
  fetchedAt: string;
}

export interface SoiAllocation {
  symbol: string;
  expenseRatio: number | null;
  longTermReturn: number | null;
  beta?: number | null;
  betaUsed: number;
  betaAssumed: boolean;
  betaPenalty: number;
  soi: number;
  percent: number;
  dollars: number;
}

export interface SoiRejection {
  symbol: string;
  reason: string;
}

export interface SoiResult {
  allocations: SoiAllocation[];
  rejected: SoiRejection[];
  totalSOI: number;
  allocatedCapital: number;
}
