-- Install after usernames.sql. The dashboard never receives an owner list.
-- Only the project owner can enrol a verified Google identity in the private schema.
begin;
create table if not exists stampede_private.stats_owners (
  google_subject text primary key check (length(google_subject)>0)
);
alter table stampede_private.stats_owners enable row level security;
revoke all on stampede_private.stats_owners from public,anon,authenticated;
create or replace function public.stampede_stats_v1(known text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare
 today date := (now() at time zone 'UTC')::date;
 version_tag text;
 result jsonb;
 players jsonb;
begin
 if (auth.jwt()->'app_metadata'->>'provider') is distinct from 'google'
 or not exists (
  select 1 from auth.identities i
  join stampede_private.stats_owners o on o.google_subject=i.provider_id
  where i.user_id=auth.uid() and i.provider='google'
  and i.identity_data->>'email_verified'='true'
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
revoke all on function public.stampede_stats_v1(text) from public,anon,authenticated;
grant execute on function public.stampede_stats_v1(text) to authenticated;
notify pgrst,'reload schema';
commit;
