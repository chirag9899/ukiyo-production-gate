const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const base = require('./cases/case-1.json');

function check(name, input, reason) {
  test(name, () => {
    const result = spawnSync(process.execPath, ['gate.js'], {
      cwd: __dirname, input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8'
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.deepEqual(JSON.parse(result.stdout), {
      decision: reason === null ? 'allow' : 'deny', reason
    });
  });
}

[null, 'QTY', 'WINDOW', 'EVIDENCE', 'QTY'].forEach((reason, i) => {
  check('case ' + (i + 1), require('./cases/case-' + (i + 1) + '.json'), reason);
});

for (const [name, changes, reason] of [
  ['minimum quantity, start and threshold', { claimedQty: 1, claimedAt: base.windowStart, score: 70 }, null],
  ['last millisecond', { claimedAt: '2026-03-06T23:59:59.999Z' }, null],
  ['fractional claim', { claimedQty: 1.5 }, 'QTY'],
  ['over order before window', { claimedQty: 1001, claimedAt: base.windowEnd }, 'QTY'],
  ['early before missing evidence', { claimedAt: '2026-02-28T23:59:59Z', evidenceHash: '' }, 'WINDOW'],
  ['short hash before score', { evidenceHash: 'a'.repeat(63), score: 0 }, 'EVIDENCE'],
  ['long hash', { evidenceHash: 'a'.repeat(65) }, 'EVIDENCE'],
  ['nonhex', { evidenceHash: 'g'.repeat(64) }, 'EVIDENCE'],
  ['below threshold', { score: 69 }, 'SCORE'],
  ['fractional score', { score: 80.5 }, 'SCORE'],
  ['fractional threshold', { minScore: 70.5 }, 'SCORE']
]) {
  check(name, { ...base, ...changes }, reason);
}

const largeOrder = { ...base, orderedQty: 9007199254740992, claimedQty: 9007199254740992 };
check('large equal quantities', largeOrder, null);
check('one above a large order', JSON.stringify(largeOrder).replace(
  '"claimedQty":9007199254740992', '"claimedQty":9007199254740993'
), 'QTY');

const narrow = {
  ...base,
  windowStart: '2026-03-01T00:00:00.0002Z',
  windowEnd: '2026-03-01T00:00:00.0003Z'
};
check('just before narrow window', { ...narrow, claimedAt: '2026-03-01T00:00:00.0001Z' }, 'WINDOW');
check('equivalent start precision', { ...narrow, claimedAt: '2026-03-01T00:00:00.00020Z' }, null);
check('inside narrow window', { ...narrow, claimedAt: '2026-03-01T00:00:00.00025Z' }, null);
check('exact narrow end', { ...narrow, claimedAt: narrow.windowEnd }, 'WINDOW');
