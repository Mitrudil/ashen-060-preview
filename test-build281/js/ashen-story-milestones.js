/* ASHEN · pierwsze kamienie milowe Aktu I (bez zmian balansu). */
(function(root){
'use strict';
root.ASHEN_STORY_MILESTONES=Object.freeze({
  mission_first:Object.freeze({
    id:'mission_first',title:'Północny szlak · Pierwszy trop',act:1,source:'mission',
    text:'Po pierwszej wyprawie wracasz do Ostoi. Nadal nie wiadomo, gdzie zaginął Karel, lecz dalszych odpowiedzi trzeba szukać na północnym szlaku. Przed Tobą niebezpieczna droga i pierwsze Starcia.'
  }),
  ostoja_storage:Object.freeze({
    id:'ostoja_storage',title:'Ostoja · Zapasy na czarną godzinę',act:1,source:'ostoja',page:'storage',
    paragraphs:Object.freeze(["Zabrudzone buty zostawiają ciemne ślady na progu. Boran odkłada zapisane kartki i spogląda na to, co udało ci się przynieść z Pustkowi.","— Zanim ruszysz dalej, policz zapasy. Nawet najlepszy sprzęt na nic się nie zda, kiedy zabraknie materiałów do naprawy.","Magazyn pozwoli ci sprawdzić zgromadzone surowce. Możesz do niego wracać zawsze, gdy planujesz kolejną wyprawę."]),unlockLabel:"Odkryto Magazyn",
    text:'Po pierwszym zwycięstwie wracasz do Ostoi. Boran zwraca uwagę na zapasy, bez których nie uda się przygotować kolejnych wypraw. Pokazuje ci Magazyn — miejsce, w którym sprawdzisz zgromadzone materiały i zaplanujesz ich wykorzystanie.'
  }),
  ostoja_bunker:Object.freeze({
    id:'ostoja_bunker',title:'Ostoja · Miejsce, do którego wracasz',act:1,source:'ostoja',page:'bunker',
    paragraphs:Object.freeze(["W Ostoi na chwilę robi się ciszej. Za murami wciąż czeka północny szlak, ale każda wyprawa musi mieć miejsce, do którego można wrócić.","Przyglądasz się własnemu schronieniu. Nie wygląda imponująco, lecz kolejne rozbudowy pomogą przygotować się na trudniejsze dni.","Od tej chwili możesz rozwijać Kryjówkę, wybierając pomieszczenia i sprawdzając koszty ich ulepszeń."]),unlockLabel:"Odkryto Kryjówkę",
    text:'Gdy poznasz zapasy Ostoi, przychodzi czas zadbać o własne schronienie. Kryjówka pozwoli ci stopniowo rozbudowywać pomieszczenia i przygotowywać się do dalszej drogi. To nie koniec poszukiwań Karela — tylko bezpieczna baza na kolejne wyprawy.'
  }),
  ostoja_workshop:Object.freeze({
    id:'ostoja_workshop',title:'Ostoja · Sprzęt musi wytrzymać',act:1,source:'ostoja',page:'workshop',
    paragraphs:Object.freeze(["Na warsztatowym stole leży sprzęt noszący ślady kolejnych wędrówek. Boran wskazuje zużyte mocowania i odkłada obok garść odzyskanych części.","— Na Pustkowiach liczy się nie tylko to, co znajdziesz. Trzeba jeszcze umieć utrzymać to w jednym kawałku.","Warsztat pozwoli ci sprawdzać ulepszenia wyposażenia oraz potrzebne do nich materiały. O tym, na co je przeznaczysz, decydujesz sam."]),unlockLabel:"Odkryto Warsztat",
    text:'Wędrówki po Pustkowiach szybko pokazują, że sam znaleziony sprzęt nie wystarczy na zawsze. W Warsztacie możesz sprawdzić dostępne ulepszenia i potrzebne materiały. Boran przypomina: przed wydaniem zasobów dobrze upewnić się, czego naprawdę potrzebujesz.'
  }),
  ostoja_merchants:Object.freeze({
    id:'ostoja_merchants',title:'Ostoja · Cena przetrwania',act:1,source:'ostoja',page:'merchants',
    paragraphs:Object.freeze(["Przy drodze przez Ostoję pojawiają się towary, których trudno szukać w zrujnowanych budynkach. Każdy przedmiot ma jednak swoją cenę.","Nie wszystko trzeba zdobywać w walce. Czasem rozsądniej wymienić zapasy na coś potrzebnego przed kolejną drogą.","Poznajesz Handlarzy. Możesz przeglądać ich oferty i porównywać ceny, ale niczego nie musisz kupować od razu."]),unlockLabel:"Odkryto Handlarzy",
    text:'Kiedy poznasz możliwości Warsztatu, pora rozejrzeć się za tym, czego nie udało się znaleźć na szlaku. Handlarze oferują różne towary za zasoby. To ty zdecydujesz, czy lepiej kupić potrzebny przedmiot, czy ruszyć po niego na kolejną wyprawę.'
  }),
  ostoja_transport:Object.freeze({
    id:'ostoja_transport',title:'Ostoja · Droga przed tobą',act:1,source:'ostoja',page:'transport',
    paragraphs:Object.freeze([
      'Za bramami Ostoi droga prowadzi przez ruiny i puste szlaki. Nie każdą trasę da się pokonać równie szybko.',
      'W garażu sprawdzisz dostępne środki transportu. Na początku wyruszasz pieszo; kolejne pojazdy wymagają odpowiedniego poziomu postaci oraz zasobów.',
      'Poznajesz Transport. Możesz planować podróże i wrócić do garażu, kiedy będziesz gotowy na nowy pojazd.'
    ]),
    unlockLabel:'Odkryto Transport',
    text:'Po poznaniu Handlarzy odkrywasz Garaż i Transport. Początkowo podróżujesz pieszo, a pierwszy pojazd wymaga poziomu 5.'
  }),
  ostoja_companion:Object.freeze({
    id:'ostoja_companion',title:'Ostoja · Nie tylko samotna droga',act:1,source:'ostoja',page:'companion',
    paragraphs:Object.freeze([
      'Nie wszystkie istoty spotkane na Pustkowiach muszą być zagrożeniem. Niektóre można oswoić i zabrać w dalszą drogę.',
      'W Legowisku poznajesz towarzyszy, ich zdolności oraz zasady rozwoju. Dostępność poszczególnych gatunków zależy od poziomu postaci.',
      'Poznajesz Towarzyszy. Od teraz możesz wybrać dostępnego pomocnika i rozwijać go podczas rozgrywki.'
    ]),
    unlockLabel:'Odkryto Towarzyszy',
    text:'Po wizycie w garażu poznajesz Towarzyszy Pustkowi i ich rozwój. Dostępność zwierząt nadal zależy od poziomu postaci.'
  }),
  odkrycie_anomalii:Object.freeze({
    id:'odkrycie_anomalii',title:'Pustkowia · Sygnał z Anomalii',act:1,source:'discovery',page:'zone',
    paragraphs:Object.freeze([
      'Po poznaniu towarzyszy dostrzegasz, że nie wszystkie zagrożenia Pustkowi można wyjaśnić zwykłą walką lub brakiem zapasów.',
      'Strefa Anomalii prowadzi do odrębnych regionów i historii. Rezonator pomaga rozpocząć poszukiwania, a odkryte artefakty mogą służyć do rozwijania wyposażenia.',
      'Poznajesz Strefę Anomalii. Możesz do niej wrócić później — nie musisz natychmiast rozpoczynać wyprawy.'
    ]),
    unlockLabel:'Odkryto Strefę Anomalii',
    text:'Po poznaniu Towarzyszy odkrywasz Strefę Anomalii, Rezonator oraz możliwość zdobywania artefaktów.'
  }),
  odkrycie_pvp:Object.freeze({
    id:'odkrycie_pvp',title:'Pustkowia · Inni ocalali',act:1,source:'discovery',page:'pvp',
    paragraphs:Object.freeze([
      'Na szlakach żyją także inni ocalali. Nie wszyscy szukają porozumienia — niektórzy mierzą siły w bezpośrednich starciach.',
      'W PvP sprawdzisz przeciwników i wyniki walk. Rozgrywka z prawdziwymi graczami wymaga połączenia z kontem online.',
      'Poznajesz PvP. Nie musisz od razu walczyć ani rezygnować z dotychczasowych wypraw.'
    ]),
    unlockLabel:'Odkryto PvP',
    text:'Po Strefie Anomalii poznajesz system PvP. Do walk online wymagane jest połączenie z kontem.'
  }),
  odkrycie_frakcji:Object.freeze({
    id:'odkrycie_frakcji',title:'Pustkowia · Siła wspólnoty',act:1,source:'discovery',page:'clans',
    paragraphs:Object.freeze([
      'Samotny ocalony może zajść daleko, lecz nie wszystkie wyzwania warto podejmować bez wsparcia.',
      'Frakcje pozwalają jednoczyć graczy. Członkostwo otwiera drogę do współpracy i wspólnych wypraw, lecz nie jest warunkiem poznawania głównej historii.',
      'Poznajesz Frakcje. Decyzję o dołączeniu do innych możesz podjąć we własnym tempie.'
    ]),
    unlockLabel:'Odkryto Frakcje',
    text:'Po odkryciu PvP poznajesz Frakcje, grupy graczy i wspólne cele.'
  }),
  odkrycie_ekspedycji:Object.freeze({
    id:'odkrycie_ekspedycji',title:'Pustkowia · Wspólny cel',act:1,source:'discovery',page:'expeditions',
    paragraphs:Object.freeze([
      'Niektórych przeciwników nie da się bezpiecznie pokonać w pojedynkę. Wtedy potrzebni są inni członkowie frakcji.',
      'Ekspedycje pozwalają wspólnie mierzyć się z potężnymi zagrożeniami. Uczestnicy przygotowują wyposażenie, a wynik pojawia się o wyznaczonej godzinie.',
      'Poznajesz Ekspedycje. Udział wymaga spełnienia warunków frakcyjnych i dostępnego połączenia online.'
    ]),
    unlockLabel:'Odkryto Ekspedycje',
    text:'Po poznaniu Frakcji odkrywasz Ekspedycje. Udział zależy od członkostwa i istniejących reguł gry.'
  }),
  arena_1:Object.freeze({
    id:'arena_1',title:'Pusta brama · Początek poszukiwań',act:1,source:'arena',stage:1,
    text:'Po pierwszym starciu na północnym szlaku Nera zatrzymuje grupę. Ors rozpoznaje drogę, którą wracali z Daganem do Ostoi. Karel i Teren nadal nie dają znaku życia. W oddali, za pękniętym wiaduktem, widać opuszczony wóz. Trzeba sprawdzić, co zostało przy nim po powrocie ocalałych.'
  }),
  arena_2:Object.freeze({
    id:'arena_2',title:'Pieczęć wodociągów · Nieznany znak',act:1,source:'arena',stage:2,
    text:'Przy porzuconym wozie Nera i Ors znajdują ślady szamotaniny, kilka łusek, odcisk ciężkiego pojazdu i geometryczną pieczęć z kroplą wody na metalowym elemencie. Nera nie rozpoznaje znaku. Ors podejrzewa porwanie, ale nie ma dowodu, kto tutaj walczył. Po powrocie do Ostoi Boran kojarzy pieczęć z dawnymi wodociągami i opowieściami o przejmowaniu ujęć wody. Wskazuje opuszczoną stację pomp na północnym szlaku jako kolejny trop.'
  }),
  arena_3:Object.freeze({
    id:'arena_3',title:"Stacja pomp · Woda, która nie płynie",act:1,source:'arena',stage:3,
    text:"Po starciu z Rdzawym Rozbójnikiem docieracie do starej stacji pomp. W wilgotnej hali Ors zauważa, że część przewodów odłączono całkiem niedawno. Nera znajduje zachowany plan instalacji: awaryjny kanał serwisowy prowadzi w stronę dawnego szpitala. Ktoś znał tę sieć znacznie lepiej niż zwykli szabrownicy. Zaczynacie podejrzewać, że problemy z wodą w Ostoi i zaginięcie Karela mogą mieć wspólne źródło."
  }),
  arena_5:Object.freeze({
    id:'arena_5',title:"Kanały · Ślad pod ziemią",act:1,source:'arena',stage:5,
    text:"Za ruinami szpitala schodzicie do kanałów zaznaczonych na planie. Po starciu w podziemiach Nera odnajduje metalowe skrzynie po wymontowanych częściach wodociągów, oznaczone znakiem kropli. W jednej nadal tkwi wilgotna kartka z wykazem ładunków i numerem dawnego posterunku. — Nie zgubili tego przypadkiem — mówi Ors. Ktoś wywoził części z instalacji, a posterunek może pomóc ustalić, dokąd trafiały."
  }),
  arena_6:Object.freeze({
    id:'arena_6',title:"Posterunek · Zapis przejazdu",act:1,source:'arena',stage:6,
    text:"Na posterunku, po walce z dezerterem, przeszukujecie dawną wartownię. Wśród zawilgoconych kartek zachował się wykaz pojazdów. Jedna pozycja opisuje transport z częściami wodociągów, skierowany na złomowisko. Nera zatrzymuje palec na dopisanej odręcznie adnotacji: «Dwóch z Ostoi — przekazano dalej». Nie wiadomo, kto sporządził wpis ani co naprawdę widział. Po raz pierwszy dokument może dotyczyć samych zaginionych."
  }),
  arena_8:Object.freeze({
    id:'arena_8',title:"Złomowisko · Cudzy handel",act:1,source:'arena',stage:8,
    text:"Po starciu ze Snajperem Złomowiska dostrzegacie na placu stosy części, które mogły pochodzić ze stacji pomp. Ors rozpoznaje znak kropli na plombie jednego z ładunków. W budce wagowej Nera znajduje potwierdzenia odbioru wystawione przez ludzi Króla Złomowiska. Część papierów dotyczy wody, część przewozu sprzętu. Na jednym widnieje nazwa Ostoi. — Jeśli ktoś wie, kto był za tym handlem, to Król — stwierdza Nera."
  }),
  arena_10:Object.freeze({
    id:'arena_10',title:"Nie wszystko było przypadkiem",act:1,source:'arena',stage:10,
    text:"Po pokonaniu Króla Złomowiska znajdujecie w jego siedzibie zeszyt rozliczeń. Obok dostaw części wodociągowych widnieje nazwa «Straż Źródeł» i adres kolejnego punktu odbioru przy Północnej Bramie. Nera natrafia również na skrawek papieru z krótką notatką: «Wstrzymać następny transport. Teren wie». Pismo przypomina charakter pisma Karela, ale nie ma pewności, czy to on je zostawił. Po powrocie Boran długo milczy nad dokumentami. — Jeżeli chcemy wiedzieć, co naprawdę stało się z nimi i z wodą, musimy ruszyć dalej na Ziemie Bezprawia."
  }),
  arena_11:Object.freeze({
    id:'arena_11',title:"Północna Brama · Cena wody",act:2,source:'arena',stage:11,
    text:"Za zniszczonym wiaduktem, gdzie Łamacz Szlaków wymuszał opłaty, docieracie do punktu skupu z zeszytu Króla. Handlarka wodą rozpoznaje pieczęć. «Straż Źródeł kupuje pompy i filtry, a potem sprzedaje wodę tym, którym wcześniej zabrakło dostaw. Kiedyś można było z nimi handlować, teraz nie ma wyboru». Na pytanie o dwóch ludzi z Ostoi wskazuje drogę, którą odsyła się konwoje na wschód."
  }),
  arena_13:Object.freeze({
    id:'arena_13',title:"Konwój · Nazwisko na liście",act:2,source:'arena',stage:13,
    text:"Po starciu z Łowcą Konwojów znajdujecie w jego kryjówce dokumenty zrabowane karawanom. W kopii wykazu dostaw ktoś wpisał: «Ostoja — porozumienie z Karelem». Nera czyta to kilka razy. «Przecież Karel nie brałby w tym udziału» — mówi. Ors nie odpowiada od razu. «Albo ktoś wpisał jego imię bez jego wiedzy. Albo nie wiemy o nim wszystkiego». Wykaz prowadzi do opuszczonej stacji, z której banda Czarnej Linii nadzoruje ruch karawan."
  }),
  arena_15:Object.freeze({
    id:'arena_15',title:"Czarna Linia · Świadek z peronu",act:2,source:'arena',stage:15,
    text:"Po pokonaniu Oka bez Granic możecie dotrzeć do dawnej poczekalni. Ukrywający się tam przewoźnik pamięta dwóch mężczyzn przywiezionych spod Ostoi. Jeden, technik, został zmuszony do pracy przy urządzeniach. Drugi kłócił się z ludźmi Straży Źródeł, zanim zabrano go w inne miejsce. Świadek nie zna ich imion, lecz opis odpowiada Terenowi i Karelowi. W zamian za ostrzeżenie o najbliższych patrolach wskazuje obozowisko zbrojnej bandy, która przejęła transporty."
  }),
  arena_17:Object.freeze({
    id:'arena_17',title:"Spalona karawana · Nie tylko woda",act:2,source:'arena',stage:17,
    text:"Między wrakami karawan, po starciu z Podpalaczem, trafiacie na ocalałe elementy przemysłowego wyposażenia. Nie wyglądają na części pomp używanych w Ostoi. Na ocalałej etykiecie widać oznaczenie placówki badawczej Sektora C. Ors przypomina sobie techniczne doświadczenie Terena. «Może właśnie dlatego go zabrali» — mówi. Nera zabiera etykietę jako dowód. Coraz trudniej wierzyć, że chodzi wyłącznie o zarobek na wodzie."
  }),
  arena_18:Object.freeze({
    id:'arena_18',title:"Obozowisko · Wątpliwości Nery",act:2,source:'arena',stage:18,
    text:"Po starciu z Kapitanem Zbrojnej Bandy znajdujecie w jego kwaterze korespondencję z ludźmi Egzekutora. Jeden z meldunków dotyczy człowieka z Ostoi: miał wykonać ustaloną część umowy, ale zażądał wstrzymania kolejnych działań. W odpowiedzi nakazano przekazać technika do Sektora C, a dowódcę zatrzymać osobno. Nera zaciska dłonie na kartce. «Jeśli to Karel, próbował coś przerwać. Ale dlaczego w ogóle się zgodził?» Potrzebujecie dowodu, którego nie da się już podważyć."
  }),
  arena_20:Object.freeze({
    id:'arena_20',title:"Dług Ostoi · Zerwane porozumienie",act:2,source:'arena',stage:20,
    text:"Po pokonaniu Egzekutora odkrywacie kopię umowy dotyczącej czasowego ograniczenia dostaw wody w zamian za umorzenie części długu Ostoi. Pod dokumentem widnieje podpis Karela. W załączonych meldunkach mowa już o trwałym przejęciu ujęcia i zatrzymaniu technika; tych decyzji Karel nie zatwierdził. Nera długo patrzy na podpis. «Zgodził się na coś, czego nie powinien był zrobić. Potem próbował to powstrzymać» — mówi w końcu. Ostatni zapis potwierdza, że Teren dotarł żywy do placówki w Sektorze C. O miejscu pobytu Karela nadal brak pewnych informacji. Następny trop prowadzi do Skażonej Strefy."
  }),
  arena_21:Object.freeze({
    id:'arena_21',title:"Zielona granica · Cisza w eterze",act:3,source:'arena',stage:21,
    text:"Na granicy Skażonej Strefy znajdujecie opuszczone obozowisko ludzi, którzy próbowali wydostać się z Sektora C. Wśród posłań i pustych manier stoją pojemniki z wodą opatrzone pieczęcią Straży Źródeł. Nera dostrzega wyryty w metalu znak używany przez Terena przy naprawach w Ostoi. Mógł przechodzić tędy albo pracować przy tym sprzęcie. Próbujecie wywołać go przez radiostację, ale w odpowiedzi słychać jedynie zakłócenia."
  }),
  arena_22:Object.freeze({
    id:'arena_22',title:"Sektor C · Ambulatorium bez pacjentów",act:3,source:'arena',stage:22,
    text:"Po pokonaniu Medyka z Sektora C przeszukujecie ambulatorium. Łóżka są puste, a na szybach od wewnątrz osadziła się zielonkawa warstwa. W zamkniętym pomieszczeniu gospodarczym ukrywa się dawna laborantka. Rozpoznaje Terena z opisu. «Naprawiał aparaturę. Gdy odmówił ponownego uruchomienia instalacji, odprowadzono go na stację kwarantanny». Ostrzega was przed szklarnią badawczą, przez którą prowadzi dalsza droga."
  }),
  arena_24:Object.freeze({
    id:'arena_24',title:"Szklarnia · Granica eksperymentu",act:3,source:'arena',stage:24,
    text:"W szklarni Doktora Zarodników, po zakończeniu starcia, widzicie nieczynne stanowiska badawcze i rozrośniętą tkankę wyrastającą spomiędzy urządzeń. Dawne oznaczenia mówią o próbach odzyskiwania czystej wody z zasobów Skażonej Strefy. Późniejsze notatki świadczą o tym, że badacze próbowali wykorzystać także energię anomalii. Nera wskazuje rząd nowszych urządzeń z pieczęcią Straży Źródeł. To nie zapomniany eksperyment sprzed Upadku: ktoś świadomie wznowił prace."
  }),
  arena_27:Object.freeze({
    id:'arena_27',title:"Kwarantanna · Odnaleziony technik",act:3,source:'arena',stage:27,
    text:"Po starciu z Dowódcą Kwarantanny odnajdujecie Terena w pomieszczeniu technicznym. Jest osłabiony, ale rozpoznaje Nerę i Orsa. «Karel chciał odwołać umowę, kiedy dowiedział się, do czego służą nowe transporty. Rozdzielili nas. Mnie kazali utrzymać w działaniu urządzenia, które nie powinny już pracować». Teren potwierdza, że Straż Źródeł zasilała przedsięwzięcie z przejętych osad. Nera postanawia odprowadzić go do bezpiecznego miejsca. Przed rozstaniem technik wskazuje komorę, z której wciąż dochodzą zakłócenia."
  }),
  arena_29:Object.freeze({
    id:'arena_29',title:"Serce strefy · Obce rozkazy",act:3,source:'arena',stage:29,
    text:"Za przejściem strzeżonym przez Tytana Kwarantanny odsłania się część starego centrum sterowania. Zasilanie zmienia się rytmicznie, choć nikt nie obsługuje stanowisk. Ors dostrzega na ekranie ślad połączenia z odległym obiektem: Martwym Sektorem. Ktoś nadal nadzoruje instalacje, nawet jeśli ludzie na miejscu dawno stracili nad nimi kontrolę. W głąb komory prowadzi ślad nienaturalnego rozrostu, który dławi dawne urządzenia."
  }),
  arena_30:Object.freeze({
    id:'arena_30',title:"Matka Skażenia · Przerwana więź",act:3,source:'arena',stage:30,
    text:"Po pokonaniu Matki Skażenia pulsujące światło w komorze przygasa. Z częściowo działającej konsoli odczytujecie ostatnie meldunki o stanie obiektu. Skażenie przestało być lokalnym problemem: zjawisko narastało wraz z kolejnymi próbami czerpania energii. W wykazie osób przekazanych do nadrzędnego kompleksu Ors odnajduje nazwisko Karela. Nie ma informacji, czy dotarł tam żywy. Teren, którego wcześniej udało się wyprowadzić ze strefy, potwierdza po powrocie, że Martwy Sektor był centrum całego przedsięwzięcia. Wasza następna droga prowadzi do jego zamkniętych bram."
  }),
  arena_31:Object.freeze({
    id:'arena_31',title:"Wewnętrzna brama · Ostatnie rozkazy",act:4,source:'arena',stage:31,
    text:"Przed wejściem do Martwego Sektora Teren przekazuje wam szkic kompleksu odtworzony z pamięci. Sam zostaje w Ostoi, by pomóc Boranowi przy wodociągach. Nera znów rusza z tobą i Orsem na zwiad. Po starciu przy śluzie odkrywacie, że dawne systemy wojskowej ochrony nadal uznają kompleks za działającą placówkę. Wśród przedwojennych oznaczeń widać świeżą pieczęć Straży Źródeł. Nie jesteście tu pierwszymi ludźmi, którzy próbowali podporządkować sobie pozostawioną technologię."
  }),
  arena_33:Object.freeze({
    id:'arena_33',title:"Tunel 8 · Głos zza ściany",act:4,source:'arena',stage:33,
    text:"Po starciu w podziemnych korytarzach odgłos waszych kroków miesza się z trzaskiem starego interkomu. Ktoś z trudem wypowiada imię Nery. Rozpoznaje głos Karela, lecz połączenie urywa się, zanim zdąży odpowiedzieć. Ors znajduje na ścianie schemat kompleksu: część tuneli prowadzi do Czarnej Stacji, gdzie dawniej przetrzymywano rannych. Nera długo milczy, a potem rusza dalej. Tym razem trop nie jest kartką ani przypuszczeniem."
  }),
  arena_35:Object.freeze({
    id:'arena_35',title:"Czarna Stacja · Powrót Karela",act:4,source:'arena',stage:35,
    text:"Po walce z medykiem odnajdujecie Karela w jednej z odizolowanych sal. Jest żywy, choć zbyt osłabiony, by walczyć. Nera pyta wprost o dokumenty Egzekutora. Karel nie zaprzecza. «Chciałem zyskać czas dla Ostoi. Za umorzenie części długu zgodziłem się na przerwę w dostawach. Kiedy zrozumiałem, że chcą przejąć ujęcie na stałe, było za późno. Nie miałem prawa decydować za wszystkich». Ors pomaga mu wstać. O rozliczeniu tej decyzji porozmawiacie w Ostoi; teraz trzeba go wyprowadzić."
  }),
  arena_36:Object.freeze({
    id:'arena_36',title:"Echo-6 · Żołnierze bez wojny",act:4,source:'arena',stage:36,
    text:"Po odprowadzeniu osłabionego Karela do bezpiecznego miejsca wracacie w głąb kompleksu. W hangarze, po pokonaniu jednostki Echo-6, widzicie kolejne nieczynne stanowiska. Oznaczenia wskazują, że dawna placówka badała wykorzystanie energii do podtrzymywania ludzi i maszyn. Straż Źródeł przywróciła część urządzeń do pracy, mimo że ich pierwotne zabezpieczenia dawno przestały działać. Nera zauważa, że syntetyczne jednostki wciąż odbierają rozkazy. Komuś zależało na tym, by dawni obrońcy kompleksu nadal pilnowali jego tajemnicy."
  }),
  arena_39:Object.freeze({
    id:'arena_39',title:"Ostatnia warta · Cena potęgi",act:4,source:'arena',stage:39,
    text:"W sali dowodzenia, po pokonaniu Komendanta Ostatniej Warty, odnajdujecie nagrane przemówienie jednego z przywódców Straży Źródeł. Zapowiadał, że po uruchomieniu Rdzenia Otchłani nie będą już potrzebowali zgody żadnej osady. Chcieli kontrolować nie tylko wodę, ale również energię, od której zależało działanie całej infrastruktury. Ostatnie zapisy wskazują jednak, że rozkazy zaczęły pochodzić bezpośrednio z rdzenia. Nie wiadomo, czy przywódca nadal nim kieruje, czy sam stał się częścią tego, co miał opanować."
  }),
  arena_40:Object.freeze({
    id:'arena_40',title:"Strażnik Zero · Wrota Otchłani",act:4,source:'arena',stage:40,
    text:"Po pokonaniu Strażnika Zero kompleks na chwilę cichnie. Z przerywanego sygnału radiowego odzywa się Teren: według odczytów, które pozostawił w Sektorze C, źródło zaburzeń wciąż działa głębiej. Zniszczenie strażnika nie odetnie wpływu rdzenia na otaczające instalacje. Teren informuje również, że Dagan dotarł z Karelem do Ostoi. Karel przeżył, ale problem, który pomógł wywołać, pozostaje nierozwiązany. Za otwartymi wrotami widać oznaczenie najniższego szybu: Delta. To ostatnia droga do Rdzenia Otchłani."
  }),
  arena_41:Object.freeze({
    id:'arena_41',title:"Szyb Delta · Studnia pod światem",act:5,source:'arena',stage:41,
    text:"Za wartownikiem Szybu Delta schodzicie tam, gdzie stare oznaczenia przestają odpowiadać mapie Terena. Przez skraj pomostu widać głęboką komorę, w której migocze zimne światło. Rury prowadzą zarówno do instalacji wodnych, jak i do urządzeń rozprowadzających energię. Ors dostrzega świeże ślady napraw na konstrukcji, która powinna być martwa od lat. Ktoś nie tylko otworzył ten kompleks, ale próbował uczynić z niego podstawę nowego porządku."
  }),
  arena_43:Object.freeze({
    id:'arena_43',title:"Zawory · Uwolniony szlak",act:5,source:'arena',stage:43,
    text:"Po starciu z Operatorem Ciśnieniowym docieracie do rozdzielni dawnej sieci. Teren przez radio rozpoznaje jej przeznaczenie: instalacje przy rdzeniu wpływają na pracę podległych im urządzeń, także tych doprowadzających wodę do powierzchni. W Ostoi przygotowano już naprawy, lecz dopóki zakłócenia wracają, nie da się ustabilizować dostaw. Nera przekazuje Terenowi odczyt z zachowanego panelu. Po raz pierwszy macie realną szansę przywrócić wodę mieszkańcom bez kolejnej umowy ze Strażą Źródeł."
  }),
  arena_45:Object.freeze({
    id:'arena_45',title:"Kapłan Reaktora · Złamana obietnica",act:5,source:'arena',stage:45,
    text:"W komorze Kapłana Reaktora, po starciu, znajdujecie ołtarz z części dawnego wyposażenia i symbol kropli przerobiony na znak rdzenia. Na ocalałym nagraniu dawni pracownicy Straży Źródeł obiecują sobie niezależność od głodu i niedoboru energii. W późniejszym zapisie mówią już o oddaniu wszystkich decyzji istocie w głębi kompleksu. Ors wyłącza nagranie. To, co miało dać ludziom wolność od niedoborów, stało się źródłem ich posłuszeństwa."
  }),
  arena_46:Object.freeze({
    id:'arena_46',title:"Analityk Rdzenia · Człowiek w maszynie",act:5,source:'arena',stage:46,
    text:"Po pokonaniu Analityka wciąż działające ekrany pokazują archiwalne obrazy centrum sterowania. Nera rozpoznaje przywódcę z nagrania w Martwym Sektorze. Na kolejnych zapisach jego ciało coraz wyraźniej zespala się z aparaturą, aż przestaje opuszczać komorę rdzenia. Ostatnie decyzje są podpisywane nie jego imieniem, lecz oznaczeniem «Serce Otchłani». Nie wiadomo, gdzie kończy się jego wola, a gdzie zaczyna działanie anomalii. Wiadomo, że przejęcie instalacji nie może trwać dłużej."
  }),
  arena_49:Object.freeze({
    id:'arena_49',title:"Przed ostatnimi wrotami",act:5,source:'arena',stage:49,
    text:"Po starciu z Arcywartownikiem wchodzicie do ostatniej sterowni. Teren potwierdza przez radio, że jeżeli więź istoty z instalacjami zostanie przerwana, kompleks straci możliwość narzucania rozkazów sieci. Nera patrzy w stronę światła za wrotami. «Nie musimy ratować całego świata. Zacznijmy od tego, żeby Ostoja mogła przeżyć następny dzień». Ors pozostaje przy przejściu, aby pilnować drogi odwrotu. Przed wami ostatnia komora."
  }),
  arena_50:Object.freeze({
    id:'arena_50',title:"Ostoja · Woda pośród popiołów",act:5,source:'arena',stage:50,
    paragraphs:Object.freeze(["Po pokonaniu Serca Otchłani pulsująca energia powoli cichnie. Rozkazy przestają docierać do innych instalacji, a część dawnych systemów gaśnie. Nera i Ors wyprowadzają cię przez szyby Delta. Teren potwierdza, że udało się odseparować sieć Ostoi od zakłóceń rdzenia. Zwycięstwo nie cofa skażenia ani nie przywraca świata sprzed Upadku, ale daje osadzie szansę na odbudowę.","Po powrocie do Ostoi Teren i Boran kończą naprawy. Przy ujęciu znów słychać szum wody. Karel publicznie przyznaje się do zawarcia umowy ze Strażą Źródeł i rezygnuje z dowodzenia, dopóki mieszkańcy nie zdecydują, czy mogą mu ponownie zaufać. Dagan pomaga rozwozić zapasy potrzebującym. Nera stoi obok ciebie, patrząc na ludzi zbierających się przy wodociągu. «W końcu możemy ruszyć dalej nie dlatego, że musimy uciekać, lecz dlatego, że sami tego chcemy».","Nie wszystkie posterunki Straży Źródeł ucichły. Z odzyskanych map wynika, że poza poznanymi Pustkowiami istnieją dalsze, odizolowane instalacje. Nie wiadomo, kto je kontroluje ani co jeszcze pamiętają. Na razie Ostoja ma wodę, a ty masz miejsce, do którego warto wracać. Twoja pierwsza kronika dobiegła końca. Świat ASHEN dopiero się przed tobą otwiera."]),
    text:"Po pokonaniu Serca Otchłani pulsująca energia powoli cichnie. Rozkazy przestają docierać do innych instalacji, a część dawnych systemów gaśnie. Nera i Ors wyprowadzają cię przez szyby Delta. Teren potwierdza, że udało się odseparować sieć Ostoi od zakłóceń rdzenia. Zwycięstwo nie cofa skażenia ani nie przywraca świata sprzed Upadku, ale daje osadzie szansę na odbudowę. Po powrocie do Ostoi Teren i Boran kończą naprawy. Przy ujęciu znów słychać szum wody. Karel publicznie przyznaje się do zawarcia umowy ze Strażą Źródeł i rezygnuje z dowodzenia, dopóki mieszkańcy nie zdecydują, czy mogą mu ponownie zaufać. Dagan pomaga rozwozić zapasy potrzebującym. Nera stoi obok ciebie, patrząc na ludzi zbierających się przy wodociągu. «W końcu możemy ruszyć dalej nie dlatego, że musimy uciekać, lecz dlatego, że sami tego chcemy». Nie wszystkie posterunki Straży Źródeł ucichły. Z odzyskanych map wynika, że poza poznanymi Pustkowiami istnieją dalsze, odizolowane instalacje. Nie wiadomo, kto je kontroluje ani co jeszcze pamiętają. Na razie Ostoja ma wodę, a ty masz miejsce, do którego warto wracać. Twoja pierwsza kronika dobiegła końca. Świat ASHEN dopiero się przed tobą otwiera."
  })
});
})(window);
