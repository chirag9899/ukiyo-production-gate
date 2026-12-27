# Production gate

From the project directory on Linux with Node.js 24, run

```sh
node --version
node gate.js < cases/case-1.json
node --test
```

No packages are needed. Each invocation reads one JSON object and prints
one decision. Files 1 through 5 should respectively allow, deny QTY,
deny WINDOW, deny EVIDENCE and deny QTY.

Each failed check returns immediately. Case 5 demonstrates why this matters
when both quantity and score fail. The start is included and the end is
excluded so adjacent production windows never count the same instant twice.
A score equal to the minimum passes.

The CLI assumes a JSON object, UTC ISO timestamps in the sample format
(with optional fractional seconds), and scores within the stated 0–100
domain. It preserves fractional seconds when comparing timestamps.
For quantities outside JavaScript's safe integer range, use plain integer
literals. Node.js 24 exposes the original digits to the JSON parser so the
gate can compare these quantities exactly using BigInt.
