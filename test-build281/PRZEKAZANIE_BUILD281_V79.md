# ASHEN — Build 281 V79

## Cel
Kontrola naliczania Szczęścia i lepsza widoczność źródeł w Postaci i Ekwipunku.

## Zakres zmian
- Jedno zestawienie Szczęścia w Postaci i Ekwipunku, z wyraźną sumą i podziałem źródeł.
- Szczegółowa lista bonusów opcjonalnie rozwijana.
- Dane pochodzą bezpośrednio z funkcji `luckBreakdown()` — bez równoległego algorytmu.
- Bez zmian w logice łupów, walkach, blokadzie sprzętu czy zapisach.
- Zachowano poprawkę startową V78 i źródła artefaktów V77.

## Testy
- `node --check js/game.js`
- `node tests/test-ashen-v78-startup.cjs`
- `node tests/test-ashen-v79-luck-audit.cjs`
- Kontrola integralności ZIP.

## Test ręczny
Sprawdź Postać oraz Ekwipunek: suma Szczęścia i rozbicie powinny być jednakowe. Porównaj z sekcją Wyprawy. Sprawdź zmianę setu i osadzenie artefaktu; dane odświeżają się po ponownym renderowaniu.

Nie zmieniono produkcyjnego Build 280 ani danych Supabase.
