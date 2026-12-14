# ASHEN — AKTUALNE PRZEKAZANIE DO NOWEGO CZATU
Ostatnia aktualizacja: 13 grudnia 2026. **Przeczytać w pierwszej kolejności przed kontynuowaniem ASHEN.**

## Gdzie jest prawdziwy stan projektu
- Repozytorium: https://github.com/Mitrudil/ashen-060-preview
- **Działający Build 281:** https://mitrudil.github.io/ashen-060-preview/test-build281/ — nie był aktualizowany przez prace nad samouczkiem.
- **Gałąź samouczka:** `feature/tutorial-odkrywanie-v4` (zmiany NIE są scalone z `main`).
- **Draft PR #1:** https://github.com/Mitrudil/ashen-060-preview/pull/1
- **Najnowszy podgląd offline V9:** https://raw.githack.com/Mitrudil/ashen-060-preview/feature/tutorial-odkrywanie-v4/test-build281/index-samouczek-v9.html
- Plik źródłowy podglądu: `test-build281/index-samouczek-v9.html`.
- Dokument historycznych decyzji, testów i poprawek: `test-build281/PLAN_ODKRYWANIA_ZAKLADEK_2026-12-13.md`.
- Kod: `test-build281/js/game.js`, `js/ashen-story-milestones.js`, `css/tutorial.css`, `css/story-milestones.css`, `index.html`.
- Testy: `test-build281/tests/test-onboarding.cjs` i `test-story-milestones.cjs`.

## Najważniejsza zasada współpracy
**Użytkownik uważa zachowanie pełnego kontekstu między czatami za jeden z najwyższych priorytetów.**
Przed przejściem do nowego czatu lub po istotnej zmianie trzeba aktualizować ten plik oraz plan, podawać dokładne ścieżki, gałąź, stan testów i rzeczy pozostające do zrobienia. **Nie polegać wyłącznie na pamięci rozmowy.** W nowym czacie najpierw odczytać bieżące pliki z GitHub, a nie odtwarzać stan na podstawie domysłów. Nie deklarować wdrożenia na produkcji bez potwierdzenia.

## Zatwierdzona filozofia wprowadzenia
- ASHEN — Kroniki Upadku: mroczne postapo, grafiki i ramki zgodne z istniejącymi assetami. Nie zastępować zaakceptowanych graficznych przycisków/ramek zwykłym CSS.
- Bardziej fabularny początek; po nim przede wszystkim swobodna rozgrywka, bez wymuszenia długich dialogów.
- Samouczek prowadzi gracza **po faktycznym UI**, podświetla realny przycisk i krótko go wyjaśnia.
- Pominięcie instrukcji danej zakładki nie jest pominięciem fabuły ani odblokowaniem wszystkiego. Zakładki już poznane pozostają dostępne; gracz może ponawiać Wyprawy i rozwijać ekwipunek.
- Początkowa fabuła: prolog komiksowy w Ostoi, zaginiony Karel, ślad na północnym szlaku, postacie Nera i Boran. Zwykła pierwsza wyprawa rozwija historię **niezależnie od zwycięstwa czy porażki**.
- Raport zwykłej wyprawy i nagrody są automatyczne; nie dodawać osobnego odbioru łupu.
- Tekstowe sceny odblokowywania są **tymczasowe**: użytkownik chce później ilustrowane sceny/komiks, a nie długie okna tekstowe. Nie poświęcać teraz czasu na ich dopieszczanie.
- Wygląd samej małej ramki przewodnika z ciemnym jednolitym wnętrzem został przez użytkownika oceniony jako niemal idealny (podgląd V3); zachować ten wariant.

## Ustalony przebieg
1. Prolog komiksowy „Powrót do Ostoi” → Postać i Ekwipunek.
2. Pierwsza Wyprawa: kroki 5/7 (kliknięcie podświetlonej wyprawy), 6/7 (czas oczekiwania), wydarzenie „Północny szlak — Pierwszy trop” po jej zakończeniu bez zamykania raportu, 7/7 (raport z łupami). **Uwaga: w V7 użytkownik wciąż nie widział 7/7; ostatnia korekta jest dopiero w V8 i NIE ZOSTAŁA WIZUALNIE POTWIERDZONA.**
3. Po pierwszej wyprawie odblokowują się Starcia i Wiadomości (Wiadomości: komunikacja graczy, powiadomienia PvP, raporty ekspedycji frakcyjnych; raporty zwykłych wypraw pozostają w Wyprawach).
4. Samouczek Starć prowadzi do realnego przycisku pierwszej walki; pierwsze zwycięstwo odblokowuje Kronikę i Magazyn.
5. Kolejno, **w wolnym tempie gracza, z osobnym wydarzeniem na pierwszej wizycie**: Magazyn → Kryjówka → Warsztat → Handlarze → Transport → Towarzysze → Strefa Anomalii → PvP → Frakcje → Ekspedycje.
6. Następna zakładka staje się dostępna po przeczytaniu poprzedniego wydarzenia, z wyjątkiem Magazynu, który wymaga samego pierwszego zwycięstwa. Otwieranie zakładek nie nadaje przedmiotów/zwierząt/pojazdów ani nie pomija mechanicznych warunków.
7. Zwierzęta: pierwszy gatunek (kot) poziom 1, kolejne poziomy według `COMPANION_UNLOCK_LEVEL`; pojazdy: pierwszy zakup (rower) poziom 5, kolejne według `VEHICLES`. Ekran może być poznany przed wymaganym poziomem; prawdziwe zakup/odblokowanie zależą od zasad mechaniki.
8. Online PvP, Frakcje i Ekspedycje wymagają osobnego sprawdzenia po podłączeniu Supabase. Podgląd offline celowo nie łączy się z Supabase. Nie zmieniać zasad walk frakcyjnych i ekspedycji.
9. Inne nieobjęte samouczkiem ekrany, np. Gracze/Narzędzia testowe, wymagają osobnej decyzji; nie odblokowywać wszystkiego na ślepo.

## Przebyte iteracje i uwagi użytkownika
- V1: teksty nakładały się na graficzne poziome belki, po wyprawie powtórki instrukcji, blokada Magazynu.
- V2: nadal nieczytelne okna.
- V3: poprawna mała ramka samouczka, użytkownik uznał ją za w zasadzie idealną. Raport wyprawy miał problem z przewijaniem do dołu.
- V4: poprawki raportu (do początku), jednorazowego Ekwipunku, przycisku Starcia, wcześniejszych Wiadomości.
- V5: Transport → Towarzysze.
- V6: Anomalie → PvP → Frakcje → Ekspedycje.
- V7: numeracja 1/7–6/7, **brak 7/7**, komiks wymuszał 7,5 s czekania.
- **V8 (poprzedni podgląd):** usunięto przymusowe 7,5 s czekania na „Następna plansza”; po kliknięciu zamknięcia sceny `mission_first` gra wymusza ostatni krok `loot` z raportem, niezależnie od wcześniejszego zamknięcia raportu. Testy automatyczne i kontrola składni JS przeszły. Użytkownik zgłosił, że V8 automatycznie przeskakuje z 6/7 do 7/7 po scenie.

## Co trzeba zrobić jako pierwsze w następnym czacie
1. **Poprosić jedynie o potwierdzenie podglądu V8**, jeśli jeszcze nie zostało udzielone, lub przeanalizować zrzut testowy. Dokładnie: brak oczekiwania na planszę prologu oraz pojawienie się kroku 7/7 po pierwszej Wyprawie. Nie prosić o ponowne streszczanie projektu.
2. W razie błędu poprawić na gałęzi `feature/tutorial-odkrywanie-v4`, zachowując produkcyjne `main` bez zmian. Testować na nowej postaci w podglądzie offline.
3. Po stabilnym samouczku rozważyć ilustrowane sceny odblokowań, pełny test przeglądarkowy (również mobile) i dopiero osobną decyzję o publikacji.
4. Przed kolejnymi dużymi zmianami ponownie aktualizować ten dokument. Nie obiecywać testu wizualnego, którego nie można wykonać samodzielnie.

## Dostępność i publikacja
- `feature/tutorial-odkrywanie-v4` NIE jest źródłem produkcyjnych GitHub Pages; produkcja idzie z `main`. Podglądy używają raw.githack i mogą być buforowane, dlatego powstają osobne pliki V1–V8.
- Użytkownik nie widzi trybu Work w swoim interfejsie ChatGPT. Nie odsyłać go w kółko do Work; pracujemy w zwykłym czacie i przygotowujemy bezpieczne linki podglądu.
- Użytkownik lubi zatwierdzać decyzje przez klikalne warianty A/B/C z przyciskiem; ograniczyć ręczne pisanie odpowiedzi.
- Historia starszych implementacji może zawierać błędy: ponownie sprawdzać rzeczywisty kod i uruchamiać testy przed deklaracją sukcesu.

## NAJNOWSZA DECYZJA I POPRAWKA — V9 (13 grudnia 2026)
- **Wyraźna korekta zatwierdzona przez użytkownika:** scena „Pierwszy trop” ma automatycznie pojawić się po zakończeniu pierwszej wyprawy; **po zamknięciu sceny musi wrócić krok 6/7**, żeby gracz mógł dokończyć czytanie. **Dopiero kliknięcie „Dalej do raportu” otwiera 7/7.** Zabronione jest automatyczne przeskakiwanie 6/7 → 7/7.
- Naprawiono `game.js`: ukończenie pierwszej wyprawy pozostawia `step='waiting'`; scena chwilowo zasłania samouczek; jej zamknięcie przywraca `waiting` i zeruje flagi zamknięcia; przycisk 6/7 przełącza na `step='loot'` tylko po odczytaniu sceny i przy gotowym raporcie. Jeśli wyprawa nadal trwa, przycisk 6/7 jedynie chowa informację, która po scenie pojawi się ponownie.
- Podgląd V9: https://raw.githack.com/Mitrudil/ashen-060-preview/feature/tutorial-odkrywanie-v4/test-build281/index-samouczek-v9.html
- Aktualny JS: `game.js?v=281-guide-sequence-v4`.
- Testy `test-onboarding.cjs`, `test-story-milestones.cjs` oraz składnia obu plików JS: **zaliczone**. **Test wizualny V9 jeszcze nieprzeprowadzony.**
- Najbliższe zadanie: zweryfikować nową postacią V9 sekwencję 5/7 → 6/7 → automatyczna scena → ponownie 6/7 → kliknięcie → 7/7. Nie wracać do starego planu bez tego kroku.
- Działający Build 281 na `main` nadal bez zmian.

## Potwierdzenie użytkownika — V9 działa (13 grudnia 2026)
- Użytkownik przetestował podgląd V9 w przeglądarce i potwierdził: **„ok, działa”** po poprawce powrotu do 6/7 po scenie oraz ręcznego przejścia do 7/7. Ten odcinek jest **zaakceptowany**; nie poprawiać go ponownie bez nowego zgłoszenia.
- Nadal **tylko wersja robocza** w gałęzi `feature/tutorial-odkrywanie-v4`; nie scalono do `main`, pełne testy online / mobile jeszcze do zrobienia.
- Kolejny etap: dopracowanie pozostałych scen/całego przepływu lub planowanie graficznych scen (zamiast obecnych tekstowych); przed modyfikacją sprawdzić aktualny stan repozytorium i decyzje.

## NOWY PRIORYTET GRAFICZNY — ZATWIERDZONO 13 GRUDNIA 2026
- **Priorytet B:** najpierw grafiki ekwipunku, dopiero później zastępowanie tekstowych scen samouczka komiksami.
- **Kolejność C:** najpierw bronie, później kurtki/pancerze i wyposażenie głowy; inne sloty dopiero później.
- Użytkownik wymaga klikalnych wariantów A/B/C z prawdziwymi przyciskami zatwierdzania (nie samych napisów „Zatwierdź wariant”).
- Sprawdzono rzeczywisty kod i katalog: `test-build281/js/game.js` odsyła do 25 plików `assets/items/weapons/*.webp`, 10 plików `assets/items/armor/*.webp` i 6 plików `assets/items/head/*.webp`; te pliki istnieją na gałęzi roboczej. **Nie są więc „brakujące” wszystkie dotychczasowe bronie, pancerze i głowy.**
- Jest też `test-build281/js/ashen-060-base-catalog-121.js` z rozszerzonym katalogiem koncepcyjnym oznaczonym `diagnostic_only_not_equippable` i `draft_not_for_production`. W tym katalogu m.in. **„Samopał improwizowany” (base-01-05)** nie ma odpowiednika w pierwotnym katalogu. Nie przedstawiać draftu jako wdrożonego elementu i nie dodawać go do gry bez ustalenia.
- Przy dalszych grafikach: najpierw audyt konkretnego ID i istniejącego assetu, zachować jednolity format, osobne obrazy, styl realistyczny mroczny ASHEN, bez kropek/ziarna, bez tekstów i bez ramki rysowanej wewnątrz samego przedmiotu. Wdrażać tylko zaakceptowane finalne grafiki. 

## Audyt braków grafik ekwipunku — wykonany
- Dokument z pełną listą 25 brakujących ilustracji: `test-build281/AUDYT_BRAKUJACYCH_GRAFIK_EKWIPUNKU_2026-12-13.md`.
- Na 100 pozycji koncepcyjnego katalogu: **75 posiada dopasowaną grafikę istniejącego lub legacy przedmiotu, 25 nie posiada** (11 broni, 14 ubioru: 3 głowy, 4 koszulki, 3 spodnie, 4 buty). Pancerze: 0 braków w tej metodzie. W aktywnych zestawach `*_ART_IDS` z `game.js` nie wykryto brakującego pliku graficznego.
- Użytkownik zaznaczył, aby **nie próbować generować grafiki broni**. Kolejny sensowny zestaw to 3 grafiki głowy; pamiętać, że brakujące pozycje są w katalogu diagnostycznym, nie automatycznie wprowadzone do gry.

## Grafika koszulki polowej — aprobata użytkownika
- Wygenerowano koncepcję **Koszulka polowa** (`base-08-06`): zużyta, ciemna oliwkowo-brązowa koszula z naszywanymi wzmocnieniami, kieszeniami, naprawami, na ciemnym neutralnym tle, realistycznie malarska.
- Użytkownik ocenił wynik: **„no i super”** — zaakceptowany kierunek wizualny. W rozmowie jest oryginalny wygenerowany obraz; pliku **jeszcze nie wrzucono do repozytorium i nie podpięto pod przedmiot w grze**. Nie mylić akceptacji wyglądu z publikacją.
- Kolejny brak z katalogu to `base-08-07` Podkoszulek ochronny, potem `base-08-08` Koszulka z włókna aramidowego, `base-08-09` Koszulka pograniczna. Dbać o różnorodność sylwetek i materiałów, bez nadmiernych kropek/szumu.

## Zatwierdzony Podkoszulek ochronny — grafika `base-08-07`
- Użytkownik zaakceptował ostateczną wersję wygenerowanego Podkoszulka ochronnego po usunięciu artefaktów w lewym dolnym rogu tła, odpowiedź: **„no i pasuje”**.
- Grafika: ciemnoszara bezrękawnikowa odzież ochronna, realistyczne zużycie, wzmocnione przeszycia i materiałowe panele, czyste ciemne tło. **Zaakceptowana finalna wersja jest w rozmowie jako obraz wygenerowany**, nie została jeszcze opublikowana w repozytorium ani podłączona w grze.
- Następny planowany element: `base-08-08` Koszulka z włókna aramidowego. Wzorcami wizualnymi są zatwierdzone Koszulka polowa `base-08-06` i Podkoszulek ochronny `base-08-07`, ale kolejny element powinien wyraźnie różnić się konstrukcją i kształtem.

## Zaakceptowana grafika `base-08-08` — Koszulka z włókna aramidowego
- Wygenerowano odzież z długimi rękawami, wytartą ciemno-brązową tkaniną aramidową, wzmocnionymi ramionami i panelami, bez postaci, na ciemnym tle. Użytkownik zatwierdził: **„dobra, niech zostanie”**.
- Grafika znajduje się w bieżącym czacie; **nie została jeszcze opublikowana w repozytorium i nie została podłączona w grze**. Aktualnie zaakceptowane trzy ilustracje koszulek: `base-08-06`, `base-08-07`, `base-08-08`.
- Następna brakująca grafika: `base-08-09` — Koszulka pograniczna. Wyraźnie odróżnić jej konstrukcję od poprzednich, zachowując styl ASHEN.

## Zaakceptowana grafika `base-08-09` — Koszulka pograniczna
- Użytkownik zatwierdził ilustrację ciemnej, znoszonej koszulki pogranicznej z wysokim kołnierzem, wzmocnieniem jednego ramienia, podwiniętymi rękawami i skórzanymi detalami: **„ok, pasuje”**.
- Grafika dostępna w bieżącym czacie, jeszcze **nie opublikowana w repozytorium i nie podłączona w grze**. Tym samym cztery brakujące ilustracje koszulek (`base-08-06` do `base-08-09`) mają zatwierdzone projekty.
- Użytkownik wcześniej polecił kontynuować serię grafik automatycznie po akceptacji. Następna kategoria: spodnie; `base-09-06` — Spodnie wyprawowe. Styl: czytelny, realistyczny mroczny ASHEN, odmienny konstrukcyjnie od poprzednich, mniej szumu i kropek.

## Spodnie szturmowe `base-09-08` — zaakceptowany drugi wariant
- Użytkownik zgłosił, że pierwsza grafika Spodni szturmowych jest zbyt podobna do wcześniejszych spodni. Wygenerowano drugi wariant z wyraźnie inną sylwetką: ciemne spodnie z asymetrycznymi kieszeniami, pikowanymi wstawkami, prążkowanymi kolanami, skórzanymi panelami, detalami technicznymi i dyskretnym znakiem A. Użytkownik zatwierdził **„ok, te mogą być”**.
- To **zaakceptowana grafika w rozmowie**, jeszcze nieopublikowana w repozytorium i niepodłączona do gry. Wcześniejszy projekt `base-09-06` Spodni wyprawowych pokazano, ale użytkownik nie zatwierdził go oddzielnym potwierdzeniem (powiedział tylko, by iść dalej).
- Następny brakujący element: `base-09-09` **Spodnie z brezentu**. Powinny różnić się od poprzednich: prosty krój roboczy, gruby brezent, proste łaty, minimalna liczba kieszeni i klamer — bez opancerzonych kolan ani taktycznych modułów.

## Spodnie z brezentu `base-09-09` — ZATWIERDZONE
- Użytkownik jednoznacznie zaakceptował grafikę Spodni z brezentu: **„akceptujemy”**. Proste, zniszczone brązowo-oliwkowe spodnie robocze z grubego brezentu, naszywanymi łatami i bez taktycznego opancerzenia, na ciemnym tle. Jest to **finalny wybór ilustracji**, ale nie oznacza jeszcze podłączenia grafiki do gry ani publikacji pliku na GitHubie. Obraz znajduje się w bieżącym czacie.
- Następne niezilustrowane pozycje z audytu (po odłożonej broni): buty `base-10-06` Trzewiki skórzane, `base-10-07` Buty hutnicze, `base-10-08` Buty zwiadu, `base-10-09` Buty szturmowe; trzy grafiki głowy do późniejszego powrotu.

## Buty — stan po Trzewikach skórzanych (`base-10-06`)
- Użytkownik odpowiedział **„ok”** po grafice `base-10-06` Trzewiki skórzane, co w zwyczajowym sposobie pracy oznacza akceptację i przejście dalej. Obraz w bieżącym czacie; **nie został jeszcze opublikowany ani podpięty do gry**.
- Dwie następne próby `base-10-07` Buty hutnicze nie powiodły się koncepcyjnie: generator stworzył niemal kopie wcześniejszych wojskowych sznurowanych butów z oznaczeniem A, zamiast wyróżniającego się obuwia przemysłowego. **Nie uznawać ich za zatwierdzone.**
- Docelowe Buty hutnicze powinny różnić się konstrukcją od skórzanych trzewików: ciężkie przemysłowe obuwie z osłoną śródstopia, metalowymi noskami, prostszym zapięciem, bez powtarzanych wojskowych sznurowadeł i logotypu A. Nie dodawać niemal identycznych duplikatów.

## Buty zwiadu `base-10-08` — wybór użytkownika
- Spośród dwóch nowych grafik Butów zwiadu użytkownik wybrał **drugą**: „te drugie”. Przyjęty wariant ma niższy profil niż Buty hutnicze, sznurowanie, tekstylne panele i mocno zużyte ciemne wykończenie.
- To **grafika zaakceptowana w rozmowie**, jeszcze nieopublikowana w repozytorium i niepodłączona do gry. Nie zastępować jej pierwszą wersją z tej pary.
- Następne w kolejności `base-10-09` — Buty szturmowe; zaprojektować odmienną sylwetkę zamiast kopii Butów zwiadu i hutniczych.

## Buty szturmowe `base-10-09` — ZATWIERDZONE
- Użytkownik zatwierdził ilustrację ciemnych ciężkich butów szturmowych z czerwonymi akcentami, zapięciami, grubą podeszwą i wzmocnieniami, odpowiedź **„ok”**. Ilustracja jest w aktualnym czacie, jeszcze **nie opublikowana w repozytorium i nie podłączona w grze**.
- Zakończono wizualne projekty czterech brakujących pozycji butów `base-10-06` do `base-10-09` (wybrane wersje w bieżącym czacie; uważać na częste powtarzanie motywów). Kolejne braki to trzy nakrycia głowy: `base-06-07` Hełm przemysłowy, `base-06-08` Czapka szturmowa, `base-06-09` Maska popiołowa. Wcześniejsze próby hełmu przemysłowego zostały odrzucone przez generator, można rozpocząć od Czapki szturmowej.

## Czapka szturmowa `base-06-08` — zaakceptowana, problem kolejnego generatora
- Użytkownik zaakceptował poprawiony, bojowy wariant Czapki szturmowej (odpowiedź: „ok”). Ma usztywnienia boczne, krótszy daszek, pasy, ciemny materiał. Jest w bieżącym czacie; **nie została dodana do repozytorium ani gry**.
- Dwie kolejne próby wykonania **Maski popiołowej (`base-06-09`)** dały błędnie następną czapkę szturmową. **Nie zaliczać tych obrazów jako Maska popiołowa** i nie mylić z zatwierdzonym projektem Czapki szturmowej.
- Maska popiołowa wymaga odrębnej grafiki: twarz zakryta maską filtrującą, brak daszka/czapki. W przypadku utrzymujących się powtórek zmienić sesję/kontekst generatora, nie mnożyć identycznych prób.

## Maska popiołowa `base-06-09` — ZATWIERDZONA
- Użytkownik zaakceptował grafikę maski popiołowej: ciężka, zużyta maska filtracyjna z dwoma okrągłymi filtrami, ciemnym wizjerem, poszarpanym kapturem, zabrudzeniami i przygaszonymi czerwonymi detalami; odpowiedź: **„ok”**.
- Grafika w aktualnej rozmowie, **jeszcze nie wrzucona do repozytorium i nie podłączona do gry**. Nie mylić z nieudanymi wcześniejszymi próbami, które zwracały kolejne czapki.
- Kolejny brakujący element głowy: `base-06-07` **Hełm przemysłowy**, projekt o wyraźnie innej formie — twarda skorupa hełmu roboczego z użytkowymi wzmocnieniami, nie czapka i nie maska.

## Hełm przemysłowy `base-06-07` — ZATWIERDZONY
- Użytkownik zaakceptował wygenerowaną grafikę hełmu przemysłowego z ciemną przemysłową skorupą, przecieraną żółtą farbą, metalowymi wzmocnieniami i mocowaniem lampy, odpowiedź **„ok”**.
- Grafika jest w aktualnej rozmowie, lecz **jeszcze nie została dodana do repozytorium i nie została podpięta do gry**. W audycie `AUDYT_BRAKUJACYCH_GRAFIK_EKWIPUNKU_2026-12-13.md` wszystkie 14 brakujących grafik ubioru (3 głowy, 4 koszulki, 3 spodnie, 4 buty) mają już przygotowane projekty; `base-09-06` Spodnie wyprawowe nie mają jednoznacznego, odrębnego potwierdzenia, lecz użytkownik kazał kontynuować.
- **Kolejna ważna faza**: zebrać zatwierdzone obrazy z rozmowy, skontrolować format i jednolite nazewnictwo, zapisać obrazy do repozytorium na gałęzi testowej i dopiero podpiąć grafiki do katalogu według decyzji użytkownika. Nie twierdzić, że obrazy już są w grze. Broni nie generować bez zmiany decyzji użytkownika.

## 13 grudnia 2026 — PAKIET 14 GRAFIK GOTOWY (pliki w rozmowie, NIE na GitHubie)
- Przygotowano w bieżącym czacie `ASHEN_Ekwipunek_14_grafik_V1.zip`: 14 ilustracji z czatu, prawidłowo przemianowane na identyfikatory `base-XX-YY.webp`, zapisane w WebP **512×512** do folderów `test-build281/assets/items/{shirts,pants,boots,head}`. ZIP testowany, zawiera `manifest.json`, `README_WDROZENIE.md`, `PODGLAD_14_GRAFIK.html` i bezpieczny skrypt `PUBLIKUJ_NA_GITHUB_TEST.ps1` (wymaga Git na komputerze i zalogowania).
- Szczegółowa lista ID, ścieżek i statusów jest w repozytorium: `test-build281/PAKIET_GRAFIK_14_2026-12-13.md`.
- 13 grafik zatwierdzonych w rozmowie; `base-09-06` (Spodnie wyprawowe) nie ma osobnego jednoznacznego zatwierdzenia — do weryfikacji.
- **Na GitHubie są w tej chwili zapisane tylko dokumenty, NIE nowe pliki .webp**. Paczka do pobrania jest w rozmowie. Nie mówić, że obrazy już są w repozytorium lub w grze.
- Te 14 pozycji należą do diagnostycznego katalogu 100 pozycji, **nie są jeszcze aktywne** w mechanice ekwipunku. Nie zastępować działających legacy przedmiotów ani nie zmieniać mapowania bez nowego zadania i testów.
- Następne kroki: opcjonalnie opublikować 14 grafik na gałęzi testowej skryptem z ZIP; potem osobny etap integracji ID katalogu i sprawdzenia na stronie testowej. Nigdy nie publikować na main bez decyzji.


## AKTUALNY PUNKT KONTROLNY — 14.12.2026, wieczór (nadrzędny wobec starszych statusów powyżej)
- **Źródło prac:** `Mitrudil/ashen-060-preview`, gałąź `feature/tutorial-odkrywanie-v4`, folder `test-build281`. Nie zmieniać głównej gałęzi tego repozytorium bez zgody użytkownika.
- **Działająca strona testowa:** https://mitrudil.github.io/ashen-test/test-build281/ ; osobne repo `Mitrudil/ashen-test`, branch main, Pages z root. Synchronizacja ręczna przez wcześniejszy ZIP `ASHEN_SYNCHRONIZACJA_TEST.zip` i `URUCHOM_SYNCHRONIZACJE.cmd`. Integracja GitHub nie ma uprawnień zapisu do nowego repo (403); użytkownik uruchamia synchronizację. Stary adres https://mitrudil.github.io/ashen-060-preview/test-build281/ korzysta z main, nie z feature, nawet z parametrem ?v. Obie witryny mają ten sam origin i mogą współdzielić localStorage; używać osobnego profilu testowego.
- **Bronie zakończone:** 33 WebP w katalogu weapons; komplet 20 przeprojektowanych grafik opublikowano na feature, potem zsynchronizowano na nową stronę. Użytkownik potwierdził nowego Zardzewiałego noża w ekwipunku. Karabinek warty wariant II, shuriken sześć ramion. Nie generować ponownie broni bez nowej decyzji. Pałka ochroniarza i Klucz francuski usunięte z katalogu i grafik testowych. Statystyki niezmienione. Kopia 20 nowych grafik i aktualizator z 14.12 w rozmowie; stara kopia u użytkownika.
- **Miganie ekwipunku:** autosave online wywoływał pełny render; dodano ASHEN_RENDER_AFTER_AUTOSAVE w game.js i wywołanie w online.js, omijające pełny render w ekwipunku/otwartym podglądzie, bez wyłączania zapisu. Commity 08aaacf3, 030e6875, f1d13564. Użytkownik po synchronizacji: „chyba już jest ok”. To wstępna akceptacja, obserwować ewentualny nawrót.
- **Pozostałe wyposażenie:** galeria 67 pozycji (9 głowa, 9 pancerze, 9 koszulki, 9 spodnie, 9 buty, 9 rękawice/karwasze, 13 akcesoria), plik ASHEN_Galeria_67_Wyposazenie.html. Użytkownikowi praktycznie wszystko się podoba: NIE przeprojektowywać całego ubioru. Skórzany kaftan nie należy do katalogu 100; stary leather.webp istnieje, nie usunięto go w tym etapie.
- **Do wykonania:** 1) Bandana pustkowia base-12-13, accessories/bandana.webp, nadal pokazuje gogle. Nowa grafika brązowej trójkątnej chusty z łatami, wygenerowana w rozmowie (postapokaliptyczna_chusta_z_płótna.png), zaakceptowana przez „ok” przed uwagą o karwaszach; nieopublikowana. 2) Ujednolicić tła całego wyposażenia, zachowując obiekty i detale, bez masowego przeprojektowania; neutralny ciemny grafit, jak nowe bronie. 3) Cztery karwasze mają źródłowy pionowy format 360×468 i za mały margines / przycięcie góry: base-11-06 steelbracers, base-11-07 scoutbracers, base-11-08 kevlarbracers, base-11-09 zerobracers (hands/*.webp). Odtworzyć osobno, kwadrat 1024×1024, cała para z marginesami; zachować wygląd, materiały i pomarańczową poświatę Zero. Plansza czterech par była tylko podglądem koncepcji; NIE wycinać z niej obrazów, nie publikować jej. Następny krok: osobny obraz stalowych karwaszy, potem polowych, kevlarowych i Zero, akceptacja kolejno. 
- **Wymóg użytkownika o najwyższym znaczeniu organizacyjnym:** wszystkie ustalenia, wybrane warianty, status publikacji, ścieżki, błędy i kolejne kroki regularnie dopisywać do tego pliku przekazania dla nowego czatu, nie tylko pamiętać w rozmowie. Przygotowywać kopie artefaktów; nie twierdzić, że plik obrazu jest zabezpieczony, jeżeli nie został faktycznie zapisany. Grafiki generować pojedynczo, nigdy kadrować z plansz zbiorczych. Krótkie „ok” oznacza akceptację i kontynuację.

- **Karwasze stalowe base-11-06:** osobna kwadratowa grafika zaakceptowana przez użytkownika („ok, spoko”), obie sztuki w pełni widoczne, stalowe płyty, brązowe paski i ciemne tło. Plik w rozmowie `a_highly_detailed_realistic_product_style_close_u.png`, jeszcze nieopublikowany jako asset. Następne: Karwasze polowe base-11-07, osobna grafika.

- **Karwasze polowe base-11-07:** osobna kwadratowa grafika zaakceptowana („ok”), oliwkowo-brązowy materiał, klamry i pełny kadr. Plik w rozmowie `a_detailed_high_detail_product_style_render_a_pa.png`; jeszcze nieopublikowany jako asset. Następne: Karwasze kevlarowe base-11-08, osobna grafika, ciemna tkanina balistyczna i oliwkowe paski, cała para z marginesami.

- **Karwasze polowe base-11-07:** zaakceptowane przez użytkownika („ok”), osobna kwadratowa grafika, pełna para, oliwkowo-brązowy materiał i klamry. Plik w rozmowie `a_detailed_high_detail_product_style_render_a_pa.png`, jeszcze nieopublikowany jako asset. Następne: osobna grafika karwaszy kevlarowych base-11-08, ciemny kevlar, oliwkowe paski, pełna para z marginesami; potem formacji Zero.

- **Karwasze kevlarowe base-11-08:** zaakceptowane („ok”), osobna kwadratowa grafika, pełna para, ciemna faktura kevlaru, oliwkowe panele i paski. Plik w rozmowie `a_hyper_detailed_realistic_product_style_close_up.png`, jeszcze nieopublikowany jako asset. Następne: osobna grafika karwaszy formacji Zero base-11-09, ciemne segmentowe płyty, pomarańczowa poświata, pełna para z marginesami; potem zabezpieczenie i publikacja zaakceptowanych grafik oraz ujednolicenie tła.

- **Karwasze formacji Zero base-11-09:** zaakceptowane („ok”), osobna pełna para, pomarańczowa poświata. Wszystkie cztery pary i bandana zatwierdzone. Utworzono ASHEN_Bandana_Karwasze_Aktualizator.zip (5 WebP 1024×1024, publikacja tylko feature, kopia starych grafik) oraz ASHEN_PRZEKAZANIE_2026-12-14_V2.zip z oryginalnymi PNG i poprzednim archiwum przekazania. ZIP-y sprawdzone pod kątem integralności, skrypt nieuruchomiony na Windows. Pięć nowych grafik jeszcze nieopublikowanych; po publikacji uruchomić synchronizację ashen-test. Następny etap: próbka ujednolicenia tła bez zmiany wyglądu przedmiotów. Nie wycinać z plansz.

- **Ujednolicanie tła:** pierwsza próba — Wytarta czapka base-06-01 (head/cap.webp). Generator odtworzył także sam przedmiot; użytkownik zauważył zmianę, ale zaakceptował nową grafikę jako lepszą. Plik `a_detailed_photorealistic_digital_illustration_of.png` w rozmowie, jeszcze nieopublikowany. Nie oznacza to zgody na masowe przeprojektowanie pozostałych przedmiotów. Następna próbka: Hełm patrolowy base-06-02. Ustalenie organizacyjne: od następnej paczki jeden skrypt publikacji na feature i synchronizacji ashen-test; main repo źródłowego nietknięty. Brak potwierdzenia publikacji poprzedniej paczki.
