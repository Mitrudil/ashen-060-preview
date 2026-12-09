-- ASHEN Akt V: bossowie ekspedycji 25–30.
-- Wartości HP, obrażeń, kosztów i limitów są placeholderami technicznymi.
-- Balans gry będzie wykonany na końcu prac nad zawartością.
-- Migracja ze stanu servera ASHEN 9 grudnia 2026; nie nadpisuj nowszych funkcji na podstawie starego pliku.
-- Boss 30 Herold Otchłani nie jest Serce Otchłani (boss Starć nr 50).

CREATE OR REPLACE FUNCTION public.ashen_expedition_boss(p_boss integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
begin
 case p_boss
  when 1 then
   return jsonb_build_object(
    'id',1,
    'name','Rzeźnik ze Złomowiska',
    'location','Złomowisko Alfa',
    'difficulty','Łatwy',
    'kind','Humanoidalny boss',
    'summary','Samotny watażka szabrowników. Dobry na pierwszą wspólną walkę 2–3 osób.',
    'portrait','boss-01-rzeznik.webp',
    'min_players',2,'max_players',5,
    'enemies',jsonb_build_array(
      jsonb_build_object('name','Rzeźnik ze Złomowiska','role','Dowódca szabrowników','portrait','boss-01-rzeznik.webp','hp',230,'armor',12,'dodge',8,'acc',10,
        'attacks',jsonb_build_array(
          jsonb_build_object('name','Tasak ze stali odpadowej','min',18,'max',28,'power',1,'accuracy',5,'critPp',4),
          jsonb_build_object('name','Hak do rozpruwania','min',11,'max',18,'power',0.8,'accuracy',3,'critPp',0)
        )
      )
    )
   );
  when 2 then
   return jsonb_build_object(
    'id',2,
    'name','Kanałowy Pożeracz',
    'location','Kanały pod Strefą 9',
    'difficulty','Średni',
    'kind','Pojedynczy mutant',
    'summary','Wielki zmutowany drapieżnik o wysokim PŻ i ciężkich obrażeniach.',
    'portrait','boss-02-pozeracz.webp',
    'min_players',2,'max_players',5,
    'enemies',jsonb_build_array(
      jsonb_build_object('name','Kanałowy Pożeracz','role','Bestia skażonych tuneli','portrait','boss-02-pozeracz.webp','hp',380,'armor',18,'dodge',6,'acc',12,
        'attacks',jsonb_build_array(
          jsonb_build_object('name','Szarża szczęk','min',20,'max',32,'power',1,'accuracy',6,'critPp',6),
          jsonb_build_object('name','Rozszarpanie pazurami','min',14,'max',24,'power',0.9,'accuracy',4,'critPp',2)
        )
      )
    )
   );
  when 3 then
   return jsonb_build_object(
    'id',3,
    'name','Trzej Bracia Rdzy',
    'location','Opuszczona Fabryka',
    'difficulty','Średni+',
    'kind','Grupa elit',
    'summary','Trzech przeciwników o różnych rolach. To jeszcze nie endgame, ale już trzeba dobrze dobrać drużynę.',
    'portrait','boss-03-tarczownik.webp',
    'min_players',2,'max_players',5,
    'enemies',jsonb_build_array(
      jsonb_build_object('name','Brat Tarczownik','role','Ciężki frontliner','portrait','boss-03-tarczownik.webp','hp',180,'armor',22,'dodge',6,'acc',8,
        'attacks',jsonb_build_array(
          jsonb_build_object('name','Młot warsztatowy','min',15,'max',24,'power',1,'accuracy',4,'critPp',2)
        )
      ),
      jsonb_build_object('name','Brat Mechanik','role','Wsparcie ogniowe','portrait','boss-03-mechanik.webp','hp',140,'armor',10,'dodge',8,'acc',12,
        'attacks',jsonb_build_array(
          jsonb_build_object('name','Pistolet gwoździowy','min',13,'max',21,'power',1,'accuracy',6,'critPp',4)
        )
      ),
      jsonb_build_object('name','Brat Strzelec','role','Precyzyjny eliminator','portrait','boss-03-strzelec.webp','hp',130,'armor',8,'dodge',10,'acc',14,
        'attacks',jsonb_build_array(
          jsonb_build_object('name','Karabin z odzysku','min',15,'max',25,'power',1,'accuracy',7,'critPp',6)
        )
      )
    )
   );
  when 4 then
   return jsonb_build_object('id',4,'name','Pies Theta','location','Ruiny osiedla','difficulty','Średni+','kind','Zmutowana bestia','summary','Zbiegły z programu Theta drapieżnik. Metalowa uprząż i łańcuchy zdradzają dawne eksperymenty.','portrait','boss-04-pies-theta.webp','min_players',1,'max_players',5,'enemies',jsonb_build_array(jsonb_build_object('name','Pies Theta','role','Zmutowana bestia','portrait','boss-04-pies-theta.webp','hp',490,'armor',14,'dodge',24,'acc',17,'attacks',jsonb_build_array(jsonb_build_object('name','Szarża z cienia','min',17,'max',28,'power',1.0,'accuracy',12,'critPp',8),jsonb_build_object('name','Rozszarpanie','min',12,'max',21,'power',0.9,'accuracy',14,'critPp',5)))));
  when 5 then
   return jsonb_build_object('id',5,'name','Doktor Zarazy','location','Stary szpital','difficulty','Trudny','kind','Dawny lekarz i eksperymentator','summary','Jego fiolki i archiwum medyczne prowadzą do bunkra oznaczonego B-9.','portrait','boss-05-doktor-zarazy.webp','min_players',1,'max_players',5,'enemies',jsonb_build_array(jsonb_build_object('name','Doktor Zarazy','role','Dawny lekarz i eksperymentator','portrait','boss-05-doktor-zarazy.webp','hp',630,'armor',23,'dodge',11,'acc',21,'attacks',jsonb_build_array(jsonb_build_object('name','Zatruty skalpel','min',23,'max',35,'power',1.0,'accuracy',9,'critPp',7),jsonb_build_object('name','Wstrzyknięcie serum','min',16,'max',27,'power',1.0,'accuracy',12,'critPp',8)))));
  when 6 then
   return jsonb_build_object('id',6,'name','Strażnik Bunkra','location','Posterunek B-9','difficulty','Trudny+','kind','Opancerzony strażnik','summary','Ostatni strażnik dokumentacji skażenia. Finał Aktu I: Prawo Popiołu.','portrait','boss-06-straznik-bunkra.webp','min_players',1,'max_players',5,'enemies',jsonb_build_array(jsonb_build_object('name','Strażnik Bunkra','role','Opancerzony strażnik','portrait','boss-06-straznik-bunkra.webp','hp',900,'armor',43,'dodge',6,'acc',24,'attacks',jsonb_build_array(jsonb_build_object('name','Seria z działka','min',25,'max',41,'power',1.0,'accuracy',6,'critPp',6),jsonb_build_object('name','Uderzenie tarczą','min',20,'max',32,'power',1.1,'accuracy',4,'critPp',3)))));
  when 7 then
   return '{"id":7,"name":"Komendant Północnej Bramy","location":"Posterunek Północny","difficulty":"Trudny+","kind":"Poborca szlaków","summary":"Dowodzi posterunkiem pobierającym haracz od karawan. Jego upadek otwiera drogę na Ziemie Bezprawia.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Komendant Północnej Bramy","role":"Dowódca posterunku","hp":1100,"armor":31,"dodge":15,"acc":24,"attacks":[{"name":"Impuls zakłócający","min":24,"max":38,"power":1,"accuracy":10,"critPp":6}]}]}'::jsonb;
  when 8 then
   return '{"id":8,"name":"Wilki Czarnej Linii","location":"Opuszczony Węzeł Kolejowy","difficulty":"Trudny+","kind":"Elitarni najemnicy","summary":"Dwoje elitarnych zabójców gangu Czarnej Linii, znanego ze Starć. Kontrolują szlaki handlowe i usuwają świadków.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Wilk — Snajper","role":"Egzekutor szlaków","hp":800,"armor":22,"dodge":24,"acc":27,"attacks":[{"name":"Precyzyjny strzał","min":27,"max":43,"power":1,"accuracy":13,"critPp":9}]},{"name":"Wilk — Ostrze","role":"Egzekutor szlaków","hp":950,"armor":36,"dodge":13,"acc":19,"attacks":[{"name":"Salwa śrutowa","min":23,"max":36,"power":1,"accuracy":6,"critPp":4}]}]}'::jsonb;
  when 9 then
   return '{"id":9,"name":"Chemik Czarnych Pieców","location":"Rafineria Czarnych Pieców","difficulty":"Bardzo trudny","kind":"Chemik nielegalnej rafinerii","summary":"Wytwarza paliwo oraz ładunki wybuchowe dla band Egzekutora. Jego rafineria napędza wojnę o szlaki.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Chemik Czarnych Pieców","role":"Chemik rafinerii","hp":1900,"armor":38,"dodge":5,"acc":23,"attacks":[{"name":"Chmura żrących zarodników","min":31,"max":48,"power":1,"accuracy":9,"critPp":5}]}]}'::jsonb;
  when 10 then
   return '{"id":10,"name":"Strażnicy Żelaznego Konwoju","location":"Droga Żelaznych Wraków","difficulty":"Bardzo trudny","kind":"Ochrona konwoju","summary":"Dwaj dowódcy osłaniają transporty broni, paliwa i zagrabionych zapasów dla Egzekutora.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Strażnik Pancerny","role":"Strażnik konwoju","hp":1450,"armor":44,"dodge":11,"acc":28,"attacks":[{"name":"Karabin szynowy","min":34,"max":54,"power":1,"accuracy":10,"critPp":8}]},{"name":"Strażnik Strzelec","role":"Strażnik konwoju","hp":1100,"armor":59,"dodge":4,"acc":20,"attacks":[{"name":"Uderzenie siłownika","min":27,"max":42,"power":1,"accuracy":4,"critPp":3}]}]}'::jsonb;
  when 11 then
   return '{"id":11,"name":"Sąd Czerwonego Placu","location":"Czerwony Plac","difficulty":"Ekstremalny","kind":"Trybunał Egzekutora","summary":"Trzej wykonawcy prawa Egzekutora: Sędzia, Kat i Łowca. Odpowiadają za sądy nad ludźmi z wolnych osad.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Sędzia Czerwonego Placu","role":"Wykonawca prawa","hp":1250,"armor":67,"dodge":3,"acc":18,"attacks":[{"name":"Młot kwarantanny","min":29,"max":46,"power":1,"accuracy":5,"critPp":3}]},{"name":"Kat Żelaznego Sądu","role":"Wykonawca prawa","hp":970,"armor":33,"dodge":18,"acc":31,"attacks":[{"name":"Impuls gaśniczy","min":26,"max":42,"power":1,"accuracy":12,"critPp":7}]},{"name":"Łowca Skazańców","role":"Wykonawca prawa","hp":1050,"armor":29,"dodge":19,"acc":35,"attacks":[{"name":"Seria egzekucyjna","min":36,"max":55,"power":1,"accuracy":12,"critPp":11}]}]}'::jsonb;
  when 12 then
   return '{"id":12,"name":"Marszałek Bezprawia","location":"Żelazna Cytadela","difficulty":"Ekstremalny+","kind":"Naczelny dowódca Egzekutora","summary":"Finał Aktu II. Dowodzi wojskami Egzekutora i trzyma w ryzach szlaki, konwoje oraz osady. Jego klęska osłabia władzę Egzekutora.","min_players":1,"max_players":5,"act":2,"enemies":[{"name":"Marszałek Bezprawia","role":"Dowódca armii","hp":3700,"armor":55,"dodge":8,"acc":34,"attacks":[{"name":"Fala rezonansowa","min":40,"max":64,"power":1,"accuracy":11,"critPp":10}]}]}'::jsonb;


  when 13 then
   return '{"id":13,"name":"Nadzorca Czarnego Kordonu","location":"Brama Kwarantanny","difficulty":"Ekstremalny","kind":"Dowódca blokady i dron patrolowy","summary":"Przełamanie ostatniego kordonu odkrywa zapisy o zatrzymywaniu ewakuowanych. W jego arsenale pracuje ciężki dron patrolowy.","enemies":[{"name":"Nadzorca Czarnego Kordonu","role":"Dowódca kwarantanny","hp":2400,"armor":62,"dodge":13,"acc":34,"attacks":[{"name":"Seria kontrolna","min":40,"max":64,"power":1,"accuracy":11,"critPp":8}]},{"name":"Dron Kordonu","role":"Mobilny patrol","hp":1150,"armor":78,"dodge":9,"acc":28,"attacks":[{"name":"Automatyczna salwa","min":31,"max":46,"power":1,"accuracy":8,"critPp":4}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-13-nadzorca-czarnego-kordonu.webp"}'::jsonb;
  when 14 then
   return '{"id":14,"name":"Siostry Izolatorium","location":"Skrzydło Izolacyjne C","difficulty":"Ekstremalny","kind":"Duet zakażonych sanitariuszek","summary":"W zapieczętowanym izolatorium personel prowadził eksperymenty długo po ewakuacji miasta.","enemies":[{"name":"Siostra Kontroli","role":"Unieruchamianie i obrona","hp":1900,"armor":66,"dodge":17,"acc":31,"attacks":[{"name":"Impuls unieruchamiający","min":43,"max":68,"power":1,"accuracy":10,"critPp":7}]},{"name":"Siostra Odkażania","role":"Chemiczne wsparcie","hp":1700,"armor":43,"dodge":24,"acc":36,"attacks":[{"name":"Strumień odkażający","min":37,"max":59,"power":1,"accuracy":12,"critPp":8}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-14-siostry-izolatorium.webp"}'::jsonb;
  when 15 then
   return '{"id":15,"name":"Pożeracz Zbiorników","location":"Oczyszczalnia Ścieków","difficulty":"Ekstremalny+","kind":"Pojedyncza zmutowana bestia","summary":"Mutant z rezerwuaru C-4 zanieczyszcza wodę całej strefy. Jego gniazdo prowadzi do instalacji laboratorium.","enemies":[{"name":"Pożeracz Zbiorników","role":"Ciężki mutant","hp":4300,"armor":78,"dodge":10,"acc":31,"attacks":[{"name":"Uderzenie masywną łapą","min":51,"max":81,"power":1,"accuracy":9,"critPp":9}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-15-pozeracz-zbiornikow.webp"}'::jsonb;
  when 16 then
   return '{"id":16,"name":"Straż Laboratorium H-13","location":"Archiwum Laboratorium H-13","difficulty":"Ekstremalny+","kind":"Trzyosobowy oddział ochrony","summary":"Tarczownik, strzelec i technik strzegą rejestrów transportów i zaginionych próbek.","enemies":[{"name":"Tarczownik H-13","role":"Ciężka osłona","hp":2600,"armor":98,"dodge":7,"acc":30,"attacks":[{"name":"Uderzenie tarczą","min":41,"max":66,"power":1,"accuracy":8,"critPp":5}]},{"name":"Strzelec H-13","role":"Wsparcie ogniowe","hp":1750,"armor":54,"dodge":19,"acc":39,"attacks":[{"name":"Kontrolowana seria","min":45,"max":72,"power":1,"accuracy":13,"critPp":9}]},{"name":"Technik H-13","role":"Urządzenia obronne","hp":1400,"armor":41,"dodge":24,"acc":35,"attacks":[{"name":"Impuls zakłócający","min":37,"max":61,"power":1,"accuracy":11,"critPp":7}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-16-straz-laboratorium-h13.webp"}'::jsonb;
  when 17 then
   return '{"id":17,"name":"Nosiciel Pierwszego Wzoru","location":"Ruiny Szklarni P-417","difficulty":"Ekstremalny+","kind":"Eksperymentalny mutant","summary":"Prototyp P-417 ukazuje pierwszą nieudaną próbę kontrolowania skażenia. Jego niestabilna tkanka wciąż żyje.","enemies":[{"name":"Nosiciel Pierwszego Wzoru","role":"Szybki, niestabilny organizm","hp":4900,"armor":57,"dodge":34,"acc":41,"attacks":[{"name":"Błyskawiczne szpony","min":54,"max":83,"power":1,"accuracy":14,"critPp":12}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-17-nosiciel-pierwszego-wzoru.webp"}'::jsonb;
  when 18 then
   return '{"id":18,"name":"Architekt Izolacji","location":"Podziemny Węzeł Kontroli","difficulty":"Legendarny","kind":"Kierownik eksperymentów w egzoszkielecie","summary":"Finał Aktu III. Kierownik systemu izolacji ukrywał skalę eksperymentów. W centrali pozostawił ślad przejścia do Martwego Sektora.","enemies":[{"name":"Architekt Izolacji","role":"Nadzorca programu H-13","hp":6400,"armor":112,"dodge":12,"acc":43,"attacks":[{"name":"Uderzenie siłownika","min":61,"max":94,"power":1,"accuracy":11,"critPp":11}]}],"min_players":1,"max_players":5,"act":3,"portrait":"boss-18-architekt-izolacji.webp"}'::jsonb;
  when 19 then
   return '{"id":19,"name":"Naczelnik Śluz","location":"Śluza A-9","kind":"Weteran blokady przejść","summary":"Ciężki dowódca śluz nie przepuszcza nikogo bez rozkazu. W zapomnianych podziemiach pilnuje blokad prowadzących do głębszych instalacji.","difficulty":"Martwy Sektor","portrait":"boss-19-naczelnik-sluz.webp","enemies":[{"name":"Naczelnik Śluz","role":"Dowódca śluz","hp":6900,"armor":109,"dodge":19,"acc":47,"attacks":[{"name":"Wymuszenie przejścia","min":70,"max":99,"power":1,"accuracy":10,"critPp":12}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 20 then
   return '{"id":20,"name":"Patrol Czerwonego Sygnału","location":"Przekaźnik Z-04","kind":"Dwuosobowy patrol radiowy","summary":"Zwiadowca wyposażony w czerwone sensory wykrywa intruzów, zanim ciężki operator zdąży rozstawić broń. Łączność patrolu prowadzi do głównego węzła obrony.","difficulty":"Martwy Sektor","portrait":"boss-20-patrol-czerwonego-sygnalu.webp","enemies":[{"name":"Zwiadowca Czerwonego Sygnału","role":"Szybkie rozpoznanie","hp":3100,"armor":64,"dodge":35,"acc":52,"attacks":[{"name":"Cichy nóż","min":55,"max":81,"power":1,"accuracy":13,"critPp":12}]},{"name":"Operator Ciężkiego Ognia","role":"Wsparcie karabinu","hp":4700,"armor":113,"dodge":13,"acc":42,"attacks":[{"name":"Ogień zaporowy","min":64,"max":94,"power":1,"accuracy":9,"critPp":7}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 21 then
   return '{"id":21,"name":"Żelazny Cerber","location":"Podziemny peron towarowy","kind":"Autonomiczny czworonożny robot","summary":"Mechaniczny drapieżnik strzegący trasy zaopatrzenia; jego sensorów i hydraulicznych pazurów nie da się przekupić ani zastraszyć.","difficulty":"Martwy Sektor","portrait":"boss-21-zelazny-cerber.webp","enemies":[{"name":"Żelazny Cerber","role":"Mechaniczna jednostka eliminacyjna","hp":8200,"armor":133,"dodge":18,"acc":47,"attacks":[{"name":"Hydrauliczne szpony","min":76,"max":112,"power":1,"accuracy":10,"critPp":12}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 22 then
   return '{"id":22,"name":"Oddział Protokół Nocny","location":"Korytarz bezpieczeństwa","kind":"Trzyosobowy oddział eliminacyjny","summary":"Tarczownik, strzelec i inżynierka zakłócająca tworzą zgrany zespół obronny. Nocny protokół nie przewiduje zatrzymania intruza żywcem.","difficulty":"Martwy Sektor","portrait":"boss-22-oddzial-protokol-nocny.webp","enemies":[{"name":"Tarczownik Protokołu Nocnego","role":"Tarcza szturmowa","hp":5100,"armor":136,"dodge":9,"acc":43,"attacks":[{"name":"Uderzenie tarczą","min":64,"max":94,"power":1,"accuracy":9,"critPp":6}]},{"name":"Strzelec Protokołu Nocnego","role":"Ogień precyzyjny","hp":3600,"armor":78,"dodge":27,"acc":55,"attacks":[{"name":"Seria osłonowa","min":74,"max":102,"power":1,"accuracy":14,"critPp":11}]},{"name":"Inżynierka Protokołu Nocnego","role":"Zakłócenia elektroniczne","hp":3000,"armor":61,"dodge":31,"acc":49,"attacks":[{"name":"Impuls zakłócający","min":57,"max":86,"power":1,"accuracy":12,"critPp":8}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 23 then
   return '{"id":23,"name":"Widmowy Operator","location":"Główny Przekaźnik","kind":"Lewitujący operator zakłóceń","summary":"Widmowy ślad dawnego kontrolera łączności utrzymywany przez niesprawny system projekcji i pola elektromagnetyczne. Jego sylwetka rozpływa się w zakłóceniach.","difficulty":"Martwy Sektor","portrait":"boss-23-widmowy-operator.webp","enemies":[{"name":"Widmowy Operator","role":"Zakłócenia i impulsy","hp":8900,"armor":83,"dodge":39,"acc":57,"attacks":[{"name":"Impuls martwego pasma","min":81,"max":114,"power":1,"accuracy":14,"critPp":14}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 24 then
   return '{"id":24,"name":"Marszałek Głuchej Sieci","location":"Sala Dowodzenia Martwego Sektora","kind":"Ostatni marszałek sieci obronnej","summary":"Finał Aktu IV. Dowódca w ciężkim mechanicznym pancerzu uruchamia ostatnie zabezpieczenia sektora. Pokonanie go odsłania drogę ku Rdzeniowi Otchłani.","difficulty":"Finał aktu","portrait":"boss-24-marszalek-gluchej-sieci.webp","enemies":[{"name":"Marszałek Głuchej Sieci","role":"Dowódca sieci obronnej","hp":11200,"armor":151,"dodge":21,"acc":60,"attacks":[{"name":"Salwa marszałka","min":92,"max":132,"power":1,"accuracy":14,"critPp":15}]}],"act":4,"min_players":1,"max_players":5}'::jsonb;
  when 25 then
   return '{"id":25,"name":"Żniwiarz Szybów","location":"Szyb transportowy D-8","kind":"Półmechaniczny łowca szybów","summary":"Drapieżny zbieracz z najgłębszych tras transportowych przeczesuje opuszczone windy i pomosty. Jego implanty noszą sygnaturę dawnego reaktora.","portrait":"boss-25-zniwiarz-szybow.webp","enemies":[{"name":"Żniwiarz Szybów","role":"Hydrauliczny drapieżnik","hp":11400,"armor":132,"dodge":33,"acc":61,"attacks":[{"name":"Szarpnięcie chwytaka","min":92,"max":130,"power":1,"accuracy":13,"critPp":16}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  when 26 then
   return '{"id":26,"name":"Strażnik Reaktora","location":"Hala obrony reaktora R-01","kind":"Bezzałogowa ciężka maszyna obronna","summary":"Autonomiczny kolos z ciężkim pancerzem, dwiema bateriami dział i sygnaturą R-01 blokuje przejście do najgłębszej części kompleksu.","portrait":"boss-26-straznik-reaktora.webp","enemies":[{"name":"Strażnik Reaktora","role":"Robot bojowy","hp":15500,"armor":190,"dodge":9,"acc":57,"attacks":[{"name":"Podwójna salwa dział","min":98,"max":143,"power":1,"accuracy":11,"critPp":10}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  when 27 then
   return '{"id":27,"name":"Eksperyment Omega","location":"Laboratorium prób końcowych","kind":"Zmutowany prototyp zasilany energią rdzenia","summary":"W ostatnim laboratorium żyje zdeformowany organizm napędzany reaktorem. Jego tkanki i broń powstały w jednym eksperymencie.","portrait":"boss-27-eksperyment-omega.webp","enemies":[{"name":"Eksperyment Omega","role":"Ciężki mutant reaktora","hp":15000,"armor":148,"dodge":25,"acc":61,"attacks":[{"name":"Pazury prototypu","min":101,"max":148,"power":1,"accuracy":14,"critPp":15}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  when 28 then
   return '{"id":28,"name":"Kapłan Otchłani","location":"Sanktuarium Kultu Rdzenia","kind":"Fanatyczny mistrz energii reaktora","summary":"Przywódca kultu interpretuje puls rdzenia jako boskie objawienie. Używa aparatury energetycznej i turkusowych wyładowań, by odpierać intruzów.","portrait":"boss-28-kaplan-otchlani.webp","enemies":[{"name":"Kapłan Otchłani","role":"Energetyczny fanatyk","hp":12700,"armor":106,"dodge":38,"acc":67,"attacks":[{"name":"Impuls poświęcenia","min":107,"max":155,"power":1,"accuracy":15,"critPp":18}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  when 29 then
   return '{"id":29,"name":"Awatar Skażenia","location":"Pęknięta komora wewnętrzna","kind":"Bestia z czarnej materii i skażonej tkanki","summary":"Nieudana materializacja energii skażenia wyrwała się spod kontroli. Czarny pancerz i zielona toksyczna poświata ukrywają pulsującą tkankę mutanta.","portrait":"boss-29-awatar-skazenia.webp","enemies":[{"name":"Awatar Skażenia","role":"Skażony kolos","hp":18500,"armor":176,"dodge":25,"acc":67,"attacks":[{"name":"Rozdarcie skażonego pancerza","min":115,"max":164,"power":1,"accuracy":13,"critPp":18}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  when 30 then
   return '{"id":30,"name":"Herold Otchłani","location":"Przedsionek Serca Otchłani","kind":"Biomechaniczny strażnik ostatniej bramy","summary":"Finał ekspedycji Aktu V. Kolosalny herold z turkusowym rdzeniem, kościstym pancerzem i cybernetycznymi mackami stoi na drodze do Serca Otchłani, które pozostaje osobnym finałem Starć.","portrait":"boss-30-herold-otchlani.webp","enemies":[{"name":"Herold Otchłani","role":"Herold energii Rdzenia","hp":23500,"armor":202,"dodge":28,"acc":72,"attacks":[{"name":"Puls Otchłani","min":129,"max":184,"power":1,"accuracy":17,"critPp":21}]}],"act":5,"min_players":1,"max_players":5,"difficulty":"Rdzeń Otchłani"}'::jsonb;
  else
   return jsonb_build_object(
    'id',p_boss,
    'name','Nieznany boss',
    'location','Pustkowia',
    'difficulty','?',
    'kind','Brak danych',
    'summary','Ten boss nie został jeszcze przygotowany.',
    'min_players',2,'max_players',5,
    'enemies','[]'::jsonb
   );
 end case;
end $function$
;

CREATE OR REPLACE FUNCTION public.ashen_expedition_limits(p_boss integer)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 SELECT CASE p_boss WHEN 1 THEN jsonb_build_object('cost',2,'max_levels',20) WHEN 2 THEN jsonb_build_object('cost',3,'max_levels',35) WHEN 3 THEN jsonb_build_object('cost',4,'max_levels',50) WHEN 4 THEN jsonb_build_object('cost',5,'max_levels',65) WHEN 5 THEN jsonb_build_object('cost',6,'max_levels',80) WHEN 6 THEN jsonb_build_object('cost',7,'max_levels',100) WHEN 7 THEN jsonb_build_object('cost',8,'max_levels',125) WHEN 8 THEN jsonb_build_object('cost',9,'max_levels',145) WHEN 9 THEN jsonb_build_object('cost',10,'max_levels',165) WHEN 10 THEN jsonb_build_object('cost',11,'max_levels',185) WHEN 11 THEN jsonb_build_object('cost',12,'max_levels',210) WHEN 12 THEN jsonb_build_object('cost',13,'max_levels',240) WHEN 13 THEN jsonb_build_object('cost',14,'max_levels',270) WHEN 14 THEN jsonb_build_object('cost',15,'max_levels',295) WHEN 15 THEN jsonb_build_object('cost',16,'max_levels',325) WHEN 16 THEN jsonb_build_object('cost',17,'max_levels',355) WHEN 17 THEN jsonb_build_object('cost',18,'max_levels',385) WHEN 18 THEN jsonb_build_object('cost',19,'max_levels',420) WHEN 19 THEN jsonb_build_object('cost',20,'max_levels',455) WHEN 20 THEN jsonb_build_object('cost',21,'max_levels',490) WHEN 21 THEN jsonb_build_object('cost',22,'max_levels',535) WHEN 22 THEN jsonb_build_object('cost',23,'max_levels',575) WHEN 23 THEN jsonb_build_object('cost',24,'max_levels',615) WHEN 24 THEN jsonb_build_object('cost',25,'max_levels',660) WHEN 25 THEN jsonb_build_object('cost',26,'max_levels',695) WHEN 26 THEN jsonb_build_object('cost',27,'max_levels',735) WHEN 27 THEN jsonb_build_object('cost',28,'max_levels',775) WHEN 28 THEN jsonb_build_object('cost',29,'max_levels',815) WHEN 29 THEN jsonb_build_object('cost',30,'max_levels',860) WHEN 30 THEN jsonb_build_object('cost',31,'max_levels',910) ELSE jsonb_build_object('cost',99,'max_levels',0) END $function$
;

CREATE OR REPLACE FUNCTION public.ashen_expedition_state()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); cid bigint; result jsonb;
begin
 if u is null then raise exception 'Zaloguj się.'; end if;
 select clan_id into cid from public.ashen_clan_members where user_id=u;
 select jsonb_build_object(
  'clan', (select to_jsonb(c) from public.ashen_clans c where c.id=cid),
  'my_role', (select role from public.ashen_clan_members where user_id=u),
  'members', coalesce((select jsonb_agg(jsonb_build_object('user_id',m.user_id,'role',m.role,'joined_at',m.joined_at,'name',coalesce(p.name,'Ocalały'),'level',coalesce(p.level,1),'origin',p.origin) order by case m.role when 'leader' then 0 when 'officer' then 1 else 2 end,p.level desc) from public.ashen_clan_members m left join public.ashen_expedition_directory p on p.user_id=m.user_id where m.clan_id=cid),'[]'::jsonb),
  'progress', coalesce((select jsonb_build_object('highest_unlocked',greatest(6,g.highest_unlocked),'boss_wins',g.boss_wins) from public.ashen_clan_progress g where g.clan_id=cid), jsonb_build_object('highest_unlocked',6,'boss_wins','[]'::jsonb)),
  'bosses', (select coalesce(jsonb_agg(public.ashen_expedition_boss(gs) order by gs),'[]'::jsonb) from generate_series(1,30) gs),
  'supplies', case when cid is null then null else jsonb_build_object('balance',public.ashen_expedition_regenerate(cid),'max',12,'regen_hours',6) end,
  'active_expeditions', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',e.id,'boss_id',e.boss_id,'status',e.status,'created_at',e.created_at,'starts_at',e.starts_at,'early_ready',e.early_ready,
      'freeze_status',(select l.status from public.ashen_expedition_roster_locks l where l.expedition_id=e.id),
      'freeze_at',(select l.frozen_at from public.ashen_expedition_roster_locks l where l.expedition_id=e.id),
      'freeze_error',(select l.error_reason from public.ashen_expedition_roster_locks l where l.expedition_id=e.id),
      'created_by',e.created_by,'created_by_name',coalesce(p.name,'Ocalały'),
      'boss',public.ashen_expedition_boss(e.boss_id),
      'tactic',coalesce(e.tactic,'focus_weakest'),'tactic_label',public.ashen_expedition_tactic_label(e.tactic),
      'max_levels',(public.ashen_expedition_limits(e.boss_id)->>'max_levels')::integer,
      'level_sum',coalesce((select sum(greatest(1,pp.level)) from public.ashen_clan_expedition_members m join public.ashen_expedition_directory pp on pp.user_id=m.user_id where m.expedition_id=e.id),0),
      'participants',coalesce((select jsonb_agg(jsonb_build_object('user_id',m.user_id,'joined_at',m.joined_at,'role',cm.role,'name',coalesce(pp.name,'Ocalały'),'level',coalesce(pp.level,1)) order by m.joined_at) from public.ashen_clan_expedition_members m join public.ashen_clan_members cm on cm.user_id=m.user_id left join public.ashen_expedition_directory pp on pp.user_id=m.user_id where m.expedition_id=e.id),'[]'::jsonb),
      'applications',coalesce((select jsonb_agg(jsonb_build_object('user_id',a.user_id,'name',coalesce(pp.name,'Ocalały'),'level',coalesce(pp.level,1),'kind',a.kind,'status',a.status) order by a.created_at) from public.ashen_clan_expedition_applications a left join public.ashen_expedition_directory pp on pp.user_id=a.user_id where a.expedition_id=e.id and a.status='pending' and (e.created_by=u or a.user_id=u)),'[]'::jsonb)
    ) order by e.created_at)
    from public.ashen_clan_expeditions e left join public.ashen_expedition_directory p on p.user_id=e.created_by
    where e.clan_id=cid and e.status='forming'
  ),'[]'::jsonb),
  'reports', coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'boss_id',e.boss_id,'boss_name',coalesce(e.result->>'boss_name',public.ashen_expedition_boss(e.boss_id)->>'name'),'location',coalesce(e.result->>'location',public.ashen_expedition_boss(e.boss_id)->>'location'),'victory',coalesce((e.result->>'victory')::boolean,false),'created_at',coalesce(e.launched_at,e.created_at)) order by coalesce(e.launched_at,e.created_at) desc) from (select * from public.ashen_clan_expeditions where clan_id=cid and status='resolved' order by coalesce(launched_at,created_at) desc limit 12) e),'[]'::jsonb)
 ) into result;
 return result;
end $function$
;

CREATE OR REPLACE FUNCTION public.ashen_expedition_create(p_boss integer)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); cid bigint; rl text; eid bigint; hi integer; max_levels integer; own_level integer;
begin
 if u is null then raise exception 'Zaloguj się.'; end if;
 select clan_id,role into cid,rl from public.ashen_clan_members where user_id=u;
 if cid is null or rl not in ('leader','officer','member') then raise exception 'Do utworzenia ekspedycji musisz należeć do frakcji.'; end if;
 if p_boss not between 1 and 30 then raise exception 'Dostępni są bossowie Aktów I–V (1–30).'; end if;
 select greatest(1,least(999,level)) into own_level from public.ashen_expedition_profiles_live where user_id=u;
 if own_level is null then raise exception 'Najpierw opublikuj swoją postać online.'; end if;
 max_levels:=(public.ashen_expedition_limits(p_boss)->>'max_levels')::integer;
 if own_level>max_levels then raise exception 'Twój poziom (%) przekracza limit drużyny (%) dla tego bossa.',own_level,max_levels; end if;
 perform 1 from public.ashen_clans where id=cid for update;
 insert into public.ashen_clan_progress(clan_id) values(cid) on conflict do nothing;
 select greatest(6,highest_unlocked) into hi from public.ashen_clan_progress where clan_id=cid;
 if p_boss>coalesce(hi,3) then raise exception 'Ten boss nie został odblokowany.'; end if;
 if (select count(*) from public.ashen_clan_expeditions where clan_id=cid and status='forming')>=2 then raise exception 'Klan wykorzystał oba sloty ekspedycji.'; end if;
 if exists(select 1 from public.ashen_clan_expeditions where clan_id=cid and created_by=u and status='forming') then raise exception 'Masz już jedną organizowaną ekspedycję.'; end if;
 if exists(select 1 from public.ashen_clan_expedition_members m join public.ashen_clan_expeditions e on e.id=m.expedition_id where m.user_id=u and e.status='forming') then raise exception 'Jesteś już uczestnikiem innej aktywnej ekspedycji.'; end if;
 insert into public.ashen_clan_expeditions(clan_id,boss_id,created_by,tactic,starts_at) values(cid,p_boss,u,'focus_weakest', (date_trunc('hour',now() + public.ashen_expedition_wait_time(p_boss)) + interval '1 hour')) returning id into eid;
 perform public.ashen_expedition_admit(eid,u);
 return eid;
end $function$
;
