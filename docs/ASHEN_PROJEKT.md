# ASHEN — Kroniki Upadku: dokument główny projektu

> Stan wiedzy: 2026-12-30 — Build 281 V32.2 (Handlarze — dymki i nazwy). Dokument jest źródłem ustaleń projektowych; NIE zastępuje testów kodu. Każda aktualizacja gry powinna aktualizować ten plik w tym samym pakiecie zmian.
>
> Oznaczenia: **ZATWIERDZONE** = decyzja projektowa; **WDROŻONE (commit)** = potwierdzone historią repozytorium; **DO WERYFIKACJI** = nie sprawdzono obecnego zachowania kodu; **PLAN** = jeszcze nieukończone.

## 1. Projekt i zasady pracy
- Nazwa: **ASHEN — Kroniki Upadku**, przeglądarkowa gra RPG w świecie postapokaliptycznym, automatyczna walka z raportami; inspiracje: BloodWars i dawne gry przeglądarkowe.
- Repozytorium robocze 0.6: `Mitrudil/ashen-060-preview`; starsze: `Mitrudil/ashen-game`.
- Najnowszy potwierdzony commit w chwili powstania dokumentu: `d6b1277` (Build 281, Szczur kanałowy), 2026-12-12.
- Brak mikropłatności i Premium. Jedyny tester: Mitrudil; testowe dane/konta mogą być resetowane.
- Balans szczegółowy odkładamy do późniejszego etapu; priorytetem są działające mechaniki, wygląd i spójność.
- Nowa mechanika zastępująca starą powinna usuwać przestarzały kod, bonusy i testy; nie utrzymywać sztucznej zgodności.
- Dla większych zmian dostarczać pełną paczkę i paczkę podmiany, gdy dotyczy lokalnej dystrybucji.
- **Zasada obowiązkowa:** przy każdej zmianie wersji/builda aktualizować rozdziały „Stan”, „Decyzje”, „Otwarte zadania” i „Dziennik”. Nie wolno oznaczać jako wdrożone czegoś, czego nie sprawdzono.

## 2. Interfejs i grafika — ZATWIERDZONE
- Klimat: mroczny, realistyczny postapokaliptyczny; bez nadmiaru jasnych kropek/szumu.
- **Potwierdzone 28.12.2026 przez Marcina:** unikać dekoracyjnych kropek na wszystkich kolejnych grafikach ASHEN, także w Strefie Anomalii. Dopuszczalne pojedyncze elementy wynikające z fabuły (np. światło lampy, konkretne opadające śruby); nie dodawać rozproszonych świetlnych drobin, iskier, sztucznego ziarna, szumu, nalotu ani efektu gwiezdnego pyłu. Preferować duże czytelne formy i płynne przejścia tonalne; zachować realistyczną fakturę materiału, nie przyciemniać ilustracji dekoracyjnym filtrem.
- Elementy ozdobne interfejsu (ramki, ikony, przyciski) mają być autorskimi assetami graficznymi, a nie odtwarzanymi przypadkowo w CSS.
- Jednolity styl cienkich ramek; treści wycentrowane, bez wychodzenia poza pola.
- Zielone przyciski zatwierdzania, czerwone usuwania; wspólny styl globalny.
- Menu boczne ma własne ikony; kredyty i złom znajdują się na górnym pasku.
- W Postaci ramka punktów do rozdania ma być spójna z resztą, przy atrybutach ikona informacji; wyświetlać Szczęście.
- Podglądy przedmiotów i opisy bonusów otwierają się w oknach nakładanych, bez niszczenia układu i przewijania.
- W Zestawach aktywny zestaw jest podświetlany na zielono; możliwość wyświetlenia pełnych bonusów poprzez „i” w osobnym oknie.
- W osadzie budynki muszą mieścić się w przeznaczonych miejscach (nie na drogach), zachowywać odpowiednią skalę i dawać wyraźnie inne wizualnie poziomy rozbudowy.
- **30.12.2026:** w kolejnych pomieszczeniach Kryjówki różnicować architekturę, umiejscowienie i wygląd drzwi, ustawienie kamery i wyposażenia między modułami. Zachować wspólny styl Schronu 17 oraz spójną perspektywę poziomów jednego pomieszczenia. W Laboratorium od poziomu 3 wykorzystywać referencje zatwierdzonych artefaktów ASHEN, nie przypadkowe minerały.
- Grafiki bossów: spójne rozmiary, generowane osobno, bez wycinania z kolaży; czytelne sylwetki i ograniczony szum.

## 3. Postać, przedmioty i zestawy — ZATWIERDZONE
- Archetypy: Tropiciel, Strażnik, Technik.
- 10 presetów wyposażenia, wspólne przedmioty; ekwipunek zablokowany podczas zwykłej wyprawy.
- Sloty: broń biała/palna/dystansowa 1h i 2h, koszulka, kurtka/pancerz, spodnie, buty, rękawice, głowa, 3 akcesoria.
- 5 poziomów jakości: Zwykły → Mityczny; ulepszenia +1 do +5; od 0 do 3 gniazd artefaktów.
- Bazowe parametry typu broni, w tym liczba ataków, NIE wzrastają automatycznie z poziomem postaci; rozbudowa statystyk pochodzi z cech, prefiksów/sufiksów, artefaktów i kompletów.
- Nazewnictwo prefiksów i sufiksów ma być odrębne od BloodWars, preferowane nazwy jednowyrazowe; projekt obejmuje 15 rodzin prefiksów i grupy ofensywne/defensywne/hybrydowe.
- Set akcesoriów daje bonus dopiero przy 3/3 elementach. Zestaw odzieży daje bonus od 3 elementów, zwiększany przy 4 i 5.
- Premia setu zależy od **średniej jakości** elementów, nie najgorszego; UI pokazuje liczby całkowite.
- Preset zapisany po legalnym założeniu przedmiotu może później przywrócić ten konkretny przedmiot bez ponownego sprawdzenia wymagań; dalsze warunki i przypadki brzegowe sprawdzić w kodzie.
- Przy 0 gniazdach UI: „Brak gniazd artefaktów”, nie „0/3”.

## 4. Wyprawy, Szczęście, PvP
- Zwykłe wyprawy: Ruiny osiedla, Stary szpital, Posterunek wojskowy; progres dystansu bliskie → średnie → dalekie. Nagrody przyznawane automatycznie, bez przycisku odbioru.
- Zablokowany na czas wyprawy ekwipunek determinuje Szczęście używane przy losowaniu łupu; nie można przełączać presetów przed odbiorem, by zmienić wynik.
- Prefiksy związane ze Szczęściem, roboczo zaakceptowane nazwy: „Odkrywczy” (odzież) i „Zdobywczy” (akcesoria). Wartości premii nie są ostateczne.
- PvP: maksymalnie 2 ataki dziennie na tego samego przeciwnika, reset o północy, raport do obrońcy, bez trwałej utraty PŻ; łup zasobowy mały, aby uniknąć farmienia.
- Zakaz atakowania członków własnej frakcji egzekwowany na serwerze; szpiegowanie własnej frakcji dozwolone.
- Plan „Wywiad na Pustkowiach”: Obserwacja / Rozpoznanie / Infiltracja, uruchamiany z profilu rywala.
- PvP online UI: bez paginacji przy jednej stronie, bez testowego „100 profili”, awatary graczy lub fallback.

## 5. Frakcje i ekspedycje — ZATWIERDZONE
- Wspólne walki z bossami jako ważna funkcja klanów. Limit miejsc i uczestników zależy m.in. od sumy poziomów; indywidualne łupy i raporty.
- Ekspedycje kończą się o pełnych godzinach. Na 5 minut przed startem (np. 12:55 przed 13:00) następuje snapshot i blokada założonego ekwipunku uczestników. Przedtem sprzęt można zmieniać.
- Akceptowany test ekspedycji #19 w V158: 5 rund, 490 obrażeń, 268/339 PŻ, +150 XP, +160 kredytów, +40 złomu; snapshot READY 23:00, auto-start 23:05 — przykład testowy, nie norma harmonogramu.
- Rozważyć przyszłą zbrojownię klanową: prywatne przedmioty wypożyczane do wspólnej puli, z zachowaniem własności; nie traktować jako wdrożone.

## 6. Anomalie i artefakty — ZATWIERDZONE
- Pięć regionów, regeneracja Rezonatora odpowiednio 12/24/36/48/72 godzin. Niezależne liczniki; jedna aktywna historia naraz, po jej ukończeniu można wejść do innego odblokowanego, gotowego regionu (uściślenie V105 / V23.1).
- Artefakty tylko w Anomaliach; 8 rodzin × 6 wariantów = 48 typów, bez prefiksów/sufiksów.
- Rezonans liczy maksymalnie sześć najsilniejszych egzemplarzy z rodziny, powtórzenia dozwolone; progi aktywacji 3 i 6.
- Dziennik odkryć pozwala powtórnie czytać historię.
- V23.5: wszystkie 36 obecnych historii posiada własną ilustrację (12/12/4/4/4), widoczną w aktywnej scenie, ostatnim raporcie i odkrytym wpisie dziennika. Jedna ilustracja na historię, nie na każdą scenę. Bez ujawniania historii w menu. Dalsza rozbudowa liczby historii niezatwierdzona; drobne poprawki grafik dopiero po wspólnej ocenie w grze.
- V23.7: Marcin zaakceptował układ sceny: ilustracja po lewej, treść, decyzje A/B/C lub obowiązkowe starcie po prawej, na wąskim ekranie jedna kolumna. Raport końcowy V23.6 zaakceptowany bez dalszych zmian układu.
- **ODŁOŻONE (28.12.2026):** Marcin chciałby docelowo zmieniających się ilustracji wraz z przebiegiem scen, w tym osobnych wizerunków przeciwników przy starciach. Pomysł po obecnym etapie dopracowywania zakładek; nie generować teraz nowych grafik (czas/moc obliczeniowa). Aktualnie pozostaje jedna ilustracja na historię, przyszłe motywy/portrety nie powinny zdradzać przeciwników przed ich ujawnieniem. Dokładna liczba i zakres później do ustalenia.

- **V23.8:** po screenach tester281.370–372 Marcin zaakceptował układ V23.7, ale walka była zbyt ukryta. Podsumowanie wyniku, przeciwnika, rund i obrażeń w prawej kolumnie aktywnej sceny po starciu oraz raportu końcowego. Pełne statystyki i przebieg w niezależnym oknie, bez rozwijania długiej listy pod sceną. Pokazać rzeczywiste znaczenie wyniku dla szansy na artefakt i nagród (w próbie wyłącznie ślad). Bez zmiany samych formuł.

- **V23.9:** Marcin zaakceptował podsumowanie V23.8 (tester281.373). Raport końcowy jest tymczasowy: przycisk Zamknij raport i automatyczne zamknięcie przy opuszczeniu zakładki; można od razu wybrać następny gotowy region. Nie zamykać aktywnej historii. W Dzienniku odkryć przechowywać ostatni rzeczywisty rozliczony wynik dla każdej odkrytej historii; próba bez nagród nie jest odkryciem. Starsza historia bez zapisu wyniku zachowuje dotychczasową czytelnię.

- **V23.10** Marcin zaakceptował pakiet po recenzji Strefy. Czytelnia pokazuje jedną scenę, wybraną opcję i konsekwencję, a raport ma własną stronę. Widoczny wynik walki w piątej scenie pozostaje. Kolejna losowa próba tego regionu tylko w trybie testowym. Koszt energii pozostaje do późniejszego balansu.

- **V23.11** zaakceptowana grafika „Milczący obserwator” V3: teleskop na niższym stanowisku z dostępem do okularu z tarasu, ustawiony w głąb krateru zgodnie z tekstem sceny. Odrzucone wersje przypominające działo lub z nielogicznym kierunkiem soczewki i niedostępnym okularem.

## 7. Fabuła i bossowie — ZATWIERDZONE / DO WERYFIKACJI W KODZIE
- Wspólny pięcioaktowy świat; Starcia, Anomalie i Ekspedycje opowiadają różne wątki/odwiedzają inne lokacje; postęp rozdziałami w Starciach i Anomaliach.
- Katalog docelowy: 30 bossów ekspedycji, po 6 na akt.
- Akt II „Żelazne Prawo”: bandyci, najemnicy, rafinerie i Egzekutor; skażenie i zarodniki przesunięte fabularnie później. Maksymalnie jeden samotny człowiek-boss na akt, reszta to grupy, bestie i ludzie w maszynach.
- Zatwierdzone grafiki Aktu II #07–12, Aktu III #13–18, Aktu IV #19–24 i Aktu V #25–30. Szczegóły artystyczne zachowane w historii rozmów; dokładne ścieżki assetów do odczytu z repozytorium.
- Szczególnie: #11 Sąd Czerwonego Placu (Sędzia, Kat, Łowca); #12 Marszałek Bezprawia (pancerz wspomagany, czerwone mechaniczne oko, futrzany kołnierz i płaszcz).

## 8. Kryjówka, magazyn i handel
- Kryjówka: magazyn, sypialnia, warsztat, legowisko, garaż, ambulatorium — po 5 etapów rozbudowy. V28: podgląd 1–5 jak we Frakcjach, bez modyfikacji zapisu, odblokowań, premii i zasobów. Poziom schronu II nadal zablokowany dla gry, odrębny od poziomów pomieszczeń; V28.2–V28.7 pozwalają oglądać wszystkie sześć modułów: Centrum łączności, Zbrojownię, Laboratorium Anomalii, Hydroponikę, Centrum dowodzenia i Elektrownię, nie odblokowują mechanik. V28.1: pełny podgląd przed narzędziami, nazwy Poziom I/II, zapis i bezpieczeństwo w panelu Profil.
- **Warsztat V29 — ZATWIERDZONE:** rzeczywisty poziom modułu 1–5 ogranicza ulepszenie do +1…+5; rabaty odpowiednio 2/5/10/15/20% na kredyty i materiały, nie rdzenie. Sukces gwarantowany, bez utraty przedmiotu i zmiany jakości. Od poziomu 3 dostępny kalkulator łącznego kosztu do wybranego +1…+5 (bez wydawania środków; przy celu ponad poziomem modułu szacunek według obecnego rabatu, bez rozbudowy pomieszczenia). Ceny i rabaty do końcowego balansu. Zachować wcześniej istniejące ulepszenia ponad limit.
- V29.1: ramki wierszy i złoty wybór, nagłówki zgodne z Frakcjami/Ekspedycjami; kalkulator pokazuje bieżący → docelowy pancerz albo obrażenia min./maks. z rzeczywistej funkcji statystyk, bez zakupu.
- **Odkrywanie Kryjówki (ZATWIERDZONE 30.12):** grafika tylko obecnego poziomu, dla zablokowanego pokoju wyszarzona wersja poziomu 1; następny etap opisany przez bonus, bez jego ilustracji. II piętro wymaga rozbudowania wszystkich sześciu pomieszczeń I do progu z balansu (roboczo 3, rozważyć 2/4). Zastępuje wcześniejszą propozycję swobodnego wizualnego podglądu oraz braku wymogu rozwoju pierwszego piętra. Nie wdrożono.
- Sypialnia: 5 różnych, stylistycznie zgodnych z ASHEN ilustracji; unikać powtarzalnych kadrów i identycznego ustawienia łóżka.
- Magazyn V31: zwięzły nagłówek rzeczywistego poziomu i premii, 11 istniejących ilustracji w grupach 2/6/3, liczniki artefaktów i skrót do Ekwipunku. Bez limitów lub zmian mechanik; V31.1 doprecyzowuje opisy, podpowiedzi i skrót do Warsztatu. Test wizualny po synchronizacji.
- Kafelek „Materiały testowe” przeznaczony do usunięcia (decyzja użytkownika).
- Handel: rozważano jednego lub kilku handlarzy zamiast bezsensownego sklepu z samymi zwykłymi przedmiotami. Mechanika **nie jest jeszcze zatwierdzona**.
- Do decyzji: magazyn artefaktów w Kryjówce czy wyłącznie w Ekwipunku.

## 9. Towarzysze — stan na Build 281
- ZATWIERDZONE: większy widok wybranego towarzysza; poprawa duplikujących się/rozjechanych metalicznych teł; nie ograniczać maksymalnego poziomu zwierząt.
- ZATWIERDZONE: trzy coraz bardziej wyraziste stadia wizualne/treningowe; orientacja spójna z pozostałymi, **pysk Szczura kanałowego skierowany w prawo**.
- **Szczur kanałowy**, wdrożenie potwierdza commit `1b560ff` oraz publikacja `d6b1277` w Build 281:
  - Odblokowanie: poziom postaci 3.
  - Trening I: poziom postaci 5 i szczura 2.
  - Trening II: poziom postaci 10 i szczura 4.
  - Trening III: poziom postaci 17 i szczura 6.
  - Bez limitu poziomu.
  - Specjalizacja: dodatkowe materiały przy zwycięskich wyprawach. Bazowa szansa przy treningu I/II/III: 15/25/35%; dalej rośnie z poziomem szczura i Legowiska, maks. 100%.
  - Po sukcesie: 1–3 sztuki części mechanicznych, elektroniki lub chemikaliów; automatycznie w magazynie i raporcie.
  - Trzy graficzne pola zastępcze, **finalnych zaakceptowanych ilustracji nie podłączono**.
- Następny planowany towarzysz: **Lis pustkowi**.
- **DO WERYFIKACJI:** pełna lista już istniejących zwierząt, ich mnożniki, wzory rozwoju poziomu, koszty, szczegółowe warunki odblokowania. Nie wymyślać tych wartości bez odczytu kodu.


### Kanon Towarzyszy — zatwierdzony 2026-12-12 (10 gatunków)
**ZATWIERDZONE:** dokładnie dziesięć gatunków, jeden aktywny naraz, każdy ma 3 treningi, 3 odrębne grafiki i własną specjalizację. Bez limitu poziomu towarzysza. Balans końcowy później. Sześć podstawowych i cztery późniejsze.

| Gatunek | Poziom odblokowania | Rola | Stan mechaniki |
|---|---:|---|---|
| Kot cieni | 1 | więcej złomu | działa w wyprawach |
| Szczur kanałowy | 3 | części, elektronika, surowce | działa w wyprawach |
| Pies tropiciel | 5 | dodatkowy przedmiot | działa w wyprawach |
| Lis pustkowi | 8 | Szczęście / jakość łupów | podpięty do źródeł Szczęścia i migawki zwykłej wyprawy |
| Kruk zwiadowca | 10 | doświadczenie | działa w wyprawach |
| Jastrząb ruin | 13 | celność | dodano premię do lokalnego PvE 0.6 |
| Dzik pustkowi | 15 | pancerz i unik | działa w lokalnym PvE |
| Wilk popiołów | 20 | obrażenia | dodano premię do lokalnego PvE 0.6 |
| Sowa milczenia | 25 | wywiad / szpiegowanie | katalog i treningi; **integracja Wywiadu jeszcze niegotowa** |
| Waran skażenia | 30 | odporność / anomalie | katalog i treningi; **integracja Anomalii jeszcze niegotowa** |

- Poziomy odblokowania gatunków są zatwierdzone zgodnie z konwersacją. Progi treningów dla nowych gatunków są **robocze** do późniejszego balansu.
- Nowe grafiki: pola zastępcze dla szczura, lisa, jastrzębia, wilka, sowy i warana. Grafiki istniejącej czwórki pozostają.
- Błąd poprzedniej rewizji skorygowany: wcześniejsza „Sowa ruin” z bonusem medycznym i lis z kredytami **nie należą do kanonu**. Nie przyznajemy tych nagród. Dla zapisu gry zachowano techniczne ID `owl` dla Sowy milczenia, dzięki czemu nie znika wcześniej nabyty gatunek.
- Treningi i formuła PD pozostały we wspólnym systemie; tylko aktywny towarzysz zapewnia bonus.
- Nadal do sprawdzenia: testy manualne, interakcje Wywiadu i Anomalii oraz balans. Premie Jastrzębia i Wilka nie są na tym etapie integracją z serwerowym PvP ani ekspedycjami frakcyjnymi.
- Kod katalogu i efektów: commit `07f6fa3`; aktualizacja cache strony `6b64c11`.

## 10. Aktualny backlog
- **Ekspedycje — pakiet V30, wdrożenie UI, test ręczny otwarty (30.12):** czytelniejsze paski PŻ, wiersze archiwum i pełne etykiety, reset filtrów, większe obszary rozwijania rund, powrót na górę i następny/dostępny raport, weryfikacja czcionki nagłówka; wkład uczestników (obrażenia i ich udział, wyróżnienie lidera obrażeń bez nagród MVP); podgląd faktycznych możliwych nagród i unikatów odblokowanych bossów, bez spoilerów i niezatwierdzonych szans; filtr bossów wszyscy/pokonani/niepokonani. Zachować sześć kart i duży podgląd, prywatny koszt wsparcia, istniejące uprawnienia do pełnych raportów, zasady nagród (przedmiot wyłącznie założyciel zwycięskiej ekspedycji), wynik i balans. V30: następny raport na tej samej stronie historii dostępny wyłącznie uczestnikowi; podgląd faktycznej puli nagród zweryfikowany odczytem SQL. Docelowo centralny serwerowy opis nagród bez duplikacji danych w kliencie.
- **Kryjówka — aktualna decyzja po recenzji (30.12):** w wydaniu graczom brak podglądu przyszłych ilustracji; dla niezbudowanego/zablokowanego pomieszczenia wyszarzona grafika etapu 1, po budowie obraz rzeczywistego etapu, ujawniany dopiero po rozbudowie. Informować tylko o premii bieżącej i bezpośrednio następnej, nie całej tabeli rozwoju. Symulator wszystkich etapów wyłącznie testowy, niedostępny w publicznym wydaniu. Ochrona assetów: przyszłe obrazy poza publicznym repo/hostingiem, kontrola uprawnienia po stronie serwera, krótkotrwałe autoryzowane adresy; nie polegać na nazwach plików, ukryciu przycisków ani niejawności URL. Odblokowanie II piętra wymaga każdego pomieszczenia I na wspólnym progu (roboczo 3, 2/4 do porównania w balansie; relacja z wcześniejszym progiem postaci 20 do ustalenia). V30: zwykły widok i testowy rozdzielone; rzeczywiste premie, powrót do siatki, istniejące skróty zachowane. Ochrona assetów i odblokowanie II piętra pozostają otwarte.
- V29: zrzuty Marcina potwierdzają nagłówek, filtrowanie wizualne, 163 przedmioty i kalkulator kosztu. V29.1: po synchronizacji ocenić ramki, nagłówki i wynik statystyk przy zmianie celu, następnie Magazyn. Ręczne testy zakupu i limitów na różnych poziomach nadal otwarte; końcowy balans rabatów odłożony.
- V28.8: pobranie chmury rew. 217 potwierdzone; 165/165 rekordów, 172 widoczne w Ekwipunku (165 − 2 dawne ID baton + 9 artefaktów). Jedyna różnica porównania lastRegen. Trwałe rozliczanie zwrotów ekspedycji bez konfliktów pozostaje odrębnym zadaniem.
- V28.7: sprawdzić w grze trzydzieści grafik wszystkich sześciu modułów Poziomu II, niezależne przełączanie podglądów oraz niezmieniony poziom I i responsywność. Katalog wizualny gotowy; w przekazaniu zapisano zaakceptowany roboczy kierunek odblokowania i część mechanik, nadal bez implementacji. Szczegóły kosztów i balans do ustalenia.
- V27.3: #51 anulowana technicznie i rozliczona. Zwrot potwierdzony; nowa ekspedycja #53 zakończyła się prawidłowo remisem. Przy dalszych testach sprawdzać stan migawki i raport po pełnej godzinie. Nadal porównywać i zabezpieczać oba zapisy przy rzeczywistych różnicach.
- V23.10 Po synchronizacji sprawdzić czytelnię, marginesy kart, pasek próby i przycisk kolejnej próby. Następnie lekkie poprawki wybranych grafik zgodnie z nowym poleceniem Marcina. Osobne ilustracje scen i przeciwników, balans i ewentualne rozszerzenie do 60 historii odłożone.
1. Wykonać trzy finalne, spójne grafiki Szczura kanałowego (pysk w prawo), stopniowanie sylwetki i wyposażenia, podłączyć po akceptacji.
2. Przetestować wszystkie 10 gatunków; zatwierdzić grafiki nowej szóstki oraz wartości premii.
3. Połączyć Sowę milczenia z systemem Wywiadu, Warana skażenia z mechanikami Anomalii; audyt poziomowania i Legowiska.
4. Uporządkować magazyn i usunąć „Materiały testowe”; ustalić magazyn artefaktów.
5. Zaprojektować mechanikę handlarzy i ekonomię bez zbędnego sklepu.
6. Sprawdzać dokumentację, historię commitów i działanie gry przy każdej następnej aktualizacji.

## 11. Dziennik zmian dokumentacji
- **2026-12-12:** założono stały dokument po stwierdzeniu przerw w poprzednim dokumentowaniu; odtworzono zatwierdzone zasady z rozmów i skojarzono Build 281 z commitami GitHub. Nie wykonano pełnego audytu kodu.

- **2026-12-12 (rewizja):** dodano Lisa pustkowi i nową propozycję Sowa ruin, wraz z trzema etapami treningu, bonusami wypraw i polami na obrazy. Historia commitów w sekcji 9.

- **2026-12-12 (korekta kanonu):** odtworzono poprzednie ustalenia użytkownika o pełnej dziesiątce Towarzyszy. Usunięto błędną funkcję kredytową lisa i medyczną sowy; dodano Jastrzębia, Wilka, Warana; sowa nazywa się Sowa milczenia. Role, progi odblokowania i stan integracji odnotowano powyżej.

### Grafiki Towarzyszy i podgląd — 2026-12-12
- **ZATWIERDZONE GRAFIKI:** Szczur kanałowy 3 etapy (ostatni z miniaturowym kilofem), Lis pustkowi 3 etapy. Każdy zwrócony pyskiem w prawo; zwierzętom nie dodawać gogli.
- **PAKIET PRZYGOTOWANY LOKALNIE (NIE NA GITHUB):** `ASHEN_Towarzysze_Grafiki_Szczur_Lis.zip`, sześć plików `companion-rat-1.webp` … `companion-rat-3.webp` i `companion-fox-1.webp` … `companion-fox-3.webp`, przeznaczenie `test-build281/assets/rosters/`. Oryginały uzyskano z grafiki ChatGPT i przekształcono bez kadrowania w WebP; przesłanie binarnych obrazów przez dostępne narzędzia GitHub nie powiodło się. **Nie deklarować, że zostały wdrożone do live**.
- **WDROŻONY KOD UI:** w kolekcji każdy gatunek ma przyciski podglądu etapów I/II/III oraz duże okno, które nie zmienia statystyk ani nie wykonuje treningu. Komity `9cc99a7` (JS), `9b4e7a9` (CSS), `33e69da` (cache).
- **JASTRZĄB RUIN:** przygotowana pierwsza koncepcja graficzna (ptak zwrócony w prawo, bez gogli), jeszcze niezaakceptowana i nieopublikowana w grze. Następne etapy graficzne Jastrzębia nadal do opracowania.
- **OTWARTE:** dostarczyć sześć WebP do repozytorium i uaktywnić istniejące sloty w `companionArt`; przetestować działający podgląd w przeglądarce (syntaktycznie poprawny, bez pełnego testu manualnego). Następnie ukończyć ilustracje Jastrzębia.

### 2026-12-12 — diagnostyka przesyłania grafik GitHub
- Narzędzie GitHub `create_file/update_file` obsługuje jedynie tekst UTF-8. GitHub `create_blob` przyjmuje również base64, ale pliki binarne znajdują się w środowisku roboczym i nie istnieje w dostępnych integracjach automatyczna ścieżka przekazania bajtów lokalnego pliku do argumentu konektora GitHub. Nie jest to dowód braku uprawnień do repo.
- 6 grafik Szczura i Lisa dostępnych w paczce `ASHEN_Towarzysze_Grafiki_Szczur_Lis.zip` (ścieżki `test-build281/assets/rosters/companion-{rat,fox}-{1,2,3}.webp`). Do wrzucenia przez stronę GitHub „Upload files” do `test-build281/assets/rosters/` (wgrać po rozpakowaniu, nie sam ZIP).
- **Kod podłączony**: `companionArt` próbuje odczytać wymienione pliki, a jeśli zwrócą błąd, pokazuje dotychczasowe placeholders. Po przesłaniu sześciu WebP obrazy powinny pojawić się automatycznie; jest wersjonowanie cache. Commity: `405dde7` (JS), `ceffec3` (CSS), `ae8decd` (index).
- Walidacja składni JS OK; faktycznej obecności binariów w GitHub nie potwierdzono — nadal **DO WGRANIA**. Powinno być potwierdzone po rzeczywistym pojawieniu się plików w drzewie repo.

### Przywrócony jednoklikowy aktualizator PowerShell (2026-12-12)
- Przygotowano paczkę `ASHEN_Towarzysze_Jedno_Klikniecie_GitHub.zip`: `START - WRZUC GRAFIKI NA GITHUB.cmd`, `Publikuj_Grafiki_ASHEN.ps1`, `grafiki_szczur_lis.zip`, instrukcja.
- Skrypt rozpakowuje 6 WebP, klonuje tylko potrzebny fragment aktualnego repozytorium (`git clone --depth 1 --filter=blob:none --sparse`), kopiuje obrazy do `test-build281/assets/rosters/`, wykonuje commit i `git push origin main`. Nie wymaga ręcznego uploadu przez przeglądarkę; korzysta z istniejącego Git for Windows/Git Credential Manager.
- **Status:** paczka przygotowana i poprawność ZIP sprawdzona, ale skrypt na Windows jeszcze NIE został uruchomiony przez użytkownika i publikacja binariów NIE jest potwierdzona. Przy kolejnym potwierdzeniu sukcesu należy odczytać obecność wszystkich sześciu plików w drzewie GitHub i zaktualizować status.
- Dla nowych serii grafik kontynuować model: `CMD + PS1 + pliki WebP w ZIP`, uruchomienie dwuklikiem, bez ręcznego wybierania sześciu plików.

### 2026-12-12 — Jastrząb ruin, komplet trzech grafik
- Przygotowano trzy osobne ilustracje Jastrzębia ruin w mrocznym stylu ASHEN, dziób zawsze w prawo, bez gogli; sprzęt rośnie etapami I/II/III.
- Powstały `companion-hawk-1.webp`, `companion-hawk-2.webp`, `companion-hawk-3.webp`, docelowo `test-build281/assets/rosters/`.
- **ZMIANA KODU**: `companionArt` podejmuje próbę załadowania tych trzech grafik w kolekcji i dużym podglądzie, a przy braku pliku nadal pokazuje placeholder — commit `3987b4a`. Odświeżono cache przez `f3c8c2a`.
- **PUBLIKACJA GRAFIK**: przygotowano paczkę z działającym wzorcem poprawionego aktualizatora PowerShell V2: `ASHEN_Jastrzab_Ruin_GitHub_Jeden_Klik.zip`. Uruchomić `START - WRZUC JASTRZEBIA NA GITHUB.cmd`; automat wrzuci trzy grafiki do repozytorium i wykona commit. **Nie potwierdzono publikacji obrazów na GitHubie przed uruchomieniem aktualizatora.**
- Sprawdzono nazwy i zawartość ZIP, ścieżki assetów, a także obecność pobranych sześciu grafik Szczura i Lisa na gałęzi `main`.
- Następne gatunki do wykonania graficznie: Wilk popiołów, Sowa milczenia, Waran skażenia. Nie zwiększać wizualnego szumu; wszystkie głowy/pyski/dzioby w prawo.

### 2026-12-12 — Jastrząb opublikowany, Wilk przygotowany
- **POTWIERDZONE W DRZEWIE GITHUB:** `companion-hawk-1.webp`, `companion-hawk-2.webp`, `companion-hawk-3.webp` w `test-build281/assets/rosters/`. Wcześniej potwierdzono też wszystkie trzy grafiki szczura i lisa; razem 9 plików.
- **WILK POPIOŁÓW:** komplet trzech grafik (profil w prawo, bez gogli; etap I lekka uprząż, II wyraźny sprzęt wyprawowy, III pancerz barkowy i ekwipunek bojowy). Trzy osobne pliki WebP: `companion-wolf-{1,2,3}.webp`.
- **KOD WDROŻONY:** mechanizm `companionArt` obsługuje Wilka, pokazuje placeholder, gdy plik niedostępny; commit `6266935`, odświeżenie cache `3fd6ba4`.
- **PACZKA LOKALNA DO WGRANIA:** `ASHEN_Wilk_Popiolow_GitHub_Jeden_Klik.zip` zawiera obrazy i poprawiony aktualizator PowerShell, taki sam schemat jak pomyślnie użyty przy Jastrzębiu. Wymaga jednorazowego uruchomienia przez użytkownika; **nie oznaczać jako opublikowane do momentu potwierdzenia w drzewie GitHub**.
- **POZOSTAŁE DO ZROBIENIA:** Sowa milczenia i Waran skażenia; ich mechaniki specjalne nie zostały jeszcze w pełni podłączone. Zachować wspólny kierunek głów w prawo i brak gogli.

### 2026-12-12 — zasada publikowania grafik
- **Preferencja użytkownika:** przy każdej serii assetów najpierw próbować samodzielnie opublikować pliki bezpośrednio w GitHub, sprawdzając dostępne kanały przesyłania binariów. Nie przechodzić automatycznie do ręcznego PowerShell.
- Gdy publikacja bezpośrednia jest technicznie niedostępna, używać poprawionego aktualizatora PowerShell „jeden klik” jako planu zapasowego. Nie deklarować wgrania, dopóki pliki nie pojawią się w repozytorium.
- **Potwierdzono w drzewie GitHub:** wszystkie `companion-{rat,fox,hawk,wolf}-{1,2,3}.webp` (12 plików) są na gałęzi main w `test-build281/assets/rosters/`.

### 2026-12-12 — poprawka grafik Wilka popiołów (wersja 2)
- Użytkownik odrzucił poprzednią serię Wilka: etapy 1 i 2 wyglądały niemal identycznie, zmieniała się anatomia/sylwetka zwierzęcia, etap 3 był za słaby wizualnie.
- Przygotowano nową serię na bazie **jednego wilka**: stała sylwetka, umaszczenie, blizny i kierunek pyska w prawo. Progres ma polegać na wyposażeniu: I skórzana uprząż i jedna sakwa; II metalowy naramiennik, torby i dodatkowe ochraniacze; III rozbudowany pancerz bojowy, zasobniki i oznaczenia ASHEN. Bez gogli.
- Wygenerowano nowe pliki `companion-wolf-{1,2,3}.webp` i paczkę do nadpisania `ASHEN_Wilk_Popiolow_POPRAWIONE_GRAFIKI_Jeden_Klik.zip` zawierającą poprawiony aktualizator PowerShell. **Nowych binariów nie oznaczać jako wdrożone do czasu uruchomienia paczki i sprawdzenia repozytorium.**
- Zaktualizowano odświeżanie obrazów: commit `9d14033` i `30d0799`. Mechanika gry bez zmian.

### 2026-12-12 — potwierdzenie publikacji poprawionego Wilka
- Potwierdzono w drzewie gałęzi `main` trzy grafiki `test-build281/assets/rosters/companion-wolf-{1,2,3}.webp` po udanym aktualizatorze PowerShell V2. Aktualne SHAs blobów: `f37391b`, `2105150`, `6b4d15a` (rozmiary 208514/217970/224376 bajtów).
- Użytkownik potwierdził sukces publikacji; ocena wyglądu w przeglądarce nadal pozostaje po jego stronie. Kolejny planowany gatunek do grafik: **Sowa milczenia**, potem **Waran skażenia**.

### 2026-12-12 — Sowa milczenia, trzy osobne ilustracje
- Przygotowano trzy **osobne** obrazy Sowy milczenia `companion-owl-1.webp` / `companion-owl-2.webp` / `companion-owl-3.webp`. Niezmienny typ ptaka, głowa i dziób w prawo; kolejne poziomy: podróżny z jedną torbą / wyposażenie rozpoznawcze / opancerzony elitarny zwiadowca. Bez gogli. Do obrazów nie używano wycinków z plansz porównawczych.
- Obrazy w paczce lokalnej `ASHEN_Sowa_Milczenia_GitHub_Jeden_Klik.zip`, do publikacji w `test-build281/assets/rosters/`. Aktualizator korzysta z poprawionej funkcji `Invoke-GitCommand` i uwierzytelnienia Git Credential Manager.
- **KOD PODŁĄCZONY:** `companionArt` wyświetla 3 etapy Sowy i fallback do pola zastępczego, jeśli WebP jest nieobecny. Commit `a2ca0c1`; odświeżenie cache `5d6c830`.
- **PUBLIKACJA BINARIÓW:** bezpośrednia próba użycia lokalnego Git nie powiodła się z powodu braku rozpoznawania `github.com` w środowisku roboczym; GitHub konektor obsługuje zapisy tekstowe, lecz nie pobiera bezpośrednio plików z lokalnego kontenera. Z tego powodu użyto zapasowego aktualizatora. **NIE TWIERDZIĆ**, że obrazy są już w repo, zanim zostanie wykonany skrypt.
- Mechanika „Wywiad i szpiegowanie” dla Sowy pozostaje osobnym zadaniem; sama grafika nie oznacza wdrożenia bonusu.
- Następny graficzny towarzysz: **Waran skażenia**.

### 2026-12-12 — Sowa opublikowana, Waran w przygotowaniu
- Potwierdzone w drzewie GitHub `test-build281/assets/rosters/companion-owl-1.webp`, `companion-owl-2.webp`, `companion-owl-3.webp` (sha odpowiednio `673ec2f`, `3b19ba8`, `e582d6f`); użytkownik potwierdził sukces aktualizatora. Łącznie 15 opublikowanych grafik nowej szóstki (szczur/lis/jastrząb/wilk/sowa).
- Waran skażenia: powstały wstępne realistyczne koncepcje bazowe wielkiego warana z łuskami oliwkowo-szarymi, bliznami, żółtawym okiem i pyskiem w prawo; najprostszy etap to skórzana uprząż i jedna sakwa.
- Kolejne generacje dla etapów II/III omyłkowo przedstawiały sowę lub stylistykę pixel-art; **odrzucone**, nie publikować ich jako Warana. Trzy docelowe pliki `companion-monitor-{1,2,3}.webp` NIE są jeszcze gotowe.
- Nadal obowiązuje stała anatomia, bez gogli; etap II wyposażenie ochronne, etap III wyraźnie rozwinięta ochrona przed anomaliami. Wymaga ukończenia ilustracji, przygotowania plików, podłączenia i publikacji.

### 2026-12-12 — Sowa milczenia: korekta spójności trzech etapów
- Użytkownik ocenił opublikowaną serię Sowy milczenia jako niespójną: pomiędzy etapami zmienia się wygląd samej sowy zamiast wyposażenia. **Poprzednia seria odrzucona artystycznie**, mimo że pliki są nadal w grze do czasu zatwierdzonej zamiany.
- Nowa zasada: identyczne umaszczenie, oczy, dziób, charakterystyczne pióra/„uszy”, blizna, proporcje, pozycja i kierunek w prawo na wszystkich trzech ilustracjach. Zmieniać tylko osprzęt: I skórzana uprząż i jedna sakwa, II wyraźny zestaw zwiadowczy, III elitarny sprzęt wywiadu i pancerz. Bez gogli.
- Wygenerowano nowe koncepcje etapów I/II/III do oceny, **jeszcze nie zaakceptowane ani nieopublikowane**. Przed podmianą konieczna kontrola wizualnej tożsamości ptaka; generatywne warianty mogą różnić się pozą i proporcjami, więc nie oznaczać ich automatycznie jako gotowe.

### 2026-12-12 — obowiązkowy standard formatowania ilustracji Towarzyszy
- **ZATWIERDZONE:** wszystkie obrazy zwierząt mają mieć identyczne płótno **1672 × 941 px (WebP, panoramiczny 16:9)**, dokładnie taki format jak sześć istniejących grafik Szczura kanałowego i Lisa pustkowi. Nie używać kwadratowych ani pionowych ilustracji ani dopasowywać rozmiaru przez deformowanie.
- **TŁO:** jednolite ciemne, neutralne, niemal czarne/grafitowe tło inspirowane Szczurem i Lisem, pozbawione charakterystycznych lokacji, jasnego nieba, ruin i zbyt rozbudowanych pejzaży. Zachować identyczną kolorystykę i oświetlenie między wszystkimi trzema etapami i gatunkami; nie dodawać napisów/ramek/gogli.
- **KADROWANIE:** zwierzę w całości, centralnie, pysk/dziób w prawo; powtarzalne marginesy, perspektywa i wielkość postaci w kadrze. Dla gatunków o bardzo odmiennej budowie (ptaki, jaszczurka) bez deformowania anatomicznych proporcji.
- **PROGRES:** na każdym etapie to samo indywidualne zwierzę (ta sama głowa, proporcje, umaszczenie, blizny i poza). Rozwija się **wyłącznie ekwipunek**, nie anatomia zwierzęcia.
- **STAN ŹRÓDŁOWY (fizycznie sprawdzone przesłane paczki):** Szczur 1672×941, Lis 1672×941, Jastrząb 1254×1254, Wilk V2 1620×971, Sowa 1536×1152. Różnice wymagają poprawy, mimo że pojedynczy gatunek miał jednolite wymiary trzech etapów.
- **ZADANIE:** przygotować spójne zamienniki ilustracji Jastrzębia, Wilka, Sowy i kolejnego Warana; zachować obecne obrazy w repozytorium do czasu obejrzenia i zaakceptowania nowych. Nowy standard dotyczy również czterech wcześniejszych towarzyszy (Kot/Pies/Kruk/Dzik): należy je osobno sprawdzić i ewentualnie ujednolicić.
- **KONTROLA JAKOŚCI:** przed publikacją weryfikować rozmiar każdej z 3 grafik, kierunek, ciemne tło, tę samą sylwetkę i wyraźną progresję ekwipunku. Dopiero po akceptacji nadpisywać pliki w GitHubie; nie nazywać samego dostosowania CSS ukończoną normalizacją grafik.

### 2026-12-12 — priorytet jakości przy ujednolicaniu grafik
- **NOWA DECYZJA UŻYTKOWNIKA:** gdy dopasowanie dotychczasowych ilustracji do wspólnego formatu lub tła mogłoby obniżyć jakość, należy zaprojektować **nowe obrazy od podstaw**. Nie rozciągać, deformować ani mechanicznie przerabiać istniejących grafik tylko po to, by spełniły wymiar.
- Standard docelowy pozostaje: 1672 × 941 px, jednolite ciemne tło jak u Szczura i Lisa, pełna sylwetka, głowy w prawo, trzy etapy tego samego zwierzęcia z progresją wyłącznie ekwipunku, bez gogli.
- Akceptacja jakości i spójności ma pierwszeństwo przed tempem publikacji. Dotychczasowe obrazy pozostają w grze do czasu zatwierdzenia zamienników.

### 2026-12-12 — seria ujednolicona Jastrząb + Wilk: 6 obrazów
- NOWE, osobno wygenerowane serie Jastrzębia ruin i Wilka popiołów po trzy etapy, każda ilustracja **1672 × 941 px, WebP**, ciemne neutralne tło zgodne ze wzorcem Szczura i Lisa, głowa/pysk w prawo, bez gogli. Nie wykonano deformującego przeskalowania starych grafik.
- Jastrząb: wersja I lekka uprząż, II sprzęt zwiadowczy, III dodatkowe pancerze i ładownice. Wilk: I lekka uprząż, II wyposażenie ochronne i torby, III rozbudowany pancerz i wyposażenie bojowe. Nowe serie są wstępnie gotowe; **użytkownik nie dokonał jeszcze ostatecznej oceny wizualnej**.
- PLIK: `ASHEN_Jastrzab_Wilk_Nowy_Standard_Jeden_Klik.zip` zawiera 6 WebP w `grafiki_jastrzab_wilk.zip` i jednoklikowy aktualizator PowerShell. Docelowe ścieżki: `test-build281/assets/rosters/companion-{hawk,wolf}-{1,2,3}.webp`.
- **Bezpośrednia publikacja z lokalnego kontenera nie powiodła się**: próba Git zakończyła się DNS `Could not resolve host: github.com`; zmiany tekstowe kodu można publikować konektorem GitHub, lecz brak sprawdzonego mostu do przesłania bajtów WebP. W pierwszej kolejności podjęto bezpośrednią próbę zgodnie z życzeniem użytkownika; zapasowo przygotowano aktualizator.
- **KOD GOTOWY**: zaktualizowano URL obrazów w `companionArt` oraz parametry cache (`761091b`, `2483630`). **Grafiki nadal wymagają uruchomienia aktualizatora i potwierdzenia ich SHA w repozytorium; nie opisywać jako opublikowanych**.
- Kolejne prace: ujednolicona Sowa milczenia, potem Waran skażenia i kontrola czterech wcześniejszych towarzyszy.

### 2026-12-12 — potwierdzenie publikacji Jastrzębia i Wilka w nowym standardzie
- Użytkownik potwierdził sukces jednoklikowego aktualizatora PowerShell. Zweryfikowano sześć obecnych blobów w drzewie GitHub `main` pod `test-build281/assets/rosters/companion-{hawk,wolf}-{1,2,3}.webp`.
- Jastrząb SHA: `4f7f6e3`, `38c1391`, `44b3b65`; Wilk SHA: `27cd8e1`, `ce9faa3`, `f0a8c6f`.
- Są to nowe serie w standardzie 1672×941, ciemne tło. Ewentualna ocena wizualna w grze po stronie użytkownika.
- Następne zadanie: nowa seria Sowy milczenia (trzy osobne grafiki, ta sama postać, tylko rozwój wyposażenia), potem Waran skażenia.

### 2026-12-12 — Sowa milczenia, wersja jednolita do oceny
- Po potwierdzeniu przez użytkownika publikacji nowych Jastrzębia i Wilka przygotowano trzy osobne, nowe realistyczne ilustracje Sowy milczenia z ciemnym neutralnym tłem i głową w prawo. Wszystkie zapisane do oceny jako WebP 1672×941, seria `ASHEN_Sowa_Milczenia_Nowa_Seria_Do_Oceny.zip`.
- Etap I lekka uprząż i jedna sakwa, etap II dodatkowa osłona, mapa/radio, etap III elitarny pancerz i wyposażenie wywiadowcze.
- **STATUS:** wersja koncepcyjna do oceny; nie podmieniono dotychczasowych `companion-owl-{1,2,3}.webp` w repozytorium i nie zmieniono mechanik. Przed publikacją użytkownik powinien ocenić zgodność sylwetki i wyposażenia z jego oczekiwaniami.

### 2026-12-12 — Sowa zatwierdzona do podmiany, Waran etap I
- Użytkownik potwierdził krótkim „ok” akceptację nowej serii Sowy milczenia (3 × WebP, 1672×941, jednolite ciemne tło). Przygotowano aktualizator `ASHEN_Sowa_Milczenia_Nowy_Standard_Jeden_Klik.zip` zawierający poprawny skrypt PowerShell i 3 grafiki. **Obrazy nie są jeszcze potwierdzone na GitHubie**; publikacja po uruchomieniu aktualizatora. Odświeżono cache: `0220d35` (game.js), `d3ca241` (index.html).
- Waran skażenia: wykonano nową realistyczną koncepcję etapu I na czarnym tle, waran przypominający warana z Komodo, czarno-oliwkowa łuska, żółte oko, blizna na szyi, jedna skórzana sakwa, pysk w prawo. Etap II/III jeszcze **niegotowy** — kolejne generacje omyłkowo dawały obrazy Sowy i zostały odrzucone. Nie podmieniać niczego w katalogu Warana przed ukończeniem 3 spójnych ilustracji.
- Przy publikacji próbować najpierw bezpośrednio Github, jeśli brak binarnej ścieżki, stosować sprawdzony jednoklikowy PowerShell; nie oznaczać grafiki jako opublikowanej bez weryfikacji drzewa plików.

### 2026-12-12 — potwierdzenie publikacji nowej Sowy milczenia
- Użytkownik potwierdził sukces jednoklikowego aktualizatora podmieniającego trzy grafiki Sowy milczenia w ujednoliconym standardzie.
- Zweryfikowano obecność trzech nowych plików w drzewie GitHub `main`: `test-build281/assets/rosters/companion-owl-1.webp` (SHA `10ea32b`, 198522 B), `companion-owl-2.webp` (SHA `6a2cd96`, 206832 B), `companion-owl-3.webp` (SHA `fa11429`, 210854 B).
- Obecne ilustracje Sowy w grze pochodzą z nowej serii 1672×941 na ciemnym tle. Końcowy wygląd do ewentualnej oceny wizualnej przez użytkownika.
- W kolekcji nowej szóstki pozostał do opracowania graficznie **Waran skażenia** (etapy II i III, a potem publikacja kompletu). Mechanika odporności/anomalii nadal wymaga osobnego podłączenia.

### 2026-12-12 — poprawka ładowania nowych grafik Sowy
- Użytkownik zgłosił, że mimo udanego aktualizatora nowe ilustracje Sowy mogą nie wyświetlać się w przeglądarce.
- Zweryfikowano obecność trzech nowych plików WebP w GitHub `main` i zgodne ścieżki w `companionArt`. Nie udało się potwierdzić statusu wdrożenia GitHub Pages przez dostępne narzędzia; nie przypisywać problemu definitywnie cache.
- Wprowadzono **osobny unikalny parametr cache dla Sowy** (`owl-unified-10ea32b-6a2cd96-fa11429-v5`) przy URL grafik, a także nowy parametr skryptu `game.js` (`281-owl-cache-repair-v5`), aby przeglądarka ponownie pobierała JS i obrazy. Kod: `b42e69c`; HTML: `b487121`. Składnia JS sprawdzona.
- Wymaga kontroli przez użytkownika w przeglądarce, czy widać nowe trzy grafiki; jeśli nadal nie, sprawdzić w narzędziach deweloperskich żądania obrazów i działanie GitHub Pages, zamiast zakładać sukces.

### 2026-12-12 — Waran skażenia: rozwój wyglądu i problem generowania plansz
- Zatwierdzony kierunek: to samo zwierzę w 3 etapach, łuski ciemno-oliwkowe z żółtawym cętkowaniem, blizna na szyi, oczy bursztynowe, sylwetka przypominająca warana z Komodo, pysk w prawo; płótno 1672×941 WebP, ciemne jednolite tło jak Szczur/Lis, brak gogli i napisów.
- Przygotowano wizualne projekty progresji: I lekka uprząż i jedna sakwa, II lekkie płyty + ekwipunek ochronny, III pełniejszy pancerz do Anomalii i pojemniki ochronne.
- Próby generowania kolejnych ilustracji zwróciły **plansze z trzema etapami i podpisami, zamiast trzech osobnych plików**. Zgodnie z zatwierdzonymi zasadami nie wolno wycinać małych obrazów z plansz ani publikować planszy w grze. Wyniki to tylko koncepcje; **nie oznaczać Warana jako gotowego i nie publikować**.
- Otwarte: uzyskać 3 osobne obrazy o pełnej rozdzielczości, sprawdzić powtarzalność sylwetki i tła, zatwierdzić, przygotować pliki `companion-monitor-{1,2,3}.webp` i dopiero podpiąć do gry. Nadal do integracji bonus odporności w Anomaliach.

### 2026-12-12 — Waran skażenia: trzy osobne pliki i publikacja
- Użytkownik zaakceptował trzy osobno wygenerowane grafiki Warana i polecił wdrożenie. Przygotowano dokładnie trzy WebP **1672×941**, na jednakowym ciemnym tle, ze stałą sylwetką i pyskiem w prawo: `companion-monitor-{1,2,3}.webp`.
- I: skórzana uprząż i jedna sakwa; II: dodatkowe metalowe osłony, ekwipunek; III: ciężki pancerz skażeniowy, zbiorniki ochronne i przewody. Bez gogli. Powstały z oddzielnych obrazów, bez wycinania z plansz.
- KOD PRZYGOTOWANY: w `companionArt` obsługa id `monitor` przez ścieżkę `./assets/rosters/companion-monitor-N.webp` z fallbackiem i osobnym parametrem cache; commit `fd03d83`. Skrypt HTML odświeżony: `74613fa`.
- PACZKA: `ASHEN_Waran_Skazenia_Grafiki_GitHub_Jeden_Klik.zip` zawiera `grafiki_waran.zip` z trzema obrazami, `Publikuj_Warana_ASHEN.ps1`, i plik `START - WRZUC WARANA NA GITHUB.cmd`. Bazuje na skutecznym wzorcu `Invoke-GitCommand`. Wypakować i uruchomić dwuklikiem. **Binaria jeszcze NIE POTWIERDZONE na GitHubie**. Przedtem bezpośrednia próba `git ls-remote` zakończyła się błędem DNS `Could not resolve host: github.com`.
- Mechanika premii Warana (odporność/anomalie) pozostaje do podłączenia niezależnie od grafiki; nie deklarować ukończenia bonusu.
- **Kolejny etap graficzny:** audyt i odnowienie oryginalnej czwórki Kot cieni, Pies tropiciel, Kruk zwiadowca, Dzik pustkowi. Wszystkie mają już 3 pliki w repo, ale wymagają oceny zgodności ze standardem 1672×941 i jednolitego tła. Nie usuwać starych grafik przed zatwierdzeniem nowych.

### 2026-12-12 — potwierdzona publikacja Warana skażenia
- Użytkownik potwierdził udaną publikację trzech grafik Warana przez PowerShell. Zweryfikowano na GitHub gałąź main: `test-build281/assets/rosters/companion-monitor-1.webp` (SHA `69f28be`, 180044 B), `companion-monitor-2.webp` (SHA `99c1906`, 173824 B), `companion-monitor-3.webp` (SHA `b9d8759`, 191166 B).
- **Komplet sześciu nowych gatunków** (Szczur, Lis, Jastrząb, Wilk, Sowa, Waran) ma po trzy pliki WebP w repozytorium (18/18). Nie mylić tego z pełnym zakończeniem balansowania ani realizacją mechanik Wywiadu i odporności na Anomalie.
- Następne ilustracje: odnowienie pierwotnej czwórki — Kot cieni (rozpoczęty etap I), Pies tropiciel, Kruk zwiadowca, Dzik pustkowi. Nie zmieniać biologicznego wyglądu zwierzęcia między etapami, preferować jakość nowych grafik i ciemne tło 1672×941.

### 2026-12-12 — Kot cieni: odnowienie w toku
- Rozpoczęto nową serię na ciemnym jednolitym tle w standardzie 1672×941. Kot czarnoszary pręgowany z bursztynowymi oczami, blizną na policzku, uszkodzonym uchem i pyskiem w prawo. Etap I: lekka uprząż i jedna sakwa. Etap II: rozbudowana uprząż, sakwy, zwój i metalowa osłona.
- Przy próbach etapu III generator omyłkowo tworzył Warana skażenia zamiast Kota. Błędne obrazy odrzucono. **Seria Kota nie jest jeszcze kompletna; nie podmieniać istniejących grafik w grze**. Ostateczne zaakceptowane trzy obrazy mają być osobnymi plikami, bez planszy.
- Kolejność po ukończeniu Kota: Pies tropiciel, Kruk zwiadowca, Dzik pustkowi. Nie zmieniano mechanik.

### 2026-12-12 — Kot cieni: komplet trzech osobnych grafik
- Ukończono nową serię Kota cieni: trzy odrębne grafiki, każda WebP **1672×941**, jednolite ciemne tło, ten sam czarno-szary kot z bursztynowymi oczami, blizną i uszkodzonym uchem, pysk w prawo; I lekka uprząż, II dodatkowe sakwy i naramiennik, III zaawansowany pancerz i wyposażenie. Zamiast nieudanych plansz porównawczych wykorzystano trzy osobne obrazy.
- Przy etapie III oryginalny obraz miał 1671×941, więc dodano tylko 1 piksel skrajnego tła (bez rozciągania postaci), zachowując jakość. Weryfikacja plików wynikowych: `companion-cat-1.webp` 220990 B, `companion-cat-2.webp` 247752 B, `companion-cat-3.webp` 213240 B; wszystkie 1672×941.
- **PACZKA:** `ASHEN_Kot_Cieni_Nowy_Standard_Jeden_Klik.zip` zawiera 3 WebP, poprawiony PowerShell z funkcją `Invoke-GitCommand` i starter `START - WRZUC KOTA NA GITHUB.cmd`. Docelowy folder `test-build281/assets/rosters/`.
- **KOD PRZYGOTOWANY** do podmiany: `bb50616` (obsługa obrazów Kota z fallbackiem i unikalną wersją URL), `efa4655` (odświeżenie cache JS). **BINARIA NIE SĄ JESZCZE POTWIERDZONE NA GITHUB**; obecne obrazy pozostaną do uruchomienia aktualizatora.
- Następni do ujednolicenia: Pies tropiciel, Kruk zwiadowca, Dzik pustkowi. Nie zmieniano ich mechanik ani bonusów.

### 2026-12-12 — Kot cieni: potwierdzenie publikacji
- Użytkownik potwierdził sukces jednoklikowego aktualizatora i publikację nowej serii 3 grafik Kota cieni. Zweryfikowano w GitHub `main` ścieżki `test-build281/assets/rosters/companion-cat-1.webp` (SHA `2241793`), `companion-cat-2.webp` (SHA `91767c3`), `companion-cat-3.webp` (SHA `545627c`). Nowy standard 1672×941, ciemne tło, stała sylwetka, rosnący ekwipunek.
- Następne gatunki do odnowienia: **Pies tropiciel**, potem **Kruk zwiadowca** i **Dzik pustkowi**. Weryfikacja poprawności w GitHub nie zastępuje testu renderowania w przeglądarce.

### 2026-12-12 — Pies tropiciel: rozpoczęcie odnowienia
- Po potwierdzeniu przez użytkownika publikacji grafiki Kota rozpoczęto odnowienie Psa tropiciela. Zrobiono **jeden prawidłowy osobny obraz koncepcyjny etapu I**: czarno-brązowy pies w typie owczarka niemieckiego, blizna na policzku, lekka skórzana uprząż i jedna sakwa, pysk w prawo, ciemne neutralne tło.
- Następne dwie próby generatora omyłkowo wygenerowały Kota cieni, nie Psa; **odrzucone**. Etap II i III Psa nie istnieją jeszcze w zaakceptowanej formie. Nie zmieniano żadnych plików psa w repozytorium i nie tworzono paczki publikacyjnej.
- Do wykonania: dwa osobne obrazy tego samego psa, etap II średnio rozbudowana uprząż i dodatkowe naramienniki/sakwy, etap III wyraźnie rozwinięta ochrona i wyposażenie tropiciela. Trzymać standard 1672×941, ciemne tło, stałą anatomię, bez gogli.

### 2026-12-12 — Pies tropiciel: nowa seria trzech etapów gotowa do publikacji
- Ukończono nowy komplet trzech osobnych ilustracji **Psa tropiciela**, ciemne jednolite tło i pysk w prawo, ten sam pies w typie owczarka niemieckiego (czarno-rude umaszczenie, blizna, wyszczerbione ucho). Etap I lekka uprząż i jedna sakwa; II dodatkowe osłony łap, zwój i sprzęt wyprawowy; III zwiększone osłony, dodatkowy ekwipunek, czerwony szal i pojemnik. Bez gogli.
- Przy generacji etapów II/III zdarzały się odrzucane warianty z Kotem i plansze trzech etapów. Ostateczne trzy pliki pochodzą z **oddzielnych obrazów**, bez kadrowania plansz; format `companion-dog-{1,2,3}.webp` 1672×941. Etap II źródłowo 1670×941 — uzupełniono po jednym pikselu tła po bokach, **bez rozciągania postaci**.
- Utworzono `ASHEN_Pies_Tropiciel_Nowy_Standard_Jeden_Klik.zip` z zagnieżdżonym `grafiki_pies.zip`, poprawionym PowerShell `Publikuj_Psa_ASHEN.ps1` i starterem `START - WRZUC PSA NA GITHUB.cmd`. Wymaga ręcznego uruchomienia przez użytkownika; **nowe obrazy nie są jeszcze potwierdzone na GitHubie**.
- KOD PRZYGOTOWANY: obsługa wersjonowanych grafik Psa w `companionArt` z placeholderem w razie braku pliku: commit `c2099fe`; odświeżenie cache JS: `2a564e9`. Mechanika Psa bez zmian.
- Następni do odnowienia: **Kruk zwiadowca** i **Dzik pustkowi**. Weryfikować jakość i stałą anatomię przed podmianą.

### 2026-12-12 — Kruk zwiadowca: pierwszy etap i kontrola generatora
- Rozpoczęto nowe ilustracje Kruka zwiadowcy zgodnie ze standardem 1672×941, prawy profil, prawie czarne neutralne tło. **Etap I wykonany jako pojedynczy obraz**: czarny kruk z chłodnym połyskiem, blizną pod okiem, lekką skórzaną uprzężą i jedną sakwą, bez gogli.
- Przy próbie uzyskania etapu II generator omyłkowo wrócił do planszy Psa tropiciela, więc ten rezultat odrzucono. **Etap II i III Kruka nie są ukończone.** Nie modyfikowano istniejących plików `companion-raven-{1,2,3}.webp` w GitHubie.
- Grafiki Psa tropiciela mają gotową paczkę `ASHEN_Pies_Tropiciel_Nowy_Standard_Jeden_Klik.zip` i przygotowane ścieżki w JS, lecz użytkownik nie potwierdził jeszcze jej uruchomienia. Kolejny krok: ukończyć Kruka w trzech osobnych obrazach, potem Dzik pustkowi.

### 2026-12-12 — Pies tropiciel: potwierdzenie publikacji
- Użytkownik potwierdził sukces jednoklikowego aktualizatora Psa tropiciela. Zweryfikowano w drzewie GitHub `main` pliki `test-build281/assets/rosters/companion-dog-1.webp` (SHA `31e4960`), `companion-dog-2.webp` (SHA `8b4b273`), `companion-dog-3.webp` (SHA `a441835`).
- Zatem 8/10 towarzyszy ma nowy komplet trzech grafik (24 pliki), do ukończenia pozostają Kruk zwiadowca (pierwszy nowy obraz przygotowany, etap II/III do wygenerowania) i Dzik pustkowi.
- Zasada obowiązująca: osobne obrazy 1672×941, jednolite ciemne tło, ten sam osobnik we wszystkich etapach, tylko rozwój wyposażenia, pysk/dziób w prawo, bez gogli. Nie publikować niezatwierdzonych plansz zbiorczych.

### 2026-12-12 — Kruk zwiadowca: etap II ukończony, III nadal otwarty
- Po potwierdzeniu publikacji Psa przygotowano osobną grafikę **etapu II Kruka**: czarny ptak z chłodnym połyskiem, blizną pod okiem, dziób w prawo; rozbudowana skórzana uprząż, sakwa, mapnik, dwie fiolki i lekki sprzęt łączności. Zachowano pojedynczy kadr na ciemnym tle, bez gogli.
- Dwie kolejne próby uzyskania etapu III Kruka wygenerowały omyłkowo Psa tropiciela. **Wyniki odrzucono**. Etap III Kruka pozostaje niegotowy; ani plików Kruka, ani mechaniki w repozytorium nie podmieniono.
- Aktualny zakres prac: ujednolicona seria Kruka I/II przygotowana koncepcyjnie, do publikacji wymagany jeszcze pojedynczy obraz III, kontrola spójności i komplet trzech WebP 1672×941. Następny graficzny towarzysz: Dzik pustkowi.

### 2026-12-12 — Kruk zwiadowca: 3 osobne obrazy ukończone
- Trzy osobno wygenerowane grafiki Kruka zwiadowcy: I lekka skórzana uprząż i jedna sakwa, II dodatkowy sprzęt wywiadowczy (mapnik, fiolki, łączność), III elitarny zwiadowca (osłona skrzydła, powiększony bagaż, kompas, luneta, czerwone elementy materiałowe). Niezmienna anatomia: czarne pióra o chłodnym połysku, blizna przy oku, dziób w prawo. Bez gogli.
- Każdy gotowy WebP 1672×941: `companion-raven-1.webp` 159506 B, `companion-raven-2.webp` 140644 B, `companion-raven-3.webp` 166088 B. Etap III miał źródłowo 1671×941, dodano jeden piksel skrajnego tła bez skalowania postaci. Brak wycinania z plansz.
- PACZKA: `ASHEN_Kruk_Zwiadowca_Nowy_Standard_Jeden_Klik.zip` zawiera `grafiki_kruk.zip` i jednoklikowy PowerShell. Kod podłączony: `ab29897`, zmiana cache w index: `81b4235`. **Binaria nadal do opublikowania przez aktualizator, nie zostały potwierdzone w GitHub.**
- Następny do odnowienia: **Dzik pustkowi**. Dopiero po publikacji jego 3 obrazów i Kruka będzie komplet 30 nowych grafik w 10 gatunkach. Mechaniki pozostają poza zakresem wymiany assetów.

### 2026-12-12 — Dzik pustkowi: etap I, pozostałe do wykonania
- Po ukończeniu trzech osobnych ilustracji Kruka i przygotowaniu paczki `ASHEN_Kruk_Zwiadowca_Nowy_Standard_Jeden_Klik.zip` rozpoczęto Dzika pustkowi.
- **Etap I**: osobna realistyczna ilustracja masywnego dzika, ciemnobrązowo-szara długa szczecina, blizna pod okiem, wyszczerbione ucho, wyraziste kły, lekka skórzana uprząż i jedna sakwa, pysk w prawo, czarne neutralne tło. Plik koncepcyjny źródłowy `a_hyper_realistic_cinematic_concept_art_style_ima.png` (nie został opublikowany).
- Próby utworzenia dalszych etapów zamiast dzika generowały **plansze i kolejne grafiki Kruka**, więc wszystkie odrzucono. **Etapy II i III Dzika są nadal do wykonania**, istniejące pliki `companion-boar-{1,2,3}.webp` w repo pozostają bez zmian. Nie deklarować zakończenia bez kompletu osobnych obrazów 1672×941.
- Kruk: 3 nowe pliki gotowe w aktualizatorze i podłączone w kodzie; **nie są jeszcze potwierdzone na GitHubie**. Ważne po uruchomieniu aktualizatora: sprawdzić nowe SHA plików i ewentualny cache.

### 2026-12-12 — Kruk zwiadowca: publikacja potwierdzona
- Użytkownik potwierdził sukces jednoklikowego aktualizatora. GitHub main zawiera nowe trzy pliki `test-build281/assets/rosters/companion-raven-1.webp` (SHA `9259f1b`, 159506 B), `companion-raven-2.webp` (SHA `6300e3a`, 140644 B), `companion-raven-3.webp` (SHA `c53fd1d`, 166088 B). Zatem 9/10 gatunków z odnowionymi grafikami, 27/30 plików.
- Dzik pustkowi pozostaje ostatnim gatunkiem do odnowienia: etap I koncepcyjnie przygotowany, etap II/III do ukończenia w osobnych ilustracjach. Stare trzy pliki Dzika w repo pozostają bez zmian.

### 2026-12-12 — Dzik pustkowi: nowy etap II, etap III nadal otwarty
- Zweryfikowano pomyślną publikację nowych trzech plików Kruka na GitHub `main`, nowy SHA: `9259f1b`, `6300e3a`, `c53fd1d`. Łącznie 9/10 gatunków z ujednoliconymi ilustracjami (27/30).
- Wykonano **osobny etap II Dzika pustkowi**: ten sam ciemny, szczeciniasty dzik z blizną i kłami skierowanymi w prawo; nowe metalowe osłony barku, sakwy i zrolowany ekwipunek, jednolite czarne tło. Etap I także gotowy w poprzedniej rozmowie.
- Przy próbie uzyskania etapu III generator omyłkowo tworzył planszę trzech Dzików, a potem planszę Kruka. **Nie publikować tych plansz ani nie wycinać z nich grafik**. Brakuje zaakceptowanego, pojedynczego etapu III Dzika, więc trzy stare pliki `companion-boar-{1,2,3}.webp` pozostają bez zmian, brak paczki aktualizacyjnej Dzika.
- Dalej: wygenerować pojedynczy etap III Dzika w identycznej sylwetce i mrocznym tle, pełny obraz 1672×941; po ukończeniu przygotować komplet 3 osobnych WebP, spróbować GitHub bezpośrednio, a jeśli niemożliwe użyć jednoklikowego PowerShell; potwierdzić nowe SHA po publikacji.

### 2026-12-12 — Dzik pustkowi: komplet trzech grafik gotowy do publikacji
- Ukończono 3 osobne obrazy Dzika pustkowi w spójnym stylu: to samo ciemne umaszczenie/szczecina, blizna pod okiem, wyszczerbione ucho, kły, pysk w prawo. Etap I lekka uprząż i jedna sakwa, II dodatkowe sakwy/zwój/metalowa osłona, III ciężki pancerz z kolcami i osłoną głowy, metalowe naramienniki i nogi, proporzec, sakwy i latarnia. Nie używano ujęć wyciętych z plansz.
- Źródła graficzne: `a_hyper_realistic_cinematic_concept_art_style_ima.png` (I), `a_highly_detailed_realistic_digital_concept_art_r.png` (II), `a_ultra_detailed_cinematic_digital_illustration_o.png` (III). Znormalizowano WYŁĄCZNIE płótno do 1672×941 (maks. 2 piksele marginesu i 1 piksel przycięcia tła), bez rozciągania postaci.
- Pliki wynikowe: `companion-boar-1.webp` 272216 B, `companion-boar-2.webp` 299404 B, `companion-boar-3.webp` 339712 B; wszystkie 1672×941. Paczka `ASHEN_Dzik_Pustkowi_Nowy_Standard_Jeden_Klik.zip` zawiera `grafiki_dzik.zip`, `Publikuj_Dzika_ASHEN.ps1`, `START - WRZUC DZIKA NA GITHUB.cmd`.
- KOD podłączony: `90e4313` (grafiki Dzika z fallbackiem i wersjonowaniem), `68a2cbf` (nowy adres game.js). Próba bezpośredniego Git z kontenera zakończyła się błędem DNS `Could not resolve host: github.com`; dlatego paczka PowerShell.
- **STATUS:** obrazy Dzika NIE POTWIERDZONE na GitHub; wymagane uruchomienie aktualizatora i sprawdzenie nowych SHA. Do tego czasu nowe grafiki nie są jeszcze publiczne. Po potwierdzeniu będzie 10/10 towarzyszy, 30/30 odnowionych grafik.
- Osobne zadania: test rzeczywistego wyświetlania, mechaniki wywiadu Sowy i odporności Warana, ogólna kontrola bonusów i równowagi rozgrywki.

### 2026-12-12 — Dzik pustkowi opublikowany: 30/30 grafik Towarzyszy
- Użytkownik potwierdził sukces jednoklikowego aktualizatora dla Dzika pustkowi. Zweryfikowano nowe pliki na GitHub main: `test-build281/assets/rosters/companion-boar-1.webp` (SHA `b57efe0`, 272216 B), `companion-boar-2.webp` (SHA `9d6a62e`, 299404 B), `companion-boar-3.webp` (SHA `2b934ff`, 339712 B).
- **Etap odnowienia ilustracji zamknięty: 10/10 gatunków i 30/30 grafik** w `test-build281/assets/rosters/`. Wspólny format źródłowy 1672×941, ciemne tło, profile w prawo, jeden osobnik na trzy stopnie wyposażenia; weryfikacja jakości wizualnej w przeglądarce nadal może ujawnić problemy.
- Następne zadanie: audyt rzeczywistego działania systemu Towarzyszy — bonusy, poziomowanie bez limitu, 3 etapy, Legowisko, koszty, UX kolekcji/podglądu; szczególnie nieukończone powiązania bonusu Sowy z Wywiadem/szpiegowaniem i bonusu Warana z Anomaliami. Nie twierdzić, że wszystkie te mechaniki są już wdrożone bez kontroli kodu.


### 2026-12-12 — rozszerzenie kolekcji do 12 towarzyszy i sortowanie według poziomu
- Użytkownik zatwierdził **Widmowego Kła** i **Miażdżyciela Strefy** jako dwóch ostatnich, elitarnych towarzyszy. Łącznie 12 gatunków, jeden aktywny naraz, każdy trzy etapy treningu i docelowo trzy osobne ilustracje 1672×941 na ciemnym tle. Obecne ilustracje pozostałych 10 gatunków bez zmian.
- **NAPRAWIONO KOLEJNOŚĆ:** kolekcja sortuje wpisy według `COMPANION_UNLOCK_LEVEL` rosnąco; wcześniej Dzik był na końcu wskutek kolejności kluczy w `COMPANIONS`, mimo odblokowania od poziomu 15.
- Obowiązujące poziomy: Kot 1, Szczur 3, Pies 5, Lis 8, Kruk 10, Jastrząb 13, Dzik 15, Wilk 20, Sowa 25, Waran 30, **Widmowy Kieł 35**, **Miażdżyciel Strefy 40**.
- Nowe stworzenia mają opisy fabularne, pola zastępcze na trzy grafiki, rozwój poziomu bez limitu i trzy treningi. Progi treningu **robocze**: Widmowy Kieł 37/43/50, Miażdżyciel 42/48/55 poziomu postaci; wymagane poziomy zwierzęcia standardowo 2/4/6.
- **TYMCZASOWY MODEL POZYSKANIA:** po wymaganym poziomie stabilizacja za 2 rdzenie (Widmowy Kieł) lub 4 rdzenie (Miażdżyciel), a nie zakup za 500 kredytów. Koszty są testowe, bo docelowo oba mają wymagać fabularnego pojmania w Anomalii. Sama implementacja pojmania/bossa NIE jest ukończona. Testowa funkcja wyboru nadal pozwala odblokować gatunek bez kosztu.
- **WDROŻONE WSTĘPNE EFEKTY:** wyłącznie w lokalnym PvE 0.6 (`fight`, `combat060=true`): Widmowy Kieł po skutecznym trafieniu bohatera osłabia pancerz i unik wroga, z odstępem min. 3 rund; Miażdżyciel ma raz na rundę szansę na dodatkowe obrażenia i obniżenie pancerza celu po trafieniu bohatera. Efekty wymagają ukończonego co najmniej pierwszego treningu, skalują się z poziomem towarzysza/Legowiska. Wartości są **testowe, nie ostateczny balans**. Nie integrują się jeszcze automatycznie z serwerowymi walkami PvP/ekspedycji.
- KOD: commit `4b6022b`; cache strony `74b013e`. Sprawdzono składnię JavaScript, 12 wpisów katalogu, kolejność i obecność nowych warunków bojowych. Nie wykonano pełnych testów w przeglądarce ani automatycznej symulacji balansu.
- **BACKLOG:** trzy osobne grafiki dla każdego z dwóch stworzeń (6 razem); fabularny system pojmania i stabilizatorów; testy walk, rozwoju, przejść między ekranami i magazynu rdzeni; dokończenie rzeczywistych bonusów Sowy milczenia i Warana skażenia.


### 2026-12-12 — Widmowy Kieł: zatwierdzona tygrysia seria I–III
- **NOWA DECYZJA ZATWIERDZONA:** zamiast wilkopodobnego drapieżnika Widmowy Kieł jest wielkim tygrysem, który według fabularnego pomysłu wydostał się z ogrodu zoologicznego po Upadku, przetrwał na Pustkowiach i został zmieniony przez Anomalię. Odrzucono wygląd wilka, aby nie dublować Wilka popiołów.
- Użytkownik zaakceptował osobno trzy grafiki: **I Pojmany** — pręgowany rudy tygrys, długie kły, blizny, lekki stalowo-skórzany osprzęt i turkusowy stabilizator; **II Ujarzmiony** — ta sama sylwetka i umaszczenie, mocniejszy warstwowy pancerz, opancerzone nogi i rozbudowany stabilizator; **III Widmowy Łowca** — kolczasty ciężki pancerz, świetliste pazury, pełniejszy rezonans oraz turkusowa poświata. Wszystkie zwrócone pyskiem w prawo, w mrocznym realistycznym stylu.
- ODRZUCONE: dwie zbiorcze plansze trzech etapów (nie wolno wycinać z nich grafik). Wykorzystano **trzy osobne zatwierdzone ilustracje**, a nie kadry z plansz.
- **PLIKI PRZYGOTOWANE, NIEOPUBLIKOWANE:** `companion-phantom-{1,2,3}.webp`, każdy 1672×941. Oryginał III miał 1671×941 — dodano 1 piksel skrajnego tła bez skalowania postaci. Odpowiednio 273496 / 367014 / 480816 bajtów.
- Przygotowana lokalna paczka `ASHEN_Widmowy_Kiel_Grafiki_Jeden_Klik.zip` zawiera 3 WebP, `Publikuj_Widmowego_Kla_ASHEN.ps1`, plik CMD i instrukcję. Aktualizator po rozpakowaniu ma skopiować grafiki do `test-build281/assets/rosters/`, podłączyć je dla `phantom` w `test-build281/js/game.js`, zmienić opis gatunku i odświeżyć cache `test-build281/index.html`.
- **STATUS:** publikacja assetów i zmiana kodu gry nadal DO WERYFIKACJI po uruchomieniu aktualizatora. Nie twierdzić, że obrazy są już na GitHub. Obecny Build 281 do publikacji pozostaje bez zmian. Mechanik i bonusów bojowych nie zmieniano. Następny etap: Miażdżyciel Strefy.


### 2026-12-12 — Widmowy Kieł: publikacja trzech grafik potwierdzona
- Użytkownik uruchomił poprawiony aktualizator, który zgłosił sukces i commit `b5c9b61`. Zweryfikowano bezpośrednio w GitHub `main` trzy pliki: `test-build281/assets/rosters/companion-phantom-1.webp` (blob `74327f4`, 273496 B), `companion-phantom-2.webp` (`9ff7222`, 367014 B), `companion-phantom-3.webp` (`7e1f015`, 480816 B).
- W `test-build281/js/game.js` funkcja `companionArt` dla `phantom` korzysta teraz z trzech nowych WebP i osobnego znacznika cache `phantom-tiger-20261212-v1`, z fallbackiem gdy grafika się nie załaduje. Dalsza weryfikacja wyglądu w przeglądarce pozostaje do wykonania.
- Stan galerii Towarzyszy: **33/36 grafik**, 11/12 gatunków z kompletem. Ostatni graficzny towarzysz: **Miażdżyciel Strefy** (3 etapy). Nie zmieniano balansowania ani serwerowych mechanik PvP i ekspedycji.


### 2026-12-12 — Miażdżyciel Strefy: trzy grafiki zaakceptowane, kod podłączony
- **ZATWIERDZONE:** użytkownik wybrał kierunek ciężkiej rogato-pancernej bestii Anomalii, zbliżonej trochę do nosorożca/żywego taranu. Pierwotny pomysł stworzenia gorylopodobnego został zastąpiony aktualnym wyglądem. Zatwierdzono indywidualnie trzy osobne ilustracje I–III: I zgrubiała skóra, wielki róg, lekkie paski; II cięższy pancerz i turkusowy stabilizator; III monumentalna forma z rozbudowanym pancerzem, kolcami i mocniejszym rezonansem. Zgodnie z kanonem bestia patrzy w prawo. Wszystkie trzy grafiki WebP 1672×941; obraz III miał 1671×941, dodano jeden piksel tła bez deformowania sylwetki. Pliki: `companion-crusher-{1,2,3}.webp`.
- **KOD WDROŻONY (BEZ BINARIÓW):** `test-build281/js/game.js` odwołuje się do `companion-crusher-${n}.webp` i ma fallback, gdy obraz nie istnieje (commit `073311f`); odświeżono parametr skryptu w `test-build281/index.html` (commit `325c389`). Bonusów ani rozgrywki nie zmieniano.
- **BINARIA NIEOPUBLIKOWANE:** bezpośrednia próba Git z kontenera zakończyła się błędem DNS `Could not resolve host: github.com`; narzędzie połączonego GitHub nie zapewniło transportu wygenerowanych plików WebP z kontenera. Przygotowano sprawdzoną co do zawartości paczkę `ASHEN_Miazdzyciel_Strefy_Grafiki_Jeden_Klik.zip` z trzema obrazami, skryptem PowerShell i CMD. Skrypt publikuje wyłącznie trzy WebP do `test-build281/assets/rosters/` i nie modyfikuje kodu. Wymaga uruchomienia przez użytkownika i potwierdzenia SHA w GitHub. Dopóki to nie nastąpi, stan: **33/36 opublikowanych grafik**, a nie 36/36.
- **POMYSŁ NA PRZYSZŁOŚĆ:** użytkownik rozważa dodanie kolejnych trzech całkowicie autorskich bestii Anomalii, niepodobnych do rzeczywistych zwierząt. To osobny przyszły etap, NIE są obecnie dodane do katalogu 12 towarzyszy.
- Pozostaje: zweryfikować publikację trzech grafik Miażdżyciela oraz wyświetlanie nowych grafik w przeglądarce; dopiero potem zamknąć etap ilustracji 12 towarzyszy.


### 2026-12-12 — Miażdżyciel Strefy opublikowany, komplet ilustracji 36/36
- Użytkownik potwierdził sukces jednoklikowego aktualizatora, commit `f9f6af8`. Zweryfikowano bezpośrednio w GitHub `main` pliki: `test-build281/assets/rosters/companion-crusher-1.webp` (SHA `2dbf989`, 220368 B), `companion-crusher-2.webp` (`737ae2f`, 378634 B), `companion-crusher-3.webp` (`1c5be08`, 530896 B).
- **Komplet opublikowanych ilustracji Towarzyszy:** 12 gatunków × 3 etapy = **36/36**. W kodzie podłączenie obrazów Miażdżyciela z fallbackiem i cache zostało wcześniej zapisane (`073311f`, `325c389`).
- UWAGA: publikacja plików i istnienie odwołań w kodzie potwierdzone; poprawność wizualna w przeglądarce, wszystkie etapy treningu oraz działanie bonusów PvE/PvP/ekspedycji wymagają dalszych testów. Szczególnie trzeba sprawdzić wcześniejsze zgłoszenie użytkownika, że Widmowy Kieł mimo publikacji nie pojawił się w grze.
- Następne zadanie: audyt wyświetlania i działania nowych towarzyszy, potem ewentualne projekty trzech autorskich bestii Anomalii (pomysł na przyszłość, jeszcze niezatwierdzone gatunki).


### 2026-12-12 — trzy przyszłe bestie Anomalii: zapowiedzi w kolekcji
- Użytkownik potwierdził, że wszystkie dotychczasowe grafiki Towarzyszy działają poprawnie w przeglądarce. Obecna kolekcja 12 gatunków i 36 ilustracji jest ukończona graficznie.
- **ZATWIERDZONE:** trzy dodatkowe, całkowicie autorskie bestie Anomalii zaprojektujemy później. Na razie mają istnieć w Towarzyszach jedynie jako **trzy osobne nieaktywne kafelki „DOSTĘPNE WKRÓTCE”**, na wzór modułów poziomu 2 Kryjówki. Bez ustalonych nazw, poziomów, statystyk, mechanik zdobywania i treningu.
- **WDROŻONE W KODZIE:** poniżej aktualnej kolekcji Towarzyszy znajduje się osobna sekcja „Przyszłe bestie Anomalii”, trzy numeryczne zapowiedzi „Nieodkryta bestia 01/02/03”, bez aktywnych przycisków. Nie są dopisywane do `COMPANIONS`, więc licznik nadal oznacza **12 rzeczywistych gatunków**, a nie 15. Nie naruszono bonusów, danych gracza, sortowania ani poziomowania zwierząt.
- Kod UI: `1d3facf`; styl (ramki ASHEN i wygląd „wkrótce” analogiczny do Kryjówki): `eff409d`; cache strony: `fad5606`. Wymaga sprawdzenia wyglądu w przeglądarce; nie twierdzić, że nowe trzy bestie są odblokowane.


### 2026-12-12 — Transport: ramki i przyciski w graficznym stylu ASHEN (Build 281)
- Użytkownik zdecydował, że po ukończeniu kolekcji Towarzyszy następnym etapem są ramki i przyciski Transportu; tylko wygląd, bez zmian pojazdów, modułów, kosztów i bonusów.
- **WDROŻONE W KODZIE:** nowy arkusz `test-build281/css/transport.css` (commit `3b73f04`) przenosi na ekran Transportu ten sam zaakceptowany system dziewięcioczęściowej grafiki `panel-metal.webp` co w Towarzyszach. Obejmuje nagłówek, aktywny pojazd, karty pojazdów, sekcję modułów i trzy karty modułów, a także ramki testowe. Używa rzeczywistych assetów `buttons-v121/normal.webp`, `hover.webp`, `selected.webp` dla wyboru/aktywacji pojazdów, ulepszeń i przełączania etapów. Nie zastępuje ramek i przycisków samą dekoracją CSS.
- Arkusz ograniczony jest do widoku `ashen-premium-screen:has(.premium-choices.vehicles)`, aby nie zmieniać Towarzyszy ani innych ekranów. Ma responsywny układ 3/2/1 kolumn oraz zmniejszony układ aktywnego pojazdu na telefonach.
- **CACHE/PUBLIKACJA:** dodano arkusz po `companions.css` do `test-build281/index.html`, commit `bc2761a`. Żaden mechanizm pojazdów, poziomowania, treningów i zapisów nie został zmieniony.
- **DO WERYFIKACJI:** sprawdzić w przeglądarce przyciski, wszystkie karty, moduły, duży podgląd pojazdu i układ na telefonie; w razie potrzeby skorygować odstępy. Zakres zmian ograniczony do stylów.


### 2026-12-12 — Transport: Quad, transporter pancerny i trzy zapowiedzi Anomalii
- **ZATWIERDZONE:** do dotychczasowych 7 pozycji Transportu (wliczając Pieszo) dochodzą dwa pełnoprawne pojazdy: **Quad zwiadowczy** od poziomu postaci 15, między Motocyklem a Buggy, oraz **Transporter pancerny** od poziomu 40, po Ciężarówce. Daje to 9 aktywnych pozycji katalogu. Zatwierdzono ponadto **3 nieaktywne sloty „DOSTĘPNE WKRÓTCE”** na przyszłe, zupełnie anomalijne środki transportu. Łącznie 12 pól, układ docelowy 3 kolumny × 4 rzędy na szerokim ekranie.
- **WDROŻONE W KODZIE:** dwa nowe wpisy w `VEHICLES`; Quad (`quad`, lvl 15) i Transporter (`apc`, lvl 40). Mają wspólne mechaniki zdobycia, trzech etapów, modułów i zapisu jak pozostałe pojazdy. **Robocze wartości do balansu w późniejszym etapie:** Quad 1600 kredytów / 300 złomu / 55 części, mnożnik czasu 0.60; Transporter 11000 / 1800 / 320, mnożnik 0.34. Bonusy i koszty dotychczasowych pojazdów bez zmian.
- **GRAFIKI:** nie ma jeszcze zatwierdzonych ilustracji Quada i Transportera. Obecnie 3 etapy obu nowych pojazdów wyświetlają celowe, ciemne pola zastępcze, **bez odwołań do brakujących obrazów**. Docelowo wymagane osobne ilustracje etapów 1–3 dla każdego, w stylistyce ASHEN.
- **TRZY ZAPOWIEDZI:** „Nieodkryty transport 01–03” to wyłącznie statyczne, zablokowane kafelki z etykietą „DOSTĘPNE WKRÓTCE”, stylistycznie zgodne z poziomem 2 Kryjówki. Nie są dodane do `VEHICLES`, więc nie wpływają na liczniki, zapisy, zakupy ani rozwój.
- KOD `test-build281/js/game.js`: `080585b`; styl `test-build281/css/transport.css`: `ae50e74`; cache `test-build281/index.html`: `6ba55ea`. **DO WERYFIKACJI:** wygląd układu, działanie nowych pojazdów i poprawność kosztów w przeglądarce. Nie wykonywano pełnego testu manualnego, ani ostatecznego balansu.


### 2026-12-12 — Quad zwiadowczy: 3 zatwierdzone grafiki i przygotowanie publikacji
- **ZATWIERDZONE:** trzy osobne ilustracje Quada zwiadowczego w wymiarze 1672×941. Etap I: bazowy, lekko opancerzony pojazd pustkowi, jasne pochmurne tło z ruinami przemysłowymi, przód skierowany w prawo. Etap II: ten sam Quad z bagażem, radiostacją, dodatkowymi lampami, narzędziami i osłonami. Etap III: poprawiona finalna wersja z cięższym pancerzem, turkusowym cylindrem/stabilizatorem oraz osłoną zębato-taranową z przodu, nadal skierowany w prawo i na jaśniejszym tle. Poprzedni projekt etapu III (zbyt podobny do II) **ODRZUCONY**.
- **WYMÓG GRAFICZNY:** użytkownik ponownie podkreślił, aby **unikać drobnych kropek/szumu** na obrazach. Dotyczy następnych projektów, zwłaszcza Transportera i pojazdów anomalnych. Trzy zatwierdzone obrazy zostały przekonwertowane osobno na WebP, bez wycinania z tryptyków: `vehicle-quad-1.webp` (302910 B), `vehicle-quad-2.webp` (308146 B), `vehicle-quad-3.webp` (337628 B).
- **KOD WDROŻONY (PRZED PUBLIKACJĄ BINARIÓW):** `test-build281/js/game.js` odwołuje się do `assets/rosters/vehicle-quad-${n}.webp` dla etapów 1–3, z fallbackiem gdy grafika nie jest jeszcze dostępna (commit `a1a15a7`). `test-build281/css/transport.css` ma styl dla grafik z dopasowaniem `contain` (commit `220a97f`). Odświeżono CSS/JS cache w `test-build281/index.html` (commit `93c10de`). Mechaniki i bonusy pojazdów bez zmian.
- **PUBLIKACJA WEBP:** bezpośrednia publikacja obrazów z kontenera niemożliwa przez brak DNS do GitHuba. Przygotowano `ASHEN_Quad_Zwiadowczy_Grafiki_Jeden_Klik.zip` zawierający sprawdzone trzy WebP, `Publikuj_Quada_ASHEN.ps1` i CMD. Skrypt wrzuca wyłącznie WebP do repozytorium (analogiczny do wcześniej skutecznego publikatora Miażdżyciela), bez podmiany kodu. **Publikacja wymaga uruchomienia paczki i potwierdzenia commitu.** Do tego momentu nie deklarować, że obrazy są już na GitHubie.
- **DO WERYFIKACJI:** obecność obrazów na GitHubie po publikacji, właściwa grafika każdego etapu i prawidłowe wyświetlanie w przeglądarce. Transporter pancerny nadal ma pola zastępcze, jego grafiki nie są zaprojektowane.


### 2026-12-12 — Quad zwiadowczy: publikacja trzech grafik potwierdzona
- **WDROŻONE:** użytkownik uruchomił aktualizator, zgłosił SUKCES, commit `f3cf992ff3367426124a55cbd49d2571f715bd9d`. Sprawdzono bezpośrednio na GitHubie dokładnie trzy nowe pliki: `test-build281/assets/rosters/vehicle-quad-1.webp` (302910 B), `vehicle-quad-2.webp` (308146 B), `vehicle-quad-3.webp` (337628 B). Kod odwołujący się do plików i parametr cache zostały już wcześniej wdrożone.
- **STATUS:** 3/3 etapów Quada opublikowane; wyświetlanie i przełączanie etapów w przeglądarce do końcowej weryfikacji. Nie dotyczy Transportera pancernego, którego grafiki wciąż wymagają osobnego projektu.


### 2026-12-12 — zgłoszenie czarnego ekranu po publikacji Quada (diagnostyka)
- Użytkownik zgłosił **czarny ekran** po opublikowaniu 3/3 grafik Quada. Potwierdzono poprawne rozmieszczenie trzech WebP na GitHubie. Zweryfikowano parserem JavaScript, że `test-build281/js/game.js` nie ma błędu składni; **przyczyna błędu podczas uruchomienia pozostaje nieustalona**. Nie wolno uznać awarii za naprawioną wyłącznie na podstawie kontroli składni.
- **WDROŻONO DIAGNOSTYKĘ, NIE POTWIERDZONĄ NAPRAWĘ:** w `test-build281/index.html` dodano lekki, niezależny przechwytywacz błędów `error`/`unhandledrejection`. Jeżeli po załadowaniu dokumentu kontener `#app` pozostaje pusty, wyświetla niekasujący danych komunikat diagnostyczny ze szczegółami pierwszego błędu i przyciskiem odświeżenia. Zmieniono też parametr cache `game.js` na `281-quad-boot-diagnostic-20261212-v2`; commit `6f215c1`.
- **DO WERYFIKACJI:** otworzyć najnowszy link i zebrać treść błędu wyświetloną przez diagnostykę lub konsolę przeglądarki. Dopiero wtedy zidentyfikować źródło i wdrożyć potwierdzoną naprawę. Nie resetować zapisów ani usuwać zatwierdzonych grafik.


### 2026-12-12 — awaryjny rollback czarnego ekranu po Quadzie
- Użytkownik potwierdził, że po włączeniu diagnostyki ekran nadal jest całkowicie czarny, bez komunikatu. Diagnostyka nie pomogła ustalić przyczyny. **Nie deklarować potwierdzonego rozwiązania.**
- W celu ograniczenia ryzyka przywrócono dokładny `test-build281/js/game.js` z commitu `080585b` (SHA bloba `9c9f0bdd...`), czyli z ostatniego stanu **sprzed podłączenia grafik Quada**, ale **po dodaniu 9 pojazdów i 3 zapowiedzi**. Commit rollbacku: `581ccb6`. Quad wraca chwilowo do pól zastępczych; mechaniki, zapisy i pozostałe pojazdy bez zmian.
- Przywrócono `test-build281/index.html` sprzed dodatkowego skryptu diagnostycznego, jednocześnie wymuszając świeży URL `game.js?v=281-rollback-black-screen-20261212-v1`; commit `117cfd7`. CSS `transport.css` pozostaje bez zmian, jego dodatkowe nieaktywne style Quada nie mają wpływu na logikę.
- **TRZY ZATWIERDZONE GRAFIKI QUADA POZOSTAJĄ NA GITHUBIE** (`f3cf992`): żadnych plików nie usunięto. Są czasowo niepodłączone do gry do czasu ustalenia przyczyny awarii i przetestowania bezpiecznej ponownej integracji.
- **DO WERYFIKACJI:** użytkownik powinien sprawdzić, czy rollback przywrócił widoczny ekran. Jeśli nie, problem istniał niezależnie od podłączenia obrazów albo dotyczy innych plików/ładowania. Nie resetować danych gracza.


### 2026-12-12 — przyczyna czarnego ekranu ustalona: limit localStorage
- **DIAGNOZA POTWIERDZONA NA ZRZUCIE UŻYTKOWNIKA:** `Uncaught QuotaExceededError: Failed to execute 'setItem' on 'Storage': Setting the value of 'ashen-dev-slot-v021:main' exceeded the quota`, `game.js` linia 41, kolumna 37. Przy starcie funkcja `devPrepareLegacy()` wykonywała bez ochrony drugą kopię dużego zapisu głównej postaci. Zapełnienie lokalnego limitu powodowało wyjątek na najwyższym poziomie przed narysowaniem UI. Zgłoszenie NIE jest dowodem błędu grafik Quada; wcześniejsze cofnięcie podłączenia Quada nie rozwiązywało faktycznej przyczyny.
- **WDROŻONY HOTFIX (commit `7b9d04f`):** `devPrepareLegacy()` nie zapisuje już identycznej kopii przy każdym starcie, rozróżnia kopię istniejącą od aktualnej i łapie `QuotaExceededError` oddzielnie dla opcjonalnych duplikatów. Nie usuwa ani nie resetuje żadnego istniejącego zapisu. Funkcja `save()` najpierw zapisuje aktywny profil; nieudany zapis pomocniczego lustrzanego profilu nie oznacza niepowodzenia zapisu głównego, nie blokuje UI ani powiadomienia chmury. Gdy zabraknie miejsca również na podstawowy zapis, pokazuje ostrzeżenie z zaleceniem eksportu JSON — zamiast milcząco uznać zapis za bezpieczny.
- **CACHE:** `index.html` odświeża `game.js?v=281-quota-hotfix-20261212-v1`, commit `aebfcd2`.
- **DO WERYFIKACJI:** ponownie otworzyć grę w przeglądarce z istniejącą pełną pamięcią i potwierdzić przywrócenie UI; przetestować zapis postaci po odzyskaniu wolnego miejsca, następnie ewentualnie bezpiecznie podłączyć już opublikowane grafiki Quada. Grafiki `vehicle-quad-1..3.webp` wciąż są na GitHubie, ale są czasowo nieaktywne w widoku (rollback `581ccb6`). Nie zalecać czyszczenia danych strony ani całego localStorage bez eksportu i weryfikacji kopii.


### 2026-12-12 — porządkowanie localStorage bez IndexedDB (Build 281)
- **NOWA DECYZJA ZATWIERDZONA:** użytkownik nie chce na razie dodawać IndexedDB ani kolejnej technologii przechowywania; zachowujemy dotychczasowe `localStorage` i istniejące Supabase bez nowej konfiguracji.
- **WDROŻONE:** `devPrepareLegacy()` traktuje `ashen-save-v010` jako autorytatywny zapis głównej postaci. Istniejące dawne kopie pozostają nietknięte, ale nie są już nadpisywane automatycznie przy uruchomieniu. Jeśli historyczny główny zapis nie istnieje, funkcja podejmuje próbę odzyskania go ze starego klucza `ashen-dev-slot-v021:main`, bez usuwania źródła i bez przerywania rozruchu po zapełnieniu pamięci. `save()` nie nadpisuje już równolegle drugiego pełnego zapisu głównej postaci na każdą zmianę. Przy przełączeniu profili `devSwitch()` nie tworzy duplikatu głównego zapisu (inne profile pozostają w osobnych kluczach). Kod: `4363177`.
- **PODGLĄD W LABORATORIUM:** dodano sekcję 11 „Pamięć przeglądarki”, tylko do odczytu: szacunkowe zajęcie localStorage (UTF-16), wpisy ASHEN, 12 największych kluczy oraz przycisk eksportu aktywnej postaci JSON. Nie dodano kasowania danych i nie dokonano automatycznego czyszczenia. Kod: `9ed1afa`. Parametr odświeżający `game.js`: `7d8ada9`.
- **WAŻNE OGRANICZENIE:** usunięcie podwójnego zapisywania zatrzyma dalsze zbędne powiększanie, ale samo z siebie nie usuwa już zajętego miejsca przez starsze kopie. Przed ewentualnym czyszczeniem starych kluczy trzeba wykonać i zweryfikować eksport JSON; NIE usuwać danych całej strony w przeglądarce ani zapisu postaci.
- **DO WERYFIKACJI:** uruchomienie na przeglądarce użytkownika po `QuotaExceededError`, trwałość zapisu po restarcie i przełączaniu profili (głównego/testowych), porównanie zajętości przed/po. Nie przywrócono jeszcze do kodu grafik Quada, mimo że wszystkie 3 WebP są opublikowane na GitHubie. Migracja do IndexedDB jest **ODŁOŻONA**, nie stanowi zadania do natychmiastowego wykonania.


### 2026-12-12 — porządki Laboratorium: „Narzędzia testowe” (Build 281)
- **NOWA DECYZJA:** użytkownik polecił autonomicznie uprościć stare Laboratorium, uznając wcześniejsze wyniki balansu za nieaktualne po licznych zmianach mechanik. Szczegółowy balans gry pozostaje **ODŁOŻONY** do czasu ukończenia istotnych systemów.
- **WDROŻONE W UI (kod `32ebe52`):** zakładka w menu zmieniła nazwę z „Laboratorium · TEST” na „Narzędzia testowe”. Zachowano na widoku głównym: (1) audyt localStorage i eksport JSON; (2) testowe Starcia bez nagród. Zwijane sekcje zawierają: (3) powtórki i testy Strefy Anomalii, (4) diagnostykę PvP, (5) zaawansowane próby Kryjówki oraz Setów Z, które **mogą zmieniać realny zapis** i są wyraźnie ostrzeżone, (6) audyt katalogu 100 przedmiotów.
- **WYCOFANE Z UI:** dawny planer setów, ogólne symulacje Starć, modele i testy balansu broni oraz jednorazowy przydział trzech artefaktów testowych. **Nie usunięto jeszcze starych funkcji wewnętrznych ani zapisanych lokalnie raportów**, ponieważ najpierw trzeba sprawdzić zależności i zabezpieczyć dane. Nie wolno przedstawiać tej zmiany jako pełnego fizycznego usunięcia wszystkich modułów balansu.
- **ASSETY/STYL:** sekcje zaawansowane otrzymały spójne ramki graficzne oparte na `panel-metal.webp` w `css/laboratory.css`, commit `73947f4`. Cache JS i CSS odświeżono w `test-build281/index.html`, commit `93ab783`.
- **BEZPIECZEŃSTWO:** nie kasowano żadnych kluczy localStorage, zapisów postaci ani poprzednich raportów. Żadne nowe zapisy nie są generowane przez usunięte z widoku formularze symulacji. `IndexedDB` pozostaje odłożone, bez nowej konfiguracji.
- **DO WERYFIKACJI:** wygląd i nawigacja w przeglądarce, działanie testowych Starć, bezpiecznego audytu pamięci, zwijanych narzędzi i eksportu JSON; właściwe zapisy po `QuotaExceededError`. W następnej osobnej fazie ocenić zależności funkcji starych laboratoriów przed fizycznym wycięciem ich kodu, i dopiero po eksporcie oraz potwierdzeniu użytkownika ewentualnie zwalniać miejsce po ich danych. Grafiki Quada pozostają opublikowane na GitHubie, ale tymczasowo niepodłączone od rollbacku sprzed naprawy limitu.


### 2026-12-12 — przywrócenie opublikowanych grafik Quada (Build 281)
- **POTWIERDZONE NA GITHUBIE:** trzy wcześniej zatwierdzone WebP (commit `f3cf992`) istnieją pod ścieżkami `test-build281/assets/rosters/vehicle-quad-1.webp` (302910 B), `vehicle-quad-2.webp` (308146 B), `vehicle-quad-3.webp` (337628 B).
- **WDROŻONE W KODZIE:** `vehicleArt('quad', stage)` ponownie wyświetla właściwe obrazy dla etapów 1–3; prosty `img` tak jak dla pozostałych pojazdów, bez dodatkowych kontenerów i inline fallbacku. `vehicleArt('apc',stage)` zachowuje pole „Grafika w przygotowaniu”. Commit JS `f21755c`.
- **PORZĄDKI:** usunięto nieużywane style dawnych kontenerów `ashen-quad-art-file` w `css/transport.css`, commit `8b78ec5`. Odświeżono cache plików `game.js` i `transport.css` w `index.html`, commit `b022f83`.
- **NIE ZMIENIONO:** lokalnych zapisów, ochrony przed `QuotaExceededError`, mechanik Transportu, poziomów i kosztów oraz pozostałych obrazów. Problemy z czarnym ekranem wcześniej powodowało przepełnienie `localStorage`, nie obrazy.
- **DO WERYFIKACJI:** ręczny test w przeglądarce przy aktywnym Quadzie i etapach 1, 2 i 3. Sprawdzić również wyświetlanie miniatury w katalogu, dużego podglądu i działanie zapisów. Brak potwierdzonego testu manualnego w środowisku użytkownika.


### 2026-12-12 — Transporter pancerny: etapy I–III oraz przygotowanie publikacji (Build 281)
- **ZATWIERDZONE GRAFIKI:** etap I — pojazd bardziej wojskowy, odrębny wizualnie od ciężarówki, pancerna kabina, wieżyczka i terenowe ogumienie; etap II — rozbudowane osłony, uzbrojenie i wyposażenie; etap III — cięższy pancerz, układ bojowy oraz element technologii Anomalii. Pierwszą próbę etapu I podobną do ciężarówki **ODRZUCONO**. Pierwszą wersję etapu III z nadmiarem drobnych kropek/szumu **ODRZUCONO**, zastąpiono wersją o czystszych płaszczyznach zachowującą ostrość i szczegóły. Użytkownik zaakceptował wszystkie trzy docelowe etapy i polecił publikację.
- **PLIKI WEBP:** `vehicle-apc-1.webp` (1672×941, 384220 B), `vehicle-apc-2.webp` (1536×1024, 567762 B), `vehicle-apc-3.webp` (1536×1024, 502546 B). Każdy obraz pochodzi z osobnej zaakceptowanej ilustracji; brak wycinania z plansz.
- **KOD WDROŻONY:** `vehicleArt('apc',stage)` zwraca prosty tag `img` analogicznie do Quada, z odwołaniem do `assets/rosters/vehicle-apc-${n}.webp` i parametrem cache; commit `d792c7a`. Odświeżenie cache `game.js` w `index.html`: `9fcc111`. Mechaniki i zapisy pojazdów bez zmian.
- **PUBLIKACJA GRAFIK W TOKU:** zbudowano `ASHEN_Transporter_Pancerny_Grafiki_Jeden_Klik.zip` zawierający trzy WebP i skrypt Git for Windows `Publikuj_Transporter_ASHEN.ps1` z CMD. Aktualizator klonuje aktualną gałąź main, weryfikuje połączenie obrazów w kodzie i publikuje wyłącznie trzy WebP. **Nie deklarować opublikowania na GitHubie przed otrzymaniem potwierdzenia SUKCES i sprawdzeniem commitu**.
- **DO WERYFIKACJI:** publikacja samych binariów, render 3 etapów w katalogu i dużym podglądzie, brak błędów w przeglądarce przy przełączaniu etapów; wymagany test użytkownika. Nie ruszono `localStorage`, narzędzi testowych ani mechanik Transportu.


### 2026-12-12 — Transporter pancerny: publikacja trzech etapów potwierdzona
- **ZATWIERDZONE GRAFIKI:** etap I — wojskowy transporter zamiast pierwotnego projektu zbyt podobnego do ciężarówki; etap II — większe opancerzenie i uzbrojenie; etap III — ciężki transporter z technologią Anomalii. Dla III ostatecznie wybrano wersję poprawioną, ze zmniejszonym szumem/kropkami, bez utraty detali. Przód pojazdu zwrócony w prawo; jaśniejsze, przemysłowe pustkowia w tle.
- **POTWIERDZONE NA GITHUBIE:** użytkownik uruchomił aktualizator i zgłosił SUKCES, commit `dbc0fa040120e0e3c16eb41d770a959d5fad12cc`. Bezpośrednio zweryfikowano pliki `test-build281/assets/rosters/vehicle-apc-1.webp` (384220 B), `vehicle-apc-2.webp` (567762 B), `vehicle-apc-3.webp` (502546 B). Nie jest to samo zgłoszenie użytkownika — sprawdzono zawartość katalogu i commit.
- **KOD:** trzy grafiki Transportera podłączone przez `vehicleArt('apc',stage)` (`d792c7a`), parametr cache w `index.html` odświeżony (`9fcc111`). Dotychczasowy Transport, Quad i mechaniki bez zmian.
- **DO WERYFIKACJI:** ręczny podgląd etapów I, II, III w przeglądarce, w tym aktywnego Transportera i jego karty katalogowej. Po pozytywnym teście katalog Transportu będzie miał 9 pozycji rzeczywistych i 3 zapowiedzi Anomalii, z grafikami dla wszystkich pojazdów dostępnych w grze.


### 2026-12-12 — Raporty scalone z Wyprawami (Build 281)
- **ZATWIERDZONE:** osobna pozycja menu „Raporty” jest zbędna; raporty Starć zostają w Starciach, PvP i Ekspedycji — we własnych modułach. Historię zwykłych wypraw zachowujemy w zakładce Wyprawy.
- **WDROŻONE:** usunięto „Raporty” z menu i listy dozwolonych podstron; zapisany poprzednio ekran `reports` kierowany jest przy starcie do `missions` (analogicznie odwołania w `setPage`). Wycięto redundantną funkcję renderującą starą stronę `reports()`; **nie usuwano `state.reports` ani jej struktury**. Historia nadal przechowuje maksymalnie 30 wpisów, zgodnie z wcześniejszą logiką `finish()`.
- **NOWY WIDOK:** pod „Ostatnią wyprawą” w zakładce Wyprawy umieszczono zwijaną sekcję „Historia wypraw”, listującą wynik, lokację, datę, PD i złom. Pełny raport (opowieść, starcie, zjawiska, łupy i przebieg walki) renderowany jest na żądanie dla jednego wybranego wpisu poprzez istniejące `missionReportDetail(r)`; nie powielamy kilkudziesięciu rozbudowanych raportów w DOM. Przełączanie sekcji i wpisów jest tylko w stanie interfejsu — nie zapisuje nowego klucza ani nie zwiększa zajętości localStorage.
- **KOD:** `test-build281/js/game.js` commit `3c4859e`; ramki i widok responsywny w `test-build281/css/style.css` commit `e73490f`; cache gry/style `test-build281/index.html` commit `b31e746`.
- **NIE ZMIENIONO:** mechanik i nagród wypraw, historii Starć, PvP, Ekspedycji, profili i zapisów postaci. Nowy układ nie zwalnia sam w sobie miejsca w localStorage, ponieważ historię zachowano zgodnie z decyzją.
- **DO WERYFIKACJI:** otwieranie/zamykanie sekcji, przegląd 30 wpisów, poprawność łupów w starszych raportach, zachowanie scrollowania na desktopie/telefonie, nawigacja po starym zapisie `reports`. Test przeglądarkowy po stronie użytkownika nadal potrzebny.


### 2026-12-12 — awaria: czarny ekran po przeniesieniu Raportów — rollback
- Po wdrożeniu nowego archiwum Wypraw (`3c4859e`, `e73490f`, `b31e746`) użytkownik zgłosił czarny ekran. Przyczyna runtime nie jest jeszcze potwierdzona; sama poprawność składni JavaScript nie jest testem działania.
- Przywrócono dokładny kod gry sprzed archiwum (stan `9fcc111`), commit rollbacku `0074863`; style CSS do stanu sprzed archiwum, commit `13cc986`. W HTML przywrócono wcześniejsze odwołania, ale wymuszono nowy cache JS/CSS (`281-rollback-reports-black-screen-v1`), commit `1810398`.
- Tymczasowo zakładka Raporty jest ponownie widoczna. Historia 30 wypraw, zapisy postaci i pozostałe mechaniki nie zostały usunięte ani zmienione. Zachowano grafiki Quada i Transportera, poprawki localStorage i Narzędzia testowe.
- Zatwierdzony zamiar scalenia Raportów z Wyprawami pozostaje odłożony do diagnozy błędu i weryfikacji startu. Nie przedstawiać rollbacku jako potwierdzonej naprawy.
- DO WERYFIKACJI: uruchomienie strony po rollbacku, a przy kolejnej awarii odczyt komunikatu Chrome F12 → Console. Nie czyścić danych strony przed wykonaniem kopii JSON.


### 2026-12-12 — Raporty: bezpieczne scalenie po awaryjnym rollbacku (Build 281)
- Użytkownik potwierdził, że przywrócona wersja uruchamia się, ale osobna zakładka Raporty nadal widnieje w menu. Zgodnie z zatwierdzonym planem usunięto samą pozycję menu Raporty i dodano zwijane archiwum w Wyprawach.
- W przeciwieństwie do poprzedniego nieudanego wdrożenia **zachowano** identyfikator `reports` w PAGE_IDS, działającą funkcję `reports()` oraz obsługę starszego zapisanego widoku. To ogranicza ryzyko czarnego ekranu, jeśli przeglądarka pamięta poprzednią podstronę. Zatwierdzony cel usunięcia osobnej widocznej zakładki jest zrealizowany; wewnętrzna kompatybilność pozostaje celowo.
- Historia wypraw korzysta bezpośrednio z istniejących maksymalnie 30 wpisów `state.reports`. Zwijany spis pokazuje wynik, lokację, datę, PD, złom. Szczegóły tylko wybranego wpisu wyświetla istniejąca funkcja `missionReportDetail()`. Nie tworzy się nowych zapisów ani kopii lokalnych.
- Kod `test-build281/js/game.js`: `2e21c95`. Styl `test-build281/css/style.css`: `3e0cf7d`. Cache `test-build281/index.html`: `8573215`.
- NIE USUNIĘTO: raportów, historii Starć, PvP, Ekspedycji, zapisów postaci ani funkcji starej ukrytej podstrony. Bez potwierdzenia nie uznawać runtime za przetestowany.
- DO WERYFIKACJI: uruchomienie na dotychczasowym zapisie po czarnym ekranie, brak pozycji Raporty w menu, historia wypraw dostępna w Wyprawach, poprawność wyświetlania starszych raportów i brak błędów konsoli.


### 2026-12-12 — oprawa raportu świeżej wyprawy w stylu ASHEN (Build 281)
- Użytkownik pokazał zrzut z raportu otwartego po zakończeniu zwykłej wyprawy: prostokątny panel bez właściwej metalowej oprawy ASHEN i niespójny przycisk Zamknij. Podstawowa mechanika wypraw, zawartość raportu i nagrody były prawidłowe, problem dotyczył oprawy.
- W `missionInstantResult()` dołożono do raportu klasy istniejącego systemu ramek ASHEN (`ashen-frame-major`, `ashen-mission-result-framed`); do przycisku Zamknij oraz przycisków rozwijających archiwum — klasę graficznych przycisków z istniejących assetów V121. Nie generowano nowych ramek CSS: zastosowano istniejące `assets/ui-281/panel-metal.webp` oraz `assets/ui/buttons-v121/normal.webp`.
- CSS ograniczony do panelu raportu i przycisków raportów: metalowa ramka nakładana jako border-image z panel-metal.webp, prawidłowe odstępy na ramkę, prawdziwa grafika przycisku. Zachowano pozostałe komponenty Wypraw bez zmian.
- KOD: `test-build281/js/game.js` commit `0b417b8`, CSS `test-build281/css/style.css` commit `88be590`, odświeżenie cache `test-build281/index.html` commit `cef8420`.
- NIE ZMIENIONO: logiki zakończenia wyprawy, łupów, historii 30 wypraw, danych postaci, nawigacji, synchronizacji z Supabase. Nie czyszczono localStorage.
- DO WERYFIKACJI: widok świeżego raportu na komputerze i telefonie, nienachodzenie metalowej ramki na przyciski i loot, reakcja Zamknij, przewijanie długiego raportu i wygląd przycisków archiwum. Test składni JavaScript nie potwierdza pełnego testu przeglądarkowego.


### 2026-12-12 — ochrona miejsca w localStorage, audyt i brak nowych lustrzanych zapisów (Build 281)
- **DIAGNOZA KODU:** zwykła funkcja `save()` zapisuje autorytatywny profil do jednego klucza. Jednak odbiór nagrody ekspedycji, nagrody anomalii oraz pobranie zapisu chmurowego nadal nadpisywały pełny `ashen-dev-slot-v021:main`, mimo że autorytatywny zapis głównej postaci mieści się w `ashen-save-v010`.
- **WDROŻONE:** usunięto trzy dodatkowe zapisy lustrzane i zbędny zapis lustrzany w rollbacku nagrody ekspedycyjnej. Pozostawiono autorytatywne zapisy i ich weryfikację, sygnały synchronizacji online, istniejące kopie historyczne i backup przy imporcie. Kod JS commit `0609569`.
- **NARZĘDZIA TESTOWE:** nowy przycisk „Eksportuj pełną kopię pamięci (JSON)” pobiera na dysk wszystkie aktualne klucze i wartości `localStorage` tego pochodzenia; nie usuwa ich ani nie wysyła na serwer. Uwaga: taki plik może zawierać dane profili i sesji — zachować prywatnie; to kopia diagnostyczna, a nie funkcja automatycznego importu.
- **ODŁOŻONE:** automatyczne usuwanie starych pełnych kopii i przenoszenie danych do IndexedDB. Brak danych z rzeczywistego audytu przeglądarki pozwalających bezpiecznie ustalić, które kopie można wyczyścić.
- **DO WERYFIKACJI:** ręczny eksport całej pamięci i pojedynczej postaci, lista największych kluczy, odbiór nagrody ekspedycji i anomalii, pobranie chmury, przeładowanie strony i ponowny zapis przy dotychczasowym zapisie użytkownika. Samo ograniczenie przyszłych duplikatów nie odzyskuje miejsca zajętego przez historyczne kopie.


### 2026-12-12 — ręczne porządkowanie historycznych kopii reconnect-v152 (Build 281)
- **DIAGNOZA ze zrzutu użytkownika:** lokalne dane szacowane na 10,00 MiB, z czego pięć historycznych kluczy `ashen-cloud-reconnect-v152:<uuid>:<timestamp>` zajmuje około 6,38 MiB. Pozostałe zapisy postaci i backupy są osobnymi kluczami i nie powinny być usuwane automatycznie.
- **WDROŻONE W KODZIE:** Narzędzia testowe pokazują liczbę i rozmiar starych wpisów reconnect. Ręczne usunięcie wymaga w bieżącym uruchomieniu kliknięcia eksportu całej pamięci, sprawdzenia pobranego pliku przez użytkownika, wpisania frazy `USUN KOPIE` i drugiego potwierdzenia. Dopasowanie kluczy jest ściśle ograniczone do formatu `ashen-cloud-reconnect-v152:<uuid>:<timestamp>`. Wykryte klucze są ponownie weryfikowane przed usunięciem; raportowana jest faktyczna liczba usunięć. Nie ma kasowania przy wejściu do gry. Kod `5935a1b`.
- **OGRANICZENIE:** przeglądarka nie pozwala potwierdzić, że plik został rzeczywiście zachowany na dysku — użytkownik musi sam go sprawdzić. Eksport pełnej pamięci może zawierać dane sesji i jest prywatną kopią diagnostyczną. Usunięcie starych kopii reconnect wykluczy ewentualne ręczne odzyskanie ich bez pobranego JSON.
- **NIE ZMIENIONO:** klucza `ashen-save-v010`, innych kluczy profili, backupów importu i migracji, Supabase, zasad synchronizacji, mechanik walk i nagród. Przed usunięciem zalecany także eksport osobnej aktywnej postaci.
- **DO WERYFIKACJI:** ręczny test wykonania pełnej kopii, liczby 5 kluczy przed i 0 po usunięciu, odzyskanego miejsca, nowego zapisu i odświeżenia postaci, ochrony przed błędnym potwierdzeniem oraz zachowania logowania online.


### 2026-12-12 — decyzja: hybrydowy świat fabularny i globalne wydarzenia (PROJEKT, BEZ WDROŻENIA)
- **ZATWIERDZONO KIERUNEK:** ASHEN ma łączyć indywidualną pięcioaktową fabułę z globalnymi wydarzeniami online i działaniami frakcji. Kampania postaci nie jest uzależniona od bieżącego kalendarza wydarzeń. Zachowujemy rozdzielne wątki Starć, Anomalii i Ekspedycji, z istniejącymi bossami i kolejnością fabularną (Akt II ludzie i rafinerie; skażenie później).
- **WSTĘPNA KONCEPCJA, NIEZATWIERDZONE SZCZEGÓŁY:** cztery typy wydarzeń: lokalne, regionalne, globalne i fabularne/kroniki sezonowe. Aktywności: zwiad, wyprawy/kontrakty, zasoby i walki, opcjonalne zadania frakcyjne. Nagradzanie progowe i indywidualne, limit wkładu zapobiegający farmieniu; brak pay-to-win i przymusu codziennego logowania.
- **OCHRONA DOSTĘPU:** brak nieodwracalnego blokowania głównej fabuły i kluczowych odkryć dla graczy niezalogowanych podczas wydarzenia. Archiwum zakończonych wydarzeń w Kronice; istniejący Dziennik Anomalii zachowuje swoją funkcję.
- **PLAN TECHNICZNY, NIE WDROŻENIE:** globalny stan wydarzeń i zaliczanie udziału powinny być autorytatywne po stronie serwera/Supabase, z idempotentnym rozliczeniem i kontrolą limitów; nie przechowywać duplikowanych wielkich raportów w localStorage (niedawny QuotaExceededError). Dla offline podgląd fabuły bez fałszywego naliczania wspólnego postępu.
- **OTWARTE DECYZJE:** rytm wydarzeń, poziomy odblokowania, dokładne nagrody, wpływ porażek społeczności, mechanika chronienia frakcji, sposób prezentacji kroniki, wariant pierwszego wydarzenia. Szczegółowy balans nadal odłożony.
- **STAN:** tylko uzgodniony kierunek i koncepcja, brak modyfikacji kodu, grafik czy danych rozgrywki.


### 2026-12-12 — wybory indywidualne i wspólny kanon świata (ZATWIERDZONY KIERUNEK, BEZ WDROŻENIA)
- **ZATWIERDZONE:** osobiste decyzje fabularne gracza mają mieć konsekwencje (kontakty, relacje, dostępne wątki poboczne, warianty opowieści, nagrody), lecz świat posiada jeden wspólny kanon i jedną główną historię pięciu aktów dla wszystkich. Nie tworzymy odrębnych, sprzecznych wersji losu głównych antagonistów ani historii Upadku.
- **ZASADA OCHRONY POSTĘPU:** decyzje nie zamykają trwale głównej fabuły i odkryć niezbędnych do jej ukończenia; frakcje graczy i wspólne wydarzenia nie zastępują osobistej kampanii. Wydarzenia online mogą mieć wspólny rezultat oraz indywidualne epilogi zgodne z wyborami gracza.
- **PROPONOWANE, JESZCZE NIEZATWIERDZONE SZCZEGÓŁY:** zamiast osi dobro/zło wielotorowe relacje/reputacja z organizacjami świata; robocze nazwy Wolne Osady, Żelazne Prawo, Wędrowcy, Archiwiści. Są to środowiska fabularne/NPC, nie nowe klany graczy. Należy pilnować zgodności Żelaznego Prawa z zatwierdzonym Aktem II.
- **PRZYKŁAD PROJEKTOWY:** „Cena milczenia” — kurier i dokumenty o magazynach Żelaznego Prawa; gracz przekazuje informacje osadnikom, wojsku lub bada je sam. Decyzje zmieniają osobisty wątek, kontakty i poboczne zadania, ale nie anulują kanonicznych wydarzeń Aktu II. Ta historia nie jest jeszcze zatwierdzonym questem ani elementem gry.
- **PLAN MODELU DANYCH:** zapisywać jednorazowe decyzje jako małe identyfikatory wyborów, bez duplikowania całych raportów i rozgałęzionych tekstów w localStorage; skutki nagród i globalny wynik wydarzeń rozliczać autorytatywnie i idempotentnie. Nie wdrażać bez osobnego projektu technicznego i testów.
- **OTWARTE:** częstotliwość decyzji, możliwość ich zmiany, skala reputacji, skutki dla handlu i walk, powtarzalność historii, konkretne organizacje świata i pierwszy zatwierdzony quest decyzyjny. Balans końcowy odłożony.
- **STAN:** tylko decyzja projektowa i propozycje, bez zmian kodu/builda, assetów, zapisów i Supabase.


### 2026-12-12 — chronologia świata: Upadek 40–60 lat przed rozgrywką (ZATWIERDZONE)
- **ZATWIERDZONE:** główne wydarzenie nazywane Upadkiem nastąpiło **40–60 lat przed teraźniejszością ASHEN**. Nie ustalono jeszcze dokładnej liczby lat ani daty kalendarzowej; wszelkie proponowane punkty czasowe pośrednie to szkic do zatwierdzenia, nie kanon.
- **KONSEKWENCJE KANONICZNE:** współistnieją nieliczni naoczni świadkowie dawnego świata, generacja dzieci Upadku oraz dorosłe pokolenie wychowane już na Pustkowiach. Ruiny i technologia mają pół wieku zużycia; część infrastruktury wciąż działa dzięki konserwacji, paliwu, autonomicznym systemom lub źródłom zasilania do późniejszego wyjaśnienia. Powstały odrębne osady, szlaki handlowe i organizacje walczące o władzę.
- **NIE USTALONO:** jednoznacznej przyczyny katastrofy, nazwy państw/regionu świata, roku w kalendarzu, roli eksperymentalnych instalacji oraz winnych Upadku. Mogą stanowić stopniowo odkrywaną tajemnicę, ale wcześniejsze sugestie nie są jeszcze zatwierdzonymi faktami fabularnymi.
- **ZGODNOŚĆ Z AKTAMI:** Akt I — lokalne konflikty i pierwsze ślady przeszłości; Akt II „Żelazne Prawo” — najemnicy, porządek wojskowy, rafinerie i Egzekutor, bez wprowadzania zarodników przed czasem; późniejsze akty rozwijają skażenie, technologię i Anomalie. Starcia, Ekspedycje i Anomalie zachowują własne wątki wspólnej historii. Zatwierdzony katalog bossów pozostaje bez zmian.
- **WAŻNA UWAGA FABULARNA:** historia Widmowego Kła (tygrys z zoo, zmieniony przez Anomalię) powinna być możliwa w przedziale 40–60 lat; jej szczegóły wymagają uzasadnienia długowieczności lub przesunięcia historii do potomka zwierzęcia, zanim zostanie zatwierdzony precyzyjny kanon.
- **STAN:** dopisano decyzję do dokumentacji, nie zmieniono gry, mechanik, zapisów ani assetów.


### 2026-12-12 — kierunek geografii: fikcyjny region środkowoeuropejski (ZATWIERDZONE)
- **ZATWIERDZONE:** świat ASHEN rozpoczyna się w **autorskim, fikcyjnym regionie inspirowanym Europą Środkowo-Wschodnią**, nie w dosłownej Polsce ani innym rzeczywistym państwie. Pozwala to tworzyć własne nazwy, historię, lokacje i siły polityczne bez przyjmowania rzeczywistych granic geograficznych.
- **USTALONE WCZEŚNIEJ:** Upadek 40–60 lat temu; osobiste decyzje z konsekwencjami we wspólnym kanonie; 5 aktów; w Akcie II „Żelazne Prawo” dominują najemnicy, rafinerie i konflikty ludzkie, a wątki zarodników/skażenia rozwijane później. Nazwy i liczba bossów nie są zmieniane.
- **ROBOCZY ATLAS — NIEZATWIERDZONE NAZWY:** główny obszar nazwany w szkicu „Pogranicze Popiołów”, możliwe części: Popielne Niziny (osady/ruiny), Żelazny Pas (fabryki/rafinerie), Martwe Dorzecze (kanały/chemia), Góry Milczenia (tunele/bunkry), Ziemie Rezonansu (najbardziej anomalne tereny). Nie utożsamiać tych pięciu geograficznych części automatycznie z pięcioma mechanicznie istniejącymi regionami Anomalii.
- **ZASADA PROJEKTOWA:** lokacje gry mają mieć sens w geografii i logistyce świata: Ruiny osiedla, Stary szpital, Posterunek wojskowy, przemysł Aktu II i lokalizacje Anomalii. Między obszarami istnieją drogi, linie kolejowe, rzeki oraz szlaki zaopatrzenia; otwieranie dalszych terenów stopniowo wraz z fabułą, bez trwałego blokowania indywidualnej kampanii przez wydarzenia online.
- **OTWARTE:** finalna nazwa regionu, nazwy miejscowości i osad, skala i mapa obszaru, położenie głównej kryjówki, rodzaj klimatu, nazwane grupy NPC, dokładne przypisanie rozdziałów/bossów do miejsc, prawdziwa przyczyna Upadku i data kalendarzowa. Wszystkie powyższe szczegóły pozostają propozycją.
- **STAN:** aktualizacja dokumentacji koncepcyjnej wyłącznie; bez zmian kodu gry, assetów, bazy danych i zapisów.


### 2026-12-12 — zróżnicowany krajobraz oraz rozwój regionów ASHEN (ZATWIERDZONY KIERUNEK)
- **ZATWIERDZONE:** autorski region ASHEN inspirowany Europą Środkowo-Wschodnią ma być krajobrazowo zróżnicowany: miasta, przemysł, lasy, góry, rzeki, mokradła i wsie. Nie dominują wyłącznie fabryki ani wyłącznie dzika przyroda.
- **POPRZEDNIE ZASADY BEZ ZMIAN:** Upadek 40–60 lat temu; pięć aktów; kampania indywidualna z wyborami w jednym kanonie; globalne wydarzenia; Akt II „Żelazne Prawo” o ludziach, najemnikach, rafineriach, bez przedwczesnego wątku zarodników. Istniejące lokacje, bossowie i mechanika Anomalii pozostają nietknięte.
- **ROBOCZY PLAN MIEJSC (NIEZATWIERDZONE NAZWY):** Popielne Niziny (wsie, las, blokowiska, osady), Żelazny Pas (huty, rafinerie, kolej), Martwe Dorzecze (rzeki, kanały, mokradła i zakłady chemiczne), Góry Milczenia (tunele, kopalnie, schrony), Ziemie Rezonansu (zakłócenia/anomalne obszary). Proponowane ważne punkty: Ostoja (osada startowa), Węzeł (centralny handel i kolej), Czerwony Plac, Czarne Piece, Izolatorium, Stacja Zero (tajemnica wymagająca dopracowania).
- **GEOGRAFIA FUNKCJONALNA:** drogi, mosty, linie kolejowe, rzeczne przeprawy i konwoje mają wiązać handel, frakcje i wydarzenia, nie tylko dekorować mapę. Użytkownik zatwierdził zróżnicowanie świata, ale nie akceptował jeszcze nazw ani rozmieszczenia poszczególnych obszarów i osad.
- **OTWARTE:** dokładna mapa, skala odległości, przydział lokacji i bossów, granice obszarów, stałe osadnictwo i infrastruktura, finalne nazwy, struktura organizacji, przedwojenna historia.
- **STAN:** dopisano koncepcję i zatwierdzone zróżnicowanie do dokumentacji, bez zmian kodu, grafik, save'ów i Supabase.


### 2026-12-12 — aktualizacja Biblii świata i audyt starszej wersji 102A (DOKUMENTACJA)
- **NOWY DOKUMENT:** `docs/ASHEN_BIBLIA_SWIATA.md` — aktualny punkt odniesienia dla kanonu, geografii, historii i wydarzeń. Zachowuje zatwierdzone decyzje z 12 grudnia, rozdziela nazwy robocze od kanonu i wylicza kwestie do rozstrzygnięcia.
- **AUDYT STAREJ BIBLII:** odnaleziono w Bibliotece użytkownika `ASHEN_BIBLIA_SWIATA_I_KAMPANII_102A.md` z 2026-12-06. To cenny materiał z rozwinięciem koncepcji ECHO/Splot/ZERO i starć 1–50, ale nie jest w całości zatwierdzonym kanonem; jej proponowane czasy Anomalii 12/24/72/72/72 nie obowiązują (aktualne 12/24/36/48/72). Starej Biblii nie usuwano ani nie nadpisywano.
- **OBOWIĄZEK PRZY KOLEJNYCH USTALENIACH FABULARNYCH:** aktualizować zarówno ten dziennik projektowy, jak i `docs/ASHEN_BIBLIA_SWIATA.md`, odróżniając zatwierdzenie od implementacji i od testów.
- **STAN:** tylko dokumentacja; bez zmian kodu, save'ów, grafik i Supabase. Otwarty pozostaje wybór nazw geograficznych, genezy Upadku, organizacji oraz szczegółów pierwszych questów.


### 2026-12-12 — prolog i geneza bohatera: pierwszy projekt fabularny (BEZ WDROŻENIA)
- **NOWY CEL ZGŁOSZONY PRZEZ UŻYTKOWNIKA:** stworzyć historię protagonisty, otwarcie rozgrywki i wprowadzenie do świata. Docelowo wybrane sceny i dialogi mogą zostać przedstawione w formie komiksowej, ale na razie bez tworzenia grafik.
- **PROPOZYCJA (NIEZATWIERDZONA):** postać urodzona po Upadku, bez narzuconego imienia/płci i motywu „wybrańca”; trzy opcjonalne pochodzenia (Wychowanek Szlaków / Dziecko Bastionu / Uczeń Złomiarza), nie zastępujące istniejących klas Tropiciel/Strażnik/Technik. Wstęp 3 kadry o Starym Świecie, następnie osada i bohaterowie Boran (mechanik) oraz Nera (zwiadowczyni), dziwny brak ludzi na szlaku, nocny sygnał radiowy i zaginięcie zwiadowcy. Pierwsze misje wiążą Ruiny osiedla, Starcie, łup, trop i Kryjówkę, z prostą decyzją moralnie niejednoznaczną.
- **UWAGA O ISTNIEJĄCYCH MOTYWACH:** roboczy tytuł „Ostatni sygnał” występuje już w Anomaliach; nie dublować bez świadomego powiązania. Wątki Skażenia i prawdziwej przyczyny Upadku pozostają zakryte na początku.
- **DOKUMENT:** pełny projekt prologu oraz lista decyzji otwartych znajdują się w `docs/ASHEN_BIBLIA_SWIATA.md` (rozdział X). Nie zmieniono gry, grafiki, danych ani Supabase. Przed implementacją uzgodnić konkretny scenariusz, sprawdzić przepływ tworzenia postaci i testy.


### 2026-12-12 — trzy pochodzenia bohatera zatwierdzone; prolog rozpisany (DOKUMENTACJA)
- **ZATWIERDZONE:** na starcie nowej postaci gracz wybiera jedno z trzech pochodzeń: **Wychowanek Szlaków / Dziecko Bastionu / Uczeń Złomiarza**. Każde ma osobną historię w prologu i późniejsze osobiste konsekwencje; wspólny świat i wspólna kampania pozostają takie same. Pochodzenie jest **niezależne** od już istniejącego archetypu bojowego Tropiciel/Strażnik/Technik. Wybór nie powinien narzucać klasy.
- **PEŁNY SCENARIUSZ ROBOCZY:** w `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XI „Szlak osiemnasty”: trzy wspólne kadry świata, 3 alternatywne sceny pochodzenia, wspólny incydent w osadzie, sygnał radiowy, zaginiony zwiadowca, Wyprawa do Ruin osiedla, pierwsze Starcie, poboczna decyzja o rannym szabrowniku, finał z tabliczką transportu 18 i wejście do właściwej gry/Kryjówki. Bohaterowie Tala/Radan/Iwa, Nera/Boran, Ostoja oraz tytuł pozostają robocze.
- **ZASADY BEZPIECZEŃSTWA MECHANIK:** gwarantowany trop kampanii odrębny od RNG łupów, nagrody zwykłych wypraw automatyczne, istniejące Starcia bez cichej podmiany, brak przymusowego członkostwa we frakcji. Dialogi i flagi małe, ponowne odtwarzanie przez Kronikę, możliwość pominięcia komiksu, brak blokowania istniejących zapisów postaci.
- **OTWARTE DO ZATWIERDZENIA:** postacie i wszystkie kwestie dialogowe, tytuł, nazwy pochodzeń, dokładne nagrody i czas prologu, wygląd komiksu, poziomy odblokowania. Na razie NIE zmieniono kodu, grafiki, Supabase ani zapisów Build 281; nie przeprowadzono testów runtime.


### 2026-12-12 — motywacja prologu: zaginiony bliski + zagrożona osada (ZATWIERDZONY KIERUNEK)
- **ZATWIERDZONE:** początek ASHEN łączy osobiste zaginięcie ważnej postaci z zagrożeniem dla osady, a zdarzenia są fabularnie powiązane. Trzy pochodzenia pozostają osobne, ale wszystkie prowadzą do jednego kanonu świata. Nie narzucać graczowi relacji rodzinnej lub romantycznej ani jednego archetypu bojowego.
- **ZATWIERDZONE (kierunek, uzupełniony decyzją 2026-12-13):** zwiadowca **Karel** jest bliskim znajomym bohatera na sposób zależny od pochodzenia i znika po wyjeździe **z niewielką ekipą**, nigdy jako samotny podróżnik. **ZATWIERDZONE (2026-12-13):** oficjalny cel wyjazdu to zdobycie części do przepompowni i informacji o zapasowym ujęciu wody; Karel ukrywa **zatwierdzony cel: tajne spotkanie z dawnymi wspólnikami podczas wyprawy**. Zamierza przekazać im informacje potrzebne do zakończenia pozornie kontrolowanej awarii i liczy na dostawy wody i części dla osady; dopiero na spotkaniu poznaje prawdziwy plan przejęcia Ostoi. **ROBOCZE:** szczegóły awarii, sabotażu i powiązań Transportu 18. Nie przedstawiać oficjalnej wyprawy jako misji rozpoznania posterunku.
- **SZCZEGÓŁOWY SCENARIUSZ:** `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XII. Nie używać rzeczywistego licznika czasu ani kary za nieobecność gracza do wymuszania ratowania osady; istniejące pierwsze Starcie, Wyprawy, RNG łupów, zapisy i chmura bez zmian.
- **OTWARTE:** los Karela, sprawcy sabotażu, cel przejęcia infrastruktury, tempo odkrywania dokumentów, fabularny finał Aktu I oraz wszystkie dialogi i finalne nazwy.
- **STAN:** aktualizacja dokumentacji koncepcyjnej wyłącznie; brak wdrożenia do Build 281 i brak testów runtime.


### 2026-12-12/13 — Karel i „Dług za wodę” (RDZEŃ FABUŁY ZATWIERDZONY, SCENY ROBOCZE)
- **ZATWIERDZONE:** Karel nie jest wyłącznie porwanym ani prostym zdrajcą; jego przeszłość i własne decyzje mają budzić uzasadnione wątpliwości moralne. Gracz poznaje je stopniowo i sam rozstrzyga osobisty stosunek do niego; wspólny kanon i finał rozdziałów nie ulegają rozszczepieniu.
- **ZATWIERDZONE DECYZJĄ NR 3: „DŁUG ZA WODĘ” — rdzeń przeszłości, świadomy początkowy sabotaż i próba naprawienia winy:** Karel kilka lat wcześniej przekazał mapy i kody pomp w zamian za lekarstwa dla bliskiego; dane wykorzystano do wymuszania kontroli nad osadami. W Ostoi znów zgadza się na pozornie kontrolowaną awarię, **wyjeżdża nadal wierząc w jej ograniczony charakter**, a **dopiero podczas wyprawy** odkrywa plan trwałego podporządkowania osady i postanawia powstrzymać wspólników. Robocze pozostają pozyskanie dowodów i sposób zaginięcia. W Akcie I gracz stopniowo znajduje ślady jego winy, spotyka go w starej stacji pomp, zabezpiecza osadę i decyduje o osobistym losie Karela.
- **TRZY ROBOCZE EPILOGI:** druga szansa pod kontrolą mieszkańców / jawne zeznania i osąd / pozwolenie Karelowi odejść po przekazaniu dowodów. Wszystkie pozostawiają dostęp do wspólnej kampanii i możliwe późniejsze spotkania NPC; nie dawać odmiennej stałej przewagi bojowej.
- **SPÓJNOŚĆ:** trzy pochodzenia bohatera pozwalają na inne dialogi, lecz nie zmieniają prawdy o Karelu. Akt II „Żelazne Prawo” rozwija sieć szlaków/konwojów bez przedwczesnego Skażenia; nie ujawniać tajemnicy przyczyny Upadku. Bez real-time odliczania zapasu wody lub losowej blokady wątku.
- **DOKUMENT:** pełny projekt i przykładowa scena „Stara stacja pomp” w `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XIII.
- **OTWARTE:** szczegółowa chronologia działań Karela, organizatorzy sabotażu, los porwanego świadka, wiedza powracających, wybór i epilogi oraz relacje z frakcjami. Rdzeń przeszłości i świadoma odpowiedzialność Karela są już zatwierdzone. **Nie wdrożono** do gry, nie zmieniono builda, grafik, save'ów ani Supabase.


### 2026-12-12 — Akt I „Prawo Popiołu”: pięć rozdziałów narracyjnych (SCENARIUSZ ROBOCZY)
- **ROZWINIĘTO PO ZGODZIE NA KONTYNUACJĘ:** pełną oś fabuły Aktu I: (1) Pusta Brama; (2) Cena Wody; (3) Ludzie Bez Znaków; (4) Dług za Wodę; (5) Prawo Popiołu. Karel znika, śledztwo ujawnia jego udział w sabotażu wody, bohater ratuje osadę, podejmuje osobistą decyzję o Karelu i odkrywa tropy prowadzące do Żelaznego Prawa. Nazwy i treści rozdziałów są ROBOCZE i nie zostały osobno zatwierdzone.
- **ZWERYFIKOWANE ŹRÓDŁO TEMATYKI:** `test-build281/data/ASHEN_KANON_FABULY.md`: Akt I Starcia 1–10 kończy **Król Złomowiska**, ekspedycje Aktu I mają 6 bossów z finałem **Strażnik Bunkra B-9**. Każdy tryb zachowuje własną linię opowieści, bez przepisania bossów Starć do Ekspedycji. Dokładne nazwy i kolejność pierwszych pięciu bossów ekspedycji oraz teksty Starć 1–9 do audytu w aktualnym kodzie przed wdrożeniem.
- **ANOMALIE:** własny wątek, istniejący Dziennik i historia `Ostatni sygnał` bez wymuszenia rzadkiego losowania jako warunku kampanii; nie dotykać 12/24/36/48/72 godzin ani blokad.
- **PEŁNY SCENARIUSZ:** `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XIV, z podziałem scen komiksowych, różnic pochodzeń, konsekwencji, ograniczeń i rzeczy do decyzji.
- **STAN:** tylko dokumentacja; bez zmian Build 281, kodu walk, assetów, zapisów i Supabase. Przebieg niezweryfikowany w uruchomionej grze.


### 2026-12-12 — Akt I: projekt 10 zadań, dialogów i bramek (TYLKO DOKUMENTACJA)
- **DODANO SCENARIUSZ ROBOCZY** do `docs/ASHEN_BIBLIA_SWIATA.md`, rozdział XV: Q01 „Człowiek, który nie wrócił”, Q02 „Ślady na asfalcie”, Q03 „Pęknięty zawór”, Q04 „Droga przez wiadukt”, Q05 „Pod spękaną ziemią”, Q06 „Fałszywy sojusz”, Q07 „Głos z ruin”, Q08 „Dług za wodę”, Q09 „Brama Złomowiska”, Q10 „Cena zaufania”. Osobne próbki dialogów Nery/Borana/Karela, warianty trzech pochodzeń i pomysł rejestracji tropów.
- **ZWERYFIKOWANE W KODZIE:** `test-build281/js/game.js`, tablica `ARENA_STAGES`, poziomy 1–10: Głodny Włóczęga, Zbieracz z Żelaznej Drogi, Rdzawy Rozbójnik, Skażony Ratownik, Mutant z Kanałów, Dezerter z Posterunku, Pielgrzym Pyłu, Snajper Złomowiska, Żelazny Egzekutor, Król Złomowiska. Zachowano oryginalną kolejność i nazwy. Istniejące w Akcie I „Skażony” i „Mutant” nie stanowią jeszcze ujawnienia wątków zarodników z Aktu III.
- **PROPOZYCJA BRAMEK:** główny postęp oparty o wygrane istniejących Starć oraz pierwszy zwykły wypad do Ruin osiedla, z gwarantowanymi tropami questowymi, niezależnymi od RNG łupów. Brak wymuszenia Ekspedycji, rzadkiej opowieści Anomalii, cooldownu, losowego przedmiotu lub kosztownego poziomu Kryjówki. Ukończone wcześniej Starcia powinny się zaliczać.
- **STATUS:** szczegóły scenariusza i bramki niezatwierdzone; nie zmieniono Build 281, kodu gry, danych gracza, Supabase, grafik ani automatycznych nagród. Brak testów runtime.


### 2026-12-12 — Akt I: dialogi, wybory i projekt ekranu Kroniki (KONCEPCJA, NIE WDROŻENIE)
- **DODANO ROZDZIAŁ XVI** w `docs/ASHEN_BIBLIA_SWIATA.md`: rozwinięcie dialogu Nery przy znalezieniu dowodu na współpracę Karela (Q06), rozmowy konfrontacyjnej w stacji pomp (Q08), epilogu z trzema odpowiedziami dotyczącymi Karela (Q10).
- **ROBOCZY PLAN DECYZJI:** (1) ranny szabrownik w prologu; (2) ochrona świadka / publiczne zeznania / samodzielna weryfikacja podczas Q06; (3) druga szansa / publiczny osąd / odejście Karela przy Q10. Wspólny wynik kampanii pozostaje jednakowy, indywidualne relacje i wpisy Kroniki różnią się.
- **PROJEKT KRONIKI WYCOFANY JAKO OSOBNY SYSTEM QUESTÓW (decyzja 2026-12-13):** wcześniejszy szkic sekcji „Zadanie”, „Wybory”, „Odkrycia” nie jest do wdrożenia w postaci osobnej listy misji; krótkie sceny i odkrycia mają wynikać z istniejących aktywności, a przeczytane historie mogą być dostępne w dzienniku. Dziennik Anomalii pozostaje odrębny, raporty i postęp bojowy nie są dublowane.
- **TECHNICZNIE W PRZYSZŁOŚCI:** zapisywać tylko małe identyfikatory pochodzenia, zadań, odkryć i decyzji. Treści tekstowe w plikach gry, bez dublowania w localStorage, ponownego naliczania nagród lub spoilerów. Zaakceptowane graficzne ramki i przyciski należy zachować; przed implementacją sprawdzić strukturę UI i chmurę.
- **STATUS:** zaproponowane detale nie są jeszcze osobno zatwierdzonymi dialogami/UI. Nie zmieniono gry, Build 281, assetów, zapisów ani Supabase; brak testów runtime.


### 2026-12-12 — projekt funkcjonalny Kroniki i scen dialogowych (WYŁĄCZNIE DOKUMENTACJA)
- **ZWERYFIKOWANO W KODZIE:** `test-build281/js/game.js`, `NAV_MENU_ITEMS`, brak istniejącej pozycji Kroniki. Proponowane miejsce nowej pozycji: po „Postać”, przed „Wiadomości”; nie przywracać osobnej zakładki „Raporty”.
- **KONCEPCJA, NIEZATWIERDZONA W DETALACH:** trzy sekcje Kroniki — Zadania (aktywny cel i postęp), Wybory (osobista historia bez spoilerów), Archiwum (odkryte dokumenty i powtórki scen). Dziennik Anomalii pozostaje odrębny, raporty we właściwych modułach.
- **DWA TRYBY PREZENTACJI:** krótkie okno dialogowe z portretem i kwestiami oraz panoramiczna scena komiksowa dla kluczowych momentów. Przyciski Dalej/Pomiń/Historia rozmowy; nie pomijać lub zatwierdzać wyborów automatycznie.
- **GRAFIKA:** zachować ramki, ikony i przyciski jako grafiki w standardzie ASHEN, nie imitacje w CSS. Model układu jest makietą funkcjonalną, nie gotowym assetem. Pełny opis w `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XVII.
- **STAN:** tylko dokumentacja; bez zmian Build 281, kodu gry, grafiki, Supabase, zapisów i bez testów runtime.


### 2026-12-13 — obowiązkowe zasady ilustracji fabularnych: stałe twarze, poprawna polszczyzna (ZATWIERDZONE)
- **ZATWIERDZONE PRZEZ UŻYTKOWNIKA:** zatwierdzona plansza „Prolog — Powrót” stanowi wzorzec twarzy i sylwetek powracających NPC (Nera z wygolonym tatuażowanym bokiem głowy i blizną, Boran z siwą brodą i przepaską, Karel z dłuższymi włosami i zarostem); przed każdą kolejną sceną porównać wygląd. Bohater z ilustracji nie musi być jedyną twarzą gracza, bo istnieje personalizacja postaci i trzy pochodzenia.
- **ZATWIERDZONA METODA NAPISÓW:** generować ilustracje oraz **puste dymki**, a dialogi dodawać osobno przy użyciu prawdziwej czcionki z kompletem polskich znaków i ręcznej kontroli interpunkcji oraz ortografii. Nie prosić generatora obrazu o gotowy tekst polski. „ź” ma pozostać „ź”, „ż” — „ż”, brak dodatkowych kropek nad literami. Unikać regenerowania całego kadru w celu poprawki interpunkcji.
- **PRODUKCJA:** wzorcowe portrety/karty postaci oraz pełne teksty scen można przygotować później; weryfikować jakość, nie obiecywać automatycznej stuprocentowej identyczności twarzy z generatora.
- **BIBLIA:** `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XVIII. **STAN:** tylko trwałe ustalenie procesu i dokumentacja; bez zmian Build 281, kodu gry, assetów repo, zapisów ani Supabase.


### 2026-12-13 — korekta komiksów: bohater musi pozostać tą samą osobą
- **ZGŁOSZONY BŁĄD:** na kolejnej planszy mężczyzna otrzymał pełniejszą brodę i zmienione rysy, przez co trudno odróżnić bohatera pierwszej planszy od Karela.
- **ZASADA KONTYNUACJI:** demonstracyjny bohater ma twarz z **pierwszego zaakceptowanego prologu** (krótki zarost, bez pełnej brody, potargane ciemne włosy, młodsze rysy i blizny). Karel to osobna postać ze zdjęcia w pierwszym komiksie (dłuższe włosy, pełniejsza broda, dojrzalsze rysy). Przed każdym generowaniem podpisać i dopasować wszystkie widoczne postacie do odpowiednich referencji; kontrolować ciągłość. Nera i Boran zachowują ustalone wzorce.
- **DALSZA UWAGA:** bohater z planszy demonstracyjnej nie może automatycznie stać się jedyną twarzą wszystkich graczy, ponieważ wygląd postaci ma być personalizowany.
- **ŹRÓDŁO:** szczegóły w `docs/ASHEN_BIBLIA_SWIATA.md` XVIII.4.
- **STAN:** tylko dokumentacja i reguły przyszłej produkcji komiksów. Bez zmian Build 281, grafik repozytorium i danych.


### 2026-12-13 — DWA STAŁE WYGLĄDY PROTAGONISTY (ZATWIERDZONE, NADPISUJE WCZEŚNIEJSZĄ PERSONALIZACJĘ)
- **OSTATECZNY KIERUNEK UŻYTKOWNIKA:** tylko dwa warianty graficzne głównego bohatera, **kobieta i mężczyzna**. Twarz, włosy i podstawowy wygląd każdej wersji są stałe w komiksach i portretach. **Nie wdrażać kreatora wyglądu ani wielu opcji kosmetycznych.**
- Wybory nowej postaci mają dotyczyć **wariantu kobieta/mężczyzna**, jednego z **trzech pochodzeń** i jednego z istniejących **trzech archetypów/specjalizacji**; pochodzenie i specjalizacja NIE zmieniają wyglądu, nie potrzeba oddzielnych kompletów ilustracji.
- **WZORCE:** mężczyzna z pierwszej zatwierdzonej strony „Prolog — Powrót” (młodszy, krótkie owłosienie twarzy, nie pełna broda); wygląd kobiety do jednorazowego zaprojektowania i zatwierdzenia, odrębny od Nery. Karel, Nera, Boran zachowują własne niezmienne referencje.
- **ZACHOWANA ZASADA:** generowanie pustych dymków i nanoszenie napisów prawdziwą czcionką z polskimi znakami, w osobnej warstwie; kontrola ortografii i interpunkcji.
- **UWAGA O ZASTĄPIENIU:** wszystkie wcześniejsze propozycje personalizacji rysów/twarzy/fryzur, indywidualnie generowanych portretów i wymogu ukrywania twarzy w komiksie są **nieaktualne**. Priorytetem rozgrywka, nie kreator RPG.
- **BIBLIA:** `docs/ASHEN_BIBLIA_SWIATA.md` XVIII.5. **Status:** dokumentacja, bez zmian Build 281, kodu, grafik, save'ów i Supabase; brak testów runtime.


### 2026-12-13 — dwa wzorce bohatera ZATWIERDZONE
- Użytkownik zaakceptował planszę porównawczą „ASHEN — BOHATEROWIE ŚWIATA”: finalny w obecnym etapie wygląd bohatera-mężczyzny i bohaterki-kobiety. Wcześniejsza propozycja dalszego różnicowania bohaterki względem Nery **odłożona** po wyraźnym „zostawmy tak”. Powtarzać zatwierdzone twarze oraz pozostałych NPC w następnych planszach.
- Wybór wyglądu ogranicza się do kobieta/mężczyzna; pochodzenie i specjalizacja niezależne, bez kreatora kosmetycznego. Polskie napisy wykonywać osobno od grafiki.
- **STAN:** akceptacja koncepcji graficznej i dokumentacja; bez wdrożenia grafik do repo, zmian kodu ani testów.


### 2026-12-13 — audyt tworzenia postaci: rozdzielenie pochodzenia i specjalizacji (BEZ ZMIANY GRY)
- **POTWIERDZONE BEZPOŚREDNIO W game.js Build 281:** formularz ma już gender (male/female) i origin (scout/fighter/tech), lecz to drugie pole reprezentuje **archetyp bojowy**, bonusy oraz wariant graficzny, NIE nowe pochodzenie fabularne. Aktualna grafika characterAssetBase zależy od obu pól (6 wariantów). Ekran zawiera ponadto rękę dominującą, która realnie wpływa na mechanikę (100%/80%).
- **WNIOSKI DLA PRZYSZŁEGO WDROŻENIA:** zachować state.origin i istniejące premie scout (+2 dex, +1 per), fighter (+2 str, +1 end), tech (+2 int, +1 per); dodać **osobne** storyOrigin dla Wychowanka Szlaków / Dziecka Bastionu / Ucznia Złomiarza. Nie mylić istniejącego Zwiadowcy/Wojownika/Technika z fabularnym pochodzeniem i uzgodnić nazwy wyświetlane Tropiciel/Strażnik/Technik. W przyszłości podłączyć tylko 2 stałe sylwetki według płci, gdy zatwierdzone assety będą faktycznie dostępne w repo.
- **RYZYKO:** wrzucenie roads/bastion/scrapper do state.origin spowoduje normalizeOrigin => scout i rozjazd danych; samowolne usunięcie wyboru dominującej ręki zmieni mechanikę walki. Wcześniejsze profile i premie wymagają ochrony przed resetem/dwukrotnym naliczeniem.
- **SZCZEGÓŁOWA SPECYFIKACJA:** docs/ASHEN_BIBLIA_SWIATA.md rozdział XIX z kolejnością wdrożenia i matrycą testów 2×3×3.
- **STATUS:** wyłącznie dokumentacja i analiza aktualnego kodu; bez zmian Build 281, assetów, zapisów i Supabase; brak testów runtime.


### 2026-12-13 — ELASTYCZNY BALANS, POCHODZENIE I SPECJALIZACJA (WDROŻONE W KODZIE, TESTY RUNTIME NIEPRZEPROWADZONE)
- **NOWA WIĄŻĄCA ZASADA UŻYTKOWNIKA:** ASHEN NIE ma jeszcze ustalonego balansu. Podczas rozwijania gry nie utrzymywać na siłę starych statystyk, premii i połączeń systemowych. Zmieniać je, usuwać i zastępować, kiedy prowadzi to do lepszej rozgrywki. Wartości mogą być zmieniane w kolejnych buildach; końcowy balans dopiero po ukończeniu mechanik. Wcześniejsze „nie ruszać premii bez osobnej decyzji” w tej dziedzinie **zastąpiono** tą zasadą. Zapobiegać regresjom kodu, ale nie pozwalać, by historyczne implementacje dyktowały projekt.
- **KOD commit dfef6e9:** `test-build281/js/game.js` — `state.origin` pozostaje istniejącą specjalizacją techniczną (`scout/fighter/tech`). NOWE `state.storyOrigin` służy wyłącznie fabularnemu pochodzeniu (`roads/bastion/scrapper`). Nowy ekran tworzenia postaci pokazuje oba wybory niezależnie, wybór fabularnego pochodzenia jest wymagany, stare profile bez wyboru pozostają nietknięte (`null`).
- **ROBOCZE PREMIE STARTOWE, DO SWOBODNEGO BALANSOWANIA:** Tropiciel +2 Percepcji +1 Zręczności; Strażnik +2 Wytrzymałości +1 Siły; Technik +2 Inteligencji +1 Zręczności. Wyświetlane nazwy specjalizacji zmieniono z Zwiadowcy/Wojownika na Tropiciela/Strażnika. Istniejące profile zachowują wcześniej przyznane wartości; nowych premii nie nalicza się automatycznie ponownie.
- **WERYFIKACJA:** ponowne pobranie z repo i test parsowania przez silnik JS — PASS. **NIE wykonano** testów przeglądarkowych, incognito, zapisów online ani wizualnego QA; nie można jeszcze twierdzić, że wszystko działa. Nie zmieniano Supabase.
- **DO WDROŻENIA:** 2 zatwierdzone portrety (aktualne 6 wariantów grafik zależnych od specjalizacji pozostaje), pokazanie storyOrigin w Kartotece, pełny prolog i Kronika. Szczegóły w `docs/ASHEN_BIBLIA_SWIATA.md` rozdział XX.


### 2026-12-13 — przyszły balans specjalizacji: premie procentowe od treningu (ZATWIERDZONY KIERUNEK)
- **Decyzja użytkownika:** stałe bonusy startowe +1/+2 do statystyk nie powinny docelowo być główną korzyścią ze specjalizacji, gdyż tracą znaczenie na poziomach 10–20. W późniejszym balansie rozważyć **procentowe premie od bazowych atrybutów rozwijanych w treningu**, dzięki którym specjalizacje skalują się z rozwojem postaci.
- **Kierunek, nie konkretne liczby:** baza powinna być oddzielona od przedmiotów, prefiksów, sufiksów, artefaktów i setów; wzory, wielkości %, zaokrąglanie i konkretny przydział atrybutów ustalić podczas balansu.
- Obecne startowe +2/+1 z commitu dfef6e9 są rozwiązaniem **tymczasowym**, do przebudowy bez sztucznego utrzymywania; nie nakładać automatycznie procentów na stare premie.
- **SZCZEGÓŁY:** Biblia świata rozdział XXI. **STAN:** wyłącznie dokumentacja; bez zmian Build 281, kodu, save'ów i Supabase.


### 2026-12-13 — pierwsze wejście fabularne i kartoteka pochodzenia (KOD WDROŻONY, TESTY PRZEGLĄDARKOWE OTWARTE)
- **KOD commit f5f0c3e:** Postać pokazuje dodatkowe pole „Pochodzenie”, niezależne od archetypu. Dla nowej postaci po utworzeniu wyświetla się krótki wstęp „Ostatni spokojny wieczór” w trzech wersjach zależnych od Wychowanka Szlaków / Dziecka Bastionu / Ucznia Złomiarza.
- **ZAPIS:** flaga `storyIntroSeen`, nowa postać `false`, zamknięcie prologu po „Przejdź do rozgrywki” ustawia `true`; stare profile bez pola ustawiają `true` i nie uruchamiają prologu automatycznie. Stare profile bez pochodzenia: „Nie wybrano”.
- **ZAKRES:** prototyp tekstowy w istniejącej Postaci, bez nowych ilustracji i Kroniki; nie zmienia balansu, istniejących nagród ani walk. W przyszłości zastąpić docelowym prologiem komiksowym i katalogiem scen.
- **WERYFIKACJA:** odczyt kodu z repo oraz sprawdzenie składni JavaScript = PASS. Nie testowano jeszcze w przeglądarce ani chmurze. Po uruchomieniu sprawdzić nową postać, trzy pochodzenia, odświeżanie, stary profil i brak czarnego ekranu.
- **BIBLIA:** rozdział XXII; brak zmian w Supabase i assetach.


### 2026-12-13 — naprawa ogromnych pustych kart tworzenia postaci
- **ZGŁOSZENIE:** zrzuty kreatora: pochodzenia mają olbrzymie puste pola, a specjalizacja nadal pokazuje trzy nieaktualne sylwetki. Przyczyną pustych pól jest globalne `.origin-card {min-height:560px}`.
- **KOD:** game.js `302e624` — oddzielne klasy sekcji pochodzenie/specjalizacja; usunięto grafiki 3 archetypów z sekcji specjalizacji, ponieważ wygląd mamy mieć wyłącznie kobieta/mężczyzna. CSS `a068bb0` — tekstowe karty zwarte, bez pustych 560px. HTML `0f1dc27` — zmienione wersje cache `game.js` i `style.css`.
- **ZAKRES:** tylko wygląd kreatora, bez zmian premii, zapisów, fabuły, walk, Supabase; dwie zaakceptowane sylwetki nadal wymagają osobnych plików graficznych i podłączenia.
- **WERYFIKACJA:** pobrany kod i składnia JS PASS, klasy CSS obecne i liczba nawiasów CSS się zgadza. **Brak testu w przeglądarce / wizualnego QA / incognito.** Sprawdzić nową postać, zaznaczanie pochodzenia i specjalizacji, mobile, brak czarnego ekranu.


### 2026-12-13 — opisy kreatora bez tymczasowych liczb, portrety przygotowane (CZĘŚCIOWE WDROŻENIE)
- **Kod:** game.js commit `08a9b84` — usunięto z interfejsu tworzenia postaci opisy roboczych premii startowych +1/+2 oraz uwagę „Balans tych premii dopracujemy później”. Wewnętrzne premie niezmienione; przyszłe % od bazy treningu pozostają do ustalenia.
- **Odświeżanie:** index.html commit `27d89fb` — nowy token wersji game.js.
- **Przygotowano wizualnie dwa pliki portretowe** przez kadrowanie zaakceptowanej planszy „ASHEN — BOHATEROWIE ŚWIATA” (mężczyzna, kobieta); wyeksportowano dwa obrazy WebP i ZIP. **Nie dodano tych binarnych assetów do GitHub Pages**, toteż wybór płci nadal nie pokazuje ich w grze.
- **Do zrobienia:** opublikować pliki portretów do repozytorium, zintegrować widok płci, przetestować przełączanie i wyrównanie kadrów, łącznie z mobile. Nie przedstawiać tego etapu jako w całości zakończonego.
- **Stan testów:** brak testów runtime; bez ingerencji w Supabase i istniejące profile.


### 2026-12-13 — karty płci przygotowane na zatwierdzone portrety (CZĘŚCIOWE, BRAK BINARNYCH ASSETÓW NA GITHUB)
- **KOD commit fa42ed6:** karty mężczyzny i kobiety wskazują odpowiednio na `assets/characters/ashen-hero-m.webp` oraz `ashen-hero-f.webp`; gdy obrazu jeszcze nie ma, `onerror` ukrywa pusty obraz zamiast pokazywać broken-image. **CSS commit 07ff069:** układ kart z portretami i mobile. **HTML commit ab742df:** odświeżenie cache obu plików.
- **ASSETY:** kompletna paczka `ASHEN_portrety_do_repo.zip` zawiera zatwierdzone wycinki pełnej jakości umieszczone we właściwych ścieżkach. **Pliki nie zostały przesłane do repozytorium i nie są obecnie widoczne na GitHub Pages.** Publikacja binarnych WebP oraz test w przeglądarce pozostają otwarte.
- **KONTROLA:** parsowanie pobranego game.js PASS; CSS ma zgodne nawiasy i jest odniesiony do elementów gry, HTML cache jest świeży. Nie przeprowadzono testu runtime, Supabase bez zmian.


### 2026-12-13 — SUKCES PUBLIKACJI PORTRETÓW + KRONIKA V1 (KOD WDROŻONY, TESTY RUNTIME OTWARTE)
- **POTWIERDZENIE REPO:** użytkownik uruchomił aktualizator PowerShell, zgłosił sukces. Przez GitHub API odczytano bazę64 obu binarnych obrazów `ashen-hero-m.webp` i `ashen-hero-f.webp`; istnieją w docelowych ścieżkach i nie są LFS pointerami. Odpada wcześniejszy blocker publikacji assetów.
- **KOD `fad1ed1`:** menu „Kronika” zaraz po „Postaci”; nowy identyfikator widoku i ekran archiwum. Sekcje Zadania/Wybory/Archiwum; przeczytany prolog „Ostatni spokojny wieczór” jest dostępny do powtórnego czytania tylko dla postaci z `storyOrigin` i `storyIntroSeen`. Brak losowania/nagród/modyfikacji zapisu przy przeglądaniu. Zadania i Wybory na razie nie mają pełnej mechaniki.
- **CSS `fa39c74`**, **odświeżanie plików `927605a`**. Ikona Kroniki tymczasowo używa istniejącego assetu wiadomości, NIE jest to finalna ikona. Kolejny etap: zadania fabularne, stan wyborów i docelowa spójna assetowa ramka Kroniki.
- **TESTY:** `new Function(game.js)` PASS po ponownym pobraniu. Nie zweryfikowano działania w przeglądarce, cache GitHub Pages, wyglądu na mobile ani Supabase. Obecny Build 281 bez resetu zapisów i zmian balansu.


### 2026-12-13 — aktualizator V2: czysty portret kobiety, bez białej kreski
- **Powód:** pionowa biała linia z poprzedniego wycięcia portretu kobiety widoczna przy wyborze płci. Użytkownik zaakceptował nową ilustrację i polecił publikację.
- **KOD:** commit `c865fee` — `game.js` dodaje znacznik cache do żeńskiego `ashen-hero-f.webp`; `index.html` commit `73c306c` wymusza odświeżenie game.js.
- **PRZYGOTOWANO DO INSTALACJI:** `ASHEN_Podmiana_Portretu_Kobiety_V2.zip` z nowym portretem 1108×1420 WebP i gotowym aktualizatorem PowerShell/CMD. Skrypt podmienia i commituje WYŁĄCZNIE `test-build281/assets/characters/ashen-hero-f.webp`, nie rusza męskiego portretu i nie dotyka zapisów ani balansu.
- **STAN:** grafika jeszcze nieopublikowana w repo. Weryfikacja poprawności ZIP i hashów przygotowanych danych wykonana; rzeczywiste uruchomienie skryptu na Windows i wyświetlanie w przeglądarce do sprawdzenia po zwrotnym komunikacie aktualizatora.


### 2026-12-13 — PODMIANA PORTRETU KOBIETY ZAKOŃCZONA, 3 ZADANIA W KRONICE (TESTY RUNTIME OTWARTE)
- **POTWIERDZONE:** użytkownik uruchomił aktualizator PowerShell V2 i otrzymał „SUKCES”; GitHub API potwierdził obecność nowego `test-build281/assets/characters/ashen-hero-f.webp` (blob SHA `ffa9ecd5`, base64, nie LFS). Poprzedni status oczekiwania na publikację jest nieaktualny. Grafiki nie sprawdzano jeszcze w przeglądarce.
- **KOD `2fca4f0`:** w Kronice pokazuje się pierwsza trójka fabularnych celów Aktu I: (1) `Człowiek, który nie wrócił` = przeczytanie prologu, (2) `Ślady na asfalcie` = zwycięstwo w Starciu I, (3) `Pęknięty zawór` = zwycięstwo w Starciu II. Statusy odczytywane ze stanu gry, bez zmian nagród, zasad walki i zapisu, bez nowych przedmiotów. Otwieranie Kroniki nie wypłaca nagród. Przycisk do Starć, jeżeli są aktywne nieukończone cele.
- **UWAGA:** to prototyp zakładki zadań, nie pełen system fabularny: brak oddzielnych wydarzeń, wyborów, dialogów i narracji przy zdobyciu etapu. Nie deklarować ukończenia Aktu I ani systemu Kroniki.
- **CSS `d41b34d`**, **cache `7022d03`**; `game.js` odczytany po zmianach, `new Function` PASS. Bez testów w przeglądarce, incognito i chmurze. Bez zmian Supabase.


### 2026-12-13 — KOMIKS W KODZIE GRY + GOTOWY AKTUALIZATOR POWERSHELL (TESTY RUNTIME OTWARTE)
- **KOD `3bf7b40`:** podłączono pojedynczą komiksową planszę „Ostatni spokojny wieczór” do prologu po utworzeniu postaci oraz do ponownego odczytu w Kronice. Tekstowy prolog został zastąpiony obrazem z osobną przezroczystą warstwą polskich napisów (nie tekstem generowanym przez model obrazu). Dla nowej postaci wybrane pochodzenie dodaje krótki wstęp; podstawowy komiks pasuje do obu płci.
- **ASSETY:** w paczce `ASHEN_Komiks_Prolog_Aktualizator_V1.zip`: `test-build281/assets/story/prolog-karel-wyjazd.webp` (1672×941, zaakceptowana grafika z pustymi dymkami), `prolog-karel-teksty.png` (oddzielna warstwa napisów), `prolog-karel-teksty.json` (tekst UTF-8 i pozycje). Paczka zawiera CMD + PowerShell, kontrolę hash SHA256, kopię repo, kopiowanie i `git add/commit/push` wyłącznie trzech plików. **Do uruchomienia przez użytkownika; nie opublikowano jeszcze assetów na GitHub.**
- **CSS `5738d7f`**, **index.html `353e107`**. Brak plików obsługiwany awaryjną informacją tekstową; teksty dostępne także w szczegółach pod sceną.
- **WERYFIKACJA:** ponowny odczyt GitHub i składnia `game.js` PASS; obecność dwóch użyć obrazu (prolog i archiwum) oraz zgodność klamer CSS; ZIP test integralności PASS, podgląd wygenerowanej warstwy skontrolowany. **Brak testów komiksu w realnej przeglądarce i brak publikacji assetów**. Starsze profile po ukończeniu prologu nie zobaczą go ponownie automatycznie.
- **DO DALSZYCH PRAC:** kolejne plansze bez typograficznych błędów, zachowanie zatwierdzonych twarzy postaci, druga wersja protagonistki w scenach z protagonistą, komplet scen fabularnych i przejrzysta integracja z zadaniami Aktu I.


### 2026-12-13 — KOMIKS PROLOGU OPUBLIKOWANY (AKTUALIZATOR V2)
- **SUKCES WINDOWS:** użytkownik uruchomił poprawiony PowerShell V2 i otrzymał informację o publikacji wszystkich trzech plików.
- **NIEZALEŻNE POTWIERDZENIE REPO:** `prolog-karel-wyjazd.webp` SHA `dcf0968`, `prolog-karel-teksty.png` SHA `0e8b4b5`, `prolog-karel-teksty.json` SHA `0c9ba66` w `test-build281/assets/story/`. Pliki graficzne odczytano jako base64, tekst jako UTF-8.
- **STAN:** kod podłączenia sceny po utworzeniu postaci i powtórnego odczytu w Kronice jest już w repo. W przeglądarce nie wykonano jeszcze wizualnego QA, nie potwierdzono rozmieszczenia napisu względem pustych dymków ani przejścia po zakończeniu.
- **TEST:** nowy lokalny profil (stare profile mają `storyIntroSeen`), wybór pochodzenia i rozpoczęcie gry, sprawdzenie tekstów i rozdzielczości, następnie Kronika → Archiwum. Bez kolejnego aktualizatora dla tej publikacji.


### 2026-12-13 — QA komiksu: odrzucona grafika i nieprawidłowy początek, DWIE PLANSZE V3
- **ZIDENTYFIKOWANY BŁĄD:** pomyłkowo wdrożono starszą scenę z nieproporcjonalnymi ramionami Karela jako otwarcie prologu; scena nie przedstawia świata ani motywacji bohatera. Zgłoszenie użytkownika zaakceptowano jako korektę fabularną.
- **KOD commit `222faba`:** nowy chronologiczny prolog: (1) „Powrót do Ostoi” — woda, Nera, Boran, zaginięcie Karela, (2) „Dzień wcześniej — ostatni wyjazd” — retrospekcja z poprawioną grafką dostarczoną przez użytkownika, potem gra. **Doprecyzowanie kanonu (2026-12-13):** Karel wyjeżdża z niewielką ekipą, niewidoczną w kadrze pożegnania. Dodatkowe pole `storyIntroStep` w świeżym zapisie (0/1); przycisk przejścia między planszami; archiwum Kroniki pokazuje obie sceny po ukończeniu. Flaga `storyIntroSeen` nadal oznacza ukończenie. Balans i stare profile bez zmian.
- **CACHE commit `1212ebd`:** odświeżony plik game.js.
- **ASSETY:** w przygotowanej paczce `ASHEN_Prolog_Dwie_Plansze_Aktualizator_V3.zip` 6 plików (dwa WebP + dwa przezroczyste PNG z polskimi napisami + dwa JSON UTF-8). Plansza II korzysta dokładnie z obrazu użytkownika `Postapokaliptyczna rozmowa przy mapie.webp`; napisy dopasowano do innych współrzędnych dymków. PowerShell publikuje tylko te 6 ścieżek z weryfikacją SHA256. Uniknięto przecinka po ostatnim wpisie, który wcześniej powodował ParserError. Podglądy obu plansz wyeksportowane lokalnie.
- **STAN:** kod zapisany, obrazów V3 **jeszcze nie wgrano na GitHub**. Test statyczny składni JS PASS; brak uruchomienia PowerShell w Windows i testu przeglądarkowego. ZAKAZ deklarowania ukończenia wdrożenia do czasu sukcesu użytkownika i QA.


### 2026-12-13 — PROLOG V5: PEŁNOEKRANOWE OKNO FABULARNE (TESTY PRZEGLĄDARKOWE OTWARTE)
- **Decyzja:** użytkownik zatwierdził przebudowę prologu na obowiązkowe okno modalne z filmowym pojawianiem się plansz, zamiast treści osadzonej w zakładce Postać. Styl korzysta z istniejącego graficznego materiału `panel-metal.webp`; zachowujemy ilustracje i warstwy napisów V4.
- **Kod:** render prologu dodany poza widokiem Postać; natywny `dialog.showModal()` blokuje interakcje tła, a `setPage` i obsługa menu dodatkowo blokują inne zakładki do ukończenia prologu. Escape nie zamyka okna. Przejście plansza 1 → 2 oraz dopiero po planszy 2 zakończenie flagą `storyIntroSeen`. Ponowny odczyt przez przycisk Kroniki otwiera okno bez zmiany zapisu postaci. Ograniczony ruch przy `prefers-reduced-motion`.
- **Odrzucone:** prolog jako sekcja Postaci, możliwość omijania przez menu, dublowanie obu pełnych plansz w archiwum.
- **Do zrobienia:** osobna korekta typografii i dialogów w przezroczystych PNG/JSON, test rozdzielczości i dostępności, sprawdzenie nowych profili i Kroniki. Kod nie został przetestowany na Windows ani w realnej przeglądarce.


### 2026-12-13 — PROLOG V5: TYPOGRAFIA I DIALOGI (PACZKA DO PUBLIKACJI)
- Przygotowano osobne przezroczyste warstwy PNG z wyśrodkowanym tekstem na podstawie zapisanych prostokątów dymków JSON. Fonty Noto Sans Semibold/Bold obsługują polskie znaki; wielkość dopasowywana indywidualnie do każdego pola. Sprawdzono lokalne podglądy obu plansz bez zmiany ilustracji.
- Drobne korekty dialogów: Boran znajduje ślad wozu, bohater pyta, dokąd prowadzi, a powtarzające się „Nie wrócił” zastąpiono „Nikt go nie widział”. Warstwa tekstowa gry i transkrypcje są ujednolicone.
- Pliki PNG/JSON: `ASHEN_Prolog_Napisy_V5.zip`, samodzielny aktualizator PowerShell publikujący 4 pliki. **Jeszcze nieopublikowane przez użytkownika**; kod używa cache key `comic-typografia-v5`, na starych grafikach zobaczymy teksty V4 do czasu aktualizacji.
- Weryfikacja: kontrola archiwum ZIP PASS, ręczny podgląd wygenerowanych kompozytów PASS, kontrola składni JS PASS; nadal bez testów end-to-end na Windows i w przeglądarce.


### 2026-12-13 — PROLOG V6: QA I NAPRAWA RAMKI, PRZEJŚCIA, TYPOGRAFII
- **Zgłoszenie użytkownika po V5:** rozciągnięta i rozmazana metalowa ramka (błąd `border-image` z `fill`), niedostatecznie wyśrodkowane napisy oraz przejście do planszy 2 postrzegane jako niemal automatyczne i zbyt szybkie.
- **Poprawka w repo:** ramka ze stałą linią metalu i powtarzalną teksturą `panel-metal.webp` w jej rzeczywistych proporcjach zamiast rozciągania na powierzchnię; przyciski wykorzystują tę samą powtarzalną teksturę. Rozmiar planszy ograniczono do dostępnej wysokości okna. Przejście planszy 1 → 2 wykonuje się wyłącznie po kliknięciu, z blokadą podwójnego uruchomienia i animacją wygaszania ok. 550 ms; nie ma timera samodzielnie przewijającego sceny.
- **Nowe napisy:** `ASHEN_Prolog_Poprawki_V6.zip` zawiera 2 PNG + 2 edytowalne JSON oraz aktualizator. Podpis „Ślad urywa się przy posterunku” podzielono na dwie linie; skorygowano przesunięcia optyczne i marginesy w dymkach. Bez zmian ilustracji, danych gracza, mechanik lub Supabase. Warstwy V6 są **przygotowane lokalnie i jeszcze NIE potwierdzono publikacji**.
- **Testy:** `new Function(game.js)` PASS, kontrola ZIP PASS, kompozyty dwóch plansz obejrzane lokalnie. Odtworzenie błędu automatycznego przejścia i ostateczny test w przeglądarce nadal otwarte; nie deklarować, że błąd jest definitywnie naprawiony bez QA.


### 2026-12-13 — ROZSTRZYGNIĘCIE KANONU: KAREL WYRUSZA Z NIEWIELKĄ EKIPĄ
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** Karel nie jedzie sam, lecz z niewielką ekipą. Na planszy pożegnania pozostali mogą czekać poza kadrem; nie trzeba regenerować ilustracji. Wariant samotnego wyjazdu **odrzucony jako nieaktualny**.
- Skład wyprawy jest zatwierdzony; **oficjalny cel zaopatrzeniowy i ukryty drugi cel Karela zostały zatwierdzone osobną decyzją nr 2**. Pierwotny sekret (tajne spotkanie) i rdzeń „Długu za wodę” są zatwierdzone; nadal robocze pozostają miejsce spotkania, rola posterunku i losy członków ekipy.
- Aktualizacja wyłącznie dokumentacyjna; **bez zmian kodu gry, assetów, zapisów ani Supabase**. Historyczne commity pozostają dostępnym archiwum, a obowiązujący kanon podaje jednoznacznie rozdział XII.2 i najnowsza decyzja.


### 2026-12-13 — DECYZJA NR 2: OFICJALNIE ZAOPATRZENIE, NIEJAWNIE DRUGI CEL
- **UŻYTKOWNIK ZATWIERDZIŁ WARIANT A:** Karel i niewielka ekipa wyruszają zdobyć części do przepompowni oraz informacje o zapasowym ujęciu. To publiczny, wiarygodny cel wyprawy.
- **ZATWIERDZONE DECYZJĄ NR 3:** ukryty drugi cel Karela jest związany z jego dawną współpracą przy infrastrukturze wodnej, świadomym udziałem w pierwszym etapie sabotażu Ostoi i późniejszą próbą naprawienia winy. **ZATWIERDZONE DECYZJĄ NR 5:** tajne spotkanie z dawnymi wspólnikami, na którym Karel poznaje rzeczywisty plan przejęcia Ostoi. **Nadal do decyzji:** dokładny przebieg i miejsce spotkania, świadkowie oraz powiązania z posterunkiem / Transportem 18. Nie zdradzać sekretu w prologu.
- **WYCOFANA ALTERNATYWA:** od początku oficjalnie misja zwiadowcza do starego posterunku; posterunek pozostaje możliwym tropem później.
- **STAN:** wyłącznie dokumentacja; bez zmian Build 281, dialogów w grze, grafik, zapisów lub Supabase. Obowiązujące ustalenie zapisano też w Biblii świata, rozdział XII.2.

### 2026-12-13 — DECYZJA NR 3: „DŁUG ZA WODĘ” OBOWIĄZUJĄCYM KANONEM
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** Karel kiedyś przekazał mapy/kody infrastruktury wodnej za lekarstwa dla bliskiej osoby, a dawni wspólnicy wykorzystali je do kontrolowania osad. Karel świadomie pomaga w **początkowym sabotażu** systemu wody Ostoi, wierząc, że awaria będzie kontrolowana; po odkryciu planu trwałego przejęcia osady próbuje powstrzymać sprawców i naprawić winę.
- **ODRZUCONY WARIANT:** Karel niewinny bieżącego sabotażu. Nie przywracać go jako alternatywnej obowiązującej fabuły.
- **BEZ ZMIANY:** oficjalna zaopatrzeniowa wyprawa z niewielką ekipą, prawda odsłaniana stopniowo, wspólna historia Aktu I.
- **ZATWIERDZONA CHRONOLOGIA (decyzja nr 4):** Karel poznaje prawdę i zmienia stronę dopiero podczas wyprawy. **ZATWIERDZONE DECYZJĄ NR 5:** pierwotny ukryty cel to tajne spotkanie z dawnymi wspólnikami; na nim wychodzi na jaw plan przejęcia Ostoi. **ZATWIERDZONE (decyzja nr 6):** dokładnie jeden członek ekipy przypadkowo odkrywa część tajemnicy, bez poznania całej prawdy. **ZATWIERDZONE (decyzja nr 7):** świadek zostaje uprowadzony i jest przetrzymywany przez dawnych wspólników Karela. **ZATWIERDZONE (decyzja nr 8):** pozostali członkowie wyprawy wracają do Ostoi. **NADAL ROBOCZE:** tożsamość i miejsce niewoli świadka, przebieg spotkania, organizatorzy, wiedza powracających, konkretne sceny i końcowy wybór gracza. Zatwierdzenie rdzenia nie oznacza zatwierdzenia wszystkich wersji dialogów i epilogów.
- **STAN:** tylko dokumentacja, bez zmian gry i Supabase.

### 2026-12-13 — DECYZJA NR 4: ZWROT KARELA NASTĘPUJE PODCZAS WYPRAWY
- **WARIANT B ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** przed wyjazdem Karel nadal wierzy dawnym wspólnikom, że awaria wodna Ostoi będzie kontrolowana. Wyrusza z niewielką ekipą oficjalnie po części i informacje o zapasowym ujęciu wody; ma już własny ukryty cel, lecz nie jest nim jeszcze powstrzymanie znanego mu planu przejęcia osady.
- **DOPIERO NA SZLAKU** poznaje zamiar trwałego podporządkowania Ostoi. Wtedy postanawia zdradzić dawnych wspólników, przeszkodzić im i naprawić szkody po własnym sabotażu.
- **ODRZUCONE:** Karel wiedział o prawdziwym planie jeszcze przed opuszczeniem Ostoi. Nie przywracać tej chronologii w komiksie ani w zadaniach.
- **ROZSTRZYGNIĘTE DECYZJĄ NR 5:** prawdę Karel poznaje podczas tajnego spotkania z dawnymi wspólnikami. **ZATWIERDZONE (decyzja nr 6):** jeden członek ekipy przypadkowo poznaje część sekretu Karela, nie pełną prawdę. **ZATWIERDZONE (decyzja nr 7):** porwanie i przetrzymywanie świadka przez dawnych wspólników. **ZATWIERDZONE (decyzja nr 8):** pozostali towarzysze wracają do Ostoi. **DO DECYZJI:** tożsamość świadka, miejsce niewoli, jego dalszy los, relacja powracających oraz działania Karela po zmianie strony.
- **STAN:** aktualizacja wyłącznie dokumentacyjna; kod gry, grafiki, zapisy i Supabase bez zmian.

### 2026-12-13 — DECYZJA NR 5: TAJNE SPOTKANIE Z DAWNYMI WSPÓLNIKAMI
- **UŻYTKOWNIK ZATWIERDZIŁ WARIANT A:** Oficjalnie zaopatrzeniowa wyprawa Karela z niewielką ekipą ma ukryty drugi cel: Karel planuje **tajne spotkanie z dawnymi wspólnikami**. Chce przekazać informacje potrzebne do dokończenia pozornie kontrolowanej awarii i liczy na nowe dostawy wody oraz części dla Ostoi.
- **ZWROT:** na tym spotkaniu odkrywa prawdziwy plan trwałego podporządkowania osady i dopiero wtedy decyduje się zdradzić wspólników, by naprawić winę.
- **WYCOFANA ALTERNATYWA:** samodzielna manipulacja infrastrukturą na szlaku jako pierwotny tajny cel. Nie przywracać jej w scenariuszu jako równorzędnej wersji.
- **ZATWIERDZONE (decyzja nr 6):** jeden niepełny świadek w ekipie. **ZATWIERDZONE (decyzja nr 7):** świadek jest porwany i przetrzymywany przez dawnych wspólników. **ZATWIERDZONE (decyzja nr 8):** pozostali towarzysze wracają do Ostoi. **OTWARTE:** miejsce spotkania i niewoli, tożsamość świadka, wiedza powracających, szczegóły zdobywania dowodów i późniejszego starcia. Wczesny komiks ma nie zdradzać tajemnicy.
- **STAN:** zmiana tylko dokumentacji, bez publikacji nowych dialogów, grafik lub zmian zapisów gry.

### 2026-12-13 — DECYZJA NR 6: JEDEN CZŁONEK EKIPY JEST NIEPEŁNYM ŚWIADKIEM
- **UŻYTKOWNIK ZATWIERDZIŁ WARIANT A:** dokładnie jeden uczestnik wyprawy Karela przypadkiem widzi tajne spotkanie lub słyszy jego fragment. Wie, że Karel ukrywa część działań, ale **nie poznaje pełnej prawdy** o sabotażu. Jego częściowa wiedza może później stać się tropem w śledztwie Aktu I.
- **NIEAKTUALNE KONKURENCYJNE WERSJE:** nikt z ekipy nie odkrywa niczego; cała ekipa zostaje wtajemniczona. Nie przywracać tych wersji w nowych scenach.
- **ZATWIERDZONE (decyzja nr 7):** świadek zostaje porwany i przetrzymywany przez dawnych wspólników Karela. **ZATWIERDZONE (decyzja nr 8):** reszta ekipy wraca do Ostoi. **OTWARTE:** imię i rola świadka, treść usłyszanego fragmentu, lokalizacja niewoli, dalszy los/ewentualne uwolnienie, wiedza powracających i moment dotarcia informacji do gracza.
- **STAN:** tylko dokumentacja. Żadnych zmian builda, grafik, save'ów ani Supabase.

### 2026-12-13 — DECYZJA NR 7: ŚWIADEK PORWANY PRZEZ DAWNYCH WSPÓLNIKÓW
- **ZATWIERDZONE PRZEZ UŻYTKOWNIKA — WARIANT A:** jeden członek wyprawy, który przypadkiem odkrył część tajemnicy Karela, zostaje uprowadzony przez jego dawnych wspólników i jest przez nich przetrzymywany. Wiedza świadka pozostaje niepełna.
- **WYCOFANE KONKURENCYJNE WERSJE:** ucieczka i samodzielne ukrywanie się świadka na Pustkowiach; śmierć świadka z pozostawionym dowodem zamiast niewoli.
- **ZATWIERDZONE (decyzja nr 8):** reszta ekipy wraca do Ostoi. **DO DECYZJI:** imię/rola świadka, miejsce przetrzymywania, czy gracz go uwolni i w jakiej kolejności, co wiedzą powracający. Opcjonalny scenariusz ratunkowy w Akcie I wymaga osobnego zatwierdzenia; nie ogłaszać wdrożenia Q06.
- **STAN:** wyłącznie zmiany dokumentacji, bez zmian kodu Build 281, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 8: RESZTA WYPRAWY WRACA DO OSTOI
- **WARIANT C ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** pozostali uczestnicy wyprawy wracają do Ostoi, ale **Karel i jeden porwany świadek nie wracają**. Powracający nie znają pełnego sekretu. Ich dokładna relacja jeszcze nie została uzgodniona.
- **WYCOFANE KONKURENCYJNE WERSJE:** rozproszenie i nieustalone losy pozostałych jako główny wariant; śmierć wszystkich pozostałych.
- **KOREKTA SPÓJNOŚCI:** dawne teksty o zaginięciu całej grupy są nieaktualne. **ZATWIERDZONE DECYZJĄ NR 11:** dwaj uczestnicy wrócili pieszo po pomoc, porzucając wóz na północnym szlaku; Nera później odnajduje pusty pojazd. Nie przywracać alternatywnych wersji powrotu wozem lub przejęcia go przez obcych. Teksty prologu i Q01–Q06 będą wymagać dostosowania przed publikacją.
- **ZATWIERDZONE (decyzja nr 9):** cztery osoby w wyprawie — Karel, jeden porwany świadek i dwóch wracających do Ostoi. **ZATWIERDZONA RELACJA (decyzja nr 10):** Karel oddala się na północnym szlaku, następnie dwóch powracających dostrzega obcych i traci z nim kontakt. Nie wiedzą, co się stało. **ZATWIERDZONE DECYZJĄ NR 11:** dwaj powracający zostawiają wóz na północnym szlaku i idą pieszo po pomoc; Nera go później odnajduje. **ZATWIERDZONE (decyzja nr 12):** powracający to kierowca i ochroniarz; porwany świadek jest technikiem. **ZATWIERDZONE IMIONA (decyzja nr 13):** Dagan — kierowca, Ors — ochroniarz, Teren — porwany technik. **ZATWIERDZONE CHARAKTERY (decyzja nr 14):** Dagan — starszy, doświadczony, szorstki i praktyczny z poczuciem winy; Ors — zdyscyplinowany, małomówny, nieufny wobec obcych, chce wrócić na szlak; Teren — młody, ciekawski i inteligentny. **OTWARTE:** szczegóły zajścia i kolejność ujawnienia informacji.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 9: CZTERY OSOBY W WYPRAWIE KARELA
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** wyprawa liczy **dokładnie cztery osoby łącznie**: Karel, jeden członek ekipy będący częściowym świadkiem tajnego spotkania i porwany przez dawnych wspólników Karela oraz **dwóch członków wyprawy wracających do Ostoi**.
- **WYCOFANE KONKURENCYJNE WERSJE:** pięć osób oraz sześć lub więcej osób; nie podnosić liczebności bez osobnego zatwierdzenia.
- **ZATWIERDZONE DECYZJĄ NR 10:** dwaj powracający widzieli obcych uzbrojonych ludzi po oddaleniu się Karela na północnym szlaku i utracili z nim kontakt; nie wiedzą, czy uciekł, został schwytany czy odszedł dobrowolnie. **ZATWIERDZONE (decyzja nr 12):** kierowca i ochroniarz wracają do Ostoi, technik jest porwanym świadkiem. **ZATWIERDZONE IMIONA (decyzja nr 13):** Dagan, Ors i Teren. **ZATWIERDZONE CHARAKTERY (decyzja nr 14):** Dagan — doświadczony i szorstki, z poczuciem winy; Ors — zdyscyplinowany i małomówny, chce szybko wrócić; Teren — młody i dociekliwy. **NADAL DO DECYZJI:** dialogi, ślady przy porzuconym wozie i dalszy los uprowadzonego Terena.
- **STAN:** tylko uporządkowanie dokumentacji; kod, grafiki, zapis i Supabase bez zmian.

### 2026-12-13 — DECYZJA NR 10: RELACJA DWÓCH POWRACAJĄCYCH
- **UŻYTKOWNIK ZATWIERDZIŁ WARIANT A:** na północnym szlaku Karel oddala się, mówiąc, że musi załatwić pewną sprawę. Dwaj członkowie wyprawy widzą obcych, uzbrojonych ludzi i tracą z nim kontakt. Wracają do Ostoi, **nie wiedząc, czy Karel uciekł, został schwytany, czy dobrowolnie odszedł z obcymi**.
- Powracający **nie znają sekretnego układu ani udziału Karela w sabotażu**. Jeden inny uczestnik wyprawy posiada częściową wiedzę, lecz jest uprowadzony i przetrzymywany przez dawnych wspólników Karela.
- **NIEAKTUALNE KONKURENCYJNE WERSJE:** pewność powracających, że Karel dobrowolnie poszedł z obcymi; przekonanie o porwaniu obu zaginionych po zaobserwowanym ataku jako kanoniczne zeznanie.
- **ZATWIERDZONE (decyzja nr 13):** Dagan jest kierowcą, Ors ochroniarzem, Teren technikiem. **OTWARTE:** szczegółowe zeznania i moment ich przekazania, sytuacja porwania Terena, szczegóły odnalezienia porzuconego wozu i dalszy los Karela.
- **STATUS:** dokumentacja; bez zmian kodu/komiksu. Q01–Q06 muszą zostać zharmonizowane z tymi faktami przed wdrożeniem.

### 2026-12-13 — DECYZJA NR 11: PORZUCONY WÓZ I POWRÓT PIESZO
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** dwaj uczestnicy wyprawy, którzy zobaczyli uzbrojonych obcych i stracili kontakt z Karelem, zostawiają wóz na północnym szlaku i **wracają pieszo do Ostoi po pomoc**. **Nera później odnajduje pusty wóz** w tamtym rejonie.
- **WYCOFANE KONKURENCYJNE WERSJE:** powrót do Ostoi wozem; przejęcie pojazdu przez obcych i porzucenie w innym miejscu.
- **SPÓJNOŚĆ:** dawne robocze sceny opisujące wóz „wracający pustym” nie mogą być używane jako aktualny stan faktyczny. Nie zmieniono zatwierdzonego układu: cztery osoby, jeden porwany świadek, dwaj wracający pieszo, Karel zaginiony.
- **ZATWIERDZONE (decyzja nr 12):** kierowca i ochroniarz wracają pieszo, a technik jest porwany. **ZATWIERDZONE IMIONA (decyzja nr 13):** Dagan, Ors, Teren. **ZATWIERDZONE CHARAKTERY (decyzja nr 14):** Dagan szorstki i obciążony poczuciem winy; Ors małomówny i zdyscyplinowany; Teren dociekliwy i młody. **OTWARTE:** stan ładunku, ślady, dialogi i kolejność przekazania informacji w prologu.
- **STAN:** tylko dokumentacja; bez zmian kodu, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 12: KIEROWCA, OCHRONIARZ, TECHNIK
- **WARIANT B ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** cztery osoby w wyprawie: **Karel + kierowca + ochroniarz + technik**. **Kierowca i ochroniarz** zauważają obcych, tracą kontakt z Karelem, zostawiają wóz na północnym szlaku i **wracają pieszo do Ostoi** po pomoc. **Technik** przypadkowo odkrywa część tajemnicy Karela, po czym zostaje **uprowadzony i przetrzymywany** przez dawnych wspólników.
- **WYCOFANA ALTERNATYWA:** mechanik i zwiadowca jako powracający oraz sanitariusz jako porwany. W aktywnym kanonie nie ma równoległego składu ekipy.
- **ZATWIERDZONE IMIONA (decyzja nr 13):** Dagan — kierowca, Ors — ochroniarz, Teren — porwany technik. **ZATWIERDZONE CHARAKTERY (decyzja nr 14):** Dagan jest szorstkim, doświadczonym kierowcą z poczuciem winy; Ors zdyscyplinowanym, małomównym ochroniarzem; Teren młodym i inteligentnym, dociekliwym technikiem. **ZATWIERDZONE RELACJE (decyzja nr 15):** Dagan — wieloletni przyjaciel Karela, Ors — szanuje go jako dowódcę, lecz zaczyna wątpić, Teren — traktuje go jak mentora i starszego brata. **OTWARTE:** wygląd, treść podsłuchanego fragmentu, miejsce uwięzienia Terena, zeznania i szczegóły śledztwa.
- **STAN:** tylko dokumentacja; bez zmian działającego buildu, komiksu, grafik, zapisów i Supabase.

### 2026-12-13 — DECYZJA NR 13: DAGAN, ORS, TEREN
- **WARIANT B ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** **Dagan** — kierowca, **Ors** — ochroniarz, **Teren** — porwany technik. Wszyscy są członkami czteroosobowej wyprawy wraz z Karelem. Dagan i Ors wracają pieszo do Ostoi i pozostawiają wóz na szlaku; Teren poznaje część tajemnicy i trafia w niewolę dawnych wspólników Karela.
- **WYCOFANA ALTERNATYWA NAZW:** Rusk/Varek/Iven. Nie przedstawiać tych imion jako równoległych postaci ani zastępczych oznaczeń.
- **ZATWIERDZONE CHARAKTERY (decyzja nr 14):** Dagan — starszy i doświadczony, szorstki praktyk z poczuciem winy; Ors — małomówny i zdyscyplinowany, chce ratować zaginionych; Teren — młody, ciekawski i inteligentny. **ZATWIERDZONE RELACJE Z KARELEM (decyzja nr 15):** Dagan — przyjaciel od wielu lat, Ors — szanuje dowódcę, ale po zaginięciu zaczyna mieć wątpliwości, Teren — widzi w nim mentora i starszego brata. **DO DECYZJI:** dokładny wiek, wygląd, informacje ujawniane przez Dagana i Orsa oraz to, co podsłuchał Teren.
- **STAN:** aktualizacja wyłącznie dokumentacji, bez zmian w kodzie gry, grafikach, komiksie, zapisach czy Supabase.

### 2026-12-13 — DECYZJA NR 14: CHARAKTERY DAGANA, ORSA I TERENA
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** **Dagan** — starszy, doświadczony kierowca, szorstki i praktyczny, z poczuciem winy z powodu pozostawienia towarzyszy. **Ors** — zdyscyplinowany, małomówny ochroniarz, podejrzliwy wobec obcych, zabiega o szybki powrót na szlak. **Teren** — młody, ciekawski i inteligentny technik, którego dociekliwość doprowadza do odkrycia fragmentu sekretnego spotkania Karela; potem zostaje uprowadzony.
- **WYCOFANA ALTERNATYWA CHARAKTERÓW:** nerwowy Dagan ukrywający własne błędy, impulsywny Ors pewny zdrady Karela, starszy i ostrożny Teren. Nie przywracać tych wersji jako równorzędnych faktów.
- **ZATWIERDZONE RELACJE (decyzja nr 15):** Dagan i Karel są wieloletnimi przyjaciółmi; Ors szanuje Karela jako dowódcę, lecz jego pewność zostaje zachwiana; Teren traktuje Karela jak mentora i starszego brata. **ZATWIERDZONA REAKCJA (decyzja nr 16):** Dagan przekazuje Nerze i Boranowi znane fakty, ale przestrzega przed pochopnym powrotem ze względu na ryzyko zasadzki; Ors domaga się natychmiastowej wyprawy ratunkowej. **ZATWIERDZONE (decyzja nr 17):** Nera organizuje ostrożny zwiad na północnym szlaku z udziałem bohatera, a Boran zostaje w Ostoi, by zabezpieczyć wodę i zorganizować awaryjne prace przy pompie. **OTWARTE:** dokładny wiek, wygląd, pozostałe relacje bohaterów, słowa zeznań, dalszy los Terena i szczegóły zadań Aktu I.
- **STAN:** tylko dokumentacja; bez zmian buildu gry, komiksu, grafik, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 15: RELACJE DAGANA, ORSA, TERENA Z KARELEM
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** **Dagan** — wieloletni przyjaciel Karela, uważa go za człowieka honoru i boleśnie przeżywa jego zaginięcie. **Ors** — szanuje Karela jako dowódcę, bez szczególnej bliskości; po wydarzeniach na szlaku zaczyna mieć wątpliwości, ale nie zna prawdy. **Teren** — traktuje Karela jak mentora i starszego brata; przypadkowe odkrycie części jego sekretu jest osobistym wstrząsem.
- **WYCOFANA ALTERNATYWA:** cała trójka od początku nie ufa Karelowi (Dagan skonfliktowany o trasę, Ors z góry pewny zdrady, Teren wyłącznie zawodowy i nieufny). Nie traktować tych relacji jako równoległego kanonu.
- **BEZ ZMIANY:** Dagan i Ors wracają pieszo po pomoc, a Teren zostaje uprowadzony; ich stan wiedzy nadal jest ograniczony zgodnie z decyzjami 6–12.
- **ZATWIERDZONA REAKCJA (decyzja nr 16):** Dagan chce działać ostrożnie i obawia się zasadzki; Ors naciska na natychmiastowy ratunek. **OTWARTE:** dokładne dialogi, wiek i wygląd trójki, inne relacje społeczne, szczegóły porwania i śledztwa.
- **STAN:** tylko dokumentacja, bez zmian kodu gry, komiksu, grafik, save'ów ani Supabase.

### 2026-12-13 — DECYZJA NR 16: DAGAN OSTROŻNY, ORS DOMAGA SIĘ RATUNKU
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** po pieszym powrocie do Ostoi **Dagan** składa Nerze i Boranowi relację z tego, co sam wie o zniknięciu Karela i uzbrojonych obcych. Ze względu na możliwą zasadzkę chce działać ostrożnie i przygotować poszukiwania. **Ors** domaga się natychmiastowego zorganizowania wyprawy ratunkowej. Ich stanowiska są sprzeczne mimo wspólnego celu uratowania zaginionych.
- **NIEAKTUALNE WARIANTY:** obaj zgodnie żądają natychmiastowej wyprawy, a spór jest tylko z Boranem; Ors jako jedyny od razu składa zeznanie, bo Dagan milczy. Nie prezentować tych alternatyw jako aktualnej fabuły.
- **CIĄGŁOŚĆ:** Dagan i Ors nie znają prawdziwej historii sabotażu ani sposobu, w jaki Teren został uprowadzony. Nera później znajduje wóz na północnym szlaku. Zatwierdzono konflikt postaw, **nie** konkretny rezultat głosowania lub rozpoczęcie misji ratunkowej.
- **ZATWIERDZONE (decyzja nr 17):** Nera zamiast natychmiastowej dużej wyprawy ratunkowej organizuje zwiad na północnym szlaku, a Boran organizuje zabezpieczenie dopływu wody i naprawy w Ostoi. Bohater dołącza do poszukiwań. **ZATWIERDZONE (decyzja nr 18):** pierwszy zwiad to Nera, gracz i Ors; Dagan zostaje w Ostoi. **OTWARTE:** forma pierwszego zadania, znaleziska, dokładne dialogi, termin większego ratunku i późniejsza kolejność odkryć.
- **STAN:** tylko dokumentacja; bez zmian gry, komiksu, grafik, save'ów i Supabase.

### 2026-12-13 — DECYZJA NR 17: ZWIAD NERY, WODA BORANA
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** **Nera** organizuje **ostrożny zwiad na północnym szlaku**, aby zbadać pozostawiony przez Dagana i Orsa wóz oraz tropy zaginionych Karela i Terena. Nie wysyła natychmiast dużej uzbrojonej grupy, bo istnieje ryzyko zasadzki. **Gracz dołącza do poszukiwań**. **Boran** pozostaje w Ostoi, zabezpiecza dostawy wody i organizuje awaryjne prace przy przepompowni.
- **CIĄGŁOŚĆ:** Dagan zaleca ostrożność, Ors domaga się pilnej akcji; Nera wybiera etap zwiadowczy. Nera później odnajduje wóz. Dagan i Ors nie znają sekretu Karela, Teren nadal jest porwany, a zagrożenie wodne nie jest automatycznie rozwiązane.
- **WYCOFANE KONKURENCYJNE WERSJE:** natychmiastowa pełnoskalowa wyprawa ratunkowa Nery; odsunięcie wszelkich poszukiwań do czasu zakończenia napraw wody.
- **ZATWIERDZONY SKŁAD (decyzja nr 18):** Nera, gracz i Ors idą na pierwszy zwiad; Dagan zostaje w Ostoi. **ZATWIERDZONE (decyzja nr 19):** przy pozostawionym wozie zwiad odkrywa ślady szamotaniny, łuski, odcisk ciężkiego pojazdu i tajemniczy znak na metalu. **ZATWIERDZONE (decyzja nr 20):** symbol należy do organizacji kontrolującej wodę, powiązanej z dawnymi wspólnikami Karela, lecz Nera, Ors i gracz tego jeszcze nie wiedzą. **OTWARTE:** szczegóły misji, dialogi, moment rozszyfrowania symbolu i kolejność ujawnienia tropów. Q01–Q06 i komiks wymagają dostosowania przed publikacją.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, grafiki, komiksu, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 18: NERA, GRACZ I ORS W PIERWSZYM ZWIADZIE
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** na pierwszy ostrożny zwiad na północnym szlaku wychodzą **Nera, postać gracza i Ors**. Nera prowadzi poszukiwania, Ors wspiera je jako ochroniarz i uczestnik poprzedniej wyprawy znający teren, a gracz towarzyszy im w śledztwie. Nera podczas poszukiwań odnajduje porzucony wóz.
- **DAGAN POZOSTAJE W OSTOI:** odpoczywa po powrocie i może przekazać dodatkowe informacje Boranowi; nie uczestniczy w pierwszym zwiadzie. Boran kontynuuje zabezpieczanie wody i awaryjne prace przy przepompowni.
- **WYCOFANE KONKURENCYJNE WERSJE:** pierwszy zwiad Nera + gracz + Dagan lub Nera + gracz bez trzeciej osoby. Nie wprowadzać ich do bieżącego kanonu.
- **ZATWIERDZONE (decyzja nr 19):** ślady szamotaniny, kilka łusek, odcisk ciężkiego pojazdu oraz nierozpoznany znak na metalowym elemencie. **ZATWIERDZONE (decyzja nr 20):** znak należy do organizacji kontrolującej wodę powiązanej z dawnymi wspólnikami Karela. **ZATWIERDZONA NAZWA (decyzja nr 21): Straż Źródeł. NADAL OTWARTE:** wygląd znaku, dalszy przebieg zwiadu, dialogi i forma zadania, sposób przejścia do ratowania Terena. Bez niezatwierdzonego rozstrzygania tych scen.
- **STAN:** tylko dokumentacja; bez zmian działającego buildu, komiksu, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 19: ŚLADY WALKI I TAJEMNICZY ZNAK PRZY WOZIE
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** zwiad **Nera + gracz + Ors** odkrywa przy pozostawionym na północnym szlaku wozie **ślady szamotaniny, kilka łusek, odcisk ciężkiego pojazdu oraz charakterystyczny nieznany znak na metalowym elemencie**. Nera nie rozpoznaje symbolu; Ors podejrzewa, że obcy mogli kogoś zabrać. **Nie ma jeszcze dowodu, kto walczył lub co stało się z Karelem**.
- **CIĄGŁOŚĆ:** Dagan i Ors wcześniej porzucili wóz, wracając pieszo do Ostoi. Nie widzieli na pewno porwania Terena, nie wiedzą o dawnych wspólnikach Karela; ich wiedza pozostaje ograniczona. Obecność śladów nie może być retroaktywnie przypisana do zeznań powracających.
- **WYCOFANE KONKURENCYJNE WERSJE:** brak śladów walki i zniknięta skrzynia narzędziowa jako główne znalezisko; znaleziony przy wozie uszkodzony nadajnik i urwana wiadomość jako główne znalezisko. Wątek radiowy/Transportu 18 pozostaje osobnym roboczym elementem i nie jest przez to skasowany.
- **ZATWIERDZONE (decyzja nr 20):** znak należy do organizacji kontrolującej wodę związanej z dawnymi wspólnikami Karela. **ZATWIERDZONA NAZWA (decyzja nr 21): Straż Źródeł. OTWARTE:** pochodzenie łusek i ciężkiego pojazdu, wygląd symbolu, dalszy trop, nowe dialogi oraz sceny komiksu. Starsze wersje dialogów Nery mówiące, że „nie było śladów”, muszą zostać zastąpione przed implementacją.
- **STAN:** tylko dokumentacja; bez zmian gry, komiksu, grafik, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 20: ZNAK ORGANIZACJI KONTROLUJĄCEJ WODĘ
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** znak odnaleziony przez Nerę, gracza i Orsa przy porzuconym wozie **należy do organizacji kontrolującej wodę**, powiązanej z **dawnymi wspólnikami Karela**. To ludzie odpowiedzialni za sabotaż przepompowni i próbę podporządkowania Ostoi. Znak może powracać jako trop w kolejnych lokacjach.
- **PERSPEKTYWA BOHATERÓW:** podczas pierwszego zwiadu Nera, Ors i gracz **nie znają jeszcze znaczenia symbolu** ani jego związku z Karelem. Nie wolno ujawnić spisku w pierwszym znalezisku; wiedza autora i gracza nie jest tożsama z wiedzą bohatera.
- **WYCOFANE KONKURENCYJNE WERSJE:** symbol dawnej jednostki transportowej jako główne znaczenie; osobisty znak pojedynczego najemnika/dowódcy. Transport 18 nadal stanowi odrębny, roboczy wątek fabularny.
- **ZATWIERDZONA NAZWA (decyzja nr 21): Straż Źródeł. DO DECYZJI:** forma symbolu, jak i kiedy bohaterowie poznają jego znaczenie, konkretni członkowie oraz dalszy trop po wozie.
- **STAN:** tylko dokumentacja; bez zmian buildu gry, komiksu, grafik, save'ów i Supabase.

### 2026-12-13 — DECYZJA NR 21: STRAŻ ŹRÓDEŁ
- **WARIANT B ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** organizacja powiązana z dawnymi wspólnikami Karela, kontrolująca wodę i odpowiedzialna za sabotaż Ostoi nazywa się **Straż Źródeł**. Publiczna nazwa sugeruje ochronę ujęć i dostaw, ale organizacja w rzeczywistości monopolizuje dostęp do wody i wykorzystuje zależność osad do ich podporządkowania.
- **ZNACZENIE ZNAKU:** insygnium znalezione przy porzuconym wozie należy do **Straży Źródeł**. Nera, Ors i gracz nie znają jeszcze jego znaczenia na etapie pierwszego zwiadu; nie zdradzać związku z Karelem przed właściwym odkryciem.
- **WYCOFANE KONKURENCYJNE NAZWY:** „Żelazny Przepływ” i „Syndykat Studni”. Nie traktować ich jako alternatywnego aktywnego kanonu.
- **ZATWIERDZONE (nr 22–23):** symbol jako pieczęć wodociągów z kroplą; Boran częściowo rozpoznaje znak po powrocie zwiadu. **NADAL DO DECYZJI:** finalna grafika, struktura grupy, przywódcy, pełne ujawnienie nazwy i dalsze sceny Aktu I.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, assetów, komiksu, zapisów ani Supabase.

### 2026-12-13 — DECYZJA NR 22: PIECZĘĆ WODOCIĄGÓW STRAŻY ŹRÓDEŁ
- **WARIANT C ZATWIERDZONY:** symbol Straży Źródeł to **pieczęć wodociągów** — prosty geometryczny znak dawnej administracji technicznej, z kroplą wody wpisaną w układ rur lub siatki. Ma sprawiać wrażenie instytucjonalnego, a nie bandyckiego, i nadawać się na pojazdy oraz wyposażenie.
- **WYCOFANE ALTERNATYWY:** kropla w żelaznej tarczy i kropla w celowniku. Dokładny plik graficzny pozostaje otwarty.

### 2026-12-13 — DECYZJA NR 23: BORAN CZĘŚCIOWO ROZPOZNAJE SYMBOL
- **WARIANT A ZATWIERDZONY:** **po powrocie zwiadu do Ostoi Boran częściowo rozpoznaje znak**. Kojarzy go z dawną infrastrukturą wodną, transportami części i pogłoskami o przejmowaniu ujęć wody. Nie zna całej Straży Źródeł ani prawdziwej historii współpracy Karela i nie ujawnia kompletnego spisku.
- **CIĄGŁOŚĆ:** Nera, Ors i gracz nie rozpoznali symbolu na miejscu; słowa Borana to częściowy trop, a nie dowód zdrady Karela.
- **ODRZUCONE:** pierwsze rozpoznanie Nery z dokumentów, pierwsze rozpoznanie Dagana z oznaczeń cystern, całkowity brak rozpoznania do dalszego etapu.
- **OTWARTE:** dokładny dialog Borana, kolejne potwierdzenie tropu, pełne znaczenie symbolu i chwila ujawnienia nazwy postaci gracza.
- **STAN:** uzupełniono decyzje nr 22 i 23 w dokumentacji; bez zmian gry, komiksu, grafik, save'ów ani Supabase.

### 2026-12-13 — DECYZJA NR 24 I NOWY TRYB PRACY NAD FABUŁĄ
- **WARIANT A ZATWIERDZONY:** kolejnym tropem w poszukiwaniach Karela i Terena jest **opuszczona stacja pomp na północnym szlaku**, dawny punkt przeładunku części wodociągowych znany Boranowi. Wątek rozwija znaczenie pieczęci Straży Źródeł bez natychmiastowego ujawnienia Karela jako uczestnika sabotażu.
- **POLECENIE UŻYTKOWNIKA — ZMIANA PRIORYTETÓW:** nie prowadzić osobnego głosowania nad każdą sceną, imieniem czy informacją fabularną. **Asystent samodzielnie i w większości rozwija historię**, pilnując spójności wcześniej zatwierdzonego kanonu, a użytkownikowi zostawia **wybory zmieniające rzeczywistą rozgrywkę**.
- **PRIORYTET:** browser RPG ASHEN ma skupiać się na aktywnościach gracza, ekspedycjach, starciach, przedmiotach, progresie, nagrodach, funkcjonalności i wyglądzie. Historia ma być zwięzłym spoiwem, a nie odrębną książką, komiksem czy rozbudowanym RPG dialogowym. Nie tworzyć nowych mechanik lub interfejsów tylko dlatego, że istnieje kolejna scena fabularna.
- **ROBOCZA OŚ AKTU I DO AUTORSKIEGO DOPRACOWANIA:** kryzys wody i zaginięcie → zwiad Nery, gracza i Orsa do wozu → częściowe rozpoznanie znaku przez Borana → opuszczona stacja pomp → tropy Straży Źródeł → stopniowe odkrywanie roli Karela, przy równoległym zabezpieczaniu wody. Szczegóły autor opracowuje bez każdorazowych akceptacji, zachowując decyzje nr 1–24.
- **KOLEJNE PYTANIA DO UŻYTKOWNIKA:** wyłącznie funkcjonalne i mechaniczne, np. czy opowieść ma być podawana podczas standardowej rozgrywki, czy w osobnej zakładce z nagrodami i postępem. Kod, assety, komiks i zapisy pozostają niezmienione.

### 2026-12-13 — DECYZJA ROZGRYWKOWA: FABUŁA ZINTEGROWANA Z ISTNIEJĄCYMI AKTYWNOŚCIAMI
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** fabuła jest odkrywana wraz z postępem w istniejących trybach: **główny wątek solo przez Starcia, Wyprawy i Anomalie**, a **dodatkowy wątek przez Ekspedycje frakcyjne**. Krótkie sceny, tropy i odkrycia uruchamiane są przez kamienie milowe w tych aktywnościach; **bez osobnego obowiązkowego systemu misji fabularnych / questowej zakładki**.
- **SPÓJNOŚĆ Z WCZEŚNIEJSZYM PROJEKTEM:** robocze A1-Q01–Q10 i projekt „Kroniki” z sekcjami „Zadanie / Wybory / Odkrycia” **nie są specyfikacją osobnego systemu questów**. Zawarte tam sceny wolno ponownie wykorzystać jako krótkie fabularne wydarzenia w istniejących trybach. Zachować dotychczasowe działanie i nagrody trybów, bez wymogu konkretnego losowego łupu lub ponownego przejścia już zaliczonej aktywności.
- **DO WDROŻENIA W PRZYSZŁOŚCI:** niewielkie progi/wyzwalacze fabularne powiązane z istniejącym postępem, krótka prezentacja odkryć i dostęp do już przeczytanej historii. Wykorzystać zatwierdzony Dziennik odkryć, bez dublowania systemów, jeśli to możliwe. Bez dodatkowego odliczania real-time i bez kar za nieobecność.
- **ZATWIERDZONE:** sceny odblokowywane po pierwszym ukończeniu wskazanego etapu, bez grindu. **POZOSTAŁE OTWARTE ROZSTRZYGNIĘCIA:** szczegóły migracji zapisów już istniejących profili; **automatyczna prezentacja ważnych scen w oknach zatwierdzona**; **zatwierdzono jednorazowe automatyczne premie fabularne (wariant B)**, lecz ich konkretne wartości pozostają otwarte.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, mechanik, grafik, komiksu, zapisów ani Supabase.

### 2026-12-13 — DECYZJA MECHANICZNA: GŁÓWNA FABUŁA SOLO, EKSPEDYCJE FRAKCYJNE OPCJONALNE
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** **całą główną historię ASHEN we wszystkich pięciu aktach da się ukończyć solo**. Postęp fabularny bazuje na istniejących Starciach, Wyprawach i Anomaliach; nie wymaga bycia członkiem frakcji, zapisu do ekspedycji ani pokonania grupowego bossa.
- **EKSPEDYCJE FRAKCYJNE:** zachowują własnych bossów, osobny dodatkowy wątek tego samego świata, nagrody i znaczenie społecznościowe. Można odkrywać ich historię niezależnie od głównej osi; nie blokują kontynuowania historii przez samotnego gracza.
- **DOPRECYZOWANIE POPRZEDNIEJ DECYZJI:** integracja fabuły z czterema istniejącymi aktywnościami oznacza dwa rodzaje treści: **główną solo** i **opcjonalną frakcyjną**; nie oznacza obowiązku wykonania wszystkich czterech aktywności przez jedną postać.
- **WYCOFANE KONKURENCYJNE WERSJE:** wymagane członkostwo we frakcji w wyższych aktach lub obowiązkowa alternatywna bramka solo/ekspedycja. Nie dodawać takiego przymusu na późniejszym etapie bez świadomej zmiany tej decyzji.
- **ZATWIERDZONE:** jednorazowe, gwarantowane, automatyczne premie za ważne kamienie milowe oraz **automatyczne okna z krótkimi scenami na ważnych etapach** (decyzja o prezentacji). **OTWARTE:** wysokość/rodzaj premii, wygląd okna i zasady wyzwalania. Nie zaimplementowano tego w grze.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, mechanik, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA MECHANICZNA: JEDNORAZOWE PREMIE ZA POSTĘP FABULARNY
- **OBOWIĄZUJE NAJNOWSZA DECYZJA UŻYTKOWNIKA — WARIANT B:** za ważne kamienie milowe głównego wątku przyznawać **gwarantowane, jednorazowe nagrody dodatkowe** (np. kredyty, złom lub niewielkie PD) **automatycznie**, obok standardowych nagród za Starcia/Wyprawy/Anomalie. Bez przycisku „odbierz” i bez nowego systemu questów.
- **NADPISANIE WCZEŚNIEJSZEGO WYBORU:** poprzednie zatwierdzenie wariantu A („bez dodatkowych nagród”) w tym samym temacie jest **nieaktualne**, ponieważ użytkownik później wyraźnie zatwierdził B. Nie zapisywać obu jako równoległych wariantów.
- **WARUNKI IMPLEMENTACYJNE:** flagi kamieni milowych i wypłaty mają działać raz na postać, bez wielokrotnego naliczania po powtórnych walkach, ponownym wejściu do Dziennika czy ponownej synchronizacji zapisu. Nie zmieniać standardowego lootowania ani nie opierać nagród fabularnych na RNG.
- **DO USTALENIA PÓŹNIEJ:** lista kamieni milowych i kwoty premii (balans), formy komunikatu o automatycznym otrzymaniu nagrody, zgodność z istniejącymi postaciami. Nie tworzyć nowych przedmiotów unikalnych ani walut tylko z powodu historii.
- **STAN:** tylko dokumentacja; brak zmian w kodzie gry, komiksie, grafikach, zapisach i Supabase.

### 2026-12-13 — DECYZJA MECHANICZNA: AUTOMATYCZNE OKNA FABULARNE
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** po osiągnięciu **ważnego etapu fabularnego** w Starciach, Wyprawach lub Anomaliach automatycznie otwiera się **krótkie okno ze sceną/ilustracją**. Gracz zamyka okno i wraca do rozgrywki. Analogiczne ważne odkrycia poboczne mogą towarzyszyć Ekspedycjom frakcyjnym. Nie otwierać okien po każdym powtórzeniu aktywności ani w trakcie automatycznej walki.
- **NAGRODY:** jednorazowe premie fabularne pozostają **automatyczne i niezależne od kliknięcia okna**. Powtórne wyświetlenie lub czytanie sceny w Dzienniku odkryć nie może powodować duplikacji wypłaty. Zachować możliwość ponownego czytania wcześniej poznanej historii.
- **WYCOFANE WERSJE:** tylko dyskretne powiadomienia z opcjonalnym późniejszym odczytaniem (B); mieszanka powiadomień i okien tylko dla wybranych finałów (C). Wariant A oznacza okno na ważnym kamieniu milowym, nie nowy osobny system misji.
- **ZATWIERDZONE:** automatyczne jednorazowe wyzwalanie scen po pierwszym ukończeniu wskazanego etapu. **DO DOPRACOWANIA:** istniejące profile i wcześniej zaliczone etapy, kolejka scen, wzornictwo okien, techniczne zapisy „wyświetlono/odczytano” i lista konkretnych progów.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, UI, komiksu, assetów, zapisów ani Supabase.

### 2026-12-13 — DECYZJA MECHANICZNA: PIERWSZE UKOŃCZENIE ETAPU ODBLOKOWUJE FABUŁĘ
- **WARIANT A ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** krótkie automatyczne sceny i odkrycia odblokowują się przy **pierwszym zaliczeniu wskazanego etapu** Starć, Anomalii lub wyznaczonego postępu Wypraw; bez wymaganej liczby powtórnych walk, farmienia łupów i dodatkowego grindu.
- **ZAŁOŻENIA TECHNICZNE:** odróżniać zaliczenie etapu od wyświetlenia/odczytania sceny. Raz zaliczony kamień milowy daje scenę i automatyczną gwarantowaną premię **tylko raz na postać**; ponowne rozegranie aktywności lub odczyt z Dziennika nie nalicza jej powtórnie. Zachować zapis postępu i odczyt archiwalnych scen.
- **ISTNIEJĄCE POSTACIE:** ukończone wcześniej etapy nie mogą wymagać ponownego przejścia po aktualizacji; migracja na podstawie wiarygodnego zapisanego postępu. To, **jak pokazać zaległe sceny i wypłacić premie istniejącym profilom**, pozostaje do decyzji, bez wielokrotnego przyznawania nagród.
- **WYCOFANE ALTERNATYWY:** wymaganie liczby powtórzeń (B) i mieszany system wymagający farmienia opcjonalnych odkryć (C) jako sposób zaliczania etapów fabularnych. Liczby progów i dopasowanie do aktualnych etapów gry jeszcze do opracowania.
- **STAN:** tylko dokumentacja; bez zmian kodu gry, mechanik, komiksu, assetów, zapisów ani Supabase.

### 2026-12-13 — BUILD 281: WDROŻENIE PIERWSZYCH SCEN FABULARNYCH
- **ZMIANY W KODZIE:** `js/ashen-story-milestones.js` (dwa kamienie milowe Aktu I: pierwsza wygrana w Starciu 1/2), `js/game.js` (zapis `storyScenes`, jednorazowe odblokowanie, kolejka automatycznych okien po zamknięciu raportu, archiwum scen w Kronice), `css/story-milestones.css`, `index.html` i test `tests/test-story-milestones.cjs`.
- **ZAKRES:** pierwsza działająca ścieżka odblokowania historii w Starciach; bez nowych zadań, bez obowiązku frakcji, bez zmian walki. W Kronice zastąpiono dawną listę roboczych zadań archiwum odkryć; prolog pozostaje dostępny.
- **BEZ ZMIAN BALANSU:** dodatkowe automatyczne premie za kamienie milowe są nadal zatwierdzoną zasadą, ale **nie zaimplementowano jeszcze ich liczbowych wartości**. Nie przyznano nowej waluty ani wyposażenia. Wyprawy, Anomalie i Ekspedycje nie zostały jeszcze podłączone do nowego systemu.
- **WERYFIKACJA:** przeprowadzono kontrolę składni skryptów i dodano statyczny test; brak jeszcze pełnego testu manualnego w przeglądarce. Zweryfikować pierwszą wygraną w Starciu 1/2, zamknięcie raportu, ponowny odczyt w Kronice, zapis i powtórną walkę.

### 2026-12-13 — PROLOG: KOREKTA PRZEŁĄCZANIA I SAMOUCZEK NOWEJ POSTACI
- **NOWY ZATWIERDZONY KIERUNEK UX:** początek gry to **prolog komiksowy → Postać (podstawy rozwoju) → Ekwipunek (co jest założone i jak sprawdzać sprzęt) → pierwsza Wyprawa → powrót i kontrola łupów/zakładanie sprzętu**. Wskazówki są krótkie, osadzone w istniejących zakładkach; można je pominąć i korzystać z pozostałych funkcji. Pierwszy nóż i kurtka są już założone; po wyprawie łup zależy od wyników/RNG, więc nowego gracza nie blokować na obowiązkowym przedmiocie.
- **WDROŻONO:** stan `state.tutorial.step` aktywowany tylko podczas tworzenia nowej postaci, pasek instruktażowy na aktualnych ekranach, etap oczekiwania na realnie trwającą wyprawę, powrót do ekwipunku, przycisk pomijania i zapis postępów. Starsze profile testowe bez tego stanu nie dostają wstecznie samouczka.
- **KOMIKS:** plansza 2 otwierana tylko ręcznie. Bez samoczynnego przejścia, z minimalną ochroną 7,5 s przed przypadkowym szybkim przeklikaniem pierwszej planszy; również przy powtórnym czytaniu w Kronice. Usunięto dawne opóźnienie przejścia oparte na krótkiej animacji.
- **RYTM FABUŁY:** intensywniejsza narracja i możliwe komiksy na starcie; dalej **rzadko, przy kamieniach milowych typu pokonanie bossa kończącego akt**, a nie po każdym Starciu. Dwie obecne proste sceny po Starciach 1 i 2 można na razie zachować jako część wprowadzenia; docelowe dalsze wyzwalacze wymagają przeglądu.
- **PLIKI:** `js/game.js`, `css/tutorial.css`, `index.html`, `tests/test-onboarding.cjs`. Kontrola składni i statycznych warunków zakończona, test manualny w przeglądarce do wykonania. **Nie zmieniono** balansu, istniejących łupów, czasów wypraw, progu poziomów ani danych Supabase.

### 2026-12-13 — SAMOUCZEK V2: INTERAKTYWNE PODŚWIETLENIE I AUTOMATYCZNA NAWIGACJA
- **KOREKTA PO TESTACH UŻYTKOWNIKA:** poprzedni pasek „Pierwsze kroki” był niewystarczający. Nowy gracz ma być **aktywnie prowadzony po ekranie**. Po prologu gra automatycznie pokazuje Postać, wyciemnia pozostały UI, obramowuje wskazywany element i pokazuje objaśnienie. „Dalej” automatycznie przenosi do następnego elementu/zakładki. Dla realnej czynności (pierwszej Wyprawy) samouczek czeka na kliknięcie przez gracza; dostępne „Pomiń samouczek”.
- **KOD:** `js/game.js`: `TUTORIAL_TOUR`, `showTutorialOverlay`, `tutorialPosition`, `tutorialAction` i zapisy stanu. `css/tutorial.css` przepisano na nakładkę ze spotlightem i ramką w stylu ASHEN. `index.html` otrzymał wersję `281-tour-v2`; `tests/test-onboarding.cjs` sprawdza automatykę i bezpieczeństwo pierwszej Wyprawy.
- **KROKI:** Postać → atrybuty → Ekwipunek i slot broni → Wyprawy (kliknięcie Ruin osiedla) → oczekiwanie bez blokowania pozostałych aktywności → raport z wyprawy → kontrola ekwipunku i koniec. Nie wymuszać losowego łupu; nie automatyzować czynności gracza. Istniejące profile bez włączonego samouczka nie są obejmowane wstecznie.
- **DO RĘCZNEJ WERYFIKACJI:** czy nakładka wskazuje właściwe elementy na desktopie i telefonie, czy podświetlony przycisk wyprawy pozostaje klikalny, czy samouczek wraca po rozliczeniu wyprawy, czy przerywanie sesji zachowuje krok. Do czasu tych testów nie oznaczać jako w pełni sprawdzone w przeglądarce.

### 2026-12-13 — SAMOUCZEK V3: MODUŁOWE WPROWADZENIE I STOPNIOWE MENU
- **KIERUNEK ZATWIERDZONY PRZEZ UŻYTKOWNIKA:** podczas samouczka nie pokazywać od razu wszystkich zakładek jako aktywnych; po poznaniu danej funkcji gracz może do niej wielokrotnie wracać i normalnie jej używać. Powtarzanie Wypraw dla lepszego ekwipunku jest dozwolone. Wejście do **nowo odblokowanej zakładki** uruchamia krótki samouczek modułu, nie obowiązkowy ciąg wszystkich ekranów. „Wrócę później” pozostawia gracza w normalnej rozgrywce, „Pomiń samouczek” daje dostęp do całego menu.
- **TYMCZASOWE PROGI IMPLEMENTACJI:** na starcie dostępne Postać / Ekwipunek / Wyprawy; po rozpoczęciu pierwszej Wyprawy odblokowane Starcia / Kronika; po pierwszym zwycięstwie w Starciu 1 odblokowane pozostałe zakładki. Są to progi do testów przepływu, nie ostateczny system poziomów dostępu; dalsze ograniczenia do późniejszego ustalenia.
- **WDROŻENIE:** `js/game.js` — `tutorialPageAllowed`, `tutorialGuide`, `TUTORIAL_PAGE_GUIDES`, niezależne podpowiedzi przy pierwszym odwiedzeniu, zapis `tutorial.guides`, opcja odroczenia i pominięcia; obsługa menu i programowej nawigacji. `css/tutorial.css` — wyszarzone zablokowane przyciski. `index.html` — cache `281-progressive-v3`; `tests/test-onboarding.cjs` — kontrola strukturalna.
- **ZGODNOŚĆ:** tutorial nie blokuje wielokrotnych Wypraw po ich poznaniu, nie wymaga losowych łupów, nie zmienia czasu, nagród ani walk. Rozpoczęcie pierwszej Wyprawy i jej zakończenie pozostają rzeczywistymi zdarzeniami gry. Stare profile bez aktywnego samouczka zachowują pełny dostęp.
- **TEST MANUALNY DO WYKONANIA:** odblokowania menu, cofanie się do poznanych ekranów, „Wrócę później”, pierwsze wejście do Starć i Kroniki, pierwsze zwycięstwo oraz „Pomiń samouczek”.

- **DODATKOWA POPRAWKA SWOBODY GRY (V3b):** gdy Wyprawa zakończy się podczas przebywania w innej zakładce, gra **nie przenosi już automatycznie** do Wypraw. Pokazuje komunikat, że raport czeka; gracz może otworzyć Wyprawy później, a etap samouczka z odczytem raportu zostanie wtedy podjęty. Dotychczasowe zasady naliczania nagród i czasów wypraw bez zmian.

### 2026-12-28 — Build 281 V22.1 — Wyprawy, przegląd 5/17
- **ZATWIERDZONE:** osobne dopracowanie każdej zakładki, Marcin zaakceptował propozycje dla Wypraw oraz wyraźnie polecił rozjaśnić trzy istniejące ilustracje. Nie zmieniamy oryginalnych grafik ani estetyki ASHEN.
- **Zmiana interfejsu:** filtr jasności 0,80 → 1,13 (hover 1,18), gradient tylko przy dolnym podpisie; etykiety bliska/średnia/daleka, zalecany poziom, mniej odstępów, grupowanie odczytów i dostępne przyciski i. Zachowane graficzne ramki, szanse jakości i limit wyposażenia. Zjawisko Rezonansu objaśnione, bez zmian działania.
- Wspólny zwarty renderer raportów po powrocie, ostatniego i historii; konkretne łupy, materiały i zapasy, szczegóły walki rozwijane, bez powielenia nagród w rozwiniętym raporcie. Zachowane wspólne karty przedmiotów V21.10.1 i historyczne migawki UID. Odróżnienie kto wykonał unik w nowych raportach wypraw; przy starych tylko gdy można to ustalić ze wzmianki o ręce, procent oznaczony jako moc ręki. Historia paginowana po 10, limit 30 bez zmian. Zachowana automatyczna nagroda i samouczek.
- **ODŁOŻONE:** mechanika i balans, w tym czasy 5/10/20 min, energia, wyprawy wieloetapowe od Garażu 3, zlecenia radiowe i centrum dowodzenia, ocena starych zjawisk przy Strefie Anomalii. Unikaty etap10 pozostają niewdrożonym osobnym pakietem; niczego z nich nie instalować. Kolejna zakładka po ocenie Marcina: Strefa Anomalii 6/17.
- Zmiana ograniczona do test-build281; nie zmienia serwera, zapisów ani algorytmów nagród/walki. Weryfikacja Node/fixture i kontrola różnic, do sprawdzenia na żywym profilu. Brak potwierdzenia renderu przeglądarkowego w tym środowisku do czasu dostępności silnika Chromium.

### 2026-12-28 — Build 281 V22.2 — korekta typografii Wypraw
- Zrzuty Marcina tester281.353–356 po potwierdzonej synchronizacji V22.1: trzy rozjaśnione lokacje, wszystkie przyciski widoczne na szerokim monitorze, raport zwycięstwa z dwoma łupami, zjawiskiem Martwy depozyt, eksploracją, wodą i rdzeniem. Historia pokazuje 10 wpisów i 3 strony, najnowszy raport spójny z ostatnią wyprawą (+129 PD, +94 złomu).
- Jedyna korekta po zrzutach: w rozwiniętym raporcie Ostatniej wyprawy stary selektor .ashen-missions-shell .mission-latest h3 z !important nadpisywał rozmiar nagłówków Historii wyprawy i Zdobytych łupów (34 px zamiast 17). Wspólny precyzyjniejszy selektor 17 px, niezależnie od miejsca raportu. Zmienione tylko missions-v22.css, wersja arkusza w index.html oraz dokumentacja. Bez zmian ilustracji, JS, mechaniki, danych i balansu.
- Do potwierdzenia po standardowej synchronizacji. Kolejna zakładka Strefa Anomalii 6/17, po zamknięciu Wypraw. Właściwy adres gry https://mitrudil.github.io/ashen-test/test-build281/ (nie repo źródłowe). Unikaty etap10 dalej NIE instalować.

### 2026-12-28 — Build 281 V22.3 — Wyprawy po ocenie osoby postronnej
- Marcin zaakceptował dopracowanie, ale wyraźnie sprostował ocenę duplikacji raportu: zrzuty obejmowały osobne widoki. Zachować automatyczny świeży raport, Ostatnią wyprawę oraz Historię, nie ukrywać żadnej sekcji na podstawie tej uwagi.
- **ZATWIERDZONE:** Powtórz wyprawę w świeżym raporcie i Ostatniej wyprawie. Jedna akcja ręczna, aktualny sprzęt i Szczęście, ten sam data-mission i blokady, bez automatyzacji. Nie pokazywać przy aktywnym samouczku i nie uruchamiać nieznanej historycznej lokacji; przy blokadzie przycisk nieaktywny. Przewinięcie do aktywnego czasu po starcie.
- Aktualne szanse jakości na kartach przed zjawiskiem, historyczne szanse po modyfikatorach w raporcie; zachować precyzję. Większa czytelność etykiet. Zasady wypraw przeniesione pod i przy tytule. Historia: oddzielne data/godzina, awans obok daty, stabilne kolumny PD/złomu/liczby przedmiotów. Bez filtrów i bez redukcji precyzji. Nie zmieniać mechaniki Zjawiska Rezonansu; tekst Pulsu Pustkowi w nowych raportach opisuje utratę złomu zgodnie z rzeczywistym efektem.
- Źródło faktycznie przyznanego dodatkowego przedmiotu zapisane tylko w nowym rekordzie raportu jako lootSource (exploration/resonance/companion), bez oznaczeń bazowych. Nie przypisywać źródła w starych raportach ani po osiągnięciu limitu. Brak zmian losowań, liczby wywołań RNG, jakości, zasobów, slotów, danych przedmiotów i walk. Zjawisko może zabrać złom albo obniżyć eksplorację, ale nie powoduje porażki, losowane po zwycięstwie. Pozostałe plany (wyprawy wieloetapowe i balans) na później.
- Weryfikacja Node/fixture i kontrola różnic, do sprawdzenia wygląd po synchronizacji na koncie Marcina. Repo źródłowe ashen-060-preview feature/tutorial-odkrywanie-v4; dystrybucja ashen-test. Nie instalować pakietu unikatów etap10.
- Testy zaliczone: składnia JS, 30 raportów / 3 strony, porażka, stary raport, aktywna wyprawa, blokada, samouczek, nieznana lokacja, podział daty, poprawne etykiety, zachowanie obu sekcji raportu. 3792 deterministyczne porównania starego i nowego fragmentu przyznawania łupów z rzeczywistym pickLoot: identyczne liczby losowań, wyniki, inwentarz i migawki eksploracji po pominięciu wyłącznie nowego pola lootSource. Symulowane źródła: 936 eksploracja, 874 Rezonans, 640 towarzysz. Nie testowano końcowej geometrii w przeglądarce ani chmury na żywo.


### 2026-12-28 — Build 281 V23.1 — przegląd Strefy Anomalii 6/17
- Wyprawy V22.3 zaakceptowane wizualnie na zrzutach tester281.357–359; przegląd Strefy na tester281.360–365. Wdrożenie warstwy UI zaakceptowane przez Marcina, bez zmian balansu.
- Nagłówek z zasadami pod „i”, trzy odczyty (Rezonator, gotowe regiony, odkryte historie), zachowany układ 2+2+1, istniejące ilustracje rozjaśnione z gradientem pod informacjami, paski postępu, osobne wymagania, liczniki regeneracji z odświeżaniem oraz widoczny tryb testowy. Bazowe 27/47/64/78/87% odróżnione od rzeczywistej szansy zapisanej w raporcie po decyzjach, walce i Szczęściu.
- Scena: czytelniejsze przyciski A/B/C, pasek scen, zwinięty przebieg walki, istniejące teksty i kolejność zachowane. Dziennik 36 historii z kompaktowymi wpisami i niezmienionym archiwum. Zapamiętanie rozwiniętych sekcji przy renderze tej samej historii.
- Ostatni wynik: wyróżniony artefakt z grafiką, rodziną, mocą, wspólnym oknem szczegółów tylko do odczytu na podstawie zapisanej nagrody (również po usunięciu z magazynu). Nie przyznaje ponownie nagrody i nie oferuje montażu. Oddzielne szczegóły walki (wspólne podsumowanie) i nagród, premia pierwszego ukończenia widoczna, złom z rozstrzygnięcia opisany precyzyjnie. Testy bez nagród; stary zapis bez danych nie jest rekonstruowany.
- Testy Node: 2160 deterministycznych porównań całych 36 historii przed/po (identyczne decyzje, wyniki, RNG, nagrody i sygnały), stany kart, test/normalny, podgląd artefaktu z magazynu i archiwalnego, brak akcji montażu; składnia JS OK. Brak końcowej weryfikacji wizualnej na żywej stronie i chmury.
- ODŁOŻONE: indywidualne odpowiedzi scen, ilustracja każdej historii, propozycja rozbudowy 36 do 60 (niezatwierdzona jako ostateczna liczba), balans i ocena Zjawisk Rezonansu zwykłych wypraw. Pozostałe mechaniki, profile, Supabase bez zmian. Unikaty etap10 nie instalować. Kolejny etap po akceptacji wyglądu: dopracowanie treści Strefy, nie przeskakiwać zakładki bez uzgodnienia.
- Standardowy URUCHOM_SYNCHRONIZACJE.cmd oraz Ctrl+F5, https://mitrudil.github.io/ashen-test/test-build281/?v=281-v23-1. Praca na feature/tutorial-odkrywanie-v4, nie main.

### 2026-12-28 — Build 281 V23.2 — Strefa Anomalii, redakcja fabularna
- Marcin polecił kontynuować bez pośrednich zrzutów; ocena po ukończeniu całej zakładki. V23.1 pozostaje do oceny wizualnej.
- Ręcznie zredagowano 34 historie dotąd budowane ze wspólnego schematu: 170 scen, 510 odrębnych decyzji i 1020 odrębnych konsekwencji powodzenia/porażki. Dwie oryginalne historie („Ostatni sygnał”, „Dom pod korzeniami”) zachowano. Razem 36 historii, 180 scen, 540 decyzji i 1080 niepowtarzających się tekstów konsekwencji. Usunięto powtarzane dopiski mechaniczne i powtórzenia odkryć w konsekwencjach; sceny zachowują kanoniczne opisy, przeciwników, regiony, kolejność i identyfikatory.
- Nie zmieniono kategorii A/B/C (wiedza/pomiar/ostrożność/ryzyko), atrybutów, formuł, RNG, eventów, walki, regeneracji ani nagród. W nowych decyzjach zapisywane jest pole choiceText, wyłącznie historia UI. Dla wcześniejszych zapisanych decyzji utrzymano oryginalne rezultaty, bez przypisywania im nowych etykiet; stare dwie historie zachowują oryginalne wybory. Odtąd podjęte decyzje także w raporcie (rozwijana sekcja). Finał 34 historii opisuje faktyczny zapis ostatniej decyzji; artefakt osobno, na podstawie prawdziwie rozliczonego wyniku.
- Testy Node: 3240 deterministycznych porównań całych historii V23.1 vs V23.2 bez różnic w danych mechanicznych, w tym liczbie wywołań RNG, kategorii i nagrodach; 540 unikalnych etykiet i 1080 unikalnych rezultatów, wznowienie starej aktywnej historii, składnia poprawna. Nie testowano jeszcze wyglądu w przeglądarce ani chmury.
- Dalej: indywidualne ilustracje 36 istniejących historii (jedna na historię, nie pięć na sceny); ocena rozbudowy 3 późniejszych regionów bez sztucznego wypełnienia; nie przechodzić do Starć przed końcową oceną Strefy. Bez zmiany balansu, bez unikatów Etap10. Synchronizacja końcowa przez URUCHOM_SYNCHRONIZACJE.cmd oraz Ctrl+F5 na https://mitrudil.github.io/ashen-test/test-build281/?v=281-v23-2.

### 2026-12-28 — Build 281 V23.3 — ilustracje Martwego Lasu
- Etap graficzny Strefy: po jednej oryginalnej ilustracji dla każdej z 12 historii Martwego Lasu, wygenerowane indywidualnie, 16:9, WebP 960×540. Siedem latarni — wybrano poprawiony wariant z dokładnie siedmioma latarniami. Karty pięciu regionów zachowane. Ilustracje stanowią okładkę całej historii, nie obraz każdej z pięciu scen; nie zasłaniać ich ciemnym gradientem ani nie generować kolaży.
- Ilustracja obok treści aktywnej sceny (na wąskim ekranie jedna kolumna), miniatura w ostatnim raporcie i w Dzienniku odkryć przy ukończonej historii, pełny obraz w czytelni. Pozostałe 24 historie bez ilustracji zachowują układ i nie wykonują żądań o nieistniejące pliki. Odkrywanie, mechanika, zapis, nagrody i balanse bez zmian. Grafiki nie zdradzają nieodkrytych historii w menu.
- Walidacja ścieżek i obrazów, składnia JS i 720 porównań całych sesji z V23.2, identyczne dane i rozstrzygnięcia. Brak końcowej weryfikacji wizualnej na żywej stronie lub chmury. Dalej Złamany Wiadukt 12, Kordon Skażenia 4, Pęknięte Archiwum 4 i Serce Anomalii 4; rozbudowa katalogu później. Nie synchronizować do zakończenia zakładki, nie instalować unikatów Etap10. Gałąź robocza feature/tutorial-odkrywanie-v4.

### 2026-12-28 — Build 281 V23.4 — komplet ilustracji Złamanego Wiaduktu
- Marcin polecił kontynuować; przypomniał, aby stale unikać dekoracyjnych kropek/szumu (patrz zasady graficzne). Przygotowano 12 odrębnych oryginalnych ilustracji historii Złamanego Wiaduktu, po jednym kadrze na historię, 16:9, WebP 960×540. Odcienie betonu, stali i stonowanej rdzy, bez sztucznych drobin, efektu pyłu ani dodatkowych wirów na niebie. Rzeczy wynikające z fabuły (ślady na niewidzialnym moście, konkretne opadające elementy metalowe) pozostają czytelne. Zbliżenie kontenera 18 celowo nie pokazuje całego placu. Grafiki po ręcznej kontroli każdego kadru, nie kolaż.
- 24/36 istniejących historii mają indywidualne ilustracje, jawna lista STORY_ART_V233 rozszerzona bez zmiany układu UI, fabuły, warunków, walki, losowań i nagród. Katalog plików assets/ui-281/anomaly-stories-v233/; zachowano poprzednie ilustracje i karty regionów. Cache skryptu V23.4.
- Test 720 porównań całych sesji V23.3 i V23.4, identyczne dane i rozstrzygnięcia; manifest zgodny z pełnym zestawem historii dwóch regionów, test obecności ilustracji w scenie i raporcie oraz nieujawniania przed rozpoczęciem. 24 różne SHA256, wymiary, składnia JS poprawne. Nie przeprowadzono weryfikacji wizualnej na żywej stronie ani chmury.
- Dalej 12 grafik (po 4 Kordon Skażenia, Pęknięte Archiwum, Serce Anomalii); rozbudowa katalogu i balans później. Nie synchronizować aż do końca zakładki; nie instalować unikatów Etap10. Repo źródłowe feature/tutorial-odkrywanie-v4.


### 2026-12-28 — Build 281 V23.5 — komplet 36 ilustracji Strefy Anomalii
- Dokończono ostatnie 12 indywidualnie wygenerowanych ilustracji: Kordon Skażenia — Czarna katedra, Zero na zegarze, Miasto bez ulic, Morze w pokoju; Pęknięte Archiwum — Światło, które pamięta, Ogród niewidomych, Archiwum jutra, Punkt nieistnienia; Serce Anomalii — Serce maszyny, Drzwi z drugiej strony, Czerwony krąg, Milczący obserwator. Dwa obrazy odzyskane po przerwaniu generowania, pozostałe dziesięć wykonane osobno. Wszystkie sprawdzone wizualnie, 960×540 WebP; ostatnia partia ok. 1,2 MiB.
- Komplet 36/36 (12/12/4/4/4). Realistyczna absurdalność i niepokojące zjawiska przestrzenne, rozpoznawalne motywy historii, czytelne kadry bez sztucznego ziarna, dekoracyjnych kropek czy świetlnych drobin. Dotychczasowe 24 ilustracje i 5 kart regionów zachowane. Marcin zapowiedział późniejszą poprawę kilku grafik; wybrane kadry ocenić po synchronizacji i nie wymieniać na ślepo.
- Zmiana kodu wyłącznie w manifeście STORY_ART_V233 oraz kluczu cache V23.5. Bez zmiany scen, decyzji, limitów, nagród, mechaniki, losowania, regeneracji ani danych profili. Test 720 pełnych deterministycznych sesji V23.4 vs V23.5, identyczne rozstrzygnięcia i zapisy, komplet 36 ścieżek, brak spoilerów w menu, 36 różnych SHA256, wymiary, składnia JS i test renderowania zaliczone.
- Do weryfikacji: faktyczny wygląd na żywej stronie, w tym dziennik, raport, aktywna scena, testowe próby; chmury nie testowano. Jedna końcowa synchronizacja URUCHOM_SYNCHRONIZACJE.cmd oraz Ctrl+F5 na https://mitrudil.github.io/ashen-test/test-build281/?v=281-v23-5. Praca na feature/tutorial-odkrywanie-v4, bez main i publikacji; nie instalować unikatów Etap10. Rozbudowa do 60 niezatwierdzona, balans później.


### 2026-12-28 — Build 281 V23.6 — ekspozycja ilustracji Strefy
- Marcin po obejrzeniu raportu V23.5: „kurcze, takie piękne grafiki, a tak źle pokazane”. Screenshot tester281.366 wykazał miniaturę 152 px i zbyt dominujące rozciągnięte tło. Propozycja wdrożona: tytuł historii nad dużą pełną ilustracją 16:9 po lewej (ok. połowa raportu), historia/walka i znalezisko po prawej, szczegóły pozostają pod spodem; na małym ekranie kolumny jedna pod drugą. W aktywnej scenie większa proporcja grafiki, pełny kadr, bez filtrów. Dziennik w rozwijanych regionach otrzymał siatkę ilustrowanych kart (3/2/1 kolumny), wyłącznie odkryte historie; czytelnia zachowuje pełny obraz. Bez zasłaniania obrazu napisami. Wymuszenie spokojnego grafitowego tła i oryginalnego rantu 9-slice bez wypełnienia; nie zmieniono globalnych ramek, regionów ani grafik.
- Zmiana tylko w ashen-zone-239.js (struktura nagłówka i układ raportu), zone-v23.css i kluczu cache V23.6 w index.html; żadnych zmian danych postaci, mechaniki, losowania, artefaktów lub zapisu. 720 porównań sesji identyczne; składnia JS, kontrola nawiasów CSS, struktura generowanego HTML, komplet obrazów i nieujawnianie historii w menu sprawdzone. Próba lokalnego renderowania Chromium niemożliwa (brak binarnego Chromium w środowisku); do oceny wizualnej na faktycznej stronie po synchronizacji. Nie publikowano main ani nie zmieniano Supabase.
- Standardowy URUCHOM_SYNCHRONIZACJE.cmd oraz Ctrl+F5 na https://mitrudil.github.io/ashen-test/test-build281/?v=281-v23-6. Nie przechodzić do kolejnej zakładki do akceptacji. Balans i rozszerzenie katalogu odłożone, nie instalować unikatów Etap10.


### 2026-12-28 — Build 281 V23.7 — decyzje w ilustrowanej scenie
- Marcin zaakceptował propozycję po screenach tester281.368–369. Zamiast osobnej ramki pod ilustracją przeniesiono decyzje A/B/C i w scenie obowiązkowego starcia ten sam przycisk walki do prawej kolumny pod opisem. Jedna ramka, pełny kadr 16:9 zachowany. Kompaktowe przyciski ze wspólną grafiką, zawijanie dłuższych etykiet, jedna kolumna na węższym ekranie (do 1100 px). Raport końcowy i dziennik niezmienione. Bez zmian mechaniki, atrybutów, stanu, nagród i ścieżek grafik.
- Zatwierdzony kierunek na później: grafiki zmieniające się w trakcie historii, w tym przeciwnik w momencie starcia; nie generować nowych teraz ze względu na czas i moc obliczeniową. Zachować obecne 36 obrazów jako okładki i fallback. Zakres nowych ilustracji do ustalenia; bez rozbudowy katalogu do 60 i bez balansu.
- Kontrola Node: 720 pełnych deterministycznych sesji identyczne; render 216 stanów aktywnych wszystkich 36 historii, 3 decyzje lub przycisk walki w obrębie właściwej kolumny, menu i wszystkie 36 raportów końcowych identyczne HTML, CSS delimitery i składnia JS poprawne. Nie sprawdzono geometrii w przeglądarce lokalnej (brak binarnego Chromium) ani chmury. Po synchronizacji i Ctrl+F5 na dotychczasowym adresie użytkownik zweryfikuje układ; nie wysyłać nowego linku przy każdej wersji. Praca na feature/tutorial-odkrywanie-v4.


### 2026-12-28 — Build 281 V23.8 — widoczny wynik starcia w Strefie
- Marcin: „super to już wygląda, tylko ta walka taka ukryta i w sumie jakby była bezsensowna trochę, może krótki raport też warto dać po prawej, a możliwość otwarcia dużego raportu osobno?”. Akceptacja dotychczasowego układu V23.7. W scenie 5 po rozstrzygnięciu starcia, przed decyzjami, oraz w prawej kolumnie raportu końcowego dodano kartę Wynik walki: przeciwnik, zwycięstwo/porażka, rundy, zadane i otrzymane obrażenia, informacja o wpływie wyniku i przycisk Zobacz pełny raport. Usunięto dawne zwijane duplikaty. Duża ilustracja 16:9 zachowana. Pełny raport w natywnym dialogu z istniejącą tabelą walki oraz zapisanym przebiegiem, zamykany przyciskiem lub Esc. Statystyki z zapisanego damageSummary, starsze dane z logu; gdy brak danych — kreska. Brak ponownego rozstrzygania.
- Sprawdzono istniejące formuły: wynik walki wpływa na fabularny ślad artefaktu, rzeczywistą szansę artefaktu, złom i PD; w próbie wyłącznie ślad, bez nagród. Nie zmieniano formuł, losowań, mechaniki, zapisów ani grafik. Portrety przeciwników i zmieniające się ilustracje scen odłożone; balans i rozszerzenie do 60 historii również.
- Testy: 720 deterministycznych sesji V23.7 vs V23.8 identyczne; 144 renderowania aktywnej sceny i końcowego raportu (wszystkie 36 historii, zwycięstwo/porażka), struktura DOM, 72 przypadki starszych zapisów/braku statystyk, pojedynczy modal i symulacja delegowanego otwierania/zamykania, składnia JS i nawiasy CSS poprawne. Nie sprawdzono fizycznego renderowania i obsługi klawiatury w przeglądarce lokalnej ani chmury. Do końcowej oceny po standardowej synchronizacji i Ctrl+F5 na dotychczasowym adresie. Nie publikować main, nie instalować unikatów Etap10, nie przechodzić do kolejnej zakładki bez akceptacji Strefy.


### 2026-12-28 — Build 281 V23.9 — zamknięcie i archiwum raportu Strefy
- Marcin po screenie tester281.373: raport V23.8 powinien mieć możliwość zamknięcia, a po opuszczeniu zakładki pozostać tylko w Dzienniku odkryć. Dodano przycisk Zamknij raport oraz automatyczne zamknięcie po opuszczeniu zakładki; zapis UI zoneReportDismissed w zakończonej sesji, bez usuwania zapisu, ponownego rozliczania lub blokowania nowego regionu. Aktywna historia nie jest zamykana. Testowa próba nie jest odkryciem.
- W state.zoneStoryReports zapis ostatniego rzeczywistego rozliczonego raportu na historię (maks. 36, wyłącznie istniejące odkrycia, bez sprzętu/przedmiotów poza informacją o nagrodach). Zapis razem z dotychczasowym rozliczeniem nagród; możliwa migracja ostatniego dostępnego prawdziwego raportu także przy aktywnej próbie testowej. Czytelnia Dziennika pokazuje wynik, decyzje, nagrody i pełne statystyki/przebieg walki w rozwijanych sekcjach, a pod spodem kanoniczną historię. Starsze odkrycia bez zachowanego wyniku zachowują dotychczasową treść, niczego nie rekonstruujemy. Nie archiwizować prób testowych. Bez zmian formuł, nagród, regeneracji, RNG i grafik.
- Test: 720 deterministycznych sesji V23.8 vs V23.9 identyczne; 72 zamknięcia (36 zwykłych + 36 testowych), przyciski niedostępne w aktywnych scenach, 36 raportów archiwalnych w strukturze DOM, migracja ostatniego raportu, nowszy zastępuje starszy, odrzucenie aktywnej/nierozliczonej sesji, brak ponownego zapisu przy kolejnym renderze; składnia JS i nawiasy CSS poprawne. Nie sprawdzono fizycznego renderowania/UI przeglądarki ani przenoszenia nowych danych archiwum w chmurze. Po synchronizacji i Ctrl+F5 na dotychczasowym adresie sprawdzić zachowanie. Nie publikować main, nie instalować unikatów Etap10. Nie zmieniać zakresu grafik i balansu.

### 2026-12-28 — Build 281 V23.10 — czytelnia Strefy i przebieg prób
- Wspólny pasek trybu testowego, osobno faktyczna blokada ekwipunku. Rezonator aktywny przy liczniku scen. Ślad poprzedniej decyzji pokazuje jej zapisaną treść i wynik. Zachowano widoczny wynik walki po starciu i w raporcie oraz pełny raport. Po zakończonej próbie regionu można od razu wylosować następną historię z tego regionu przez ten sam mechanizm. Bez zmiany balansu, odkryć, nagród i regeneracji.
- Karty umożliwiają zawijanie treści i zmianę układu metryk na wąskim ekranie. Odkryte historie na kartach i w dzienniku. Czytelnia z pięcioma stronami scen, ilustracją, decyzją i skutkiem z ostatniego zapisu, rozwijanymi możliwościami oraz osobnym podsumowaniem. Archiwalne historie bez zapisu nadal dostępne bez zgadywania wyborów. Obsługa zdarzeń czytelni przeniesiona poza renderowanie, aby uniknąć kumulowania nasłuchów.
- Testy Node i symulacja DOM obejmują 720 sesji porównawczych, 72 zamknięcia, 36 archiwów, 72 czytelnie z danymi i bez nich, 360 scen i 72 podsumowania. Bez testu wizualnego w przeglądarce ani synchronizacji chmury. Grafiki bez zmian, w następnym kroku delikatne poprawki wybranych ilustracji.

### 2026-12-28 — Build 281 V23.11 — Milczący obserwator
- Marcin zaakceptował V3 („teraz jest super”). Zachowano krajobraz, ruiny i zachód słońca, zmieniono konstrukcję teleskopu na niższą i dostępną z tarasu. Obiektyw skierowany w głąb krateru, zgodnie z fabułą. Grafika V3 w Bibliotece: ASHEN_Milczacy_obserwator_V3.png. W grze istniejąca ścieżka milczacy-obserwator.webp, format WebP 960×540, osobny parametr cache dla tego obrazu. Bez zmian mechaniki i pozostałych ilustracji.
- Test lokalny: poprawny format obrazu, wymiary, składnia JS i porównanie 720 sesji z V23.10. Wyświetlanie po synchronizacji na stronie do potwierdzenia. Następnie ewentualne lekkie poprawki wybranych grafik Strefy.


## 28.12.2026 — V23.12: Most przez sen
- ZATWIERDZONE: Marcin wybrał pierwszą poprawioną ilustrację pustych śpiworów, zachowującą naturalną sylwetkę niewidzialnego śpiącego i czytelne puste otwory. Druga wersja odrzucona. Źródło: Biblioteka libfile_65401075b5548191bf4432a1a4719d95. Czarny autobus pozostaje bez zmian: papierowi pasażerowie zgodni z fabułą.
- Podmiana jednej ilustracji WebP 960×540 i indywidualny parametr cache; bez zmiany mechaniki, pozostałych grafik, fabuły i nagród. Do weryfikacji wizualnej po standardowej synchronizacji.


## 28.12.2026 — V23.13: tożsamość geograficzna i tabliczka Wagon nad przepaścią
- ZATWIERDZONE: polskie napisy i środkowo-wschodnioeuropejska architektura pozostają, świat ma fikcyjną geografię. Unikać rzeczywistych nazw państw, miast, przedsiębiorstw i instytucji oraz rzeczywistych flag/godeł. Stosować spójne fikcyjne nazwy i znaki, np. KSR – Koleje Sieci Regionalnej, dawna kolej sprzed Upadku. W przyszłości powtarzać znak w odpowiednich lokacjach. Istniejące grafiki z realnymi oznaczeniami przeglądać i korygować punktowo przy przeglądzie zakładek; bez całościowej regeneracji.
- Wagon nad przepaścią: wyłącznie kosmetyczna korekta oznaczenia PKP na KSR, mechanika i fabuła bez zmian. Do wizualnej oceny po synchronizacji.

## 28.12.2026 — Build 281 V24 — Starcia

- Wersja testowa. Zmiany dotyczą prezentacji Starć. Zachowano balans, obliczenia walki i rozliczenia. Dalszy balans pozostaje odłożony.
- Baner i pięć rozdziałów korzystają z istniejących grafik. Wybór bieżącego rozdziału prowadzi do kolejnego etapu. Większy portret przeciwnika, parametry w ramkach, skrócone zasady z pomocą i kwoty za pierwszą wygraną lub powtórkę (25%). Przedmiot bossa jest jednorazowy.
- Raport pokazuje portrety, końcowe PŻ, nagrody i podsumowanie przed szczegółami. Bilans obrażeń jest neutralny. Pominięto szacowane atrybuty wroga. Escape zamyka raport.
- Zwijana historia udostępnia do 40 zapisów po 10 na stronę. Filtry wyników zachowują oryginalny indeks raportu.
- Sprawdzono składnię JS, generowanie widoków 50 etapów i powtórek, filtry, strony, tryb testowy oraz zgodność kodu walki i rozliczeń. Po synchronizacji sprawdzić w przeglądarce układ na desktopie i telefonie, przewijanie, zamykanie raportu oraz przejście do fabuły po bossie.

## 28.12.2026 — Build 281 V24.1 — karta przeciwnika

- Po ocenie V24 Marcin odrzucił grube ramki parametrów i osobny kafelek przygotowania. Sześć parametrów korzysta z wąskiej ramki readout-metal-v128 o stałej grubości. Panel postępów zajmuje pierwsze miejsce w prawej kolumnie i pełną szerokość pod kartą na węższych ekranach.
- Zasady pozostają pod „i”, ekwipunek w nawigacji. Bez zmian mechaniki. Pozostałe propozycje dotyczące rozdziałów, historii i statystyk odłożone do osobnej decyzji.
- Do weryfikacji po synchronizacji wygląd ramek i układ na telefonie.

## 28.12.2026 — Build 281 V24.2 — ilustracje Starć i nagrody

- Po ocenie V24.1 Marcin zatwierdził zmianę układu i przygotowanie pięciu grafik. Nagrody umieszczono pod postępami, dodano ikony złomu i kredytów. Przycisk walki tuż za parametrami. Zachowano wąskie ramki, etykiety zwiększono do 13 px. Bez zmian mechaniki.
- Pięć nowych plików WebP w assets/ui-281/starcia-v242 zastępuje pożyczone tła. Kafelek i nagłówek korzystają z tej samej ilustracji wybranego rozdziału. Motywy kolejno to osiedle z tramwajem, forteca, zarośnięta grzybnią chłodnia, radar i turkusowy rdzeń. Do akceptacji wizualnej.
- Testy Node obejmują 50 etapów, powtórki, powiązanie ilustracji i kolejność paneli, historię oraz raporty. Po synchronizacji sprawdzić w przeglądarce kadrowanie i kontrast na desktopie oraz na telefonie. Nie zmieniano historii ani licznika zwycięstw.

## 28.12.2026 — Build 281 V24.3 — ukrywanie nieodkrytych rozdziałów

- Marcin zaakceptował wygląd Starć V24.2 na screenie 391. W zwykłej grze ukrywamy grafiki i tytuły zablokowanych rozdziałów. Pozostają numer rozdziału, informacja o blokadzie i warunek odblokowania. Ukończone rozdziały nadal są widoczne.
- Wyłączono podgląd przyszłych etapów oraz nazwy wrogów w ich podpowiedziach. Po powrocie z trybu testowania niedostępny wybór wraca do bieżącego etapu. Tryb testowy zachowuje dostęp do całości.
- Sprawdzono generowanie ekranów dla postępu 0–50, wyjście z testów, powtórki i raporty. Do sprawdzenia wizualnego po synchronizacji wygląd zablokowanych kart. Balans bez zmian.

## 28.12.2026 — Build 281 V24.4 — analiza starcia i nawigacja

- Po recenzji zewnętrznej Marcin zaakceptował poprawki. Zachowano balans, sposób liczenia trafień, blokady V24.3 i grafiki. Skrót w nagłówku wybiera pierwszy nieukończony etap bez rozpoczynania walki. Pojawia się przy przeglądaniu wcześniejszych etapów w zwykłej grze.
- Rozróżniono próby na etapie i wszystkie próby. Odsetek zwycięstw liczony ze wszystkich prób, również remisów. Karta przypomina o limicie 15 rund. Usunięto znak mieczy z przycisków rozpoczęcia walki. Historia pokazuje miniatury i limit przy potwierdzonych remisach po 15 rundach.
- Raport używa numeru etapu i wykonanych ataków. Przy przerwanej serii po zwycięstwie podaje wykorzystane ataki w ostatniej rundzie. Analiza korzysta z zapisanego stanu PŻ i statystyk. Wskazówki są sugestiami, bez symulowania innego wyniku. Przy co najmniej 5 atakach i mniej niż połowie trafień sugeruje celność, przy remisie obrażenia, przy porażce z maksymalnie 10% PŻ wroga szybsze zakończenie, przy wcześniejszej śmierci większą wytrzymałość. Starsze raporty bez danych pomijają brakujące miary.
- Testy Node obejmują 50 etapów, blokady, historię, powtórki, 41/65, serię 1 z 12 i pełną serię, porażkę z Matką Skażenia, remis oraz niepełny zapis. Po synchronizacji sprawdzić w przeglądarce układ nagłówka, podpowiedzi i listę na telefonie.

## 28.12.2026 — Build 281 V24.5 — nieodkryte rozdziały

- Marcin wskazał niespójność z Kroniką. Zmiana decyzji V24.3 dotyczy ilustracji kafelków. Pokazujemy je z filtrem Kroniki grayscale(.85) brightness(.31), etykietą „Nieodkryty” i wymaganym etapem. Pełny kolor wraca po odblokowaniu.
- Nadal ukrywamy tytuł, przeciwników i nagrody. Kafelek jest nieaktywny, a baner pokazuje wyłącznie wybrany dostępny rozdział. Tryb testowy bez zmian.
- Testy Node dla postępu 0–50, progów rozdziałów i wyjścia z trybu testowego. Po synchronizacji sprawdzić wizualnie kontrast miniatur.

## 28.12.2026 — Build 281 V24.6 — nagłówki Wypraw i Strefy Anomalii

- Marcin wskazał stare, rozciągnięte tła w obu zakładkach po zaakceptowaniu panoramicznych nagłówków Starć. Dwie dedykowane ilustracje 3:1: Wyprawy — droga do ruin przedmieść; Strefa — skraj lasu, placówka badawcza i subtelne zaburzenie przestrzeni. Stałe w ekranach wyboru, bez ujawniania fabuły. Karty lokacji i historie bez zmian.
- Wspólny arkusz overview-headers-v246.css wykorzystuje wąską ramkę panel-metal, obrazy z object-fit:cover i maskę przy tekście. Bez rozciągania i przyciemniania całej grafiki, typografia i wysokość na wzór Starć. Zasady dostępne pod „i”.
- Testy 720 przebiegów 36 historii, porównanie kodu Wypraw (zmieniony tylko HTML nagłówka), testy Starć i składni przeszły. Ocena kadrów i kontrastu w przeglądarce po synchronizacji. Następna zakładka PvP.


## 28.12.2026 — Build 281 V25 — PvP, kartoteka i raporty

- Marcin zaakceptował analizę PvP i modernizację. Zachowano silnik walki, synchronizację, uprawnienia, udostępnianie raportów i blokadę ataków na sojuszników. Limit w tej wersji testowej jest obecnie wyłączony. Nowy panoramiczny baner pojedynku (bez zmiany proporcji) i pomoc pod i, bardziej zwarte wyszukiwanie i większe miniatury w cienkich ramkach.
- Historia pojedynków: jedna kolumna, 10 na stronę, zwijanie, filtrowanie po stronie walki, wyniku, przeciwniku i zapisanej nazwie własnej postaci. Domyślnie aktualna postać, można wybrać całe konto i historyczne nazwy. Statystyki tylko z pobranych raportów wybranego zakresu, bez oznaczonych walk Z; nie są pełnym rankingiem PvP. Brak trwałego ID postaci w starych raportach, nie zgadujemy tożsamości po zmianach nicku.
- Kartoteka: większy portret, sojusznik gdy potwierdzone członkostwo, zamknięcie do listy z poziomu PvP. Diagnostyka SQL na ASHEN potwierdziła brak RPC ashen_player_bio_get i ashen_player_bio_set, a nie pusty opis. Wyświetlamy adekwatny stan przy błędzie braku funkcji; baza bez zmian. Do wykonania osobna migracja opisu, publiczna nazwa/herb frakcji oraz publiczne osiągnięcia PvP ze zweryfikowanego źródła. Nie ujawniamy wyposażenia ani siły bojowej w kartotece.
- Raporty: zachowana perspektywa i istniejące zdarzenia. Wspólny nowy baner, kompaktowy znacznik testu Z, podsumowanie przyczyny gdy wynika z zapisanych PŻ, bilans i najmocniejsze trafienie gdy log liczbowo odpowiada licznikowi trafień, liczba ataków i suma zapisanych zakresów broni. Klikalny portret przeciwnika tylko gdy raport zawiera identyfikator; publiczne raporty bez tej akcji. Minimalizuj zamiast Schowaj. Osobne grafiki ataku i obrony, odwet, ranking, ochrona i balans pozostają do dalszej pracy.
- Testy Node: perspektywa ataku i obrony, zgodność PŻ, zakresy, starsze dane, filtry 26 raportów (w tym dwie postaci), strony, brak wyników, wykluczenie akcji profilu w raporcie publicznym; składnia JS. Nie wykonywano rzeczywistych ataków ani zmian w SQL. Do sprawdzenia wizualnego po synchronizacji i Ctrl+F5, oraz z zalogowanym kontem.

## 28.12.2026 — Build 281 V25.1 — kosmetyka PvP
- Po screenach 404–405: baner pokazuje cały kadr bez przycinania sylwetek i rozciągania; pozostaje zaakceptowana ilustracja. Przyciski Konto online, Szukaj w historii oraz paginacja korzystają ze wspólnej graficznej klasy PvP. Statystyki mają wąskie ramki readout-metal-v128 jak w Starciach. Informacja o sojuszniku i blokadzie ataku pod nazwą; Profil przy prawej krawędzi. Bez zmian mechaniki, historii, raportów i danych.
- Testy Node: regresja raportów, historii, uprawnień ataku, umiejscowienia statusu sojusznika, klas przycisków i odwołań do grafik przeszły. Assety istnieją w repozytorium (baner 1500×500). Środowisko testowe nie miało działającego Chromium, więc ostateczna ocena kadru i ramek po synchronizacji i Ctrl+F5.

## 28.12.2026 — Build 281 V25.2 — kadr PvP
- Po screenie 406 Marcin uznał sylwetki V25.1 za za małe. Powiększenie obrazu o 35% na komputerze (15% do 700 px), stałe proporcje, kotwica po prawej i środku w pionie, maska przy tekście jak poprzednio. W kadrze źródłowym 1500×500 mieści się zakres pionowy ok. 65–435 px, sylwetki ok. 105–418 px. Zmiana wyłącznie CSS nagłówka i cache arkusza. Bez zmian grafiki źródłowej, raportów, mechaniki i pozostałych paneli.
- Testy Node regresji i geometrii kadru. Ocena wyglądu po synchronizacji i Ctrl+F5; brak działającego Chromium.

## 28.12.2026 — Build 281 V25.3 — czytelność PvP
- Po akceptacji recenzji zewnętrznej: cztery kafelki Ataki, Obrony, Zwycięstwa, Skuteczność; bilans zwycięstw/porażek/remisów i ewentualnych nieznanych wyników. Statystyki obejmują dostępne raporty wybranej postaci lub całego konta, bez oznaczonych walk Test Z, niezależnie od filtrów listy. Skuteczność = zwycięstwa / wszystkie walki o znanym wyniku (łącznie z remisami); przy braku znanych wyników —. Nie jest to ranking.
- Domyślnie ukryte raporty Test Z; przełącznik z liczbą raportów testowych w zakresie, reset strony przy zmianie, większa kontrastowa etykieta. Nagłówek podaje liczbę pasujących raportów względem wszystkich raportów zakresu i (przy pojedynczej postaci) liczbę na koncie. Nazwa własnej postaci tylko przy całym koncie, zwarta lista. Brak identyfikacji aktualnej nazwy nie powoduje pokazania obcych raportów.
- Status konta: tryb lokalny, tryb podglądu (przypisanie/publikacja wymagane do ataku), PvP aktywne przy powiązanym slocie; gotowość do ataku nadal weryfikowana przez istniejący kod. Poziom przeciwnika z różnicą względem lokalnej postaci, bez zgadywania poziomu dla brakujących danych; sojusznicy bez przycisku ataku. Bez nowych zasad, siły bojowej, matchmakingu, zmian w Supabase ani silniku walki. Sparingi frakcyjne odłożone na później.
- Testy Node: regresja raportów, 26 raportów i paginacja, test przełącznika przez handler kliknięcia, bilans i filtry, brak znanego wyniku i pusta historia, 3 stany konta, poziomy oraz cache. Ocena wyglądu i działanie na prawdziwym koncie po synchronizacji i Ctrl+F5; brak działającego Chromium.

## 28.12.2026 — Build 281 V26 — Frakcje
- Po screenach 409–415 Marcin chce zachować budynki, rozważa układ Kryjówki i przyszłe rozszerzenie. Do oceny w grze wariant hybrydowy. Domyślne moduły 3×2 z osobnymi kadrami, przy poziomie 0 wyszarzony projekt poziomu 1. Przełącznik Widok osady zachowuje interaktywny plac i istniejące kotwice, podpisy nad grafikami. Baner i kadry wykorzystują compound.webp. Kolejne budynki wymagają definicji, grafik i obsługi serwera, panorama nadal dla sześciu.
- Osada, Członkowie, Skarbiec, Zarządzanie. Jedna karta kosztów, trzy premie z realnych poziomów, wspólny panel symulacji. Uzupełnij przygotowuje wpłatę jednego zasobu z limitem 5000. Akceptacja i synchronizacja jak dotąd. Skarbiec pokazuje pięć zasobów, wkład i filtry ostatnich 30 działań po 10 na stronę. Akcje członków zwinięte. Poziom online pochodzi z ashen_clan_state, rozbieżność 14/19 wymaga osobnego sprawdzenia danych. Bez zapisu do Supabase. Nowe role, herby i działanie kolejnych budynków odłożone.
- Testy Node obu widoków, podglądu 0–5, wpłat bez wysłania, paginacji, uprawnień, stanu offline i regresji PvP zaliczone. Do weryfikacji w przeglądarce układ, kadry, podpisy i konto online.

## 28.12.2026 — Build 281 V26.1 — otoczenie budynków frakcji
- Po screenach 416–418 Marcin zaakceptował modułową osadę. Panorama sześciu działek pozostaje w rozwijanych narzędziach testowych osady. Każdy budynek ma osobne tło WebP. Zachowano wszystkie dotychczasowe poziomy. Plac budowy pokazuje wyszarzoną, przyciemnioną sylwetkę poziomu 1 bez przezroczystości. Baner przedstawia bramę z wartownikami.
- Wyższa nawigacja, większe ikony zapasów i wyśrodkowane kolumny wkładu. Do 440 px budynki w jednej kolumnie. Kolejne budynki pozostają pomysłem do oceny. Bez zmian mechaniki i Supabase.
- Przeszły testy Node Frakcji i PvP, sprawdzenie plików WebP oraz reguł CSS. Do sprawdzenia wizualnego po synchronizacji na komputerze i telefonie. Brak lokalnej przeglądarki.

## 2026-12-29 — V26.2 — Osada frakcji
Kafelki sześciu budynków pokazują 30 pełnych scen WebP 960 × 480 w assets/faction/v262. Poziomy 1–5 mają odrębne ilustracje. Plac budowy korzysta z wyszarzonego i przyciemnionego poziomu 1. Panorama w narzędziach testowych nadal korzysta z dawnych warstw. Bez zmian mechaniki i Supabase.

## 2026-12-29 — Build 281 V26.3 — duży podgląd budynków
Pod siatką Osady, przed narzędziami testowymi, wyświetlamy pełny kadr wybranego budynku do 960 × 480 px. Kliknięcie kafelka przewija do ilustracji. Poziom 0 pozostaje wyszarzony. Symulacja aktualizuje obraz i pokazuje też rzeczywisty poziom. Bez zmian mechaniki i Supabase.
Testy Node Frakcji i PvP przeszły. Potwierdzono rozmiary 30 scen. Po synchronizacji sprawdzić przewijanie i wygląd na komputerze i telefonie.

## 2026-12-29 — Build 281 V26.4 — Podgląd osady na pełną szerokość
Marcin zatwierdził układ wzorowany na Kryjówce. Usunięto limit 974 px ramki podglądu, zachowano oryginalne kadry 2:1, nazwę i poziom umieszczono nad ilustracją, zaś opis, premie i koszty rozbudowy bezpośrednio pod nią, przed narzędziami testowymi. W symulacji opis i oznaczona premia dotyczą podglądanego poziomu, bez możliwości rozbudowy. Grafiki bez zmian, poziom 0 wyszarzony, mechanika i Supabase bez zmian. Testy Node Frakcji i PvP przeszły, w tym kolejność elementów i poziomy 0–5. Do weryfikacji wizualnej po synchronizacji na komputerze i telefonie.

## 2026-12-29 — Build 281 V26.5 — dopracowanie Frakcji
Marcin zaakceptował drobne poprawki po recenzji zewnętrznej. Każdy kafelek symulacji oznaczono złotą etykietą, aktywne premie pokazują w tym trybie wartości rzeczywiste i symulowane parami. W Skarbcu objaśniono saldo i historyczny wkład, komunikat o powiązaniu konta przeniesiono przed formularz, niezwiązana postać ma nieaktywne pola i akcje. Dostosowano zawijanie nagłówków tabeli i wielkość ikon. Członkowie pokazują opublikowany poziom; licznik oczekujących zaproszeń 0–10, przy limicie blokada. Zarządzanie podaje liczbę pozostałych członków i blokuje rozwiązanie frakcji. Poprawna pisownia nazw była już w kodzie; artefakt nagłówka i font do oceny wizualnej.
- Odczyt Supabase potwierdził dla SP 100 złomu wpłat, 90 wydane i 10 zapasu, kuchnia 1/5 (+2% PŻ), pozostałe 0/5, opublikowany poziom Mitrudil 14/Kowal 5, 2 członków, 0 zaproszeń. RPC ashen_clan_leave odrzuca rozwiązanie przez lidera, gdy liczba członków >1. Bez zmian bazy lub mechaniki.
- Narzędzia testowe osady pozostają zwinięte w wersji testowej; przed wydaniem dla graczy rozważyć przeniesienie do panelu narzędzi administracyjnych. Grafiki i pełny podgląd bez zmian.
- Testy Node Frakcji i PvP przeszły, porównania 0–5, blokady wpłat i zaproszeń, blokada opuszczenia przez lidera z członkami, reset i dotychczasowe widoki. Sprawdzić UI po synchronizacji na komputerze i telefonie.

## 2026-12-29 — Build 281 V27 — Ekspedycje, katalog i przygotowanie
Marcin zaakceptował przebudowę głównego ekranu. Zmienny nagłówek i 5 kart aktów wykorzystują istniejące krajobrazy Starć (bez nowych ilustracji). Akty III–V pozostają wyszarzone i niedostępne; odblokowanie zgodne z dotychczasową logiką serwera. Licznik unikalnych pokonanych bossów /30 i /6 na akt. Siatka sześciu kompaktowych kart, duży pełny portret wybranego dostępnego bossa i szczegóły obok, jedna akcja przygotowania. Zachowano grafiki każdego bossa, w tym ilustracje grup. Brak aktywnej ekspedycji to kompaktowy pasek. Większe okno przygotowania z portretem, terminem auto-startu i 5-minutową blokadą, parametrami drużyny, kosztami prywatnymi oraz rozdzieleniem premii stałych, płatnych i łącznych. Zasady pod ikoną informacji. Domyślna selekcja pierwszego dostępnego bossa. Bez zmian mechaniki, RPC, nagród i warunków rozbudowy.
- Test Node sprawdził wybór, odblokowanie, liczniki, termin, sumowanie premii i brak zasobów. Do sprawdzenia wizualnego po synchronizacji, również na telefonie.
- Następny etap: widok aktywnej ekspedycji i raporty. Odczyt danych SP wykazał 4 pokonanych unikalnych bossów, 12 odblokowanych; 21 zapisanych raportów (19 zwycięstw i 2 bez zwycięstwa), RPC zwraca maksymalnie 12 najnowszych i boolean victory, dlatego rozróżnienie remisu i porażki wymaga osobnego sprawdzenia. Nie zmieniano danych.

## 2026-12-29 — Build 281 V27.1 — poprawki po zrzutach Ekspedycji
Marcin zaakceptował dalsze poprawki V27. Powiększono portrety w kafelkach do 42% szerokości, usunięto powtórzenie nazwy aktu, w przygotowaniu zachowano pełny naturalny kadr, poprawiono kontrast blokowanych opcji i wielkość ikon. Wyświetlamy faktyczne 1–5 graczy; min_players=2 dla pierwszych bossów to informacja o zalecanym składzie, nie blokada — tworzenie, gotowość i snapshot serwera dopuszczają 1 osobę (są też rzeczywiste jednoosobowe zwycięstwa). Bez zmian warunków walki.
- Historia: nowy wyłącznie odczytowy RPC ashen_expedition_history_v271 (SQL 021 w multiplayer/supabase), z helperem w osobnym prywatnym schemacie, filtrem aktualnej frakcji ustalanej przez auth.uid(), zablokowany dla anon i bez przyznawania bezpośredniego odczytu tabel. Zwraca 10 podsumowań na stronę, całkowity i filtrowany licznik, liczbę uczestników, wynik, udział oraz bilans każdego bossa. Pełny raport nadal wyłącznie dla historycznych uczestników według istniejącego RPC; pozostałe wpisy pokazują tylko podsumowanie. Nieustalony wynik legacy nie jest automatycznie porażką. Przy braku RPC pozostają ostatnie raporty, z wyraźnym oznaczeniem ograniczenia.
- SQL zaaplikowany i zweryfikowany odczytem w roli authenticated: SP 21 raportów, strony 10/10/1, 19 zwycięstw, 2 porażki, 0 remisów, własne 20/pozostałe 1 dla lidera; filtr porażek bossa 2 = 1. Konto spoza frakcji = 0, anon bez execute, brak dostępu do tabel. Audyt bezpieczeństwa nie zgłosił nowych funkcji. Żadnych zmian zapisów, mechaniki, nagród i istniejącego RPC raportu.
- Testy Node V27, V27.1, Frakcji i PvP. Do weryfikacji wizualnej po synchronizacji, szczególnie przewijanie, czytelność i szerokość okna przygotowania. Następny etap: aktywne ekspedycje i pełne raporty.


## 2026-12-29 — Build 281 V27.2 — aktywna ekspedycja
- Test na żywo #51 Strażnik Bunkra: Mitrudil 19 utworzył, zaprosił Kowala 5, Kowal przyjął, skład 2/5 i suma poziomów 24/100. Premie kuchni +2% PŻ, prowiant +4%, łącznie +6%. Potwierdzenie gotowości zamknęło rekrutację bez zmiany startu 16:00 i blokady 15:55. Zrzuty 441–444. Rozstrzygnięcie jeszcze niepotwierdzone.
- Na podstawie zrzutów: obramowany pełny portret bossa, większa nazwa, żywy licznik, trzy etapy, osobne paski liczebności i poziomów, większe portrety wszystkich uczestników i nieobsadzone miejsca, kompaktowa rekrutacja przy braku zgłoszeń, premie i ikony zasobów. Status jednoznacznie pokazuje zamknięcie rekrutacji; znika nieaktywna akcja. Zmiana tekstu na Zakończ rekrutację wyłącznie w standardowym wariancie. Specjalne skrócenie testowe nadal istnieje. Zegar nie przebudowuje ekranu co sekundę; jednokrotny redraw w zmianie fazy. Migawka gotowa/zablokowana wyłącznie według serwera, nie na podstawie zegara. Usunięto zbędny komunikat o taktyce przy jednym przeciwniku. Bez modyfikacji RPC, walki, limitów, zapisów, terminu lub nagród.
- Testy Node V27.2: organizator, uczestnik, zaproszony, 2/5, 24/100, premie, zamknięcie rekrutacji, granice czasu, status migawki, brak mutacji. Regresje V27, V27.1, Frakcji i PvP przeszły. Do oceny w grze na obu kontach.
- Synchronizacja: na Mitrudilu rzeczywiste różnice postępu (XP 1414/293, 165/160 przedmiotów), na Kowalu 39 różnic wyłącznie w metryce jakości wyposażenia i lastRegen, zgodnych z migracją 0.6. Użytkownik przywrócił możliwość tworzenia i dołączania po ręcznym porównaniu. Automatyczna migracja i bezpieczne wznowienie wiązania to osobny kolejny etap; nie zmieniać zabezpieczenia konfliktów.


## 2026-12-29 — Build 281 V27.3 — odzyskiwanie migawki i bezpieczna synchronizacja
- Diagnoza #51: płatne wsparcie zwiększyło rewizję zapisu Mitrudila do 211, profil bojowy pozostał 210; Kowal miał zgodne rewizje 16/16. Brak gotowej migawki uniemożliwił rozstrzygnięcie o 16:00 i utrzymywał blokadę. Marcin zaakceptował naprawę i anulowanie techniczne.
- SQL 022 zastosowany w Supabase: tworzenie płatnej ekspedycji atomowo przenosi rewizję wcześniej zgodnego profilu, bo zmieniają się tylko zasoby. Jeśli profil niezgodny, transakcja tworzenia/płatności wycofuje się. Po terminie bez gotowej migawki harmonogram anuluje technicznie, odblokowuje sprzęt, zwraca jednorazowo koszt prywatny do chmury, wysyła wiadomości uczestnikom; bez walki, porażki, nagród i zmiany rozstrzygania poprawnych migawek. Helper prywatny, bez execute dla anon/authenticated. Test SQL w wycofanej subtransakcji: płatność, rewizja, anulowanie przed terminem odrzucone, po terminie refund, idempotencja, brak nagród; audyt bez nowych ostrzeżeń helpera.
- #51 faktycznie anulowana przez harmonogram, zwrot 20 żywności i 12 wody (saldo 19799/19867, chmura rew. 212), 2 wiadomości, 0 nagród, 0 aktywnych blokad. Lokalny zapis pozostawiono bez zmian; przed następną grą porównać, zabezpieczyć obie kopie i pobrać chmurę tylko jeśli różnice ograniczają się do zwrotu i regeneracji.
- Klient: po potwierdzeniu profilu wstrzymuje autosave, tworzy ekspedycję, lustrzanie odejmuje koszt, sprawdza pełną zgodność zapisu z chmurą i wiąże nową rewizję, potem wznawia autosave. Przy niezgodności nie ponawia płatności. W odzyskiwaniu powiązania rozpoznaje wyłącznie deterministyczną migrację metryki jakości 0.5→0.6 z zachowaniem identycznego UID, kolejności i wszystkich pozostałych pól (dotychczasowy wyjątek pełnej energii/lastRegen). Zapis migracji CAS z profilem bojowym; realne różnice pozostają blokowane. Wiadomość o anulowaniu jest informacją, nie raportem; po terminie nie sugerujemy ręcznej synchronizacji w celu spóźnionego rozstrzygnięcia.
- Testy Node V27.3, V27.2, V27.1, V27, Frakcji i PvP przeszły. Nie rozegrano jeszcze nowej ekspedycji end-to-end na żywo; sprawdzić po publikacji klienta i wyrównaniu zapisu. Brak zmiany grafik, balansu lub terminów walki.


## 2026-12-29 — Build 281 V28 — Kryjówka: nieinwazyjny podgląd poziomów
- Marcin przesłał zrzuty 447–450; rzeczywiste pomieszczenia na poziomie 5, potrzebny podgląd niższych poziomów bez zmiany zapisu, analogiczny do Frakcji. Wszystko 1–5 i osobne przyciski −/+ każdego pokoju. Narzędzia zwinięte domyślnie, między siatką a pełnym podglądem, etykiety Symulacja na kartach, rzeczywisty i podglądowy poziom oraz premie w szczegółach, koszt katalogowy kolejnego poziomu. Reset symulacji do rzeczywistych poziomów; brak możliwości rozbudowy w symulacji, brak zapisów i zmian bonifikacji. Stan tylko w pamięci, reset przy zmianie obiektu postaci. Dotychczasowe narzędzia modyfikujące zapis pozostają oddzielnie w Laboratorium.
- Ujednolicono metaliczne ramki i przyciski za pomocą istniejących assetów, zachowano oryginalny kadr 16:9 i pełną szerokość dużej sceny, wybór kafelka przewija do podglądu. Usunięto szarą imitację przekroju i niepotrzebne techniczne opisy, pozostawiono sekcję kopii bezpieczeństwa i nawigację kontekstową. Poziom schronu 2 nadal zapowiedź sześciu pomieszczeń, bez nowych mechanik lub grafik. Nie zmieniano formuł, kosztów ani warunków zakupu. Testy Node: wszystkie 30 ścieżek, 1–5, rzeczywiste poziomy/odblokowania/zasoby/premie niezmienione, reset, izolacja między postaciami, blokada realnego zakupu podczas symulacji, regresje PvP, Frakcji i Ekspedycji. Do weryfikacji wizualnej na żywej stronie z oryginalnymi grafikami.
- Ekspedycja #53 utworzona na Strażnika Bunkra z prowiantem, skład Mitrudil 19 i Kowal 5, rekrutacja zamknięta; start 22:00, blokada 21:55. Odczyt serwera: zgodne rewizje 216/216 i 16/16, gotowe aktualne profile. Brak 20 żywności i 12 wody względem oczekiwanego salda; logi wskazują trzy udane zapisy przed jedynym utworzeniem #53, Marcin potwierdził brak innych wydatków i że nie użył przycisku „Pobierz z chmury”. Prawdopodobnie nadpisano wcześniejszy zwrot #51 starszym zapisem lokalnym, nie potwierdzono podwójnego pobrania opłaty przez RPC. Po rozstrzygnięciu #53 wyrównać brakujący zwrot i opracować mechanizm chroniący rozliczenia serwerowe przed ręcznym nadpisaniem. W V28 brak zmian w Supabase/ekspedycji.

## 2026-12-29 — Build 281 V28.1 — Kryjówka: nagłówek i układ
- Po zrzutach 451–453 Marcin zaakceptował dopracowanie interfejsu. Dedykowany panoramiczny baner Schronu 17 (1500 × 500 WebP, oryginalna ilustracja korytarza), cienka metalowa ramka, nazwy Poziom I i II. Pełny podgląd pomieszczenia bezpośrednio pod kafelkami, zwijane narzędzia testowe pod opisem podglądu; zachowane kontrolki 1–5, bez zmiany mechaniki. Panel Zapis i bezpieczeństwo przeniesiony do górnego Profilu, dotyczy aktywnego slotu. Zachowano dotychczasowe handlery eksportu, importu, przywracania i resetu z potwierdzeniem oraz kopią. Konto online pozostaje osobno.
- Nie zmieniano grafik 30 pokoi, kosztów, premii, zapisów ani Supabase. Poziom II nadal zapowiedź: Centrum łączności, Zbrojownia, Laboratorium Anomalii, Hydroponika, Centrum dowodzenia, Elektrownia. Osobny projekt mechanik i grafik odłożony do kolejnego etapu.
- Testy Node: obecność baneru i nowego układu, wszystkie cztery operacje zapisu dostępne w Profilu, brak w Kryjówce, regresje V28 i pozostałe V27.x, Frakcje, PvP. Ocena kadru i responsywności po synchronizacji i Ctrl+F5, bez wykonywania faktycznego resetu lub importu postaci testowej.

## 2026-12-29 — Build 281 V28.2 — Centrum łączności, katalog wizualny poziomu II
- Marcin zaakceptował wszystkie pięć indywidualnych scen: 1 odbiornik na drewnianym stole, 2 rozbudowany nasłuch analogowy, 3 pierwsze ekrany analizy cyfrowej, 4 profesjonalne stanowisko i odnowione wnętrze, 5 kompletna stacja z dwoma stanowiskami i panoramicznymi ekranami. Zachowano architekturę, perspektywę i proporcje. Assety WebP 1439 × 810 w assets/bunker/rooms/communications-level1…5.webp.
- Po kliknięciu Poziom II wyświetlamy jeden dostępny podgląd i pięć zapowiedzi. Karta Centrum łączności i duży podgląd z przyciskami 1–5 aktualizują się razem, opis funkcji jawnie oznaczony jako plan. Podgląd osobno w pamięci, reset przy zmianie obiektu postaci, żadnego nowego rzeczywistego pokoju w BUNKER_ROOMS ani wpływu na zapis, odblokowania, premie, materiały i Supabase. Nie zmienia też symulacji poziomu I.
- Kierunek (propozycje mechanik, NIE wdrożone): I przetrwanie; II rozwój i specjalizacja. Łączność: lokalny nasłuch, prośby/zlecenia, zakodowane transmisje, odległe sygnały, rzadkie zdarzenia. Zbrojownia: zaawansowane modyfikacje uzbrojenia; Laboratorium Anomalii: badania artefaktów; Hydroponika: żywność/woda; Centrum dowodzenia: rozpoznanie i planowanie; Elektrownia: zasilanie modułów. Każdy po pięć indywidualnych pełnych ilustracji. Kolejna Zbrojownia; kosztów, odblokowań ani balansu nie ustalono.
- Testy Node V28.2 obejmują 5 poziomów, 5 nieaktywnych kafelków, izolację od realnych statystyk i symulacji poziomu I, odrzucenie poziomu 6 i niedostępnego pomieszczenia, izolację profili. Regresje poprzednich ekranów przeszły. Ocena układu i kadrów po synchronizacji i Ctrl+F5.


## 2026-12-29 — Build 281 V28.3 — Zbrojownia, katalog wizualny poziomu II
- Marcin zaakceptował pięć oddzielnych scen: 1 prowizoryczny stojak, 2 poprawiona wersja z widocznym uzbrojeniem zamiast magazynu, 3 podświetlone regały i stanowisko przygotowania, 4 renowacja architektury, 5 kompletna zbrojownia z centralną wyspą. Zatwierdzony kierunek: odrębna tożsamość od Magazynu i Warsztatu, zachowana perspektywa. Grafiki WebP 1439 × 810 w assets/bunker/rooms/armory-level1…5.webp.
- Dwa dostępne podglądy, cztery zapowiedzi; niezależne poziomy obu modułów, podgląd bez odblokowań, kosztów, premii i zapisu. Robocze opisy: przygotowanie, proste modyfikacje, specjalizacja, zaawansowane i unikatowe modyfikacje. Nie są zatwierdzonymi mechanikami ani balansem, nie zwiększają limitu ulepszeń Warsztatu (+1…+5). Zbrojownia klanowa to odrębny plan.
- Testy Node: 10 ścieżek grafik, niezależność poziomów, reset przy zmianie postaci, blokada nieaktywnych modułów i zakupu, brak mutacji zapisu. Ocena kadrów i responsywności po synchronizacji i Ctrl+F5. Kolejno Laboratorium Anomalii.


## 2026-12-30 — Build 281 V28.4 — Laboratorium Anomalii, katalog wizualny poziomu II
- Marcin zaakceptował komplet pięciu osobnych scen, 1439 × 810 WebP w assets/bunker/rooms/anomalyLab-level1…5.webp. Od poziomu 3 sceny wykorzystują oryginalne referencje: Okruch Dalszego Wzroku, Żar Bez Płomienia, Kompas Popiołu, Węzeł Oporu, Krąg Nieruchomego Czasu, Łza Burzowego Serca, Serce Schronienia. Poziomy 1–2 zachowane bez zmian.
- Trzy gotowe podglądy i trzy nieaktywne zapowiedzi, niezależne przełączanie 1–5. Robocze opisy: obserwacja, analiza właściwości, pomiary energii, porównanie rezonansu, zaawansowane badania. Nie wdrażano nowych mechanik, parametrów, odblokowań, kosztów ani zmian w systemie rodzin/rezonansu, zapisach lub Supabase.
- Marcin polecił bardziej różnicować pomieszczenia: od Hydroponiki odrębna geometria, położenie i wygląd drzwi, inny kadr, bez kopiowania układu poprzednich modułów. W obrębie jednego modułu zachować spójną ciągłość architektury 1–5.
- Testy Node: 15 ścieżek grafik, niezależność poziomów, reset przy zmianie postaci, blokada nieaktywnych modułów i zakupu, brak mutacji zapisu. Regresje poprzednich ekranów sprawdzone. Ocena kadrów i responsywności po synchronizacji i Ctrl+F5. Kolejno Hydroponika.


## 2026-12-30 — Build 281 V28.5 — Hydroponika, katalog wizualny poziomu II
- Marcin zaakceptował pięć oddzielnych scen, w tym poprawiony poziom 4 z niskimi stołami uprawowymi wzdłuż środka hali, zachowanymi na poziomie 5. Odrębna geometria: długa hala z łukowym stropem i drzwiami w głębi po prawej. WebP 1439 × 810 w assets/bunker/rooms/hydroponics-level1…5.webp.
- Cztery gotowe podglądy, dwie zapowiedzi; niezależne poziomy 1–5. Robocze opisy: prowizoryczne uprawy, obieg wody, zróżnicowane uprawy i filtracja, rozbudowana hala, zautomatyzowane gospodarstwo. Nie ustalono wydajności, kosztów, odblokowań ani mechanik produkcji. Brak zmian w premiach, zapisach i Supabase.
- Testy Node: 20 ścieżek grafik, niezależność poziomów, reset po zmianie postaci, odrzucenie niedostępnych modułów oraz zakupu, brak mutacji zapisu. Regresje poprzednich ekranów sprawdzone. Ocena kadrów i responsywności po synchronizacji i Ctrl+F5. Kolejno Centrum dowodzenia: odrębna geometria i funkcja od Centrum łączności (planowanie, mapy, rozpoznanie).


## 2026-12-30 — Build 281 V28.6 — Centrum dowodzenia, katalog wizualny poziomu II
- Marcin zaakceptował pięć oddzielnych scen: od drewnianego stołu z mapą przez rozbudowaną kartografię, cyfrowe stanowisko i zmodernizowany stół do pełnego cyfrowego stołu z wizualizacją 3D Pustkowi. Odrębna architektura: szerokie pomieszczenie, płaskie belki, podwójne drzwi po prawej. WebP 1439 × 810 w assets/bunker/rooms/command-level1…5.webp.
- Pięć gotowych podglądów, jedna zapowiedź; niezależne poziomy 1–5. Robocze opisy: planowanie wypraw, kartografia, analiza terenu, zaawansowane rozpoznanie, centrum strategiczne. Centrum dowodzenia używa informacji, a Centrum łączności je pozyskuje. Funkcje, koszty, wymagania i balans pozostają do ustalenia. Brak zmian w mechanikach, premiach, zapisach i Supabase.
- Testy Node: 25 ścieżek grafik, niezależność poziomów, reset po zmianie postaci, odrzucenie niedostępnego modułu oraz zakupu, brak mutacji zapisu. Regresje poprzednich ekranów sprawdzone. Ocena kadrów i responsywności po synchronizacji i Ctrl+F5. Kolejno Elektrownia, odrębna wysoka hala techniczna.


## 2026-12-30 — Build 281 V28.7 — Elektrownia, kompletny katalog wizualny poziomu II
- Marcin zaakceptował pięć oddzielnych scen Elektrowni: od odzyskanego generatora, przez rozbudowę akumulatorów i rozdzielni, cyfrowe sterowanie oraz przeszkloną antresolę, po w pełni odnowioną profesjonalną stację energetyczną. Odrębna wysoka hala ze schodami, antresolą i drzwiami pod nią. WebP 1439 × 810 w assets/bunker/rooms/power-level1…5.webp.
- Sześć gotowych podglądów po pięć poziomów, brak pustych kafelków. Niezależne przełączanie, duża ilustracja, robocze opisy planowanej funkcji. Poziom II pozostaje zablokowany dla gry; brak zmiany rzeczywistych mechanik, zakupu, odblokowań, premii, zapisów i Supabase.
- Testy Node: 30 ścieżek grafik planowanych modułów, niezależność poziomów, reset po zmianie postaci, odrzucenie niewłaściwego identyfikatora i zakupu, brak mutacji zapisu; regresje poprzednich ekranów sprawdzone. Ocena kadrów i responsywności po synchronizacji i Ctrl+F5. Kolejno osobne ustalenie mechanik, progów odblokowania, kosztów i balansu Poziomu II.


## 2026-12-30 — Build 281 V28.8 — zgodność importu starych zapisów
- Błąd „Nieprawidłowy przedmiot w pliku zapisu” przy pobieraniu chmury Mitrudila po wyrównaniu zwrotu #51. Odczyt zapisu wykazał dwa dawne egzemplarze ID baton, nieobecne w aktualnym katalogu i niezałożone, bez powiązania z presetami/artefaktami. Pozostałe identyfikatory rozpoznane.
- Decyzja techniczna: wąska lista dopuszczonych dawnych ID wyłącznie w walidatorze importu. Zachować rekordy, UID, jakość i pozostałe dane; nie przywracać przedmiotu do łupów ani statystyk. Nieznane ID poza listą i wadliwe zapisy pozostają odrzucane. Walidacja przed zapisem jest zachowana. Bez zmian bazy, zwrotów, mechanik i katalogu.
- Test save-import-v288: 165 rekordów w syntetycznym zapisie (w tym 2 baton), brak zmian przez walidator, odrzucenie nieznanych ID, zduplikowanych UID i wadliwej jakości/ulepszenia, kolejność walidacji przed zapisem w ścieżce chmury. Test ręczny w przeglądarce do wykonania po synchronizacji.


## 2026-12-30 — Build 281 V29 — Warsztat Wędrowca
- Marcin zaakceptował ujednolicenie interfejsu i zasad. Jeden nagłówek z istniejącą grafiką pomieszczenia dla rzeczywistego poziomu, aktualny limit i rabat. Katalog po lewej, stanowisko po prawej, większa ikona z istniejącym modalem przedmiotu, ikony surowców, potrzeba/posiadasz, bez powielania oznaczeń +n. Na węższych ekranach kolumny jedna pod drugą.
- Sortowanie: najpierw założone możliwe do ulepszenia, następnie pozostałe możliwe; filtry typu, jakości, poziomu i założenia; aktualny licznik, zachowanie wyboru i przewijania przy odświeżeniu, wybór pierwszego pasującego gdy poprzedni został odfiltrowany, pusty stan bez pasujących.
- Wspólny rabat poziomu modułu: 2/5/10/15/20%, kredyty i materiały, bez rdzeni; wyświetlany także w Kryjówce. Faktyczna blokada ulepszenia ponad poziomem modułu sprawdzana przed potwierdzeniem i bezpośrednio przed pobraniem kosztu, także dla zmiany kosztu lub sprzętu między tymi etapami. Nie obniża istniejących ulepszeń, nie zmienia jakości, nie ma ryzyka zniszczenia. Nie zmieniono bazowych receptur ani zasad blokady sprzętu.
- Kalkulator od poziomu 3 sumuje faktyczne receptury pojedynczych kroków z ich zaokrągleniami; nie kupuje ani nie modyfikuje zapisu. Cel ponad poziomem Warsztatu jest szacunkiem według obecnego rabatu i nie obejmuje kosztów pomieszczenia; prawdziwe dalsze rabaty zależą od rozbudowy. Wartości robocze, docelowy balans później.
- Node: składnia oraz dziewięć plików testów regresji przeszło, w tym workshop-v29 (poziomy i rabaty, blokady, starsze przedmioty, niezmienność przy odrzuceniu, zakup, kalkulator i filtry). Pełny test graficzny w przeglądarce do wykonania po synchronizacji: lokalnie brak binarium Chromium. Żadnej zmiany Supabase, chmury, zapisów ani assetów.


## 2026-12-30 — Build 281 V29.1 — ostatnie poprawki Warsztatu
- Po zrzutach Marcina V29 zaakceptowano trzy drobne poprawki: cienkie ramki wierszy katalogu, złota ramka aktywnego przedmiotu, mocniejsze nagłówki sekcji w stylu Frakcji/Ekspedycji, a także przewidywane statystyki przy wybranym celu kalkulatora.
- Podgląd używa statsOf dla rzeczywistego przedmiotu i kopii z wybranym ulepszeniem; dla broni obrażenia min./maks., dla pozostałego wyposażenia pancerz. Przy zmianie celu aktualizuje się razem z sumą kosztów, bez zakupu lub zmiany zapisu. Brak zmian receptur, zasad rozbudowy i balansu.
- Testy regresji Node: dziewięć plików, w tym aktualizacja workshop-v29 (broń/pancerz, cel, błędny cel, blokada poziomu kalkulatora, brak mutacji, kontrola CSS). Pełny test wyglądu po synchronizacji w grze; następnie Magazyn.


## 2026-12-30 — Ponowny przegląd Ekspedycji i Kryjówki (dokumentacja, build V29.1)
- Marcin zaakceptował zapisanie rekomendacji Ekspedycji jako backlogu. W kodzie tytuł RAPORT EKSPEDYCJI FRAKCYJNEJ jest poprawny, ewentualne zniekształcenie wizualne do zbadania. #53: 622+274=896, 4/900 PŻ wroga; 11+92=103/548 PŻ drużyny, remis zgodny z regułą 12 rund. Nie zmieniać wyniku. 4/30 = unikalni bossowie frakcji; wpis „Pozostała ekspedycja” oznacza brak udziału aktualnej postaci, nie walkę solo/nieudaną synchronizację. Zmienić etykiety na „Bez Twojego udziału” i „Dostępny uczestnikom”, bez zmiany uprawnień. Prowiant 20 żywności/12 wody opłaca organizator; na kuchni 1 stałe +2% i dodatkowe +4% PŻ. Lista zadań w sekcji 10, bez zmian kodu/DB.
- Kryjówka: aktualny kod ma scrollIntoView po wyborze pokoju w obu widokach i skróty do Magazynu, Warsztatu, Towarzyszy, Transportu oraz Postaci na dole prawdziwego widoku I. Proponować poprawienie ergonomii, nie dublowanie tych funkcji. Poziom II to 30 grafik, nie postęp; opisy etapów są robocze, nie obietnicą aktywnej mechaniki. Obecne ROOM_BONUSES na 5: Sypialnia +12% PD zwykłych wypraw, Magazyn +40% materiałów przy rozkładaniu, Warsztat +5 i −20% kosztów kredytów/materiałów poza rdzeniami, Legowisko +10% efektu aktywnego towarzysza, Garaż −10% czasu zwykłych wypraw, Ambulatorium +10% maks. PŻ. Nie sumować różnych statystyk; przyszły pasek z rzeczywistych wartości, podgląd osobno.
- Przypomnienie decyzji zapisanych w przekazaniu (30.12): zaakceptowano robocze odblokowanie II piętra od poziomu postaci 20, Elektrownia pierwsza, pozostali według wyboru, etapy 20/30/40/50/60, bez konieczności ukończenia I. Stała moc 5/10/15/20/25, popyt = suma poziomów pięciu pozostałych modułów, bez paliwa, wydawania mocy ani dziennego utrzymania. Hydroponika/produkcja offline z limitem 72 h i Laboratorium zaakceptowane kierunkowo, Zbrojownia wstępna. To nie są wdrożone mechaniki. Ceny i progi do balansu. Poziom I ma pasywne premie i jednorazowe koszty rozbudowy. Bez zmian mechaniki, builda i zapisów.


## 2026-12-30 — Korekta decyzji Kryjówki: odkrywanie ilustracji i próg II piętra
- Marcin odrzucił ogólnodostępny wizualny podgląd 1–5 i tabelę wszystkich przyszłych bonusów. Gracz ma zobaczyć wyszarzoną scenę 1 przed budową, po budowie tylko rzeczywistą scenę aktualnego etapu; rozwój pozostaje niespodzianką. Informacja: aktywna premia oraz premia następnego etapu (koszt/wymagania jak dotąd), przy maksymalnym poziomie status maksimum. Symulator zostaje w narzędziach testowych, nie dla graczy. Nie przenosić tej decyzji automatycznie na inne zakładki bez akceptacji.
- Przykład użytkownika: zamiana końcówki zamek1 na zamek2 w URL. Sama losowa nazwa pliku, schowanie elementu UI lub przeniesienie przycisku nie zabezpiecza obrazów. Obecny testowy GitHub Pages i ścieżki room-levelN.webp są publicznie dostępne; w wydaniu docelowym nie dostarczać przyszłych obrazów ani ich wykazu do klienta. Oddzielić zasoby testowe od publicznych, prywatny magazyn i backend sprawdzający odblokowany poziom uwierzytelnionej postaci, krótkotrwały podpisany URL albo autoryzowany odczyt. Wcześniej upublicznione obrazy mogą pozostać w kopiach; brak gwarancji przeciw udostępnianiu przez graczy, którzy legalnie odblokowali etap. Offline wyłącznie już dostępne grafiki z cache, ustalić szczegóły infrastruktury/autoryzacji przed produkcją. To plan techniczny, jeszcze nie wdrożony.
- Zamiast otwarcia II piętra jedynie poziomem postaci, obowiązkowy rozwój każdego z sześciu pomieszczeń I do wspólnego progu, roboczo 3/5; porównać 2/5, 3/5, 4/5 podczas balansu. Wcześniejszy roboczy próg postaci 20 nie jest samodzielnym warunkiem, rozstrzygnąć czy pozostanie jako dodatkowy. Nie wymagać wszystkich 5/5. Elektrownia jako pierwsza, później wybór pozostałych pomieszczeń i stała moc pozostają bez zmian. Z obecnego ROOM_COSTS, kumulatywnie od poziomu 1 dla 6 modułów: do 2 — poziom postaci co najmniej 8, 2130 kredytów, 895 złomu; do 3 — poziom 18, 10680 kredytów, 3515 złomu; do 4 — poziom 28, 31530 kredytów, 9205 złomu, wszystkie dodatkowo materiały tematyczne. To obecne ceny, nie końcowy balans. Próg 3 naturalnie zbiega się z wcześniejszym 20, bez zatwierdzania liczby. Bez zmian kodu, builda, assetów i zapisów.


## 2026-12-30 — Build 281 V30 — zatwierdzony przegląd przed Magazynem
- Marcin zaakceptował wdrożenie rekomendacji z ponownej analizy Ekspedycji, Kryjówki i Warsztatu. Frakcje już poprawione V26.x, bez ponownej zmiany. Zaktualizowano cache JS/CSS.
- Ekspedycje: etykiety Bez Twojego udziału/Dostępny uczestnikom, reset filtrów, filtr bossów, większe paski PŻ i cele kliknięcia rund, wkład obrażeń w procentach (remis liderów możliwy, bez nagród lub zmiany wyniku), powrót na górę, następny dostępny raport na tej samej stronie archiwum. Podgląd puli PD/kredytów/złomu, zwykłych łupów i obecnie aktywnych unikatów tylko wybranego odblokowanego bossa, wartości z odczytu definicji funkcji ashen_expedition_award_victory w Supabase 30.12 (SELECT), bez zmian bazy; nowe projektowane unikaty nie są jeszcze w puli. Nie ujawniamy szans; prawa do raportów, wynik #53 i nagrody bez zmian.
- Kryjówka: zwykły widok I tylko rzeczywiste grafiki i aktywna/następna premia, II nieodblokowane szare sceny etapu 1; przycisk Wróć do pomieszczeń, zwijana lista rzeczywistych premii, istniejące skróty. Symulator dostępny przez Narzędzia testowe > Otwórz symulator Kryjówki, oddzielny stan pamięci powiązany z aktywnym obiektem postaci, wyłączenie/reset, bez zapisu. Brak wdrożenia nowych poziomów/bonusów II i nieustalonego progu. W publicznym buildzie nadal koniecznie przenieść przyszłe grafiki z publicznego hostingu do prywatnego magazynu z kontrolą serwerową; samo UI NIE chroni URL. Nie zmieniano grafik.
- Warsztat: rzeczywisty slot według UID w state.equip (nie tylko typ bazowy), kategorii akcesoriów niezałożonych bez numeru, odznaka Założony, statystyki i zajętość gniazd. Rabat pokazany przed/po (kredyty/materiały, bez rdzeni), niezależny filtr dostępności następnego etapu. Plan od poziomu 3 pozwala na zakup do rzeczywistego limitu, jedna potwierdzana operacja sumująca dokładnie wszystkie receptury; kontrola blokady, kosztów, UID, stanu przedmiotu i poziomu Warsztatu przed i po potwierdzeniu, jedno zapisanie, cofnięcie kosztów i ulepszenia przy błędzie zapisu lokalnego. Brak zmian receptur, jakości, setów, rezonansu, balansu i danych użytkownika.
- Testy Node: dziewięć plików regresji, w tym normalny/testowy widok bez mutacji, 30 grafik w trybie testowym, nowy filtr raportów/bossów and reset, syntetyczny raport #53 z sumami PŻ i procentem wkładu, seryjny zakup, odmowy i rollback przy błędzie zapisu. Brak testu wizualnego w prawdziwej przeglądarce i testu online na realnej postaci. Po synchronizacji i Ctrl+F5 sprawdzić trzy zakładki; następnie Magazyn. Nie zmieniano Supabase ani zapisów postaci.


## 2026-12-30 — Build 281 V31 — Magazyn Schronu 17
- Marcin zaakceptował uproszczenie ekranu po analizie trzech zrzutów. Nagłówek na wzór Warsztatu pokazuje rzeczywisty poziom pomieszczenia, jego istniejącą scenę 1–5 i rzeczywistą premię do rozkładania (+0/10/20/30/40%). Zasady handlu i odzysku przeniesione pod przycisk i; usunięto puste pole, powtórzenia i ogólnikowe opisy.
- Zachowano wszystkie 11 ilustracji oraz metalowe ramki. Dwie większe karty rdzeni i schematów; jedna grupa sześciu materiałów technicznych/użytkowych, trzy zasoby bytowe; na szerokim ekranie 3 kolumny zwykłych kart, na węższym 2 lub 1. Karty specjalne zachowują opis przeznaczenia.
- Artefakty: licznik posiadanych, osadzonych i wolnych z tego samego state.artifactStock, bez powielania listy. Przeglądaj artefakty prowadzi do istniejącego Ekwipunku z filtrem wszystkich artefaktów, resetuje kryteria widoku (nie dane) i przewija do filtrów poza samouczkiem. Zachowano reguły dostępu; brak operacji na przedmiotach. Usunięto nieużywaną funkcję listy Magazynu, rezonans nadal w Ekwipunku.
- Nie wprowadzano limitów pojemności, nowych kosztów, zmian odzysku, balansowania, zapisów ani Supabase. Docelowy prywatny magazyn grafik etapów nadal do wdrożenia.
- Node: 10 plików regresji przeszło, w tym storage-v31 (5 poziomów i premii, wszystkie 11 zasobów, liczniki, reset filtrów, brak mutacji, kontrola ścieżki obsługi i CSS). Pięć istniejących grafik pomieszczenia 1–5 potwierdzono w repozytorium. Ocena kadrów, realnego przewijania i responsywności w przeglądarce do wykonania po synchronizacji i Ctrl+F5 (brak binarium Chromium). Następnie Handlarze.


## 2026-12-30 — Build 281 V31.1 — końcowe poprawki Magazynu po recenzji
- Marcin zaakceptował pięć poprawek bez przebudowy układu V31: większy (13 px), jaśniejszy i krótszy opis rdzeni/schematów, pełne nazwy zasobów w podpowiedziach górnego paska (Części mechaniczne, Czysta woda, Zaopatrzenie medyczne, Rdzenie technologiczne i Schematy przedwojenne), zachowując skróty HUD.
- Liczniki artefaktów mają wyjaśnienia po najechaniu, również dostępne przez istniejący panel informacji dla urządzeń dotykowych. Osadzone obejmują egzemplarze w niezałożonym sprzęcie; do rezonansu liczą się tylko osadzone w aktualnie założonych przedmiotach. Nie zmieniono liczenia ani danych.
- Przy sekcji Materiały skrót Przejdź do Warsztatu, korzystający ze standardowej nawigacji i widoczny wyłącznie po dopuszczeniu przez tutorialPageAllowed. Nie pomija odblokowań fabularnych.
- Schematy: opis jasno wskazuje przyszłe receptury tworzenia wyposażenia i brak obecnego wykorzystania. Inspekcja kodu klienta: zdobywane na wyprawie i kupowane u handlarza czarnorynkowego od poziomu 3; decyzję o tej ofercie odłożyć do analizy Handlarzy. Nie zmieniać licznika, zakupów ani wprowadzać craftingu bez osobnej decyzji. Rdzenie już służą zaawansowanym ulepszeniom, materiały rozbudowie i ulepszaniu.
- Potwierdzono w kodzie salvageValue: +0/10/20/30/40% do materiałów na poziomach 1–5, z zaokrąglaniem każdej wartości; z tej funkcji korzystają operacje pojedyncze i zbiorcze. Nie wpływa na sprzedaż ani łupy z wypraw. Nie zmieniono ekonomii; końcowy balans później.
- Odrzucono usunięcie krótkich opisów zasobów specjalnych, odłożono historię/trend przyrostów do ewentualnego późniejszego projektu; bez nowych limitów pojemności. 
- Node: 10 plików regresji przeszło, rozszerzony storage-v31 sprawdza pełne podpowiedzi przy krótkich etykietach, treść objaśnień, warunkową widoczność skrótu i brak mutacji zapisu. Brak testu wizualnego w prawdziwej przeglądarce; po synchronizacji i Ctrl+F5 sprawdzić podpowiedzi oraz przejście. Następnie Handlarze.

## 2026-12-30 — Build 281 V32 — Handlarze Pustkowi
- Zatwierdzona kontynuacja przeglądu trzech placówek. Zachowane wszystkie 15 ilustracji etapów i osobny rozwój 1–5. Nagłówek, aktywne karty z grafikami rzeczywistego etapu, duża scena, czytelny licznik dostępnych ofert, odświeżanie, podgląd po ikonie lub nazwie i zielony przycisk zakupu; usunięto powtórzony przycisk Szczegóły. Brak podglądu przyszłych scen w zwykłym widoku; publiczna ochrona plików nadal nie jest wdrożona.
- Złomiarz: 4/5/6/7/9 różnych paczek; 4+3×poziom do 10+3×poziom sztuk; stare ceny jednostkowe bez zmian. Kwatermistrz: 4–8 przedmiotów, zwykłe na 1–2, rzadkie możliwe na 3–5 (15/25/35%), tylko sufiks od 3 (15/25/35%), brak gniazd. Pośrednik: 3/3/4/4/5 przedmiotów, szansa rzadkiego 25/30/40/50/58%, epickie 2% tylko na 5, jeden prefiks ALBO sufiks (15/20/25/30/35%), maks. jedno gniazdo od 3 (10/15/20%). Brak legendarnych, mitycznych, unikatów i podwójnych modyfikatorów w handlu. Obaj korzystają z katalogu zwykłych baz z ilustracjami. Liczby są robocze, docelowy balans później.
- Cena sprzętu zależy od bazowej ceny placówki (259/846 kr.), wymaganego poziomu modelu (+7,5% za każdy ponad 1), jakości (+135% na stopień), modyfikatora (×1,4) i gniazda (×1,25), nie od poziomu handlarza. Koszty rozwoju bez zmian. Dostawy nadal codziennie/72 h liczone według dotychczasowych cykli UTC. Rozbudowa nie losuje towaru i zachowuje wykupione pozycje; korzyści od następnej dostawy. Wycofano schematy ze sprzedaży do projektu craftingu, nie zmieniono zdobywania na wyprawie ani stanu posiadania.
- Migracja aktywnej dostawy zachowuje zgodne towary, ich ceny i statusy; niespełniające nowych ograniczeń niewykupione pozycje (w tym schematy) usuwa bez dolosowania zamienników. Już nabyte przedmioty pozostają niezmienione. Znacznik oferty obejmuje profil, cykl, towar, parametry i cenę; stare okno lub powtórzony zakup są odrzucane. Blokada wyposażenia i kontrola środków; po nieudanym zapisie lokalnym cofane są zakup/rozbudowa i koszty. Nie jest to serwerowe zabezpieczenie przed oszustwem lub równoległym zakupem w wielu klientach; pozostaje przyszłe przeniesienie gospodarki na backend.
- Testy Node: 11 plików regresji przeszło, w tym 2700 syntetycznych rotacji w V32, limit jakości/modyfikatorów/gniazd, brak powtórnego zakupu, zmiana profilu/cyklu, zachowanie dostawy po rozbudowie, zgodność podglądu z zakupem, migracja i rollback. Brak testu wizualnego w prawdziwej przeglądarce oraz realnej synchronizacji w chmurze. Bez zmian Supabase ani bezpośredniej edycji zapisów postaci. Następnie recenzja Handlarzy i Towarzysze.

## 2026-12-30 — Build 281 V32.1 — końcowa recenzja Handlarzy
- Marcin zaakceptował poprawki recenzji z ważną korektą: NIE dodawać na kartach ofert statystyk, oceny „lepszy od założonego”, opisu kategorii broni/sprzętu ani tekstu „Bez gniazd”. Pełny podgląd po ikonie lub nazwie pozostaje jedynym miejscem szczegółowych parametrów i porównania. Na kartach nazwa, ilustracja, jakość, cena, status zakupu i tylko faktyczne emblematy prefiksu/sufiksu oraz puste gniazda artefaktów. Wspólne grafiki i symbole z Ekwipunku, bez nowych assetów; ikony modyfikatorów z opisem nazwy po najechaniu, bez powielania statystyk. Materiały zachowują stan posiadania i cenę jednostkową.
- Panel rozwoju pokazuje liczbę pozycji na dostawę i osobne wiersze parametrów z tej samej tabeli co generator; szanse dotyczą jednej pozycji, a nie gwarantowanej liczby. Parametry następnego poziomu tylko dla 1–4, bez powtórzenia komunikatu maksimum. Skrócono podpis ilustracji placówki, zachowano wszystkie 15 grafik. Powiększono etykiety jakości oraz ikony cech; wykupiony towar pozostaje wyszarzony i oznaczony Kupione.
- Licznik aktywnej oferty korzysta z dokładnie tej samej listy co karty. Jeśli poprzednia/migrowana dostawa ma mniej pozycji od przewidzianej dla jej poziomu, informacja o tym jest widoczna; rozbudowa działa od kolejnej dostawy. Przycisk Odśwież widok nie losuje towarów ponownie w ramach cyklu, nie kosztuje; po zaplanowanej zmianie cyklu wyświetla nową dostawę. Brak ręcznego wyrównywania liczników lub dopisywania towaru. Bez zmian szans, cen, kosztów, cyklu, zapisów, mechaniki zakupów, Supabase; bez gwarancji epika/gniazda i bez wskaźnika opłacalności. Balans później.
- Testy: wszystkie 11 plików Node przeszły. Rozszerzony merchants-v32.cjs sprawdza widok z rzeczywistymi parametrami dostawy, zachowanie starej krótszej dostawy i stanu zakupu, brak mutacji, obecność ikon dla prefiksu/sufiksu/gniazda i brak ikony dla sprzętu bez cech, brak powielonych opisów, cenę jednostkową materiałów, następny poziom, odświeżanie; poprzednie testy 2700 rotacji pozostają. Brak testu wizualnego w przeglądarce oraz synchronizacji na realnym zapisie; po standardowej synchronizacji i Ctrl+F5 sprawdzić ikony, liczniki po dostawie i czytelność panelu. Następna zakładka Towarzysze.

## 2026-12-30 — Build 281 V32.2 — dymki modyfikatorów i jakość w nazwie
- Marcin zdecydował po obejrzeniu V32.1: ikony prefiksu/sufiksu mają otwierać taki sam podgląd po najechaniu, fokusie lub dotknięciu jak w Ekwipunku (większa grafika, nazwa, rzeczywiste premie). Wykorzystano wspólny modifierGlyph i istniejącą obsługę dymków; bez podpowiedzi o założonym zestawie dla nienabytego sprzętu. Bez dodatkowych opisów na samej karcie.
- Usunięto osobne etykiety Zwykły/Rzadki/Epicki z kart ofert (jakość wynika z nazwy i jej koloru). Rząd ikon tylko jeśli istnieje faktyczny prefiks, sufiks lub gniazdo. Parametry i porównanie nadal w pełnym podglądzie; szanse jakości w panelu rozwoju NIE są usuwane. Zwiększono priorytet warstwy aktywnego dymka nad sąsiednimi kartami. Brak zmian zasad handlu, cen, losowania, assetów, zapisów lub Supabase.
- Wszystkie 11 plików Node przeszło, rozszerzony merchants-v32.cjs używa rzeczywistego generatora dymków z podstawionymi danymi i weryfikuje grafikę, nazwę, premię, fokusowalność, brak powielonej etykiety jakości oraz brak pustego rzędu ikon i mutacji. Test położenia dymka w realnej przeglądarce nadal do wykonania po synchronizacji i Ctrl+F5. Następnie Towarzysze.

## 2026-12-30 — Build 281 V32.3 — rzeczywiste premie w dymkach Handlarzy
- Po zrzutach Marcina usunięto błąd V32.2: instancja towaru nie była przekazywana do modifierText, stąd Poszukiwacza pokazywał zakres 1–12 zamiast konkretnej wartości. Przekazano ją w Handlarzach, Ekwipunku i składnikach premii w oknie przedmiotu. Rzadki Poszukiwacza: +3 Szczęścia; pozostałe jakości według istniejącej tabeli.
- Przy prefiksie setowym użyto tego samego equippedSetBonusHint co w Ekwipunku. Pokazuje aktualnie założone części, a nie symulowany zakup; nieaktywna Synergia zawiera wyraźnie oznaczoną premię bazową dla 3 zwykłych części i brakujące części. Odkrywczy +2, Zdobywczy +6 Szczęścia na tym progu; aktywne premie z istniejącego silnika. Brak zmian mechaniki, losowania, cen, zapisu, CSS i grafik.
- Test merchants-v32.cjs rozszerzono o rzeczywiste definicje modyfikatorów, formuły, liczniki, pięć jakości Poszukiwacza i test aktywnego zestawu; bez mutacji danych. Wszystkie 11 plików Node i składnia game.js przeszły. Po synchronizacji i Ctrl+F5 sprawdzić dymki w grze (test wizualny nadal nie wykonany).

## 2026-12-30 — Build 281 V33 — Towarzysze Pustkowi
- Marcin potwierdził, że różnica w grafice/premii Lisa na zrzutach wynikała z ręcznego rozwinięcia treningu podczas testów, nie z błędu. Zachowano wszystkie dotychczasowe gatunki, grafiki i zasady, w tym brak maksymalnego poziomu doświadczenia towarzysza i trzy etapy treningu. Bez zmian balansu, cen, kosztów, danych postaci, Supabase.
- Nagłówek korzysta z istniejącej sceny aktualnego poziomu Legowiska, pokazuje jego premię i rozwijane objaśnienie. Większy panel aktywnego towarzysza: aktualna grafika, poziom, etap treningu, PD, rzeczywisty efekt, wymagania i koszt jedynie kolejnego treningu. Koszt pokazany raz, wraz ze stanem zasobów. Zachowano blokadę zmiany/treningu podczas działań blokujących wyposażenie. Efekty Sowy i Warana oznaczono jako planowane.
- Kolekcja: kompaktowe karty, filtry Wszystkie/Posiadane/Do odblokowania (dostępne)/Zablokowane; kliknięcie grafiki lub nazwy otwiera szczegóły w tym samym stylu. Zablokowane gatunki mają wyszarzoną grafikę pierwszego etapu, wymagany poziom postaci; nie ma podglądu przyszłych etapów treningu. Trzy nieodkryte bestie są zapowiedziami w widoku Wszystkie. Brak zabezpieczenia publicznych plików graficznych na hostingu; docelowo potrzebny autoryzowany dostęp.
- Rozdzielono poziom doświadczenia od treningu; wyświetlanie premii zgodne z istniejącymi limitami i zaokrągleniami silnika. Filtry/podgląd nie zmieniają zapisów. Test companions-v33.cjs obejmuje 12 gatunków i 3 zapowiedzi, filtry, stan, PD, aktualne grafiki, efekty, koszty, szczegóły, blokady oraz rzeczywiste funkcje treningu i aktywacji; wszystkie 12 plików regresji Node i składnia game.js przeszły. Nie wykonano testu wizualnego w przeglądarce (brak działającego Chromium); do sprawdzenia po standardowej synchronizacji i Ctrl+F5, szczególnie układ, filtry i okno szczegółów. Następna zakładka Transport po akceptacji/recenzji Towarzyszy.

## 2026-12-30 — Build 281 V33.1 — przyciski Towarzyszy
- Na zrzucie Marcina V33 pozostały stare niebieskoszare filtry i pomarańczowy zablokowany przycisk treningu. Przywrócono wspólny graficzny standard V121 dla wszystkich przycisków akcji w .c33 (filtry, trening, aktywacja/pozyskanie, zablokowane, Legowisko, Zamknij w szczegółach). Pełny border-image z fill oraz wyłączenie dawnego tła i cienia; aktywny filtr i dostępne akcje główne złote, blokady szare; istniejące stany hover/pressed. Klikalne grafiki i nazwy pozostają bez ramki przycisku akcji, a ikona informacji bez zmian. Wyłącznie CSS i wersja cache oraz test/dokumentacja; bez zmian gry i zapisów.
- Test regresji sprawdza komplet pięciu stanów graficznych, pełne wypełnienie, wyłączenie starego tła i wykluczenie podglądów. Wszystkie 12 testów Node przeszły. Test wyglądu w przeglądarce nadal do wykonania po synchronizacji i Ctrl+F5.

## 2026-12-31 — Build 281 V33.2 — końcowa recenzja Towarzyszy
- Po recenzji zatwierdzono pojedynczy licznik Posiadane: X / 12 gatunków, bez drugiego licznika filtra (filtry i komunikat pustego wyniku zachowane); trzy przyszłe gatunki nie liczą się do katalogu. Zaznaczenie aktywnego zwierzęcia także na grafice karty; w kolekcji tylko pasek PD bez liczb, pełne wartości w aktywnym panelu i szczegółach. Zapowiedzi uporządkowano: informacja w nagłówku zamiast powtarzanych napisów; karty elastyczne bez narzuconej wysokości tekstu.
- Wymagania treningu pokazują ✓/✕ oraz obecny/wymagany poziom postaci i towarzysza. Następna premia jest liczona dla większego z obecnego i minimalnego wymaganego poziomu zwierzęcia przy obecnym Legowisku; Lis na poziomie 5 (trening II, Legowisko 5) nadal ma +4 Szczęścia, a osiągalny po treningu III na poziomie 6 bonus to +7. Brak zmian formuł faktycznej premii i treningu. Pierwszy trening na kartach bez szkolenia pokazuje spodziewaną premię (nie aktywną); Sowa i Waran nadal planowane. W panelu aktywnym i szczegółach zwięzłe zastosowanie zdolności. 
- Normalny trening wymaga poziomów towarzysza 2/4/6, a poziomów postaci według gatunku. Przypadki treningu 3/3 na poziomie 1 mogą pochodzić ze starych zapisów/testów — nie resetować ani korygować automatycznie. Poziomy nadal bez limitu. Do późniejszego audytu walki: heroDefense zawiera bonus Dzika (pancerz, unik) i Jastrzębia (celność), a ASHEN_GET_ONLINE_SNAPSHOT i ASHEN_GET_EXPEDITION_SNAPSHOT korzystają z pvpSnapshot/heroDefense; zweryfikować faktyczne użycie/walidację po stronie serwera, zdecydować o zakresie premii i ujednolicić opis. Nie zmieniono PvP, ekspedycji, Supabase, balansu lub zapisów.
- 12 testów regresji Node i składnia game.js przeszły. Test V33 rozszerzony o jeden licznik, filtry z rzeczywistymi elementami logicznymi, znaczniki, zakres premii, brak liczb PD na kartach, efekt pierwszego i następnego treningu, progi i brak mutacji. Test wizualny nadal do wykonania po synchronizacji i Ctrl+F5 (brak działającego Chromium). Następna zakładka Transport po akceptacji.

## 2026-12-31 — Build 281 V34 — Transport
- Decyzja Marcina: Garaż nie skraca podróży pieszych (mnożnik 1 niezależnie od poziomu). Nadal można bezpłatnie wracać do każdego posiadanego pojazdu lub podróżować pieszo. Etap pojazdu jest trwały: po wykupieniu II/III nie można wrócić do niższego etapu. Ewentualna późniejsza mechanika obniżenia poziomu w Warsztacie pozostaje pomysłem, bez wdrożenia. Usunięto przełącznik etapów i obsługę wyboru niższego, w starych zapisach obowiązuje najwyższy wykupiony etap; pole vehicleSelectedStages jest usuwane podczas synchronizacji schematu. Nie odbieramy pojazdów, modułów ani zasobów, nie zwracamy dawnych kosztów. Bez zmian czasów bazowych i pozostałych mnożników, cen, nagród i warunków zdobycia; aktualizacja nie zmienia czasu zakończenia rozpoczętej wyprawy.
- Transport w stylistyce Towarzyszy: nagłówek z grafiką bieżącego Garażu, ikona informacji, aktywny pojazd z aktualnym etapem, rozbiciem skrócenia czasu oraz czasami wypraw; tylko podgląd parametrów i kosztu następnego etapu, bez jego grafiki. Moduły pojazdu zachowują poziom, pokazują efekt obecny/następny, koszt i stan zasobów. Skrót do Garażu, spójne przyciski V121. Kolekcja: 8 fizycznych pojazdów + Pieszo (nie liczy się do pojazdów), filtry, aktywny znacznik, wymagania i koszty, szczegóły po kliknięciu ilustracji/nazwy, zablokowane pojazdy z wyszarzoną grafiką I etapu, osobno 3 przyszłe pojazdy. Na publicznym GitHub Pages nazwy plików obrazów nadal mogą zdradzić przyszłą grafikę; to tylko ukrycie w interfejsie, docelowo chroniony dostęp. Zmiana pojazdu i ulepszanie respektują blokadę wyposażenia.
- Test transport-v34.cjs: migracja, trwałe etapy, pieszo na każdym poziomie Garażu, aktywacja poprzednio kupionego pojazdu, zachowanie modułów, koszty, blokady, filtry i podgląd bez mutacji. Wszystkie 13 testów regresji Node i składnia game.js przeszły. Test wyglądu w przeglądarce do wykonania po synchronizacji i Ctrl+F5 (brak działającego Chromium).

## 2026-12-31 — Build 281 V34.1 — końcowa recenzja Transportu
- W oknie informacji wyjaśniono naliczanie premii kolejno od pozostałego czasu (nie sumowanie); dla Transportera 3/3, Garażu 5/5 i silnika 3/3 nadal 77,4%. W aktywnym panelu obok skrócenia czasu pokazano premie do złomu i pancerza zwykłych wypraw. W szczegółach innego pojazdu porównanie trzech premii z aktywnym: wartości obu, różnica (punkty procentowe dla procentów), kolor kierunku zmiany. Dla nieposiadanego tylko etap 1 bez modułów przy aktualnym Garażu, nawet jeśli w starym zapisie pozostały jego dane; podgląd bez zmiany wyboru. Pieszo brak premii i modułów. Skrót „Garaż w Kryjówce”, usunięto powtórzenie maksymalnego poziomu modułów przy 3/3; zapowiedzi ujednolicone z Towarzyszami, znacznik aktywnego i złota ramka zachowane. Bez zmian mechaniki, kosztów, progresji i formatu zapisu.
- Marcin akceptuje kierunek specjalizacji poszczególnych pojazdów: pojazdy nie powinny być wyłącznie drabiną prędkości. Rozważyć indywidualne korzyści i kompromisy (np. wolniejsza wyprawa, ale bonus w Starciach; inne zdolności łupowe, ochronne i zwiadowcze) tak, by wcześniejsze pojazdy zachowały użyteczność. Konkretne wartości, zakres trybów (Starcia/Wyprawy/PvP/Anomalie/ekspedycje), reguły kumulowania i wpływ na gospodarkę do wspólnego balansowania — NIE wdrożono nowych bonusów.
- Powiązanie wyposażenia z pojazdem i towarzyszem w presetach: wrócić do tematu przy projektowaniu specjalizacji. Aktualnie equipmentPresetSave zapisuje tylko name/equip; load nie zmienia transportu ani towarzysza. Projektowo rozważyć wybór aktywnego pojazdu i towarzysza wraz z ekwipunkiem (np. zestaw łupowy i bojowy), z zachowaniem nabytej własności, trwałych etapów, blokad i zgodności starych presetów; atomowa walidacja przy przełączaniu, bez opłat za powrót do posiadanego pojazdu. Nie zmieniono presetów ani zapisów na tym etapie.
- Test transport-v34.cjs rozszerzony o podsumowanie, porównanie z pieszym i zablokowanym pojazdem (także przestarzałe dane modułów), różnice, brak mutacji, etykiety, bufor cache. Wszystkie 13 testów regresji Node i składnia game.js przeszły. Test wyglądu w przeglądarce do wykonania po standardowej synchronizacji i Ctrl+F5 (brak działającego Chromium).

## 2027-01-01 — Build 281 V35 — Gracze i kartoteka ocalałego
- Diagnoza przez rzeczywistą bazę ASHEN: Mitrudil w zapisie chmurowym ma poziom 19, lecz opublikowany profil bojowy nadal 14; Kowal ma 5. Rozdzielono odczyt publicznego rankingu od migawki PvP. Ranking i profil odczytują aktualny poziom, archetyp i płeć z zapisu chmurowego, gdy nazwa jest zgodna z opublikowaną tożsamością. Nie zmieniono zapisu postaci ani migawki bojowej, nie wymuszono jej publikacji.
- Migracja server/players-v35.sql została wykonana na projekcie Supabase ASHEN (ashen_players_v35_directory_biographies). Prywatny widok rankingu, wyłącznie określone publiczne pola, dostęp przez funkcje dla zalogowanych. Nowa funkcja ashen_player_directory_v35: wyszukiwanie, archetyp, zakres poziomu, strony po 20, ranking globalny dense_rank (filtrowanie nie zmienia pozycji). Starsze RPC zachowują zgodność; kartoteka pokazuje frakcję i relację sojuszu. Nie udostępnia nowych prywatnych statystyk walki, ekwipunku ani zasobów. Celowo ograniczony SECURITY DEFINER publicznych RPC z kontrolą zalogowania i grantami, nie jest to pełny audyt bezpieczeństwa starego PvP.
- Wcześniej brakowało obu RPC opisu postaci; dodano tabelę opisów z limitem 500 znaków, RLS odczytu dla zalogowanych i zapisu wyłącznie przez właściciela, ashen_player_bio_get/set. Edycja tylko własnej kartoteki; brak opisu zamiast błędu serwera, zachowanie szkicu przy przerysowaniu.
- Interfejs: jaśniejszy istniejący baner, większe portrety, spójne filtry i paginacja, tag i nazwa frakcji, przycisk PvP nieaktywny dla sojusznika, wiadomość nadal dostępna. Czwarta odznaka (boss-04-theta.webp) jest faktycznie kadrem Psa Theta, a nie osobną grafiką medalionu; do przygotowania osobna grafika zgodna z pozostałymi odznakami. Nie zmieniono przyznanych odznak.
- Test rzeczywistych RPC w transakcji z rollbackiem: poziom 19/5, profil, rankingi i filtry, zapis/odczyt opisu, odrzucenie przekroczenia limitu, brak dostępu anonimowego; bez pozostawienia testowej biografii. Test players-v35.cjs: filtry, paginacja, kartoteka, sojusz, edycja i bezpieczne wyświetlanie tekstu; 14 plików regresji Node przeszło, składnia players.js poprawna. Test wizualny na żywej stronie pozostaje do sprawdzenia po standardowej synchronizacji i Ctrl+F5.

## 2027-01-01 — Build 281 V36 — Narzędzia testowe
- Zrzuty Marcina: szacunkowe 5,00 MiB, dane ASHEN 4,99 MiB, 63 wpisy. To przybliżony rozmiar UTF-16, nie pomiar limitu ani dowód przepełnienia. Duże kopie z migracji i importów; dotychczasowe czyszczenie obejmowało tylko stare reconnect-v152. Niczego nie usuwano z rzeczywistej pamięci Marcina.
- Audyt: klasyfikacja wszystkich wpisów (zapisy/konfiguracja, kopie zapasowe, dawne dane testowe, inne), szacowane rozmiary, próg ostrzeżenia 80%, znane kopie do ewentualnego usunięcia. Chronione wszystkie zarejestrowane aktywne i nieaktywne profile, klucz główny oraz jego lustrzana kopia, konfiguracja, nieznane klucze, sesje i stare wyniki narzędzi. Usuwanie wyłącznie pojedynczych dokładnie rozpoznanych kopii migracji/importu/resetu istniejącego poprawnego profilu oraz historycznych reconnect-v152. Nieznane kopie w tym before-online-loot pozostają chronione; nie można usuwać dowolnego klucza. Zachować kopię przed importem jeśli potrzebne przywracanie z menu (usunięcie ogranicza tę możliwość).
- Wymagany rzeczywisty plik pełnego eksportu JSON z tego samego origin, zawierający poprawne strukturalnie zapisy wszystkich istniejących zarejestrowanych postaci oraz identyczną treść konkretnej kopii. Weryfikacja pliku odbywa się lokalnie, bez przesyłania danych i bez zapisywania dodatkowych kopii do localStorage. Samo rozpoczęcie pobrania nie odblokowuje usuwania. Ponowne sprawdzenie uprawnień, identyczności i potwierdzenie każdej kopii przed jej usunięciem; w przypadku zmiany, błędnego pliku lub anulowania brak usunięcia. Pełny eksport może zawierać dane sesji, nie udostępniać. Weryfikacja trzymana jedynie w pamięci, po odświeżeniu trzeba wskazać plik ponownie. Nie narzucono limitów ekwipunku, nie zmieniono zapisów/synchronizacji/Supabase.
- Sekcje: Bezpieczeństwo zapisów (domyślnie otwarte), Testowanie rozgrywki (Starcia, Anomalie, PvP), Symulatory wizualne (osobny bezpieczny skrót Kryjówki, skrót do narzędzi Frakcji w osadzie, Handlarze/Towarzysze i nowy podgląd Transportu), Diagnostyka katalogu, Modyfikacja postaci testowej (ostrzeżenie, odblokowanie pojazdów, rzeczywiste poziomy I piętra, Sety Z). Zaawansowane próby nagród Anomalii pozostają oznaczone jako zmieniające stan. Zachowano wszystkie działające akcje, bez przywracania dawnych symulatorów balansu. Spójny baner, ramki i przyciski V121, czerwone oznaczenia ryzykownych operacji. Nie zmieniono algorytmów.
- Test laboratory-v36.cjs: klasyfikacja, wykluczenie profili i sesji, eksport bez odblokowania usuwania, niewłaściwy origin/niepełna kopia/zmiana treści/anulowanie, blokada poza zakładką, pojedyncza operacja i brak mutacji pozostałych danych, lokalne odczytanie pliku, oddzielenie podglądu. Wszystkie 15 plików regresji Node i składnia game.js poprawne; brak wizualnej weryfikacji w prawdziwej przeglądarce. Po synchronizacji i Ctrl+F5 sprawdzić narzędzia, wykonać oba eksporty, zweryfikować pełną kopię prywatnie, usuwać tylko świadomie wybrane stare kopie. Przegląd zakładek ukończony po akceptacji wyglądu; kolejny projekt II piętro Kryjówki, z wcześniej zaakceptowanymi kierunkami i progiem wspólnego poziomu 2/3/4 do balansu. Osobno pozostaje medalion Psa Theta.

## 2027-01-01 — Build 281 V37 — Poziom II i Elektrownia
- Otwarcie Poziomu II: wszystkie sześć rzeczywistych poziomów pomieszczeń I co najmniej 3/5 (nie opłacone poziomy ani symulacja); nie ma dodatkowego progu postaci dla wejścia ani pierwszej budowy. Najwcześniejszy zwykły dostęp wynika z wymagań I (Warsztat 3: postać 18). Próg roboczy do balansu. Po rzeczywistej budowie Elektrowni zachowujemy otwarcie i poziom nawet po testowym obniżeniu I. Bez samoczynnych zakupów lub migracji zasobów.
- Elektrownia 0–5, rzeczywiste poziomy dają 0/5/10/15/20/25 jednostek stałej mocy infrastrukturalnej. Brak paliwa, kosztów utrzymania, zużywania mocy lub wpływu na energię postaci. Pozostałe pięć modułów nadal zapowiedzi, nie można ich budować — wykorzystanie mocy na razie 0. Docelowo 1 jednostka pojemności na rzeczywisty poziom każdego z pozostałych pomieszczeń; swobodna kolejność po Elektrowni.
- Robocze koszty pojedynczych etapów (kredyty/złom/części/elektronika/schematy): I 1800/650/90/60/0; II 4200/1400/180/120/0; III 8500/2800/320/200/1; IV 15000/4800/500/350/2; V 25000/7500/700/500/4. Progi postaci kolejnych etapów 30/40/50/60, pierwsza budowa bez dodatkowego progu. Wszystkie wartości do końcowego balansu, nie ostateczne.
- Nowe pole zapisu bunkerII.power wyłącznie po zakupie, bez zmian starych zapisów przy renderowaniu; walidacja importu 0–5. Zakup po potwierdzeniu kontroluje bieżący stan, koszty, kolejność i tryb; rollback zasobów i poziomu przy błędzie zapisu lokalnego. Brak nowych RPC, zmian walki i modyfikacji Supabase; zapis korzysta z istniejącego mechanizmu synchronizacji, do późniejszego zabezpieczenia serwerowego.
- Normalny widok: postęp 6 wymagań, status piętra, moc całkowita/wykorzystana/wolna, wyszarzona grafika I niezbudowanych pomieszczeń, grafika faktycznego poziomu Elektrowni, tylko następne parametry i koszty; bez podglądu przyszłych obrazów. Symulator zachowuje wszystkie 30 ilustracji, nie pozwala na zakup także w I piętrze. Publiczne adresy grafik wciąż możliwe do odgadnięcia, docelowo wymagają chronionego dostępu po stronie serwera.
- Testy: 16 plików regresji Node i składnia poprawne, w tym bunker-v37 (próg, etapy, koszty, brak mutacji podglądu, odmowy, anulowanie, rollback i zachowanie postępu), rozszerzony import. Wygląd w rzeczywistej przeglądarce do sprawdzenia po standardowej synchronizacji i Ctrl+F5. Następny moduł do opracowania osobno.

## 2027-01-01 — Build 281 V38 — Hydroponika
- Wdrożenie wcześniej zaakceptowanej mechaniki: po zbudowaniu Elektrowni gracz może zbudować Hydroponikę, każdy rzeczywisty poziom rezerwuje 1 jednostkę stałej mocy. Rozwój Elektrowni zachowuje stan Hydroponiki. Pozostałe cztery moduły są zapowiedziami, nie zużywają mocy.
- Produkcja pasywna również offline, odzysk do istniejących zasobów Magazynu jednym przyciskiem „Zbierz produkcję”, bez nasion, nawozów, paliwa, kosztów utrzymania i dodatkowych walut. Robocze stawki na dobę (żywność/woda/medyczne): 5/0/0, 10/5/0, 15/10/2, 20/15/4, 25/20/6. Pojemność każdego zasobu = trzykrotność obecnej produkcji dobowej. Po zapełnieniu nadwyżka przepada; rozbudowa zwiększa pojemność, nie przelicza wstecz czasu na wyższą stawkę. Ułamki zasobów pozostają w buforze po odbiorze. Brak automatycznego przyznawania przy samym oglądaniu.
- Robocze koszty pojedynczych etapów (kredyty/złom/części/elektronika/schematy): I 1200/400/60/40/0; II 2800/900/120/80/0; III 5500/1800/220/140/0; IV 10000/3200/360/240/1; V 17000/5000/540/360/2. Poziomy postaci: I bez dodatkowego progu po Elektrowni, II–V 30/40/50/60. Do końcowego balansu.
- Zapis bunkerII.hydroponics (level, at, buffer w jednostkach całkowitych zasób × 86400000). Obliczenia na podstawie czasu od ostatniego rozliczenia, limit 72 h na zasób, brak naliczania wstecz przy cofnięciu zegara. Przy rozbudowie rozliczenie starej stawki przed zmianą; odbiór i zapis zasobów w jednej operacji, cofnięcie zmian przy braku możliwości zapisu lokalnego. Brak mutacji w podglądzie, walidacja importu również starego zapisu V37. Wykorzystuje istniejący mechanizm zapisu lokalnego/chmurowego; czas klienta i zapis nie są jeszcze autorytatywne po stronie serwera. Przed produkcyjnym multiplayerem wymagane serwerowe rozliczanie czasu i atomowy odbiór (ochrona przed manipulacją zegarem, starymi zapisami i równoległymi sesjami). Nie zmieniono Supabase.
- Interfejs: rzeczywisty kadr poziomu, do momentu budowy szary kadr 1; trzy liczniki zasobów z ilością/pojemnością i stawką dobową, aktualizacja licznika w widoku, koszt i tylko następna premia, oddzielny bezpieczny podgląd testowy. Licznik mocy podaje rzeczywiste wykorzystanie także po odświeżeniu.
- 17 plików testów regresji Node i składnia poprawne. bunker-v38: brak odbioru przed budową, ułamki, offline/limit, rozbudowa według starej stawki, moc, brak podwójnego odbioru w tej samej sesji, anulowanie, rollback (false/exception), cofnięcie zegara, walidacja i izolacja podglądu. Brak działającego Chromium — widok do sprawdzenia po standardowej synchronizacji i Ctrl+F5. Następny moduł do opracowania osobno.

## 2027-01-01 — Build 281 V39 — Laboratorium Anomalii, etap 1
- Rzeczywista budowa poziomów 1–2 po Elektrowni, każdy poziom rezerwuje 1 jednostkę wspólnej mocy (razem z Hydroponiką). Koszt roboczy kolejnych etapów kredyty/złom/części/elektronika: I 1500/500/75/80, II 3500/1200/150/160; drugi próg postaci 30, pierwszy bez dodatkowego progu. Brak automatycznej budowy; potwierdzenie, walidacja i rollback przy błędzie zapisu.
- Poziom 1: katalog 48 rodzajów / 8 rodzin, nieznane sygnatury mają anonimowe karty bez nazwy/grafiki. Znane: nazwa, ilustracja, rekord mocy, liczba posiadanych, data pierwszego odnotowanego odkrycia (starsze zdobycze bez daty oznaczone jako nieznane), istniejące szczegóły artefaktu bez przycisków osadzania. Odtwarzanie na podstawie zachowanego magazynu i prawdziwych archiwalnych raportów; dawna historia, której nie ma w zapisie, jest nieodtwarzalna. Nowe rzeczywiste zdobycze zapisują rekord nawet przed budową Laboratorium; testowe nagrody z prób Strefy nie zapisują rekordu. Posiadane egzemplarze w profilach testowych są widoczne w katalogu.
- Poziom 2: bezpłatna lokalna symulacja osadzania i usuwania w gniazdach faktycznie założonego ekwipunku, tylko własne zgodne egzemplarze z wolnego magazynu lub faktycznie założonych przedmiotów. UID nie może być użyty dwa razy, artefakty osadzone w przedmiotach w rezerwie nie są dostępne. Wirtualna konfiguracja w pamięci, reset przy zmianie wyposażenia, magazynu, profilu lub odświeżeniu; porównanie aktualnego i hipotetycznego rezonansu (istniejący kalkulator, 6 najmocniejszych także identycznych). Bez zmian realnego osadzenia, kosztów i walki.
- Zapis bunkerII.anomalyLab.level (1–2), artifactDiscoveries39 (rekordy mocy i daty). Współdzielony limit mocy i walidacja importu; bez zmian Supabase. Grafiki poziomów III–V nadal wyłącznie w podglądzie testowym. W normalnej grze dalsza rozbudowa jest wstrzymana do implementacji funkcji.
- Następny etap V39.1: poziomy III–V, bezpieczne nieodwracalne rozłożenie nieosadzonych, niezabezpieczonych autentycznych artefaktów na Esencję Anomalii, zabezpieczenie ostatniego egzemplarza; strojenie Rezonatora (III 3 esencje/2 opcje, IV 2/2, V 2/3). Wybór dopiero po normalnym sukcesie losowania, nie zmienia szansy ani mocy; niewykorzystane strojenie pozostaje. Obecna Strefa losuje nazwy ze wspólnej puli 48, nie wprowadzamy oddzielnych pul regionów bez ponownego ustalenia. Potrzebne oddzielne testy atomowości, ponownego wejścia, odzyskiwania sesji, uprawnień i braku wielokrotnych nagród. Robocze koszty III–V (kredyty/złom/części/elektronika/schematy): 7500/2400/260/280/2, 13000/4200/420/450/3, 22000/6500/620/680/5; progi 40/50/60. NIE WDROŻONE w V39.
- Testy 18 plików Node i składnia; nowy bunker-v39 sprawdza moc, koszty, rollback, rekord, brak ujawniania nazw, unikalne UID, zgodność, izolację realnego wyposażenia i profili. Niezweryfikowany wizualnie w działającej przeglądarce.

## 2027-01-01 — Build 281 V39.1 — Laboratorium Anomalii, poziomy III–V
- Dokończono rzeczywistą budowę 1–5, wspólne rozliczenie mocy z Hydroponiką. Koszty robocze III–V (kredyty/złom/części/elektronika/schematy): 7500/2400/260/280/2, 13000/4200/420/450/3, 22000/6500/620/680/5; progi poziomu postaci 40/50/60. Opłacane etapami, bez podglądu przyszłej grafiki, tylko kolejna funkcja. Rozbudowa zachowuje esencję i wcześniej opłacone strojenie (liczba alternatyw i koszt zapamiętane w momencie zakupu, nie przeliczane wstecz).
- Od III zakładka Esencja i strojenie. Ręczne rozkładanie tylko wolnych, jednoznacznych UID z kanonicznej puli, bez powiązania z gniazdami (sprawdzenie obu kierunków). Ochrona egzemplarzy osadzonych, zabezpieczonych, archiwalnych, z migracji i oznaczonych jako testowe. Dodano przełącznik zabezpieczenia wolnego artefaktu; potwierdzenie rozłożenia, ostrzeżenie o ostatnim egzemplarzu, brak automatycznego rozkładania. Odzysk 1–6 wg mocy plus jedna dodatkowa esencja z szansą 1 p.p. za każdy pełny punkt skutecznej INT powyżej 5, max 25%; to zakres do balansu. Zachowanie rekordu odkrycia po zniszczeniu ostatniej sztuki. Zapis magazynu, esencji i rekordu w jednej operacji, rollback przy braku możliwości zapisu. Blokada w trybie podglądu, aktywnych wyprawach, historii Strefy i końcowej fazie ekspedycji. Starszych kanonicznych egzemplarzy bez zachowanego źródła nie można w pełni zweryfikować; nieblokowane, jeśli brak cech migracji/testu/archiwum. Dawne nagrody specjalnych prób bez znacznika nie są rozróżnialne, nowe próby nagradzające oznaczają artefakty testowo.
- Strojenie przed zwykłą historią: III 3 esencje / 1 z 2; IV 2 / 1 z 2; V 2 / 1 z 3. Jedno aktywne strojenie naraz. Stan płatności w bunkerII.anomalyLab.essence/tuning; przy wejściu migawka identyfikatora, kosztu i liczby opcji. Brak znaleziska zachowuje płatność, zwykła próba bez nagród i specjalne nowe próby z nagrodami nie zużywają strojenia. Dopiero po normalnym sukcesie roll() dodatkowe unikalne nazwy z legalnej wspólnej puli 48 (obecny silnik nie dzieli nazw według regionu). Jedna z sygnatur to pierwotny wynik; losowanie pozostałych i tasowanie po zakończeniu dotychczasowego losowania. Wspólna moc i niezmieniona szansa oraz pozostałe łupy. Nie ma tworzenia artefaktów w Laboratorium.
- Wybór w raporcie Strefy: podglądy parametrów, dodatkowe potwierdzenie, zapis niezmiennej listy w sesji przed przyznaniem nagrody. Wybór nie aktualizuje katalogu do momentu przyznania; pozostałe opcje nie są zdobytą nagrodą. Blokada rozpoczęcia następnej historii i zamknięcia niezakończonego raportu; można zmienić zakładkę i wrócić. Wybór i zużycie strojenia, jeden artefakt oraz wszystkie pozostałe nagrody zapisywane atomowo w głównym profilu. Po błędzie wtórnego znacznika raportu profil jest autorytatywny — identyfikator nagrody zapobiega powtórzeniu. Przy błędzie głównego zapisu cofnięcie zmian i ponowne rozliczenie zapisanego wyboru bez losowania. Nie zmieniano bazowych krzywych mocy/szansy/nagrody ani regeneracji.
- Walidacja importu zachowuje starsze dane V37–39, sprawdza moc, zakres esencji, cytowany koszt/liczbę opcji i identyfikator strojenia. Brak nowych RPC i zmian Supabase. Sesja historii pozostaje lokalna, tak jak wcześniejsze Anomalie; odświeżenie i zamknięcie tej samej przeglądarki działa, ale przy wyczyszczeniu pamięci, przywróceniu starszej kopii lub zmianie urządzenia nie ma jeszcze serwerowego odzyskiwania wyboru i globalnej ochrony przed równoległym rozliczeniem. Przed produkcyjnym multiplayerem przenieść nagrody, strojenie i operacje esencji na autorytatywny serwer.
- 19 plików regresji Node i składnia trzech zmienionych skryptów poprawne. bunker-v391: wszystkie poziomy/koszty, walidacja ochrony i ostatniego egzemplarza, bonus INT, anulowanie, rollback, strojenie przechodzące przez brak znaleziska/rozbudowę, oddzielne próby, unikalne opcje, bez ponownego losowania, awaria zapisu przed i po przyznaniu, priorytet normalnej sesji i przywrócenie znacznika raportu, rzeczywiste funkcje pięciu scen i roll/enrich z porównaniem szans/mocy/łupu oraz HTML wyniku. Nie przeprowadzono weryfikacji wizualnej w przeglądarce ani na zapisie Mitrudila.

## 2027-01-01 — Build 281 V40 — Centrum łączności
- Rzeczywista budowa 1–5 po Elektrowni, wspólna moc z Hydroponiką i Laboratorium, 1 jednostka na poziom. Koszty robocze (kredyty/złom/części/elektronika/schematy): I 1500/500/50/80/0, II 3500/1100/100/160/0, III 7000/2200/180/280/2, IV 12000/3800/300/450/5, V 21000/6000/450/650/10; progi II–V 30/40/50/60. Tylko następna funkcja i aktualna grafika, podgląd testowy odrębny.
- Zatwierdzony plan 20.12: I jedna oferta, II dwie, III negocjacje, IV trzy, V zachowanie jednej oferty na jutro (odkłada ją z bieżącej puli). Sześć roboczych zleceń: 1–3 zwycięstwa w jednej z trzech zwykłych lokacji, kredyty 80–480. Bez dodatkowej energii, losowania walki, łupów lub odrębnej zakładki. Rotacja deterministyczna raz na dobę UTC, jedno aktywne i maks. jedno ukończone; zlecenie niewykonane wygasa o północy UTC. Czas zakończenia zapisanej wyprawy decyduje o zaliczeniu, także przy powrocie offline. Przyjęcie przed rozpoczęciem wyprawy; brak zaliczenia porażek i innych trybów. Charyzma od III: +1% za pełny punkt skutecznego atrybutu ponad 5, max 20%, zamrożona przy przyjęciu. Wszystkie kwoty, warunki rotacji i zadania do balansu w późniejszym etapie.
- Przyjęcie, zachowanie i budowa zapisywane z rollbackiem. Postęp i wypłata w tym samym lokalnym zapisie co zwykła wyprawa i jej raport; rollback rozliczenia przy błędzie zapisu, jeżeli aktywne zlecenie. Wyprawy pokazują aktywne zlecenie i skrót do Centrum, raport informuje o postępie/wynagrodzeniu. Nie zmieniano bazowych nagród zwykłych wypraw. Stan bunkerII.communications (walidacja importu wraz z całkowitą mocą); brak migracji starszych profili, brak zmian Supabase. Jak przy innych lokalnych mechanikach, zegar klienta, równoległe urządzenia i przywracanie starszych kopii nie są zabezpieczone przez autorytatywny serwer. Docelowo konieczne rozliczenie serwerowe.
- Testy 20 plików Node, w tym bunker-v40: progi poziomów, moc, koszt i rollback, blokady, rotacja, limit, zamrożenie Charyzmy, zakaz rozliczania porażek/przed przyjęciem/po terminie, zachowana oferta, raport i walidacja. Weryfikacja rzeczywistej przeglądarki i chmury pozostaje do testów. Następny moduł: Centrum dowodzenia; Zbrojownia pozostaje do doprecyzowania, nie implementować wstępnej adaptacji afiksów bez decyzji.
