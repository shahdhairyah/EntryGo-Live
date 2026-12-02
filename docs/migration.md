# EntryGo 2.0 Migration Guide

## Architecture Summary
EntryGo 2.0 replaces the Vanilla HTML/CSS/JS frontend with a strict TypeScript React + Vite SPA while preserving all PostgreSQL tables (`gp_events`, `gp_passes`, `gp_scans`), atomic first-admission index (`gp_scans_first_once`), and legacy URLs (`/p/#TOKEN`, `/gate/#CODE`, `/#/e/EVENT_ID`).

## Database Verification Before Production
1. Apply `supabase/migrations/20261202000001_baseline_schema.sql` and `supabase/migrations/20261202000002_security_hardening.sql` to a staging Supabase project first.
2. Verify `gp_pass(p_token)` no longer returns `contact` and `anon` cannot `SELECT` from `gp_passes`.
3. Configure Supabase Auth Redirect URLs for `http://localhost:5173/auth/callback` and `https://entrygo.live/auth/callback`.
