# ASHEN Build 281 — V85

## Zmiany
- Trzy przyciski zwykłych wypraw: nowy wygląd industrialny, metaliczny, narożniki ścięte, dekoracyjne nity, symbole wyprawowe.
- Podczas aktywnej wyprawy: wyraźny stan „WYPRAWA W TOKU”, przycisk nieaktywny.
- Hover, focus klawiaturą, active i responsywność.
- Mechanika wypraw, blokada ekwipunku, Szczęście, zapisy i raporty bez zmian.
- Aktualizacja ograniczona do katalogu test-build281/, produkcyjnego Build 280 nie dotykać.

## Testy
- node --check js/game.js; node --check js/ashen-build.js
- node tests/test-ashen-v85-buttons.cjs
- regresja V78 i V83/V84.
- Nie wykonano testów przeglądarkowych.
