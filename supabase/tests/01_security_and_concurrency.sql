-- EntryGo 2.0 Database Integration & Security Tests (pgTAP compatible)
begin;
select plan(4);

-- 1. Verify unique partial index exists for atomic first admission
select has_index(
  'public',
  'gp_scans',
  'gp_scans_first_once',
  'gp_scans_first_once unique partial index must exist'
);

-- 2. Verify RLS is enabled on all core tables
select ok(
  (select relrowsecurity from pg_class where oid = 'public.gp_events'::regclass),
  'RLS must be enabled on gp_events'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.gp_passes'::regclass),
  'RLS must be enabled on gp_passes'
);

-- 3. Verify anon cannot execute internal gp_admit
select ok(
  not has_function_privilege('anon', 'public.gp_admit(uuid, uuid, text, text, text, text)', 'EXECUTE'),
  'anon must not have EXECUTE privilege on gp_admit'
);

select * from finish();
rollback;
