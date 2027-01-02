-- ASHEN V35: public directory from synced identity, without touching combat snapshots.
-- Directory entries still require a published profile. A different cloud character
-- is not exposed until explicitly published.
create schema if not exists ashen_directory_private;
revoke all on schema ashen_directory_private from public, anon, authenticated;
create or replace view ashen_directory_private.ranked as
with identities as (
 select p.user_id,p.name,
   case when c.character_name=p.name and c.character_level>=1 then c.character_level else p.level end as level,
   case when c.character_name=p.name and c.save_data->>'origin' in ('scout','fighter','tech') then c.save_data->>'origin' else p.origin end as origin,
   case when c.character_name=p.name and c.save_data->>'gender' in ('male','female') then c.save_data->>'gender' else p.gender end as gender,
   case when c.character_name=p.name then greatest(c.updated_at,p.updated_at) else p.updated_at end as updated_at,
   f.name as faction_name,f.tag as faction_tag,m.clan_id
 from public.ashen_online_profiles p
 left join public.ashen_cloud_saves c on c.user_id=p.user_id
 left join public.ashen_clan_members m on m.user_id=p.user_id
 left join public.ashen_clans f on f.id=m.clan_id
)
select i.*,dense_rank() over(order by i.level desc) as rank from identities i;
revoke all on ashen_directory_private.ranked from public, anon, authenticated;

-- Existing clients keep the original return shape.
create or replace function public.ashen_player_directory(p_query text default '')
returns table(user_id uuid,name text,level integer,origin text,gender text,updated_at timestamptz,rank bigint)
language sql security definer set search_path=''
as $$
 select r.user_id,r.name,r.level,r.origin,r.gender,r.updated_at,r.rank
 from ashen_directory_private.ranked r
 where auth.uid() is not null and (trim(coalesce(p_query,''))='' or position(lower(left(trim(p_query),40)) in lower(r.name))>0)
 order by r.level desc,r.name asc,r.user_id limit 100;
$$;

create or replace function public.ashen_player_directory_v35(p_query text default '',p_origin text default '',p_min_level integer default null,p_max_level integer default null,p_page integer default 1)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Zaloguj się.'; end if;
 if coalesce(p_origin,'') not in ('','scout','fighter','tech') or coalesce(p_min_level,1)<1 or coalesce(p_max_level,100000)>100000 or coalesce(p_min_level,1)>coalesce(p_max_level,100000) then raise exception 'Nieprawidłowy filtr.'; end if;
 with filtered as (
  select r.user_id,r.name,r.level,r.origin,r.gender,r.rank,r.faction_name,r.faction_tag,
    exists(select 1 from public.ashen_clan_members m where m.user_id=auth.uid() and m.clan_id=r.clan_id) as same_faction
  from ashen_directory_private.ranked r
  where (trim(coalesce(p_query,''))='' or position(lower(left(trim(p_query),40)) in lower(r.name))>0)
    and (coalesce(p_origin,'')='' or r.origin=p_origin)
    and r.level between coalesce(p_min_level,1) and coalesce(p_max_level,100000)
 ), counts as (select count(*) as total from filtered),
 pager as (select total,greatest(1,least(coalesce(p_page,1),greatest(1,ceil(total/20.0)::integer))) as page from counts),
 items as (select f.* from filtered f order by level desc,name asc,user_id limit 20 offset (select (page-1)*20 from pager))
 select jsonb_build_object('total',pager.total,'page',pager.page,'entries',coalesce((select jsonb_agg(to_jsonb(items) order by level desc,name asc,user_id) from items),'[]'::jsonb)) into result from pager;
 return result;
end $$;

create or replace function public.ashen_player_profile(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Zaloguj się.'; end if;
 select jsonb_build_object('user_id',r.user_id,'name',r.name,'level',r.level,'origin',r.origin,'gender',r.gender,'updated_at',r.updated_at,'rank',r.rank,'faction_name',r.faction_name,'faction_tag',r.faction_tag,'same_faction',exists(select 1 from public.ashen_clan_members m where m.user_id=auth.uid() and m.clan_id=r.clan_id))
 into result from ashen_directory_private.ranked r where r.user_id=p_user_id;
 if result is null then raise exception 'Nie znaleziono profilu gracza.'; end if;
 return result;
end $$;

-- Biography: visible only to logged-in players, writable only by its owner.
create table if not exists public.ashen_player_biographies (
 user_id uuid primary key references auth.users(id) on delete cascade,
 description text not null default '' check (char_length(description)<=500),
 updated_at timestamptz not null default now()
);
alter table public.ashen_player_biographies enable row level security;
revoke all on public.ashen_player_biographies from public,anon,authenticated;
grant select on public.ashen_player_biographies to authenticated;
grant insert(user_id,description) on public.ashen_player_biographies to authenticated;
grant update(description,updated_at) on public.ashen_player_biographies to authenticated;
create policy ashen_bio_read on public.ashen_player_biographies for select to authenticated using ((select auth.uid()) is not null);
create policy ashen_bio_insert on public.ashen_player_biographies for insert to authenticated with check ((select auth.uid())=user_id);
create policy ashen_bio_update on public.ashen_player_biographies for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create or replace function public.ashen_player_bio_get(p_user_id uuid)
returns jsonb language sql security invoker set search_path=''
as $$
 select jsonb_build_object('description',coalesce((select b.description from public.ashen_player_biographies b where b.user_id=p_user_id),''))
 where auth.uid() is not null;
$$;
create or replace function public.ashen_player_bio_set(p_description text)
returns jsonb language plpgsql security invoker set search_path=''
as $$
declare u uuid:=auth.uid(); val text:=trim(coalesce(p_description,''));
begin
 if u is null then raise exception 'Zaloguj się.'; end if;
 if char_length(val)>500 then raise exception 'Opis może mieć maksymalnie 500 znaków.'; end if;
 insert into public.ashen_player_biographies(user_id,description) values(u,val)
 on conflict(user_id) do update set description=excluded.description,updated_at=now();
 return jsonb_build_object('description',val);
end $$;

revoke all on function public.ashen_player_directory(text),public.ashen_player_directory_v35(text,text,integer,integer,integer),public.ashen_player_profile(uuid),public.ashen_player_bio_get(uuid),public.ashen_player_bio_set(text) from public,anon;
grant execute on function public.ashen_player_directory(text),public.ashen_player_directory_v35(text,text,integer,integer,integer),public.ashen_player_profile(uuid),public.ashen_player_bio_get(uuid),public.ashen_player_bio_set(text) to authenticated;
notify pgrst,'reload schema';
