-- V27.3: wallet-only revision continuity; fail closed at deadline; idempotent refund.
CREATE SCHEMA IF NOT EXISTS ashen_expedition_private;
REVOKE ALL ON SCHEMA ashen_expedition_private FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION ashen_expedition_private.cancel_missing_snapshot_v273(p_expedition bigint)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path TO '' AS $$
DECLARE x public.ashen_clan_expeditions%rowtype;
        s public.ashen_cloud_saves%rowtype; pay record; k text; amount bigint; balance bigint;
        ns jsonb; rev bigint; why text; refund jsonb := '{}'::jsonb;
BEGIN
 IF session_user NOT IN ('postgres','supabase_admin') THEN RAISE EXCEPTION 'Server only'; END IF;
 SELECT * INTO x FROM public.ashen_clan_expeditions WHERE id=p_expedition FOR UPDATE;
 IF NOT FOUND OR x.status<>'forming' OR x.starts_at IS NULL OR now()<x.starts_at THEN RETURN false; END IF;
 IF EXISTS(SELECT 1 FROM public.ashen_expedition_roster_locks WHERE expedition_id=x.id AND status='ready') THEN RETURN false; END IF;
 IF EXISTS(SELECT 1 FROM public.ashen_expedition_rewards WHERE expedition_id=x.id) OR x.result IS NOT NULL OR x.launched_at IS NOT NULL THEN
  RAISE EXCEPTION 'Niejednoznaczny stan ekspedycji, nie anulowano';
 END IF;
 SELECT error_reason INTO why FROM public.ashen_expedition_roster_locks WHERE expedition_id=x.id;
 FOR pay IN SELECT prepared_by,
  sum(CASE WHEN support='technical' THEN 40 ELSE 0 END) scrap,
  sum(CASE WHEN support='technical' THEN 14 ELSE 0 END) czesci,
  sum(CASE WHEN support='rations' THEN 20 ELSE 0 END) food,
  sum(CASE WHEN support='rations' THEN 12 WHEN support='medical' THEN 6 ELSE 0 END) water,
  sum(CASE WHEN support='medical' THEN 15 ELSE 0 END) medical
  FROM public.ashen_faction_expedition_supplies
  WHERE expedition_id=x.id AND paid_privately IS TRUE GROUP BY prepared_by ORDER BY prepared_by
 LOOP
  SELECT * INTO s FROM public.ashen_cloud_saves WHERE user_id=pay.prepared_by FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Brak zapisu do zwrotu kosztów'; END IF;
  ns:=s.save_data;
  FOREACH k IN ARRAY ARRAY['scrap','czesci','food','water','medical'] LOOP
   amount:=CASE k WHEN 'scrap' THEN pay.scrap WHEN 'czesci' THEN pay.czesci WHEN 'food' THEN pay.food WHEN 'water' THEN pay.water ELSE pay.medical END;
   IF amount=0 THEN CONTINUE; END IF;
   IF k='scrap' THEN
    IF jsonb_typeof(ns->k) IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Nieprawidłowy stan zasobów'; END IF;
    balance:=(ns->>k)::bigint; IF balance<0 THEN RAISE EXCEPTION 'Nieprawidłowy stan zasobów'; END IF;
    ns:=jsonb_set(ns,ARRAY[k],to_jsonb(balance+amount),false);
   ELSE
    IF jsonb_typeof(ns#>ARRAY['materials',k]) IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Nieprawidłowy stan zasobów'; END IF;
    balance:=(ns#>>ARRAY['materials',k])::bigint; IF balance<0 THEN RAISE EXCEPTION 'Nieprawidłowy stan zasobów'; END IF;
    ns:=jsonb_set(ns,ARRAY['materials',k],to_jsonb(balance+amount),false);
   END IF;
   refund:=jsonb_set(refund,ARRAY[k],to_jsonb(coalesce((refund->>k)::bigint,0)+amount),true);
  END LOOP;
  UPDATE public.ashen_cloud_saves SET save_data=ns WHERE user_id=pay.prepared_by RETURNING revision INTO rev;
  -- Carry forward only a snapshot that was valid immediately before the wallet change.
  UPDATE public.ashen_expedition_profiles SET cloud_revision=rev
    WHERE user_id=pay.prepared_by AND cloud_revision=s.revision AND name=s.character_name AND level=s.character_level;
 END LOOP;
 UPDATE public.ashen_clan_expeditions SET status='cancelled',
  result=jsonb_build_object('technical_cancel',true,'reason',coalesce(why,'Brak migawki przed rozpoczęciem'),'refund',refund,'cancelled_at',now())
  WHERE id=x.id;
 INSERT INTO public.ashen_expedition_notices(expedition_id,recipient_id,subject,body)
 SELECT x.id,m.user_id,'Ekspedycja anulowana technicznie #'||x.id,
  'Nie utworzono kompletnej migawki sprzętu przed startem. Nie rozegrano walki, nie przyznano nagród ani porażki. Wyposażenie odblokowano. '||
  CASE WHEN EXISTS(SELECT 1 FROM public.ashen_faction_expedition_supplies f WHERE f.expedition_id=x.id AND f.prepared_by=m.user_id AND f.paid_privately)
    THEN 'Koszt przygotowań zwrócono do zapisu w chmurze. Przed dalszą grą porównaj zapisy w Koncie online.' ELSE 'Możesz kontynuować grę.' END
 FROM public.ashen_clan_expedition_members m WHERE m.expedition_id=x.id
 ON CONFLICT(expedition_id,recipient_id) DO NOTHING;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION ashen_expedition_private.cancel_missing_snapshot_v273(bigint) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.ashen_expedition_create_prepared(p_boss integer, p_supports text[] DEFAULT ARRAY[]::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); cid bigint; e_id bigint; s public.ashen_cloud_saves%rowtype;
 b public.ashen_faction_bases%rowtype; kind text; lvl integer;
 cs bigint:=0; cp bigint:=0; cf bigint:=0; cw bigint:=0; cm bigint:=0;
 ns jsonb; balance bigint; needed bigint; next_rev bigint;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Zaloguj się.'; END IF;
 SELECT clan_id INTO cid FROM public.ashen_clan_members WHERE user_id=u;
 IF cid IS NULL THEN RAISE EXCEPTION 'Nie należysz do frakcji.'; END IF;
 IF p_supports IS NULL OR cardinality(p_supports)>3 THEN RAISE EXCEPTION 'Niepoprawny zestaw wsparcia.'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(p_supports) x WHERE x IS NULL OR x NOT IN ('rations','medical','technical')) THEN RAISE EXCEPTION 'Nieznane wsparcie.'; END IF;
 IF (SELECT count(DISTINCT x) FROM unnest(p_supports) x)<>cardinality(p_supports) THEN RAISE EXCEPTION 'Wsparcie nie może się powtarzać.'; END IF;
 -- Lock zapisu najpierw, zgodnie z transakcjami wplat do bazy.
 SELECT * INTO s FROM public.ashen_cloud_saves WHERE user_id=u FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Najpierw wyślij postać do chmury.'; END IF;
 IF cardinality(p_supports)>0 AND (
   SELECT count(*) FROM (SELECT 'scrap' AS kind UNION ALL SELECT 'czesci' UNION ALL SELECT 'food' UNION ALL SELECT 'water' UNION ALL SELECT 'medical') q
   WHERE (q.kind='scrap' AND jsonb_typeof(s.save_data->'scrap')<>'number') OR
   (q.kind<>'scrap' AND jsonb_typeof(s.save_data#>ARRAY['materials',q.kind])<>'number')
 )>0 THEN RAISE EXCEPTION 'Zapis postaci nie zawiera pełnych danych surowców. Zsynchronizuj postać.'; END IF;
 SELECT * INTO b FROM public.ashen_faction_bases WHERE clan_id=cid;
 IF NOT FOUND THEN RAISE EXCEPTION 'Najpierw otwórz bazę frakcji.'; END IF;
 FOREACH kind IN ARRAY p_supports LOOP
  IF kind='rations' THEN lvl:=b.kitchen_level;cf:=cf+20;cw:=cw+12;
  ELSIF kind='medical' THEN lvl:=b.clinic_level;cm:=cm+15;cw:=cw+6;
  ELSE lvl:=b.workshop_level;cs:=cs+40;cp:=cp+14; END IF;
  IF lvl<1 THEN RAISE EXCEPTION 'Najpierw rozbuduj budynek wymagany dla wsparcia %.',kind; END IF;
 END LOOP;
 ns:=s.save_data;
 FOREACH kind IN ARRAY ARRAY['scrap','czesci','food','water','medical'] LOOP
  needed:=CASE kind WHEN 'scrap' THEN cs WHEN 'czesci' THEN cp WHEN 'food' THEN cf WHEN 'water' THEN cw ELSE cm END;
  IF needed<=0 THEN CONTINUE; END IF;
  IF kind='scrap' THEN balance:=(ns->>'scrap')::bigint;
  ELSE balance:=(ns#>>ARRAY['materials',kind])::bigint; END IF;
  IF balance<needed OR balance<0 THEN RAISE EXCEPTION 'Za mało prywatnych zasobów: % (potrzeba %).',kind,needed; END IF;
  IF kind='scrap' THEN ns:=jsonb_set(ns,'{scrap}',to_jsonb(balance-needed),true);
  ELSE ns:=jsonb_set(ns,ARRAY['materials',kind],to_jsonb(balance-needed),true); END IF;
 END LOOP;
 -- Serwerowa funkcja tworzenia egzekwuje limit ekspedycji, sklad i poziom.
 e_id:=public.ashen_expedition_create(p_boss);
 IF cardinality(p_supports)>0 THEN
  UPDATE public.ashen_cloud_saves SET save_data=ns WHERE user_id=u RETURNING revision INTO next_rev;
  -- Only wallet fields changed. The previously validated snapshot remains valid.
  UPDATE public.ashen_expedition_profiles SET cloud_revision=next_rev
   WHERE user_id=u AND cloud_revision=s.revision AND name=s.character_name AND level=s.character_level;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profil bojowy nie odpowiada opłaconemu zapisowi.'; END IF;
  FOREACH kind IN ARRAY p_supports LOOP
   lvl:=CASE kind WHEN 'rations' THEN b.kitchen_level WHEN 'medical' THEN b.clinic_level ELSE b.workshop_level END;
   INSERT INTO public.ashen_faction_expedition_supplies(expedition_id,clan_id,support,level,prepared_by)
   VALUES(e_id,cid,kind,lvl,u);
   UPDATE public.ashen_faction_expedition_supplies SET paid_privately=true WHERE expedition_id=e_id AND support=kind;
  END LOOP;
 END IF;
 RETURN jsonb_build_object('expedition_id',e_id,'cost',jsonb_build_object('scrap',cs,'czesci',cp,'food',cf,'water',cw,'medical',cm),'supports',to_jsonb(p_supports));
END $function$
;
CREATE OR REPLACE FUNCTION public.ashen_expedition_process_due()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE e record; n integer:=0;
BEGIN
 IF session_user NOT IN ('postgres','supabase_admin') THEN RAISE EXCEPTION 'Dostęp wyłącznie dla harmonogramu serwera.'; END IF;
 FOR e IN SELECT id FROM public.ashen_clan_expeditions
          WHERE status='forming' AND starts_at-interval '5 minutes'<=now()
          ORDER BY starts_at,id LIMIT 100
 LOOP
  BEGIN
   PERFORM public.ashen_expedition_freeze_internal(e.id);
  EXCEPTION WHEN OTHERS THEN
   RAISE WARNING 'ASHEN lock %: %',e.id,SQLERRM;
  END;
 END LOOP;
 FOR e IN SELECT id FROM public.ashen_clan_expeditions
          WHERE status='forming' AND starts_at<=now() ORDER BY starts_at,id LIMIT 100
 LOOP
  BEGIN
   IF NOT EXISTS(SELECT 1 FROM public.ashen_expedition_roster_locks l
                 WHERE l.expedition_id=e.id AND l.status='ready') THEN
    PERFORM ashen_expedition_private.cancel_missing_snapshot_v273(e.id);
    CONTINUE;
   END IF;
   PERFORM public.ashen_expedition_resolve_internal(e.id,true);
   n:=n+1;
  EXCEPTION WHEN OTHERS THEN
   RAISE WARNING 'ASHEN auto expedition %: %',e.id,SQLERRM;
  END;
 END LOOP;
 RETURN n;
END $function$
;

