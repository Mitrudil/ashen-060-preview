# ASHEN — pakiet 14 grafik ekwipunku (13 grudnia 2026)

Stan: przygotowano **14 grafik WebP, 512×512**, z obrazów wygenerowanych i wybranych przez użytkownika podczas rozmowy. Pliki są w załączonej do rozmowy paczce **ASHEN_Ekwipunek_14_grafik_V1.zip**, zawierającej foldery gry, podgląd HTML, manifest, README i skrypt PowerShell do publikacji w gałęzi testowej.

**Uwaga:** ZIP jest w rozmowie, lecz **jego binarna zawartość nie została opublikowana na GitHubie**. Wdrożenie wymaga uruchomienia dołączonego `PUBLIKUJ_NA_GITHUB_TEST.ps1` po rozpakowaniu (Git i uprawnienia), lub ręcznego umieszczenia plików w odpowiednich folderach. Nie deklarować wdrożenia do gry/na GitHubie do czasu potwierdzenia.

## Wykaz

| ID | Nazwa | Ścieżka w repozytorium | Akceptacja |
| --- | --- | --- | --- |
| base-08-06 | Koszulka polowa | assets/items/shirts/base-08-06.webp | tak |
| base-08-07 | Podkoszulek ochronny | assets/items/shirts/base-08-07.webp | tak, oczyszczone tło |
| base-08-08 | Koszulka z włókna aramidowego | assets/items/shirts/base-08-08.webp | tak |
| base-08-09 | Koszulka pograniczna | assets/items/shirts/base-08-09.webp | tak |
| base-09-06 | Spodnie wyprawowe | assets/items/pants/base-09-06.webp | **do osobnego potwierdzenia** |
| base-09-08 | Spodnie szturmowe | assets/items/pants/base-09-08.webp | tak, drugi wariant |
| base-09-09 | Spodnie z brezentu | assets/items/pants/base-09-09.webp | tak |
| base-10-06 | Trzewiki skórzane | assets/items/boots/base-10-06.webp | tak |
| base-10-07 | Buty hutnicze | assets/items/boots/base-10-07.webp | tak, TRZECI wariant |
| base-10-08 | Buty zwiadu | assets/items/boots/base-10-08.webp | tak, DRUGI wariant |
| base-10-09 | Buty szturmowe | assets/items/boots/base-10-09.webp | tak |
| base-06-07 | Hełm przemysłowy | assets/items/head/base-06-07.webp | tak |
| base-06-08 | Czapka szturmowa | assets/items/head/base-06-08.webp | tak, wersja bojowa |
| base-06-09 | Maska popiołowa | assets/items/head/base-06-09.webp | tak |

Pełne ścieżki mają przedrostek `test-build281/`.

## Stan wdrożenia mechanik

`js/ashen-060-base-catalog-121.js` jest katalogiem diagnostycznym ze statusem `diagnostic_only_not_equippable`; sam obraz o ID `base-XX-YY` **nie dodaje** przedmiotu do ekwipunku. Kod `game.js` nadal korzysta z istniejących legacy ID w mapach `*_ART_IDS`; ten pakiet ich nie nadpisuje, nie zmienia statystyk i nie wywołuje publikacji `main`.

Przed wdrożeniem do działającej gry: potwierdzić niejednoznaczny obraz `base-09-06`, opublikować assety w gałęzi testowej, zintegrować wybrany katalog przedmiotów i przetestować ładowanie w przeglądarce. Nie obiecywać dostępu do nowych przedmiotów przed integracją danych i logiki.
