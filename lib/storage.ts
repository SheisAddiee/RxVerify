import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'rxverify:history:v1';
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

export async function getHistory(): Promise<CheckRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCheckRecord) : [];
  } catch {
    // Corrupt or unreadable storage should never crash the app.
    return [];
  }
}

export async function saveCheck(nrn: string, outcome: Outcome): Promise<CheckRecord> {
  const record: CheckRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nrn,
    outcome,
    checkedAt: Date.now(),
  };
  const history = await getHistory();
  const next = [record, ...history].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return record;
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
