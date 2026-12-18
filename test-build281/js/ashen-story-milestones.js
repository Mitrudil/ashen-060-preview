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
  })
});
})(window);
