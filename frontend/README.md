# Auto Fix — Frontend

React + Vite + Tailwind CSS v4 client for the Auto Fix roadside-assistance platform. See the [root README](../README.md) for full setup instructions and architecture notes.

## Local development

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`, proxying `/api` and `/ws` to the Django backend at `http://localhost:8000` (see `vite.config.js`).

## Design system

Visual tokens (colors, radii, type, shadows) come from [`/DESIGN-mastercard.md`](../DESIGN-mastercard.md) and are encoded as Tailwind v4 `@theme` variables in `src/index.css`.
