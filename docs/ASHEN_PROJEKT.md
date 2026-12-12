# ASHEN — Kroniki Upadku: dokument główny projektu

> Stan wiedzy: 2026-12-12. Dokument jest źródłem ustaleń projektowych; NIE zastępuje testów kodu. Każda aktualizacja gry powinna aktualizować ten plik w tym samym pakiecie zmian.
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
- Elementy ozdobne interfejsu (ramki, ikony, przyciski) mają być autorskimi assetami graficznymi, a nie odtwarzanymi przypadkowo w CSS.
- Jednolity styl cienkich ramek; treści wycentrowane, bez wychodzenia poza pola.
- Zielone przyciski zatwierdzania, czerwone usuwania; wspólny styl globalny.
- Menu boczne ma własne ikony; kredyty i złom znajdują się na górnym pasku.
- W Postaci ramka punktów do rozdania ma być spójna z resztą, przy atrybutach ikona informacji; wyświetlać Szczęście.
- Podglądy przedmiotów i opisy bonusów otwierają się w oknach nakładanych, bez niszczenia układu i przewijania.
- W Zestawach aktywny zestaw jest podświetlany na zielono; możliwość wyświetlenia pełnych bonusów poprzez „i” w osobnym oknie.
- W osadzie budynki muszą mieścić się w przeznaczonych miejscach (nie na drogach), zachowywać odpowiednią skalę i dawać wyraźnie inne wizualnie poziomy rozbudowy.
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
- Pięć regionów, regeneracja Rezonatora odpowiednio 12/24/36/48/72 godzin. Osobny licznik regionów, ale wybranie jednej anomalii blokuje pozostałe do regeneracji zgodnie z mechaniką.
- Artefakty tylko w Anomaliach; 8 rodzin × 6 wariantów = 48 typów, bez prefiksów/sufiksów.
- Rezonans liczy maksymalnie sześć najsilniejszych egzemplarzy z rodziny, powtórzenia dozwolone; progi aktywacji 3 i 6.
- Dziennik odkryć pozwala powtórnie czytać historię.

## 7. Fabuła i bossowie — ZATWIERDZONE / DO WERYFIKACJI W KODZIE
- Wspólny pięcioaktowy świat; Starcia, Anomalie i Ekspedycje opowiadają różne wątki/odwiedzają inne lokacje; postęp rozdziałami w Starciach i Anomaliach.
- Katalog docelowy: 30 bossów ekspedycji, po 6 na akt.
- Akt II „Żelazne Prawo”: bandyci, najemnicy, rafinerie i Egzekutor; skażenie i zarodniki przesunięte fabularnie później. Maksymalnie jeden samotny człowiek-boss na akt, reszta to grupy, bestie i ludzie w maszynach.
- Zatwierdzone grafiki Aktu II #07–12, Aktu III #13–18, Aktu IV #19–24 i Aktu V #25–30. Szczegóły artystyczne zachowane w historii rozmów; dokładne ścieżki assetów do odczytu z repozytorium.
- Szczególnie: #11 Sąd Czerwonego Placu (Sędzia, Kat, Łowca); #12 Marszałek Bezprawia (pancerz wspomagany, czerwone mechaniczne oko, futrzany kołnierz i płaszcz).

## 8. Kryjówka, magazyn i handel
- Kryjówka: magazyn, sypialnia, warsztat, legowisko, garaż, ambulatorium — po 5 etapów rozbudowy.
- Sypialnia: 5 różnych, stylistycznie zgodnych z ASHEN ilustracji; unikać powtarzalnych kadrów i identycznego ustawienia łóżka.
- Magazyn: niedawne poprawki kafelków i teł; szczegółowy stan po V63 wymaga inspekcji.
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


### Rozszerzenie kolekcji — 2026-12-12, Build 281 (kolejna rewizja)
- **WDROŻONE W KODZIE:** `Lis pustkowi` (ID `fox`) — od poziomu postaci 8, trzy etapy treningu (postać 10/16/24, towarzysz 2/4/6), bazowa szansa 12/22/32% na 20–50 dodatkowych kredytów po zwycięskiej zwykłej wyprawie. Nagroda zapisywana w raporcie i dopisywana do zasobów.
- **NOWA PROPOZYCJA WDROŻONA DO TESTÓW:** `Sowa ruin` (ID `owl`) — od poziomu postaci 20, trzy etapy treningu (postać 22/28/35, towarzysz 2/4/6), bazowa szansa 12/20/30% na 1–2 dodatkowe środki medyczne po zwycięskiej zwykłej wyprawie. Nagroda zapisywana w raporcie i magazynie.
- Oba zwierzęta korzystają z tych samych trzech kosztów treningu, wzoru rozwoju poziomu (+1,5% premii bazowej na poziom) i wzrostu premii z Legowiska (+2,5% na poziom powyżej 1) co istniejący katalog; szanse ograniczone do 100%.
- **GRAFIKI:** po trzy pola zastępcze, bez finalnych ilustracji. Szczur nadal czeka na finalne trzy obrazy. Wizualizacje lisa i sowy dopracujemy oddzielnie.
- **NIE WYKONANO:** testów manualnych w przeglądarce ani pomiarów balansu. Status wdrożenia odnosi się do zapisania kodu, nie do zweryfikowania pełnego działania.
- **Zmiana kodu:** `b8acee4`. **Odświeżenie cache strony:** `c280522`.

## 10. Aktualny backlog
1. Wykonać trzy finalne, spójne grafiki Szczura kanałowego (pysk w prawo), stopniowanie sylwetki i wyposażenia, podłączyć po akceptacji.
2. Przetestować Lisa pustkowi i Sowę ruin na wszystkich trzech etapach; zatwierdzić ich kierunek artystyczny i finalne bonusy.
3. Audyt kodu Towarzyszy: pełen katalog, poziomowanie bez limitu, efekty każdego poziomu, Legowisko, spójność teł.
4. Uporządkować magazyn i usunąć „Materiały testowe”; ustalić magazyn artefaktów.
5. Zaprojektować mechanikę handlarzy i ekonomię bez zbędnego sklepu.
6. Sprawdzać dokumentację, historię commitów i działanie gry przy każdej następnej aktualizacji.

## 11. Dziennik zmian dokumentacji
- **2026-12-12:** założono stały dokument po stwierdzeniu przerw w poprzednim dokumentowaniu; odtworzono zatwierdzone zasady z rozmów i skojarzono Build 281 z commitami GitHub. Nie wykonano pełnego audytu kodu.

- **2026-12-12 (rewizja):** dodano Lisa pustkowi i nową propozycję Sowa ruin, wraz z trzema etapami treningu, bonusami wypraw i polami na obrazy. Historia commitów w sekcji 9.
