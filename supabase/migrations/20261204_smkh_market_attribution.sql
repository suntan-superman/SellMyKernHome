-- Apply only after a production backup, schema check, and record-count snapshot.
-- Existing records retain their original source_site and are assigned to Kern.
begin;
alter table public.smkh_leads
  add column market_id pg_catalog.text not null default 'kern-ca'
  constraint smkh_leads_market_id_check
  check (market_id in ('kern-ca', 'polk-fl', 'hidalgo-tx', 'baton-rouge-la'));
create index smkh_leads_market_created_idx on public.smkh_leads (market_id, created_at desc);
notify pgrst, 'reload schema';
commit;
