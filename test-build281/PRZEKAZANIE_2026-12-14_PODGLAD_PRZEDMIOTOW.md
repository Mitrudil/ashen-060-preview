# ASHEN — wspólny podgląd przedmiotu — 14.12.2026

## Aktualny stan
Gałąź robocza: feature/tutorial-odkrywanie-v4, katalog test-build281. Repo źródłowe: Mitrudil/ashen-060-preview. Nie zmieniać głównej gałęzi repo źródłowego.
Wersja cache JS/CSS: `281-item-preview-unified-20261214-v1`.
Zmiany w gałęzi roboczej potwierdzone odczytem. Repo ashen-test/main nadal ma starszy cache; użytkownik musi uruchomić standardową synchronizację testową.

## Decyzje użytkownika
- Tła wyposażenia: odłożyć korekty do końcowego etapu graficznego. Zachować klimatyczne oryginalne tło stalowych karwaszy jako wzorzec stylistyczny (nie identyczne piksele). Nie zastępować zaakceptowanych grafik gładkim grafitem i nie regenerować przedmiotów. Bandana i cztery karwasze nie wymagają ponownego projektowania.
- Podgląd przedmiotu po Wyprawach ma być identyczny 1:1 z Ekwipunkiem. Wspólny renderer itemDetailContent istnieje już w game.js; różnica stylu wynikała z klasy przycisków przypisywanej wyłącznie w Ekwipunku.
- Broń jednoręczna: dwa równoczesne, niezależne przyciski Załóż · Prawa ręka i Załóż · Lewa ręka. Wybór ręki do porównania zmienia wyłącznie porównanie, nie akcje zakładania.
- Zachować wszystkie przyciski w istniejącym stylu graficznym V121, także w porównaniu, obsłudze artefaktów i zamykaniu. Nie zmieniać mechanik ani balansu.
- Po bieżących korektach UX wracamy do historii/samouczka; dalsze różnice tła odłożone.

## Zmiany techniczne
- `js/game.js` — `itemModalEquipActions`: niezależne data-hand=right/left; dla już założonej broni bieżący slot oznaczony i nieaktywny, drugi pozwala przełożyć, a Zdejmij pozostaje. Broń dwuręczna ma jeden przycisk. Inne sloty zachowują poprzednią logikę. Wspólny renderer używany również z raportów; akcje graficzne stosowane do wszystkich jego przycisków niezależnie od page. Porównanie ma aria-pressed. Zachowano zone255EquipmentLocked oraz istniejący handler itemEquipAfter.
- `css/style.css` — zachowanie pozycji graficznego przycisku zamykania i marginesu tytułu.
- `index.html` — odświeżenie cache obu plików.
- Commit JS: ac454c53ff4f9efc2abb3e5ec8b928fd7f045d15
- Commit CSS: a71f1caa5e9aa8d0d1e0b3b05a7e233bd03dbb80
- Commit cache: d959dd14a3c6b9137a60d3ab648cc580de58ed79
- Sprawdzenie składni całego game.js i izolowane testy generowania przycisków (prawa/lewa, niezależność porównania, założona broń, blokada, dwuręczna, buty, akcesoria, brak akcji w katalogu/handlarzu/materiałach). Ponowny odczyt potwierdził obecność zmian. Nie wykonano testu wizualnego w przeglądarce ani pełnego testu regresji.

## Weryfikacja użytkownika po synchronizacji
1. Otworzyć podgląd nowej broni jednoręcznej z Ekwipunku. Bez kliknięcia porównania założyć na lewą rękę.
2. Otworzyć inny przedmiot po udanej Wyprawie; porównać okno, przyciski i zamknięcie z Ekwipunkiem.
3. W obu oknach przełączyć porównanie prawa/lewa; oba przyciski założenia mają pozostać niezależne.
4. Sprawdzić broń dwuręczną, założoną broń i blokadę podczas wyprawy.
