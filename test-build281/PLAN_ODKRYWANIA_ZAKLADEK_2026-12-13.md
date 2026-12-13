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

## Poprawki po zrzutach samouczka V3 — raporty, Ekwipunek, Starcia, Wiadomości
- **Wyprawy:** przy pierwszym wyświetleniu świeżego raportu przewiń do początku sekcji, aby gracz zobaczył opis wyniku i znalezione przedmioty, nie jej dół. Nie przewijaj przy każdym renderze już otwartego raportu.
- **Ekwipunek:** ukończenie instrukcji wyposażenia zapisuje `tutorial.guides.inventory`; starsze profile, które już rozpoczęły wyprawę, naprawiają brakującą flagę przy powrocie do Ekwipunku. Nie powtarzaj samouczka tej zakładki.
- **Starcia:** przy pierwszym wejściu podświetl prawdziwy przycisk walki etapu 1; po kliknięciu zapisz `tutorial.guides.arena`, bez wymogu zwycięstwa. Pozostaw powroty do Wypraw bez blokady.
- **Wiadomości:** nowa decyzja robocza po analizie zawartości — udostępnij zakładkę po pierwszej zakończonej wyprawie. Są w niej wiadomości prywatne, powiadomienia PvP i raporty **ekspedycji frakcyjnych**, nie raporty zwykłych wypraw. W podglądzie offline pokaż wyjaśnienie zamiast pustego ekranu ładowania online.
- Pozostałe moduły po Handlarzach wymagają przyszłego projektu warunków odblokowania. Nie znosić blokad samowolnie.
- Podgląd: `test-build281/index-samouczek-v4.html` na gałęzi `feature/tutorial-odkrywanie-v4` (offline). Testy statyczne i automatu stanów przeszły; test wizualny tej wersji w przeglądarce nadal przed nami.

## Zatwierdzona kolejność kolejnych systemów (13 grudnia 2026)
- **Transport → Towarzysze** (wybrany wariant B). W podglądzie po odkryciu Handlarzy gracz może w dowolnym momencie wejść do Transportu; przeczytanie jego krótkiej sceny odblokowuje Towarzyszy. Wcześniejsze miejsca pozostają dostępne. Nie potrzeba dodatkowego Starcia, poziomu ani wymuszonej sekwencji.
- To **kolejność zapoznawania się z systemami**, a nie zniesienie wymagań mechanik: pierwsze zwierzę od poziomu 1 (kot), pierwszy pojazd od poziomu 5 (rower). Wyższe gatunki i pojazdy zachowują dotychczasowe progi.
- Dwa krótkie teksty w `ashen-story-milestones.js` są robocze i docelowo mogą zostać zastąpione scenami graficznymi.
- Wdrożenie tylko na gałęzi `feature/tutorial-odkrywanie-v4`, bez publikacji.

## Zatwierdzony ciąg kolejnych zakładek — 13 grudnia 2026
- **Wariant A: Strefa Anomalii → PvP → Frakcje → Ekspedycje**, po Transport i Towarzysze.
- Każde miejsce ma własny, jednorazowy wpis fabularny uruchamiany przy pierwszej wizycie. Czytanie sceny otwiera kolejny moduł; wcześniej znane moduły pozostają dostępne. Nie wymuszamy natychmiastowego przejścia całego samouczka.
- Odkrycie zakładki nie zmienia mechanicznych warunków dostępu do zawartości (rezonator i regiony, walka online, członkostwo we frakcji, ekspedycje), nie przyznaje zasobów ani nie zmienia balansu.
- Robocze sceny mają identyfikatory: `odkrycie_anomalii`, `odkrycie_pvp`, `odkrycie_frakcji`, `odkrycie_ekspedycji`. Do późniejszego zastąpienia grafiką fabularną/komiksem.
- Podgląd offline nie umożliwi rzeczywistych walk PvP ani działań frakcji i ekspedycji. Te wymagają osobnego testu z Supabase. Nie publikować wersji na `main` bez kontroli w przeglądarce.

## Poprawka sekwencji pierwszej wyprawy — podgląd V7
- Zgłoszenie wizualne: po kroku 4/7 gracz nie widział 5/7, potem pojawiało się 6/7; pierwszy trop pojawiał się dopiero po ręcznym zamknięciu raportu.
- Naprawa: 5/7 (kliknięcie podświetlonej pierwszej Wyprawy) jest pokazywane niezależnie od wcześniejszej flagi `guides.missions`, jeśli wyprawa nie została jeszcze uruchomiona.
- 6/7 opisuje wyprawę w toku. Po pierwszym rozstrzygnięciu (wynik dowolny) scena `mission_first` pokazuje się **bez wymagania** zamknięcia raportu.
- 7/7 pojawia się po scenie i wskazuje część raportu z przedmiotami. Potwierdzenie kończy samouczek wprowadzający; usunięto wymuszony, podwójnie numerowany krok 7/7 w Ekwipunku. Gracz nadal może wrócić do Ekwipunku sam.
- Zatwierdzony wygląd obramowania pozostał nietknięty. Nowy podgląd: `test-build281/index-samouczek-v7.html`.
- Kontrole automatyczne i składnia JavaScript poprawne; przejście V7 nową postacią w przeglądarce wymaga jeszcze potwierdzenia.

## Poprawki po zrzucie V7 — podgląd V8
- Prolog: usunięto przymusowe 7,5 s czekania na „Następna plansza”; czas lektury wybiera gracz. Dotyczy też ponownego odczytywania komiksu w Kronice.
- Pierwsza wyprawa: po scenie `mission_first` samouczek ustawia wyraźnie `step='loot'`, pozostawia otwarty raport i wraca na stronę Wypraw, aby wyświetlić końcowe **7/7**. Nie trzeba ręcznie zamykać raportu.
- Próba wcześniejszego zamknięcia raportu podczas nieukończonego kroku 7/7 nie usuwa raportu; gracz może zamiast tego wybrać „Zakończ wprowadzenie” lub „Pomiń samouczek”.
- Testy samouczka, fabuły i składni JS zaliczone; podgląd `index-samouczek-v8.html`, bez publikacji na `main`. Efekt wizualny nadal wymaga potwierdzenia na nowej postaci.

## V9 — ostateczna korekta zachowania samouczka po pierwszej Wyprawie
- Po rozpoczęciu Wyprawy 6/7 jest informacją o czasie i zasadach. Jeśli gracz kliknie „Rozumiem” zanim minie czas, okno może zniknąć, ale po zakończeniu wyprawy ma wrócić.
- Pierwsza wyprawa kończy się (dowolny wynik) → automatycznie pojawia się „Pierwszy trop”. Zamknięcie tej sceny **nie przestawia** `step` na `loot`.
- Po scenie **ponownie 6/7** z informacją, że raport jest gotowy. Gracz ma czas przeczytać tekst i dopiero jego własne kliknięcie „Dalej do raportu” przełącza na 7/7.
- 7/7 wyjaśnia raport i łupy, koniec wprowadzenia jest ręczny. Wcześniejsze zakładki nadal dostępne.
- Podgląd `index-samouczek-v9.html`, nowy JS `281-guide-sequence-v4`. Testy kodu zaliczone; pełna weryfikacja wizualna jeszcze nie.

## Potwierdzenie użytkownika — V9 działa (13 grudnia 2026)
- Użytkownik przetestował podgląd V9 w przeglądarce i potwierdził: **„ok, działa”** po poprawce powrotu do 6/7 po scenie oraz ręcznego przejścia do 7/7. Ten odcinek jest **zaakceptowany**; nie poprawiać go ponownie bez nowego zgłoszenia.
- Nadal **tylko wersja robocza** w gałęzi `feature/tutorial-odkrywanie-v4`; nie scalono do `main`, pełne testy online / mobile jeszcze do zrobienia.
- Kolejny etap: dopracowanie pozostałych scen/całego przepływu lub planowanie graficznych scen (zamiast obecnych tekstowych); przed modyfikacją sprawdzić aktualny stan repozytorium i decyzje.
