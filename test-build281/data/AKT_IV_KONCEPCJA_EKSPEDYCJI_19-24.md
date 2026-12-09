# ASHEN — Akt IV: Martwy Sektor — katalog ekspedycji 19–24 (koncepcja robocza)
**Data:** 2026-12-09. **Status:** projekt zatwierdzony wizualnie, definicje wdrożone do serwera; publikacja binarnych obrazów wymaga potwierdzenia po uruchomieniu instalatora. **Balans wyłącznie na końcu.**

## Kanon
Na podstawie `js/game.js`, Starcia 31–40: wojskowe bramy, implanty, snajperzy tuneli, laboratoryjne śluzy, syntetyczny żołnierz Echo-6, zwiadowcy z czerwonym wizjerem, hydrauliczne egzoszkielety, zaginione oddziały, Strażnik Zero. To świat **systemów obronnych, automatów, instalacji, żołnierzy po latach izolacji** — przejście od biologicznego Aktu III w kierunku technicznego Aktu V.

Finał Starć, **Strażnik Zero**, pozostaje odrębny. Ekspedycje nie powtarzają przeciwników z listy Starć 31–40.

## Oś fabularna
Po odzyskaniu zapisów Architekta Izolacji frakcja odnajduje szereg wciąż działających stacji sygnałowych Martwego Sektora. Ślady rozkazów ujawniają zamknięty łańcuch dowodzenia, którego zadaniem było utrzymanie korytarzy prowadzących w stronę dawnego reaktora. Zwycięstwo nad dowódcą tej sieci otwiera trop do Rdzenia Otchłani, nie wyjaśniając jeszcze tajemnicy rdzenia.

## Bossowie i koncepcja graficzna
| ID | Boss | Przeciwnicy | Miejsce i wygląd |
|---|---|---:|---|
| 19 | **Naczelnik Śluz** | 1 | Drobny, surowy dowódca w odpornym, niepełnym kombinezonie ciśnieniowym, obity stalowymi płytami; broń impulsowa i mechaniczny klucz awaryjny; wrota śluzy, zimne białe światło i ostrzegawcze pasy. Nie przypomina masywnego Architekta Izolacji. |
| 20 | **Patrol Czerwonego Sygnału** | 2 | Dwóch wyraźnie różnych żołnierzy: smukły zwiadowca z czerwonym wizjerem i niski ciężki operator karabinu; opuszczona stacja przekaźnikowa z mrocznym pomieszczeniem radiowym. Wizerunki obu w jednej pionowej scenie. |
| 21 | **Żelazny Cerber** | 1 | Wielka czteronożna autonomiczna maszyna ochronna, mechaniczne łapy, pancerz matowej stali, sensory zamiast oczu; podziemny peron towarowy, zimny reflektor i cień pomiędzy filarami. **Nie mutant i nie wilk z Aktu II.** |
| 22 | **Oddział Protokół Nocny** | 3 | Trzech kontrastowych przeciwników: ciężki tarczownik w przedwojennym egzoszkielecie, operator z bronią długą i szczupła inżynierka z narzędziem zakłócającym; korytarz bezpieczeństwa. **Nie kopiować układu ani sylwetek Straży H-13**: zróżnicować płcie, pozycje, wyposażenie i scenerię. |
| 23 | **Widmowy Operator** | 1 | Samotny zamaskowany kontroler łączności z licznymi antenami i zwisającymi kablami przy plecach, asymetryczny sprzęt elektroniczny, komora głównego przekaźnika; wiarygodna technologia, nie duch/fantasy. |
| 24 | **Marszałek Głuchej Sieci** | 1 | Finał Aktu IV. Sędziwy naczelny dowódca w minimalistycznym ciężkim kombinezonie centrum dowodzenia, z aparatem podtrzymującym krążenie, w dłoni metalowa laska identyfikacyjna; gigantyczna sala z ekranami martwego sektora i opuszczonym stołem sztabowym. **Nie Strażnik Zero** oraz nie powtórzenie Marszałka Bezprawia / Architekta Izolacji: inna sceneria, sylwetka i charakter. |

## Zasady ilustracji
- Sześć **osobnych** pionowych scen 3:4, eksport 1086×1448 WebP; pełne sylwetki, nie obcinać broni ani stóp.
- Bez tytułów, UI, numerów, dekoracyjnych ramek; naturalne tabliczki i oznaczenia otoczenia dozwolone.
- Brak cyfrowego ziarnienia, przypadkowych kropek, zbędnych iskier; mocna czytelna sylwetka.
- Zróżnicowanie bohaterów, oświetlenia i przestrzeni; unikać sześciu podobnych korytarzy.
- Wszystkie grafiki mają podlegać wyborowi i zatwierdzeniu użytkownika — nie podmieniać zatwierdzonego wariantu.
- Przed wdrożeniem sprawdzić, czy lista nie koliduje z późniejszymi decyzjami fabularnymi i aktualnym kodem.

## Stan wdrożenia
- [x] Analiza kanonu Starć 31–40.
- [x] Propozycja sześciu bossów frakcyjnych 19–24 i ich lokacji.
- [x] Zatwierdzenie ostatecznych wizerunków i eksport 6 osobnych grafik WebP.
- [ ] Potwierdzenie publikacji 6 obrazów w repozytorium (instalator WDROZ_AKT_IV.bat).
- [x] Katalog i funkcje serwerowe wdrożone, statystyki są robocze, **bez balansu**.
- [x] Test odczytu definicji 19–24 i składu przeciwników.
- [ ] Test pełnej, rzeczywistej ekspedycji i obecności obrazów w UI po publikacji.
