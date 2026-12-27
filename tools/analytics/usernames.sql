-- Stampede private play reports. Run after players.sql.
begin;
-- Only keep the current name. Expire it with the latest named report's 90-day activity row.
create table if not exists stampede_private.player_names(
 code text primary key, display_name text not null, day date not null, release text not null, level int not null,
 foreign key(day,release,level,code) references stampede_private.player_days(day,release,level,code) on delete cascade
);
alter table stampede_private.player_names enable row level security;
revoke all on stampede_private.player_names from public,anon,authenticated;

-- Older clients continue using the original four-argument writer.
create or replace function public.stampede_player_submit(batch_id uuid,build text,payload jsonb,player_key uuid,username text)
returns void language plpgsql security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 short_id text := upper(left(replace(player_key::text,'-',''),12));
begin
 perform pg_advisory_xact_lock(hashtextextended(batch_id::text,0));
 if exists(select 1 from stampede_private.receipts where id=batch_id) then return; end if;
 if username is null or length(username) not between 1 and 20 or btrim(username)<>username
  or username collate pg_catalog."und-x-icu" ~ '[^[:alnum:] ._-]'
  or username collate pg_catalog."und-x-icu" !~ '[[:alnum:]]' then
  raise exception 'Invalid player name' using errcode='22023';
 end if;
 -- Reuse validation, rate limits, and atomic retry handling before associating a name.
 perform public.stampede_player_submit(batch_id,build,payload,player_key);
 insert into stampede_private.player_names as n(code,display_name,day,release,level)
 values(short_id,username,today,build,(payload->0->>2)::int)
 on conflict(code) do update set display_name=excluded.display_name,day=excluded.day,release=excluded.release,level=excluded.level
 where n.day<>excluded.day or n.display_name<>excluded.display_name;
end $fn$;
revoke all on function public.stampede_player_submit(uuid,text,jsonb,uuid,text) from public,anon,authenticated;
grant execute on function public.stampede_player_submit(uuid,text,jsonb,uuid,text) to anon;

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
 select 'p2/' || today::text || '/' || count(*)::text into version_tag from stampede_private.receipts where received=today;
 if known=version_tag then return jsonb_build_object('version',version_tag); end if;
 select coalesce(jsonb_agg(jsonb_build_array(day,release,level,metric,item,total) order by day desc,release,level,metric,item),'[]'::jsonb)
 into result from stampede_private.daily where day>=today-365;
 select coalesce(jsonb_agg(jsonb_build_array(d.day,d.release,d.level,d.code,d.starts,d.hands,d.wins,d.losses,n.display_name)
  order by d.day desc,d.release,d.level,d.code),'[]'::jsonb)
 into players from stampede_private.player_days d left join stampede_private.player_names n on n.code=d.code and n.day>=today-89
 where d.day>=today-89;
 return jsonb_build_object('version',version_tag,'rows',result,'players',players);
end $fn$;
notify pgrst,'reload schema';
commit;
