# ASHEN — Akt II / Żelazne Prawo — grafiki 07–12

## Stan wdrożenia

Na tej gałęzi dodano mapowanie sześciu zatwierdzonych ilustracji w `test-build281/js/expeditions.js` i test `test-build281/tests/act2-boss-art.test.cjs`. Gałąź nie jest jeszcze gotowa do połączenia z `main` — pliki binarne obrazów **muszą zostać przeniesione** do `test-build281/assets/bosses/`.

Wymagane nazwy:
- `boss-07-komendant-polnocnej-bramy.webp`
- `boss-08-wilki-czarnej-linii.webp`
- `boss-09-zelazny-piec.webp`
- `boss-10-straznicy-zelaznego-konwoju.webp`
- `boss-11-sad-czerwonego-placu.webp`
- `boss-12-marszalek-bezprawia.webp`

Wszystkie obrazy zatwierdzone przez użytkownika: 1086 × 1448 px. Oryginały znajdują się w paczce `ASHEN_AKT_II_AKTUALIZACJA_Z_WDROZENIEM.zip` z rozmowy.

Po wgraniu zdjęć sprawdź: `cd test-build281 && node tests/act2-boss-art.test.cjs` i dopiero wtedy włącz gałąź do `main`. Nie aktualizuj Supabase, zasad walk, kont ani grafik Starć.

**Uwaga:** Repozytorium zawiera też podgląd o niepełnej funkcjonalności na poziomie głównym. Zmiany dotyczą wyłącznie `test-build281/`, w którym znajduje się system ekspedycji frakcyjnych.
