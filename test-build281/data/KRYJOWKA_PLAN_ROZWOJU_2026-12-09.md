# ASHEN — Kryjówka / Schron 17: audyt i kierunek rozwoju
**Data:** 2026-12-09. **Priorytet:** grafiki, czytelność, brakujące funkcje. **Balans na samym końcu.**

## Stan istniejący — zweryfikowany w `test-build281/js/game.js`
- 6 modułów: Sypialnia (`bedroom`), Magazyn (`storage`), Warsztat (`workshop`), Legowisko towarzyszy (`sanctuary`), Garaż (`garage`), Ambulatorium (`infirmary`).
- Każde pomieszczenie ma 5 poziomów, koszt rozbudowy, wymagany poziom postaci, zapis `state.rooms` i stan najwyższego odblokowanego poziomu `state.roomUnlocked`.
- Wszystkie 30 docelowych obrazów (6×5) istnieje w `test-build281/assets/bunker/rooms/<id>-level<1-5>.webp`.
- Przekrój Schronu 17 to sześć wybieranych kafli modułów; wybrany moduł ma duży podgląd 16:9, opis, bonus, panel rozbudowy i odnośnik do odpowiedniej zakładki.
- Funkcje: Sypialnia — PD ze zwykłych wypraw; Magazyn — odzysk materiałów; Warsztat — redukcja kosztów ulepszeń; Legowisko — bonus aktywnego towarzysza; Garaż — czas zwykłych wypraw; Ambulatorium — maksymalne PŻ.
- Eksport/import zapisu JSON dostępny w zakładce Kryjówka; przed importem jest zabezpieczenie dotychczasowego zapisu.
- Testowe ustawianie poziomów 1–5 znajduje się w Laboratorium i **zmienia rzeczywisty zapis**, w tym trwałe odblokowanie najwyższych poziomów. Nie wykonywać masowych testów bez kopii postaci.

## Pierwsza poprawka już wdrożona
Commit `1cbce74dcffbdab3975454caa3a1aae66aa1fd61` w `main`:
1. Sypialnia używa `preserveAspectRatio="xMidYMid meet"` zamiast `slice` — pełny obraz nie jest przycinany.
2. Tekst dostępności poziomów sypialni rozróżnia wszystkie 5 poziomów, bez błędnego opisu „Poziom 3” dla 4 i 5.
3. Ścieżki sypialni korzystają z `APP_VERSION` do odświeżania obrazów jak reszta Kryjówki.
Nie zmieniono kosztów, bonusów, zapisów ani obrazów źródłowych.

## Propozycja dalszych pakietów (po weryfikacji wizualnej)
1. **Audyt 30 scen**: ocena jakości obrazu na każdym poziomie, ciągłości przestrzeni, skali mebli/urządzeń, widoczności rzeczywistego postępu, poprawności perspektywy. Zachować oryginalną spójność pomieszczeń; żadnych prymitywnych wycięć i nakładek.
2. **Spójna nawigacja Kryjówki**: miniatury + duży podgląd, jasno pokazane „poziom obecny” i „następny poziom”, przycisk podglądu zmian bez modyfikacji zapisu. Nie zmieniać funkcji niepotrzebnie.
3. **Przygotowanie indywidualnych ilustracji brakujących elementów UI** w standardzie ASHEN — cienkie ramki, przyciski i ikony jako pliki graficzne, nie zastępować ich prowizorycznymi ramkami CSS.
4. **Przywrócenie znaczenia pokoju jako miejsca**: ewentualnie interaktywne hotspoty w pomieszczeniach powiązane z istniejącymi zakładkami — Magazyn, Warsztat, Towarzysze, Transport, Postać. Najpierw projekt UX, potem wdrożenie.
5. **Bezpieczny tryb podglądu poziomów 1–5**, niezmieniający `state.rooms`, zasobów, `state.roomUnlocked`, bonusów ani zapisów; oddzielić od laboratoryjnych testów mechanik.
6. Sprawdzenie mobilnego layoutu, przewijania i dostępności przycisków; test otwierania wszystkich pomieszczeń.

## Decyzje do zachowania
- Grafiki są plikami, nie generowanymi fragmentami CSS.
- Pomieszczenia w Schronie 17 mają własne obrazy scen dla każdego poziomu.
- **Nie przenosić błędnych rozwiązań z dawnego projektu osady frakcyjnej**: budynki nie mogą stać na drogach, skala ma być sensowna, wstawki bez pasków i poszarpanych krawędzi.
- Nie wykonywać balansu kosztów/bonusów przed ukończeniem funkcji i oprawy.
- Kopie po etapach: cały GitHub ZIP oraz aktualny dokument przekazania do nowego czatu.
