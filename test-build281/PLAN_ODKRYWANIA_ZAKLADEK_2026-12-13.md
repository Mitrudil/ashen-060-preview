# ASHEN — odkrywanie zakładek zgodnie z fabułą (USTALENIA I OTWARTE DECYZJE)
Stan: 13 grudnia 2026. **Zatwierdzono indywidualne odblokowywanie zaplecza Ostoi, ale ustaloną kolejność i start po pierwszym zwycięstwie Starć; bez wymyślania dodatkowych progów poziomu. Zmiana dokumentacyjna, bez wdrażania arbitralnych progów w kodzie.**

## Zatwierdzone
- Prolog i początek gry są bardziej fabularne niż dalsza rozgrywka.
- Samouczek można przejść lub pominąć — pominięcie nie pomija fabuły.
- Znane zakładki pozostają dostępne; gracz może w nich rozwijać się bez limitu narzuconego instrukcją.
- Po zakończeniu **pierwszej wyprawy niezależnie od wyniku** odkrywa się pierwszy trop Karela i odblokowują Starcia. Scena ma pojawić się po obejrzeniu raportu.
- Pierwsze zwycięstwo w Starciach odkrywa wydarzenie fabularne i Kronikę.
- Kolejne wydarzenia główne nie powinny zmuszać do obowiązkowego czytania; zapisywać je w Kronice.

## Zatwierdzone 13 grudnia — WARIANT C
- **Magazyn, Kryjówka, Warsztat i Handlarze odblokowują się osobno** poprzez własne krótkie wydarzenia fabularne w Ostoi.
- **Zatwierdzona kolejność: Magazyn → Kryjówka → Warsztat → Handlarze.** Start: po pierwszym zwycięstwie w Starciach. Każde następne wydarzenie staje się dostępne po zapoznaniu się z poprzednim — bez wymogu kolejnych walk ani limitu czasu.
- Każde wydarzenie ma uzasadniać pojawienie się nowej funkcji; zakładka staje się dostępna po spełnieniu zatwierdzonego kamienia milowego.
- Scena nie może powtarzać się po odświeżeniu; odkrycie ma zapisywać się w postępie postaci i być dostępne w Kronice.
- Gracz może pominąć instrukcję korzystania z funkcji, ale nie omijać wymagań fabularnych; wcześniejsze zakładki pozostają dostępne.
- Krótka narracja pierwszego rozdziału jest rozbudowana, później samouczki ograniczamy do minimum.

## Brak decyzji — nie wdrażać bez akceptacji
- Fabularne teksty czterech krótkich scen Ostoi są **robocze do oceny** (w pliku `ashen-story-milestones.js`); obecny prototyp otwiera kolejną zakładkę po przeczytaniu sceny na pierwszej wizycie w poprzedniej. Brak dodatkowych progów poziomu i walk.
- Docelowe progi pozostałych systemów (Towarzysze, Transport, PvP, Frakcje, Ekspedycje, Anomalie).
- Nie blokować istniejących postaci testowych według nieustalonych zasad.

## Wymagania implementacyjne
- Rozróżnić flagi: postęp fabuły, dostępność zakładki, obejrzany/pominięty samouczek, poziom postaci i właściwe warunki danej mechaniki.
- Postęp fabularny ma być idempotentny i zapisywany. Nie przyznawać łupu lub doświadczenia za sam dialog.
- Wcześniejsze zakładki pozostają dostępne. Nowe sceny nie blokują standardowych aktywności bardziej niż to konieczne.
- Wyjątki: istniejący profil testowy / migracja zapisu wymagają osobnego sprawdzenia.
- Bramki czterech zakładek wdrożono na gałęzi testowej; nie publikować bez sprawdzenia nowego profilu, historii i migracji istniejących postaci.
