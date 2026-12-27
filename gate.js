const { readFileSync } = require('node:fs');

function deny(reason) {
  return { decision: 'deny', reason };
}

// Recover large integer literals before JSON rounding can hide an overclaim.
function parseNumber(key, value, context) {
  if (typeof value === 'number' && !Number.isSafeInteger(value) && /^-?\d+$/.test(context.source)) {
    return BigInt(context.source);
  }
  return value;
}

// Normalize the whole second to UTC and retain all fractional digits.
// Canonical strings sort chronologically, including fractions like .1 and .10.
function instant(value) {
  if (typeof value !== 'string') return null;
  const millis = Date.parse(value);
  if (!Number.isFinite(millis)) return null;
  const fraction = value.match(/\.(\d+)/)?.[1] ?? '';
  return new Date(millis).toISOString().split('.')[0] + '.' + fraction.replace(/0+$/, '');
}

function isInteger(value) {
  return typeof value === 'bigint' || Number.isInteger(value);
}

function evaluate(claim) {
  const { claimedQty, orderedQty, evidenceHash, score, minScore } = claim;

  if (!isInteger(claimedQty) || !isInteger(orderedQty) ||
      claimedQty <= 0 || claimedQty > orderedQty) {
    return deny('QTY');
  }

  const start = instant(claim.windowStart);
  const end = instant(claim.windowEnd);
  const time = instant(claim.claimedAt);
  if (!start || !end || !time || time < start || time >= end) {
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

const claim = JSON.parse(readFileSync(0, 'utf8'), parseNumber);
console.log(JSON.stringify(evaluate(claim)));
