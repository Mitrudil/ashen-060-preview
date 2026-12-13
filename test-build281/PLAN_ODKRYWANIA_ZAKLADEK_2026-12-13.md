# ASHEN — odkrywanie zakładek zgodnie z fabułą (PROJEKT DO ZATWIERDZENIA)
Stan: 13 grudnia 2026. **Ten plik nie zatwierdza nowych bramek i nie zmienia mechanik.**

## Zatwierdzone
- Prolog i początek gry są bardziej fabularne niż dalsza rozgrywka.
- Samouczek można przejść lub pominąć — pominięcie nie pomija fabuły.
- Znane zakładki pozostają dostępne; gracz może w nich rozwijać się bez limitu narzuconego instrukcją.
- Po zakończeniu **pierwszej wyprawy niezależnie od wyniku** odkrywa się pierwszy trop Karela i odblokowują Starcia. Scena ma pojawić się po obejrzeniu raportu.
- Pierwsze zwycięstwo w Starciach odkrywa wydarzenie fabularne i Kronikę.
- Kolejne wydarzenia główne nie powinny zmuszać do obowiązkowego czytania; zapisywać je w Kronice.

## Zaproponowana dalsza kolejność (niezatwierdzona)
**Wariant 1 — Ostoja po Starciach:** po pierwszym zwycięstwie udostępnić pakiet codziennych funkcji: Magazyn, Kryjówka, Warsztat, Handlarze; przy osiąganiu poziomów stopniowo Towarzysze i Transport. PvP, Frakcje, Ekspedycje i Anomalie odsłaniać dopiero przez fabularne lub mechaniczne osiągnięcia.
**Wariant 2 — Ostoja przed Starciami:** po pierwszej wyprawie udostępnić Magazyn, Kryjówkę, Warsztat i Handlarzy równolegle do Starć, zachowując Kronikę i systemy walki/grup jako kolejne odkrycia.
**Wariant 3 — drobne kroki:** każdą zakładkę otwierać osobnym tropem lub kamieniem milowym. Najbardziej fabularny wariant, lecz ryzyko sztucznego wydłużenia wprowadzenia.

## Brak decyzji
- Czy po pierwszym Starciu odblokować cały pakiet podstawowych usług Ostoi czy dopiero później?
- Czy samouczek funkcji pomocniczej ma mieć krótki fabularny dialog, czy tylko podświetlany opis UI?
- Nie ustalono zatwierdzonych poziomów ani tropów odblokowania wszystkich systemów. Nie wpisywać progów na oko.

## Wymagania implementacyjne
- Rozróżnić flagi: postęp fabuły, dostępność zakładki, obejrzany/pominięty samouczek, poziom postaci i właściwe warunki danej mechaniki.
- Postęp fabularny ma być idempotentny i zapisywany. Nie przyznawać łupu lub doświadczenia za sam dialog.
- Wcześniejsze zakładki pozostają dostępne. Nowe sceny nie blokują standardowych aktywności bardziej niż to konieczne.
- Wyjątki: istniejący profil testowy / migracja zapisu wymagają osobnego sprawdzenia.
- Po zatwierdzeniu kolejności: dopiero wtedy wdrożyć bramki do gry. Nie traktować powyższych wariantów jako kodu produkcyjnego.
