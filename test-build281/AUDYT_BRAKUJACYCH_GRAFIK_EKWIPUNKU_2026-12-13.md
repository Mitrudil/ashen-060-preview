# ASHEN — audyt brakujących grafik ekwipunku
Data: 13 grudnia 2026. Gałąź: `feature/tutorial-odkrywanie-v4`.

## Metoda
Porównano listę dokładnie 100 wpisów `js/ashen-060-base-catalog-121.js` z nazwami plików `.webp` w `assets/items/{weapons,armor,head,pants,boots,shirts,hands,accessories}`. Gdy `legacyId` jest niepuste, szukano obrazu o nazwie `legacyId.webp`; w przeciwnym razie `modernId.webp`. Dodatkowo sprawdzono zestawy `*_ART_IDS` w `js/game.js` pod kątem fizycznej obecności wskazanych plików.

**Ważne:** katalog 100 ma status `diagnostic_only_not_equippable` i `draft_not_for_production`. Znalezienie zgodnego legacy obrazu nie oznacza, że nowy modernId jest wdrożony w rozgrywce. Nie utożsamiać tych liczb z liczbą nowych, faktycznie ekwipowalnych przedmiotów.

## Wynik
- Z 100 pozycji katalogu koncepcyjnego: 75 ma odpowiadający plik obrazu, **25 nie ma odpowiadającego obrazu**.
- 11 brakujących obrazów to broń (nie generować na obecnym etapie na życzenie użytkownika).
- 14 brakujących obrazów to elementy ubioru.
- W zbiorach identyfikatorów przypisanych w `game.js` (`WEAPON_ART_IDS`, `ARMOR_ART_IDS`, `HEAD_ART_IDS`, `PANTS_ART_IDS`, `BOOTS_ART_IDS`, `SHIRT_ART_IDS`, `HANDS_ART_IDS`, `ACCESSORY_ART_IDS`, `EXTRA_HANDS_ART_IDS`, `MATERIAL_ART_IDS`) **nie ma odwołań do brakujących plików .webp**. W tym sensie istniejące aktywne mapowania grafik nie mają dziur.
- Wśród 10 opisanych wpisów kategorii `pancerz` katalogu koncepcyjnego nie wykryto braku; `base-09-07.webp` jest obecny jako dodatkowy dedykowany asset spodni.

## Brakujące 25 grafik katalogu koncepcyjnego
### Broń — 11 (na razie nie generować)
- `base-01-05` Samopał improwizowany
- `base-01-06` Pistolet Iglica
- `base-01-07` Pistolet Cerber
- `base-03-05` Kastet stalowy
- `base-03-07` Nóż kukri
- `base-04-04` Topór kolejowy
- `base-04-05` Kosa z odzysku
- `base-04-06` Dwuręczny tasak hutnika
- `base-05-04` Shuriken z odzysku
- `base-05-05` Łuk bloczkowy
- `base-05-06` Łuk refleksyjny Cień

### Głowa — 3
- `base-06-07` Hełm przemysłowy
- `base-06-08` Czapka szturmowa
- `base-06-09` Maska popiołowa

### Koszulki — 4
- `base-08-06` Koszulka polowa
- `base-08-07` Podkoszulek ochronny
- `base-08-08` Koszulka z włókna aramidowego
- `base-08-09` Koszulka pograniczna

### Spodnie — 3
- `base-09-06` Spodnie wyprawowe
- `base-09-08` Spodnie szturmowe
- `base-09-09` Spodnie z brezentu

### Buty — 4
- `base-10-06` Trzewiki skórzane
- `base-10-07` Buty hutnicze
- `base-10-08` Buty zwiadu
- `base-10-09` Buty szturmowe

## Kierunek
Priorytet potwierdzony przez użytkownika: grafiki ekwipunku przed grafikami fabularnymi. Kolejność: broń → kurtki/pancerze → wyposażenie głowy. **Ze względu na ograniczenie generowania grafik broni użytkownik kazał nie próbować ich teraz tworzyć.** Wśród pozostałych braków najlepiej rozpocząć od 3 grafik głowy, bo dla pancerzy w katalogu nie wykryto braków; następnie koszulki, spodnie, buty.

Nie publikowano nic na `main`. Audyt dotyczy obecności plików, nie kompletnego przeglądarkowego testu ładowania każdego z nich.
