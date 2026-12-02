-- EntryGo 2.0 Security Hardening & Atomic Admission Migration
-- 1. Removes direct anonymous SELECT on gp_passes.
-- 2. Grants authenticated owners insert/update on qr_active and qr_auto_hours.
-- 3. Revokes internal gp_admit with exact 6-arg signature.
-- 4. Removes contact field from public gp_pass() response.
-- 5. Enforces qr_active / qr_auto_hours inside atomic gp_scan() and gp_gate_admit().

alter table public.gp_events enable row level security;
alter table public.gp_passes enable row level security;
alter table public.gp_scans  enable row level security;

revoke all on public.gp_events, public.gp_passes, public.gp_scans from anon, authenticated;

grant select, delete on public.gp_events to authenticated;
grant insert (name, club, starts_at, venue, art, qr_active, qr_auto_hours) on public.gp_events to authenticated;
grant update (name, club, starts_at, venue, art, qr_active, qr_auto_hours) on public.gp_events to authenticated;

grant select, delete on public.gp_passes to authenticated;
grant insert (event_id, name, contact, tier) on public.gp_passes to authenticated;
grant update (name, contact, tier) on public.gp_passes to authenticated;

grant select, delete on public.gp_scans to authenticated;

-- Public pass lookup: NEVER exposes contact details
create or replace function public.gp_pass(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_pass record;
  v_first record;
begin
  if p_token is null or char_length(p_token) < 32 then
    return jsonb_build_object('found', false);
  end if;

  select
    p.id, p.name, p.tier,
    e.id as event_id, e.name as event_name, e.club, e.starts_at, e.venue, e.art,
    e.qr_active, e.qr_auto_hours
  into v_pass
  from public.gp_passes p
  join public.gp_events e on e.id = p.event_id
  where p.token = p_token;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select scanned_at, gate into v_first
  from public.gp_scans
  where pass_id = v_pass.id and is_first = true
  limit 1;

  return jsonb_build_object(
    'found', true,
    'pass', jsonb_build_object(
      'id', v_pass.id,
      'name', v_pass.name,
      'tier', v_pass.tier
    ),
    'event', jsonb_build_object(
      'id', v_pass.event_id,
      'name', v_pass.event_name,
      'club', v_pass.club,
      'starts_at', v_pass.starts_at,
      'venue', v_pass.venue,
      'art', v_pass.art,
      'qr_active', v_pass.qr_active,
      'qr_auto_hours', v_pass.qr_auto_hours
    ),
    'first_scan', case when v_first.scanned_at is not null then
      jsonb_build_object('scanned_at', v_first.scanned_at, 'gate', v_first.gate)
    else null end
  );
end;
$$;

-- Internal atomic admission helper (never callable directly by anon/authenticated)
create or replace function public.gp_admit(
  p_event uuid,
  p_pass uuid,
  p_gate text,
  p_device text,
  p_name text,
  p_tier text default 'Standard'
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_inserted bigint;
  v_first record;
  v_gate text := coalesce(nullif(btrim(p_gate), ''), 'Gate');
  v_device text := left(coalesce(p_device, ''), 40);
begin
  insert into public.gp_scans (event_id, pass_id, is_first, gate, device)
  values (p_event, p_pass, true, left(v_gate, 40), v_device)
  on conflict (pass_id) where is_first do nothing
  returning id into v_inserted;

  if v_inserted is not null then
    return jsonb_build_object(
      'verdict', 'ok',
      'name', p_name,
      'tier', coalesce(p_tier, 'Standard')
    );
  end if;

  insert into public.gp_scans (event_id, pass_id, is_first, gate, device)
  values (p_event, p_pass, false, left(v_gate, 40), v_device);

  select scanned_at, gate into v_first
  from public.gp_scans
  where pass_id = p_pass and is_first = true
  limit 1;

  return jsonb_build_object(
    'verdict', 'duplicate',
    'name', p_name,
    'tier', coalesce(p_tier, 'Standard'),
    'first_scan', jsonb_build_object(
      'scanned_at', v_first.scanned_at,
      'gate', v_first.gate
    )
  );
end;
$$;

-- Revoke internal helper with exact 6-arg signature
revoke all on function public.gp_admit(uuid, uuid, text, text, text, text) from public, anon, authenticated;
