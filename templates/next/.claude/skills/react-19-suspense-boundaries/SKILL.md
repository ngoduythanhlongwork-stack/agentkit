---
name: react-19-suspense-boundaries
description: Use when adding data fetching or streaming UI in Next.js/React 19 — place Suspense/loading boundaries correctly.
---
# Suspense boundaries (React 19 / Next App Router)
Wrap async Server Components in `<Suspense fallback>` at the smallest sensible boundary. Prefer route-level `loading.tsx` for full-page loads; component-level `<Suspense>` for independent async widgets. Never block the whole page on one slow fetch. Pair with `error.tsx` for error boundaries.
