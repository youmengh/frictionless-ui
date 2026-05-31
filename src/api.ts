import axios from 'axios';
import type { FundData, SoiAllocation, SoiResult } from './types';

const client = axios.create({ baseURL: '/api' });

/** Thrown by validateSymbol with a user-facing message. */
export class AddSymbolError extends Error {
  constructor(
    message: string,
    public readonly kind: 'not-found' | 'rate-limited' | 'network',
  ) {
    super(message);
  }
}

/** Validate + fetch a single ticker. Used by "Add to universe". */
export async function validateSymbol(symbol: string): Promise<FundData> {
  try {
    const { data } = await client.get<FundData>('/funds/validate', {
      params: { symbol },
    });
    return data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 404) {
        throw new AddSymbolError(
          `"${symbol.toUpperCase()}" isn’t a recognized ticker. Check the symbol and try again.`,
          'not-found',
        );
      }
      if (status === 503) {
        throw new AddSymbolError(
          'Market data is busy right now — wait a moment and try again.',
          'rate-limited',
        );
      }
    }
    throw new AddSymbolError(
      'Could not reach the data service. Is the API running?',
      'network',
    );
  }
}

export interface AllocateOptions {
  maxExpenseRatio?: number;
  minLongTermReturn?: number;
  betaPenaltyCoefficient?: number;
}

/** Run the SOI allocation on the chosen universe. */
export async function runAllocation(
  funds: FundData[],
  allocatedCapital: number,
  options?: AllocateOptions,
): Promise<SoiResult> {
  const payload = {
    funds: funds.map((f) => ({
      symbol: f.symbol,
      expenseRatio: f.expenseRatio,
      longTermReturn: f.longTermReturn,
      beta: f.beta,
    })),
    allocatedCapital,
    options,
  };
  const { data } = await client.post<SoiResult>('/allocate', payload);
  return data;
}

/** Convenience: stitch the original FundData back onto an allocation row. */
export function mergeFundIntoAllocation(
  allocation: SoiAllocation,
  funds: FundData[],
): SoiAllocation & { fund?: FundData } {
  return { ...allocation, fund: funds.find((f) => f.symbol === allocation.symbol) };
}
