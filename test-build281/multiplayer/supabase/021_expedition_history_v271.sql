-- ASHEN V27.1: read-only, scoped summaries; no changes to reports or combat.
begin;
create schema if not exists ashen_history_private;
revoke all on schema ashen_history_private from public, anon, authenticated;
grant usage on schema ashen_history_private to authenticated;

create or replace function ashen_history_private.expedition_history(
 p_act integer, p_boss integer, p_outcome text, p_scope text, p_page integer
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); cid bigint; response jsonb;
begin
 if u is null then raise exception 'Zaloguj się.'; end if;
 if p_act is null or p_act not between 0 and 5 or p_boss is null or p_boss not between 0 and 30
   or p_outcome is null or p_outcome not in ('all','victory','defeat','draw','unknown')
   or p_scope is null or p_scope not in ('all','mine','other') then
   raise exception 'Niepoprawne filtry historii.';
 end if;
 select clan_id into cid from public.ashen_clan_members where user_id=u;
 with summaries as materialized (
  select e.id,e.boss_id,
    coalesce(e.result->>'boss_name', public.ashen_expedition_boss(e.boss_id)->>'name') as boss_name,
    coalesce(e.result->>'location', public.ashen_expedition_boss(e.boss_id)->>'location') as location,
    case when e.result->>'outcome' in ('victory','defeat','draw') then e.result->>'outcome'
         when e.result->>'victory'='true' then 'victory' else 'unknown' end as outcome,
    coalesce(e.launched_at,e.created_at) as created_at,
    exists(select 1 from public.ashen_clan_expedition_members m where m.expedition_id=e.id and m.user_id=u) as mine,
    case when jsonb_typeof(e.result->'heroes')='array' then jsonb_array_length(e.result->'heroes')
         else (select count(*)::integer from public.ashen_clan_expedition_members m where m.expedition_id=e.id) end as participants
  from public.ashen_clan_expeditions e where e.clan_id=cid and e.status='resolved' and e.result is not null
 ), filtered as materialized (
  select * from summaries s where (p_act=0 or (s.boss_id-1)/6+1=p_act)
    and (p_boss=0 or s.boss_id=p_boss)
    and (p_outcome='all' or s.outcome=p_outcome)
    and (p_scope='all' or (p_scope='mine' and s.mine) or (p_scope='other' and not s.mine))
 ), totals as (
  select count(*) as n, least(greatest(coalesce(p_page,0),0),greatest(0,(count(*)-1)/10)) as page from filtered
 ), page_rows as (
  select * from filtered order by created_at desc,id desc
  limit 10 offset (select page*10 from totals)
 ), by_boss as (
  select boss_id,count(*) as attempts,count(*) filter(where outcome='victory') as wins,
   count(*) filter(where outcome='defeat') as defeats,count(*) filter(where outcome='draw') as draws,
   count(*) filter(where outcome='unknown') as unknown
  from summaries group by boss_id
 )
 select jsonb_build_object('total',(select count(*) from summaries),'filtered',t.n,'page',t.page,
  'rows',coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at desc,p.id desc) from page_rows p),'[]'::jsonb),
  'by_boss',coalesce((select jsonb_object_agg(b.boss_id,to_jsonb(b)-'boss_id') from by_boss b),'{}'::jsonb))
 into response from totals t;
 return response;
end $$;
revoke all on function ashen_history_private.expedition_history(integer,integer,text,text,integer) from public, anon, authenticated;
grant execute on function ashen_history_private.expedition_history(integer,integer,text,text,integer) to authenticated;

create or replace function public.ashen_expedition_history_v271(
 p_act integer default 0,p_boss integer default 0,p_outcome text default 'all',p_scope text default 'all',p_page integer default 0
) returns jsonb language sql stable security invoker set search_path = '' as $$
 select ashen_history_private.expedition_history(p_act,p_boss,p_outcome,p_scope,p_page)
$$;
revoke all on function public.ashen_expedition_history_v271(integer,integer,text,text,integer) from public,anon,authenticated;
grant execute on function public.ashen_expedition_history_v271(integer,integer,text,text,integer) to authenticated;
commit;
