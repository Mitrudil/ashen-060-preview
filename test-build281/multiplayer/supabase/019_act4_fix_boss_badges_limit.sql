-- ASHEN Akt IV: odznaki dla bossów 21–24 (i przyszłego Aktu V 25–30).
-- Dotychczasowy CHECK <= 20 powodował wycofanie zwycięskiej walki.
ALTER TABLE public.ashen_boss_badges DROP CONSTRAINT ashen_boss_badges_boss_id_check;
ALTER TABLE public.ashen_boss_badges ADD CONSTRAINT ashen_boss_badges_boss_id_check CHECK (boss_id BETWEEN 1 AND 30);
