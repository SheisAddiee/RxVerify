import AsyncStorage from '@react-native-async-storage/async-storage';

import { clearHistory, getHistory, saveCheck } from '../storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('history storage', () => {
  it('starts empty', async () => {
    expect(await getHistory()).toEqual([]);
  });

  it('saves checks newest first', async () => {
    await saveCheck('04-0758', 'listed');
    await saveCheck('A11-0459', 'not_listed');

    const history = await getHistory();
    expect(history.map((r) => [r.nrn, r.outcome])).toEqual([
      ['A11-0459', 'not_listed'],
      ['04-0758', 'listed'],
    ]);
    expect(history[0].id).not.toEqual(history[1].id);
  });

  it('clears history', async () => {
    await saveCheck('04-0758', 'listed');
    await clearHistory();
    expect(await getHistory()).toEqual([]);
  });

  it('ignores corrupt or malformed stored data', async () => {
    await AsyncStorage.setItem('rxverify:history:v1', '{not json');
    expect(await getHistory()).toEqual([]);

    await AsyncStorage.setItem(
      'rxverify:history:v1',
      JSON.stringify([
        { nrn: 'A4-1234' },
        { id: 'x', nrn: 'A4-1234', outcome: 'listed', checkedAt: 1 },
      ]),
    );
    expect(await getHistory()).toHaveLength(1);
  });
});
