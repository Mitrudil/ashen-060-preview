# ASHEN — kanon pięcioaktowej historii (Build 281)

**Wiążące źródło:** `test-build281/js/game.js`, katalog przeciwników Starć, sekcje ROZDZIAŁ II–V. Pozostałe tryby (ekspedycje, anomalie, wyprawy) opowiadają **różne wątki tego samego aktu**, bez wyprzedzania tematyki następnych rozdziałów.

| Akt | Rozdział Starć | Poziomy Starć | Boss końcowy Starć | Motyw fabularny |
|---|---|---:|---|---|
| I | Złomowisko / ruiny | 1–10 | Król Złomowiska | Ruiny, szabrownicy, pierwsze ślady Upadku |
| II | **Ziemie Bezprawia** | 11–20 | **Egzekutor** | Haracze, gang Czarnej Linii, karawany, rafinerie, najemnicy, dominacja nad osadami |
| III | **Skażona Strefa** | 21–30 | **Matka Skażenia** | Zarodniki, mutanci, eksperymenty biologiczne, kwarantanna, toksyczna strefa |
| IV | **Martwy Sektor** | 31–40 | **Strażnik Zero** | Fabuła i przeciwnicy wyłącznie według rozdziału IV w game.js |
| V | **Rdzeń Otchłani** | 41–50 | **Serce Otchłani** | Najgłębsze szyby i serce dawnego reaktora; finał według rozdziału V w game.js |

## Ekspedycje frakcyjne

- **Akt I — Prawo Popiołu:** bossowie 1–6, ostatni: Strażnik Bunkra (B-9). B-9 może zawierać ślady prowadzące dalej, ale nie rozstrzyga jeszcze źródła skażenia.
- **Akt II — Żelazne Prawo:** bossowie 7–12, opowieść o organizacji Egzekutora: Komendant Północnej Bramy, Wilki Czarnej Linii, Chemik Czarnych Pieców, Strażnicy Żelaznego Konwoju, Sąd Czerwonego Placu, Marszałek Bezprawia. **Nie walczymy ponownie z samym Egzekutorem** — to finał Starć.
- **Akt III:** dopiero tutaj wolno wprowadzać zarodniki, anomalię, kwarantannę, biologiczne mutacje i postacie z nimi związane. Stare pomysły „Matka Zarodników”, „Oddział NUL” i „Serce Rezonatora” NIE są bossami Aktu II i nie należy automatycznie dodawać ich do III bez sprawdzenia fabuły.

## Reguły obowiązujące przy kolejnych zmianach

1. **Najpierw odczytaj aktualny rozdział Starć z `js/game.js`** i spisz dozwolone motywy, lokacje, frakcje i bossów końcowych.
2. Ekspedycje muszą rozwijać wątek równoległy, a nie powtarzać dokładnie bossów Starć.
3. Nie przenoś motywów aktu N+1 do aktu N tylko dlatego, że pasują do ogólnej postapokalipsy.
4. Najpierw aktualizuj spójny katalog i mechanikę serwera, potem UI. Sprawdź zgodność nazw, składów, progresji i opisów.
5. Przy dodawaniu Aktu III lub zmianie Aktu II uruchom `node test-build281/tests/ashen-act-story-guard.js` z katalogu repozytorium (lub z katalogu `test-build281`: `node tests/ashen-act-story-guard.js`).
6. Balans statystyk i nagród jest osobnym, **odroczonym** etapem prac; nie zmieniaj go przy poprawkach fabuły.
