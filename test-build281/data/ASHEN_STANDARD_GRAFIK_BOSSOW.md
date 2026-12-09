# ASHEN — obowiązujący standard ilustracji bossów
Źródło: zatwierdzone zasady V150–V153 oraz rozmowy o Akcie II; obowiązuje przy każdym kolejnym akcie, również po rozpoczęciu nowego czatu.

1. Każdy boss ma **odrębny plik graficzny** (w grupowej walce można dodatkowo przygotować osobne wizerunki uczestników), nie wycinać osobnych kart z planszy zbiorczej.
2. Docelowy format ilustracji: **3:4, pełna sylwetka postaci**, cała broń i obuwie w kadrze. Dla zespołów pełne postacie i równomierne rozłożenie składu.
3. **Bez napisów, numerów, ramek i interfejsu** w samym pliku obrazu. Nazwa, liczba bossów i stan wyświetlane osobno przez grę.
4. Fotorealistyczna, mroczna postapokalipsa: fizycznie wiarygodna broń, pancerz, rdza, skóra, brud, dym i oszczędne światło. Unikać kreskówkowości i przypadkowego fantasy.
5. Obraz musi zgadzać się z **kanonem rozdziałów Starć** opisanym w `data/ASHEN_KANON_FABULY.md`: Akt II to Ziemie Bezprawia / ludzie Egzekutora; zarodniki, mutanty i anomalie dopiero w Akcie III.
6. Wyraźne różnice sylwetek i wyposażenia między bossami. W przypadku grup liczba przedstawionych antagonistów musi odpowiadać liczbie przeciwników z definicji walki.
7. Portrety nie mogą być przycięte w UI; używać naturalnych proporcji `object-fit: contain`. Nie zastępować grafikami innego bossa.
8. Wymiana obrazu ma być prostą podmianą pliku. Zmiany wizualne nie powinny zmieniać mechaniki, statystyk, zapisu chmurowego ani raportów.
9. Przed publikacją: kontrola kanonu, 3:4, pełnej sylwetki, liczby postaci, braku napisów i czytelności w miniaturze.
10. Niedoskonałe koncepcje oznaczać jako **robocze**. Nie przedstawiać ich jako zatwierdzonych ani instalowanych w grze, dopóki pliki nie zostaną rzeczywiście dodane do repozytorium i sprawdzone.

## Akt II — plan obrazów
| Boss | Nazwa | Liczba przeciwników | Scena |
|---|---|---:|---|
| 07 | Komendant Północnej Bramy | 1 | kontrolowany posterunek, wartownie, szlabany |
| 08 | Wilki Czarnej Linii | 2 | snajper i wojownik wręcz na opuszczonym węźle kolejowym |
| 09 | Chemik Czarnych Pieców | 1 | brudny chemik i płonąca rafineria, **bez zarodników** |
| 10 | Strażnicy Żelaznego Konwoju | 2 | ciężki strzelec i osłona konwoju, ciężarówki |
| 11 | Sąd Czerwonego Placu | 3 | Sędzia, Kat i Łowca na placu publicznych wyroków |
| 12 | Marszałek Bezprawia | 1 | wódz najemników przy Żelaznej Cytadeli |

## Standard jakości obrazu — zatwierdzony 9.12.2026 (obowiązuje od Aktu III)

11. **Bez globalnego kropkowania, ziarnienia i cyfrowego szumu.** Nie stosować film grain, losowych drobinek, przeostrzonego mikrokontrastu, "grunge everywhere", rozsypanych iskier i punktowych blików na całej powierzchni obrazu.
12. **Wyraźne materiały i czyste powierzchnie:** pancerz ma czytelną bryłę metalu, tkaniny pozostają matowe i włókniste, skóra nie wygląda jak rdza; zabrudzenia, zadrapania i korozja występują lokalnie i wynikają z historii obiektu, a nie jako jednorodna warstwa szumu.
13. **Hierarchia szczegółów:** najwyższa ostrość i kontrast na twarzy/sylwetce/broni; tło industrialne czytelne, ale uproszczone, z ograniczoną ilością mikrodetali; separacja planów światłem i atmosferą, bez nadmiaru cząsteczek.
14. **Weryfikacja dwóch skal:** oglądać ilustrację w pełnym rozmiarze i jako miniaturę w karcie ekspedycji; brak charakterystycznych jasnych i ciemnych kropek po zmniejszeniu jest warunkiem akceptacji.
15. **Wymiar eksportu 1086 × 1448 px (3:4).** Każdego bossa przygotowywać jako oddzielny plik WebP o pełnej sylwetce; zachować detal potrzebny do rozpoznania postaci, ale nie próbować zastępować go drobnoziarnistą teksturą.
16. **Akt II — bez natychmiastowej wymiany.** Bossowie 07–12 pozostają opublikowani w istniejących plikach. Ewentualna późniejsza poprawa oznacza podmianę obrazów bez zmian mechaniki lub nazw. Nowy standard stosujemy od początku przy pracach nad Aktem III.

### Kontrola jakości przed wdrożeniem
- [ ] Sprawdzenie obrazu w 100%: brak losowych kropek i nadmiernej szorstkości.
- [ ] Sprawdzenie obrazu w rozmiarze karty: kontury postaci i broni pozostają czytelne.
- [ ] Brak sztucznie świecących drobin na całej scenie; pył/iskry tylko jako uzasadniony detal miejscowy.
- [ ] Materiały odróżniają się fakturą, a brud nie zastępuje światłocienia.
- [ ] Zgodność z kanonem aktu oraz liczby przeciwników.
- [ ] Weryfikacja wymiarów dokładnie 1086 × 1448 px, osobnych plików i braku tekstu.
