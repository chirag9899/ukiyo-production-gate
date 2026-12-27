const { readFileSync } = require('node:fs');

function deny(reason) {
  return { decision: 'deny', reason };
}

function evaluate(claim) {
  const { claimedQty, orderedQty, evidenceHash, score, minScore } = claim;

  if (!Number.isInteger(claimedQty) || claimedQty <= 0 || !(claimedQty <= orderedQty)) {
    return deny('QTY');
  }

  const start = Date.parse(claim.windowStart);
  const end = Date.parse(claim.windowEnd);
  const time = Date.parse(claim.claimedAt);
  if (!(start <= time && time < end)) {
    return deny('WINDOW');
  }

  if (typeof evidenceHash !== 'string' || !/^[0-9a-f]{64}$/.test(evidenceHash)) {
    return deny('EVIDENCE');
  }

  if (!Number.isInteger(score) || !Number.isInteger(minScore) || score < minScore) {
    return deny('SCORE');
  }

  return { decision: 'allow', reason: null };
}

const claim = JSON.parse(readFileSync(0, 'utf8'));
console.log(JSON.stringify(evaluate(claim)));
