import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { FundData, SoiResult } from '../types';
import { num, pct, usd } from '../utils/format';
import { Badge, Card } from './ui';

const DONUT_COLORS = [
  '#4f46e5', '#6366f1', '#0ea5e9', '#06b6d4', '#10b981',
  '#22c55e', '#84cc16', '#eab308', '#f59e0b', '#f97316',
  '#ec4899', '#8b5cf6',
];

interface Props {
  result: SoiResult;
  funds: FundData[];
}

export default function Results({ result, funds }: Props) {
  const bySymbol = (s: string) => funds.find((f) => f.symbol === s);
  const { allocations, rejected, totalSOI, allocatedCapital } = result;

  const donutData = allocations.map((a) => ({
    name: a.symbol,
    value: a.dollars,
    percent: a.percent,
  }));

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Capital deployed" value={usd(allocatedCapital)} />
        <Stat label="Eligible instruments" value={String(allocations.length)} />
        <Stat label="Rejected" value={String(rejected.length)} />
        <Stat label="Total SOI" value={num(totalSOI)} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Allocation table */}
        <Card className="overflow-hidden lg:col-span-3">
          <div className="border-b border-slate-100 px-5 py-3 text-sm font-semibold text-navy">
            Recommended allocation
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-2 font-medium">Instrument</th>
                  <th className="px-3 py-2 text-right font-medium">ER</th>
                  <th className="px-3 py-2 text-right font-medium">Return</th>
                  <th className="px-3 py-2 text-right font-medium">β</th>
                  <th className="px-3 py-2 text-right font-medium">SOI</th>
                  <th className="px-3 py-2 text-right font-medium">Weight</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allocations.map((a) => {
                  const f = bySymbol(a.symbol);
                  return (
                    <tr key={a.symbol} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-navy">{a.symbol}</span>
                          {f?.proxyUsed && <Badge tone="amber">proxy</Badge>}
                          {f?.computedReturn && <Badge tone="blue">{f.returnWindow}</Badge>}
                          {a.betaAssumed && (
                            <Badge tone="slate" title="No beta from Yahoo — assumed 1.0">
                              β≈1
                            </Badge>
                          )}
                        </div>
                        <div className="max-w-[220px] truncate text-xs text-slate-400">
                          {f?.name ?? ''}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">
                        {pct(a.expenseRatio)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">
                        {pct(a.longTermReturn)}
                      </td>
                      <td
                        className="px-3 py-2.5 text-right tabular-nums text-slate-600"
                        title={a.betaPenalty > 0 ? `risk penalty −${a.betaPenalty}` : 'no penalty'}
                      >
                        {num(a.betaUsed)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium tabular-nums text-navy">
                        {num(a.soi)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">
                        {pct(a.percent)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-navy">
                        {usd(a.dollars)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Donut */}
        <Card className="p-5 lg:col-span-2">
          <div className="text-sm font-semibold text-navy">Allocation by dollars</div>
          <div className="mt-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                  stroke="none"
                >
                  {donutData.map((_, i) => (
                    <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, _n, item: any) => [
                    `${usd(value)} (${pct(item?.payload?.percent)})`,
                    item?.payload?.name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            {donutData.map((d, i) => (
              <li key={d.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
                />
                <span className="font-medium text-navy">{d.name}</span>
                <span className="ml-auto tabular-nums text-slate-400">{pct(d.percent)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {rejected.length > 0 && <RejectedPanel rejected={rejected} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-xl font-bold text-navy tabular-nums">{value}</div>
    </Card>
  );
}

function RejectedPanel({ rejected }: { rejected: SoiResult['rejected'] }) {
  const [open, setOpen] = useState(true);
  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="text-sm font-semibold text-navy">
          Excluded from allocation{' '}
          <span className="font-normal text-slate-400">({rejected.length})</span>
        </span>
        <span className="text-slate-400">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {rejected.map((r) => (
            <li key={r.symbol} className="flex items-center gap-3 px-5 py-2.5 text-sm">
              <Badge tone="red">{r.symbol}</Badge>
              <span className="text-slate-500">{r.reason}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
