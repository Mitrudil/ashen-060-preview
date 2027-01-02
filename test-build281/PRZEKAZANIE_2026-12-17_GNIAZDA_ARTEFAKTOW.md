# ASHEN – Gniazda artefaktów (17.12.2026)
- Użytkownik potwierdził miniaturę 44×44. Zrzuty tester281.172/173 ujawniły przestarzały panel podglądu 48 artefaktów w oknie przedmiotu.
- Usunięto panel testowy i jego stan. W oknie przedmiotu wolne gniazda (+) i przycisk Osadź artefakt otwierają listę posiadanych, wolnych i zgodnych egzemplarzy z mocą i właściwym efektem. W oknie artefaktu Osadź artefakt otwiera listę posiadanych przedmiotów z wolnym gniazdem, wyposażone najpierw. Nie pokazujemy 48 pozycji katalogu.
- Przycisk Osadź wywołuje dotychczasowe changeSocketArtifact z dokładnym UID; Wyjmij w obu oknach korzysta z istniejącej ścieżki. Bez zmian mechaniki, balansu, grafiki i danych gracza. Dowolne puste gniazdo wybiera następne wolne miejsce (gniazda nie mają indywidualnych typów).
- Test Node: rzeczywisty katalog i moduł gniazd, wybór zgodny ze stanem magazynu, identyczny efekt względem adaptera, montaż/demontaż UID, blokada, brak wolnego gniazda. Brak testu wizualnego w przeglądarce.
- Synchronizacja standardowym URUCHOM_SYNCHRONIZACJE.cmd, cache 281-artifact-sockets-20261217, Ctrl+F5. Nie nadpisywać main.
