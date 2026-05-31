import { useState } from 'react';
import { usd } from '../utils/format';
import { Card } from './ui';

interface Props {
  budget: number | null;
  onSet: (amount: number) => void;
  onEdit: () => void;
}

/**
 * Step 1. The whole app is gated behind a valid investing budget: until one is
 * entered, the user can't search or add anything.
 */
export default function BudgetGate({ budget, onSet, onEdit }: Props) {
  const [raw, setRaw] = useState(budget != null ? String(budget) : '');
  const parsed = Number(raw);
  const valid = raw.trim() !== '' && Number.isFinite(parsed) && parsed > 0;

  // Locked-in summary once a budget is set.
  if (budget != null) {
    return (
      <Card className="p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Investing budget
          </div>
          <div className="text-2xl font-bold text-navy">{usd(budget)}</div>
        </div>
        <button
          onClick={onEdit}
          className="text-sm font-medium text-indigo-accent hover:underline"
        >
          Edit
        </button>
      </Card>
    );
  }

  return (
    <Card className="p-6 animate-fadeIn">
      <h2 className="text-lg font-semibold text-navy">
        How much are you investing?
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Enter the total dollar amount you want to allocate. You’ll choose which
        stocks and funds to spread it across next.
      </p>

      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSet(parsed);
        }}
      >
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
            $
          </span>
          <input
            autoFocus
            type="number"
            inputMode="decimal"
            min={0}
            step={100}
            placeholder="7,000"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-9 pr-4 text-lg font-semibold text-navy outline-none transition focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/30"
          />
        </div>
        <button
          type="submit"
          disabled={!valid}
          className="rounded-xl bg-indigo-accent px-6 py-3 font-semibold text-white shadow-sm transition enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          Continue
        </button>
      </form>
      {!valid && raw.trim() !== '' && (
        <p className="mt-2 text-sm text-rose-600">
          Enter an amount greater than $0.
        </p>
      )}
    </Card>
  );
}
