-- Install as project owner. Pair a local report reader by adding only its SHA-256 digest.
begin;
create table if not exists stampede_private.readers (
 fingerprint text primary key check(fingerprint ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now()
);
alter table stampede_private.readers enable row level security;
revoke all on stampede_private.readers from public, anon, authenticated;
create or replace function public.stampede_reports(reader text, known text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 version_tag text;
 result jsonb;
begin
 if reader is null or length(reader)<>64 or not exists (
  select 1 from stampede_private.readers where fingerprint=encode(sha256(convert_to(reader,'UTF8')),'hex')
 ) then raise exception 'Private dashboard' using errcode='42501'; end if;
 select today::text || '/' || count(*)::text into version_tag from stampede_private.receipts where received=today;
 if known=version_tag then return jsonb_build_object('version',version_tag); end if;
 select coalesce(jsonb_agg(jsonb_build_array(day,release,level,metric,item,total) order by day desc,release,level,metric,item),'[]'::jsonb)
 into result from stampede_private.daily where day>=today-365;
 return jsonb_build_object('version',version_tag,'rows',result);
end $fn$;
revoke all on function public.stampede_reports(text,text) from public, anon, authenticated;
grant execute on function public.stampede_reports(text,text) to anon;
commit;
