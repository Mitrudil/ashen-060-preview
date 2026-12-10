## LEGOWISKO — WERYFIKACJA PUBLIKACJI I PONOWNE WYZWOLENIE PAGES (10.12.2026)
Zatwierdzone pięć ilustracji Legowiska 1–5 opublikowano przez `WDROZ_LEGOWISKO.bat` w jednym commicie `c715d3d0b2d6505753e10e2075aac599a16cb13b`. GitHub potwierdza pliki `test-build281/assets/bunker/rooms/sanctuary-level1.webp` … `sanctuary-level5.webp`, odpowiednio 323332, 390736, 366996, 454342, 578934 bajtów. W `test-build281/js/game.js` obowiązuje `type==='sanctuary'?'legowisko-nowa-seria-20261210'`, a `index.html` ładuje `./js/game.js?v=281-hideout-sanctuary-images-20261210-1`. Mechaniki niezmienione.
Użytkownik zgłosił, że mimo zielonego Success grafiki nie są widoczne na stronie. Odczyt GitHub Actions wykazał, że najnowszy zakończony sukcesem run `48611532845` wskazywał **stary** commit `249f0293641aae8246dee684e237ae885e7b8c16`, a nie commit z grafikami `c715d3d`. Po ukończeniu tego runu wykonano niniejszy **commit dokumentacyjny, aby ponownie wyzwolić publikację**. Do uznania za wdrożone w przeglądarce konieczne jest potwierdzenie kolejnego runu powiązanego z nowym stanem main oraz wizualna kontrola. Nie uruchamiać ponownie instalatora i nie mieszać w mechanikach. Kolejny etap po prawidłowej publikacji Legowiska: Garaż 1–5. W sumie cztery zestawy grafik gotowe w repo: Sypialnia, Magazyn, Warsztat, Legowisko (20/30).

## POPRAWKA WIDOCZNOŚCI MAGAZYNU — 10.12.2026
Użytkownik zgłosił, że mimo podmiany pięciu obrazów Magazynu w GitHub, w przeglądarce nadal wyświetlały się stare. Weryfikacja wykazała, że `test-build281/index.html` ładował `./js/game.js?v=281-expedition-v158` (stary, niezmieniany parametr cache), mimo że `game.js` zawierał już `magazyn-nowa-seria-20261210` dla obrazów pomieszczeń. W `index.html` zmieniono wersję skryptu na `./js/game.js?v=281-hideout-storage-images-20261210-1` (commit `a558b037b80a4fe46b85368df655dbdf49456833`). To wymusza załadowanie aktualnego kodu; obrazy Magazynu 1–5 już są na `main`. **Nie wymaga ponownego instalatora**. Po wdrożeniu GitHub Pages użytkownik powinien sprawdzić, czy nowe grafiki pojawiły się w przeglądarce. Nie potwierdzono jeszcze wizualnie działania GitHub Pages z poziomu przeglądarki.

## MAGAZYN — PUBLIKACJA GRAFIK 1–5 POTWIERDZONA (10.12.2026)
Instalator `WDROZ_MAGAZYN.bat` zgłosił `OPUBLIKOWANO: 5 nowych grafik Magazynu (1-5) w main` i kopie poprzednich grafik w `KOPIA_STARYCH_GRAFIK_MAGAZYNU`. Niezależna weryfikacja GitHub API potwierdziła pięć plików `test-build281/assets/bunker/rooms/storage-level1.webp` … `storage-level5.webp`, gałąź `main`, HEAD `c6cee38f858f1bcb9cbedc73b746bdefd930df58`. Rozmiary odpowiednio: 175148, 227784, 166130, 238298, 285056 bajtów. Przygotowano w `game.js` odrębne wersjonowanie obrazów `magazyn-nowa-seria-20261210` (commit `5fbc521`). **Nie trzeba uruchamiać instalatora ponownie**.
Zakończono nowe ilustracje dla Sypialni 5/5 i Magazynu 5/5. Następnym pomieszczeniem do opracowania jest **Warsztat** (w repo istnieje już pięć starych grafik `workshop-level1.webp`–`workshop-level5.webp`). Każdy nowy obraz osobno, 16:9, to samo pomieszczenie, czytelny progres od 1 do 5, bez kolaży i wycinania. Nie zmieniać bonusów i kosztów, balans na końcu. **Nie potwierdzono jeszcze ręcznie widoku w przeglądarce.** Kopie pełnego repo użytkownik pobiera z aktualnego GitHub `main`; nie przechowywać dziesiątek ciężkich archiwów w Space — 10.12 użytkownik poprosił o oczyszczenie starych ZIP, dokonano masowego usuwania około 219 przestarzałych archiwów, oszczędzając ~12,6 GB.

## NOWY MAGAZYN — 5 ZATWIERDZONYCH GRAFIK (10 grudnia 2026)
Autor wybrał i przesłał **dokładnie 5 osobnych finalnych plików `poziom 1.webp` … `poziom 5.webp`**, które tworzą stopniową rozbudowę Magazynu. Poziomy 1, 4 i 5 pochodzą z wcześniejszych wyborów; poziomy 2 i 3 zostały poprawione, gdy okazały się zbyt podobne. **Nie generować nowych grafik i nie zamieniać kolejności!** Użytkownik zaakceptował tę serię.
Przygotowano paczkę `ASHEN_MAGAZYN_1-5_WDROZENIE.zip`, z 5 osobnymi obrazami WebP 1600×900, `WDROZ_MAGAZYN.bat`, `WDROZ_MAGAZYN.ps1`, `SUMY_SHA256.csv`, podglądem pięciu etapów i instrukcją. Instalator pobiera aktualny `main`, sprawdza sumy kontrolne, zachowuje poprzednie obrazy w `KOPIA_STARYCH_GRAFIK_MAGAZYNU`, zastępuje `test-build281/assets/bunker/rooms/storage-level1.webp` … `storage-level5.webp` i wykonuje commit/push. Zawartość paczki sprawdzono lokalnie, wszystkie obrazy mają 1600×900.
**Stan wdrożenia:** GitHub `test-build281/js/game.js` już zaktualizowany (commit `5fbc521d`) o wersjonowanie cache `magazyn-nowa-seria-20261210`. **Pięć binarnych obrazów nie jest jeszcze opublikowanych** — publikacja wymaga uruchomienia instalatora przez użytkownika i niezależnej kontroli GitHub. Nie deklarować ich opublikowania przed potwierdzeniem. Nie zmieniono mechanik, bonusów, kosztów ani zapisów.
**Utrzymanie kopii:** 10.12.2026 użytkownik poprosił o oczyszczenie pełnej biblioteki ChatGPT (komunikat o zapełnieniu). Usunięto 219 przestarzałych archiwów pełnej gry ASHEN (łącznie ~12,6 GB), zachowano starszą awaryjną kopię V158. Aktualna pełna gra i dokumentacja pozostają na GitHub. Nie tworzyć masowo pełnych kolejnych ZIPów w trwałej bibliotece; link do archiwum `main` jest źródłem pełnej aktualnej gry.

## SYPIALNIA — PUBLIKACJA GRAFIK 1–5 POTWIERDZONA (9.12.2026)
Instalator `WDROZ_SYPIALNIE.bat` zgłosił: `OPUBLIKOWANO: 5 nowych grafik Sypialni (1-5) w main.` i `Kopie poprzednich grafik: KOPIA_STARYCH_GRAFIK`.
Niezależna kontrola GitHub API potwierdziła pięć plików w `test-build281/assets/bunker/rooms/` na gałęzi `main` (head publikacji `d98746163dacc960c23098a2f752c4dcad241ac6`):
- `bedroom-level1.webp` — 172580 bajtów, SHA blob `d1cc4b8e54584234a16c0340dfbeba4d3bd43b5d`
- `bedroom-level2.webp` — 242160 bajtów, SHA blob `4067ec121ea22d3c126a4d53aa35441b5016b200`
- `bedroom-level3.webp` — 225594 bajty, SHA blob `0ace8deac8e4c0f69fa9832b17c084bed715fb54`
- `bedroom-level4.webp` — 281128 bajtów, SHA blob `949c0a3c63771cc0c7140708c8b426025d9da42f`
- `bedroom-level5.webp` — 325624 bajty, SHA blob `de0ed974693a76431fb64decb0a6583b42ddf042`
**Nie potrzeba ponownego instalatora.** Kod `bedroomBackgroundByLevel` ma już wersjonowanie obrazów `sypialnia-nowa-seria-20261209`. Kryjówka, bonusy i zapisy niezmienione. Nie potwierdzano jeszcze ręcznie wyglądu w przeglądarce ani układu responsywnego. Następny pakiet: po obejrzeniu Sypialni w działającej grze przejść do następnego pomieszczenia Schronu 17 (np. Magazyn) i 5 osobnych scen w spójnym układzie, bez kolaży i wycinania. Bilansowanie wyłącznie na końcu.

## NOWA SERIA SYPIALNI — GRAFIKI 1–5, INSTALATOR (9 grudnia 2026)
Użytkownik **zatwierdził cały zestaw pięciu osobnych ilustracji Sypialni** i poprosił o podmianę w grze. Nowe grafiki są w paczce lokalnej `ASHEN_SYPIALNIA_1-5_WDROZENIE.zip`; załączona paczka zawiera instalator `WDROZ_SYPIALNIE.bat`, obraz kontrolny, pliki WebP 1600×900 i SHA256. Instalator pobiera aktualny `main`, zachowuje kopię pięciu starych grafik i zastępuje `test-build281/assets/bunker/rooms/bedroom-level1.webp` … `bedroom-level5.webp`, po czym publikuje zmianę w GitHub. **Publikacja pięciu obrazów potwierdzona na GitHub API 9 grudnia 2026; nie uruchamiać instalatora ponownie.**
Wybór źródeł zatwierdzonej progresji (każda osobną sceną, bez kadrowania kolaży):
1. `ponure_schronienie_w_bunkrze.png` — bardzo surowa, pusta kwatera.
2. `sypialnia_bunkra_poziomu_2.png` — prosty regał, biurko i łóżko.
3. `utylitarna_sypialnia_w_bunkrze_o_zmierzchu.png` — solidniejszy regał i łóżko.
4. `a_detailed_cinematic_realistic_game_style_interi.png` — **wybrany wzorzec** rozbudowanej kwatery, szafy, dwie półki, stanowisko pracy.
5. `weteran_s_luksusowa_kwatera_w_bunkrze.png` — kwatera weterana z elektroniką, dodatkowym oświetleniem i lepszym łóżkiem.
**Kod przygotowany w GitHub commit `c4d0352`:** `bedroomBackgroundByLevel` dodaje `?v=sypialnia-nowa-seria-20261209`, aby wymusić odświeżenie obrazów. Pozostałe moduły Kryjówki oraz koszty, mechaniki i zapisy bez zmian. Balans gry dopiero na końcu. Po pozytywnym uruchomieniu instalatora sprawdzić rozmiary/obecność pięciu obrazów, dokonać weryfikacji i dodać wpis potwierdzenia do tego dokumentu.

## NOWY ETAP: KRYJÓWKA — SCHRON 17 (9.12.2026)
Po ukończeniu publikacji bossów 1–30 użytkownik wybrał rozwój **zakładki Kryjówka** jako następnego priorytetu. **Nie zajmować się teraz balansem**.
- Skontrolowano bieżący kod `test-build281/js/game.js` i katalog grafik `test-build281/assets/bunker/rooms/`. Są **6 pomieszczeń × 5 poziomów = 30 istniejących obrazów WebP**; stan funkcji i propozycje pakietów zapisano w `test-build281/data/KRYJOWKA_PLAN_ROZWOJU_2026-12-09.md`.
- **Pierwsza poprawka już wdrożona na `main`:** commit `1cbce74` — sypialnia wyświetla całe tło zamiast obciętego kadru (`meet` zamiast `slice`); opisy dostępności dla poziomów 1–5 poprawne; cache z `APP_VERSION`. Brak zmian bonusów, danych graczy i mechanik.
- **Najbliższy pakiet:** przegląd scen pomieszczeń (kontynuacja przestrzeni pomiędzy poziomami), bezpieczny **podgląd poziomów 1–5 bez zmiany zapisu postaci**, dopracowanie interfejsu i grafiki. Obecny test poziomów w Laboratorium jest zapisywany w danych postaci, więc nie używać go beztrosko.
- **Pełne archiwum**: po każdym większym etapie podać ZIP całego repozytorium i aktualne pełne przekazanie; nie tylko pojedyncze pliki ani mini-paczkę.

### Potwierdzenie publikacji Aktu V — 9.12.2026
Instalator `WDROZ_AKT_V.bat` zgłosił `OPUBLIKOWANO: 6 obrazow Aktu V (25-30) w main`. Niezależny odczyt GitHub API potwierdził obecność **6/6 wybranych obrazów** w `test-build281/assets/bosses/`, gałąź `main`:
- `boss-25-zniwiarz-szybow.webp` (273116 bajtów)
- `boss-26-straznik-reaktora.webp` (297528 bajtów)
- `boss-27-eksperyment-omega.webp` (343222 bajty)
- `boss-28-kaplan-otchlani.webp` (290702 bajty)
- `boss-29-awatar-skazenia.webp` (366960 bajtów)
- `boss-30-herold-otchlani.webp` (316040 bajtów)

Commit publikacji grafik: `4e67a1a21381ad0d390895442e737b4af1f823da`. Grafiki **są już w repo** — nie trzeba powtarzać instalatora ani przesyłać obrazów ponownie. W Supabase skonfigurowano wszystkich 30 bossów; testy sztucznych zwycięstw 25–30 przeszły w transakcji `ROLLBACK`, bez wpływu na konta, nagrody i postęp. **Niezrealizowane:** pełny test przeglądarkowy normalnej ekspedycji do bossów V aktu, ostateczny balans i dalsze rozbudowanie gry. Balans odłożyć do końca.

## AKT V — NAJNOWSZA AKTUALIZACJA 9.12.2026
**Stan:** 30/30 bossów skonfigurowanych w Supabase ASHEN, mapowanie portretów 25–30 dodane do `test-build281/js/expeditions.js`. Migracja: `test-build281/multiplayer/supabase/020_act5_bosses_25_30.sql`. Test SQL 24–30 przed migracją i odczyt 30/30 po migracji pomyślny. Sześć sztucznych zwycięstw 25–30 przez zamrożenie składu, rozstrzygnięcie, odznakę, indywidualny łup i progresję: **przetestowano z `BEGIN ... ROLLBACK`**, bez trwałej ingerencji w konta lub ekwipunek. Nie przeprowadzono realnego przeglądarkowego testu Actu V. Balans odkładamy na sam koniec, parametry są jedynie roboczymi wartościami technicznymi.

**WYBRANE OSOBNE GRAFIKI 25–30 (każda 1086 × 1448, docelowo WebP):**
1. **25 Żniwiarz Szybów** — **pierwsza** wersja z ciepłym oświetleniem szybu i żółtymi akcentami; drapieżny półmechaniczny łowca z chwytną dłonią i mechanicznymi nogami. Nie zastępować późniejszymi podobnymi wariantami.
2. **26 Strażnik Reaktora** — wybrany **dwunożny potężny robot R-01 z działami w ramionach**, stojący w ciemnej hali z czerwono-pomarańczowym reaktorem. Nie mylić z kilkoma niezaakceptowanymi lewitującymi kulami.
3. **27 Eksperyment Omega** — olbrzymi mutant z pojemnikami czerwonego płynu w czerwono oświetlonym laboratorium.
4. **28 Kapłan Otchłani** — zatwierdzona **ciemniejsza** wersja kapłana w zniszczonych szatach, z laską i umiarkowaną turkusową poświatą, bez prześwietlonej niebieskiej aureoli.
5. **29 Awatar Skażenia** — **pierwsza** wersja ogromnego potwora o popękanym pancerzu, zielonym świecącym rdzeniu klatki piersiowej i toksycznej zielonej mgle. Późniejsze wersje z poprawkami szumu odrzucono.
6. **30 Herold Otchłani** — **drugi** czytelniejszy wariant ogromnego biomechanicznego kolosa z turkusową energią w piersi i oczach, wyraźniejszym, mniej nakrapianym pancerzem. Klimat poprzedniego wariantu nieco mroczniejszy, ale użytkownik ostatecznie wybrał drugi ze względu na czytelność w grze. Robocza nazwa `Herold Otchłani` odrębna od `Serce Otchłani` — to ostatnie jest finałem Starć (poziom 50).

**OPRAWA CAŁEGO AKTU:** przeciwnicy ze Starć 41–50 mają częste chłodne niebiesko-turkusowe akcenty. W przyszłości można subtelnie ujednolicić kolorystyczną tożsamość Starć i Ekspedycji, ale **nie przerabiać obecnie zatwierdzonych wizerunków**. Nie zwiększać ziarna przez słowa `gritty/ultra-detailed` przy generowaniu.

**Publikacja WebP:** zebrano te sześć dokładnych zatwierdzonych grafik w paczce `ASHEN_AKT_V_GRAFIKI_25-30_I_PRZEKAZANIE.zip`, razem z `WDROZ_AKT_V.bat`, PowerShell i sumami SHA256. Potwierdzono publikację w GitHub `main` następujących plików `boss-25-zniwiarz-szybow.webp`, `boss-26-straznik-reaktora.webp`, `boss-27-eksperyment-omega.webp`, `boss-28-kaplan-otchlani.webp`, `boss-29-awatar-skazenia.webp`, `boss-30-herold-otchlani.webp`. **Publikacja potwierdzona bezpośrednio w GitHub API (commit `4e67a1a`).**

**DALSZY PRIORYTET PO ZAMKNIĘCIU AKTU V:** lokacje i grafiki UI, urozmaicenie mechanik, zwiad i frakcje, spójność fabularna, pełna lista łupów. Balans na końcu. **Ważne:** po każdym większym etapie dostarczać pełny ZIP repozytorium i aktualne pełne ustalenia, nie jedynie paczkę różnic.


# ASHEN – KRONIKI UPADKU
## Pełne przekazanie projektu do nowego czatu
**Stan na: 9 grudnia 2026 — aktualizacja po wdrożeniu serwerowym Aktu V.** Dokument jest aktualizowanym punktem odniesienia; zawsze porównuj go z bieżącym stanem repozytorium i Supabase. Nie przedstawiaj elementów planowanych jako wdrożonych.

### 0. INSTRUKCJA DLA NOWEGO CZATU — PRZECZYTAJ NAJPIERW
Jesteś kontynuatorem projektu polskiej przeglądarkowej gry **ASHEN — Kroniki Upadku**. Użytkownik jest jedynym testerem; jego krótkie „ok”, „pasuje”, „świetnie” oznacza **zgodę i polecenie dalszego działania**, a nie zatrzymanie prac ani kolejne pytanie o zgodę. Działaj samodzielnie w repozytorium i w bezpiecznych testach, pokazuj konkretne wyniki. Nie obiecuj pracy w tle.

**Najważniejsza decyzja użytkownika z 9.12.2026:** **BALANS NA SAMYM KOŃCU.** Priorytet: jak najwięcej gotowych grafik, kompletne akty i lokacje, bogatsze UI, brakujące systemy rozgrywki, zawartość przed matematycznym strojeniem statystyk, szans i nagród. Aktualne statystyki Aktu III są **robocze**, nie optymalizuj ich teraz.

**Drugie najważniejsze wymaganie:** regularnie dostarczaj **całą grę** oraz **szczegółowe ustalenia do nowego czatu**. Nie wysyłaj tylko różnic ani urywka opisu. Zawsze dołącz odnośnik do pełnego archiwum aktualnego commitu GitHub, dokument przekazania oraz rozróżnij: repozytorium ≠ kopia danych Supabase. Jeśli archiwum nie zostało realnie utworzone lokalnie, nie nazywaj samego dokumentu „pełną grą”.

### 1. ŹRÓDŁA I LINKI
- Repozytorium aktualnej gry: https://github.com/Mitrudil/ashen-060-preview
- Główna gałąź: `main`
- Gra: https://mitrudil.github.io/ashen-060-preview/test-build281/
- Główny katalog kodu gry w repo: `test-build281/` (nie pomylić z poprzednim repo `Mitrudil/ashen-game` dla starszych wydań).
- Potwierdzony commit po testach Aktu III: `d09694844d9215ef527b13e7ca6dbe7b2702247d`. Przy następnym przekazaniu sprawdź nowszy HEAD.
- Pełny ZIP gry na konkretnym commicie: https://github.com/Mitrudil/ashen-060-preview/archive/d09694844d9215ef527b13e7ca6dbe7b2702247d.zip
- Alternatywnie HEAD main: https://github.com/Mitrudil/ashen-060-preview/archive/refs/heads/main.zip
- Folder źródeł głównych: `test-build281/js/game.js`, `expeditions.js`, `clans.js`, `cloud.js`, CSS, grafiki `assets/`, skrypty SQL `multiplayer/supabase/`.
- **Supabase:** połączony projekt o nazwie **ASHEN**, nie myl go z projektem **alladyn-kalkulator**. W Supabase są logowanie, profile, frakcje, ekspedycje, raporty i zapisy. **Pobrany ZIP GitHub nie zawiera aktualnych rekordów bazy danych, użytkowników ani treści zapisów chmurowych.**
- Starsze wersje i skrypty instalatorów pozostają pomocnicze. Priorytet ma `main` oraz realny stan bazy.

### 2. SPOSÓB PRACY I PUBLIKACJE
- Użytkownik oczekuje samodzielnego wdrażania kodu tekstowego przez połączone narzędzia GitHub i bezpiecznej obsługi Supabase. Grafiki binarne historycznie publikowano przez lokalne skrypty `.bat`, gdy GitHub connector nie umożliwiał bezpośredniego przesyłania obrazów. Nie twierdź, że możesz publikować binaria, jeśli tego nie przetestowano.
- Windows: sprawdzone działające lokalne repo w `C:\Users\Komputer\Downloads\ASHEN\ASHEN_222_PUBLIKACJA_POPRAWIONY_SKRYPT\repo-ashen-060-preview`. Użytkownik wykonał `git pull origin main` i wdrożył grafiki Aktu III przez `WDROZ_AKT_III.bat`. Commit instalatora: `810578d`.
- Instalator odmawia pracy, jeśli są nieśledzone pliki; dawny `test-build281/js/expeditions.js.BACKUP_PRZED_AKT_II` został bezpiecznie przeniesiony poza repo. Rozbieżność lokalnej gałęzi rozwiązywano `git pull origin main`.
- Publikuj poprawki w małych, testowalnych krokach. Nie resetuj danych bez przyczyny. Wszystkie postacie i konta są testowe, ale nie jest to pozwolenie na bezrefleksyjne usuwanie.
- Użytkownik chce **dwie paczki aktualizacji**, kiedy sensowne: pełna wersja oraz paczka podmiany, bez zbędnych plików. Przy przekazaniu do nowego czatu zawsze też wersjonowany pełny ZIP repozytorium.
- Użytkownik chce **wyłącznie darmową grę**, bez Premium i mikropłatności.
- Nowe funkcje zastępują stare: usuwaj przestarzałe przedmioty, bonusy i ścieżki zamiast utrzymywać martwą kompatybilność.
- Użytkownik testuje m.in. w incognito; pamiętaj, że storage może być współdzielony z wersją produkcyjną.

### 3. FABUŁA — PIĘĆ AKTÓW, RÓŻNE WĄTKI W TRYBACH
**Obowiązuje:** `test-build281/data/ASHEN_KANON_FABULY.md`. Gra ma pięć aktów wspólnej historii:
1. **Akt I — Prawo Popiołu**: ruiny i złomowisko, pierwsi szabrownicy, tropy Upadku.
2. **Akt II — Żelazne Prawo / Ziemie Bezprawia**: gangi, Egzekutor, konwoje, haracze, najemnicy; bez biologicznych mutantów.
3. **Akt III — Skażona Strefa**: kwarantanna, eksperymenty, zarodniki, mutanci, izolatoria.
4. **Akt IV — Martwy Sektor**: według rozdziałów Starć 31–40, nie przejmuj automatycznie niezatwierdzonych pomysłów.
5. **Akt V — Rdzeń Otchłani**: wątek najgłębszych instalacji i rdzenia, finał świata.

Starcia mają **własnych** bossów: Akt II Egzekutor, Akt III Matka Skażenia, Akt IV Strażnik Zero, Akt V Serce Otchłani. **Nie powtarzaj tych samych postaci jako bossów ekspedycji.** Zwykłe Wyprawy, Starcia, Anomalie i Ekspedycje mają różne lokacje i wątki tego samego aktu. Gracz ma Dziennik odkryć do ponownego czytania fabuły.

### 4. EKSPEDYCJE FRAKCYJNE — BOSOWIE 1–18
**Akt I**: 1 Rzeźnik ze Złomowiska, 2 Kanałowy Pożeracz, 3 Trzej Bracia Rdzy, 4 Pies Theta, 5 Doktor Zarazy, 6 Strażnik Bunkra (finał B-9).

**Akt II**: 7 Komendant Północnej Bramy, 8 Wilki Czarnej Linii, 9 Chemik Czarnych Pieców, 10 Strażnicy Żelaznego Konwoju, 11 Sąd Czerwonego Placu, 12 Marszałek Bezprawia (finał — Żelazna Cytadela). Grafiki 07–12 wdrożone w commit `3dbb7c0`.

**Akt III — GRAFIKI I KONFIGURACJA SERWERA WDROŻONE:**
13. **Nadzorca Czarnego Kordonu** — brama kwarantanny; dowódca + dron.
14. **Siostry Izolatorium** — dwie zakażone sanitariuszki, różne bronie; izolatorium.
15. **Pożeracz Zbiorników** — jedna olbrzymia bestia, zalany Zbiornik C-4.
16. **Straż Laboratorium H-13** — trójka różnych ludzi: masywny łysy tarczownik, strzelec, starszy technik z cybernetyczną ręką; w laboratorium.
17. **Nosiciel Pierwszego Wzoru** — pojedynczy szybki mutant **P-417** z olbrzymią zmutowaną ręką w zielonej zrujnowanej szklarni. Wybrany **konkretny** wariant, różny od ciemnych industrialnych scen.
18. **Architekt Izolacji** — starszy naukowiec w egzoszkielecie podtrzymującym życie; podziemna centrala; finał ekspedycji Aktu III. **Nie jest Matką Skażenia**, ta należy do Starć.

Wszystkie sześć wybranych obrazów 13–18 w `test-build281/assets/bosses/`, nazwanych `boss-13-...` aż `boss-18-...`, opublikowano przez użytkownika w commicie `810578d`. Osobne mapowanie w `js/expeditions.js`. Użytkownik potwierdził: „ok, działa”.

W Supabase funkcja `ashen_expedition_boss` zna 1–18, `ashen_expedition_state` wyświetla 1–18, `ashen_expedition_create` akceptuje 1–18, `ashen_expedition_limits` ma robocze limity Aktu III. Migracja odzwierciedlająca wdrożony stan: `multiplayer/supabase/017_act3_bosses_13_18.sql`. **Zapis na GitHub i wdrożenie bazy to dwa oddzielne zdarzenia.** Robocze wartości nie są zatwierdzonym balansem.

**Testy wykonane 9.12.2026:** Wszystkich 6 bossów przeprowadzono w bazie przez zamrożenie i rozstrzygnięcie, a następnie przez sztuczne zwycięstwo z nagrodą i odznaką organizatora. Testy były w transakcjach `BEGIN ... ROLLBACK`; **bez trwałych zmian w postaciach, nagrodach i postępie**. Serwerowy `pg_cron` `ashen-expeditions-v032` działa co minutę, ostatnie odczytane uruchomienia: sukcesy. **Nie wykonano** jeszcze normalnej walki grupowej w przeglądarce ani realistycznego balansu; nie twierdź inaczej. Stan po testach: 0 ekspedycji, nagród i odznak Aktu III; próg frakcji `highest_unlocked=12`.

Pliki: `tests/ashen-act3-cycle-rollback.sql`, `tests/ashen-act3-supabase-audit.sql`, `data/AKT_III_RAPORT_KONTROLI_SERWERA.md`.

**Akt IV:** grafiki 19–24 zostały zatwierdzone i opublikowane, katalog i serwerowa zawartość wdrożone. Niezależna kontrola GitHub potwierdziła sześć WebP w `main` (commit `89f7762`). Pełna realna rozgrywka w przeglądarce i balans nie zostały jeszcze ukończone. **Akt V:** grafiki i serwer jeszcze nie są wykonane. Następny priorytet po wdrożeniu obrazów Aktu IV to osobne ilustracje 25–30, bez balansu.

### 5. ZASADY GRAFIK I UI (NIE NEGOCJOWAĆ BEZ POWODU)
- Oprawa mroczna, realistyczna, postapokaliptyczna, różnorodność sylwetek i scenerii, czytelne materiały.
- **Każdy boss osobno**, obraz 3:4, docelowo **1086 × 1448**, WebP; pełne ciało, widoczna broń i buty; zespoły przedstawiają właściwą liczbę przeciwników.
- **Bez dekoracyjnych napisów, numerów, ramek, logotypów UI na obrazie**, ale wiarygodne **napisy świata przedstawionego** (np. LABORATORIUM H-13, SEKTOR G-3, ZBIORNIK C-4) są mile widziane.
- **Bez cyfrowego ziarnienia, losowych kropek, sztucznego „grunge wszędzie”.** Nie przycinaj postaci w UI: `object-fit: contain`.
- Wybrane warianty grafik są wiążące. Nie zastępuj ich ponownymi wariantami, gdy użytkownik zatwierdził konkretny obraz.
- **UI ASHEN jako zasoby graficzne**: ramki, przyciski i ikony powinny być plikami graficznymi, nie prowizorycznymi zamiennikami CSS. Cienkie ramki, równe odstępy, teksty mieszczą się w ramach, grafiki centrowane.
- Globalne przyciski: zielone potwierdzenia, czerwone usuwanie; ramki cieńsze w Postaci, Ekwipunku, Wyprawach, Anomaliach.
- Pasek boczny: unikalne ikony; nie duplikować Kredytów/Złomu, które są na górnym pasku.
- Postać: duże ikony atrybutów, przycisk „i” do opisów; punkty do rozdania w tej samej stylistyce ramki, widoczne kółko poziomu, ramka Szczęście (liczba, ikona, opis).
- W ekwipunku: hover/klik otwiera okno bez zasłaniania przycisków; po akcji okno zamyka się; sloty broń/odzież/akcesoria/artefakty.
- Zestawy: 10 presetów, większe numery, aktywne zielone, brakujące czerwone, nazwy wielkimi literami. Przycisk informacyjny „i” otwiera **osobny modal** z opisem bonusów, nie rozwijaną sekcję psującą przewijanie.
- Wyprawy: odchudzone ramki i pola Trudność/Poziom/Czas, bez niepotrzebnych ikon; raport w globalnym stylu. Anomalie, Starcia i Wiadomości w spójnych ramkach.
- Sprawdzaj przewijanie strony i nakładanie elementów, bo były wcześniej błędy.
- Formalny standard: `data/ASHEN_STANDARD_GRAFIK_BOSSOW.md`.

### 6. MECHANIKI ROZGRYWKI
**Postać/ekwipunek**
- Archetypy: Tropiciel, Strażnik, Technik.
- Sloty: broń jedno-/dwuręczna (biała/palna/dystans), koszulka, kurtka/pancerz, spodnie, buty, rękawice, głowa, **trzy akcesoria** (nie pierścienie/amulet).
- Jakość: 5 poziomów od Zwykły do Mityczny; ulepszenia +1…+5.
- Przedmioty mogą mieć 0–3 gniazda artefaktów; przy zerze wyświetlać „Brak gniazd artefaktów”.
- Bazowe parametry przedmiotu, **w tym liczba ataków, nie rosną od poziomu postaci**. Zmiany pochodzą z prefiksów, sufiksów, gniazd artefaktów i setów.
- Broni dwuręcznej przypisuje się większe obrażenia i preferencję krytyka, ale matematyka balansu jest na później.
- 10 presetów współdzieli jeden ekwipunek; raz legalnie zapisany preset można ponownie założyć bez ponownego sprawdzenia wymagań tego samego przedmiotu.
- Akcesoria: zestawowy bonus dopiero przy **3/3**. Odzież: od 3 elementów, rośnie przy 4 i 5. Siła bonusu od **średniej jakości**, wynik jako **liczby całkowite**.
- 15 rodzin prefiksów oraz grupy sufiksów: ofensywne, krytyczne, przebicie, szybkość, celność, obrona, uniki, regeneracja, hybrydy. Poprawna gramatyka nazw; nie kopiować nazw BloodWars.

**Wyprawy**
- Proste PvE: Ruiny osiedla, Stary szpital, Posterunek wojskowy (rozszerzać fabularnie).
- Łupy przyznawane **automatycznie** przy zakończeniu; bez osobnego przycisku „odbierz”. **Ekwipunek zablokowany przez całą wyprawę**; Szczęście liczone z właściwej migawki, bez manipulowania sprzętem przed odbiorem.
- Szczęście jako cecha wpływająca na jakość łupów. Wstępne prefiksy: „Odkrywczy” (odzież) i „Zdobywczy” (akcesoria), nazwy tymczasowo przyjęte, wartości niezatwierdzone. Dawny limit +15 oceniono jako zbyt niski.

**Strefa Anomalii**
- Pięć regionów, regeneracja Rezonatora: **12 / 24 / 36 / 48 / 72 h**.
- Liczniki regionalne niezależne, ale wybór jednej anomalii blokuje wejście do innych do regeneracji.
- Katalog artefaktów **8 rodzin × 6 wariantów = 48**, brak prefiksów/sufiksów artefaktów.
- Rezonans liczy globalnie egzemplarze rodziny: 3 sztuki = bonus podstawowy, 6 = pełny; liczy się 6 najsilniejszych, powtórki możliwe.
- Artefakty jako łupy **wyłącznie ze Strefy Anomalii**, nie z normalnych wypraw.

**Ekspedycje frakcyjne**
- Przy zapisaniu/dodaniu do drużyny **nie zamrażaj ekwipunku**.
- Rozstrzygnięcie o **pełnej godzinie**; na **5 minut przed rozstrzygnięciem** migawka aktualnie założonego ekwipunku zostaje zamrożona. Do tego czasu gracz może zmieniać przedmioty.
- Rekrutacja, limity sumy poziomów, limit aktywnych wypraw, taktyki, raporty do Wiadomości, odznaki, indywidualne łupy. Użytkownik chce możliwość kooperacyjnej walki z bossami.
- **Nie przenoś zasady blokowania sprzętu ze zwykłych wypraw do frakcyjnych** — to dwa różne modele.
- Nagrody: obecnie funkcja serwera ma specyficzne unikatowe łupy dla 1–3, a 4–18 używają ogólnej tabeli; rozszerzenie zawartości łupów jest **do zaprojektowania**, balans zostawić na końcu.

**PvP i frakcje**
- PvP offline/online, limit **2 ataki dziennie na tego samego przeciwnika**, reset o północy, raport do obrońcy, bez trwałej utraty PŻ.
- Mała kradzież zasobów obrońcy, zabezpieczyć przed farmieniem.
- Zakaz atakowania członków własnej frakcji (sprawdzenie po stronie serwera); szpiegowanie własnej frakcji dozwolone.
- Plan „**Wywiad na Pustkowiach**”: przycisk „Wyślij zwiad” w profilu; 3 poziomy: Obserwacja (siła i styl), Rozpoznanie (części ekwipunku i bonusy), Infiltracja (szczegóły). **Nie przedstawiaj jako gotowej funkcji**.
- PvP Online/UI: brak paginacji, gdy tylko jedna strona; usunąć testowy napis „100 profili”; miniatury awatarów/fallback postaci.

**Kryjówka/frakcja**
- Kryjówka: magazyn, sypialnia, warsztat, legowisko, garaż, ambulatorium — po pięć poziomów.
- Osada/frakcja: budynki muszą mieć **prawidłową skalę**, nie stać na drogach, mieścić się w wyznaczonych polach; dla poziomów 1–5 dostrzegalna zmiana grafiki. Nie wycinać prymitywnie budynków z wielkiej planszy, to tworzy paski i artefakty.
- Do rozważenia zbrojownia frakcyjna: gracze udostępniają przedmioty do wspólnej puli, zachowując własność; presety mogą odwoływać się do pożyczonych przedmiotów tylko przy aktualnej dostępności. **Plan, nie wdrożenie**.

### 7. CO JEST ZATWIERDZONE, A CO NIE
**Zatwierdzone:** fabuła pięciu aktów i równoległych wątków, wybór i publikacja grafik 1–18, reguły blokad ekwipunku (różne dla PvE i frakcji), zestawy, artefakty i rezonans, Szczęście w Postaci, globalne przyciski, cienkie ramki, brak płatności, testy na darmowym Supabase, aktywny cron.
**Robocze:** dokładne wartości statystyk bossów, ekonomia i szanse nagród, wartości prefiksów Szczęścia, projekt bossów Aktu IV/V oraz nowe unikalne łupy.
**Nie wdrożone lub niepotwierdzone:** finałowa zawartość Aktów IV/V, „Wywiad na Pustkowiach”, zbrojownia frakcyjna, przeglądarkowy test realnej ekspedycji 13–18, pełny balans.

### 8. KOLEJNOŚĆ DALSZYCH PRAC (DECYZJA UŻYTKOWNIKA)
1. **Akt IV — Martwy Sektor:** sześć postaci **19–24** i mapowanie są gotowe, Supabase wdrożony, 6 WebP opublikowanych i niezależnie potwierdzonych na GitHubie. Później test realnego przebiegu ekspedycji w przeglądarce.
2. **Akt V — Rdzeń Otchłani:** analogicznie sześć bossów **25–30**, nie dublować Serca Otchłani.
3. Grafiki lokacji Starć, Wypraw, Anomalii, Ekspedycji, ikon i ramek; brakujące systemy (zwiad, rozwój frakcji, przedmioty, interfejs).
4. Domknąć zawartość pięciu aktów, przetestować funkcjonalność.
5. **Balans dopiero na końcu.**

Można zmieniać kolejność prac graficznych na życzenie użytkownika. Nie używaj starych list projektowych 30 bossów jako definitywnego kanonu bez sprawdzenia ostatnich decyzji i kodu.

### 9. WAŻNE ZASADY BEZPIECZEŃSTWA I WIARYGODNOŚCI
- Nie przekazuj kluczy Supabase `service_role`, haseł ani danych osobowych.
- W testach SQL używaj transakcji `BEGIN ... ROLLBACK` i sprawdzaj po nich brak trwałych rekordów; symulacje nie są testem uczciwego balansu.
- Przy modyfikacji bazy najpierw porównaj bieżące definicje funkcji. Stare kopie SQL nie mogą ślepo nadpisywać nowszych funkcji.
- To, że archiwum zawiera SQL migracji, **nie oznacza, że zawiera pełną kopię bazy Supabase**. Kopia SQL i dane użytkowników to różne rzeczy.
- Odnotowuj konkretne commity GitHub i rzeczywiście przeprowadzone testy. „Nie sprawdzono” jest lepsze niż fikcyjne „działa”.
- Jeżeli grafika została zaakceptowana, **przejdź do następnej**, nie generuj ponownie tej samej postaci.
- **Po większym etapie i przy zmianie czatu: odśwież ten dokument i podaj pełny ZIP gry.**

### Aktualizacja 9.12.2026 — AKT IV WDROŻONY PO STRONIE SERWERA
- **Bossowie 19–24 są już zdefiniowani w Supabase ASHEN:** 19 Naczelnik Śluz (1), 20 Patrol Czerwonego Sygnału (2), 21 Żelazny Cerber (1), 22 Oddział Protokół Nocny (3), 23 Widmowy Operator (1), 24 Marszałek Głuchej Sieci (1).
- Funkcje `ashen_expedition_boss`, `ashen_expedition_limits`, `ashen_expedition_state`, `ashen_expedition_create` rozszerzone do 24. Ograniczenia CHECK dla boss_id i progu odblokowania rozszerzono do 30 na przyszły Akt V; resolver podnosi próg do 30. Migracja: `test-build281/multiplayer/supabase/018_act4_bosses_19_24.sql`. Test SQL 18–24 pomyślny przed wdrożeniem, odczyt 24/24 poprawny po wdrożeniu.
- `test-build281/js/expeditions.js` ma mapowanie portretów 19–24. **Wszystkie sześć plików WebP 19–24 jest już opublikowanych na GitHubie przez użytkownika przy użyciu `WDROZ_AKT_IV.bat`.** Niezależnie potwierdzono obecność sześciu dokładnych nazw w gałęzi `main`, commit `89f7762908dc2c8d1ee2d47ccb63642121386731`.
- Wybrane warianty grafik: #19 agresywny Naczelnik ze zdjęcia `Postapokaliptyczny strażnik bunkra-3.webp` (śluza Z-03); #20 dwóch odmiennych patrolowców — smukły zwiadowca, ciężki strzelec (Z-04); #21 mniejszy szum, czworonożny robot z działem na grzbiecie (Z-04); #22 snajper, ciężki tarczownik, inżynierka z terminalem (Z-04), wybrano wersję po redukcji szumu; #23 lewitujący, częściowo przezroczysty Widmowy Operator w centrali z czerwonymi monitorami — **ta wersja**, nie człowiek z tabletem; #24 **ostatnio wybrany** Marszałek: łysy dowódca w poszarpanym płaszczu, krzyczący z uniesioną dłonią i ciężką bronią, czerwone światła i ekran mapy; użytkownik wybrał ten wariant zamiast wcześniejszego z zieloną bronią.
- **Nie zastępuj tych wybranych obrazów kolażami.** Powstałe wcześniej plansze zbiorcze Aktu IV/V były błędnymi generacjami, nie są zatwierdzonymi assetami gry.
- **Wykonano sześć testów sztucznych zwycięstw bossów 19–24** w transakcji `BEGIN ... ROLLBACK`: każdy pomyślnie tworzył raport, jedną nagrodę, odznakę organizatora i odblokowywał kolejnego bossa. Wstępny test wykrył ograniczenie `ashen_boss_badges_boss_id_check` do numeru 20 — zostało naprawione osobną migracją `019_act4_fix_boss_badges_limit.sql`, odtąd `boss_id BETWEEN 1 AND 30`. To test mechanizmu, **nie uczciwego balansu ani realnej walki online**.
- **Balansem nie zajmujemy się teraz**: wartości parametrów 19–24 to placeholdery, wyraźnie robocze.
- **Następny kierunek**: po opublikowaniu i zweryfikowaniu grafik 19–24 przygotować sześć **osobnych** bossów 25–30 do Aktu V; sprawdzić kanon Starć 41–50 i nie kopiować Serca Otchłani.
- **Kopie nowy czat**: po każdym większym etapie dostarczać bieżące archiwum `main` z GitHub oraz aktualizowany dokument. Lokalne paczki ZIP grafik to dodatek — nie zastępują pełnej gry.

### 10. PIERWSZA WIADOMOŚĆ DO NOWEGO CZATU
„Kontynuujemy ASHEN — Kroniki Upadku. Przeczytaj plik `PRZEKAZANIE_DO_NOWEGO_CZATU_2026-12-09.md`, `ASHEN_KANON_FABULY.md`, `ASHEN_STANDARD_GRAFIK_BOSSOW.md` oraz sprawdź bieżący stan repo `Mitrudil/ashen-060-preview` i Supabase ASHEN. Mamy bossów ekspedycji 1–24 na serwerze, Akt III opublikowany i przetestowany, Akt IV ma potwierdzoną publikację sześciu obrazów WebP; następnie Akt V, interfejs i brakujące funkcje. **Balans zostawiamy na sam koniec.** Krótkie «ok» to polecenie kontynuowania. Po każdym etapie aktualizuj pełny ZIP gry i dokument przekazania. Nie pytaj o fakty już zawarte w przekazaniu.”


### Potwierdzenie publikacji — 9.12.2026
Instalator `WDROZ_AKT_IV.bat` zgłosił `OPUBLIKOWANO: 6 obrazow Aktu IV (19-24) w main`. Niezależny odczyt GitHub API potwierdził **6/6 plików**:
- `boss-19-naczelnik-sluz.webp`
- `boss-20-patrol-czerwonego-sygnalu.webp`
- `boss-21-zelazny-cerber.webp`
- `boss-22-oddzial-protokol-nocny.webp`
- `boss-23-widmowy-operator.webp`
- `boss-24-marszalek-gluchej-sieci.webp`
Commit publikacji: `89f7762908dc2c8d1ee2d47ccb63642121386731`. **Nie trzeba ponownie przesyłać tych grafik.** Przy kolejnym przekazaniu podać aktualny ZIP całego repozytorium z nowszego commitu wraz z tym dokumentem. Następny etap: koncepcje bossów Aktu V; balans na końcu.
