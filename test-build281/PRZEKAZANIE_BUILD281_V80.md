# ASHEN Build 281 V80 — naprawa atrybutów i UI Szczęścia

- Usunięto błędny siódmy atrybut „Szczęście”, który w V79 powodował wyświetlanie `undefined` i `NaN` w mapie atrybutów.
- Przywrócono wyłącznie sześć rozwijalnych atrybutów: Siła, Zręczność, Wytrzymałość, Percepcja, Inteligencja, Charyzma.
- Szczęście jest premią wyposażenia, nie punktem atrybutu: pojedyncza dyskretna linia pod mapą Postaci.
- Usunięto dodatkową dużą ramkę z Ekwipunku i nieużywaną już funkcję panelu V79.
- Źródła Szczęścia nadal są dostępne w Wyprawach, a premie poszczególnych przedmiotów w ich opisach.
- Bez zmian w obliczeniach `luckBreakdown()`, łupach, ekwipunku, zapisach postaci i Supabase.

## Testy
`node --check js/game.js`, `node tests/test-ashen-v80-attributes.cjs`, `node tests/test-ashen-v78-startup.cjs`, `node tests/test-ashen-v77-artifact-luck.cjs`.

## Test ręczny
Postać: dokładnie 6 atrybutów, brak undefined/NaN, pod mapą linia Szczęście +X; Ekwipunek: brak panelu; Wyprawy: ta sama wartość Szczęścia.
