# Contributing

Contributions that improve FX accuracy, city-center rent benchmarks, effective tax schedules, or add new global hubs are welcome.

## Guidelines

1. Update `data/cities-parity-2026.json` and regenerate `data/cities-parity-2026.csv` keeping 1:1 column and row order.
2. Keep `new-york` anchored at `colIndex: 100`, `rentIndex: 100`, and `overallIndex: 100`.
3. Use clean canonical URLs without tracking query parameters.
4. Run `node scripts/validate.mjs` locally and confirm all checks pass before opening a pull request.
