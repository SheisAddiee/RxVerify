'use client';

import Link from 'next/link';
import { useMemo, useSyncExternalStore } from 'react';

import { buttonClass, Card } from '@/components/ui';
import {
  clearHistory,
  HISTORY_EVENT,
  HISTORY_KEY,
  parseHistory,
  readHistoryRaw,
} from '@/lib/storage';

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === HISTORY_KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(HISTORY_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(HISTORY_EVENT, onChange);
  };
}

/** `undefined` while pre-rendering, before the browser's storage can be read. */
const getServerSnapshot = () => undefined;

const dateFormat = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function HistoryList() {
  const raw = useSyncExternalStore(subscribe, readHistoryRaw, getServerSnapshot);
  const history = useMemo(() => (raw === undefined ? null : parseHistory(raw)), [raw]);

  if (history === null) return null;

  if (history.length === 0) {
    return (
      <Card className="space-y-3 text-center">
        <h2 className="text-lg font-bold">No checks yet</h2>
        <p className="text-muted">Checks you record after looking a number up will appear here.</p>
        <Link href="/check/" className={buttonClass('primary')}>
          Check a medicine
        </Link>
      </Card>
    );
  }

  const onClear = () => {
    if (
      window.confirm(
        'Clear history?\n\nThis removes every saved check from this browser. It can’t be undone.',
      )
    ) {
      clearHistory();
    }
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-muted">
          {history.length} {history.length === 1 ? 'check' : 'checks'} saved in this browser
        </p>
        <button
          type="button"
          onClick={onClear}
          className="text-danger rounded-lg px-2 py-1 font-semibold hover:underline"
        >
          Clear
        </button>
      </div>

      <ul className="space-y-2.5">
        {history.map((item) => {
          const listed = item.outcome === 'listed';
          return (
            <li key={item.id}>
              <Link
                href={`/result/?nrn=${encodeURIComponent(item.nrn)}`}
                className="border-line hover:border-brand flex items-center gap-3 rounded-xl border bg-white p-4 transition-colors"
              >
                <span className="flex-1">
                  <span className="block text-lg font-bold tabular-nums">{item.nrn}</span>
                  <span className="text-muted text-sm">
                    <time dateTime={new Date(item.checkedAt).toISOString()}>
                      {dateFormat.format(item.checkedAt)}
                    </time>
                  </span>
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-bold ${
                    listed ? 'bg-ok-tint text-ok' : 'bg-danger-tint text-danger'
                  }`}
                >
                  {listed ? 'Listed' : 'Not listed'}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
