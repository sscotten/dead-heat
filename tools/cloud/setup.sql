-- Stampede cloud progress, Free plan. Install after tools/analytics/setup.sql.
-- Only the verified Supabase identity can address a save. A future server-side
-- Steam ticket exchange can link a SteamID to player_id without rewriting saves.
begin;
create table if not exists stampede_private.cloud_saves (
 player_id uuid primary key default gen_random_uuid(),
 owner_id uuid unique not null references auth.users(id) on delete cascade,
 revision bigint not null default 1 check(revision>0),
 payload bytea not null check(octet_length(payload) between 1 and 524288),
 saved_at timestamptz not null default now()
);
alter table stampede_private.cloud_saves enable row level security;
revoke all on stampede_private.cloud_saves from public, anon, authenticated;
create or replace function public.stampede_sync_v1(p_revision bigint, p_body text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 who uuid := auth.uid();
 v bigint;
 data bytea;
 t timestamptz;
begin
 if who is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise insufficient_privilege; end if;
 if p_body is not null then
  if p_revision is null or p_revision<0 or octet_length(p_body)>699052 then raise invalid_parameter_value; end if;
  data := decode(p_body,'base64');
  if p_revision=0 then
   insert into stampede_private.cloud_saves(owner_id,payload) values(who,data) on conflict(owner_id) do nothing returning revision,saved_at into v,t;
  else
   update stampede_private.cloud_saves set payload=data,revision=revision+1,saved_at=now() where owner_id=who and revision=p_revision returning revision,saved_at into v,t;
  end if;
  if found then return jsonb_build_object('revision',v,'saved',t); end if;
 end if;
 select revision,saved_at,case when revision is distinct from p_revision then payload end into v,t,data from stampede_private.cloud_saves where owner_id=who;
 return jsonb_build_object('revision',coalesce(v,0),'saved',t,'body',encode(data,'base64'),'conflict',p_body is not null);
end $$;
revoke all on function public.stampede_sync_v1(bigint,text) from public, anon, authenticated;
grant execute on function public.stampede_sync_v1(bigint,text) to authenticated;
commit;

