import { beforeEach, describe, expect, it } from 'vitest';

import { clearHistory, getHistory, saveCheck } from '../storage';

beforeEach(() => {
  window.localStorage.clear();
});

describe('history storage', () => {
  it('starts empty', () => {
    expect(getHistory()).toEqual([]);
  });

  it('saves checks newest first', () => {
    saveCheck('04-0758', 'listed');
    saveCheck('A11-0459', 'not_listed');

    const history = getHistory();
    expect(history.map((r) => [r.nrn, r.outcome])).toEqual([
      ['A11-0459', 'not_listed'],
      ['04-0758', 'listed'],
    ]);
    expect(history[0].id).not.toEqual(history[1].id);
  });

  it('keeps at most 200 checks', () => {
    for (let i = 0; i < 205; i++) saveCheck('04-0758', 'listed');
    expect(getHistory()).toHaveLength(200);
  });

  it('clears history', () => {
    saveCheck('04-0758', 'listed');
    clearHistory();
    expect(getHistory()).toEqual([]);
  });

  it('ignores corrupt or malformed stored data', () => {
    window.localStorage.setItem('rxverify:history:v1', '{not json');
    expect(getHistory()).toEqual([]);

    window.localStorage.setItem(
      'rxverify:history:v1',
      JSON.stringify([
        { nrn: 'A4-1234' },
        { id: 'x', nrn: 'A4-1234', outcome: 'listed', checkedAt: 1 },
      ]),
    );
    expect(getHistory()).toHaveLength(1);
  });
});
