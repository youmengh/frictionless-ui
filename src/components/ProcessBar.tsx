import { Spinner } from './ui';

interface Props {
  count: number;
  minimum: number;
  loading: boolean;
  onProcess: () => void;
}

/**
 * Step 3. The Process button stays disabled (and explains why) until at least
 * `minimum` instruments are in the universe.
 */
export default function ProcessBar({ count, minimum, loading, onProcess }: Props) {
  const ready = count >= minimum;
  const remaining = minimum - count;

  return (
    <div className="sticky bottom-4 z-10">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg backdrop-blur sm:flex-row sm:justify-between">
        <div className="text-sm">
          {ready ? (
            <span className="font-medium text-emerald-700">
              Ready to go — {count} instruments in your universe.
            </span>
          ) : (
            <span className="text-slate-500">
              Add <strong className="text-navy">{remaining}</strong> more{' '}
              {remaining === 1 ? 'instrument' : 'instruments'} to process{' '}
              <span className="text-slate-400">
                ({count} of {minimum})
              </span>
              .
            </span>
          )}
        </div>

        <button
          onClick={onProcess}
          disabled={!ready || loading}
          title={
            ready
              ? 'Fetch data and compute your SOI allocation'
              : `You need at least ${minimum} instruments to process`
          }
          className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-xl bg-indigo-accent px-6 py-3 font-semibold text-white shadow-sm transition enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          {loading ? (
            <>
              <Spinner className="h-4 w-4" /> Processing…
            </>
          ) : (
            'Process'
          )}
        </button>
      </div>
    </div>
  );
}
