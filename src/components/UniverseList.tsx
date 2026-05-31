import type { FundData } from '../types';
import { num, pct, TYPE_LABEL, usd } from '../utils/format';
import { Badge, Card } from './ui';

interface Props {
  funds: FundData[];
  onRemove: (symbol: string) => void;
}

function ReturnBadge({ fund }: { fund: FundData }) {
  if (fund.longTermReturn == null) {
    return <Badge tone="red" title="No long-term return available">no return data</Badge>;
  }
  if (fund.returnSource === 'proxy') {
    return (
      <Badge tone="amber" title={fund.proxyNote}>
        proxy {pct(fund.longTermReturn)}
      </Badge>
    );
  }
  if (fund.returnSource === 'computed') {
    return (
      <Badge
        tone="blue"
        title={`Annualized from ${fund.returnWindow} of price history (Yahoo had no 10-yr figure)`}
      >
        {fund.returnWindow} {pct(fund.longTermReturn)}
      </Badge>
    );
  }
  return (
    <Badge tone="green" title="Yahoo trailing 10-year return">
      10Y {pct(fund.longTermReturn)}
    </Badge>
  );
}

export default function UniverseList({ funds, onRemove }: Props) {
  if (funds.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-slate-400 animate-fadeIn">
        Nothing added yet. Search a ticker above to start building your list.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden animate-fadeIn">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <h3 className="text-sm font-semibold text-navy">
          Your universe{' '}
          <span className="font-normal text-slate-400">
            ({funds.length} {funds.length === 1 ? 'instrument' : 'instruments'})
          </span>
        </h3>
      </div>
      <ul className="divide-y divide-slate-100">
        {funds.map((f) => (
          <li
            key={f.symbol}
            className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-navy">{f.symbol}</span>
                <Badge tone="slate">{TYPE_LABEL[f.type] ?? f.type}</Badge>
                {f.currentPrice != null && (
                  <span className="text-xs text-slate-400">{usd(f.currentPrice)}</span>
                )}
              </div>
              <div className="truncate text-xs text-slate-500">{f.name}</div>
            </div>

            <div className="hidden gap-6 text-right sm:flex">
              <Metric label="Expense" value={f.type === 'EQUITY' ? '0%*' : pct(f.expenseRatio)} />
              <Metric label="Beta" value={f.beta != null ? num(f.beta) : 'n/a'} />
              <div className="w-28 text-right">
                <div className="text-[10px] uppercase tracking-wide text-slate-400">
                  Long-term ret.
                </div>
                <div className="mt-0.5">
                  <ReturnBadge fund={f} />
                </div>
              </div>
            </div>

            <button
              onClick={() => onRemove(f.symbol)}
              aria-label={`Remove ${f.symbol}`}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m-7 0v12a1 1 0 001 1h6a1 1 0 001-1V7" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <p className="border-t border-slate-100 px-5 py-2 text-[11px] text-slate-400">
        * Individual stocks have no fund expense ratio, so it’s treated as 0%.
      </p>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="w-16 text-right">
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-sm font-medium text-navy">{value}</div>
    </div>
  );
}
