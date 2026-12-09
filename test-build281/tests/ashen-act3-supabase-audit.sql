-- ASHEN — test regresyjny katalogu ekspedycji 1–18.
-- Wyłącznie SELECT; nie wykonuje walk, nie zakłada wypraw, nie modyfikuje zapisów.
-- Uruchamiać w projekcie Supabase ASHEN (nie ALLADYN).
WITH bosses AS (
  SELECT n AS id,
         public.ashen_expedition_boss(n) AS boss,
         public.ashen_expedition_limits(n) AS lim
  FROM generate_series(1,18) AS n
),
checks AS (
  SELECT id,
         boss->>'name' AS name,
         jsonb_array_length(boss->'enemies') AS enemy_count,
         (lim->>'max_levels')::integer AS max_levels,
         (lim->>'cost')::integer AS cost,
         (boss->>'min_players')::integer AS min_players,
         (boss->>'max_players')::integer AS max_players,
         (SELECT bool_and(
            (enemy->>'hp')::integer > 0
            AND (enemy->>'armor')::integer >= 0
            AND (enemy->>'acc')::integer >= 0
            AND jsonb_array_length(enemy->'attacks') > 0
          ) FROM jsonb_array_elements(boss->'enemies') enemy) AS stat_ok
  FROM bosses
)
SELECT id, name, enemy_count, max_levels, cost,
       (name <> 'Nieznany boss'
        AND enemy_count BETWEEN 1 AND 3
        AND min_players BETWEEN 1 AND max_players
        AND max_players <= 5
        AND max_levels > 0
        AND cost > 0
        AND coalesce(stat_ok,false)
        AND (id <= 12 OR (id BETWEEN 13 AND 18
             AND enemy_count = CASE id WHEN 13 THEN 2 WHEN 14 THEN 2 WHEN 15 THEN 1 WHEN 16 THEN 3 WHEN 17 THEN 1 ELSE 1 END))
       ) AS passed
FROM checks
ORDER BY id;

-- Status faktycznego przetestowania walk.
SELECT
 (SELECT count(*) FROM public.ashen_clan_expeditions WHERE boss_id BETWEEN 13 AND 18) AS act3_total_runs,
 (SELECT count(*) FROM public.ashen_clan_expeditions WHERE boss_id BETWEEN 13 AND 18 AND status='resolved') AS act3_resolved_runs,
 (SELECT max(highest_unlocked) FROM public.ashen_clan_progress) AS highest_unlocked;
