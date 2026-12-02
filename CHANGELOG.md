# Changelog

## [2.0.0] - 2026-12-02

### Added
- Full-stack migration to **React 19, TypeScript (strict), Vite, Tailwind CSS v4, TanStack Query, Zustand, React Hook Form, Zod, Recharts, Papa Parse, QRCode, and jsQR**.
- Feature-oriented `src/` architecture with route-level lazy loading and PWA (`vite-plugin-pwa`).
- Supabase PostgreSQL migrations in `supabase/migrations/` and pgTAP tests in `supabase/tests/`.
- Automated Vitest unit tests (`tests/unit/`), Playwright E2E smoke test (`tests/e2e/`), and GitHub Actions CI (`.github/workflows/ci.yml`).

### Security
- Removed direct anonymous `SELECT` grant on `gp_passes`.
- Removed `contact` field from public `gp_pass(p_token)` RPC response.
- Fixed `gp_admit` 6-argument `REVOKE` signature.
- Added `qr_active` and `qr_auto_hours` to authenticated owner `INSERT`/`UPDATE` grants on `gp_events`.
- Enforced fail-closed offline behavior for gate admission.
