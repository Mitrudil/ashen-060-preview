-- ASHEN Akt III — powtarzalny test 13–18: zamrożenie, walka, raport i nagrody.
-- UWAGA: uruchamiać wyłącznie w testowym projekcie ASHEN z istniejącą postacią online.
-- Nie jest to migracja. Wszystkie operacje na danych wykonują się wewnątrz
-- transakcji zakończonej ROLLBACK. Nie używać w sesji z otwartą transakcją.
-- PostgreSQL sequences mogą zwiększyć licznik ID pomimo ROLLBACK — normalne.
-- Wariant A: realna migawka i raport (nie wymusza zwycięstwa).
-- Wariant B: sztuczna migawka tylko w utworzonej blokadzie, zapewniająca
-- zwycięstwo do sprawdzenia nagród, odznaki i progresji; bez modyfikacji profilu.
BEGIN;
DO $audit$
DECLARE
 v_clan bigint; v_user uuid; eid bigint; boss_id integer; frozen boolean;
 report jsonb; status_now text; test_attacks jsonb;
 reward_count integer; badge_count integer; changed_unlock integer;
BEGIN
 SELECT m.clan_id,m.user_id INTO v_clan,v_user
 FROM public.ashen_clan_members m
 JOIN public.ashen_expedition_profiles_live p ON p.user_id=m.user_id
 LIMIT 1;
 IF v_user IS NULL THEN RAISE EXCEPTION 'TEST: brak profilu bojowego członka frakcji'; END IF;
 FOR boss_id IN 13..18 LOOP
  -- Utworzenie uczestnika musi nastąpić przed pięciominutową blokadą.
  INSERT INTO public.ashen_clan_expeditions(clan_id,boss_id,created_by,starts_at)
    VALUES(v_clan,boss_id,v_user,now()+interval '10 minutes') RETURNING id INTO eid;
  INSERT INTO public.ashen_clan_expedition_members(expedition_id,user_id)
    VALUES(eid,v_user);
  UPDATE public.ashen_clan_expeditions
    SET starts_at=now()+interval '1 minute' WHERE id=eid;
  frozen:=public.ashen_expedition_freeze_internal(eid);
  IF NOT frozen THEN RAISE EXCEPTION 'TEST: boss % zamrożenie nie powiodło się',boss_id; END IF;
  UPDATE public.ashen_clan_expeditions SET starts_at=now()-interval '1 second' WHERE id=eid;
  report:=public.ashen_expedition_resolve_internal(eid,true);
  SELECT status INTO status_now FROM public.ashen_clan_expeditions WHERE id=eid;
  IF status_now<>'resolved' OR report IS NULL
     OR NOT report ? 'rounds' OR NOT report ? 'outcome' THEN
    RAISE EXCEPTION 'TEST: boss % raport niepoprawny, status %',boss_id,status_now;
  END IF;
  RAISE NOTICE 'ASHEN real snapshot: boss %, outcome %, rounds %',
    boss_id, report->>'outcome', jsonb_array_length(report->'rounds');
 END LOOP;

 -- Wariant zwycięski: sztuczne maksymalne ataki TYLKO w migawce testowej.
 SELECT jsonb_agg(jsonb_build_object('name','Testowe uderzenie',
    'min',2000,'max',2000,'power',2,'accuracy',100,'critPp',100))
 INTO test_attacks FROM generate_series(1,20);

 FOR boss_id IN 13..18 LOOP
  INSERT INTO public.ashen_clan_expeditions(clan_id,boss_id,created_by,starts_at)
    VALUES(v_clan,boss_id,v_user,now()+interval '10 minutes') RETURNING id INTO eid;
  INSERT INTO public.ashen_clan_expedition_members(expedition_id,user_id)
    VALUES(eid,v_user);
  UPDATE public.ashen_clan_expeditions
    SET starts_at=now()+interval '1 minute' WHERE id=eid;
  frozen:=public.ashen_expedition_freeze_internal(eid);
  IF NOT frozen THEN RAISE EXCEPTION 'TEST: boss % blokada zwycięstwa',boss_id; END IF;
  UPDATE public.ashen_expedition_roster_locks SET snapshots=
    jsonb_set(jsonb_set(jsonb_set(snapshots,'{0,hp}','50000'::jsonb),
    '{0,attrs}','{"str":100,"dex":100,"per":100}'::jsonb),
    '{0,attacks}',test_attacks) WHERE expedition_id=eid;
  UPDATE public.ashen_clan_expeditions
    SET starts_at=now()-interval '1 second' WHERE id=eid;
  report:=public.ashen_expedition_resolve_internal(eid,true);
  IF coalesce((report->>'victory')::boolean,false) IS NOT TRUE THEN
    RAISE EXCEPTION 'TEST: boss % sztuczne zwycięstwo nie powiodło się',boss_id; END IF;
  SELECT count(*) INTO reward_count FROM public.ashen_expedition_rewards
    WHERE expedition_id=eid AND user_id=v_user;
  SELECT count(*) INTO badge_count FROM public.ashen_boss_badges
    WHERE first_expedition_id=eid AND user_id=v_user;
  IF reward_count<>1 OR badge_count<>1 THEN
    RAISE EXCEPTION 'TEST: boss %, nagród %, odznak %',boss_id,reward_count,badge_count; END IF;
  SELECT highest_unlocked INTO changed_unlock FROM public.ashen_clan_progress
    WHERE clan_id=v_clan;
  IF changed_unlock<least(20,boss_id+1) THEN
    RAISE EXCEPTION 'TEST: boss % nie odblokował kolejnego',boss_id; END IF;
  RAISE NOTICE 'ASHEN victory: boss %, one reward, one badge, unlock %',
    boss_id, changed_unlock;
 END LOOP;
END $audit$;
-- Bezwzględnie usuwa testowe ekspedycje, odznaki, nagrody i postępy.
ROLLBACK;
