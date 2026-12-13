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
  arena_1:Object.freeze({
    id:'arena_1',title:'Pusta brama · Początek poszukiwań',act:1,source:'arena',stage:1,
    text:'Po pierwszym starciu na północnym szlaku Nera zatrzymuje grupę. Ors rozpoznaje drogę, którą wracali z Daganem do Ostoi. Karel i Teren nadal nie dają znaku życia. W oddali, za pękniętym wiaduktem, widać opuszczony wóz. Trzeba sprawdzić, co zostało przy nim po powrocie ocalałych.'
  }),
  arena_2:Object.freeze({
    id:'arena_2',title:'Pieczęć wodociągów · Nieznany znak',act:1,source:'arena',stage:2,
    text:'Przy porzuconym wozie Nera i Ors znajdują ślady szamotaniny, kilka łusek, odcisk ciężkiego pojazdu i geometryczną pieczęć z kroplą wody na metalowym elemencie. Nera nie rozpoznaje znaku. Ors podejrzewa porwanie, ale nie ma dowodu, kto tutaj walczył. Po powrocie do Ostoi Boran kojarzy pieczęć z dawnymi wodociągami i opowieściami o przejmowaniu ujęć wody. Wskazuje opuszczoną stację pomp na północnym szlaku jako kolejny trop.'
  })
});
})(window);
