-- ASHEN Akt IV 19–24; snapshot funkcji z 9.12.2026.
-- Nie nadpisywać nowszych funkcji na podstawie tego archiwum.
-- Wartości statystyk i kosztów są wyłącznie ROBOCZE — balans na końcu.
-- Zakres CHECK 1–30 obejmuje przyszły Akt V; tworzenie tylko 1–24.
ALTER TABLE public.ashen_clan_expeditions DROP CONSTRAINT ashen_clan_expeditions_boss_id_check;
ALTER TABLE public.ashen_clan_expeditions ADD CONSTRAINT ashen_clan_expeditions_boss_id_check CHECK (boss_id BETWEEN 1 AND 30);
ALTER TABLE public.ashen_clan_progress DROP CONSTRAINT ashen_clan_progress_highest_unlocked_check;
ALTER TABLE public.ashen_clan_progress ADD CONSTRAINT ashen_clan_progress_highest_unlocked_check CHECK (highest_unlocked BETWEEN 1 AND 30);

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
 SELECT CASE p_boss WHEN 1 THEN jsonb_build_object('cost',2,'max_levels',20) WHEN 2 THEN jsonb_build_object('cost',3,'max_levels',35) WHEN 3 THEN jsonb_build_object('cost',4,'max_levels',50) WHEN 4 THEN jsonb_build_object('cost',5,'max_levels',65) WHEN 5 THEN jsonb_build_object('cost',6,'max_levels',80) WHEN 6 THEN jsonb_build_object('cost',7,'max_levels',100) WHEN 7 THEN jsonb_build_object('cost',8,'max_levels',125) WHEN 8 THEN jsonb_build_object('cost',9,'max_levels',145) WHEN 9 THEN jsonb_build_object('cost',10,'max_levels',165) WHEN 10 THEN jsonb_build_object('cost',11,'max_levels',185) WHEN 11 THEN jsonb_build_object('cost',12,'max_levels',210) WHEN 12 THEN jsonb_build_object('cost',13,'max_levels',240) WHEN 13 THEN jsonb_build_object('cost',14,'max_levels',270) WHEN 14 THEN jsonb_build_object('cost',15,'max_levels',295) WHEN 15 THEN jsonb_build_object('cost',16,'max_levels',325) WHEN 16 THEN jsonb_build_object('cost',17,'max_levels',355) WHEN 17 THEN jsonb_build_object('cost',18,'max_levels',385) WHEN 18 THEN jsonb_build_object('cost',19,'max_levels',420) WHEN 19 THEN jsonb_build_object('cost',20,'max_levels',455) WHEN 20 THEN jsonb_build_object('cost',21,'max_levels',490) WHEN 21 THEN jsonb_build_object('cost',22,'max_levels',535) WHEN 22 THEN jsonb_build_object('cost',23,'max_levels',575) WHEN 23 THEN jsonb_build_object('cost',24,'max_levels',615) WHEN 24 THEN jsonb_build_object('cost',25,'max_levels',660) ELSE jsonb_build_object('cost',99,'max_levels',0) END $function$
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
  'bosses', (select coalesce(jsonb_agg(public.ashen_expedition_boss(gs) order by gs),'[]'::jsonb) from generate_series(1,24) gs),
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
 if p_boss not between 1 and 24 then raise exception 'Dostępni są bossowie Aktów I–IV (1–24).'; end if;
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

CREATE OR REPLACE FUNCTION public.ashen_expedition_resolve_internal(p_expedition bigint, p_automatic boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); cid bigint; rl text; exp public.ashen_clan_expeditions%rowtype; frozen public.ashen_expedition_roster_locks%rowtype;
 boss jsonb; enemies jsonb; heroes jsonb:='[]'::jsonb;
 hero_count integer:=0; enemy_count integer:=0; member_count integer:=0; idx integer; jdx integer; pick integer;
 hero_hp integer[]; max_hero_hp integer[]; enemy_hp integer[]; max_enemy_hp integer[]; hero_before integer[]; enemy_before integer[];
 hero_totals jsonb:='[]'::jsonb; enemy_totals jsonb:='[]'::jsonb;
 round_events jsonb; rounds jsonb:='[]'::jsonb;
 h jsonb; e jsonb; attacks jsonb; attack jsonb; other integer; alive integer; chance numeric; critical boolean; lowv integer; highv integer; dmg integer; armor numeric; r integer;
 weapon_id text; attr_str numeric; attr_dex numeric; attr_per numeric; weapon_acc numeric; weapon_bonus integer;
 support_rations integer:=0;support_medical integer:=0;support_technical integer:=0;
 passive_kitchen integer:=0;passive_clinic integer:=0;passive_workshop integer:=0;
 report jsonb; name_txt text; best integer; tactic_code text; best_hp integer; best_score numeric; threat numeric;
begin
 if p_automatic then
    -- ONLY the scheduler may use this path; not exposed to authenticated/anon.
    if session_user not in ('postgres','supabase_admin') then raise exception 'Automatyczne rozliczenie wyłącznie z harmonogramu.'; end if;
    select * into exp from public.ashen_clan_expeditions where id=p_expedition for update;
    if not found or exp.status<>'forming' or exp.starts_at>now() then return null; end if;
    cid:=exp.clan_id;
 else
    if u is null then raise exception 'Zaloguj się.'; end if;
    select clan_id,role into cid,rl from public.ashen_clan_members where user_id=u;
    if cid is null then raise exception 'Nie należysz do frakcji.'; end if;
    select * into exp from public.ashen_clan_expeditions where id=p_expedition and clan_id=cid for update;
    if not found or exp.status<>'forming' then raise exception 'Ta wyprawa nie jest już aktywna.'; end if;
    if exp.created_by<>u then raise exception 'Tylko organizator może rozpocząć walkę.'; end if;
    if exp.starts_at>now() then raise exception 'Rozstrzygnięcie wyłącznie o zaplanowanej pełnej godzinie.'; end if;
 end if;
 if exists(select 1 from public.ashen_clan_expedition_members m left join public.ashen_clan_members cm on cm.user_id=m.user_id and cm.clan_id=exp.clan_id where m.expedition_id=exp.id and cm.user_id is null) then raise exception 'W składzie jest postać, która opuściła klan. Skoryguj skład.'; end if;
 SELECT * INTO frozen FROM public.ashen_expedition_roster_locks
 WHERE expedition_id=exp.id AND status='ready';
 IF NOT FOUND THEN RAISE EXCEPTION 'BRAK_SERWEROWEJ_MIGAWKI: walka nie może używać bieżącego wyposażenia.'; END IF;
 IF frozen.member_count<>(SELECT count(*) FROM public.ashen_clan_expedition_members WHERE expedition_id=exp.id)
 THEN RAISE EXCEPTION 'Zmieniono skład po wykonaniu migawki.'; END IF;
 IF (SELECT COALESCE(sum(greatest(1,(v.value->>'level')::integer)),0)
     FROM jsonb_array_elements(frozen.snapshots) v)
  >(public.ashen_expedition_limits(exp.boss_id)->>'max_levels')::integer
 THEN RAISE EXCEPTION 'Przekroczono limit poziomów w migawce.'; END IF;
 boss:=public.ashen_expedition_boss(exp.boss_id);
 if boss is null then raise exception 'Brak danych bossa.'; end if;
 SELECT COALESCE(max(level) FILTER(WHERE support='rations'),0),COALESCE(max(level) FILTER(WHERE support='medical'),0),COALESCE(max(level) FILTER(WHERE support='technical'),0)
 INTO support_rations,support_medical,support_technical
 FROM public.ashen_faction_expedition_supplies WHERE expedition_id=exp.id AND clan_id=cid;
 SELECT COALESCE(b.kitchen_level,0),COALESCE(b.clinic_level,0),COALESCE(b.workshop_level,0)
 INTO passive_kitchen,passive_clinic,passive_workshop
 FROM public.ashen_faction_bases b WHERE b.clan_id=cid;
 IF NOT FOUND THEN passive_kitchen:=0;passive_clinic:=0;passive_workshop:=0; END IF;
 tactic_code:=coalesce(exp.tactic,'focus_weakest');
 select count(*) into member_count from public.ashen_clan_expedition_members where expedition_id=exp.id;
 heroes:=frozen.snapshots;
  hero_count:=coalesce(jsonb_array_length(heroes),0);
 if hero_count<>member_count then raise exception 'Wszyscy uczestnicy muszą mieć aktualną postać online.'; end if;
 if hero_count<1 then raise exception 'Ekspedycja nie ma uczestników.'; end if;
 if hero_count>coalesce((boss->>'max_players')::integer,5) then raise exception 'Ta wyprawa przekracza limit składu.'; end if;
 enemies:=boss->'enemies'; enemy_count:=coalesce(jsonb_array_length(enemies),0);
 if enemy_count<1 then raise exception 'Boss nie ma skonfigurowanych przeciwników.'; end if;

 hero_hp:=array[]::integer[]; max_hero_hp:=array[]::integer[]; hero_totals:='[]'::jsonb;
 for h in select value from jsonb_array_elements(heroes) loop
  max_hero_hp:=array_append(max_hero_hp,least(50000,greatest(1,ceil(coalesce((h->>'hp')::numeric,1)*(1+0.02*passive_kitchen+0.04*support_rations))::integer)));
  hero_hp:=array_append(hero_hp,least(50000,greatest(1,ceil(coalesce((h->>'hp')::numeric,1)*(1+0.02*passive_kitchen+0.04*support_rations))::integer)));
  hero_totals:=hero_totals||jsonb_build_array(jsonb_build_object('attempts',0,'hits',0,'misses',0,'critical',0,'damage',0,'best',0));
 end loop;

 enemy_hp:=array[]::integer[]; max_enemy_hp:=array[]::integer[]; enemy_totals:='[]'::jsonb;
 for e in select value from jsonb_array_elements(enemies) loop
  max_enemy_hp:=array_append(max_enemy_hp,least(50000,greatest(1,coalesce((e->>'hp')::integer,1))));
  enemy_hp:=array_append(enemy_hp,least(50000,greatest(1,coalesce((e->>'hp')::integer,1))));
  enemy_totals:=enemy_totals||jsonb_build_array(jsonb_build_object('attempts',0,'hits',0,'misses',0,'critical',0,'damage',0,'best',0));
 end loop;

 for r in 1..12 loop
  exit when not exists(select 1 from unnest(hero_hp) x where x>0) or not exists(select 1 from unnest(enemy_hp) x where x>0);
  round_events:='[]'::jsonb;
  hero_before:=hero_hp;
  enemy_before:=enemy_hp;

  for idx in 1..hero_count loop
   exit when not exists(select 1 from unnest(enemy_hp) x where x>0);
   if hero_hp[idx]<=0 then continue; end if;
   h:=heroes->(idx-1);
   attacks:=coalesce(h->'attacks','[]'::jsonb);
   for attack in select value from jsonb_array_elements(attacks) loop
    exit when not exists(select 1 from unnest(enemy_hp) x where x>0);
    other:=null;
    if tactic_code='focus_weakest' then
      best_hp:=null;
      for jdx in 1..enemy_count loop
        if enemy_hp[jdx]>0 and (other is null or enemy_hp[jdx]<best_hp or (enemy_hp[jdx]=best_hp and jdx<other)) then
          other:=jdx; best_hp:=enemy_hp[jdx];
        end if;
      end loop;
    elsif tactic_code='focus_strongest' then
      best_score:=null;
      for jdx in 1..enemy_count loop
        if enemy_hp[jdx]>0 then
          threat:=coalesce((enemies->(jdx-1)->>'acc')::numeric,0)
                  + coalesce((enemies->(jdx-1)->>'armor')::numeric,0)/10
                  + coalesce((enemies->(jdx-1)->>'hp')::numeric,0)/40
                  + coalesce((enemies->(jdx-1)->'attacks'->0->>'max')::numeric,0)/3;
          if other is null or threat>best_score or (threat=best_score and enemy_hp[jdx]>enemy_hp[other]) then
            other:=jdx; best_score:=threat;
          end if;
        end if;
      end loop;
    else
      alive:=0;
      for jdx in 1..enemy_count loop if enemy_hp[jdx]>0 then alive:=alive+1; end if; end loop;
      if alive=0 then exit; end if;
      pick:=1+floor(random()*alive)::integer; other:=null;
      for jdx in 1..enemy_count loop if enemy_hp[jdx]>0 then pick:=pick-1; if pick=0 then other:=jdx; exit; end if; end if; end loop;
    end if;
    if other is null then exit; end if;
    hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'attempts'],to_jsonb(coalesce((hero_totals->(idx-1)->>'attempts')::integer,0)+1));
    -- v0.4.5: same weapon-type accuracy as game.js/weaponAccuracy().
    -- Weapon ID is stable: prefixes and suffixes do not change its combat class.
    weapon_id:=coalesce(attack->'weapon'->>'id','');
    attr_str:=coalesce((h->'attrs'->>'str')::numeric,0);
    attr_dex:=coalesce((h->'attrs'->>'dex')::numeric,0);
    attr_per:=coalesce((h->'attrs'->>'per')::numeric,0);
    if weapon_id=any(array['knife','pipe','machete','cleaver','wrench','hatchet','baton','saber']) then
       weapon_acc:=6+attr_dex*1.25+attr_per*0.25;
       weapon_bonus:=floor(attr_str/5+attr_dex/10)::integer;
    elsif weapon_id=any(array['hammer','crowbar','sledge']) then
       weapon_acc:=6+attr_str*0.5+attr_dex*0.75+attr_per*0.15;
       weapon_bonus:=floor(attr_str/3.5+attr_dex/18)::integer;
    elsif weapon_id=any(array['crossbow','harpoon']) then
       weapon_acc:=6+attr_per*0.9+attr_dex*0.7;
       weapon_bonus:=floor(attr_per/9+attr_dex/9)::integer;
    else
       weapon_acc:=6+attr_per*1.4+attr_dex*0.25;
       weapon_bonus:=floor(attr_per/6)::integer;
    end if;
    chance:=greatest(15,least(95,70+2*(weapon_acc-coalesce((enemies->(other-1)->>'dodge')::numeric,3))+coalesce((attack->'weapon'->>'accuracy')::numeric,coalesce((attack->>'accuracy')::numeric,0))));
    name_txt:=left(coalesce(h->>'name','Ocalały'),40)||': '||left(coalesce(attack->'weapon'->>'name',coalesce(attack->>'name','Atak')),60);
    if random()*100>=chance then
      hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'misses'],to_jsonb(coalesce((hero_totals->(idx-1)->>'misses')::integer,0)+1));
      round_events:=round_events||to_jsonb(name_txt||' — pudło w '||coalesce(enemies->(other-1)->>'name','przeciwnika')||'.');
      continue;
    end if;
    lowv:=greatest(1,least(2000,coalesce((attack->'weapon'->>'min')::integer,coalesce((attack->>'min')::integer,1))));
    highv:=greatest(lowv,least(2000,coalesce((attack->'weapon'->>'max')::integer,coalesce((attack->>'max')::integer,lowv))));
    dmg:=greatest(1,floor((lowv+floor(random()*(highv-lowv+1))+weapon_bonus)*greatest(0.1,least(2,coalesce((attack->>'power')::numeric,1))))::integer);
    dmg:=greatest(1,floor(dmg*(1+0.01*passive_workshop+0.02*support_technical))::integer);
    critical:=random()<greatest(0,least(0.35,0.05+coalesce((h->'attrs'->>'per')::numeric,5)*0.005+coalesce((attack->'weapon'->>'critPp')::numeric,coalesce((attack->>'critPp')::numeric,0))/100));
    if critical then dmg:=floor(dmg*1.6); end if;
    armor:=greatest(0,least(0.6,coalesce((enemies->(other-1)->>'armor')::numeric,0)/100));
    dmg:=least(enemy_hp[other],greatest(1,floor(dmg*(1-armor))::integer));
    enemy_hp[other]:=enemy_hp[other]-dmg;
    hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'hits'],to_jsonb(coalesce((hero_totals->(idx-1)->>'hits')::integer,0)+1));
    hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'damage'],to_jsonb(coalesce((hero_totals->(idx-1)->>'damage')::integer,0)+dmg));
    best:=greatest(coalesce((hero_totals->(idx-1)->>'best')::integer,0),dmg);
    hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'best'],to_jsonb(best));
    if critical then hero_totals:=jsonb_set(hero_totals,array[(idx-1)::text,'critical'],to_jsonb(coalesce((hero_totals->(idx-1)->>'critical')::integer,0)+1)); end if;
    round_events:=round_events||to_jsonb(name_txt||' — '||dmg||' obrażeń w '||coalesce(enemies->(other-1)->>'name','przeciwnika')||(case when critical then ' (KRYTYCZNE)' else '' end)||'.');
   end loop;
  end loop;

  for idx in 1..enemy_count loop
   exit when not exists(select 1 from unnest(hero_hp) x where x>0);
   if enemy_hp[idx]<=0 then continue; end if;
   e:=enemies->(idx-1);
   attacks:=coalesce(e->'attacks','[]'::jsonb);
   for attack in select value from jsonb_array_elements(attacks) loop
    exit when not exists(select 1 from unnest(hero_hp) x where x>0);
    alive:=0;
    for jdx in 1..hero_count loop if hero_hp[jdx]>0 then alive:=alive+1; end if; end loop;
    if alive=0 then exit; end if;
    pick:=1+floor(random()*alive)::integer; other:=null;
    for jdx in 1..hero_count loop if hero_hp[jdx]>0 then pick:=pick-1; if pick=0 then other:=jdx; exit; end if; end if; end loop;
    enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'attempts'],to_jsonb(coalesce((enemy_totals->(idx-1)->>'attempts')::integer,0)+1));
    chance:=greatest(15,least(95,70+2*(coalesce((e->>'acc')::numeric,8)-coalesce((heroes->(other-1)->>'dodge')::numeric,3))+coalesce((attack->>'accuracy')::numeric,0)));
    name_txt:=left(coalesce(e->>'name','Wróg'),40)||': '||left(coalesce(attack->>'name','Atak'),60);
    if random()*100>=chance then
      enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'misses'],to_jsonb(coalesce((enemy_totals->(idx-1)->>'misses')::integer,0)+1));
      round_events:=round_events||to_jsonb(name_txt||' — pudło w '||coalesce(heroes->(other-1)->>'name','ocalałego')||'.');
      continue;
    end if;
    lowv:=greatest(1,least(2000,coalesce((attack->>'min')::integer,1)));
    highv:=greatest(lowv,least(2000,coalesce((attack->>'max')::integer,lowv)));
    dmg:=floor((lowv+floor(random()*(highv-lowv+1)))*greatest(0.1,least(2,coalesce((attack->>'power')::numeric,1))))::integer;
    critical:=random()<greatest(0,least(0.35,0.05+coalesce((e->>'acc')::numeric,8)*0.002+coalesce((attack->>'critPp')::numeric,0)/100));
    if critical then dmg:=floor(dmg*1.6); end if;
    armor:=greatest(0,least(0.6,(coalesce((heroes->(other-1)->>'armor')::numeric,0)+passive_clinic+2*support_medical)/100));
    dmg:=least(hero_hp[other],greatest(1,floor(dmg*(1-armor))::integer));
    hero_hp[other]:=hero_hp[other]-dmg;
    enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'hits'],to_jsonb(coalesce((enemy_totals->(idx-1)->>'hits')::integer,0)+1));
    enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'damage'],to_jsonb(coalesce((enemy_totals->(idx-1)->>'damage')::integer,0)+dmg));
    best:=greatest(coalesce((enemy_totals->(idx-1)->>'best')::integer,0),dmg);
    enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'best'],to_jsonb(best));
    if critical then enemy_totals:=jsonb_set(enemy_totals,array[(idx-1)::text,'critical'],to_jsonb(coalesce((enemy_totals->(idx-1)->>'critical')::integer,0)+1)); end if;
    round_events:=round_events||to_jsonb(name_txt||' — '||dmg||' obrażeń w '||coalesce(heroes->(other-1)->>'name','ocalałego')||(case when critical then ' (KRYTYCZNE)' else '' end)||'.');
   end loop;
  end loop;

  rounds:=rounds||jsonb_build_array(jsonb_build_object('number',r,'events',round_events,'hero_hp_before',to_jsonb(hero_before),'hero_hp',to_jsonb(hero_hp),'enemy_hp_before',to_jsonb(enemy_before),'enemy_hp',to_jsonb(enemy_hp)));
 end loop;

 report:=jsonb_build_object(
  'faction_support',jsonb_build_object('rations',support_rations,'medical',support_medical,'technical',support_technical),
  'faction_passive',jsonb_build_object('kitchen',passive_kitchen,'clinic',passive_clinic,'workshop',passive_workshop),
  'faction_bonuses',jsonb_build_object('hp_percent_passive',2*passive_kitchen,'hp_percent_prepared',4*support_rations,'armor_passive',passive_clinic,'armor_prepared',2*support_medical,'damage_percent_passive',passive_workshop,'damage_percent_prepared',2*support_technical),
  'boss_id',exp.boss_id,
  'boss_name',boss->>'name',
  'location',boss->>'location',
  'tactic',tactic_code,
  'tactic_label',public.ashen_expedition_tactic_label(tactic_code),
  'at',to_char(now() at time zone 'Europe/Warsaw','DD.MM.YYYY, HH24:MI:SS'),
  'heroes',heroes,
  'enemies',enemies,
  'hero_hp',to_jsonb(hero_hp),
  'enemy_hp',to_jsonb(enemy_hp),
  'max_hero_hp',to_jsonb(max_hero_hp),
  'max_enemy_hp',to_jsonb(max_enemy_hp),
  'hero_totals',hero_totals,
  'enemy_totals',enemy_totals,
  'rounds',rounds,
  'victory',not exists(select 1 from unnest(enemy_hp) x where x>0),
  'outcome',case when not exists(select 1 from unnest(enemy_hp) x where x>0) then 'victory' when not exists(select 1 from unnest(hero_hp) x where x>0) then 'defeat' else 'draw' end,
  'reason',case when not exists(select 1 from unnest(enemy_hp) x where x>0) then 'Wszyscy przeciwnicy zostali pokonani.' when not exists(select 1 from unnest(hero_hp) x where x>0) then 'Wszyscy członkowie drużyny padli.' else 'Limit 12 rund minął, a bossowie nadal żyli.' end
 );

 update public.ashen_clan_expeditions set status='resolved',launched_at=now(),result=report where id=exp.id;
 insert into public.ashen_clan_progress(clan_id) values(cid) on conflict(clan_id) do nothing;
 if (report->>'victory')::boolean then
  update public.ashen_clan_progress
  set boss_wins = case when boss_wins @> jsonb_build_array(exp.boss_id) then boss_wins else boss_wins || jsonb_build_array(exp.boss_id) end,
      highest_unlocked = greatest(highest_unlocked, least(30, greatest(3, exp.boss_id+1))),
      updated_at = now()
  where clan_id=cid;
 end if;
 return jsonb_set(report,'{id}',to_jsonb(exp.id),true);
end $function$
;
