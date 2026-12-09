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

## Test cyklu ekspedycji 13–18 — wykonany w transakcji ROLLBACK
- Wykonano sześć pełnych przejść przez **rekrutację → 5-minutową blokadę → utrwalenie migawki → rozstrzygnięcie → raport**, korzystając z istniejącego profilu bojowego. Każdy boss 13–18 zakończył się statusem `resolved` i poprawnym formatem raportu.
- Pierwsze uruchomienie z próbą rekrutacji podczas pięciominutowej blokady zostało słusznie odrzucone błędem `SKLAD_EKSPEDYCJI_ZABLOKOWANY`; test dostosowano do prawidłowej kolejności.
- Dodatkowo wykonano sześć **sztucznych zwycięstw** ze wzmocnioną kopią migawki **wewnątrz transakcji** (bez zmiany profilu postaci): każdy boss 13–18 przyznał dokładnie **jedną nagrodę, jedną odznakę organizatora** i zwiększył próg odblokowania.
- Wykonano `ROLLBACK`; ponowna kontrola potwierdziła **0 utworzonych na stałe wypraw Aktu III oraz 0 aktywnych wypraw**.
- Skrypt do powtarzania testu: `tests/ashen-act3-cycle-rollback.sql`. Test może zwiększyć sam licznik sekwencji identyfikatorów — to nie są nowe rekordy.
- Test nie mierzy uczciwości balansu, ponieważ ścieżka zwycięstwa używa syntetycznych atrybutów. Nie zastępuje end-to-end rzeczywistej ekspedycji o pełnej godzinie.
- Harmonogram `pg_cron` jest aktywny: zadanie `ashen-expeditions-v032` uruchamia `public.ashen_expedition_process_due()` **co minutę**, a osiem ostatnich sprawdzonych wykonań ma status `succeeded` (9.12.2026, 20:16–20:23 UTC). Dowodzi to działania schedulera, ale nie potwierdza jeszcze rozstrzygnięcia rzeczywistej ekspedycji Aktu III.

## Ograniczenia i następne kroki
- W momencie kontroli **brak utworzonych ekspedycji 13–18**; liczba rozstrzygniętych walk Aktu III = **0**.
- Najwyższy zapisany próg frakcji: `highest_unlocked = 12`. Żeby legalnie odblokować 13, należy pokonać bossa 12 (bez zmiany progresji testowych danych).
- **Zrealizowano** testy serwerowego rozstrzygnięcia, migawki, raportów i wygranych nagród; **nie wykonano** end-to-end przeglądarkowego testu, dokładnego harmonogramu CRON ani realistycznego wieloosobowego balansu.
- Bieżąca funkcja `ashen_expedition_award_victory` rozróżnia bossów 1–3; dla 4–18 stosuje wspólny wariant nagród, bez unikalnych przedmiotów. Jest to **otwarta kwestia projektowa**, której nie zmieniamy podczas testowania kodu walki.
- Serwerowe czasy zbiórki i pula zasobów pozostają według dotychczasowych funkcji; skalowanie balansu jest osobnym zadaniem.
- Wykonane testy SQL nie modyfikowały kont, postaci, nagród ani istniejących walk.

## Następny pakiet prac
1. Harmonogram CRON sprawdzony i aktywny; pozostał test rzeczywistego rozstrzygnięcia jednej ekspedycji Aktu III i UI przeglądarkowego.
2. Przeprowadzić legalną ekspedycję bossa 13 po zdobyciu wymaganego postępu; bez sztucznego odblokowywania frakcji.
3. Zaprojektować osobne łupy, unikatowe przedmioty i balans Aktu III; obecny system daje bossom 13–18 ogólne nagrody.
