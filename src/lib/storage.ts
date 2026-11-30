export const HISTORY_KEY = 'rxverify:history:v1';
/** Fired on window after this tab changes the history (the `storage` event only fires in other tabs). */
export const HISTORY_EVENT = 'rxverify:history-changed';
const MAX_ITEMS = 200;

/** What the user saw when they looked the number up in the NAFDAC Greenbook. */
export type Outcome = 'listed' | 'not_listed';

export interface CheckRecord {
  id: string;
  nrn: string;
  outcome: Outcome;
  checkedAt: number;
}

function isCheckRecord(value: unknown): value is CheckRecord {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.nrn === 'string' &&
    (v.outcome === 'listed' || v.outcome === 'not_listed') &&
    typeof v.checkedAt === 'number'
  );
}

/** Parses stored history. Never throws: bad or missing data gives an empty list. */
export function parseHistory(raw: string | null): CheckRecord[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCheckRecord) : [];
  } catch {
    return [];
  }
}

/** Reads the raw stored value, or null if storage is empty or blocked. */
export function readHistoryRaw(): string | null {
  try {
    return window.localStorage.getItem(HISTORY_KEY);
  } catch {
    return null;
  }
}

/** Saved checks, newest first. */
export function getHistory(): CheckRecord[] {
  return parseHistory(readHistoryRaw());
}

function notifyChange() {
  window.dispatchEvent(new Event(HISTORY_EVENT));
}

/** Saves a check. Throws if the browser blocks storage (e.g. some private modes). */
export function saveCheck(nrn: string, outcome: Outcome): CheckRecord {
  const record: CheckRecord = {
    id: crypto.randomUUID(),
    nrn,
    outcome,
    checkedAt: Date.now(),
  };
  const next = [record, ...getHistory()].slice(0, MAX_ITEMS);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  notifyChange();
  return record;
}

export function clearHistory(): void {
  window.localStorage.removeItem(HISTORY_KEY);
  notifyChange();
}
