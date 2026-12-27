-- Stampede player reports. Run after setup.sql and reader.sql.
begin;
create table if not exists stampede_private.player_days(
 day date not null, release text not null, level int not null, code text not null,
 starts bigint not null, hands bigint not null, wins bigint not null, losses bigint not null,
 primary key(day,release,level,code)
);
alter table stampede_private.player_days enable row level security;
revoke all on stampede_private.player_days from public,anon,authenticated;

create or replace function public.stampede_player_submit(batch_id uuid,build text,payload jsonb,player_key uuid)
returns void language plpgsql security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 short_id text := upper(left(replace(player_key::text,'-',''),12));
begin
 if player_key is null or substr(player_key::text,15,1)<>'4' or substr(player_key::text,20,1) not in ('8','9','a','b') then
  raise exception 'Invalid player key' using errcode='22023';
 end if;
 -- Serialize identical retries. The existing writer validates each counter, enforces the daily cap and records the receipt in this same transaction.
 perform pg_advisory_xact_lock(hashtextextended(batch_id::text,0));
 if exists(select 1 from stampede_private.receipts where id=batch_id) then return; end if;
 perform public.stampede_submit(batch_id,build,payload);
 if exists(select 1 from jsonb_array_elements(payload) x where x->>0 not in ('start','hands','Safe','Caught')) then
  raise exception 'Invalid player counter' using errcode='22023';
 end if;
 insert into stampede_private.player_days as d
 select today,build,(x->>2)::int,short_id,
  sum(case when x->>0='start' then (x->>3)::int else 0 end),
  sum(case when x->>0='hands' then (x->>3)::int else 0 end),
  sum(case when x->>0='Safe' then (x->>3)::int else 0 end),
  sum(case when x->>0='Caught' then (x->>3)::int else 0 end)
 from jsonb_array_elements(payload) x group by (x->>2)::int order by (x->>2)::int
 on conflict(day,release,level,code) do update set
 starts=d.starts+excluded.starts,hands=d.hands+excluded.hands,wins=d.wins+excluded.wins,losses=d.losses+excluded.losses;
 delete from stampede_private.player_days where day<today-89;
end $fn$;
revoke all on function public.stampede_player_submit(uuid,text,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.stampede_player_submit(uuid,text,jsonb,uuid) to anon;

create or replace function public.stampede_reports(reader text, known text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 version_tag text;
 result jsonb;
 players jsonb;
begin
 if reader is null or length(reader)<>64 or not exists (
  select 1 from stampede_private.readers where fingerprint=encode(sha256(convert_to(reader,'UTF8')),'hex')
 ) then raise exception 'Private dashboard' using errcode='42501'; end if;
 select 'p1/' || today::text || '/' || count(*)::text into version_tag from stampede_private.receipts where received=today;
 if known=version_tag then return jsonb_build_object('version',version_tag); end if;
 select coalesce(jsonb_agg(jsonb_build_array(day,release,level,metric,item,total) order by day desc,release,level,metric,item),'[]'::jsonb)
 into result from stampede_private.daily where day>=today-365;
 select coalesce(jsonb_agg(jsonb_build_array(day,release,level,code,starts,hands,wins,losses) order by day desc,release,level,code),'[]'::jsonb)
 into players from stampede_private.player_days where day>=today-89;
 return jsonb_build_object('version',version_tag,'rows',result,'players',players);
end $fn$;
notify pgrst,'reload schema';
commit;
