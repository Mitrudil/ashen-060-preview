# ASHEN — Akt III: kontrola implementacji serwera (9 grudnia 2026)

## Weryfikacja wykonana
- Kontrola bezpośrednio w projekcie **ASHEN** na Supabase.
- 18 bossów 1–18 posiada definicje (brak „Nieznany boss”).
- Bossowie 13–18: właściwa liczba przeciwników **2, 2, 1, 3, 1, 1**.
- Statystyki przeciwników: dodatnie HP, nieujemny pancerz i skonfigurowane ataki.
- Limity sum poziomów: **270, 295, 325, 355, 385, 420** (robocze).
- Funkcja `ashen_expedition_state` pobiera bossów do ID 18.
- Funkcja `ashen_expedition_create` akceptuje zakres bossów 1–18 (przy zachowaniu progresji frakcji).
- Boss 12 nadal pozostaje Marszałkiem Bezprawia, boss 18 to Architekt Izolacji.
- Katalog testowy: `tests/ashen-act3-supabase-audit.sql` (tylko odczyt).

## Granice tego testu — nie mylić z ukończonym testem walk
- W momencie kontroli **brak utworzonych ekspedycji 13–18**; liczba rozstrzygniętych walk Aktu III = **0**.
- Najwyższy zapisany próg frakcji: `highest_unlocked = 12`. Żeby legalnie odblokować 13, należy pokonać bossa 12 (bez zmiany progresji testowych danych).
- **Nie wykonano** symulacji prawdziwego rozstrzygnięcia ekspedycji 13–18, próby 5-minutowej blokady ekwipunku, automatycznego harmonogramu ani testów raportów i nagród dla Aktu III.
- Bieżąca funkcja `ashen_expedition_award_victory` rozróżnia bossów 1–3; dla 4–18 stosuje wspólny wariant nagród, bez unikalnych przedmiotów. Jest to **otwarta kwestia projektowa**, której nie zmieniamy podczas testowania kodu walki.
- Serwerowe czasy zbiórki i pula zasobów pozostają według dotychczasowych funkcji; skalowanie balansu jest osobnym zadaniem.
- Wykonane testy SQL nie modyfikowały kont, postaci, nagród ani istniejących walk.

## Następny pakiet prac
1. Opracować odizolowany scenariusz testowy, który **nie narusza zapisów produkcyjnych** i sprawdza zamrożenie składu, rozstrzygnięcie i raport 13–18.
2. Przeprowadzić jeden legalny test bossa 13 po odblokowaniu; nie przyznawać automatycznie poziomów/wygranych.
3. Po potwierdzeniu przebiegu rozgrywki zaplanować osobne łupy i balans Aktu III.
