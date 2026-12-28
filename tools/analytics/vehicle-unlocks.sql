-- Install after usernames.sql and stats-owner.sql. The parent activity expires after 90 days.
begin;
create table if not exists stampede_private.vehicle_unlocks(
 code text not null, vehicle text not null, day date not null, release text not null,
 level int not null, by_win boolean not null,
 primary key(code,vehicle),
 foreign key(day,release,level,code) references stampede_private.player_days(day,release,level,code) on delete cascade
);
alter table stampede_private.vehicle_unlocks enable row level security;
revoke all on stampede_private.vehicle_unlocks from public,anon,authenticated;

-- The optional fifth value on a finished run is the vehicle actually awarded.
create or replace function public.stampede_run_submit(batch_id uuid,build text,payload jsonb,player_key uuid,username text)
returns void language plpgsql security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 short_id text := upper(left(replace(player_key::text,'-',''),12));
 base jsonb;
 x jsonb;
begin
 if payload is null or jsonb_typeof(payload)<>'array' or octet_length(payload::text)>12288 or jsonb_array_length(payload) not between 1 and 64 then
  raise exception 'Invalid batch' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(batch_id::text,0));
 if exists(select 1 from stampede_private.receipts where id=batch_id) then return; end if;
 select jsonb_agg(v-4 order by n) into base from jsonb_array_elements(payload) with ordinality a(v,n);
 -- The usual submission handles validation, retries, quotas and cleanup in the same transaction.
 perform public.stampede_player_submit(batch_id,build,base,player_key,username);
 for x in select value from jsonb_array_elements(payload) where jsonb_array_length(value)=5 order by value->>4 loop
  if x->>0 not in ('Safe','Caught') or x->>3<>'1' or jsonb_typeof(x->4)<>'string' or x->>1=x->>4
    or not exists(select 1 from stampede_private.catalog where kind='vehicle' and item=x->>4) then
   raise exception 'Invalid unlock' using errcode='22023';
  end if;
  insert into stampede_private.vehicle_unlocks values(short_id,x->>4,today,build,(x->>2)::int,x->>0='Safe')
   on conflict (code,vehicle) do nothing;
 end loop;
end $fn$;
revoke all on function public.stampede_run_submit(uuid,text,jsonb,uuid,text) from public,anon,authenticated;
grant execute on function public.stampede_run_submit(uuid,text,jsonb,uuid,text) to anon;

-- Both existing readers enforce authorization even on unchanged responses.
create or replace function public.stampede_dashboard(known text default null,reader text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare report jsonb;
begin
 if reader is null then report:=public.stampede_stats_v1(known);
 else report:=public.stampede_reports(reader,known); end if;
 if not (report ? 'rows') then return report; end if;
 return report || jsonb_build_object('unlocks',(
  select coalesce(jsonb_agg(jsonb_build_array(day,release,level,code,vehicle,by_win) order by day desc,vehicle,code),'[]'::jsonb)
  from stampede_private.vehicle_unlocks where day>=(now() at time zone 'UTC')::date-89
 ));
end $fn$;
revoke all on function public.stampede_dashboard(text,text) from public,anon,authenticated;
grant execute on function public.stampede_dashboard(text,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
