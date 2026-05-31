import { useState } from 'react';
import { AddSymbolError, validateSymbol } from '../api';
import type { FundData } from '../types';
import { Card, Spinner } from './ui';

interface Props {
  existingSymbols: string[];
  onAdd: (fund: FundData) => void;
}

/**
 * Step 2a. Search a ticker and add it to the universe. Only symbols Yahoo can
 * resolve get added; anything invalid surfaces an inline error.
 */
export default function StockSearch({ existingSymbols, onAdd }: Props) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const symbol = query.trim().toUpperCase();
    setError(null);
    setNotice(null);
    if (!symbol) return;

    if (existingSymbols.includes(symbol)) {
      setError(`${symbol} is already in your list.`);
      return;
    }

    setLoading(true);
    try {
      const fund = await validateSymbol(symbol);
      onAdd(fund);
      setQuery('');
      if (fund.longTermReturn == null) {
        setNotice(
          `${symbol} added, but it has no usable long-term return — it will be skipped when you process.`,
        );
      }
    } catch (err) {
      setError(
        err instanceof AddSymbolError ? err.message : 'Something went wrong.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 animate-fadeIn">
      <h2 className="text-lg font-semibold text-navy">Build your universe</h2>
      <p className="mt-1 text-sm text-slate-500">
        Search any stock, ETF, or fund by ticker and add it. We’ll pull live
        data and score it. You need at least <strong>3</strong> to process.
      </p>

      <form className="mt-4 flex gap-2" onSubmit={handleAdd}>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (error) setError(null);
          }}
          placeholder="e.g. FSELX, VTI, AAPL"
          autoCapitalize="characters"
          spellCheck={false}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-medium uppercase tracking-wide text-navy outline-none transition placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/30"
        />
        <button
          type="submit"
          disabled={loading || query.trim() === ''}
          className="inline-flex min-w-[96px] items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 font-semibold text-white transition enabled:hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          {loading ? <Spinner className="h-4 w-4" /> : 'Add'}
        </button>
      </form>

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 ring-1 ring-inset ring-amber-200">
          {notice}
        </p>
      )}
    </Card>
  );
}
