# ASHEN – podgląd ikon artefaktów (17.12.2026)
- Tester potwierdził działanie osadzania V10. tester281.174.webp: zbędny jasny dymek systemowy przy najechaniu na osadzony artefakt; brak dużej ikony.
- Usunięto atrybut title z gniazd. Podpowiedź używa stylu i pozycjonowania viewport-aware prefiksów/sufiksów: grafika 82×82 (64×64 na małym ekranie), nazwa i efekt. Obsługa dotyku/fokusu/przewijania jak przy modyfikatorach.
- Efekt uwzględnia moc konkretnego egzemplarza z magazynu, gdy zachowano zgodny UID. Bez zmian mechaniki, miniatur gniazd i danych postaci. Test Node: render, brak title, poprawny obraz i efekt, wcześniejsze testy osadzania/wyjmowania.
- Cache 281-artifact-hover-20261217. Standardowa synchronizacja i Ctrl+F5. Wygląd do potwierdzenia przez testera.
