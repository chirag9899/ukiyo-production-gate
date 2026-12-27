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

The CLI assumes valid JSON, a numeric integer order quantity, quantities
within JavaScript's safe integer range, UTC ISO timestamps at millisecond
precision or coarser, and scores within the stated 0–100 domain.
