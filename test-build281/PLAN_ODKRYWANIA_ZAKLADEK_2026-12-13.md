# ASHEN — odkrywanie zakładek zgodnie z fabułą (USTALENIA I OTWARTE DECYZJE)
Stan: 13 grudnia 2026. **Zatwierdzono odblokowywanie zaplecza Ostoi po pierwszym zwycięstwie w Starciach, w ustalonej kolejności i we własnym tempie gracza. Mechanizm działa na gałęzi roboczej; wymaga testów przed publikacją.**

## Zatwierdzone
- Prolog i początek gry są bardziej fabularne niż dalsza rozgrywka.
- Samouczek można przejść lub pominąć — pominięcie nie pomija fabuły.
- Znane zakładki pozostają dostępne; gracz może w nich rozwijać się bez limitu narzuconego instrukcją.
- Po zakończeniu **pierwszej wyprawy niezależnie od wyniku** odkrywa się pierwszy trop Karela i odblokowują Starcia. Scena ma pojawić się po obejrzeniu raportu.
- Pierwsze zwycięstwo w Starciach odkrywa wydarzenie fabularne i Kronikę.
- Kolejne wydarzenia główne nie powinny zmuszać do obowiązkowego czytania; zapisywać je w Kronice.

## Zatwierdzone 13 grudnia — WARIANT C
- **Magazyn, Kryjówka, Warsztat i Handlarze odblokowują się osobno** poprzez własne krótkie wydarzenia fabularne w Ostoi.
- **Zatwierdzona kolejność: Magazyn → Kryjówka → Warsztat → Handlarze.** Start: po pierwszym zwycięstwie w Starciach. **Zatwierdzony wariant A (tempo): gracz odkrywa zaplecze we własnym tempie, odwiedzając kolejne miejsca.** Każde następne miejsce odblokowuje się po poznaniu sceny poprzedniego miejsca, bez wymogu kolejnych walk, limitu czasu ani automatycznego przechodzenia dalej.
- Każde wydarzenie ma uzasadniać pojawienie się nowej funkcji; zakładka staje się dostępna po spełnieniu zatwierdzonego kamienia milowego.
- Scena nie może powtarzać się po odświeżeniu; odkrycie ma zapisywać się w postępie postaci i być dostępne w Kronice.
- Gracz może pominąć instrukcję korzystania z funkcji, ale nie omijać wymagań fabularnych; wcześniejsze zakładki pozostają dostępne.
- Krótka narracja pierwszego rozdziału jest rozbudowana, później samouczki ograniczamy do minimum.

## Brak decyzji — nie wdrażać bez akceptacji
- Fabularne teksty czterech krótkich scen Ostoi są **robocze do oceny** (w pliku `ashen-story-milestones.js`); zasada ich uruchamiania na pierwszej wizycie została zatwierdzona. Brak dodatkowych progów poziomu i walk.
- Docelowe progi pozostałych systemów (Towarzysze, Transport, PvP, Frakcje, Ekspedycje, Anomalie).
- Nie blokować istniejących postaci testowych według nieustalonych zasad.

## Wymagania implementacyjne
- Rozróżnić flagi: postęp fabuły, dostępność zakładki, obejrzany/pominięty samouczek, poziom postaci i właściwe warunki danej mechaniki.
- Postęp fabularny ma być idempotentny i zapisywany. Nie przyznawać łupu lub doświadczenia za sam dialog.
- Wcześniejsze zakładki pozostają dostępne. Nowe sceny nie blokują standardowych aktywności bardziej niż to konieczne.
- Wyjątki: istniejący profil testowy / migracja zapisu wymagają osobnego sprawdzenia.
- Bramki czterech zakładek wdrożono na gałęzi testowej; nie publikować bez sprawdzenia nowego profilu, historii i migracji istniejących postaci.

## Weryfikacja robocza — 13 grudnia 2026
- Wykonano test automatu stanów na funkcjach wyodrębnionych **bez zmian** z aktualnej gałęzi GitHub: początek bez Starć; zakończenie pierwszej wyprawy otwiera Starcia; pierwsze zwycięstwo odblokowuje Kronikę; każde z czterech miejsc Ostoi odblokowuje się po odczytaniu poprzedniej sceny.
- Zweryfikowano jednorazowe dodanie każdej sceny, jej kolejkę oraz zapis stanu; 4 zdarzenia Ostoi zapisują stan oddzielnie.
- Sprawdzono składnię całego `js/game.js` oraz `js/ashen-story-milestones.js` kompilatorem JavaScript — bez błędów składni.
- Sprawdzono w kodzie bezwarunkowe wywołanie odkrycia po ukończeniu pierwszej wyprawy (zwycięstwo i porażka) oraz zachowanie wcześniejszego pełnego dostępu w profilach testowych.
- **To nie jest test E2E w przeglądarce.** Nie potwierdzono jeszcze prawidłowej widoczności okien na mobile, współpracy z rzeczywistym zapisem Supabase, przewijania ani kompletnego przejścia nową postacią. Nie publikować na `main` przed tym testem.

## Poprawki po rzeczywistych zrzutach z testu (13 grudnia 2026)
- Zgłoszenie: tekst przewodnika nachodził na powielane poziome belki ramki. Poprawiono tło: graficzna faktura zostaje subtelnie pod spodem, tekst i elementy dialogu nie dzielą niepowiązanych belek.
- Zgłoszenie: po pierwszej zakończonej wyprawie krok 5/7 powracał przy ponownym wejściu. Po pierwszym rozliczeniu wyprawy zamykamy jej instrukcję; starszy zapis jest naprawiany na podstawie `storyScenes.unlocked.mission_first`.
- Zgłoszenie: po Starciach i Kronice Magazyn pozostawał zamknięty. Po pierwszym zwycięstwie Magazyn jest dostępny natychmiast; dopiero Kryjówka/Warsztat/Handlarze wymagają zapoznania się z poprzednią sceną.
- Ponownie przeszły `tests/test-onboarding.cjs` i `tests/test-story-milestones.cjs` oraz kontrola składni JS (weryfikacja kodu, nie pełen test wizualny).
- Podgląd nowej wersji: `test-build281/index-samouczek-v2.html` na gałęzi `feature/tutorial-odkrywanie-v4`, offline. Nie publikowano na `main`.
