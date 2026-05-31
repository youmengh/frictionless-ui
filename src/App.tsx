import { useEffect, useState } from 'react';
import { runAllocation } from './api';
import BudgetGate from './components/BudgetGate';
import ProcessBar from './components/ProcessBar';
import Results from './components/Results';
import StockSearch from './components/StockSearch';
import { Card } from './components/ui';
import UniverseList from './components/UniverseList';
import type { FundData, SoiResult } from './types';

const MIN_INSTRUMENTS = 3;
const BUDGET_KEY = 'soi.lastBudget';

export default function App() {
  const [budget, setBudget] = useState<number | null>(null);
  const [funds, setFunds] = useState<FundData[]>([]);
  const [result, setResult] = useState<SoiResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  // Remember the last budget used (UI pref only).
  useEffect(() => {
    const saved = localStorage.getItem(BUDGET_KEY);
    if (saved) {
      const n = Number(saved);
      if (Number.isFinite(n) && n > 0) setBudget(n);
    }
  }, []);

  function handleSetBudget(amount: number) {
    setBudget(amount);
    localStorage.setItem(BUDGET_KEY, String(amount));
  }

  function addFund(fund: FundData) {
    setFunds((prev) =>
      prev.some((f) => f.symbol === fund.symbol) ? prev : [...prev, fund],
    );
    setResult(null); // universe changed → previous result is stale
  }

  function removeFund(symbol: string) {
    setFunds((prev) => prev.filter((f) => f.symbol !== symbol));
    setResult(null);
  }

  async function handleProcess() {
    if (budget == null || funds.length < MIN_INSTRUMENTS) return;
    setProcessing(true);
    setProcessError(null);
    try {
      const res = await runAllocation(funds, budget);
      setResult(res);
      // Smooth-scroll to results after they render.
      requestAnimationFrame(() =>
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }),
      );
    } catch {
      setProcessError(
        'Could not process the allocation. Check that the API is running and try again.',
      );
    } finally {
      setProcessing(false);
    }
  }

  const budgetSet = budget != null;

  return (
    <div className="min-h-full">
      {/* Header */}
      <header className="border-b border-slate-200 bg-navy">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-accent font-bold text-white">
              S
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-white">
                SOI Investment Allocator
              </h1>
              <p className="text-xs text-slate-400">
                Score of Investibility · weighted by return, fees &amp; risk
              </p>
            </div>
          </div>
          <a
            href="http://localhost:3001/api/docs"
            target="_blank"
            rel="noreferrer"
            className="hidden text-xs font-medium text-slate-300 hover:text-white sm:block"
          >
            API docs ↗
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-5 py-8">
        <BudgetGate
          budget={budget}
          onSet={handleSetBudget}
          onEdit={() => setBudget(null)}
        />

        {budgetSet && (
          <>
            <StockSearch
              existingSymbols={funds.map((f) => f.symbol)}
              onAdd={addFund}
            />

            <UniverseList funds={funds} onRemove={removeFund} />

            <ProcessBar
              count={funds.length}
              minimum={MIN_INSTRUMENTS}
              loading={processing}
              onProcess={handleProcess}
            />

            {processError && (
              <Card className="border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {processError}
              </Card>
            )}

            {result && (
              <section id="results" className="scroll-mt-4 pt-2">
                <h2 className="mb-3 text-lg font-semibold text-navy">Results</h2>
                <Results result={result} funds={funds} />
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 py-6">
      <div className="mx-auto max-w-5xl px-5 text-center text-xs text-slate-400">
        SOI allocations are for planning purposes only and do not constitute
        financial advice. Data via Yahoo Finance (unofficial).
      </div>
    </footer>
  );
}
