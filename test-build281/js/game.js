const APP_VERSION=window.ASHEN_BUILD?.gameVersion||'0.5.4.1';
const APP_BUILD_LABEL=window.ASHEN_BUILD?.label||'przebudowa 0.6.0 · etap 13';
const APP_BUILD_NUMBER=Number(window.ASHEN_BUILD?.build)||224;
// Odswiezanie grafik pojazdow przy kazdym zaladowaniu strony; staly token podczas renderow.
const VEHICLE_ART_LOAD_TOKEN=Date.now();

(()=>{'use strict';const LEGACY_KEY='ashen-save-v010';const attrNames={str:'Siła',dex:'Zręczność',end:'Wytrzymałość',per:'Percepcja',int:'Inteligencja',cha:'Charyzma'};

// ASHEN 0.2.0: izolowane profile deweloperskie. To NIE jest logowanie online.
// Dotychczasowy zapis pozostaje pod tym samym kluczem, aby uniknąć resetu.
const DEV_ACTIVE='ashen-dev-active-v021';
const DEV_PROFILES='ashen-dev-profiles-v021';
const DEV_SLOT_PREFIX='ashen-dev-slot-v021:';
let devPanelOpen=false,devPendingResetId=null;
function devProfileList(){
 try{const raw=JSON.parse(localStorage.getItem(DEV_PROFILES)||'null');
  if(Array.isArray(raw)&&raw.length&&raw.length<=20&&raw.every(x=>x&&typeof x.id==='string'&&typeof x.label==='string'))return raw;
 }catch{}
 return [{id:'main',label:'Główna postać'}];
}
function devActiveId(){
 const id=localStorage.getItem(DEV_ACTIVE)||'main';
 return devProfileList().some(x=>x.id===id)?id:'main';
}
function devWriteProfiles(list){localStorage.setItem(DEV_PROFILES,JSON.stringify(list));}
function devCurrentLabel(){return devProfileList().find(x=>x.id===devActiveId())?.label||'Główna postać';}
function normalizeGender(g){return g==='female'?'female':'male';}
function normalizeOrigin(id){return ['scout','fighter','tech'].includes(id)?id:'scout';}
function genderLabel(g){return normalizeGender(g)==='female'?'Kobieta':'Mężczyzna';}
function originTitle(id,gender='male'){const g=normalizeGender(gender),o=normalizeOrigin(id);return o==='scout'?(g==='female'?'Tropicielka':'Tropiciel'):o==='fighter'?(g==='female'?'Strażniczka':'Strażnik'):(g==='female'?'Techniczka':'Technik')}
window.ASHEN_ORIGIN_TITLE=originTitle;
function normalizeStoryOrigin(id){return ['roads','bastion','scrapper'].includes(id)?id:null}
function storyOriginTitle(id){return ({roads:'Wychowanek Szlaków',bastion:'Dziecko Bastionu',scrapper:'Uczeń Złomiarza'})[normalizeStoryOrigin(id)]||'Nie wybrano'}
function characterAssetBase(id='scout',gender='male'){return `${normalizeOrigin(id)}-${normalizeGender(gender)==='female'?'f':'m'}`;}
// Each profile has one authoritative save key. The historical key belongs ONLY to main.
// Migration for 0.2.0: its active slot and main backup were already saved separately.
const DEV_START_ACTIVE=devActiveId();
function devProfileSaveKey(id){return DEV_SLOT_PREFIX+id;}
function devPrepareLegacy(){
 // Jeden autorytatywny zapis glownej postaci: LEGACY_KEY.
 // Dawne klucze lustrzane pozostaja nietkniete, ale nie sa juz
 // tworzone / nadpisywane podczas kazdego startu gry.
 try{
  if(localStorage.getItem(LEGACY_KEY)!==null)return;
  const previous=localStorage.getItem(devProfileSaveKey('main'));
  if(previous===null)return;
  try{localStorage.setItem(LEGACY_KEY,previous)}
  catch(err){console.warn('ASHEN: brak miejsca na odzyskanie glownej postaci z dawnej kopii.',err)}
 }catch(err){console.warn('ASHEN: inicjalizacja lokalnych zapisow bez migracji.',err)}
}
devPrepareLegacy();
const KEY=devActiveId()==='main'?LEGACY_KEY:devProfileSaveKey(devActiveId());
function devSwitch(id){
 devPendingResetId=null;
 const list=devProfileList(),current=devActiveId();
 if(id===current)return;
 if(!list.some(x=>x.id===id))throw Error('Nieznany profil.');
 if(localStorage.getItem(devProfileSaveKey(id))===null)throw Error('Profil nie zawiera zapisu.');
 // Only preserve the active profile; never copy its save onto another profile.
 // Zapis glownej postaci pozostaje w LEGACY_KEY; inne profile juz
 // maja osobne klucze. Nie duplikujemy danych przy przelaczaniu.
 localStorage.setItem(DEV_ACTIVE,id);
 location.reload();
}
function devAskResetTestProfile(id){
 if(id==='main'||!devProfileList().some(x=>x.id===id))throw Error('Wybierz profil testowy.');
 devPendingResetId=id;devPanelOpen=true;message='';render();
}
function devResetTestProfile(id){
 if(id==='main'||devPendingResetId!==id||!devProfileList().some(x=>x.id===id))throw Error('Reset nie został potwierdzony.');
 // Never touch the main character or any other test profile.
 const key=devProfileSaveKey(id),old=localStorage.getItem(key);
 if(old!==null)localStorage.setItem(key+'-backup-before-reset',old);
 const clean=JSON.stringify(fresh());
 localStorage.setItem(key,clean);
 if(localStorage.getItem(key)!==clean)throw Error('Nie udało się zapisać nowej postaci.');
 // Always open the cleared profile, even when it was previously inactive.
 // This avoids confusing a successful reset with the unchanged current profile.
 localStorage.setItem(DEV_ACTIVE,id);
 devPendingResetId=null;
 location.reload();
}

function devCreateProfile(){
 const list=devProfileList();
 if(list.length>=5)throw Error('Dostępnych jest maksymalnie 5 slotów postaci.');
 const label=prompt('Nazwa profilu testowego (2–30 znaków):','Tester '+list.length);
 if(label===null)return;
 const safe=label.trim();
 if(safe.length<2||safe.length>30)throw Error('Nazwa powinna mieć 2–30 znaków.');
 const id='test-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 // Dostępność miejsca sprawdzamy, zanim zapis pojawi się na liście profili.
 localStorage.setItem(devProfileSaveKey(id),JSON.stringify(fresh()));
 try{devWriteProfiles([...list,{id,label:safe}]);}
 catch(e){localStorage.removeItem(devProfileSaveKey(id));throw e;}
 devSwitch(id);
}
function devDeleteProfile(id){
 devPendingResetId=null;
 if(id==='main')throw Error('Profilu głównego nie można usunąć.');
 if(id===devActiveId())throw Error('Najpierw przełącz się na inny profil.');
 const list=devProfileList();
 if(!list.some(x=>x.id===id))throw Error('Profil nie istnieje.');
 if(!confirm('Usunąć profil testowy i jego lokalny zapis? Tej operacji nie można cofnąć.'))return;
 devWriteProfiles(list.filter(x=>x.id!==id));
 localStorage.removeItem(devProfileSaveKey(id));
 devPanelOpen=true;
 render();
}
function devProfileState(id){
 const key=id==='main'?LEGACY_KEY:devProfileSaveKey(id);
 try{return JSON.parse(localStorage.getItem(key)||'null')||fresh()}catch{return fresh()}
}
function devProfileCard(p,active){
 const snap=devProfileState(p.id),gender=normalizeGender(snap.gender),origin=normalizeOrigin(snap.origin),created=!!snap.created;
 const title=created?escape(snap.name||p.label):escape(p.label);
 const subtitle=created?`${originTitle(origin,gender)} · ${genderLabel(gender)} · Poziom ${snap.level||1}`:`Nowy slot postaci`;
 return `<article class="dev-profile-card ${p.id===active?'active':''}"><div class="dev-profile-art"><img src="${characterFigure(origin,gender)}" alt="${originTitle(origin,gender)}"></div><div class="dev-profile-body"><div class="tag">${p.id==='main'?'GŁÓWNA POSTAĆ':'PROFIL TESTOWY'}${p.id===active?' · aktywny':''}</div><h4>${title}</h4><p class="small muted">${subtitle}</p><div class="dev-profile-actions">${p.id!==active?`<button type="button" data-dev-switch="${escape(p.id)}">Przełącz</button>`:''}${p.id!=='main'?`<button type="button" data-dev-reset="${escape(p.id)}">Nowa postać / reset</button>`:''}${p.id!=='main'&&p.id!==active?`<button type="button" data-dev-delete="${escape(p.id)}">Usuń</button>`:''}</div></div></article>`
}
function localSaveSecurity281(){return `<div class="b28-security"><div class="panel section" style="margin-top:14px"><h3 style="color:var(--gold)">Zapis i bezpieczeństwo</h3><p class="small muted">Aktywny profil: <strong>${escape(state.name)}</strong> · Operacje dotyczą wyłącznie tego lokalnego zapisu. Import i reset zastępują zapis po potwierdzeniu, zachowując poprzednią kopię w przeglądarce.</p><div class="actions"><button data-action="export">Eksportuj zapis (JSON)</button><button data-action="import">Importuj zapis JSON</button><button data-action="restore-backup">Przywróć poprzedni zapis</button><button data-action="reset">Reset aktywnego profilu</button></div><p class="small muted">Kopie JSON przechowuj prywatnie. Synchronizacja online jest dostępna osobno w panelu Konto online.</p></div></div>`;}
function devPanel(){
 const active=devActiveId(),pending=devProfileList().find(p=>p.id===devPendingResetId&&p.id!=='main');
 const profiles=devProfileList();
 return `<section class="dev-profile-panel"><div class="dev-profile-panel-head"><strong>Profile lokalne — laboratorium multiplayer</strong><span class="tag">0.2.1 · OFFLINE</span></div><p class="small muted">Docelowo masz do dyspozycji 5 slotów postaci. Każdy profil ma własny zapis, własny ekwipunek i niezależną historię. Reset pojedynczego slotu testowego jest dostępny na jego karcie.</p><div class="dev-profile-grid">${profiles.map(p=>devProfileCard(p,active)).join('')}${profiles.length<5?`<button type="button" class="dev-profile-add" data-dev-create="1"><span>＋</span><strong>Dodaj postać testową</strong><small>Wolny slot ${profiles.length+1}/5</small></button>`:''}</div>${pending?`<div class="notice" role="alert"><strong>Reset profilu: ${escape(pending.label)}</strong><p>Usunie postać, jej ekwipunek, statystyki i historię. Zachowamy lokalną kopię tego Testera, a następnie od razu otworzymy tworzenie nowej postaci.</p><div class="actions"><button type="button" class="primary" data-dev-reset-confirm="${escape(pending.id)}">Tak, zresetuj i otwórz Testera</button><button type="button" data-dev-reset-cancel="1">Anuluj</button></div></div>`:''}<p class="small muted">Przed zmianą urządzenia wyeksportuj zapisy każdej postaci osobno. Profile lokalne są niezależne od konta online.</p>${state.created?localSaveSecurity281():''}</section>`;
}

const rarities=window.Ashen060Quality.NEW.map((name,i)=>({...window.Ashen060QualityBridge.resolve(window.Ashen060Quality.gearQuality(i),window.Ashen060Quality),weight:[58,25,12,4,1][i]}));
const items=[
{id:'knife',name:'Zardzewiały nóż',flavor:'Nóż wyciągnięty ze zgliszcz. Zardzewiały, ale nadal ostry.',slot:'weapon',min:8,max:13,bonus:{}},{id:'pistol',name:'Pistolet M-9',flavor:'Niezawodny, choć zużyty pistolet znaleziony na Pustkowiach.',slot:'weapon',min:12,max:18,bonus:{}},{id:'rifle',name:'Karabin zdobyczny',slot:'weapon',min:18,max:27,bonus:{per:2}},{id:'shotgun',name:'Strzelba pustkowi',slot:'weapon',min:25,max:38,bonus:{dex:-1}},
{id:'pipe',name:'Żelazna rura',flavor:'Ciężka rura z resztek instalacji. Niepozorna, lecz skuteczna w zwarciu.',slot:'weapon',min:6,max:10,bonus:{}},{id:'revolver',name:'Rewolwer wartowniczy',flavor:'Rewolwer o masywnym bębnie, dawniej używany przez strażników.',slot:'weapon',min:19,max:28,bonus:{}},{id:'machete',name:'Maczeta terenowa',flavor:'Maczeta przystosowana do przecinania zarośli i walki na bliski dystans.',slot:'weapon',min:16,max:24,bonus:{}},{id:'smg',name:'Pistolet maszynowy Viper',flavor:'Kompaktowy pistolet maszynowy, ceniony za szybkostrzelność.',slot:'weapon',min:22,max:32,bonus:{}},{id:'crossbow',name:'Kusza zwiadowcza',slot:'weapon',min:18,max:28,bonus:{per:2}},{id:'carbine',name:'Karabinek warty',slot:'weapon',min:21,max:31,bonus:{per:1}},{id:'hammer',name:'Młot kowalski',slot:'weapon',min:21,max:33,bonus:{str:2,dex:-1}},{id:'sniper',name:'Karabin dalekiego zasięgu',slot:'weapon',min:29,max:44,bonus:{per:3}},{id:'flame',name:'Miotacz żaru',slot:'weapon',min:29,max:45,bonus:{int:2}},{id:'rail',name:'Prototypowa broń szynowa',slot:'weapon',min:27,max:42,bonus:{int:3}},{id:'cleaver',name:'Tasak z pustkowi',flavor:'Tasak z grubym ostrzem. Ślady po szlifowaniu zdradzają częste naprawy.',slot:'weapon',min:10,max:16,bonus:{}},
{id:'jacket',name:'Podarta kurtka',flavor:'Rozdarta kurtka z grubego płótna. Chroni przede wszystkim przed zimnem, a nie przed ostrzem.',slot:'armor',armor:2,bonus:{}},{id:'vest',name:'Kamizelka z płytami',flavor:'Prowizoryczna kamizelka z nitowanymi stalowymi płytami. Ciężka, ale odporna na uderzenia.',slot:'armor',armor:8,bonus:{end:1}},{id:'military',name:'Pancerz rekonesansowy',flavor:'Oliwkowy pancerz zwiadowcy, pozwalający poruszać się bez nadmiernego hałasu.',slot:'armor',armor:11,bonus:{dex:1}},{id:'coat',name:'Płaszcz terenowy',flavor:'Długi płaszcz podróżnika ze wzmocnionymi szwami i wieloma ukrytymi kieszeniami.',slot:'armor',armor:4,bonus:{per:1}},{id:'hazmat',name:'Kombinezon skażeniowy',flavor:'Uszczelniony kombinezon z maską i filtrami. Dodatkowe osłony zwiększają jego wytrzymałość.',slot:'armor',armor:13,bonus:{end:2}},{id:'riot',name:'Pancerz oddziałów porządkowych',flavor:'Solidny pancerz formacji porządkowych z dużymi osłonami tułowia i ramion.',slot:'armor',armor:16,bonus:{end:1}},{id:'kevlar',name:'Kevlar warty',flavor:'Wielowarstwowy zestaw kevlarowy odzyskany z wyposażenia przedwojennej Warty.',slot:'armor',armor:19,bonus:{dex:1}},{id:'exosuit',name:'Egzoszkielet wydobywczy',flavor:'Górniczy szkielet wspomagający, z hydraulicznymi ramionami i ciężką osłoną klatki piersiowej.',slot:'armor',armor:23,bonus:{str:2}},{id:'sentinel',name:'Pancerz formacji Zero',flavor:'Wzmocniony pancerz Strażnika Zero. Jeden z najrzadszych reliktów dawnej technologii.',slot:'armor',armor:28,bonus:{end:3}},
{id:'goggles',name:'Gogle obserwacyjne',flavor:'Zmatowiałe, terenowe gogle pomagające wypatrywać ruchu i osłaniające oczy przed pyłem.',slot:'accessory',bonus:{per:2}},{id:'gloves',name:'Rękawice warsztatowe',slot:'accessory',bonus:{int:2}},{id:'mask',name:'Maska filtracyjna',flavor:'Dwu-filtrowa półmaska z zapasowymi wkładami. Używana do eksploracji zadymionych ruin.',slot:'accessory',armor:2,bonus:{end:2}},{id:'compass',name:'Kompas polowy',flavor:'Wysłużony kompas polowy ułatwiający orientację w ruinach i szybką zmianę kierunku.',slot:'accessory',bonus:{dex:1,per:1}},{id:'bracelet',name:'Bransoleta stalowa',flavor:'Ciężka bransoleta z przedwojennego posterunku. Dodaje pewności ciosu.',slot:'accessory',bonus:{str:1}},{id:'radio',name:'Moduł łączności',flavor:'Przenośny moduł radiowy z improwizowaną anteną. Poprawia koordynację i wymianę informacji.',slot:'accessory',bonus:{int:1,cha:1}},{id:'scope',name:'Celownik optyczny',slot:'accessory',bonus:{per:3}},{id:'injector',name:'Wzmacniacz odruchów',slot:'accessory',bonus:{dex:2}},{id:'badge',name:'Naszyjnik pamięci',flavor:'Składany z odzyskanych drobiazgów naszyjnik – symbol człowieka, który już zbyt wiele przetrwał.',slot:'accessory',bonus:{cha:1}},{id:'module',name:'Moduł neurotechniczny',slot:'accessory',bonus:{int:3}},
// ASHEN v0.3.6 — dziewięć unikatowych łupów z pierwszych trzech bossów.
// Dostępne wyłącznie w puli nagród za ekspedycje, nie są zwykłym łupem z misji.
{id:'boss1_cleaver',name:'Tasak Rzeźnika',flavor:'Oryginalna broń władcy Złomowiska. Ślady na ostrzu mówią więcej niż opowieści szabrowników.',slot:'weapon',min:18,max:28,bonus:{str:1}},
{id:'boss1_hook',name:'Hak Rozpruwacza',flavor:'Zardzewiały hak Rzeźnika, przerobiony do walki w zwarciu.',slot:'weapon',min:16,max:25,bonus:{dex:2}},
{id:'boss1_plate',name:'Płyta ze Złomowiska',flavor:'Pamiątka z pierwszego obozu szabrowników, noszona jak pancerz.',slot:'armor',armor:13,bonus:{end:2,dex:-1}},
{id:'boss2_fang',name:'Zatruty Kieł Pożeracza',flavor:'Ostry kieł wyrwany mutantowi. Toksyczna historia wciąż budzi strach.',slot:'weapon',min:21,max:33,bonus:{dex:2,per:1}},
{id:'boss2_hide',name:'Skóra Skażonego Łowcy',flavor:'Wzmocniony kombinezon z fragmentami skóry bestii z kanałów.',slot:'armor',armor:17,bonus:{end:2}},
{id:'boss2_eye',name:'Oko z Głębin',flavor:'Niezwykły sensor z pozostałości biologicznych Pożeracza.',slot:'accessory',bonus:{per:3}},
{id:'boss3_nailgun',name:'Gwoździarka Mechanika',flavor:'Seryjnie modyfikowany miotacz gwoździ Brata Mechanika.',slot:'weapon',min:25,max:36,bonus:{per:2}},
{id:'boss3_plate',name:'Pancerz Braci Rdzy',flavor:'Ciężkie blachy zakładane przez tarczownika w Opuszczonej Fabryce.',slot:'armor',armor:22,bonus:{end:3,dex:-2}},
{id:'boss3_rifle',name:'Karabin Ostatniego Brata',flavor:'Precyzyjna broń wyciągnięta z rąk Brata Strzelca.',slot:'weapon',min:27,max:40,bonus:{per:3}},
{id:'scrap',name:'Złom',slot:'material',bonus:{}},{id:'circuits',name:'Elektronika',slot:'material',bonus:{}},{id:'fuel',name:'Paliwo',slot:'material',bonus:{}},{id:'chemicals',name:'Chemikalia',slot:'material',bonus:{}},{id:'parts',name:'Części zamienne',slot:'material',bonus:{}}];

// Nowy model slotów: dwie ręce i osobne elementy ubioru.
const extraItems=[
{id:'hatchet',name:'Toporek z odzysku',flavor:'Mały toporek z odzysku, osadzony na prowizorycznym trzonku.',slot:'hand1',min:12,max:18,bonus:{}},{id:'saber',name:'Szabla eskortowa',flavor:'Długa, wyszczerbiona szabla ze starego konwoju.',slot:'hand1',min:14,max:21,bonus:{}},{id:'deserteagle',name:'Pistolet pustynny',flavor:'Ciężki pistolet dużego kalibru. Wymaga pewnej ręki.',slot:'hand1',min:16,max:24,bonus:{}},
{id:'crowbar',name:'Łom zbrojony',slot:'hand2',min:15,max:23,bonus:{str:1}},{id:'sledge',name:'Młot wyburzeniowy',slot:'hand2',min:32,max:50,bonus:{str:3,dex:-1}},{id:'lmg',name:'Karabin maszynowy PK',slot:'hand2',min:34,max:51,bonus:{end:1}},{id:'harpoon',name:'Wyrzutnia harpunów',slot:'hand2',min:23,max:36,bonus:{per:2}},
{id:'jeans',name:'Wytarte dżinsy',flavor:'Wielokrotnie cerowane dżinsy z naszywkami i przetartymi kolanami. Tanie, ale zaskakująco trwałe.',slot:'pants',armor:1,bonus:{}},{id:'cargo',name:'Spodnie transportowe',flavor:'Grube spodnie robocze z dodatkowymi kieszeniami. Lubiane przez kurierów i tragarzy z ruin.',slot:'pants',armor:2,bonus:{end:1}},{id:'scoutpants',name:'Spodnie rekonesansowe',flavor:'Lekkie spodnie terenowe ułatwiające cichy ruch i szybkie pokonywanie przeszkód.',slot:'pants',armor:3,bonus:{dex:2}},{id:'kevlarpants',name:'Spodnie z kevlaru',flavor:'Wzmocnione spodnie z kevlarowymi wkładami. Zapewniają dobrą ochronę bez pełnej utraty mobilności.',slot:'pants',armor:6,bonus:{end:1}},{id:'radiopants',name:'Spodnie izolacyjne',flavor:'Spodnie robocze z warstwą ochronną przeciw pyłom i skażeniu. Popularne w strefach technicznych.',slot:'pants',armor:5,bonus:{int:1}},
{id:'sneakers',name:'Zniszczone trampki',flavor:'Lekkie, sfatygowane trampki. Dają swobodę ruchu, ale słabo chronią stopy.',slot:'boots',armor:1,bonus:{dex:1}},{id:'workboots',name:'Buty robocze',flavor:'Ciężkie buty z twardą podeszwą i zużytą skórą. Niezawodne podczas długiej roboty w ruinach.',slot:'boots',armor:2,bonus:{end:1}},{id:'combatboots',name:'Buty wojskowe',flavor:'Sznurowane buty bojowe z wysoką cholewą. Stabilne i odporne na trudny teren.',slot:'boots',armor:4,bonus:{str:1}},{id:'silentboots',name:'Buty cichego kroku',flavor:'Wyciszone obuwie zwiadowcze z miękką podeszwą. Dobre dla tych, którzy wolą pozostać niezauważeni.',slot:'boots',armor:3,bonus:{dex:2}},{id:'hazboots',name:'Buty szlakowe',flavor:'Solidne buty terenowe z grubą podeszwą i dodatkowymi osłonami. Sprawdzają się w błocie, gruzie i chłodzie.',slot:'boots',armor:5,bonus:{end:2}},
{id:'tshirt',name:'Bawełniany T-shirt',flavor:'Sprany, połatany T-shirt z odzysku. Nie zapewnia ochrony, lecz łatwo go naprawić.',slot:'shirt',armor:0,bonus:{}},{id:'thermal',name:'Koszulka termiczna',flavor:'Wielowarstwowa, termiczna koszulka na chłodne noce i długie marsze.',slot:'shirt',armor:1,bonus:{end:1}},{id:'scoutshirt',name:'Koszulka zwiadowcza',flavor:'Oliwkowa koszula terenowa z wzmocnieniami i kieszeniami na wyposażenie.',slot:'shirt',armor:2,bonus:{per:2}},{id:'armorshirt',name:'Koszulka ochronna',flavor:'Miękka zbroja tekstylna ze wstawkami ochronnymi. Najsolidniejsza koszulka w tej grupie.',slot:'shirt',armor:4,bonus:{end:1}},{id:'techshirt',name:'Koszulka serwisowa',flavor:'Odzież warsztatowa z odpornymi na otarcia panelami i kieszeniami na narzędzia.',slot:'shirt',armor:3,bonus:{int:2}},
{id:'cap',name:'Wytarta czapka',flavor:'Wysłużona czapka z daszkiem, pozszywana w kilku miejscach.',slot:'head',armor:0,bonus:{}},{id:'helmet',name:'Hełm patrolowy',flavor:'Zużyty hełm z przedwojennego posterunku, nadal skuteczny przeciw uderzeniom.',slot:'head',armor:4,bonus:{end:1}},{id:'hood',name:'Kaptur maskujący',flavor:'Lekki kaptur maskujący twarz przed pyłem i wzrokiem obcych.',slot:'head',armor:1,bonus:{dex:2}},{id:'maskhelm',name:'Hełm przeciwgazowy',flavor:'Zintegrowany hełm ochronny z wizjerem i filtrem powietrza.',slot:'head',armor:5,bonus:{per:1}},{id:'commanderhelm',name:'Hełm oficerski',flavor:'Ciężki hełm z modułami łączności i znakami dawnej formacji dowódczej.',slot:'head',armor:7,bonus:{cha:2}},
{id:'scarf',name:'Szal podróżny',flavor:'Wielokrotnie cerowany szal chroniący przed pyłem i chłodem.',slot:'extra',armor:0,bonus:{end:1}},{id:'neckwarmer',name:'Komin filtrujący',flavor:'Awaryjny komin z prostą warstwą filtrującą. Nadal przydatny, choć ustępuje nowszym akcesoriom.',slot:'extra',armor:0,bonus:{end:2}},{id:'dustglasses',name:'Okulary warsztatowe',flavor:'Warsztatowe okulary z dodatkowymi wzmocnieniami. Pomagają dostrzec detale i schematy.',slot:'extra',armor:0,bonus:{int:2}},{id:'nightgoggles',name:'Gogle noktowizyjne',flavor:'Zaawansowane gogle z trybem nocnym. Rzadki, wartościowy sprzęt zwiadowczy.',slot:'extra',armor:0,bonus:{per:3}},{id:'bandana',name:'Bandana pustkowia',flavor:'Nosi ślady wielu wypraw. Daje praktyczną osłonę twarzy i przydatny spryt terenowy.',slot:'extra',armor:0,bonus:{per:1}},
];
extraItems.push(
{id:'fingerless',name:'Rękawiczki bez palców',slot:'hands',armor:0,bonus:{}},
{id:'workgloves',name:'Rękawice robocze',slot:'hands',armor:1,bonus:{}},
{id:'tacticalgloves',name:'Rękawice taktyczne',slot:'hands',armor:2,bonus:{}},
{id:'leathergloves',name:'Skórzane rękawice',slot:'hands',armor:1,bonus:{}},
{id:'steelbracers',name:'Stalowe karwasze',slot:'hands',armor:4,bonus:{}},
{id:'scoutbracers',name:'Karwasze polowe',slot:'hands',armor:3,bonus:{}},
{id:'kevlarbracers',name:'Karwasze kevlarowe',slot:'hands',armor:5,bonus:{}},
{id:'zerobracers',name:'Karwasze formacji Zero',slot:'hands',armor:8,bonus:{}}
);
items.push(...extraItems);

// ASHEN 225 — 26 dotąd nieobecnych baz w rzeczywistym ekwipunku i łupach.
// Dane pochodzą z zatwierdzonego katalogu 100 baz; nie modyfikujemy starych ID.
// Nowe bronie mają bazowe obrażenia z katalogu, ale stary silnik PvE
// ogranicza sekwencje do 3 ataków. Rozszerzenie walki będzie osobnym wydaniem.
const ASHEN225_SLOT={palna_1h:'hand1',biala_1h:'hand1',biala_2h:'hand2',dystansowa:'hand2',glowa:'head',koszulka:'shirt',spodnie:'pants',buty:'boots'};
const ASHEN225_ATTRS=new Set(['str','dex','end','per','int','cha']);
const ASHEN225_CATALOG=window.Ashen060BaseCatalog;
if(!ASHEN225_CATALOG||typeof ASHEN225_CATALOG.entries!=='function'||ASHEN225_CATALOG.audit().total!==100){
 console.warn('ASHEN 225: katalog baz nie jest kompletny. Nowe przedmioty nie zostaly zarejestrowane.');
}else{
 const missing=ASHEN225_CATALOG.entries().filter(d=>d.matchStatus==='missing');
 if(missing.length!==26)throw Error('ASHEN 225: nieoczekiwana liczba nowych baz.');
 const mapped=missing.map(d=>{
  const slot=ASHEN225_SLOT[d.category];
  if(!slot)throw Error('ASHEN 225: nieznany slot dla '+d.modernId);
  const armor=(d.baseEffects||[]).filter(e=>e.key==='armorFlat').reduce((n,e)=>n+e.value,0);
  const bonus={};
  for(const e of d.baseEffects||[])if(ASHEN225_ATTRS.has(e.key))bonus[e.key]=(bonus[e.key]||0)+e.value;
  const itemDef={id:d.modernId,name:d.name,slot,bonus,modernBaseId:d.modernId,
   requiredLevel:d.requiredLevel,requiredAttribute:d.requiredAttribute,requiredValue:d.requiredValue,
   modernBaseAttacks:d.baseAttacks||null};
  if(slot==='hand1'||slot==='hand2'){
   if(!Number.isFinite(d.minDamage)||!Number.isFinite(d.maxDamage))throw Error('Brak obrażeń: '+d.modernId);
   itemDef.min=d.minDamage;itemDef.max=d.maxDamage;
  }else itemDef.armor=Math.max(0,armor);
  return itemDef;
 });
 const known=new Set(items.map(x=>x.id));
 if(mapped.some(x=>known.has(x.id)))throw Error('ASHEN 225: konflikt ID nowych przedmiotow.');
 items.push(...mapped);
 window.ASHEN225_ITEMS=Object.freeze({integrated:mapped.length,ids:Object.freeze(mapped.map(x=>x.id))});
}
// Opisy wspólne dla ekwipunku, katalogu i ofert handlarzy.
const itemStories215={
 "rifle": "Na kolbie ktoś wydrapał numer posterunku. Pod paskiem wciąż tkwi skrawek munduru poprzedniego właściciela.",
 "shotgun": "Wytarta kolba pachnie dymem i smarem. W Ostoi po huku tej strzelby poznają, że wraca patrol.",
 "crossbow": "Na drewnianym łożu zwiadowca wyciął karby. Każdy oznacza noc spędzoną poza murami.",
 "carbine": "Farba na uchwycie starła się od lat służby przy bramie. Numer stojaka wciąż da się odczytać.",
 "hammer": "Młot nosi stempel kuźni. Jedna strona obucha jest gładka od klepania blach, druga wyszczerbiona.",
 "sniper": "Na pokrętle lunety zachowały się oznaczenia odległości do wieży ciśnień i starego wiaduktu.",
 "flame": "Osłonę zbiornika pokrywa czarna sadza. Spod niej przebija żółty znak dawnej ekipy odkażającej.",
 "rail": "Za pękniętym szkłem wskaźnika drży niebieska kreska. Na obudowie widnieje napis „Egzemplarz próbny”.",
 "gloves": "W skórę dłoni wtarły się opiłki metalu. Na mankiecie zostało kilka kropel zastygłego lutowia.",
 "scope": "Na obrzeżu soczewki biegnie wąska rysa. Środek szkła ocalał, a podziałka jest wciąż wyraźna.",
 "injector": "Niewielki dozownik przylega do przedramienia. Przed każdym impulsem pod skórą czuć lekkie mrowienie.",
 "module": "Po przyłożeniu do skroni moduł przez chwilę powtarza rytm pulsu. Potem zapada cisza.",
 "scrap": "Pogięte blachy, kawałki rur i garść śrub. W warsztacie każdą sztukę najpierw sprawdzają magnesem.",
 "circuits": "Płytki z rozebranych radiostacji i wiązki przewodów z kabin porzuconych pojazdów.",
 "fuel": "Na dnie kanistra osiadła warstwa rdzawego pyłu. Przez korek wciąż przebija ostry zapach paliwa.",
 "chemicals": "Szczelnie zamknięte odczynniki z ruin laboratorium. Na etykietach pozostały tylko znaki ostrzegawcze.",
 "parts": "Łożyska, sprężyny i zębatki zawinięte w natłuszczoną szmatę. Ktoś starannie posortował je według rozmiaru.",
 "crowbar": "Zagięty koniec nosi ślady farby z dziesiątek stalowych drzwi. Na trzonie wyryto słowo „Klucz”.",
 "sledge": "Ciężki obuch pamięta rozbiórkę pierwszej barykady. W zagłębieniach wciąż tkwi betonowy pył.",
 "lmg": "Na pokrywie karabinu zachowały się ślady po dawnej ewidencji wojskowej. Skrzynka na taśmę grzechocze przy każdym kroku.",
 "harpoon": "Z portowego sprzętu zostały mosiężny kołowrotek i numer kutra. Resztę wymieniono już na lądzie.",
 "fingerless": "Postrzępione obszycia odsłaniają opuszki. Łatwiej w nich wyczuć drobne części po ciemku.",
 "workgloves": "Grube płótno od wewnątrz podszyto skórą. W szwach utknęły drzazgi ze skrzyń transportowych.",
 "tacticalgloves": "Twarde nakładki osłaniają kostki, a wąskie rzepy trzymają mankiety tuż przy nadgarstkach.",
 "leathergloves": "Miękka skóra pociemniała od oleju. Lewy kciuk ktoś zszył grubą, jasną nicią.",
 "steelbracers": "Zachodzące na siebie stalowe płytki pobrzękują przy każdym ruchu dłoni.",
 "scoutbracers": "Płócienne osłony przedramion spinają dwa płaskie paski. Pod jednym schowano złożony skrawek mapy.",
 "kevlarbracers": "Spod przetartego poszycia wystają żółte włókna. Wewnętrzna warstwa nadal trzyma kształt.",
 "zerobracers": "Czarne segmenty przylegają do przedramion. Przy zapięciu wytłoczono znak formacji Zero.",
 "base-01-05": "Na obudowie widać trzy różne numery seryjne. Żaden nie pasuje do oznaczenia na chwycie.",
 "base-01-06": "Wąski pistolet z niemal gładkim zamkiem. Iglicę łatwo przeoczyć wśród narzędzi na pasie.",
 "base-01-07": "Na rękojeści widnieją trzy psie głowy. Wytarty środkowy pysk lśni jak wypolerowany metal.",
 "base-03-05": "Wewnętrzną stronę stalowych obręczy wyłożono paskiem starej skóry. Pachnie potem i rdzą.",
 "base-03-07": "Ostrze wygina się ku ziemi. W pochwie z ciemnej skóry wciąż tkwią drobiny zaschniętej żywicy.",
 "base-04-04": "Czerwony topór z awaryjnej szafki wagonu. Na trzonku zachował się numer ostatniej linii.",
 "base-04-05": "Na długim stylisku wypalono znak gospodarstwa. Ostrze zmatowiało od pyłu nawiewanego znad ruin.",
 "base-04-06": "Szerokie ostrze nosi ślady hutniczego żużlu. Długi chwyt owinięto skórą z fartucha odlewnika.",
 "base-05-04": "Na środku metalowej gwiazdy widać jeszcze fragment podziałki z przemysłowego miernika.",
 "base-05-05": "Na bloczkach osiadł jasny pył. Z kieszeni pokrowca wystaje karta zawodnika dawnego klubu łuczniczego.",
 "base-05-06": "Matowe ramiona łuku nikną na tle ciemnej ściany. Tylko jasna owijka zdradza położenie uchwytu.",
 "base-06-07": "Pod rondem hełmu ktoś zapisał imię i numer zmiany. Na czubku widać głębokie wgniecenie.",
 "base-06-08": "Pod spranym materiałem wszyto sztywną wkładkę. Z przodu został jaśniejszy ślad po odprutej naszywce.",
 "base-06-09": "Szara tkanina szczelnie otula policzki. Po każdej burzy w jej fałdach zbiera się drobny popiół.",
 "base-08-06": "Wyblakła koszulka z płaskimi szwami na ramionach. Nawet pod ciężkim plecakiem materiał się nie zwija.",
 "base-08-07": "Między warstwami dzianiny wszyto cienkie osłony żeber. Po praniu schną dłużej niż reszta ubrania.",
 "base-08-08": "Gęsty splot sztywnieje na zgięciach. Przy szyi zachował się kawałek metki ze znakiem służb ratowniczych.",
 "base-08-09": "Pod kołnierzem wciąż widać pieczątkę placówki granicznej. Na piersi naszyto kieszeń na przepustkę.",
 "base-09-06": "Głębokie kieszenie mieszczą zwiniętą mapę i dzienną rację. Na kolanach doszyto drugą warstwę płótna.",
 "base-09-07": "Na udzie pozostał ciemny zarys klucza noszonego przez lata w tej samej kieszeni.",
 "base-09-08": "W kieszeniach na kolanach tkwią wyprofilowane wkładki. Lewa nosi ślady długiego czołgania po gruzie.",
 "base-09-09": "Gruby brezent pochodzi z plandeki konwoju. Na jednej nogawce zachował się kawałek białej cyfry.",
 "base-10-06": "Skórzane cholewki zesztywniały od deszczu. Nad piętą widać równy ścieg ostojskiego szewca.",
 "base-10-07": "Na stalowych noskach zastygły drobne krople metalu. Podeszwy wciąż pachną halą odlewni.",
 "base-10-08": "Miękkie podeszwy uginają się na nierównym betonie. Końce sznurowadeł chowają się pod językiem.",
 "base-10-09": "Wysokie cholewki ciasno trzymają kostki. Między klockami bieżnika zostało pokruszone szkło."
};
for(const entry of items)if(!entry.flavor&&itemStories215[entry.id])entry.flavor=itemStories215[entry.id];


const twoHandIds=new Set(['rifle','shotgun','crossbow','carbine','hammer','sniper','flame','rail','lmg','harpoon','sledge','crowbar']);
const headIds=new Set(['mask']);
const extraIds=new Set(['compass','radio','scope','injector','badge','module']);
for(const d of items){if(d.slot==='weapon')d.slot=twoHandIds.has(d.id)?'hand2':'hand1';if(d.slot==='armor')d.slot='outer';if(d.slot==='accessory')d.slot=== 'accessory'&&(d.slot=d.id==='gloves'?'hands':headIds.has(d.id)?'head':'extra');}
const slotLabels={right:'Prawa ręka',left:'Lewa ręka',head:'Nakrycie głowy',shirt:'Koszulka',outer:'Kurtka / płaszcz / pancerz',hands:'Rękawice / karwasze',pants:'Spodnie',boots:'Buty',extra:'Akcesorium I',extra2:'Akcesorium II',extra3:'Akcesorium III'};
const emptyEquipment=()=>Object.fromEntries(Object.keys(slotLabels).map(x=>[x,null]));
function normalizeEquip(){
 let old=state.equip||{},eq=emptyEquipment();
 const assign=(slot,uid)=>{if(uid&&instance(uid)&&!Object.values(eq).includes(uid))eq[slot]=uid};
 for(let slot of Object.keys(eq))assign(slot,old[slot]);
 assign('right',old.weapon);assign('outer',old.armor);assign('head',old.accessory1);assign('extra',old.accessory2||old.accessory); if(old.extra&&instance(old.extra)&&instance(old.extra).id==='gloves'){eq.extra=null;assign('hands',old.extra)}
 // Zachowaj możliwie najwięcej wyposażenia ze starych zapisów.
 for(const [slot,uid] of Object.entries({...eq})){
  if(!uid)continue;let d=def(instance(uid));if(!d){eq[slot]=null;continue}
  let valid=(slot==='right'||slot==='left')?(d.slot==='hand1'||d.slot==='hand2'):(['extra','extra2','extra3'].includes(slot)?d.slot==='extra':d.slot===slot);
  if(!valid){eq[slot]=null;let dest=d.slot==='hand1'||d.slot==='hand2'?'right':d.slot;if(dest==='extra')dest=['extra','extra2','extra3'].find(x=>!eq[x])||'extra';if(!eq[dest])eq[dest]=uid;else if(d.slot==='hand1'&&!eq.left)eq.left=uid}
 }
 if(eq.hands&&instance(eq.hands)?.id==='bracelet'){const braceletUid=eq.hands;eq.hands=null;const free=['extra','extra2','extra3'].find(x=>!eq[x]);if(free)eq[free]=braceletUid;}
 if(eq.right&&def(instance(eq.right))?.slot==='hand2')eq.left=null;
 if(eq.left&&def(instance(eq.left))?.slot==='hand2'){eq.right=eq.left;eq.left=null}
 state.equip=eq;
}

const locations=[{id:'ruins',name:'Bliska wyprawa — Ruiny osiedla',level:1,time:5,cost:5,xp:[20,35],scrap:[12,25],enemies:[{name:'Zdziczały szabrownik',hp:45,atk:[5,10],acc:4,dodge:4,armor:1},{name:'Wygłodniały mutant',hp:52,atk:[6,11],acc:4,dodge:3,armor:0}]},{id:'hospital',name:'Średnia wyprawa — Stary szpital',level:4,time:10,cost:12,xp:[45,70],scrap:[25,48],enemies:[{name:'Skażony sanitariusz',hp:105,atk:[11,19],acc:7,dodge:6,armor:3},{name:'Mutant z oddziału B',hp:115,atk:[12,20],acc:6,dodge:5,armor:4}]},{id:'outpost',name:'Daleka wyprawa — Posterunek wojskowy',level:8,time:15,cost:25,xp:[90,130],scrap:[50,90],enemies:[{name:'Dezerter z posterunku',hp:180,atk:[19,28],acc:11,dodge:9,armor:9},{name:'Strażnik kompleksu',hp:200,atk:[18,30],acc:12,dodge:7,armor:11}]}];
const fresh=()=>({version:1,created:false,gender:'male',origin:'scout',storyOrigin:null,storyIntroSeen:false,storyIntroStep:0,storyScenes:{unlocked:{},read:{},pending:[]},tutorial:{step:'inactive'},dominantHand:'right',name:'Wędrowiec',level:1,xp:0,points:5,attrs:{str:5,dex:5,end:5,per:5,int:5,cha:5},hp:110,energy:100,lastRegen:Date.now(),scrap:0,credits:0,cores:0,schematics:0,workshopTestGranted:false,factionTestPackGranted:false,furniture:{bed:0,table:0,nightstand:0},rooms:{bedroom:1,storage:1,workshop:1},materials:{tkanina:0,skora:0,tworzywo:0,elektronika:0,czesci:0,food:0,water:0,medical:0},inventory:[{uid:'starter-knife',id:'knife',...window.Ashen060Quality.gearQuality(0)},{uid:'starter-jacket',id:'jacket',...window.Ashen060Quality.gearQuality(0)}],equip:{right:'starter-knife',left:null,shirt:null,pants:null,boots:null,outer:'starter-jacket',head:null,extra:null},mission:null,reports:[],arena:{highest:0,attempts:{},victories:{},losses:{},draws:{},history:[]},battles:0,wins:0,companion:null,companionLevels:{},ownedCompanions:[],companionExperience:{},vehicle:'foot',vehicleUpgrades:{},ownedVehicles:[],vehicleModules:{}});let state;try{state=JSON.parse(localStorage.getItem(KEY))||fresh();if(state.version!==1)state=fresh()}catch{state=fresh()}if(state.created===undefined)state.created=true;state.gender=normalizeGender(state.gender);state.origin=normalizeOrigin(state.origin);state.storyOrigin=normalizeStoryOrigin(state.storyOrigin);if(state.storyIntroSeen===undefined)state.storyIntroSeen=!!state.created;if(state.storyIntroStep===undefined)state.storyIntroStep=0;if(!['left','right'].includes(state.dominantHand))state.dominantHand='right';// Migracja zapisów z v0.1.0–0.1.2; stare wyposażenie zachowuje podstawowe parametry.
if(!Array.isArray(state.inventory))state.inventory=[];
if(state.inventory.some(x=>typeof x==='string')){
 let old=state.inventory;state.inventory=old.map((id,i)=>({uid:'legacy-'+i,id,rarity:0}));
 // stare sloty przełożymy na nowe po zdefiniowaniu funkcji instance/def
 let previous=state.equip||{};let used=new Set();let eq={};
 for(const [slot,id] of Object.entries(previous)){
  let found=state.inventory.find(x=>x.id===id&&!used.has(x.uid));if(found){eq[slot]=found.uid;used.add(found.uid)}
 }state.equip=eq;
}
const instance=uid=>state.inventory.find(x=>x.uid===uid),def=inst=>items.find(x=>x.id===inst?.id),rarity=inst=>window.Ashen060QualityBridge.resolve(inst,window.Ashen060Quality);
// Jedyny punkt konwersji numerów jakości ze starych zapisów i nagród serwera.
function modernGear185(inst){
 if(inst.qualitySchema==='ashen-v06')return inst;
 const rarity=window.Ashen060Quality.legacyIndex06[inst.rarity];
 if(rarity===undefined)return inst;
 return {...inst,...window.Ashen060Quality.gearQuality(rarity)};
}
function convertGear185(profile,backup=false){
 const convert=inst=>{
  const d=def(inst);
  return d&&!d.artifact&&d.slot!=='material'?modernGear185(inst):inst;
 };
 const next=profile.inventory.map(convert);
 if(next.every((x,i)=>x===profile.inventory[i]))return;
 if(backup){
  try{
   const key=KEY+'-before-quality-185',raw=localStorage.getItem(KEY);
   if(raw&&!localStorage.getItem(key))localStorage.setItem(key,raw);
  }catch(error){console.warn('Nie udało się utworzyć kopii przed zmianą jakości',error);return;}
 }
 profile.inventory=next;
}
// V21.5.1 — identyfikatory wyłącznie do odczytu starych zapisów.
const retired215=new Map([
 ['leather',null],['ash_needle','Igła północy'],['ash_eye','Oko martwej strefy'],
 ['ash_dust','Pył wspomnień'],['ash_core','Rdzeń szkwału'],
 ['ash_ember','Żar bez płomienia'],['ash_shard','Odłamek ciszy']
]);
function artifactCatalogName(name){
 const norm=x=>String(x||'').trim().toLocaleLowerCase('pl-PL');
 const found=window.Ashen060Catalog?.artifact_effects?.find(x=>norm(x.artifact)===norm(name));
 return found?.artifact||null;
}
function artifactArtMarkup(name,variant='small',fallback='✧'){
 const key=artifactCatalogName(name);const art=key&&window.AshenArtifactArt?.[key];
 return art?`<img class="ashen-artifact-img ashen-artifact-img-${variant}" src="./assets/artifacts-v7/${escape(art.file)}" alt="${variant==='large'?escape(key):''}" loading="lazy" decoding="async">`:`<span aria-hidden="true">${escape(fallback)}</span>`;
}
function artifactArtDescription(name){const key=artifactCatalogName(name);return key?window.AshenArtifactArt?.[key]?.description||'':'';}
function reconcileArtifactStock(){
 let changed=false;
 if(!Array.isArray(state.artifactStock)){state.artifactStock=[];changed=true;}
 // Archiwum zawiera wyłącznie wycofane wpisy i nie uczestniczy w grze.
 const archive=record=>{
  if(!Array.isArray(state.retired215Archive))state.retired215Archive=[];
  state.retired215Archive.push(record);changed=true;
 };
 const removed=new Set(),obsoleteTokens=new Set();
 for(const shop of Object.values(state.merchants||{})){
  if(!Array.isArray(shop?.offers))continue;
  const keep=shop.offers.filter(o=>o?.type!=='equipment'||!retired215.has(o.id));
  if(keep.length!==shop.offers.length){shop.offers=keep;changed=true;}
 }
 const oldNames=new Set([...retired215.values()].filter(Boolean).map(n=>n.toLowerCase()));
 const obsolete=name=>oldNames.has(String(name).trim().toLowerCase())&&!artifactCatalogName(name);
 const stock=state.artifactStock=state.artifactStock.filter(token=>{
  if(obsolete(token.name)){
   obsoleteTokens.add(token.uid);archive(token);return false;
  }
  if(token.legacyItem&&retired215.has(token.legacyItem.id)){
   archive(token.legacyItem);
   token.name=artifactCatalogName(token.name)||token.name;
   delete token.legacyItem;
  }
  return true;
 });
 const seen=new Set(stock.map(x=>x.uid));
 state.inventory=state.inventory.filter(inst=>{
  if(!retired215.has(inst.id))return true;
  removed.add(inst.uid);archive(inst);
  // W najstarszych gniazdach zachowała się tylko nazwa, bez identyfikatora.
  if(inst.id==='leather'&&Array.isArray(inst.socketedArtifacts)){
   const linked=stock.filter(t=>t.socketItemUid===inst.uid&&!inst.socketArtifactUids?.includes(t.uid));
   inst.socketedArtifacts.slice(0,3).forEach((raw,i)=>{
    const name=artifactCatalogName(raw),uid=inst.socketArtifactUids?.[i];
    if(!name||seen.has(uid))return;
    const match=linked.findIndex(t=>artifactCatalogName(t.name)===name);
    if(match>=0){linked.splice(match,1);return;}
    const recovered='socket215:'+inst.uid+':'+i;
    if(!seen.has(recovered)){stock.push({uid:recovered,name,socketItemUid:null});seen.add(recovered);}
   });
  }
  const name=artifactCatalogName(retired215.get(inst.id)),uid='legacy-artifact:'+inst.uid;
  if(name&&!seen.has(uid)){stock.push({uid,name,socketItemUid:null});seen.add(uid);}
  return false;
 });
 for(const token of stock)if(removed.has(token.socketItemUid))token.socketItemUid=null;
 for(const eq of [state.equip,...(Array.isArray(state.equipmentPresets)?state.equipmentPresets:[]).map(p=>p?.equip)]){
  if(eq)for(const slot of Object.keys(eq))if(removed.has(eq[slot]))eq[slot]=null;
 }
 for(const inst of state.inventory){
  if(!Array.isArray(inst.socketedArtifacts))continue;
  for(let i=inst.socketedArtifacts.length-1;i>=0;i--){
   const uid=inst.socketArtifactUids?.[i];
   if(!obsoleteTokens.has(uid)&&!obsolete(inst.socketedArtifacts[i]))continue;
   if(!obsoleteTokens.has(uid))archive({name:inst.socketedArtifacts[i],uid,socketItemUid:inst.uid});
   inst.socketedArtifacts.splice(i,1);
   if(Array.isArray(inst.socketArtifactUids))inst.socketArtifactUids.splice(i,1);
   const token=stock.find(x=>x.uid===uid);
   if(token?.socketItemUid===inst.uid)token.socketItemUid=null;
  }
 }
 // Rekonstrukcja artefaktów osadzonych testowo w Build 236 bez ich utraty.
 for(const item of state.inventory){
  if(!Array.isArray(item.socketedArtifacts)||!item.socketedArtifacts.length)continue;
  if(!Array.isArray(item.socketArtifactUids))item.socketArtifactUids=[];
  for(let i=0;i<item.socketedArtifacts.length;i++){
   let uid=item.socketArtifactUids[i];
   if(!uid||!stock.some(x=>x.uid===uid)){
    uid=`socket237:${item.uid}:${i}`;
    if(seen.has(uid))uid=`socket237:${item.uid}:${i}:${stock.length}`;
    stock.push({uid,name:item.socketedArtifacts[i],socketItemUid:item.uid,migratedFrom236:true});
    seen.add(uid);item.socketArtifactUids[i]=uid;changed=true;
   }else{
    const token=stock.find(x=>x.uid===uid);
    if(token.socketItemUid!==item.uid){token.socketItemUid=item.uid;changed=true;}
   }
  }
  if(item.socketArtifactUids.length!==item.socketedArtifacts.length){item.socketArtifactUids.length=item.socketedArtifacts.length;changed=true;}
 }
 return changed;
}
const artifactMigrationPending=reconcileArtifactStock();
normalizeEquip();
if(!Number.isFinite(state.credits)||state.credits<0)state.credits=0;
if(!Number.isFinite(state.cores)||state.cores<0)state.cores=0;
if(!Number.isFinite(state.schematics)||state.schematics<0)state.schematics=0;
if(typeof state.workshopTestGranted!=='boolean')state.workshopTestGranted=false;
if(typeof state.factionTestPackGranted!=='boolean')state.factionTestPackGranted=false;
for(const inst of state.inventory){if(!Number.isInteger(inst.upgrade)||inst.upgrade<0||inst.upgrade>5)inst.upgrade=0;}
// ASHEN 0.1.24: trwały rozwój modułów schronu, niezależny od dekoracji.
function roomLevel(id){const n=state.rooms?.[id];return Number.isInteger(n)&&n>=1&&n<=5?n:1}
function workshopDiscount29(level=roomLevel('workshop')){return [0,2,5,10,15,20][level]||0;}
if(!state.rooms||typeof state.rooms!=='object'||Array.isArray(state.rooms))state.rooms={};
for(const id of ['bedroom','storage','workshop','sanctuary','garage','infirmary'])state.rooms[id]=roomLevel(id);
// Testy Kryjówki: zapamiętujemy najwyższy kiedykolwiek opłacony etap.
// Cofanie nie zwraca zasobów, a powrót do zakupionego poziomu nie pobiera opłat.
if(!state.roomUnlocked||typeof state.roomUnlocked!=='object'||Array.isArray(state.roomUnlocked))state.roomUnlocked={};
for(const id of ['bedroom','storage','workshop','sanctuary','garage','infirmary']){
 const purchased=Number(state.roomUnlocked[id]);
 state.roomUnlocked[id]=Math.max(roomLevel(id),Number.isInteger(purchased)?Math.min(5,Math.max(1,purchased)):1);
}

const ROOM_COSTS={
 bedroom:[null,{level:5,credits:350,scrap:120,mat:'tkanina',qty:35},{level:15,credits:1400,scrap:400,mat:'skora',qty:95},{level:25,credits:3200,scrap:900,mat:'tkanina',qty:180},{level:35,credits:6500,scrap:1800,mat:'skora',qty:300}],
 storage:[null,{level:5,credits:300,scrap:160,mat:'czesci',qty:35},{level:15,credits:1350,scrap:460,mat:'tworzywo',qty:100},{level:25,credits:3300,scrap:940,mat:'czesci',qty:180},{level:35,credits:7000,scrap:1900,mat:'tworzywo',qty:320}],
 workshop:[null,{level:8,credits:450,scrap:190,mat:'czesci',qty:45},{level:18,credits:1800,scrap:550,mat:'elektronika',qty:100},{level:28,credits:4400,scrap:1100,mat:'czesci',qty:200},{level:38,credits:8800,scrap:2250,mat:'elektronika',qty:350}],
 sanctuary:[null,{level:5,credits:250,scrap:110,mat:'tkanina',qty:25},{level:15,credits:1100,scrap:350,mat:'skora',qty:80},{level:25,credits:2850,scrap:800,mat:'tkanina',qty:160},{level:35,credits:6000,scrap:1600,mat:'skora',qty:280}],
 garage:[null,{level:5,credits:400,scrap:170,mat:'czesci',qty:40},{level:15,credits:1500,scrap:450,mat:'tworzywo',qty:100},{level:25,credits:3700,scrap:1000,mat:'czesci',qty:210},{level:35,credits:7300,scrap:1950,mat:'elektronika',qty:300}],
 infirmary:[null,{level:5,credits:380,scrap:145,mat:'tkanina',qty:35},{level:15,credits:1400,scrap:410,mat:'elektronika',qty:90},{level:25,credits:3400,scrap:950,mat:'tworzywo',qty:190},{level:35,credits:6800,scrap:1850,mat:'elektronika',qty:320}]
};
const ROOM_BONUSES={
 bedroom:['Brak premii','+3% doświadczenia z wypraw','+6% doświadczenia z wypraw','+9% doświadczenia z wypraw','+12% doświadczenia z wypraw'],
 storage:['Standardowy odzysk materiałów','+10% materiałów przy rozkładaniu','+20% materiałów przy rozkładaniu','+30% materiałów przy rozkładaniu','+40% materiałów przy rozkładaniu'],
 workshop:[1,2,3,4,5].map(level=>`Ulepszanie do +${level} · −${workshopDiscount29(level)}% kosztów (poza rdzeniami)`),
 sanctuary:['Standardowy bonus aktywnego towarzysza','+2,5% do efektu aktywnego towarzysza','+5% do efektu aktywnego towarzysza','+7,5% do efektu aktywnego towarzysza','+10% do efektu aktywnego towarzysza'],
 garage:['Standardowy czas wypraw pojazdem','−2,5% czasu wypraw pojazdem','−5% czasu wypraw pojazdem','−7,5% czasu wypraw pojazdem','−10% czasu wypraw pojazdem'],
 infirmary:['Standardowe maksymalne PŻ','+2,5% maksymalnych PŻ','+5% maksymalnych PŻ','+7,5% maksymalnych PŻ','+10% maksymalnych PŻ']
};
const roomBonusText=id=>ROOM_BONUSES[id]?.[roomLevel(id)-1]||'Brak premii';
function roomPresetFeature501(id,level,simulation=false){
 const name=id==='sanctuary'?'Zapisywanie towarzysza w zestawach':id==='garage'?'Zapisywanie pojazdu w zestawach':'';
 if(!name)return '';
 return '<p class="small '+(level>=3?'good':'muted')+'">'+(simulation?'W podglądzie: ':'')+name+' · '+(level>=3?'odblokowane':'od poziomu 3/5')+'</p>';
}
function roomUpgrade(id){
 if(!Object.prototype.hasOwnProperty.call(ROOM_COSTS,id))return;
 if(page==='bunker'&&(activeBunkerFloor===2||bunkerTestActive30()||bunkerPreviewActive28()))return;
 const current=roomLevel(id),unlocked=state.roomUnlocked[id]||current;
 if(current<unlocked){state.rooms[id]=current+1;message=`Przywrócono opłacony poziom ${current+1}: ${BUNKER_ROOMS[id].name}.`;save();render();return;}
 const cfg=ROOM_COSTS[id]?.[current];if(!cfg)return;
 if(state.level<cfg.level){message='Rozbudowa wymaga poziomu postaci '+cfg.level+'.';render();return}
 if(state.credits<cfg.credits||state.scrap<cfg.scrap||getStock(cfg.mat)<cfg.qty){message='Brakuje materiałów na rozbudowę pomieszczenia.';render();return}
 const text=`${cfg.credits} kredytów, ${cfg.scrap} złomu, ${cfg.qty} × ${materialLabels[cfg.mat]}`;
 if(!confirm(`Rozbudować ${BUNKER_ROOMS[id].name} do poziomu ${current+1}?\nKoszt: ${text}\nNowa funkcja: ${ROOM_BONUSES[id][current]}${current===2&&id==='sanctuary'?' · Zapisywanie towarzysza w zestawach':current===2&&id==='garage'?' · Zapisywanie pojazdu w zestawach':''}`))return;
 if(state.level<cfg.level||state.credits<cfg.credits||state.scrap<cfg.scrap||getStock(cfg.mat)<cfg.qty)return;
 state.credits-=cfg.credits;state.scrap-=cfg.scrap;state.materials[cfg.mat]-=cfg.qty;state.rooms[id]=current+1;state.roomUnlocked[id]=Math.max(state.roomUnlocked[id]||1,current+1);
 message='Rozbudowano pomieszczenie: '+BUNKER_ROOMS[id].name+' · poziom '+roomLevel(id)+'.';save();render();
}
function roomDowngrade(id){
 if(!Object.prototype.hasOwnProperty.call(BUNKER_ROOMS,id))return;
 const current=roomLevel(id);
 if(current<=1)return;
 if(!confirm(`Tryb testowy: cofnąć ${BUNKER_ROOMS[id].name} do poziomu ${current-1}?\nPremia i wygląd zmienią się natychmiast. Surowce nie są zwracane.\nOpłacony poziom ${state.roomUnlocked[id]||current} pozostanie odblokowany.`))return;
 state.rooms[id]=current-1;
 message=`Tryb testowy: ${BUNKER_ROOMS[id].name} cofnięto do poziomu ${current-1}. Możesz bezpłatnie przywrócić opłacony rozwój.`;
 save();render();
}
function roomTestSet(id,level){
 if(!Object.prototype.hasOwnProperty.call(BUNKER_ROOMS,id))return;
 const target=Number(level);
 if(!Number.isInteger(target)||target<1||target>5)return;
 // Ten testowy mechanizm podnosi też trwałe odblokowanie do 5/5.
 // W V8 operacja jest wyłącznie w Laboratorium i wymaga wyraźnego potwierdzenia.
 if(!confirm(`TEST KRYJÓWKI: ustawić ${BUNKER_ROOMS[id].name} na poziom ${target}/5?\n\nTo ZMIENI ZAPIS POSTACI: aktywny poziom i jego bonusy, a także TRWALE ODBLOKUJE poziomy 1–5 tego pomieszczenia bez kosztu.\n\nPrzed testem wyeksportuj zapis JSON. Kontynuować?`))return;
 state.rooms[id]=target;
 state.roomUnlocked[id]=5;
 message=`TEST KRYJÓWKI: ${BUNKER_ROOMS[id].name} — poziom ${target}/5 (bez opłat i wymagań).`;
 save();render();
}
function roomUpgradePanel(id){
 const lvl=roomLevel(id),max=state.roomUnlocked[id]||lvl,cfg=ROOM_COSTS[id]?.[lvl],next=lvl<5?lvl+1:null;
 const alreadyOwned=next!==null&&next<=max;
 const cost=cfg?`${cfg.credits} kredytów · ${cfg.scrap} złomu · ${cfg.qty} × ${materialLabels[cfg.mat]}`:'';
 const can=alreadyOwned||(!!cfg&&state.level>=cfg.level&&state.credits>=cfg.credits&&state.scrap>=cfg.scrap&&getStock(cfg.mat)>=cfg.qty);
 const nextBonus=ROOM_BONUSES[id]?.[lvl]||'';
 return `<div class="room-upgrade-panel"><div><span class="tag">ROZWÓJ MODUŁU · ${lvl}/5</span><h3>Rozbudowa: ${BUNKER_ROOMS[id].name}</h3><p class="small muted">Aktywny bonus: <strong>${roomBonusText(id)}</strong></p>${roomPresetFeature501(id,lvl)}${next!==null?`<p class="small muted">Poziom ${next}: ${nextBonus}</p><p class="small muted">${alreadyOwned?`Etap ${next} został wcześniej opłacony — przywrócenie jest bezpłatne.`:`Wymagany poziom postaci: ${cfg.level}<br>Koszt: ${cost}`}</p>`:'<p class="good small">Pomieszczenie rozbudowane do maksimum.</p>'}</div><div class="actions ashen-room-test-actions">${next!==null?`<button class="${can?'primary':''}" data-room-upgrade="${id}" ${can?'':'disabled'}>${alreadyOwned?'Przywróć poziom '+next:state.level<cfg.level?'Od poziomu '+cfg.level:'Rozbuduj do poziomu '+next}</button>`:'<span class="tag">MAKS. POZIOM</span>'}</div></div>`;
}

const materialKeys=['scrap','tkanina','skora','tworzywo','elektronika','czesci','food','water','medical'];
const materialLabels={scrap:'Złom',tkanina:'Tkanina',skora:'Skóra',tworzywo:'Chemikalia',elektronika:'Elektronika',czesci:'Części mechaniczne',food:'Żywność',water:'Czysta woda',medical:'Zaopatrzenie medyczne'};
if(!state.materials||typeof state.materials!=='object')state.materials={};
for(const key of materialKeys.slice(1))if(!Number.isFinite(state.materials[key])||state.materials[key]<0)state.materials[key]=0;
for(const inst of state.inventory){if(typeof inst.locked!=='boolean')inst.locked=Number(inst.rarity)>=3}
convertGear185(state,true);
// Wariant B: dwa NIEZALEŻNE losowania. Rzadkość wpływa na szanse, nie narzuca dodatków.
// Stabilne identyfikatory tekstowe pozwalają dodawać modyfikatory w kolejnych wersjach.
const rangedIds=new Set(['pistol','revolver','smg','deserteagle','rifle','shotgun','crossbow','carbine','sniper','flame','rail','lmg','harpoon']);
const weaponSlot=s=>s==='hand1'||s==='hand2';
// Naturalne odmiany nazw prefiksów dla żeńskich i mnogich nazw sprzętu.
// ASHEN V69: pierwszeństwo ma rzeczownik bazowy, NIE legacy ID ani końcówka nazwy.
// Odmiana nie zależy od sufiksu, np. "Szal wędrowca" (m), "Gogle zwiadowcy" (mn).
const GRAMMAR_HEAD_FORMS=Object.freeze({
 f:['broń','strzelba','kusza','wyrzutnia','pałka','kosa','szabla','maczeta','rura','kurtka','kamizelka','koszulka','czapka','maska','kominiarka','bransoleta','bandana','igła','kula','rękawica','latarka','gwoździarka','płyta','skóra'],
 p:['spodnie','buty','trzewiki','dżinsy','trampki','rękawice','rękawiczki','karwasze','gogle','okulary','części','oko'],
 m:['pistolet','rewolwer','samopał','karabin','karabinek','nóż','tasak','kastet','toporek','kukri','młot','łom','topór','miotacz','shuriken','łuk','hełm','kaptur','pancerz','płaszcz','kombinezon','kevlar','egzoszkielet','t-shirt','podkoszulek','kompas','moduł','celownik','wzmacniacz','naszyjnik','szal','komin']
});
const GRAMMAR_HEAD_INDEX=(()=>{
 const index=new Map();
 for(const [form,words] of Object.entries(GRAMMAR_HEAD_FORMS))for(const word of words)index.set(word,form);
 return index;
})();
function grammaticalForm(d){
 if(!d)return 'm';
 const words=String(d.name||'').trim().toLocaleLowerCase('pl-PL').replace(/[^\p{L}\p{N}-]+/gu,' ').split(/\s+/).filter(Boolean);
 // Pierwszy rozpoznany rzeczownik ma pierwszeństwo, przed jego określeniami i dopełniaczem.
 for(const word of words){const form=GRAMMAR_HEAD_INDEX.get(word);if(form)return form;}
 // Starsze przedmioty spoza katalogu 100: bez błędnych wyjątków "scarf", "hatchet" itd.
 const legacyF=new Set(['jacket','vest','bracelet','cap','bandana','mask','saber','machete','pipe','shotgun','crossbow']);
 const legacyP=new Set(['jeans','cargo','scoutpants','kevlarpants','radiopants','sneakers','workboots','combatboots','silentboots','hazboots','goggles','gloves','dustglasses','nightgoggles','fingerless','workgloves','tacticalgloves','leathergloves','steelbracers','scoutbracers','kevlarbracers','zerobracers']);
 if(legacyP.has(d.id))return 'p';
 if(legacyF.has(d.id))return 'f';
 return 'm';
}
// V76: bezpieczna kontrola powtórzeń w komponowanej nazwie (tylko tekst; premie pozostają bez zmian).
// Spójne reguły dla listy ekwipunku, raportów i szczegółowego opisu.
function ashenV76JoinedNamePieces(baseText,suffixText){
 const base=String(baseText||'').trim(),suffix=String(suffixText||'').trim();
 if(!suffix)return {base,suffix:''};
 const words=base.split(/\s+/),last=words.at(-1)?.toLocaleLowerCase('pl-PL')||'';
 if(last===suffix.toLocaleLowerCase('pl-PL')){
  // Sufiks pozostaje widoczny, usuwamy wyłącznie powtórzone słowo z bazy.
  const trimmed=words.slice(0,-1).join(' ').trim();
  if(trimmed)return {base:trimmed,suffix};
 }
 return {base,suffix};
}
function ashenV69LowerFirst(text){const v=String(text||'');return v?v[0].toLocaleLowerCase('pl-PL')+v.slice(1):v;}
const femininePrefix={precise:'Precyzyjna',brutal:'Brutalna',agile:'Zwinna',reinforced:'Wzmocniona',technical:'Techniczna',light:'Lekka',armored:'Pancerna',destructive:'Niszczycielska',lethal:'Zabójcza',scrap:'Złomowa'};
const pluralPrefix={precise:'Precyzyjne',brutal:'Brutalne',agile:'Zwinne',reinforced:'Wzmocnione',technical:'Techniczne',light:'Lekkie',armored:'Pancerne',destructive:'Niszczycielskie',lethal:'Zabójcze',scrap:'Złomowe'};
function prefixLabel(mod,base){
 if(!mod)return null;
 const form=grammaticalForm(base);
 // Dawne akcesoria 'Zwinne' pozostają sprawne, ale wyświetlamy osobną nazwę.
 if(base.slot==='extra'&&mod.id==='agile')return {m:'Refleksyjny',f:'Refleksyjna',p:'Refleksyjne'}[form];
 if(mod.forms)return mod.forms[form]||mod.name;
 return form==='p'?pluralPrefix[mod.id]||mod.name:form==='f'?femininePrefix[mod.id]||mod.name:mod.name;
}
// Rzadkość jest częścią pełnej nazwy. Zwykły pozostaje bez dodatkowego przymiotnika.
function rarityPrefix(inst,d){const form=grammaticalForm(d);return window.Ashen060QualityBridge.prefix(inst,form,window.Ashen060Quality);}


// Prefiksy ze starych zapisów pozostają czytelne i nie zmieniają swojego ID,
// ale nigdy nie są losowane po aktualizacji. Nowe modyfikatory mają osobne
// przestrzenie identyfikatorów dla broni, ubioru i akcesoriów.
const newPrefixDefs=[
 // ASHEN 0.4.7.0: nowe bronie losuja strategiczne, porownywalne warianty.
 // Prefiks okresla sposob wykonania ataku; bonusy nie rosna wraz z liczba ciosow.
 {id:'weapon_precise',name:'Precyzyjny',forms:{m:'Precyzyjny',f:'Precyzyjna',p:'Precyzyjne'},bonus:{per:2},accuracy:3,on:'weapon'},
 {id:'weapon_brutal',name:'Szturmowy',forms:{m:'Szturmowy',f:'Szturmowa',p:'Szturmowe'},bonus:{str:2},damagePct:4,on:'meleeWeapon'},
 {id:'weapon_destructive',name:'Rozrywający',forms:{m:'Rozrywający',f:'Rozrywająca',p:'Rozrywające'},damagePct:8,on:'weapon'},
 {id:'weapon_lethal',name:'Egzekucyjny',forms:{m:'Egzekucyjny',f:'Egzekucyjna',p:'Egzekucyjne'},critPp:4,on:'weapon'},
 // Bonusowy cios jest ograniczony do 12% sily sekwencji (por. heroAttacks).
 {id:'weapon_quick',name:'Błyskawiczny',forms:{m:'Błyskawiczny',f:'Błyskawiczna',p:'Błyskawiczne'},extraAttacks:1,on:'lightWeapon'},
 {id:'weapon_stable',name:'Stabilny',forms:{m:'Stabilny',f:'Stabilna',p:'Stabilne'},accuracy:5,critPp:2,on:'weapon'},
 {id:'weapon_piercing',name:'Przeciwpancerny',forms:{m:'Przeciwpancerny',f:'Przeciwpancerna',p:'Przeciwpancerne'},armorPen:4,on:'weapon'},
 // UBIÓR — ich własna pula pozostaje niezależna od broni.
 {id:'armor_reinforced',name:'Wzmocniony',forms:{m:'Wzmocniony',f:'Wzmocniona',p:'Wzmocnione'},bonus:{end:2},on:'clothing',setId:'armor_reinforced'},
 {id:'armor_plated',name:'Pancerny',forms:{m:'Pancerny',f:'Pancerna',p:'Pancerne'},armorPct:15,on:'clothingArmor',setId:'armor_plated'},
 {id:'armor_agile',name:'Zwinny',forms:{m:'Zwinny',f:'Zwinna',p:'Zwinne'},bonus:{dex:2},on:'clothing',setId:'armor_agile'},
 {id:'armor_flexible',name:'Elastyczny',forms:{m:'Elastyczny',f:'Elastyczna',p:'Elastyczne'},bonus:{dex:2},on:'clothing',setId:'armor_flexible'},
 {id:'armor_light',name:'Lekki',forms:{m:'Lekki',f:'Lekka',p:'Lekkie'},bonus:{dex:1,per:1},on:'clothing',setId:'armor_light'},
 {id:'armor_resistant',name:'Odporny',forms:{m:'Odporny',f:'Odporna',p:'Odporne'},armorPct:8,bonus:{end:1},on:'clothingArmor',setId:'armor_resistant'},
 {id:'armor_tracker',name:'Tropicielski',forms:{m:'Tropicielski',f:'Tropicielska',p:'Tropicielskie'},bonus:{per:2},on:'clothing',setId:'armor_tracker'},
 {id:'armor_iron',name:'Żelazny',forms:{m:'Żelazny',f:'Żelazna',p:'Żelazne'},bonus:{str:3},on:'clothing',setId:'armor_iron'},
 {id:'armor_warden',name:'Wartowniczy',forms:{m:'Wartowniczy',f:'Wartownicza',p:'Wartownicze'},bonus:{end:2},on:'clothing',setId:'armor_warden'},
 {id:'armor_nomad',name:'Nomadyczny',forms:{m:'Nomadyczny',f:'Nomadyczna',p:'Nomadyczne'},bonus:{dex:2},on:'clothing',setId:'armor_nomad'},
 // V72: rodzina poszukiwawcza odzieży, premia Szczęścia po 3–6 elementach.
 {id:'armor_discovery',name:'Odkrywczy',forms:{m:'Odkrywczy',f:'Odkrywcza',p:'Odkrywcze'},on:'clothing',setId:'armor_discovery'},
 // AKCESORIA: bez zmian na tym etapie przebudowy.
 {id:'accessory_technical',name:'Techniczny',forms:{m:'Techniczny',f:'Techniczna',p:'Techniczne'},bonus:{int:2},on:'accessory',setId:'accessory_technical'},
 {id:'accessory_observant',name:'Spostrzegawczy',forms:{m:'Spostrzegawczy',f:'Spostrzegawcza',p:'Spostrzegawcze'},bonus:{per:2},on:'accessory',setId:'accessory_observant'},
 {id:'accessory_persuasive',name:'Przekonujący',forms:{m:'Przekonujący',f:'Przekonująca',p:'Przekonujące'},bonus:{cha:2},on:'accessory',setId:'accessory_persuasive'},
 {id:'accessory_reflexive',name:'Refleksyjny',forms:{m:'Refleksyjny',f:'Refleksyjna',p:'Refleksyjne'},bonus:{dex:2},on:'accessory',setId:'accessory_reflexive'},
 {id:'accessory_versatile',name:'Wszechstronny',forms:{m:'Wszechstronny',f:'Wszechstronna',p:'Wszechstronne'},bonus:{per:1,int:1},on:'accessory',setId:'accessory_versatile'},
 // V72: rodzina poszukiwawcza akcesoriów, premia dopiero po 3/3.
 {id:'accessory_conquest',name:'Zdobywczy',forms:{m:'Zdobywczy',f:'Zdobywcza',p:'Zdobywcze'},on:'accessory',setId:'accessory_conquest'}
];
const prefixDefs=newPrefixDefs;
const newSuffixDefs=[
 // Sufiks okresla specjalizacje w walce — oddzielny wybor od prefiksu.
 {id:'weapon_hunter',name:'Szperacza',bonus:{per:2},accuracy:2,on:'weapon'},
 {id:'weapon_sniper',name:'Snajpera',bonus:{per:2},critPp:2,on:'ranged'},
 {id:'weapon_berserker',name:'Berserkera',damagePct:8,accuracy:-4,on:'weapon'},
 {id:'weapon_executioner',name:'Egzekutora',critPp:4,on:'weapon'},
 {id:'weapon_warrior',name:'Wojownika',bonus:{str:2},damagePct:3,on:'meleeWeapon'},
 {id:'weapon_destroyer',name:'Pogromcy',damagePct:5,armorPen:1,on:'weapon'},
 {id:'weapon_piercer',name:'Przełamywacza',armorPen:5,on:'weapon'},
 {id:'weapon_duelist',name:'Fechmistrza',critPp:3,accuracy:3,on:'oneHandWeapon'},
 {id:'armor_survivor',name:'Ocalonego',bonus:{end:3},on:'clothing'},
 {id:'armor_guard',name:'Strażnika',armorPct:10,on:'clothingArmor'},
 {id:'armor_wanderer',name:'Wędrowca',bonus:{end:1,per:1},on:'clothing'},
 {id:'armor_scout',name:'Zwiadowcy',bonus:{dex:2},on:'clothing'},
 {id:'armor_tough',name:'Twardziela',bonus:{str:2},on:'clothing'},
 {id:'armor_ironwill',name:'Niezłomnego',bonus:{end:1,int:1},on:'clothing'},
 {id:'accessory_technician',name:'Technika',bonus:{int:3},on:'accessory'},
 {id:'accessory_negotiator',name:'Negocjatora',bonus:{cha:3},on:'accessory'},
 {id:'accessory_tracker',name:'Tropiciela',bonus:{per:3},on:'accessory'},
 {id:'accessory_leader',name:'Przywódcy',bonus:{cha:2,end:1},on:'accessory'},
 {id:'accessory_explorer',name:'Odkrywcy',bonus:{int:1,per:1},on:'accessory'},
 {id:'accessory_survivor',name:'Surwiwalisty',bonus:{end:2},on:'accessory'},
 // V71: trzy nowe sufiksy poszukiwawcze; premia zależna od JAKOŚCI egzemplarza.
 {id:'weapon_seeker',name:'Poszukiwacza',luckByQuality:[1,3,5,8,12],on:'weapon'},
 {id:'armor_gatherer',name:'Zbieracza',luckByQuality:[1,3,5,8,12],on:'clothing'},
 {id:'accessory_lucky',name:'Szczęściarza',luckByQuality:[1,3,5,8,12],on:'accessory'}
];
const suffixDefs=newSuffixDefs;
// V71: po JEDNYM rodzaju ze wszystkich 12 kategorii bazowych 0.6.
// Uwaga: te ID są już obecne w zatwierdzonym katalogu 100 — nie tworzymy nowych przedmiotów.
const ASHEN_V71_LUCK_BASES=Object.freeze({
 revolver:'palna_1h',rifle:'palna_2h',machete:'biala_1h',crowbar:'biala_2h',
 crossbow:'dystansowa',hood:'glowa',coat:'pancerz',scoutshirt:'koszulka',
 cargo:'spodnie',hazboots:'buty',scoutbracers:'rekawice',scarf:'akcesorium'
});
const ASHEN_V71_BASE_LUCK=Object.freeze([1,2,4,7,10]);
const ASHEN_V71_SUFFIX_LUCK=Object.freeze([1,3,5,8,12]);
function ashenV71QualityIndex(inst){
 const q=rarity(inst);
 // Stary zapis jakości 0.5 ma 'Ulepszony' między zwykłym a rzadkim.
 return q.schema==='ashen-v06'?q.index:window.Ashen060Quality.legacyIndex06[q.index];
}
function ashenV71BaseLuck(inst){
 return inst&&Object.hasOwn(ASHEN_V71_LUCK_BASES,inst.id)?ASHEN_V71_BASE_LUCK[ashenV71QualityIndex(inst)]:0;
}
function ashenV71SuffixLuck(inst,mod){
 return inst&&mod?.luckByQuality?mod.luckByQuality[ashenV71QualityIndex(inst)]||0:0;
}

// ASHEN 0.4.8.2: jednorazowe czyszczenie starych modyfikatorów.
// Zostawiamy identyfikatory i jakość bazowych przedmiotów, bez nieaktualnych bonusów.
const CURRENT_EQUIPMENT_SCHEMA=481;
let equipmentCleaned=false;
if((Number(state.equipmentSchema)||0)<CURRENT_EQUIPMENT_SCHEMA){
 const allowedPrefixes=new Set(prefixDefs.map(x=>x.id));
 const allowedSuffixes=new Set(suffixDefs.map(x=>x.id));
 for(const inst of state.inventory){
  if(!inst||typeof inst!=='object')continue;
  if(inst.affix!==undefined){delete inst.affix;equipmentCleaned=true;}
  if(inst.prefix&&!allowedPrefixes.has(inst.prefix)){delete inst.prefix;equipmentCleaned=true;}
  if(inst.suffix&&!allowedSuffixes.has(inst.suffix)){delete inst.suffix;equipmentCleaned=true;}
 }
 state.equipmentSchema=CURRENT_EQUIPMENT_SCHEMA;
 equipmentCleaned=true;
}
const clothingSlots=new Set(['head','shirt','outer','hands','pants','boots']);
const meleeWeaponIds=new Set(['knife','pipe','machete','cleaver','hatchet','saber','hammer','crowbar','sledge']);
const lightWeaponIds=new Set(['knife','pipe','machete','hatchet','cleaver','saber','pistol','revolver','smg']);
function categoryOf(d){return weaponSlot(d.slot)?'weapon':clothingSlots.has(d.slot)?'clothing':d.slot==='extra'?'accessory':'other'}
const prefixChance=[.18,.32,.50,.70,.85],suffixChance=[.06,.15,.29,.55,.78];
function suitable(mod,d,rar){
 if(!mod||!d||d.slot==='material'||mod.legacyOnly||(mod.maxRarity!==undefined&&rar>mod.maxRarity))return false;
 const cat=categoryOf(d);
 if(mod.on==='weapon'&&cat!=='weapon')return false;
 if(mod.on==='ranged'&&(cat!=='weapon'||!rangedIds.has(d.id)))return false;
 if(mod.on==='meleeWeapon'&&(cat!=='weapon'||!meleeWeaponIds.has(d.id)))return false;
 if(mod.on==='oneHandWeapon'&&d.slot!=='hand1')return false;
 if(mod.on==='lightWeapon'&&(cat!=='weapon'||!lightWeaponIds.has(d.id)))return false;
 if(mod.on==='clothing'&&cat!=='clothing')return false;
 if(mod.on==='clothingArmor'&&(cat!=='clothing'||!(d.armor>0)))return false;
 if(mod.on==='accessory'&&cat!=='accessory')return false;
 if(mod.armorPct&&!(d.armor>0))return false;
 return true;
}
function findModifier(collection,id){return collection.find(x=>x.id===id)}
function pickModifier(collection,d,r){const available=collection.filter(x=>suitable(x,d,r));return available.length?available[rand(0,available.length-1)].id:null}
function modifiersOf(inst){
 const mods=[];
 if(inst?.prefix) {const p=findModifier(prefixDefs,inst.prefix);if(p)mods.push(p)}
 if(inst?.suffix) {const p=findModifier(suffixDefs,inst.suffix);if(p)mods.push(p)}

 return mods;
}
// Jedno źródło bonusów: atrybuty bazowego modelu + wylosowany prefiks + sufiks.
// Każdy bonus jest dodawany raz; identyczny wynik zasila opisy, Postać i migawkę online.
function rolledBonus(inst){
 const b={};
 const add=source=>{for(const [k,v] of Object.entries(source||{})){
  const amount=Number(v);if(Number.isFinite(amount))b[k]=(b[k]||0)+amount;
 }};
 add(def(inst)?.bonus);
 if(ashenV71BaseLuck(inst))add({luck:ashenV71BaseLuck(inst)});
 for(const mod of modifiersOf(inst)){add(mod.bonus);if(ashenV71SuffixLuck(inst,mod))add({luck:ashenV71SuffixLuck(inst,mod)});}
 return b;
}
// ASHEN v0.4.6.9 — rzeczywisty silnik Starć: katalog 24 broni z potwierdzonej kalibracji.
// Eksperymentalne współczynniki klas pochodzą z Laboratorium 0.4.6.7–0.4.6.8.
// Nie zmieniamy SQL serwerowych Ekspedycji w tej wersji.
const COMBAT_V2_WEAPONS={"pipe":{"min":6,"max":10,"attacks":1,"accuracy":-2,"crit":0,"pen":1,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"knife":{"min":6,"max":10,"attacks":2,"accuracy":4,"crit":3,"pen":0,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"cleaver":{"min":10,"max":16,"attacks":1,"accuracy":-3,"crit":5,"pen":0,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"hatchet":{"min":12,"max":18,"attacks":1,"accuracy":-2,"crit":2,"pen":2,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"saber":{"min":10,"max":15,"attacks":2,"accuracy":1,"crit":2,"pen":0,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"machete":{"min":12,"max":18,"attacks":2,"accuracy":-1,"crit":1,"pen":0,"category":"Biała 1R","scale":0.72,"critMultiplier":2},"pistol":{"min":12,"max":18,"attacks":1,"accuracy":5,"crit":0,"pen":0,"category":"Palna 1R","scale":1.12,"critMultiplier":1.6},"deserteagle":{"min":18,"max":27,"attacks":1,"accuracy":-3,"crit":2,"pen":1,"category":"Palna 1R","scale":1.12,"critMultiplier":1.6},"revolver":{"min":19,"max":28,"attacks":1,"accuracy":0,"crit":5,"pen":1,"category":"Palna 1R","scale":1.12,"critMultiplier":1.6},"smg":{"min":8,"max":13,"attacks":3,"accuracy":-7,"crit":-2,"pen":0,"category":"Palna 1R","scale":1.12,"critMultiplier":1.6},"rifle":{"min":18,"max":27,"attacks":1,"accuracy":2,"crit":0,"pen":1,"category":"Palna 2R","scale":0.93,"critMultiplier":1.8},"carbine":{"min":13,"max":20,"attacks":2,"accuracy":2,"crit":0,"pen":1,"category":"Palna 2R","scale":0.93,"critMultiplier":1.8},"shotgun":{"min":28,"max":42,"attacks":1,"accuracy":-7,"crit":1,"pen":1,"category":"Palna 2R","scale":0.93,"critMultiplier":1.8},"sniper":{"min":36,"max":54,"attacks":1,"accuracy":5,"crit":5,"pen":4,"category":"Palna 2R","scale":0.93,"critMultiplier":1.8},"lmg":{"min":13,"max":20,"attacks":3,"accuracy":-10,"crit":-2,"pen":1,"category":"Palna 2R","scale":0.93,"critMultiplier":1.8},"crossbow":{"min":18,"max":28,"attacks":1,"accuracy":1,"crit":4,"pen":3,"category":"Dystansowa 2R","scale":1.42,"critMultiplier":2.3},"harpoon":{"min":23,"max":36,"attacks":1,"accuracy":-3,"crit":3,"pen":4,"category":"Dystansowa 2R","scale":1.42,"critMultiplier":2.3},"flame":{"min":12,"max":19,"attacks":3,"accuracy":-6,"crit":-3,"pen":2,"category":"Technologiczna 2R","scale":1.22,"critMultiplier":1.8},"crowbar":{"min":15,"max":23,"attacks":1,"accuracy":-2,"crit":0,"pen":3,"category":"Biała 2R","scale":0.91,"critMultiplier":2.8},"hammer":{"min":21,"max":33,"attacks":1,"accuracy":-4,"crit":2,"pen":2,"category":"Biała 2R","scale":0.91,"critMultiplier":2.8},"rail":{"min":31,"max":47,"attacks":1,"accuracy":3,"crit":3,"pen":6,"category":"Technologiczna 2R","scale":1.22,"critMultiplier":1.8},"sledge":{"min":32,"max":50,"attacks":1,"accuracy":-6,"crit":4,"pen":3,"category":"Biała 2R","scale":0.91,"critMultiplier":2.8}};
const COMBAT_V2_WORKSHOP=[0,.028,.056,.084,.112,.14];
function combatV2WeaponConfig(id){return COMBAT_V2_WEAPONS[id]||null;}
const UPGRADE_POWER=[0,1,3,5,10,20];
// ASHEN 227: autoryzowany katalog 100 baz jest zrodlem liczby atakow w SOLO PvE.
// Pozostale kontrakty (w tym online PvP) zachowuja stare liczenie do czasu migracji serwera.
const ASHEN227_APPROVED_ATTACKS=(()=>{
 const catalog=window.Ashen060BaseCatalog;
 if(!catalog||typeof catalog.entries!=='function')throw Error('ASHEN 227: brak katalogu atakow.');
 const entries=catalog.entries();
 if(entries.length!==100)throw Error('ASHEN 227: katalog przedmiotow niekompletny.');
 const result=new Map();
 for(const row of entries){
  const id=row.matchStatus==='missing'?row.modernId:row.legacyId;
  if(!id||result.has(id))throw Error('ASHEN 227: powielone ID katalogu.');
  if(row.baseAttacks!=null){
   const n=Number(row.baseAttacks);
   if(!Number.isInteger(n)||n<1||n>8)throw Error('ASHEN 227: nieprawidlowa liczba atakow '+id);
   result.set(id,n);
  }
 }
 return result;
})();
// V74 — jednolite kolorowanie członów nazwy, bez modyfikowania zapisanych ID.
function ashenV74RichItemName(inst){
 const d=def(inst),o=d?statsOf(inst):null;
 if(!d||!o)return '';
 const prefix=findModifier(prefixDefs,inst.prefix),suffix=findModifier(suffixDefs,inst.suffix);
 const prefText=prefixLabel(prefix,d),nameParts=ashenV76JoinedNamePieces(d.name,suffix?.name),suffixText=nameParts.suffix;
 const quality=rarityPrefix(inst,d),up=Math.min(5,Math.max(0,Number(inst.upgrade)||0));
 return `<span class="ashen-v74-name" aria-label="${escape(o.name)}" style="--ashen-v74-quality:${rarity(inst).color}">${quality?`<span class="ashen-v74-quality">${escape(quality)}</span> `:''}${prefText?`<span class="ashen-v74-prefix">${escape(quality?ashenV69LowerFirst(prefText):prefText)}</span> `:''}<span class="ashen-v74-base">${escape(quality||prefText?ashenV69LowerFirst(nameParts.base):nameParts.base)}</span>${suffixText?` <span class="ashen-v74-suffix">${escape(suffixText)}</span>`:''}${up?` <span class="ashen-v74-upgrade">(+${up})</span>`:''}</span>`;
}
// Bonus samego przedmiotu (bez premii za komplet, liczonej osobno w statystyce postaci).
function ashenV74ItemLuck(inst){
 const d=def(inst);if(!d)return 0;
 let n=Number(d.bonus?.luck||0)+ashenV71BaseLuck(inst);
 if(d.slot==='extra')n+=Number(LUCK_ITEMS[inst.id]||0);
 for(const mod of modifiersOf(inst))n+=Number(mod.luck||0)+Number(mod.bonus?.luck||0)+ashenV71SuffixLuck(inst,mod);
 return Math.max(0,Math.floor(n));
}
function ashenV74LuckTag(inst){const n=ashenV74ItemLuck(inst);return n?`<span class="ashen-v74-luck-tag" title="Szczęście tego przedmiotu, bez premii za komplet">✧ Szczęście +${n}</span>`:'';}
function statsOf(inst){
 const d=def(inst);if(!d)return null;
 const m=rarity(inst).mult,mods=modifiersOf(inst);
 const pct=(key)=>mods.reduce((sum,x)=>sum+(x[key]||0),0);
 const dmgPct=pct('damagePct'),armorPct=pct('armorPct'),critPp=pct('critPp'),accuracy=pct('accuracy'),extraAttacks=pct('extraAttacks'),armorPen=pct('armorPen');
 const pref=findModifier(prefixDefs,inst?.prefix),suf=findModifier(suffixDefs,inst?.suffix);
 const rarityName=rarityPrefix(inst,d), affixName=prefixLabel(pref,d),nameParts=ashenV76JoinedNamePieces(d.name,suf?.name);
 const name=[rarityName,affixName&&(rarityName?ashenV69LowerFirst(affixName):affixName),
  (rarityName||affixName)?ashenV69LowerFirst(nameParts.base):nameParts.base,nameParts.suffix].filter(Boolean).join(' ');
 const weapon=weaponSlot(d.slot),upgrade=Math.min(5,Math.max(0,Number(inst?.upgrade)||0));
 const combatModel=weapon?combatV2WeaponConfig(d.id):null;
 const upgradedName=upgrade?name+' (+'+upgrade+')':name;
 const armorUp=UPGRADE_POWER[upgrade];
 return {...d,name:upgradedName,upgrade,rarity:rarity(inst).name,
  min:weapon?Math.max(1,combatModel?Math.round(combatModel.min*combatModel.scale*m*(1+dmgPct/100)*(1+COMBAT_V2_WORKSHOP[upgrade])):Math.round(d.min*m*(1+dmgPct/100))+UPGRADE_POWER[upgrade]):undefined,
  max:weapon?Math.max(1,combatModel?Math.round(combatModel.max*combatModel.scale*m*(1+dmgPct/100)*(1+COMBAT_V2_WORKSHOP[upgrade])):Math.round(d.max*m*(1+dmgPct/100))+UPGRADE_POWER[upgrade]):undefined,
  armor:!weapon&&d.slot!=='material'?Math.max(0,Math.round((d.armor||0)*m*(1+armorPct/100))+((d.armor||0)===0 ? window.Ashen060QualityBridge.qualityArmorFloor(inst,window.Ashen060Quality) : 0)+armorUp):undefined,
  bonus:rolledBonus(inst),critPp:critPp+(combatModel?.crit||0),accuracy:accuracy+(combatModel?.accuracy||0),extraAttacks,damagePct:dmgPct,armorPct,
  combatV2:!!combatModel,baseAttacks:combatModel?.attacks||1,approvedPvEAttacks:weapon?(ASHEN227_APPROVED_ATTACKS.get(d.id)||null):null,labPen:(combatModel?.pen||0)+armorPen,labCritMultiplier:combatModel?.critMultiplier||1.6,
  prefixName:prefixLabel(pref,d)||null,suffixName:suf?.name||null,
  effects:mods.map(x=>({name:x===pref?prefixLabel(x,d):x.name,description:modifierText(x,inst)}))};
}
// ASHEN v0.1.43 — bazowe pule jakości łupów z wypraw; brak wpływu szczęścia (kolejny etap).
// Łączna suma wag w każdej lokalizacji wynosi dokładnie 100.
const EXPEDITION_RARITY_WEIGHTS=Object.freeze({
 ruins:Object.freeze([78,22,0,0,0]),
 hospital:Object.freeze([55,30,13,2,0]),
 outpost:Object.freeze([37,29,23,9,2])
});
// ASHEN v0.1.45 — Eksploracja i szczęście: jeden model dla podglądu, losowania i raportu.
// Szczęście pochodzi na razie z wyposażonych akcesoriów; przyszłe artefakty będą mogły je zwiększać.
const LUCK_ITEMS=Object.freeze({compass:1,goggles:1,nightgoggles:2,badge:1,radio:1});
// V70: jedno centralne źródło premii Szczęścia. Nie aktywujemy szkicowych bonusów katalogu 100 baz.
// Statystyka surowa nie ma limitu; obecny silnik jakości V67 używa maksymalnie +15 do czasu kalibracji.
function luckBreakdown(){
 const sources=[];const seen=new Set();
 const add=(name,value,slot,kind)=>{const n=Number(value)||0;if(!Number.isFinite(n)||n<=0)return;
  sources.push({name,value:n,slot,kind});};
 for(const [slot,uid] of Object.entries(state.equip||{})){
  if(!uid||seen.has(uid))continue;seen.add(uid);
  const inst=instance(uid);if(!inst)continue;
  const d=def(inst),name=statsOf(inst)?.name||d?.name||inst.id;
  if(['extra','extra2','extra3'].includes(slot))add(name+' · premia bazowa',LUCK_ITEMS[inst.id],slot,'legacy');
  // Bonusy aktywnych definicji (nie szkicowe pola katalogu 100 baz 0.6).
  add(name+' · wyposażenie',Number(d?.bonus?.luck),slot,'item');
  add(name+' · premia bazy V71',ashenV71BaseLuck(inst),slot,'base');
  for(const mod of modifiersOf(inst))add(name+' · '+mod.name,(Number(mod.luck)||0)+(Number(mod.bonus?.luck)||0)+ashenV71SuffixLuck(inst,mod),slot,'affix');
 }
 add('Zestawy wyposażenia',setEngineEffects()?.effects?.luck,'set','set');
 // Lis daje rzeczywiste Szczęście przed migawką wyprawy; źródło widoczne w rozbiciu statystyki.
 if(companionId()==='fox'&&companionStage('fox')>=0)add('Lis pustkowi · tropienie jakości',Math.floor(petPower('fox')),'companion','pet');
 add('Osadzone artefakty 0.6',artifactSocketPassives()?.totals?.luck,'artifact','socket');
 // V77: oddzielna premia poszukiwawcza nowych artefaktów Nomadycznych.
 // Liczymy wyłącznie rozpoznane artefakty osadzone w faktycznie założonym wyposażeniu.
 const artifactLuckV77=window.Ashen281ArtifactLuck?.compute(equippedArtifactSources());
 for(const row of artifactLuckV77?.parts||[])add(row.name,row.value,'artifact',row.kind);
 const total=sources.reduce((sum,r)=>sum+r.value,0);
 return {total,sources,used:Math.max(0,Math.floor(total))};
}
// V80: Szczęście jest premią wyprawową, a nie atrybutem rozwijanym punktami.
// Jego jedyne dodatkowe oznaczenie w Postaci jest zwięzłym tekstem pod atrybutami.
function ashenV80CharacterLuck(){
 const luck=luckBreakdown().used;
 return `<p class="ashen-v80-luck-line">✧ Szczęście z wyposażenia: <strong>+${luck}</strong> <span>· premia jakości znalezisk · szczegóły w Wyprawach</span></p>`;
}
// V81: niezalezna statystyka wyprawowa, bez punktow atrybutow i bez osobnej ramki pod mapa.
function ashenV81LuckCard(){
 const value=luckBreakdown().used;
 return `<div class="ashen-v81-luck-card" aria-label="Szczęście: ${value}"><span class="ashen-v81-luck-icon" aria-hidden="true"><img src="./assets/ui-281/icons/luck.webp" alt="" decoding="async"></span><span class="ashen-v81-luck-label">SZCZĘŚCIE</span><strong class="ashen-v81-luck-value">${value}</strong><button type="button" class="ashen-281-help-trigger ashen-v81-luck-help" data-attr-help="luck" aria-label="Opis Szczęścia" aria-expanded="false">i</button></div>`;
}
// V83: podczas trwającej wyprawy widok pokazuje stan zapisany w chwili wyruszenia.
// Odświeżanie zakładki nie może sugerować, że późniejsze bonusy zmienią trwające losowanie.
function expeditionDisplayStats(){
 const stored=state.mission?.exploration;
 return stored&&Number.isFinite(Number(stored.luck))?stored:explorationStats(true);
}
function explorationStats(includeTransport=false){
 const a=attrs(),calc=luckBreakdown(),spec=includeTransport?vehicleSpecialization51():null,bonusLuck=vehicleEffect51(spec,'luck');
 const base=clamp(Math.round(28+(a.per-5)*1.05+(a.int-5)*1.05+(a.dex-5)*0.45),15,80),chance=Math.min(90,base+vehicleEffect51(spec,'explore'));
 const rawLuck=calc.total+bonusLuck,sources=bonusLuck?[...calc.sources,{name:vehicleDef().name+' · '+spec.name,value:bonusLuck,slot:'vehicle',kind:'vehicle'}]:calc.sources;
 return {chance,luck:Math.max(0,Math.floor(rawLuck)),rawLuck,sources,
  per:a.per,int:a.int,dex:a.dex,
  auditLuck:rawLuck,auditSources:sources,preCapLuck:rawLuck,...(includeTransport?{vehicle51:spec?.scope==='Wyprawy'?vehicleDef().id:null,...(spec?.scope==='Wyprawy'?{vehicleStage511:spec.stage}:{})}: {})};

}
function explorationRarityWeights(loc,luck=0){
 const base=rarityWeightsForExpedition(loc);
 if(!base)return rarities.map(q=>q.weight);
 const weights=[...base];
 const maximum=weights.reduce((last,w,i)=>w>0?i:last,0);
 if(maximum<1||luck<=0)return weights;
 // Każdy punkt szczęścia przesuwa 1 p.p. z jakości zwykłej na wyższą.
 // W obrębie dostępnych jakości w pierwszej kolejności premiowane są rzadsze znaleziska.
 let shift=Math.min(Math.floor(luck),weights[0],12);
 weights[0]-=shift;
 if(maximum===1){weights[1]+=shift;return weights;}
 const rareShare=Math.ceil(shift*.65);
 weights[maximum]+=rareShare;
 weights[Math.max(1,maximum-1)]+=shift-rareShare;
 return weights;
}
// v0.1.47: autorskie anomalie Rezonansu Pustkowi. Wydarzenia są losowane
// wyłącznie na zakończenie wyprawy i odnotowywane w raporcie.
const ANOMALY_FREQUENCY=Object.freeze({ruins:18,hospital:32,outpost:50});
const ANOMALY_EVENTS=Object.freeze([
 {id:'echo',name:'Echo nieobecnych',icon:'◉',kind:'boon',weight:22,description:'W opuszczonym pomieszczeniu powraca głos, który wskazuje nietkniętą skrytkę. Ślady prowadzą do dodatkowego znaleziska.',bonusLoot:1},
 {id:'glimmer',name:'Błysk drugiej szansy',icon:'✧',kind:'boon',weight:20,description:'Na moment przedmioty świecą obcym blaskiem. Podczas tej wyprawy łatwiej odnaleźć lepszą jakość wyposażenia.',luck:3},
 {id:'whisper',name:'Szept w przewodach',icon:'⌁',kind:'boon',weight:18,description:'Niezrozumiały sygnał ujawnia ukryte przejście. Poszukiwania stają się skuteczniejsze.',explore:15},
 {id:'cache',name:'Martwy depozyt',icon:'▣',kind:'boon',weight:14,description:'Za fałszywą ścianą znajduje się zapomniany magazyn odzyskiwalnych części.',scrap:25},
 {id:'static',name:'Strefa ciszy',icon:'◌',kind:'hazard',weight:16,description:'Wszystkie przyrządy milkną, a teren staje się nieczytelny. Poszukiwania są utrudnione.',explore:-14},
 {id:'surge',name:'Puls Pustkowi',icon:'⚡',kind:'hazard',weight:10,description:'Nagły impuls Rezonansu wywołuje dezorientację i powoduje utratę części złomu.',scrap:-18}
]);
function rollAnomaly(loc,snapshot){
 const location=typeof loc==='string'?loc:loc?.id;
 const frequency=ANOMALY_FREQUENCY[location]||0;
 if(Math.random()*100>=frequency)return null;
 const total=ANOMALY_EVENTS.reduce((sum,x)=>sum+x.weight,0);
 let roll=Math.random()*total;let pick=ANOMALY_EVENTS[0];
 for(const event of ANOMALY_EVENTS){roll-=event.weight;if(roll<0){pick=event;break}}
 return {id:pick.id,name:pick.name,icon:pick.icon,kind:pick.kind,
  description:pick.description,luck:pick.luck||0,explore:pick.explore||0,scrap:pick.scrap||0,bonusLoot:pick.bonusLoot||0};
}
function anomalyReportPanel(r){
 const e=r?.anomaly;if(!e)return '';
 const mods=[e.luck?`Szczęście ${e.luck>0?'+':''}${e.luck}`:'',e.explore?`Eksploracja ${e.explore>0?'+':''}${e.explore} pp.`:'',e.bonusLoot?`Dodatkowe znalezisko +${e.bonusLoot}`:'',e.scrap?`Złom ${e.scrap>0?'+':''}${e.scrap}`:''].filter(Boolean);
 return `<div class="ashen-anomaly-report ${e.kind==='hazard'?'hazard':'boon'}"><div class="ashen-anomaly-heading"><span>${escape(e.icon||'◈')} ZJAWISKO REZONANSU</span><strong>${escape(e.name||'Nieznana anomalia')}</strong></div><p>${escape(e.description||'')}</p>${e.protected?`<p class="good">◈ Ochrona zestawu ${escape(e.protection)} zneutralizowała negatywny efekt.</p>`:''}${mods.length?`<div class="ashen-anomaly-modifiers">${mods.map(v=>`<span>${escape(v)}</span>`).join('')}</div>`:''}</div>`;
}
function explorationReportPanel(r){
 const e=r?.exploration; if(r?.won===false&&e)return '<div class="ashen-exploration-report">Eksploracja wymaga zwycięstwa. Test pominięto.</div>';
 if(!e)return '';
 const chances=(e.rarityWeights||[]).map((w,i)=>w?`${window.Ashen060Quality.NEW[i]} ${expeditionPercentLabel(w)}`:null).filter(Boolean).join(' · ');
 // Starsze raporty nie zawieraja pol V84; nadal pokazuja historyczne wartosci.
 const baseLuck=Number.isFinite(Number(e.startLuck))&&e.startLuck!==undefined?Number(e.startLuck):Number(e.luck)||0;
 const finalLuck=Number(e.luck)||0;
 const luckChange=finalLuck-baseLuck;
 const luckLabel=luckChange?`+${finalLuck} <small>(start +${baseLuck}, zjawisko ${luckChange>0?'+':''}${luckChange})</small>`:`+${finalLuck}`;
 const baseChance=Number.isFinite(Number(e.startChance))&&e.startChance!==undefined?Number(e.startChance):Number(e.chance)||0;
 const chanceChange=(Number(e.chance)||0)-baseChance;
 const chanceLabel=chanceChange?`${e.chance}% <small>(start ${baseChance}%)</small>`:`${e.chance}%`;
 return `<div class="ashen-exploration-report"><div class="ashen-explore-heading">⌖ WYNIK EKSPLORACJI</div><div class="ashen-explore-metrics"><span>Szansa eksploracji <strong>${chanceLabel}</strong></span><span>Szczęście <strong>${luckLabel}</strong></span><span>Test <strong class="${e.success?'good':'bad'}">${e.success?(e.capped?'Udany · limit 3':'Udany'):'Nieudany'}</strong></span></div><p class="small ${e.success?'good':'muted'}">${e.success?(e.capped?'Test eksploracji udany, ale wyprawa miała już 3 przedmioty — limit nagród nie pozwolił dodać czwartego.':'Odnaleziono dodatkowy przedmiot dzięki eksploracji.'):'Nie znaleziono dodatkowego przedmiotu z testu eksploracji.'}</p><p class="small muted">Szanse jakości po modyfikatorach podczas tej wyprawy: ${escape(chances)}</p></div>`;
}
function rarityWeightsForExpedition(loc){
 const id=typeof loc==='string'?loc:loc?.id;
 return EXPEDITION_RARITY_WEIGHTS[id]||null;
}
function rollRarity(weights){
 const pool=weights||rarities.map(q=>q.weight);
 const total=pool.reduce((sum,w)=>sum+w,0);
 if(total<=0)return 0;
 let value=Math.random()*total;
 for(let i=0;i<pool.length;i++){
  value-=pool[i];if(value<0)return i;
 }
 return pool.length-1;
}
function expeditionRarityLabel(loc){
 const weights=rarityWeightsForExpedition(loc);
 return weights?weights.map((w,i)=>w?`${rarities[i].name} ${w}%`:null).filter(Boolean).join(' · '):'';
}
// Nowe lokalne i serwerowo odebrane przedmioty otrzymują niezmienną pojemność gniazd.
// Materiały oraz stare przedmioty z zapisów pozostają bez gniazd.
function prepare060Award(inst){
 const d=item(inst?.id);
 if(!d||d.slot==='material'||d.artifact)return inst;
 const gear=modernGear185(inst);
 return window.Ashen060Bonuses.createLootItem(gear,gear.quality);
}
// Wydanie 0.6: jedna pula wyposażenia. Nie wymagamy trybu offline,
// osobnej kolekcji próbek ani dodatkowego przełącznika dla zalogowanej postaci.
// Synchronizacja PvP pozostaje odrębną, serwerowo weryfikowaną operacją.
function modernExpeditionPool(loc){
 const id=typeof loc==='string'?loc:loc?.id;
 return ['ruins','hospital','outpost'].includes(id)?id:null;
}
function modernRarityWeightsFor(loc,luck=0){
 const pool=modernExpeditionPool(loc);
 return pool?window.Ashen060Loot.modernWeights(pool,window.Ashen060Quality,luck):null;
}
function modernRollItem(id,expedition=null,luck=0){
 const d=item(id),pool=modernExpeditionPool(expedition);
 if(!pool||!d||d.slot==='material'||d.artifact)return null;
 const weights=modernRarityWeightsFor(expedition,luck);
 const rar=window.Ashen060Loot.rollWeightedQuality(weights);
 // ASHEN 230: piec jakosci 0.6 ma piec niezaleznych progow afiksow.
 // Rzadki (1) nie moze dziedziczyc szans Epickiego (2), a Epicki (2)
 // szans Legendarnego (3). Dawnych przedmiotow nie przeliczamy.
 const affixTier=rar;
 const prefix=Math.random()<prefixChance[affixTier]?pickModifier(prefixDefs,d,affixTier):null;
 const suffix=Math.random()<suffixChance[affixTier]?pickModifier(suffixDefs,d,affixTier):null;
 const base={uid:'loot-'+Date.now()+'-'+Math.random().toString(36).slice(2,10),id,prefix,suffix,locked:rar>=3};
 // Generator przyjmuje szanse z lokalizacji razem z premia szczescia.
 const rngQuality=()=>{const baseWeights=window.Ashen060Quality.DROP_POOLS[pool];const lo=baseWeights.slice(0,rar).reduce((a,b)=>a+b,0)/100;return lo+baseWeights[rar]/200};
 return window.Ashen060Loot.prepareModernLoot(base,pool,window.Ashen060Quality,window.Ashen060Bonuses,rngQuality);
}
function rollItem(id,expedition=null,luck=0){
 if(!item(id))throw Error('Przedmiot spoza katalogu.');
 const modern=modernRollItem(id,expedition,luck);
 if(modern)return modern;

 const d=item(id);
 const weights=explorationRarityWeights(expedition,luck);
 const rar=rollRarity(weights);
 const prefix=d?.slot!=='material'&&Math.random()<prefixChance[rar]?pickModifier(prefixDefs,d,rar):null;
 const suffix=d?.slot!=='material'&&Math.random()<suffixChance[rar]?pickModifier(suffixDefs,d,rar):null;
 const award=prepare060Award({uid:'loot-'+Date.now()+'-'+Math.random().toString(36).slice(2,10),id,rarity:rar,prefix,suffix,locked:rar>=3});
 return award;
}
function bonusText(b){return Object.entries(b||{}).filter(([,v])=>v!==0).map(([k,v])=>`${k==='luck'?'Szczęście':(attrNames[k]||k)} ${v>0?'+':''}${v}`).join(' · ')}
function modifierText(m,inst=null){return [m.luck?`Szczęście +${m.luck}`:null,m.luckByQuality?inst?`Szczęście +${ashenV71SuffixLuck(inst,m)}`:'Szczęście +1–12 (zależnie od jakości)':null,bonusText(m.bonus),m.damagePct?`Obrażenia ${m.damagePct>0?'+':''}${m.damagePct}%`:null,m.armorPct?`Pancerz ${m.armorPct>0?'+':''}${m.armorPct}%`:null,m.critPp?`Szansa trafienia krytycznego +${m.critPp} p.p.`:null,m.accuracy?`Celność ${m.accuracy>0?'+':''}${m.accuracy} pkt`:null,m.armorPen?`Przebicie pancerza +${m.armorPen} pkt`:null,m.extraAttacks?`Dodatkowy osłabiony atak (około +12% sekwencji)`:null].filter(Boolean).join(' · ')}
function slotName(slot){return slotLabels[slot]||({hand1:'Broń jednoręczna',hand2:'Broń dwuręczna',material:'Surowiec'})[slot]||slot}
function itemAttacks210(o,baseOnly=false){
 const extra=o.slot==='hand1'?Math.min(3,Math.max(0,Math.floor(o.extraAttacks||0))):0;
 return (o.approvedPvEAttacks||ASHEN227_APPROVED_ATTACKS.get(o.id)||o.baseAttacks||1)+(baseOnly?0:extra);
}
function itemStats2171(o,d,inst){
 const weapon=weaponSlot(d.slot);
 if(d.slot==='material')return '<h3 class="ashen-v34-item-title">Surowiec</h3>';
 const signed=n=>(n>0?'+':'')+n.toLocaleString('pl-PL');
 const row=(label,value,tone='')=>`<div class="line2171"><dt>${escape(label)}</dt><dd class="${tone}">${escape(String(value))}</dd></div>`;
 const bonus=(label,n,unit='')=>n?row(label,signed(n)+unit,n>0?'plus2171':'minus2171'):'';
 const attrs=b=>Object.entries(b||{}).map(([k,v])=>k==='luck'?'':bonus(attrNames[k]||k,v)).join('');
 const luck=inst?ashenV74ItemLuck(inst):o.bonus?.luck;
 const main=weapon?row('Obrażenia',`${o.min}–${o.max}`)+row('Ataki na rundę w PvE',itemAttacks210(o)):row('Pancerz',o.armor||0);
 const mods=inst?modifiersOf(inst):[];
 const combat=(stats,showOffsets=false)=>[
  ['Celność','accuracy',' pkt'],['Szansa na krytyk','critPp',' p.p.'],['Przebicie pancerza','labPen',' pkt']
 ].map(([label,key,unit])=>bonus(label,stats[key],unit)||
  (showOffsets&&mods.some(m=>m[key==='labPen'?'armorPen':key])?row(label,'0'+unit):'')).join('');
 const total=main+attrs(o.bonus)+bonus('Szczęście',luck)+combat(o,true)+
  (weapon&&o.labCritMultiplier?row('Obrażenia krytyczne','×'+o.labCritMultiplier.toFixed(2).replace('.',',')):'');
 const meta=[(!inst||!rarityPrefix(inst,d))&&o.rarity,o.upgrade>0&&`Ulepszenie +${o.upgrade}`].filter(Boolean);
 let sources='';
 if(inst&&(o.prefixName||o.suffixName)){
  const plain={...inst,prefix:null,suffix:null};
  const base=statsOf(plain);
  const baseValues=(!weapon?row(o.armorPct?'Pancerz bez modyfikatorów':'Pancerz',base.armor):'')+
   (o.damagePct?row('Obrażenia bez modyfikatorów',`${base.min}–${base.max}`):'')+
   (weapon?row('Ataki bazowe w PvE',itemAttacks210(o,true))+row('Obrażenia krytyczne','×'+base.labCritMultiplier.toFixed(2).replace('.',',')):'')+
   attrs(base.bonus)+bonus('Szczęście',ashenV74ItemLuck(plain))+combat(base);
  if(baseValues)sources=`<div class="origin2171"><strong>${escape(d.name)}</strong><dl>${baseValues}</dl></div>`;
  for(const [kind,m,label,name] of [['prefix',findModifier(prefixDefs,inst.prefix),'Prefiks',o.prefixName],['suffix',findModifier(suffixDefs,inst.suffix),'Sufiks',o.suffixName]]){
   if(!m)continue;
   const values=attrs(m.bonus)+bonus('Szczęście',(m.luck||0)+(m.bonus?.luck||0)+ashenV71SuffixLuck(inst,m))+
    bonus('Pancerz',m.armorPct,'%')+bonus('Obrażenia',m.damagePct,'%')+bonus('Celność',m.accuracy,' pkt')+
    bonus('Szansa na krytyk',m.critPp,' p.p.')+bonus('Przebicie pancerza',m.armorPen,' pkt')+bonus('Ataki na rundę w PvE',m.extraAttacks);
   sources+=`<div class="origin2171 ${kind}"><strong>${modifierGlyph(kind,d,m,kind==='prefix'?equippedSetBonusHint(inst):'',inst)}${label} · ${escape(name)}</strong>${values?`<dl>${values}</dl>`:'<small>Premia po skompletowaniu zestawu</small>'}</div>`;
  }
 }
 return `<section class="stats2171"><h3 class="ashen-v34-item-title">Łączne statystyki przedmiotu</h3><dl class="total2171">${total}</dl>${meta.length?`<div class="meta2171">${meta.map(x=>escape(x)).join(' · ')}</div>`:''}${sources?`<h3 class="ashen-v34-item-title">Składniki premii</h3>${sources}`:''}</section>`;
}
function statDetails(o){return `${weaponSlot(o.slot)?`Obrażenia ${o.min}–${o.max}${o.slot==='hand2'?' · obie ręce':''}`:o.slot==='material'?'Materiał':`Pancerz ${o.armor||0}`}${bonusText(o.bonus)?' · '+bonusText(o.bonus):''}${o.critPp?` · Krytyk +${o.critPp} p.p.`:''}${o.accuracy?` · Celność +${o.accuracy} pkt`:''}${o.extraAttacks?` · Osłabiony atak +${o.extraAttacks}`:''}${o.labPen?` · Przebicie pancerza ${o.labPen}`:''}`}
function affixDetails(o){return (o.effects||[]).length?`<div class="small muted" style="margin-top:5px">${o.effects.map(x=>`<div>↳ ${escape(x.name)}: ${escape(x.description)}</div>`).join('')}</div>`:''}
// Wspólna lista zatwierdzonych baz dla wypraw i handlarzy.
const COMMON_EXPEDITION_DROPS=(()=>{
 // ASHEN 226: zwykle wyprawy losuja tylko z katalogu 100 baz ASHEN 0.6.
 const catalog=window.Ashen060BaseCatalog;
 if(!catalog||typeof catalog.entries!=='function')throw Error('ASHEN 226: brak katalogu 100 baz. Losowanie zostalo wstrzymane.');
 const bases=catalog.entries();
 if(bases.length!==100)throw Error('ASHEN 226: katalog 100 baz jest niekompletny.');
 const allowed=new Set(bases.map(d=>d.matchStatus==='missing'?d.modernId:d.legacyId));
 if(allowed.size!==100||allowed.has(undefined))throw Error('ASHEN 226: nieprawidlowe powiazanie ID katalogu.');
 // V64: wszystkie 100 baz ma tę samą szansę, niezależnie od typu wyprawy.
 // Lokacja zmienia wyłącznie pulę JAKOŚCI w modernRarityWeightsFor().
 const pool=items.filter(d=>allowed.has(d.id)).map(d=>({id:d.id,w:1}));
 if(pool.length!==100)throw Error('ASHEN 226: nie odnaleziono wszystkich 100 przedmiotow w silniku.');
 return pool;
})();
// Build 239: nowe artefakty 0.6 nie wypadają ze zwykłych wypraw.
// Docelowo pozyskujemy je w Strefie Anomalii. Historyczne raporty zostają zachowane.
function pickLoot(loc,exploration=null,forcedCount=null,operation=null){
 // Tylko zwycięstwa: jeden pewny przedmiot; maksymalnie trzy przedmioty lacznie z eksploracja, anomalia i towarzyszem.
  // Ruiny: drugi 10%, trzeci 1%; szpital: 14% / 2%; posterunek: 18% / 3%.
  const odds=({ruins:[.10,.01],hospital:[.14,.02],outpost:[.18,.03]})[loc.id]||[.10,.01];
  const roll=Math.random(),count=roll<odds[1]?3:roll<odds[0]?2:1;
 const all=COMMON_EXPEDITION_DROPS.slice();
 // Artefakty są rzadkimi znaleziskami, niezależnymi od zwykłej puli akcesoriów.
 // Artefakty nie zajmują slotów akcesoriów; osobny magazyn (Build 237).
 // V64: brak premii za typ przedmiotu — losujemy ze wspólnej puli 100 baz.
 const pool=operationPool47(all.filter(x=>item(x.id)),operation,item);
 const picks=[];
 const baseCount=Math.min(3,forcedCount===null?count:forcedCount);
 const actualCount=Math.min(3,baseCount+(exploration?.success?1:0));
 // Udany test nie zawsze oznacza nowy łup: limit całej wyprawy wynosi 3.
 // Dotyczy tylko głównego losowania, nie dodatkowych prób anomalii i towarzyszy.
 if(exploration&&forcedCount===null){
  exploration.bonusItemAwarded=!!exploration.success&&actualCount>baseCount;
  exploration.capped=!!exploration.success&&!exploration.bonusItemAwarded;
 }
 for(let i=0;i<actualCount;i++){
  const total=pool.reduce((v,x)=>v+x.w,0);let r=Math.random()*total,chosen=pool[pool.length-1];
  for(const p of pool){r-=p.w;if(r<=0){chosen=p;break}}
  const rolled=rollItem(chosen.id,loc,exploration?.luck||0);picks.push(rolled);state.inventory.push(rolled);
 }
 return picks;
}
const PAGE_KEY='ashen-active-page';
const PAGE_IDS=new Set(['character','companion','transport','missions','arena','pvp','messages','clans','expeditions','players','inventory','workshop','storage','merchants','reports','bunker','zone','laboratory','chronicle']);
let page='character',message='',invFilter='all',invGroup='all',selectedUid=null,workshopUid=null;
let inventorySearchQuery='',inventoryPage=1,inventoryCriteria='',inventoryPageIds=new Set();
const INVENTORY_PAGE_SIZE=50;
function inventoryWindow(items,artifacts){
 const key=JSON.stringify([invGroup,invFilter,inventoryStatusFilter,inventoryQuality,inventoryFamily,inventorySearchQuery,state.inventorySort]);
 if(key!==inventoryCriteria){inventoryCriteria=key;inventoryPage=1}
 const total=items.length+artifacts.length,size=INVENTORY_PAGE_SIZE;
 inventoryPage=Math.max(1,Math.min(inventoryPage,Math.ceil(total/size)));
 const start=(inventoryPage-1)*size,end=Math.min(total,start+size);
 const onPage=items.slice(start,end);
 inventoryPageIds=new Set(onPage.map(x=>x.inst.uid));
 const extras=artifacts.slice(Math.max(0,start-items.length),Math.max(0,end-items.length));
 const pager=total<=size?'':`<nav class="v8-inv-pages" aria-label="Strony ekwipunku"><button class="ashen-graphic-inventory-button" data-inv-page="-1" ${start?'':'disabled'}>‹ Poprzednia</button><span aria-live="polite">${start+1}–${end} z ${total}</span><button class="ashen-graphic-inventory-button" data-inv-page="1" ${end===total?'disabled':''}>Następna ›</button></nav>`;
 return {onPage,extras,pager,total};
}
let inventoryStatusFilter='all',inventoryQuality='all',inventoryFamily='all';
let inventoryPreSelectionView=null; // V44: poprzednie filtry do przywrócenia po przeglądzie zaznaczonych
let bulkRarityThreshold='0'; // V45: wybrana jakość musi przetrwać render i pokazywać faktyczny próg
try{const previousPage=localStorage.getItem(PAGE_KEY);if(PAGE_IDS.has(previousPage))page=previousPage}catch{}
function setPage(next){if(state?.created&&state.storyOrigin&&!state.storyIntroSeen&&next!=='character')next='character';if(typeof tutorialPageAllowed==='function'&&!tutorialPageAllowed(next))return;page=PAGE_IDS.has(next)?next:'character';window.ASHEN_ONLINE?.onPageChanged?.(page);try{localStorage.setItem(PAGE_KEY,page)}catch{}}let bulkSelected=new Set();const $=id=>document.getElementById(id),item=id=>items.find(x=>x.id===id),rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lastSaveError471=null;
function save(){
 lastSaveError471=null;
 // Najpierw zapis autorytatywny. Niepowodzenie drugiej, opcjonalnej kopii
 // nie moze uniewaznic sukcesu zapisu postaci ani zatrzymac renderowania.
 let primarySaved=false;
 try{
  const data=JSON.stringify(state);
  localStorage.setItem(KEY,data);
  primarySaved=true;
  // Nie utrzymujemy drugiej, pelnej kopii glownej postaci przy kazdej zmianie.
  // Dawny klucz lustrzany jest zachowany do recznego audytu / eksportu.
 }catch(err){
  lastSaveError471=err;
  console.warn('ASHEN: nie mozna zapisac postepu (limit pamieci lub blokada).',err);
  message='Brak miejsca na zapis postępu w przeglądarce. Wyeksportuj postać do JSON; nie usuwaj danych strony.';
 }
 if(primarySaved && !state.labSetBackup){
  try{window.ASHEN_ONLINE?.localChanged?.()}catch(err){console.warn('ASHEN: synchronizacja zapisu zostala odroczona.',err)}
 }
 return primarySaved;
}if(artifactMigrationPending)save();if(equipmentCleaned){
 for(const oldKey of ['ashen-set-compare-v0474','ashen-all-sets-v0475'])try{localStorage.removeItem(oldKey)}catch{}
 save();
}
// ASHEN v0.1.39 — zestawy ubioru rozpoznawane po prefiksie, a nie nazwie przedmiotu.
// Stare identyfikatory prefiksów są mapowane na ich współczesne odpowiedniki.
// Nazwy rodzin. Wartości premii zawsze liczy evolutionSetFromQuality().
// Pola primary/secondary w starych danych projektowych nie służą do prezentowania premii.
const SET_V05_DESIGN = {"clothing":{"armor_reinforced":{"name":"Wzmocniony","role":"PŻ i wytrzymałość","description":"Zapas PŻ bez specjalizacji broni","primary":{"stat":"end","at3":2,"perTier":1},"secondary":{"stat":"hpPct","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_plated":{"name":"Pancerny","role":"Pancerz i redukcja","description":"Ochrona przed wieloma trafieniami","primary":{"stat":"armorPct","at3":5,"perTier":2},"secondary":{"stat":"flatReduction","at3":1,"perTier":1},"activeFrom":3,"maxPieces":6},"armor_flexible":{"name":"Elastyczny","role":"Zręczność i unik","description":"Szansa uniknięcia trafienia","primary":{"stat":"dex","at3":2,"perTier":1},"secondary":{"stat":"dodge","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_agile":{"name":"Zwinny","role":"Inicjatywa i precyzja","description":"Przewaga pierwszych ataków","primary":{"stat":"accuracy","at3":2,"perTier":1},"secondary":{"stat":"firstHit","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_light":{"name":"Lekki","role":"Percepcja i celność","description":"Dokładniejsze ataki","primary":{"stat":"per","at3":1,"perTier":1},"secondary":{"stat":"accuracy","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_resistant":{"name":"Odporny","role":"Wytrzymałość i krytyki","description":"Ograniczanie ciosów krytycznych","primary":{"stat":"end","at3":1,"perTier":1},"secondary":{"stat":"critResist","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_tracker":{"name":"Tropicielski","role":"Percepcja i krytyki","description":"Kontrola krytyków niezależnie od broni","primary":{"stat":"per","at3":1,"perTier":1},"secondary":{"stat":"critChance","at3":1,"perTier":1},"activeFrom":3,"maxPieces":6},"armor_iron":{"name":"Żelazny","role":"Siła i moc trafienia","description":"Ofensywna specjalizacja także bez broni białej","primary":{"stat":"str","at3":1,"perTier":1},"secondary":{"stat":"damagePct","at3":2,"perTier":2},"activeFrom":3,"maxPieces":6},"armor_warden":{"name":"Wartowniczy","role":"Wytrzymałość i stabilność","description":"Przetrwanie długich pojedynków","primary":{"stat":"end","at3":2,"perTier":1},"secondary":{"stat":"damageResist","at3":1,"perTier":1},"activeFrom":3,"maxPieces":6},"armor_nomad":{"name":"Nomadyczny","role":"Zręczność i wszechstronność","description":"Ruchliwość i niewielka premia ofensywna","primary":{"stat":"dex","at3":1,"perTier":1},"secondary":{"stat":"damagePct","at3":1,"perTier":1},"activeFrom":3,"maxPieces":6}},"accessories":{"accessory_technical":{"name":"Techniczny","role":"Inteligencja i penetracja","description":"Przebicie użyteczne dla każdej klasy","primary":{"stat":"int","at3":3},"secondary":{"stat":"armorPen","at3":2},"activeFrom":3,"maxPieces":3},"accessory_observant":{"name":"Spostrzegawczy","role":"Percepcja i krytyk","description":"Precyzja i krytyki","primary":{"stat":"per","at3":2},"secondary":{"stat":"critChance","at3":2},"activeFrom":3,"maxPieces":3},"accessory_persuasive":{"name":"Przekonujący","role":"Charyzma i handel","description":"Premia do sprzedaży wyposażenia; nie wpływa na obrażenia","primary":{"stat":"cha","at3":3},"secondary":{"stat":"saleCreditsPct","at3":3},"activeFrom":3,"maxPieces":3},"accessory_reflexive":{"name":"Refleksyjny","role":"Zręczność i unik","description":"Większa przeżywalność","primary":{"stat":"dex","at3":2},"secondary":{"stat":"dodge","at3":3},"activeFrom":3,"maxPieces":3},"accessory_versatile":{"name":"Wszechstronny","role":"Wytrzymałość i percepcja","description":"Odporność i uniwersalne atrybuty","primary":{"stat":"end","at3":2},"secondary":{"stat":"per","at3":1},"activeFrom":3,"maxPieces":3},"accessory_conquest":{"name":"Zdobywczy","role":"Szczęście z akcesoriów","description":"Premia dopiero po wyposażeniu trzech akcesoriów; skaluje się średnią jakością","primary":{"stat":"luck","at3":6},"activeFrom":3,"maxPieces":3}}};
// V72: dopisujemy rodzinę odzieży do istniejącego katalogu, nie zmieniamy historycznych rodzin.
SET_V05_DESIGN.clothing.armor_discovery={name:"Odkrywczy",role:"Szczęście z odzieży",description:"Od 3 do 6 części; każda kolejna i średnia jakość zwiększają bonus",primary:{stat:"luck",at3:2},activeFrom:3,maxPieces:6};
const SETS=Object.fromEntries(Object.entries(SET_V05_DESIGN.clothing).map(([id,cfg])=>[id,{name:cfg.name}]));
const SET_V05_LABELS={end:'Wytrzymałość',armorPct:'Pancerz %',dex:'Zręczność',accuracy:'Celność',per:'Percepcja',str:'Siła',int:'Inteligencja',cha:'Charyzma',hpPct:'PŻ %',flatReduction:'Redukcja obrażeń / trafienie',dodge:'Unik (pkt)',firstHit:'Premia pierwszego trafienia %',critResist:'Redukcja obrażeń krytycznych %',critChance:'Szansa krytyka (p.p.)',damagePct:'Obrażenia %',damageResist:'Redukcja obrażeń %',armorPen:'Przebicie pancerza (pkt)',saleCreditsPct:'Kredyty ze sprzedaży %',luck:'Szczęście'};
function designedSetPreviewParts(parts,quality=0){
 const category=parts.length===6?'clothing':'accessories',groups={};
 for(const id of parts)if(id&&id!=='none')(groups[id]??=[]).push(id);
 return Object.entries(groups).map(([id,items])=>{
  const cfg=SET_V05_DESIGN[category][id];if(!cfg)return null;
  const r=evolutionSetFromQuality(id,category,Array(items.length).fill(Math.max(0,Math.min(4,Number(quality)||0))));
  return {id,name:cfg.name,count:items.length,max:cfg.maxPieces,active:!!r,
   Q:r?.Q||0,level:r?(r.z?3:r.y?2:1):0,
   effects:r?Object.entries(r.effects).filter(([key])=>!key.startsWith('master_')).map(([key,amount])=>({key,amount})):[]};
 }).filter(Boolean);
}
// Aktywny kalkulator X/Y/Z, na podstawie punktów jakości i liczby elementów.
// Silniki lokalny, PvP SQL oraz Ekspedycje zachowują swoje odrębne rozliczenia.
const SET_ENGINE_VERSION='0.4.8.5';
const SET_ATTRIBUTE_KEYS=new Set(['str','dex','end','per','int','cha']);
const EVOL_X_BASE={armor_reinforced:20,armor_plated:3,armor_flexible:3,armor_agile:2,
 armor_light:2,armor_resistant:2,armor_tracker:2,armor_iron:2,armor_warden:2,armor_nomad:2,armor_discovery:2,
 accessory_technical:2,accessory_observant:2,accessory_persuasive:2,accessory_reflexive:2,accessory_versatile:2,accessory_conquest:6};
const EVOL_X_STAT={armor_reinforced:'hpFlat',armor_plated:'armorFlat',armor_flexible:'dodge',
 armor_agile:'initiative',armor_light:'accuracy',armor_resistant:'critResist',
 armor_tracker:'critChance',armor_iron:'damagePct',armor_warden:'hpFlat',armor_nomad:'mobility',
 accessory_technical:'armorPen',accessory_observant:'accuracy',accessory_persuasive:'saleCreditsPct',
 accessory_reflexive:'dodge',accessory_versatile:'hpFlat',armor_discovery:'luck',accessory_conquest:'luck'};
function evolutionQualityPoint(inst){return inst?ashenV71QualityIndex(inst):0;}
function evolutionSetFromQuality(id,category,qualities){
 const n=qualities.length;if(n<3||(category==='accessories'&&n!==3))return null;
 const Q=qualities.reduce((x,y)=>x+y,0),x=(EVOL_X_BASE[id]||2)+Q+(category==='clothing'?2*(n-3):0);
 const y=3*Q>=7*n,z=3*Q>=10*n;
 const effects={};const add=(key,value)=>effects[key]=(effects[key]||0)+value;
 // Z jest odblokowane tylko przy właściwym progu średniej jakości.
 // Odporności i umiejętności limitujemy w fight(), a nie przez mnożenie ataków.
 if(z)effects['master_'+id]=1;
 switch(id){
 case 'armor_reinforced':add('hpFlat',20+4*(Q+2*(n-3)));if(y)add('startShield',10+2*Q);break;
 case 'armor_plated':add('armorFlat',x);if(y)add('physicalResist',3);break;
 case 'armor_flexible':add('dodge',x*.25);if(y)add('afterDodgeAccuracy',8);break;
 case 'armor_agile':add('initiative',x);if(y)add('earlyAccuracy',6);break;
 case 'armor_light':add('accuracy',x);if(y)add('afterMissAccuracy',6);break;
 case 'armor_resistant':add('critResist',x*.5);if(y)add('afterCritResist',3);break;
 case 'armor_tracker':add('critChance',x*.25);if(y)add('critDamagePct',8);break;
 case 'armor_iron':add('damagePct',x*.25);if(y)add('armorPen',4);break;
 case 'armor_warden':add('hpFlat',x*2);if(y)add('lateResist',4);break;
 case 'armor_nomad':add('dodge',x*.25);add('accuracy',x*.25);if(y)add('afterMissDamage',6);break;
 // V72: 3/6 zwykłych = +2; 6/6 mitycznych = +25; jakość średnia bez progów skokowych.
 case 'armor_discovery':add('luck',Math.round((n-1)*(1+Q/n)));break;
 case 'accessory_technical':add('armorPen',x);if(y)add('int',3);break;
 case 'accessory_observant':add('accuracy',x);if(y)add('per',3);break;
 case 'accessory_persuasive':add('saleCreditsPct',x);if(y)add('cha',3);break;
 case 'accessory_reflexive':add('dodge',x*.25);if(y)add('dex',3);break;
 case 'accessory_versatile':add('hpFlat',x*2);if(y)add('end',2);break;
 // V72: dokładnie 3/3: +6 na zwykłych, +30 na mitycznych.
 case 'accessory_conquest':add('luck',6+2*Q);break;
 }
 return {id,n,Q,x,y,z,effects};
}
function setEngineEffects(){
 const groups={clothing:{},accessories:{}},seen=new Set();
 for(const slot of clothingSlots){const inst=instance(state.equip?.[slot]);if(!inst||seen.has(inst.uid))continue;
  seen.add(inst.uid);const id=setPrefixId(inst);if(id&&SET_V05_DESIGN.clothing[id])(groups.clothing[id]??=[]).push(inst)}
 for(const slot of ['extra','extra2','extra3']){const inst=instance(state.equip?.[slot]);if(!inst||seen.has(inst.uid))continue;
  seen.add(inst.uid);const id=accessorySetPrefixId(inst);if(id&&SET_V05_DESIGN.accessories[id])(groups.accessories[id]??=[]).push(inst)}
 const effects={},active=[];
 for(const category of ['clothing','accessories'])for(const [id,instances] of Object.entries(groups[category])){
  const result=evolutionSetFromQuality(id,category,instances.map(evolutionQualityPoint));if(!result)continue;
  for(const [key,v] of Object.entries(result.effects))effects[key]=(effects[key]||0)+v;
  active.push({id,name:SET_V05_DESIGN[category][id].name,category,count:result.n,
   qualityPoints:result.Q,level:result.z?3:result.y?2:1,x:result.x,effects:result.effects});
 }
 // Limity odnoszą się do łącznych efektów kilku zestawów; brak cichego zaokrąglania X.
 for(const [key,max] of Object.entries({damagePct:24,critResist:35,dodge:18,critChance:10,armorPen:18,
  saleCreditsPct:25,physicalResist:15,lateResist:12,accuracy:40,afterMissDamage:12,
  afterMissAccuracy:12,afterDodgeAccuracy:12,critDamagePct:16}))if(effects[key]!==undefined)effects[key]=Math.min(max,effects[key]);
 return {effects,active};
}
Object.assign(SET_V05_LABELS,{hpFlat:'PŻ',armorFlat:'Pancerz',initiative:'Inicjatywa',mobility:'Mobilność',startShield:'Osłona początkowa',physicalResist:'Redukcja fizyczna %',afterDodgeAccuracy:'Celność po uniku',earlyAccuracy:'Celność rund 1–2',afterMissAccuracy:'Celność po chybieniu',afterCritResist:'Ochrona po krytyku %',critDamagePct:'Obrażenia krytyczne %',lateResist:'Ochrona od rundy 5 %',afterMissDamage:'Obrażenia po chybieniu %'});
// Build 259: X/Y/Z to progi JAKOSCI zestawu, nie osobne sety.
// Aktywnosc X wymaga 3 zgodnych czesci (dla akcesoriow dokladnie 3/3).
// Y: 3 * suma jakosci >= 7 * liczba czesci, Z: >= 10 * liczba czesci.
function setQualityGoal(count,level){
 return Math.ceil((level===2?7:10)*Math.max(3,count)/3);
}
function setTierRequirements(set,level){
 const count=Number(set.count)||0,Q=Number(set.qualityPoints)||0;
 const needed=setQualityGoal(count,level);
 const missing=Math.max(0,needed-Q);
 return `wymagana suma jakości ${needed} pkt (${missing?`brakuje ${missing} pkt`:'próg jakości osiągnięty'})`;
}
function setTierSpec(set){
 return EVOLUTION_V05_FAMILIES.find(f=>f.name===set.name&&f.kind===(set.category==='clothing'?'Odzież':'Akcesoria'));
}
// Build 260: nazwy prezentacyjne progów; identyfikatory X/Y/Z pozostają w silniku.
const SET_TIER_NAMES=Object.freeze({X:'Synergia',Y:'Wzmocnienie',Z:'Mistrzostwo'});
function setTierDisplayHtml(set){
 const spec=setTierSpec(set);
 const tier=(key,active,bonus,condition='')=>`<div class="ashen-259-tier ${active?'is-earned':'is-locked'}"><strong>${SET_TIER_NAMES[key]} · ${active?'AKTYWNE':'NIEAKTYWNE'}</strong><span>${escape(bonus)}</span>${!active?`<small>${escape(condition)}</small>`:''}</div>`;
 return `<div class="ashen-259-tier-list">${tier('X',true,`Podstawowa premia: ${set.x} pkt`)}${tier('Y',set.level>=2,spec?.y||'Premia jakości',setTierRequirements(set,2))}${tier('Z',set.level===3,spec?.z||'Zdolność mistrzostwa',setTierRequirements(set,3))}</div>`;
}
// ASHEN v0.4.7.8: stan rozwiniętych paneli projektu jest niezależny od renderowania.
// Katalog wewnątrz Planera nie może zamknąć się przy zmianie wyboru, przewijaniu
// ani gdy odświeża się zawartość sekcji wyników.
const SET_DESIGN_OPEN_KEY='ashen-set-design-open-v0477';
let setDesignOpen=true;
let setDesignCatalogOpen=false;
try{const cached=JSON.parse(localStorage.getItem(SET_DESIGN_OPEN_KEY)||'null');if(cached){setDesignOpen=cached.preview!==false;setDesignCatalogOpen=cached.catalog===true}}catch{}
function saveSetDesignOpen(){try{localStorage.setItem(SET_DESIGN_OPEN_KEY,JSON.stringify({preview:setDesignOpen,catalog:setDesignCatalogOpen}))}catch{}}
function designedSetPreviewHtml(){
 const cloth=designedSetPreviewParts(setPlanner.clothing,setPlanner.quality);
 const acc=designedSetPreviewParts(setPlanner.accessories,setPlanner.quality);
 const fmt=rows=>rows.length?rows.map(r=>`<div style="padding:9px 0;border-bottom:1px solid var(--border,#333)"><strong>${escape(r.name)} · ${r.count}/${r.max} ${r.active?'✓':'—'}</strong><div style="margin-top:3px">${r.active?`Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''} · ${setPreviewEffects(r.effects)} · ${setQualityProgress(r.Q,r.count)}`:'Brak premii (minimum 3 zgodne elementy; akcesoria 3/3)'}</div></div>`).join(''):'<p class="small muted">Nie wybrano żadnej rodziny.</p>';
 const catalog=category=>Object.entries(SET_V05_DESIGN[category]).map(([id,cfg])=>{
  const result=evolutionSetFromQuality(id,category,[0,0,0]);
  return {id,name:cfg.name,count:3,max:category==='clothing'?6:3,active:true,Q:0,level:1,
   effects:Object.entries(result.effects).filter(([key])=>!key.startsWith('master_')).map(([key,amount])=>({key,amount}))};
 });
 return `<details class="panel section" id="ashen-set-v05-design" ${setDesignOpen?'open':''}><summary style="cursor:pointer;font-weight:700">🧭 Rodziny ASHEN — Synergia, Wzmocnienie i Mistrzostwo</summary><p class="small muted">Planer używa rzeczywistych formuł gry. Wzmocnienie i Mistrzostwo zależą od średniej jakości elementów. Wyświetlane premie zaokrąglamy do liczb całkowitych, ale silnik zachowuje precyzję obliczeń. PvP online obsługuje 15 Mistrzostw Z (SQL 034); testowy wybór Z jest osobnym trybem administracyjnym.</p><h4>Odzież · 3–6 części</h4>${fmt(cloth)}<h4>Akcesoria · 3/3</h4>${fmt(acc)}<details id="ashen-set-v05-catalog" ${setDesignCatalogOpen?'open':''} style="margin-top:12px"><summary style="cursor:pointer">Katalog 11 + 6 rodzin — podstawowa Synergia dla 3 zwykłych części</summary>${fmt(catalog('clothing'))}${fmt(catalog('accessories'))}</details></details>`;
}

function setPrefixId(inst){
 const d=def(inst);if(!d||!clothingSlots.has(d.slot))return null;
 const p=findModifier(prefixDefs,inst?.prefix);
 return p&&p.setId&&SETS[p.setId]?p.setId:null;
}
function setResults(){
 const groups={},seen=new Set();
 // Wynik prezentacji musi liczyc te same, unikalne egzemplarze co silnik premii.
 for(const slot of clothingSlots){const inst=instance(state.equip?.[slot]);if(!inst||seen.has(inst.uid))continue;
  seen.add(inst.uid);const id=setPrefixId(inst);if(id)(groups[id]??=[]).push({slot,inst});}
 return Object.entries(groups).map(([id,members])=>{
  const r=evolutionSetFromQuality(id,'clothing',members.map(m=>evolutionQualityPoint(m.inst)));
  return {id,name:SETS[id].name,config:SETS[id],members,count:members.length,active:!!r,
   qualityPoints:members.reduce((t,m)=>t+evolutionQualityPoint(m.inst),0),level:r?(r.z?3:r.y?2:1):0,effects:r?.effects||{}};
 });
}
function setStatusText(inst){const id=setPrefixId(inst);if(!id)return '';
 const r=setResults().find(x=>x.id===id),equipped=Object.values(state.equip||{}).includes(inst.uid),n=r?.count||0;
 return `<div class="ashen-set-inline ${n>=3&&equipped?'is-active':'is-pending'}"><strong>Set ${escape(SETS[id].name)} · ${n}/6</strong><span>${n>=3&&equipped?`Aktywny: Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''}. ${setQualityProgress(r.qualityPoints,r.count)}`:`Brakuje ${Math.max(0,3-n)} części do Synergii`}</span></div>`;
}
function setEffectChips(effects,kind='active'){
 const entries=Object.entries(effects||{}).filter(([key,value])=>!key.startsWith('master_')&&Number.isFinite(value)&&value!==0);
 return entries.map(([key,value])=>`<span class="ashen-257-effect ${kind==='active'?'is-earned':'is-potential'}">${escape(key==='physicalResist'?'Redukcja obrażeń fizycznych':(SET_V05_LABELS[key]||key).replace(/ *%$/,''))} ${value>0?'+':''}${Math.round(value)}${/%$/.test(SET_V05_LABELS[key]||'')?'%':''}</span>`).join('')||'<span class="small muted">Brak premii liczbowych.</span>';
}
function setSummaryCard(r){
 const progress=Array.from({length:6},(_,i)=>`<i class="${i<r.count?'filled':''}"></i>`).join('');
 const min=evolutionSetFromQuality(r.id,'clothing',[0,0,0]);
 const effects=r.active?setEffectChips(r.effects):setEffectChips(min?.effects||{},'potential');
 return `<article class="ashen-set-card ${r.active?'is-active':''}"><div class="ashen-set-top"><strong>${escape(r.name)}</strong><span class="ashen-set-count">${r.count}/6</span></div><div class="ashen-set-track" aria-hidden="true">${progress}</div>${r.active?`<p class="ashen-257-earned-label">✓ Aktywny: Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''}</p><div class="ashen-257-effect-list">${effects}</div><p class="small muted">${escape(setQualityProgress(r.qualityPoints,r.count))}</p>`:`<p class="ashen-257-pending-label">✗ Brakuje ${3-r.count} ${3-r.count===1?'części':'części'} do aktywacji (minimum 3/6)</p><p class="small muted">Możliwa minimalna premia Synergii przy 3 zwykłych częściach — <strong>teraz NIE działa:</strong></p><div class="ashen-257-effect-list">${effects}</div>`}</article>`;
}
// ASHEN 0.4.7.2 — planowanie setów nie wymaga posiadania przedmiotów.
// Obliczenia korzystają z tych samych SETS, ACCESSORY_SETS i setQuality,
// które napędzają rzeczywisty ekwipunek. Plan nie zapisuje się w postaci.
const SET_PLANNER_KEY='ashen-set-planner-v0472';
const SET_PLANNER_FAMILIES=Object.keys(SETS);
function defaultSetPlan(){return {clothing:['armor_warden','armor_warden','armor_warden','armor_nomad','armor_nomad','armor_nomad'],accessories:['accessory_observant','accessory_observant','accessory_observant'],quality:0}}
function loadSetPlan(){
 let stored;try{stored=JSON.parse(localStorage.getItem(SET_PLANNER_KEY)||'null')}catch{}
 const d=defaultSetPlan();
 const valid=(values,allowed,count,fallback)=>Array.isArray(values)&&values.length===count?values.map((v,i)=>allowed.includes(v)?v:fallback[i]):fallback;
 return {clothing:valid(stored?.clothing,['none',...SET_PLANNER_FAMILIES],6,d.clothing),accessories:valid(stored?.accessories,['none',...Object.keys(ACCESSORY_SETS)],3,d.accessories),quality:Math.max(0,Math.min(4,Number.isInteger(stored?.quality)?stored.quality:0))};
}
let setPlanner=null;let setPlannerOpen=false;
function saveSetPlan(){try{localStorage.setItem(SET_PLANNER_KEY,JSON.stringify(setPlanner))}catch{}}
function setPreviewEffects(effects){
 return effects.map(e=>`${escape(SET_V05_LABELS[e.key]||e.key)} +${Math.round(e.amount)}`).join(' · ');
}
function setQualityProgress(Q,n){
 const y=Math.max(0,Math.ceil(7*n/3)-Q),z=Math.max(0,Math.ceil(10*n/3)-Q);
 return `Jakość ${Q} pkt / ${n} części · ${y?'do Wzmocnienia: '+y+' pkt':'Wzmocnienie osiągnięte'} · ${z?'do Mistrzostwa: '+z+' pkt':'Mistrzostwo osiągnięte'}`;
}
function plannerResultHtml(){
 const groups=[['clothing',setPlanner.clothing],['accessories',setPlanner.accessories]];
 return `<div class="ashen-sets-grid">${groups.map(([category,parts])=>{
 const rows=designedSetPreviewParts(parts,setPlanner.quality);
 return `<article class="ashen-set-card"><strong>${category==='clothing'?'Odzież':'Akcesoria'} · aktywne premie zestawów</strong><div class="ashen-set-members">${rows.map(r=>`<div class="ashen-set-member"><span>${escape(r.name)} · ${r.count}/${r.max}</span><strong>${r.active?`Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''} · ${setPreviewEffects(r.effects)} · ${setQualityProgress(r.Q,r.count)}`:'Brak Synergii (minimum 3 zgodne części; akcesoria 3/3)'}</strong></div>`).join('')||'Brak wybranych rodzin'}</div></article>`;
 }).join('')}</div>`;
}
function setPlannerPanel(){
 const clothingOpts=[['none','— Bez prefiksu setowego —'],...SET_PLANNER_FAMILIES.map(id=>[id,SETS[id].name])];
 const accessoryOpts=[['none','— Bez prefiksu setowego —'],...Object.keys(ACCESSORY_SETS).map(id=>[id,ACCESSORY_SETS[id].name])];
 const field=(type,index,opts)=>`<label style="display:flex;flex-direction:column;gap:4px;font-size:.85rem"><span>${type==='clothing'?slotLabels[['head','shirt','outer','hands','pants','boots'][index]]:`Akcesorium ${index+1}`}</span><select data-set-planner="${type}" data-set-slot="${index}" style="width:100%;min-width:0;padding:8px;background:var(--panel,#171e27);color:inherit;border:1px solid var(--border,#57606c);border-radius:6px">${opts.map(([id,label])=>`<option value="${id}" ${(setPlanner[type][index]===id)?'selected':''}>${escape(label)}</option>`).join('')}</select></label>`;
 return `<details class="panel section" id="ashen-set-planner" ${setPlannerOpen?'open':''}><summary style="cursor:pointer;font-weight:700">🧩 Planer setów — porównaj 6+0 i 3+3 bez zdobywania przedmiotów</summary><p class="small muted">Symulator używa tego samego kalkulatora Synergii, Wzmocnienia i Mistrzostwa co wyposażenie. Nie zmienia ekwipunku, statystyk ani zapisu postaci; zapamiętuje tylko wybór w tej przeglądarce.</p><div class="actions" style="margin:12px 0;flex-wrap:wrap"><button type="button" data-set-preset="full">6 × Wartownika</button><button type="button" data-set-preset="mixed">3 Wartownika + 3 Nomady</button><button type="button" data-set-preset="partial">4 Wartownika + 2 Nomady</button><button type="button" data-set-preset="clear">Wyczyść</button></div><label style="display:flex;align-items:center;gap:8px;margin-bottom:12px">Jakość wszystkich elementów (testowo): <select data-set-planner="quality" style="padding:8px;background:var(--panel,#171e27);color:inherit;border:1px solid var(--border,#57606c);border-radius:6px">${rarities.map((r,i)=>`<option value="${i}" ${setPlanner.quality===i?'selected':''}>${escape(r.name)} · ${i} pkt jakości</option>`).join('')}</select></label><h4>Odzież — sześć slotów</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:16px">${setPlanner.clothing.map((_,i)=>field('clothing',i,clothingOpts)).join('')}</div><h4>Akcesoria — trzy sloty</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:16px">${setPlanner.accessories.map((_,i)=>field('accessories',i,accessoryOpts)).join('')}</div><div id="ashen-set-planner-result" aria-live="polite">${plannerResultHtml()}${designedSetPreviewHtml()}${evolutionLabPanel()}</div></details>`;
}
function updateSetPlannerDisplay(){
 const target=document.getElementById('ashen-set-planner-result');
 if(!target)return;
 // Capture actual DOM state before replacing nested <details> nodes.
 const preview=document.getElementById('ashen-set-v05-design');
 const catalog=document.getElementById('ashen-set-v05-catalog');
 if(preview)setDesignOpen=preview.open;
 if(catalog)setDesignCatalogOpen=catalog.open;
 saveSetDesignOpen();
 target.innerHTML=plannerResultHtml()+designedSetPreviewHtml()+evolutionLabPanel();
}


// ASHEN v0.4.7.9 — izolowane laboratorium arytmetyki Ewolucji Setów 0.5.
// To NIE jest silnik walki. Opisy efektów Y/Z pochodzą ze specyfikacji i NIE są wywoływane w fight().
const EVOLUTION_V05_FAMILIES=[{"kind":"Odzież","name":"Wzmocniony","stat":"PŻ","formula":"PŻ maks. +20 + Q","y":"Osłona startowa: 10 + 2 × Q PŻ","z":"Drugi oddech: odzysk 10% maks. PŻ; raz na walkę"},{"kind":"Odzież","name":"Pancerny","stat":"Pancerz","formula":"Pancerz +3 + Q","y":"Redukcja fizyczna 3%","z":"Niezłomna płyta: 35% redukcji jednego trafienia; raz na walkę"},{"kind":"Odzież","name":"Elastyczny","stat":"Unik (pkt)","formula":"Unik +3 + Q pkt (1 pkt = 0,25 p.p.)","y":"Po uniku następny atak +8 celności","z":"Kontratak: następny atak +8% obrażeń; maks. 1/2 rundy"},{"kind":"Odzież","name":"Zwinny","stat":"Inicjatywa","formula":"Inicjatywa +2 + Q","y":"Pierwsze 2 rundy: +6 celności","z":"Pierwsze trafienie w walce: +12% obrażeń"},{"kind":"Odzież","name":"Lekki","stat":"Celność","formula":"Celność +2 + Q","y":"Po chybieniu: +6 celności dla następnego ataku","z":"Drugie i trzecie trafienie w każdej rundzie zadają o 4% więcej obrażeń."},{"kind":"Odzież","name":"Odporny","stat":"Ochrona krytyczna (pkt)","formula":"Ochrona krytyczna +2 + Q pkt (1 pkt = 0,5 p.p. redukcji premii krytyka)","y":"Po otrzymaniu krytyka: 3% redukcji obrażeń przez 1 rundę","z":"Raz na walkę: zmniejsz dodatkowe obrażenia jednego krytyka o 40%"},{"kind":"Odzież","name":"Tropicielski","stat":"Precyzja krytyczna (pkt)","formula":"Precyzja krytyczna +2 + Q pkt (1 pkt = 0,25 p.p. szansy na krytyk)","y":"Obrażenia krytyczne +8%","z":"Oznaczenie celu: następny krytyk +10% obrażeń; maks. raz / 3 rundy"},{"kind":"Odzież","name":"Żelazny","stat":"Siła uderzenia (pkt)","formula":"Siła uderzenia +2 + Q pkt (1 pkt = 0,25% obrażeń)","y":"Przebicie pancerza +4","z":"Miażdżący cios: +8% obrażeń przeciw pancerzowi; raz / 3 rundy"},{"kind":"Odzież","name":"Wartowniczy","stat":"Wytężenie (pkt)","formula":"Wytężenie +2 + Q pkt (1 pkt = 2 PŻ)","y":"Od rundy 5: 4% redukcji otrzymywanych obrażeń","z":"Ostatni bastion: osłona 15% maks. PŻ przy spadku poniżej 25%; raz na walkę"},{"kind":"Odzież","name":"Nomadyczny","stat":"Mobilność (pkt)","formula":"Mobilność +2 + Q pkt (1 pkt = 0,25 p.p. uniku i 0,25 celności)","y":"Po chybieniu: następny atak +6% obrażeń","z":"Instynkt: po utracie 20% maks. PŻ w jednej rundzie następne trafienie +10% obrażeń; raz / 3 rundy"},{"kind":"Akcesoria","name":"Techniczny","stat":"Analiza (pkt)","formula":"Analiza +2 + Q pkt (1 pkt = 1 przebicia pancerza)","y":"Inteligencja +3","z":"Skan: pierwsze 2 udane trafienia ignorują 8% pancerza"},{"kind":"Akcesoria","name":"Spostrzegawczy","stat":"Tropienie (pkt)","formula":"Tropienie +2 + Q pkt (1 pkt = 1 celności)","y":"Percepcja +3","z":"Oznaczenie: kolejne trafienie +8% obrażeń; maks. 1/rundę"},{"kind":"Akcesoria","name":"Przekonujący","stat":"Wpływy (pkt)","formula":"Wpływy +2 + Q pkt (1 pkt = 1% ceny sprzedaży)","y":"Charyzma +3","z":"Autorytet: +3 celności sojusznikom w Ekspedycji / solo +3 własnej celności"},{"kind":"Akcesoria","name":"Refleksyjny","stat":"Refleks (pkt)","formula":"Refleks +2 + Q pkt (1 pkt = 0,25 p.p. uniku)","y":"Zręczność +3","z":"Po uniku następny trafiony atak +4 przebicia; maks. 1/rundę"},{"kind":"Akcesoria","name":"Wszechstronny","stat":"Przetrwanie (pkt)","formula":"Przetrwanie +2 + Q pkt (1 pkt = 2 PŻ)","y":"Wytrzymałość +2","z":"Jeśli w jednej rundzie stracisz co najmniej 25% maksymalnych PŻ, otrzymasz osłonę równą 10% maksymalnych PŻ. Efekt działa raz na walkę."},{"kind":"Odzież","name":"Odkrywczy","stat":"Szczęście","formula":"Szczęście: za 3–6 części, na podstawie średniej jakości","y":"Wyższa jakość zwiększa premię","z":"Brak dodatkowego efektu walki"},{"kind":"Akcesoria","name":"Zdobywczy","stat":"Szczęście","formula":"Szczęście: +6 + 2 × suma jakości (tylko 3/3)","y":"Wyższa jakość zwiększa premię","z":"Brak dodatkowego efektu walki"}];
const EVOLUTION_V05_KEY='ashen-evolution-lab-v0479';
const EVOLUTION_V05_QUALITY=window.Ashen060Quality.NEW;
const EVOLUTION_V05_CLASSES=['Biała 1R','Biała 2R','Palna 1R','Palna 2R','Dystansowa 2R','Technologiczna 2R'];
let evolutionLabReport=null,evolutionLabOpen=false,evolutionLabRunning=false,evolutionLabStatus='';
let evolutionLabClass=EVOLUTION_V05_CLASSES[0],evolutionLabFamily=0,evolutionLabN=3;
let evolutionLabParts=[2,2,2,2,2,2];
try{
 const s=JSON.parse(localStorage.getItem(EVOLUTION_V05_KEY)||'null');
 if(s?.version===1&&s?.report?.version===1)evolutionLabReport=s.report;
 if(s?.className&&EVOLUTION_V05_CLASSES.includes(s.className))evolutionLabClass=s.className;
 if(Number.isInteger(s?.family)&&s.family>=0&&s.family<15)evolutionLabFamily=s.family;
 if([3,4,5,6].includes(s?.count))evolutionLabN=s.count;
 if(Array.isArray(s?.parts)&&s.parts.length===6)evolutionLabParts=s.parts.map(q=>Math.max(0,Math.min(4,Number(q)||0)));
 evolutionLabOpen=s?.open===true;
}catch{}
function evolutionLabSave(){try{localStorage.setItem(EVOLUTION_V05_KEY,JSON.stringify({version:1,report:evolutionLabReport,className:evolutionLabClass,family:evolutionLabFamily,count:evolutionLabN,parts:evolutionLabParts,open:evolutionLabOpen}))}catch{}}
function evolutionThreshold(n){return {y:Math.ceil(7*n/3),z:Math.ceil(10*n/3)};}
function evolutionEvaluate(n,qualities,base=2,kind='Odzież'){
 const S=qualities.reduce((x,y)=>x+y,0),t=evolutionThreshold(n);
 return {n,S,x:base+S+(kind==='Odzież'?2*(n-3):0),y:S>=t.y,z:S>=t.z,thresholdY:t.y,thresholdZ:t.z};
}
function evolutionBase(f){return f.name==='Wzmocniony'?20:f.name==='Pancerny'||f.name==='Elastyczny'?3:2;}
function evolutionLabReportText(){
 const r=evolutionLabReport;if(!r)return '';
 const h=['ASHEN v0.4.7.9 — Laboratorium Ewolucji Setów (model matematyczny, NIE walka)',
 `Data: ${new Date(r.at).toLocaleString('pl-PL')}`,
 `Kombinacje jakości: ${r.combinations}; jednoetapowe ulepszenia: ${r.upgrades}; błędy: ${r.errors.length}`,
 'Progi: 3→7/10, 4→10/14, 5→12/17, 6→14/20.',
 'Symulacja 6 klas: tylko weryfikacja neutralności matematyki wobec klasy broni; nie ma wyników DPS/winrate.',
 'Efekty Y/Z są katalogiem projektowym, nie istniejącymi jeszcze triggerami w walce.',
 'Rodziny | Typ | X | Y | Z'];
 for(const f of EVOLUTION_V05_FAMILIES)h.push(`${f.name} | ${f.kind} | ${f.formula} | ${f.y} | ${f.z}`);
 if(r.errors.length)h.push('BŁĘDY',...r.errors.slice(0,60));
 return h.join('\n');
}
function evolutionLabPanel(){
 const f=EVOLUTION_V05_FAMILIES[evolutionLabFamily],count=f.kind==='Akcesoria'?3:evolutionLabN;
 const ev=evolutionEvaluate(count,evolutionLabParts.slice(0,count),evolutionBase(f),f.kind);
 const fields=Array.from({length:count},(_,i)=>`<label style="display:flex;flex-direction:column;gap:4px"><small>Element ${i+1}</small><select data-evolution-part="${i}" style="max-width:100%;padding:7px;background:var(--panel,#171e27);color:inherit">${EVOLUTION_V05_QUALITY.map((name,q)=>`<option value="${q}" ${evolutionLabParts[i]===q?'selected':''}>${name}</option>`).join('')}</select></label>`).join('');
 const report=evolutionLabReport;
 return `<details class="panel section" id="ashen-evolution-lab" ${evolutionLabOpen?'open':''} style="margin-top:16px;padding:14px"><summary style="cursor:pointer;font-weight:700">🧬 Laboratorium Ewolucji Setów · ASHEN 0.4.7.9</summary>
 <p class="small muted"><strong>Tryb projektowy — nie wpływa na postać ani Starcia.</strong> Sprawdza progi, mieszanie jakości, wzrost X i katalog Y/Z. Nie symuluje jeszcze działania Y/Z w walce: potrzebna jest implementacja ich zdarzeń. Sześć specjalizacji służy tu do sprawdzenia wspólnych reguł jakości, <strong>nie do wyznaczania DPS</strong>.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin:10px 0">
 <label>Rodzina<select id="ashen-evolution-family" style="width:100%;padding:7px;background:var(--panel,#171e27);color:inherit">${EVOLUTION_V05_FAMILIES.map((r,i)=>`<option value="${i}" ${i===evolutionLabFamily?'selected':''}>${escape(r.name)} (${r.kind==='Odzież'?'ubiór':'akcesoria'})</option>`).join('')}</select></label>
 <label>Specjalizacja kontrolna<select id="ashen-evolution-class" style="width:100%;padding:7px;background:var(--panel,#171e27);color:inherit">${EVOLUTION_V05_CLASSES.map(n=>`<option ${n===evolutionLabClass?'selected':''}>${escape(n)}</option>`).join('')}</select></label>
 <label>Części odzieży<select id="ashen-evolution-count" ${f.kind==='Akcesoria'?'disabled':''} style="width:100%;padding:7px;background:var(--panel,#171e27);color:inherit">${[3,4,5,6].map(n=>`<option value="${n}" ${n===evolutionLabN?'selected':''}>${n}/6</option>`).join('')}</select></label></div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">${fields}</div>
 <div style="background:var(--panel,#171e27);padding:12px;margin-top:12px;border:1px solid var(--border,#555);border-radius:9px">
 <strong>${escape(f.name)} — ${ev.S}/${4*count} punktów jakości · X = ${ev.x}</strong>
 <p class="small" style="margin:6px 0">X: ${escape(f.stat)} — ${escape(f.formula)}${f.kind==='Odzież'&&count>3?' (dodatkowe +'+(2*(count-3))+' za kompletność)':''}</p>
 <p class="small" style="margin:6px 0">${ev.y?'✅ Y aktywne':'🔒 Y zablokowane'} · próg ${ev.thresholdY} · ${escape(f.y)}</p>
 <p class="small" style="margin:6px 0">${ev.z?'✅ Z aktywne':'🔒 Z zablokowane'} · próg ${ev.thresholdZ} · ${escape(f.z)}</p>
 <p class="small muted" style="margin:6px 0">Zmiana jakości o jeden poziom daje +1 do Synergii; fizyczny wpływ na walkę zależy od przelicznika i limitów. Wybrana specjalizacja: ${escape(evolutionLabClass)} (bez symulacji).</p></div>
 <div class="actions" style="margin-top:12px;flex-wrap:wrap"><button type="button" data-evolution-action="run" ${evolutionLabRunning?'disabled':''}>${evolutionLabRunning?'Kontrola trwa…':'▶ Sprawdź wszystkie jakości i rodziny'}</button><button type="button" data-evolution-action="copy" ${!report?'disabled':''}>📋 Kopiuj raport</button><button type="button" data-evolution-action="clear">Wyczyść raport</button></div>
 <p id="ashen-evolution-progress" class="small muted" aria-live="polite">${escape(evolutionLabStatus)}</p>
 ${report?`<p><strong>Wynik:</strong> ${report.combinations.toLocaleString('pl-PL')} kombinacji · ${report.upgrades.toLocaleString('pl-PL')} ulepszeń · <strong>${report.errors.length} błędów matematycznych</strong>.</p><p class="small muted">Test dla 3–6 części oraz 17 rodzin. Weryfikuje poprawność i monotoniczność, nie balans 45 efektów w walce.</p>`:''}
 </details>`;
}
async function evolutionLabRun(){
 if(evolutionLabRunning)return;
 evolutionLabRunning=true;evolutionLabStatus='Sprawdzam konfiguracje jakości…';evolutionLabUpdate();
 const errors=[],maxErrors=80;let combinations=0,upgrades=0;
 try{
  for(const n of [3,4,5,6]){
   const max=5**n;
   for(let idx=0;idx<max;idx++){
    let z=idx;const q=[];for(let j=0;j<n;j++){q.push(z%5);z=Math.floor(z/5)}
    const e=evolutionEvaluate(n,q);combinations++;
    if(e.z&&!e.y&&errors.length<maxErrors)errors.push('Z bez Y: '+n+'/'+q.join(','));
    for(let k=0;k<n;k++){
     if(q[k]===4)continue;
     const changed=q.slice();changed[k]++;const next=evolutionEvaluate(n,changed);upgrades++;
     if((next.x!==e.x+1||Number(next.y)<Number(e.y)||Number(next.z)<Number(e.z))&&errors.length<maxErrors)errors.push('Regresja: '+n+'/'+q.join(',')+'/'+k);
    }
   }
   evolutionLabStatus=`Kontrola ${n}/6 zakończona…`;document.getElementById('ashen-evolution-progress')?.replaceChildren(document.createTextNode(evolutionLabStatus));
   await new Promise(done=>setTimeout(done,0));
  }
  // Każda z 17 rodzin (n=3), 6 specjalizacji. Sprawdzamy tę samą arytmetykę, bez fikcyjnych walk.
  for(const f of EVOLUTION_V05_FAMILIES)for(const klass of EVOLUTION_V05_CLASSES){
   const baseline=evolutionEvaluate(3,[2,2,2],evolutionBase(f),f.kind);
   const improved=evolutionEvaluate(3,[2,2,3],evolutionBase(f),f.kind);
   if((improved.x-baseline.x)!==1||!improved.y||baseline.y)errors.push('Nieprawidłowa kontrola '+f.name+' '+klass);
  }
  evolutionLabReport={version:1,at:Date.now(),combinations,upgrades,errors};
  evolutionLabStatus=errors.length?'Znaleziono niezgodności.':'Kontrola matematyczna zakończona; testy walk jeszcze przed nami.';
 }catch(e){evolutionLabStatus='Błąd: '+String(e?.message||e);console.error(e)}
 finally{evolutionLabRunning=false;evolutionLabSave();evolutionLabUpdate()}
}
function evolutionLabUpdate(){
 const existing=document.getElementById('ashen-evolution-lab');if(!existing)return;
 evolutionLabOpen=existing.open;
 const outer=document.createElement('div');outer.innerHTML=evolutionLabPanel();
 existing.replaceWith(outer.firstElementChild);evolutionLabSave();
}
document.addEventListener('toggle',e=>{if(e.target?.id==='ashen-evolution-lab'){evolutionLabOpen=e.target.open;evolutionLabSave()}},true);
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='ashen-evolution-family')evolutionLabFamily=Number(t.value);
 else if(t.id==='ashen-evolution-class')evolutionLabClass=t.value;
 else if(t.id==='ashen-evolution-count')evolutionLabN=Number(t.value);
 else if(t.dataset?.evolutionPart!==undefined)evolutionLabParts[Number(t.dataset.evolutionPart)]=Number(t.value);
 else return;
 evolutionLabOpen=true;evolutionLabUpdate();
});
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-evolution-action]');if(!b)return;
 if(b.dataset.evolutionAction==='run')void evolutionLabRun();
 else if(b.dataset.evolutionAction==='clear'){evolutionLabReport=null;evolutionLabStatus='';evolutionLabUpdate()}
 else if(b.dataset.evolutionAction==='copy'){
  const report=evolutionLabReportText();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(report).catch(()=>window.prompt('Kopiuj raport:',report));else window.prompt('Kopiuj raport:',report);
 }
});

function characterSetsPanel(){
 const rows=setResults();return `<section class="ashen-sets-section"><h3>Sety odzieży — rzeczywiste premie</h3><p class="small muted">Zielone bonusy działają teraz. Czerwone pokazują tylko <strong>minimalny potencjał</strong> brakującego zestawu przy trzech zwykłych elementach (nie są doliczane do postaci). Minimum: 3/6 zgodnych elementów; kolejne elementy rozwijają premię.</p><div class="ashen-sets-grid">${rows.map(setSummaryCard).join('')||'<p class="muted">Brak założonych ubrań z prefiksem setowym.</p>'}</div></section>`;
}
// Build 234: podsumowanie faktycznie wyliczonych premii, po globalnych limitach.
// Nie pokazujemy efektow z planera, tylko premie zestawow zalozonych przedmiotow.
function equippedSetBonusPanel(){
 const calculated=setEngineEffects();
 const active=calculated.active;
 const bonuses=Object.entries(calculated.effects).filter(([,value])=>Number.isFinite(value)&&value!==0);
 const effectLines=bonuses.map(([key,value])=>`<span class="ashen-set-effect-chip">${escape(SET_V05_LABELS[key]||key)} ${value>0?'+':''}${Math.round(value)}</span>`).join('');
 const rows=active.map(s=>`<div class="ashen-set-member"><strong>${escape(s.name)} · ${s.category==='clothing'?'Odzież':'Akcesoria'} · ${s.count}/${s.category==='clothing'?6:3}</strong><span> Synergia${s.level>=2?' / Wzmocnienie':''}${s.level>=3?' / Mistrzostwo':''} · ${escape(setQualityProgress(s.qualityPoints,s.count))}</span></div>`).join('');
 return `<section class="ashen-set-actual-summary"><h3>◈ Aktywne bonusy zestawów</h3>${active.length?`<p class="small muted">Bonusy poniżej są liczone z założonego ekwipunku, po uwzględnieniu wspólnych limitów. Planer nie wpływa na postać.</p><div class="ashen-set-actual-members">${rows}</div><div class="ashen-set-effect-list">${effectLines||'<span class="small muted">Brak premii liczbowych.</span>'}</div>`:'<p class="small muted">Brak aktywnych zestawów. Odzież wymaga 3 zgodnych części, akcesoria 3/3.</p>'}</section>`;
}
// Build 258: jeden panel zestawow zamiast osobnych kopii bonusow.
function characterEquippedSetsPanel(){
 const effects=setEngineEffects().effects;
 const total=setEffectChips(effects);
 return `<section class="ashen-sets-section ashen-257-combined-sets"><h3>◈ Zestawy wyposażenia — premie i postęp</h3>${characterSetsPanel()}${accessorySetPanel()}<div class="ashen-257-set-total"><h4>Łączne aktywne bonusy po limitach</h4><div class="ashen-257-effect-list">${total}</div><p class="small muted">Łączny wynik pochodzi z aktualnie założonych przedmiotów. Czerwone premie potencjalne NIE są doliczane.</p></div></section>`;
}
// Build 281 V5: one player-facing overview; calculation remains in setEngineEffects.
// Build 281 V24 — new vector emblems; set artwork is no longer copied from character attributes.
const ASHEN_CATEGORY_ICONS=Object.freeze({
 clothing:`<path d="M9 5l3 2 3-2 5 4-2 5-2-1v8H8v-8l-2 1-2-5z"/><path d="M9 5l3 6 3-6M12 11v9"/>`,
 accessories:`<path d="M8 3h8l4 4v10l-8 5-8-5V7z"/><path d="M8 7l4 3 4-3M12 10v8M7 15l5 3 5-3"/>`,
 artifacts:`<path d="M12 2l6 7-2 11-4 2-4-2L6 9z"/><path d="M12 2v20M6 9h12M9 14l3-4 3 4"/>`,
 families:`<path d="M12 2l8 6v8l-8 6-8-6V8z"/><path d="M12 5v14M6 10l6 4 6-4"/>`
});
// Build 281 V25 — original illustrated icon family, cropped from the new ASHEN art sheet.
const ASHEN_ART_ICONS=Object.freeze({
 clothing:'coat',accessories:'accessory',artifacts:'crystal',families:'anomaly',
 Osłonowy:'shield',Tropicielski:'scope',Refleksyjny:'coil',Niszczycielski:'fist',
 Żelazny:'mask',Techniczny:'radio',Nomadyczny:'pack',Anomalny:'anomaly',Anomalii:'anomaly',Anomalny2:'anomaly'
});
function ashenIllustratedEmblem(name){
 const safe=Object.prototype.hasOwnProperty.call(ASHEN_ART_ICONS,name)?ASHEN_ART_ICONS[name]:'crystal';
 return `<img class="ashen-281-v25-emblem-image" src="./assets/emblems-v25/${safe}.webp" alt="" decoding="async" loading="lazy">`;
}
function ashenEmblem(kind){return ashenIllustratedEmblem(kind)}
function ashenSetEmblem(id,category){
 // Build 281 V26: 15 distinct illustrations, one for each defined set family.
 const files=new Set([
  'armor_reinforced','armor_plated','armor_flexible','armor_agile','armor_light',
  'armor_resistant','armor_tracker','armor_iron','armor_warden','armor_nomad',
  'accessory_technical','accessory_observant','accessory_persuasive','accessory_reflexive','accessory_versatile'
 ]);
 const key=String(id||'');
 if(!files.has(key))return ashenIllustratedEmblem(category==='accessories'?'accessories':'clothing');
 return `<img class="ashen-281-v25-emblem-image" src="./assets/emblems-v26/${key}.webp" alt="" decoding="async" loading="lazy">`;
}
function characterSetBadge(id,category){
 const kind=category==='accessories'?'accessories':'clothing';
 return `<span class="ashen-281-v5-set-badge ashen-281-v24-badge ashen-281-v25-badge is-${kind}" aria-hidden="true">${ashenSetEmblem(id,category)}</span>`;
}
function ashenSectionHeading(kind,label,hint=''){
 return `<div class="ashen-281-v5-group-head ashen-281-v24-section ashen-281-v25-section is-${kind}"><div class="ashen-281-v24-section-label"><span class="ashen-281-v24-section-icon" aria-hidden="true">${ashenEmblem(kind)}</span><h4>${escape(label)}</h4></div>${hint?`<small>${hint}</small>`:''}</div>`;
}
// Build 281 V16: complete set information is generated from the same formulas as combat.
// These numbers are illustrative: they are not active until equipment and quality thresholds are met.
function characterSetQualitySample(n,threshold){
 let points=Math.ceil((threshold*n)/3);
 return Array.from({length:n},()=>{const q=Math.min(4,points);points-=q;return q});
}
function quality18(r){
 const q=r.qualityPoints;
 if(r.level===3)return 'Jakość '+q+' pkt · Mistrzostwo osiągnięte';
 const goal=Math.ceil(r.count*(r.level===1?7:10)/3);
 return 'Jakość '+q+'/'+goal+' pkt · do '+(r.level===1?'Wzmocnienia':'Mistrzostwa')+' brakuje '+(goal-q)+' pkt';
}
function qualityScale184(r){
 const api=window.Ashen060Quality;
 return api.NEW.map((name,i)=>name+' '+i+' pkt').join(' · ');
}
function wornSet184(r){
 const members=r.members||[];
 if(!members.length)return '';
 let hint='';
 if(r.active&&r.level<3){
  const gap=Math.ceil(r.count*(r.level===1?7:10)/3)-r.qualityPoints;
  const target=r.level===1?'Wzmocnienia':'Mistrzostwa';
  let need=gap;
  const swaps=[];
  for(const {inst} of [...members].sort((a,b)=>a.inst.rarity-b.inst.rarity)){
   const q=evolutionQualityPoint(inst),gain=Math.min(need,4-q);
   if(!gain)continue;
   swaps.push(escape(def(inst).name)+' → '+window.Ashen060Quality.NEW[q+gain]+' (+'+gain+' pkt)');
   need-=gain;
   if(!need)break;
  }
  if(!need&&swaps.length)hint='Do '+target+' wystarczy wymiana w obrębie zestawu. Przykład · '+swaps.join(' · ')+'.';
 }
 return '<div class="worn184"><b>Założone części · '+r.qualityPoints+' pkt jakości</b>'+members.map(({slot,inst})=>{
  const q=evolutionQualityPoint(inst),o=statsOf(inst);
  return '<details class="piece184"><summary><span>'+escape(slotName(slot))+' · <strong style="color:'+rarity(inst).color+'">'+escape(o.name)+'</strong></span><b>'+q+' pkt</b></summary><div>'+rarity(inst).name+(inst.upgrade>0?' · Ulepszenie +'+inst.upgrade:'')+' · '+escape(statDetails(o))+'</div></details>';
 }).join('')+(hint?'<p>'+hint+'</p>':'')+'</div>';
}
function characterSetBonusInfo(r,category){
 const clothing=category==='clothing',cfg=SET_V05_DESIGN[category]?.[r.id];
 const family=EVOLUTION_V05_FAMILIES.find(x=>x.kind===(clothing?'Odzież':'Akcesoria')&&x.name===r.name);
 if(!cfg)return '';
 const max=clothing?6:3,counts=clothing?[3,4,5,6]:[3];
 const current=r.active?setEngineEffects().active.find(x=>x.id===r.id&&x.category===category):null;
 const tierHtml=(n,tier)=>{
  const qualities=tier===1?Array(n).fill(0):characterSetQualitySample(n,tier===2?7:10);
  const result=evolutionSetFromQuality(r.id,category,qualities);
  if(!result)return '<span class="small muted">Brak danych</span>';
  const effects=setEffectChips(result.effects,'preview');
  const minimum=tier===1?'Zwykła jakość':`Suma jakości od ${Math.ceil((tier===2?7:10)*n/3)} pkt`;
  if(r.active&&r.count===n&&r.level===tier){
   const baseline=tier===1?'Premia przy zwykłej jakości':'Premia przy minimum '+qualities.reduce((sum,q)=>sum+q,0)+' pkt jakości';
   return `<div class="ashen-281-v16-tier-sample tier18"><b>Aktualna premia · ${r.qualityPoints} pkt jakości</b><div class="ashen-281-v16-info-effects">${setEffectChips(current?.effects||r.effects)}</div><small>${baseline}</small><div class="ashen-281-v16-info-effects">${effects}</div></div>`;
  }
  return `<div class="ashen-281-v16-tier-sample"><small>${escape(minimum)}</small><div class="ashen-281-v16-info-effects">${effects}</div></div>`;
 };
 const rows=counts.map(n=>`<div class="ashen-281-v16-bonus-row"><strong>${n}/${max}</strong><div><span class="ashen-281-v16-row-label">Synergia</span>${tierHtml(n,1)}</div><div><span class="ashen-281-v16-row-label">Wzmocnienie</span>${tierHtml(n,2)}</div><div><span class="ashen-281-v16-row-label">Mistrzostwo</span>${tierHtml(n,3)}</div></div>`).join('');
 const active=r.active?['','Synergia','Wzmocnienie','Mistrzostwo'][r.level]:'Brakuje '+(3-r.count)+(r.count===2?' elementu':' elementów')+' do aktywacji';
 return `<button type="button" class="ashen-281-v16-2-info-button" data-set-info-trigger="${escape(r.id)}" aria-label="Wszystkie premie zestawu ${escape(r.name)}" aria-expanded="false" title="Wszystkie premie tego zestawu"><span aria-hidden="true">i</span></button>
 <template class="ashen-281-v16-2-info-template"><div class="ashen-281-v16-set-details"><header>${characterSetBadge(r.id,category)}<div><strong>Założono ${r.count}/${max} · ${escape(active)}</strong><small>${escape(cfg.description||'')} · ${clothing?'Odzież 3–6/6':'Akcesoria 3/3'}</small>${r.active?`<div class="v8-earned">${setEffectChips(current?.effects||r.effects)}</div><p class="progress18">${quality18(r)}</p>`:''}</div></header>
  ${wornSet184(r)}
  <details class="rules184"><summary>Jak działa jakość zestawu?</summary>
  <p>${clothing?'Synergia działa od 3 części. Każda kolejna zwiększa bazową premię. Suma punktów jakości wymagana do Wzmocnienia i Mistrzostwa zależy od liczby założonych części.':'Synergia wymaga 3 pasujących akcesoriów. O Wzmocnieniu i Mistrzostwie decyduje suma ich punktów jakości.'}</p>
  <p>${qualityScale184(r)}</p>
  <p>Ulepszanie przedmiotu nie zmienia jego jakości. Premie mogą podlegać limitom. Działanie Mistrzostwa zależy od trybu walki.</p></details>
  <details class="rules184"><summary>Progi i premie zestawu</summary>
  <p>Tabela pokazuje minimalne premie. Wyższa jakość może zwiększyć premię w obrębie progu.</p>
  <div class="ashen-281-v16-bonus-table"><div class="ashen-281-v16-bonus-row v8-head"><b>Części</b><b>Synergia</b><b>Wzmocnienie</b><b>Mistrzostwo</b></div>${rows}</div>
  ${family?`<div class="ashen-281-v16-extra"><div><b>Efekt Wzmocnienia:</b> ${escape(family.y)}</div><div><b>Zdolność Mistrzostwa:</b> ${escape(family.z)}</div></div>`:''}
  </details>
  </div></template>`;
}
function characterSetOverviewCard(r,category){
 const clothing=category==='clothing', max=clothing?6:3, required=clothing?3:3;
 const active=!!r.active, missing=Math.max(0,required-r.count);
 const tier=active?`Synergia${r.level>=2?' · Wzmocnienie':''}${r.level>=3?' · Mistrzostwo':''}`:`Brakuje ${missing} ${missing===1?'elementu':'elementów'} do aktywacji`;
 const actual=active?setEngineEffects().active.find(x=>x.id===r.id&&x.category===category):null;
 const effect=active?setEffectChips(actual?.effects||r.effects):'';
 const slots=Array.from({length:max},(_,i)=>`<span class="${i<r.count?'is-owned':''}" aria-label="${i<r.count?'Założony element':'Brakujący element'}"></span>`).join('');
 return `<article class="ashen-281-v5-set-card ${active?'is-active':'is-inactive'}">
   <div class="ashen-281-v5-set-title">${characterSetBadge(r.id,category)}<div><strong>${escape(r.name)}</strong><small>${clothing?'Zestaw odzieży':'Zestaw akcesoriów'}</small></div><b>${r.count}/${max}</b>${characterSetBonusInfo(r,category)}</div>
   <div class="ashen-281-v5-set-slots" aria-label="Założone części: ${r.count} z ${max}">${slots}</div>
   <p class="ashen-281-v5-set-status">${active?'✓':'◇'} ${escape(tier)}</p>
   ${active?`<div class="ashen-281-v5-effect-chips">${effect}</div><p class="ashen-281-v5-quality">${escape(quality18(r))}</p>`:
     ''}
  </article>`;
}
// Build 281 V16.4: custom accessible overlay, WITHOUT native showModal() scroll locking.
// A native <dialog> was able to leave the underlying page non-scrollable after close.
// The overlay scrolls independently; the document never receives overflow:hidden.
let ashenSetInfoReturnFocus=null;
function closeCharacterSetInfo(){
 const overlay=document.getElementById('ashen-set-info-dialog');
 if(!overlay)return;
 overlay.remove();
 document.querySelectorAll('[data-set-info-trigger][aria-expanded="true"],[data-artifact-info-trigger][aria-expanded="true"],[data-artifact-family-info-trigger][aria-expanded="true"],[data-artifact-family-trigger][aria-expanded="true"]').forEach(el=>el.setAttribute('aria-expanded','false'));
 if(ashenSetInfoReturnFocus?.isConnected)ashenSetInfoReturnFocus.focus({preventScroll:true});
 ashenSetInfoReturnFocus=null;
}
function showCharacterSetInfo(card,trigger){
 const template=card.querySelector('.ashen-281-v16-2-info-template, .ashen-281-v18-artifact-template, .ashen-281-v20-family-template');
 if(!template)return;
 closeCharacterSetInfo();
 const overlay=document.createElement('div');
 overlay.id='ashen-set-info-dialog';
 overlay.className='ashen-281-v16-4-overlay';
 const dialog=document.createElement('section');
 dialog.className='ashen-281-v16-3-dialog';
 dialog.setAttribute('role','dialog');
 dialog.setAttribute('aria-modal','true');
 dialog.setAttribute('aria-labelledby','ashen-set-info-dialog-title');
 const frame=document.createElement('div');
 frame.className='ashen-281-v16-3-dialog-content';
 const heading=document.createElement('div');
 heading.className='ashen-281-v16-3-dialog-heading';
 const title=document.createElement('h2');
 title.id='ashen-set-info-dialog-title';
 title.textContent=trigger.dataset.artifactFamilyTrigger?'Rezonans · '+trigger.dataset.artifactFamilyTrigger:trigger.hasAttribute('data-artifact-family-info-trigger')?('Artefakty '+(card.querySelector('.ashen-281-v5-set-title strong')?.textContent||'').toLowerCase().replace(/[yi]$/,'e')):trigger.hasAttribute('data-artifact-info-trigger')?'Twoje artefakty — źródła premii':'Premie zestawu: '+(card.querySelector('.ashen-281-v5-set-title strong')?.textContent||'');
 const close=document.createElement('button');
 close.type='button';
 close.className='ashen-281-v16-3-close';
 close.setAttribute('aria-label','Zamknij okno informacji');
 close.textContent='Zamknij ×';
 close.addEventListener('click',closeCharacterSetInfo);
 heading.append(title,close);
 frame.append(heading,template.content.cloneNode(true));
 dialog.appendChild(frame);
 overlay.appendChild(dialog);
 overlay.addEventListener('click',e=>{if(e.target===overlay)closeCharacterSetInfo()});
 document.body.appendChild(overlay);
 ashenSetInfoReturnFocus=trigger;
 trigger.setAttribute('aria-expanded','true');
 close.focus({preventScroll:true});
}
// Close on Escape, and contain focus within the description while it is visible.
document.addEventListener('keydown',event=>{
 const overlay=document.getElementById('ashen-set-info-dialog');
 if(!overlay)return;
 if(event.key==='Escape'){event.preventDefault();closeCharacterSetInfo();return;}
 if(event.key==='Tab'){
  const controls=[...overlay.querySelectorAll('summary,button:not(:disabled),a[href],input:not(:disabled),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
  if(!controls.length)return;
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
});
document.addEventListener('click',event=>{
 const trigger=event.target.closest?.('[data-set-info-trigger],[data-artifact-info-trigger],[data-artifact-family-info-trigger],[data-artifact-family-trigger]');
 if(!trigger)return;
 const card=trigger.closest('.ashen-281-v5-set-card,.ashen-281-v5-artifacts,.ashen-281-v22-family-card,.ashen-281-v20-family-card');
 if(!card)return;
 if(trigger.getAttribute('aria-expanded')==='true'){
  closeCharacterSetInfo();
 }else{
  showCharacterSetInfo(card,trigger);
 }
});
// Build 281 V21: show only artifacts actually socketed in equipped items.
// This is read-only and uses the same slot-to-effect resolver as the combat preview.
function equippedArtifactSources(){
 const result=[];
 const catalog=window.Ashen060Catalog;
 const engine=window.Ashen060Bonuses;
 const adapter=window.Ashen060EquipmentPreview;
 const seen=new Set(),seenTokens=new Set();
 for(const [slot,uid] of Object.entries(state.equip||{})){
  if(!uid||seen.has(uid))continue;
  seen.add(uid);
  const item=instance(uid);
  if(!item||!Array.isArray(item.socketedArtifacts)||!Array.isArray(item.socketArtifactUids)||!Number.isInteger(item.socketCapacity)||item.socketCapacity<1||item.socketCapacity>3||item.socketArtifactUids.length!==item.socketedArtifacts.length||item.socketedArtifacts.length>item.socketCapacity)continue;
  const category=adapter?.categoryOfGameSlot(slot);
  const effects=category&&engine&&catalog?adapter.artifactChoices(catalog,slot,engine):[];
  const label=statsOf(item)?.name||def(item)?.name||item.id;
  for(const [artifactIndex,raw] of item.socketedArtifacts.entries()){
   const token=state.artifactStock?.find(x=>x.uid===item.socketArtifactUids?.[artifactIndex]&&x.socketItemUid===uid&&String(x.name||'').trim().toLowerCase()===String(raw||'').trim().toLowerCase());
   // A stray or stale socket label cannot activate a resonance or increase power.
   if(!token||seenTokens.has(token.uid))continue;
   seenTokens.add(token.uid);
   const name=artifactCatalogName(raw)||String(raw||'');
   const data=effects.find(x=>x.name===name);
   result.push({slot,itemName:label,name,uid:token?.uid||'',powerTier:window.Ashen281GlobalResonance?.powerTier(token?.powerTier)||1,family:data?.family||'Nieznana',effect:data||null});
  }
 }
 return result;
}
function artifactEffectDescription(entry){
 if(!entry.effect)return 'Brak rozpoznanej premii';
 const {stat_key,operation,value,condition}=entry.effect;
 const stats={armor:'Pancerz',hp:'Maks. PŻ',accuracy:'Celność',dodge:'Unik',end:'Wytrzymałość'};
 const key=stats[stat_key]||stat_key;
 const suffix=operation==='percent'?'%':operation==='percentage_points'?' pp':'';
 const eligible=!condition&&Boolean(window.Ashen235ArtifactPassives?.PASSIVE?.[stat_key+'|'+operation]);
 const actual=eligible?window.Ashen235ArtifactPassives.scaled(value,entry.powerTier):value;
 return `${key} ${Number(actual)>=0?'+':''}${actual}${suffix}${condition?' · warunkowy (nie jest premią stałą)':''}`;
}
function artifactResonanceOfEquipped(sources){
 const catalog=window.Ashen060Catalog?.artifact_effects||[];
 return (window.Ashen281GlobalResonance?.groups(sources,catalog)||[]).map(group=>({
  family:group.family,count:group.count,total:group.total,active:group.tier,
  names:group.selected.map(x=>x.name),averagePower:group.averagePower,
  cfg:window.Ashen249Resonance?.catalog?.[group.family]
 }));
}
function artifactEquippedListHtml(sources,detail=false){
 if(!sources.length)return '<p class="ashen-281-v21-empty">Nie masz osadzonych artefaktów w aktualnie założonym wyposażeniu.</p>';
 return `<div class="ashen-281-v21-sources ${detail?'is-detailed':''}">${sources.map(src=>`<div class="ashen-281-v21-source"><div class="ashen-281-v21-source-title"><strong>✧ ${escape(src.name)} · moc ${src.powerTier}/6</strong><small>${escape(src.family)}</small></div><div class="ashen-281-v21-source-place">${escape(slotName(src.slot))} · ${escape(src.itemName)}</div><span class="ashen-281-v21-source-effect ${src.effect?.condition?'is-conditional':''}">${escape(artifactEffectDescription(src))}</span></div>`).join('')}</div>`;
}
function artifactEquippedDialogHtml(sources,artifact){
 const groups=artifactResonanceOfEquipped(sources);
 const bonuses=Object.entries(artifact.totals||{}).filter(([,n])=>Number(n)!==0);
 const labels={armor:'Pancerz',hp:'PŻ',accuracy:'Celność',dodge:'Unik',end:'Wytrzymałość'};
 const chips=bonuses.map(([key,n])=>`<span class="ashen-257-effect is-earned">${escape(labels[key]||key)} ${n>0?'+':''}${n}</span>`).join('');
 const resonance=groups.map(g=>{
  // Te same wzory co na kartach rodziny i w obliczeniach lokalnego PvE.
  const fmt=(arr,active)=>Array.isArray(arr)?arr.map(x=>{
   const base=Number(x.value)||0;
   const shown=active?Math.round(base*(1+.12*Math.max(0,Math.min(5,g.averagePower-1)))):base;
   return `${escape(x.stat)} +${shown}${escape(x.unit)}`;
  }).join(' · '):'Brak danych';
  const current=g.active?g.active+'/6 aktywny':`Brakuje ${3-g.count} do 3/6`;
  return `<div class="ashen-281-v21-resonance-card"><div class="ashen-281-v21-resonance-head"><strong>${escape(g.family)}</strong><b>${g.count}/6</b></div><p>${escape(current)} · średnia moc ${g.averagePower.toFixed(2).replace('.',',')}/6</p><div class="ashen-281-v21-resonance-tiers"><span class="${g.active===3?'is-active':'is-inactive'}">3/6: ${fmt(g.cfg?.at3,g.active===3)}${g.active===3?' · aktywny':' · potencjał'}</span><span class="${g.active===6?'is-active':'is-inactive'}">6/6: ${fmt(g.cfg?.at6,g.active===6)}${g.active===6?' · aktywny':' · potencjał'}</span></div></div>`;
 }).join('');
 return `<div class="ashen-281-v21-dialog"><h3>Osadzone w Twoim wyposażeniu</h3><p>To konkretne artefakty i przedmioty, z których wynikają premie postaci.</p>${artifactEquippedListHtml(sources,true)}<h3>Łączne premie stałe</h3><div class="ashen-281-v5-effect-chips">${chips||'<span class="small muted">Brak aktywnych premii stałych.</span>'}</div>${artifact.pending.length?`<p class="ashen-281-v21-footnote">Dodatkowo: ${artifact.pending.length} efektów poza premiami stałymi; ich aktywacja wymaga osobnego sprawdzenia w konkretnym trybie gry.</p>`:''}<h3>Rezonans używanych rodzin</h3>${resonance||'<p class="ashen-281-v21-empty">Brak rodzin artefaktów w aktualnie założonym ekwipunku.</p>'}<p class="ashen-281-v21-footnote">Rezonans wymaga 3 lub 6 egzemplarzy tej samej rodziny w założonym wyposażeniu. Powtórzone nazwy się liczą; przy nadmiarze uwzględnianych jest maksymalnie sześć najmocniejszych. Progi się nie sumują. Premie rezonansu są obecnie testowane tylko w lokalnym PvE 0.6, nie w PvP. Nie pokazujemy tutaj nieposiadanych rodzin ani całego katalogu 48 artefaktów.</p></div>`;
}

function artifactResonanceBonusChips(arr,state='active',averagePower=1){
 if(!Array.isArray(arr)||!arr.length)return '<span class="small muted">Brak danych o premii.</span>';
 return arr.map(v=>`<span class="ashen-257-effect ${state==='active'?'is-earned':'is-potential'}">${escape(v.stat)} +${state==='active'?Math.round(Number(v.value)*(1+.12*Math.max(0,Math.min(5,averagePower-1)))):v.value}${v.unit==='pkt'?' pkt':escape(v.unit)}</span>`).join('');
}
function ashenFamilyBadge(family){return ashenIllustratedEmblem(family)}
function artifactFamilyInfoCardsHtml(sources){
 const groups=artifactResonanceOfEquipped(sources);
 if(!groups.length)return '<p class="ashen-281-v5-empty">Brak używanych rodzin artefaktów w aktualnie założonym wyposażeniu.</p>';
 return `<div class="ashen-281-v5-set-grid">${groups.map(g=>{
   const missing=(g.count<3?3:6)-g.count;
   const status=g.active===6?'Pełny rezonans 6/6':(g.active===3?'Rezonans 3/6 · brakuje ':'Brakuje ')+missing+(missing===1?' artefaktu':' artefaktów')+' do '+(g.active===3?'6/6':'rezonansu 3/6');
   const activeBonuses=g.active===6?g.cfg?.at6:g.active===3?g.cfg?.at3:null;
   const plan=window.Ashen248FamilyDesign?.[g.family];
   const familySources=sources.filter(src=>src.family===g.family);
   return `<article class="ashen-281-v5-set-card ashen-281-v22-family-card ${g.active?'is-active':'is-inactive'}"><div class="ashen-281-v5-set-title"><span class="ashen-281-v5-set-badge ashen-281-v24-badge is-family" aria-hidden="true">${ashenFamilyBadge(g.family)}</span><div><strong>${escape(g.family)}</strong><small>Rodzina artefaktów</small></div><b>${g.count}/6 <small class="power183">Średnia moc ${g.averagePower.toLocaleString('pl-PL',{maximumFractionDigits:2})}/6</small></b><button type="button" class="ashen-281-v16-2-info-button" data-artifact-family-info-trigger aria-label="Szczegóły rodziny artefaktów ${escape(g.family)}" aria-expanded="false" title="Szczegóły tej rodziny"><span aria-hidden="true">i</span></button></div><div class="ashen-281-v5-set-slots" aria-label="Osadzone artefakty: ${g.count} z 6">${Array.from({length:6},(_,i)=>`<span class="${i<g.count?'is-owned':''}" aria-hidden="true"></span>`).join('')}</div><p class="ashen-281-v5-set-status">${g.active?'✓':'◇'} ${escape(status)}</p>${activeBonuses?`<div class="ashen-281-v5-effect-chips">${artifactResonanceBonusChips(activeBonuses,'active',g.averagePower)}</div>`:''}<template class="ashen-281-v16-2-info-template"><div class="ashen-281-v22-family-dialog"><header><div class="ashen-281-v22-family-mark ashen-281-v24-badge is-family">${ashenFamilyBadge(g.family)}</div><div><small>Osadzone w wyposażeniu · ${g.total} · Średnia moc ${g.averagePower.toLocaleString("pl-PL",{maximumFractionDigits:2})}/6</small><br><b>${escape(status)}</b></div></header>${plan?`<p class="ashen-281-v22-family-copy"><b>Specjalizacja:</b> ${escape(plan.specialization)} — ${escape(plan.description)}</p>`:''}<div class="ashen-281-v22-family-grid"><div class="ashen-281-v22-family-box ${g.active===3?'is-active':''}"><strong>Rezonans 3/6 ${g.active===3?'· aktywny':'· nieaktywny'}</strong><div class="ashen-281-v5-effect-chips">${artifactResonanceBonusChips(g.cfg?.at3,g.active===3?'active':'potential',g.averagePower)}</div></div><div class="ashen-281-v22-family-box ${g.active===6?'is-active':''}"><strong>Rezonans 6/6 ${g.active===6?'· aktywny':'· nieaktywny'}</strong><div class="ashen-281-v5-effect-chips">${artifactResonanceBonusChips(g.cfg?.at6,g.active===6?'active':'potential',g.averagePower)}</div></div></div><h4>Premie z osadzonych artefaktów</h4>${artifactEquippedListHtml(familySources,true)}<details class="rules184"><summary>Jak działa rezonans?</summary><p>Liczy się do sześciu najmocniejszych artefaktów tej rodziny w założonym wyposażeniu. Możesz używać kilku identycznych. Im wyższa ich średnia moc, tym większa premia.</p><p>Rezonans 6/6 zastępuje premię 3/6. Rezonans działa tylko w lokalnych walkach PvE.</p></details></div></template></article>`;
 }).join('')}</div>`;
}
function characterBonusesOverviewPanel(){
 const clothes=setResults(), accessories=accessorySetResults();
 const current=setEngineEffects();const artifact=artifactSocketPassives();const wornArtifacts=equippedArtifactSources();
 const effects=Object.entries(current.effects).filter(([,v])=>Number.isFinite(v)&&v!==0);
 const artNames={armor:'Pancerz',hp:'PŻ',accuracy:'Celność',dodge:'Unik',end:'Wytrzymałość'};
 const artEffects=Object.entries(artifact.totals).filter(([,v])=>Number(v)!==0).map(([k,v])=>`<span class="ashen-257-effect is-earned">${escape(artNames[k]||k)} ${v>0?'+':''}${v}</span>`).join('');
 return `<section class="ashen-281-v5-bonuses" aria-label="Premie wyposażenia i artefaktów">
  <div class="ashen-281-v5-bonuses-head"><span class="ashen-281-v5-eyebrow">WYPOSAŻENIE OCALAŁEGO</span><h3>Premie i rezonans</h3></div>
  ${ashenSectionHeading('clothing','ZESTAWY ODZIEŻY','Synergia od 3/6 · kolejne elementy rozwijają premie')}
  <div class="ashen-281-v5-set-grid clothes18">${clothes.map(r=>characterSetOverviewCard(r,'clothing')).join('')||'<p class="ashen-281-v5-empty">Brak założonych elementów należących do zestawów odzieży.</p>'}</div>

  ${ashenSectionHeading('accessories','ZESTAWY AKCESORIÓW','Pełen zestaw wymagany: 3/3')}
  <div class="ashen-281-v5-set-grid">${accessories.map(r=>characterSetOverviewCard(r,'accessories')).join('')||'<p class="ashen-281-v5-empty">Brak założonych akcesoriów należących do zestawów.</p>'}</div>

  <details class="ashen-281-v5-total"><summary>Aktywne premie zestawów <span>Rozwiń</span></summary>
    <div class="ashen-281-v5-effect-chips">${effects.length?setEffectChips(current.effects):'<span class="small muted">Brak aktywnych premii.</span>'}</div>
    </details>
  ${ashenSectionHeading('artifacts','OSADZONE ARTEFAKTY')}
  <div class="ashen-281-v5-artifacts ashen-281-v25-artifacts">
   ${artifactFamilyInfoCardsHtml(wornArtifacts)}
   ${artifact.warnings.map(x=>`<p class="small muted">${escape(x)}</p>`).join('')}
  </div>
  </section>`;
}
function itemSetPanel(inst){
 const rows=equippedSetBonusHint(inst);
 if(!rows)return '';
 const parts=rows.map(({tone,lines})=>{
  const content=lines.map(({text,gap},i)=>`<span>${i===0?`<strong>${escape(text)}</strong>`:escape(text)}${gap?` · <b>${escape(gap)}</b>`:''}</span>`).join('');
  return `<div class="${tone}">${content}</div>`;
 }).join('');
 return `<section class="set2181" aria-label="Premie aktualnego wyposażenia">${parts}</section>`;
}
// ASHEN 0.4.7.1 — sety zwyklych akcesoriow (3/3) oraz wspolistnienie wielu setow ubioru.
// Prefiks decyduje o rodzinie. Sufiks pozostaje niezalezny; 1/3 i 2/3 nie daja premii.
// Artefakty maja wlasny, osobny rezonans i nie sa liczone do zwyklych setow akcesoriow.
const ACCESSORY_SETS=Object.freeze({
 accessory_technical:{name:'Techniczny'},
 accessory_observant:{name:'Spostrzegawczy'},
 accessory_persuasive:{name:'Przekonujący'},
 accessory_reflexive:{name:'Refleksyjny'},
 accessory_versatile:{name:'Wszechstronny'},
 accessory_conquest:{name:'Zdobywczy'}
});
// Planer uruchamiamy dopiero po zdefiniowaniu ACCESSORY_SETS,
// aby uniknac ReferenceError (temporal dead zone) przy starcie gry.
setPlanner=loadSetPlan();
const ACCESSORY_SLOTS=['extra','extra2','extra3'];
function accessorySetPrefixId(inst){
 const d=def(inst);
 if(!d||d.artifact||d.slot!=='extra')return null;
 const p=findModifier(prefixDefs,inst.prefix);
 return p&&p.setId&&ACCESSORY_SETS[p.setId]?p.setId:null;
}
function accessorySetResults(){
 const groups={};const seen=new Set();
 for(const slot of ACCESSORY_SLOTS){const inst=instance(state.equip?.[slot]);if(!inst||seen.has(inst.uid))continue;
  seen.add(inst.uid);const id=accessorySetPrefixId(inst);if(id)(groups[id]??=[]).push({slot,inst});}
 return Object.entries(groups).map(([id,members])=>{
  const r=evolutionSetFromQuality(id,'accessories',members.map(m=>evolutionQualityPoint(m.inst)));
  return {id,name:ACCESSORY_SETS[id].name,members,count:members.length,active:!!r,
   qualityPoints:members.reduce((t,m)=>t+evolutionQualityPoint(m.inst),0),level:r?(r.z?3:r.y?2:1):0};
 });
}
function accessorySetPanel(){const rows=accessorySetResults();
 return `<section class="ashen-sets-section"><h3>Sety akcesoriów — premia dopiero przy 3/3</h3><div class="ashen-sets-grid">${rows.map(r=>{const actual=r.active?evolutionSetFromQuality(r.id,'accessories',r.members.map(m=>evolutionQualityPoint(m.inst))):null;const min=evolutionSetFromQuality(r.id,'accessories',[0,0,0]);return `<article class="ashen-set-card ${r.active?'is-active':''}"><strong>${escape(r.name)} · ${r.count}/3</strong><p class="${r.active?'ashen-257-earned-label':'ashen-257-pending-label'}">${r.active?`✓ Aktywny: Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''}`:'✗ Nieaktywny — wymagane 3/3'}</p><div class="ashen-257-effect-list">${setEffectChips(r.active?actual?.effects:min?.effects,r.active?'active':'potential')}</div>${r.active?`<p class="small muted">${escape(setQualityProgress(r.qualityPoints,r.count))}</p>`:'<p class="small muted">Czerwone wartości: potencjał przy 3 zwykłych akcesoriach — teraz NIE działa.</p>'}</article>`}).join('')||'<p class="muted">Brak setów akcesoriów.</p>'}</div></section>`;
}
function accessorySetItemPanel(inst){const id=accessorySetPrefixId(inst);if(!id)return '';
 const r=accessorySetResults().find(x=>x.id===id);
 return `<div class="ashen-set-item-info ${r?.active?'is-active':'is-pending'}"><strong>Akcesoria ${escape(ACCESSORY_SETS[id].name)} · ${r?.count||0}/3</strong><div>${r?.active?`Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''} · ${setQualityProgress(r.qualityPoints,r.count)}`:'Brak premii — wymagane 3/3'}</div></div>`;
}
function artifactSocketPassives(){
 return window.Ashen235ArtifactPassives?.calculate(state.equip,state.inventory,
  window.Ashen060Catalog,window.Ashen060Bonuses,window.Ashen060EquipmentPreview,state.artifactStock)
  ||{totals:{armor:0,hp:0,accuracy:0,dodge:0,end:0},active:[],pending:[],warnings:[]};
}
function characterArtifactsPanel(){
 const p=artifactSocketPassives();
 const names={armor:'Pancerz',hp:'PŻ',accuracy:'Celność',dodge:'Unik',end:'Wytrzymałość'};
 const rows=Object.entries(p.totals).filter(([,v])=>Number(v)!==0).map(([k,v])=>`<span class="ashen-257-effect is-earned">${escape(names[k]||k)} ${v>0?'+':''}${v}</span>`).join('');
 return `<section class="ashen-sets-section ashen-257-artifact-summary"><h3>◈ Artefakty — premie i rezonans</h3><h4>Premie z osadzonych artefaktów</h4><div class="ashen-257-effect-list">${rows||'<span class="small muted">Brak aktywnych premii bezwarunkowych.</span>'}</div><p class="small muted">Naliczane efekty bezwarunkowe: ${p.active.length}. Efekty poza premiami stałymi: ${p.pending.length} (nie są naliczane przez ten kalkulator).</p>${p.warnings.map(x=>`<p class="small muted">${escape(x)}</p>`).join('')}<h4>Rezonans rodzin (3/6 i 6/6)</h4><p class="small muted">Liczony ze wszystkich osadzonych egzemplarzy tej samej rodziny (także identycznych), w aktualnie założonych przedmiotach. Progi nie sumują się. Premie bojowe testowo działają tylko w PvE 0.6.</p>${artifactFamilyProgressPanel()}</section>`;
}
function attrs(){const a={...state.attrs};Object.values(state.equip).filter(Boolean).forEach(uid=>{for(const [k,v] of Object.entries(statsOf(instance(uid))?.bonus||{}))if(SET_ATTRIBUTE_KEYS.has(k))a[k]+=v});for(const [k,v] of Object.entries(setEngineEffects().effects))if(SET_ATTRIBUTE_KEYS.has(k))a[k]=(a[k]||0)+v;a.end+=(artifactSocketPassives().totals.end||0);return a}function maxHp(){return hpForEndurance(attrs().end)}function hpForEndurance(end){return Math.round((60+end*10)*(1+0.025*(roomLevel('infirmary')-1))*(1+(setEngineEffects().effects.hpPct||0)/100)+(setEngineEffects().effects.hpFlat||0)+(artifactSocketPassives().totals.hp||0))}function xpNeed(){return Math.floor(80*Math.pow(state.level,1.35))}function regen(){let now=Date.now(),ticks=Math.floor((now-state.lastRegen)/45000);if(ticks>0){state.energy=Math.min(100,state.energy+ticks);state.lastRegen+=ticks*45000}}function levelUp(){let n=0;while(state.xp>=xpNeed()){state.xp-=xpNeed();state.level++;state.points+=3;n++}return n}// Jedna klasyfikacja dla obrażeń, celności i opisu w zakładce Postać.
// Typ broni wynika z niezmiennego identyfikatora — nie z jej nazwy ani prefiksu.
const MELEE_ONE_IDS=new Set(['knife','pipe','machete','cleaver','hatchet','saber']);
const MELEE_TWO_IDS=new Set(['hammer','crowbar','sledge']);
const NONFIRE_RANGED_IDS=new Set(['crossbow','harpoon']);
const WEAPON_STYLES={
 melee1:{label:'Broń biała jednoręczna',main:'Zręczność',secondary:'Siła',desc:'Zręczność zwiększa celność, a Siła i Zręczność zwiększają obrażenia.'},
 melee2:{label:'Broń biała dwuręczna',main:'Siła',secondary:'Zręczność',desc:'Siła zwiększa przede wszystkim obrażenia, a Siła i Zręczność wspierają celność.'},
 firearm:{label:'Broń palna / technologiczna',main:'Percepcja',secondary:'Zręczność',desc:'Percepcja zwiększa celność i obrażenia; Zręczność wspomaga celność.'},
 nonfire:{label:'Broń dystansowa niepalna',main:'Percepcja',secondary:'Zręczność',desc:'Percepcja i Zręczność wspólnie zwiększają celność i obrażenia.'}
};
function weaponStyle(weapon){
 const id=weapon?.id;
 if(MELEE_ONE_IDS.has(id))return 'melee1';
 if(MELEE_TWO_IDS.has(id))return 'melee2';
 if(NONFIRE_RANGED_IDS.has(id))return 'nonfire';
 return 'firearm';
}
function weaponAttributeDamage(a,weapon){
 const str=a.str||0,dex=a.dex||0,per=a.per||0;
 switch(weaponStyle(weapon)){
  case 'melee1':return Math.floor(str/5+dex/10);
  case 'melee2':return Math.floor(str/3.5+dex/18);
  case 'nonfire':return Math.floor(per/9+dex/9);
  default:return Math.floor(per/6);
 }
}
function weaponAccuracy(a,weapon){
 const str=a.str||0,dex=a.dex||0,per=a.per||0;
 switch(weaponStyle(weapon)){
  case 'melee1':return 6+dex*1.25+per*.25;
  case 'melee2':return 6+str*.5+dex*.75+per*.15;
  case 'nonfire':return 6+per*.9+dex*.7;
  default:return 6+per*1.4+dex*.25;
 }
}
function weaponDamageRange(a,weapon,power=1){
 const bonus=weaponAttributeDamage(a,weapon),low=Math.max(1,Math.floor(((weapon?.min||1)+bonus)*power));
 return {low,high:Math.max(low,Math.floor(((weapon?.max||1)+bonus)*power)),bonus};
}
function damage(p,e){let base=rand(p.min,p.max)+Math.floor(e.str/3);return Math.max(1,Math.floor(base*(1-clamp((e.armor||0)/100,0,.6))))}
// Jedno źródło prawdy dla liczby ataków: bitwa i karta postaci.
function heroAttacks(options={}){
 const hands=[state.dominantHand,state.dominantHand==='right'?'left':'right'];
 const main=statsOf(instance(state.equip[hands[0]])),off=statsOf(instance(state.equip[hands[1]]));
 const attacks=[];
 const addWeapon=(weapon,hand,power)=>{
  const count=options.combat060===true
   ?Math.max(1,Math.min(8,Number(weapon?.approvedPvEAttacks)||Number(weapon?.baseAttacks)||1))
   :Math.max(1,Math.min(3,Number(weapon?.baseAttacks)||1));
  for(let i=0;i<count;i++)attacks.push({weapon,hand,power});
  // Extra strike from Szybki is weak relative to ENTIRE base attack sequence,
  // not a free full hit from a single-shot high-damage weapon.
  // 0.12 applies to this weapon's sequence; never more than one bonus strike.
  if(weapon?.extraAttacks>0&&weapon.slot==='hand1'){
   if(options.combat060===true){
    // 0.6.0: bonus pochodzi z przedmiotu, a nie z poziomu postaci.
    // Pełne dodatkowe ataki, maksymalnie 3 na broń, bez skalowania liczby bazowej.
    const extra=Math.min(3,Math.floor(Number(weapon.extraAttacks)||0));
    for(let i=0;i<extra;i++)attacks.push({weapon,hand,power,extra:true});
   } else attacks.push({weapon,hand,power:Math.min(.36,.12*count*power)});
  }
 };
 if(main&&main.slot==='hand1')addWeapon(main,hands[0],1);
 if(off&&off.slot==='hand2'){attacks.length=0;addWeapon(off,hands[1],1);}
 else if(off&&off.slot==='hand1')addWeapon(off,hands[1],.8);
 // Also support equipping 2R weapon in primary hand if UI permits it.
 if(!attacks.length&&main&&main.slot==='hand2')addWeapon(main,hands[0],1);
 if(!attacks.length)addWeapon(statsOf({id:'knife',rarity:0}),hands[0],1);
 // W lokalnym PvE 0.6 każda wyposażona broń zachowuje wszystkie bazowe ataki
 // i premie z przedmiotów. Historyczny kontrakt PvP pozostaje bez zmian.
 return attacks;
}
// ASHEN v0.4.4: shared combat defense computation for exploration, Starcia,
// PvP snapshots and the character panel. The expedition flag here is historical:
// it marks a *solo exploration mission*, not a server-side faction expedition.
function heroDefense(options={}){
 const a=attrs();
 const rawArmor=Object.entries(state.equip).filter(([slot])=>!['right','left'].includes(slot))
  .reduce((sum,[,uid])=>sum+(statsOf(instance(uid))?.armor||0),0);
 const bonusEffects=setEngineEffects().effects;
 const artifactEffects=artifactSocketPassives().totals;
 const setArmor=bonusEffects.armorPct||0;
 const pet=companionId()==='boar'?petPower('boar'):0;
 const vehicleArmor=options.expedition?2*activeVehicleModule('armor'):0,spec=options.arena51&&!options.expedition?vehicleSpecialization51():null;
 const base={hp:maxHp(),acc:6+a.per*1.3+(companionId()==='hawk'?petPower('hawk'):0)+(bonusEffects.accuracy||0)+artifactEffects.accuracy,dodge:3+a.dex*1.1+pet+(bonusEffects.dodge||0)+artifactEffects.dodge,
  armor:rawArmor+Math.round(rawArmor*setArmor/100)+Math.floor(a.end/4)+pet+vehicleArmor+(bonusEffects.armorFlat||0)+artifactEffects.armor,
  setArmor,pet,vehicleArmor,rawArmor};
 if(spec?.scope==='Starcia'){base.hp=Math.round(base.hp*(1+vehicleEffect51(spec,'hpPct')/100));base.acc+=vehicleEffect51(spec,'accuracy');base.dodge+=vehicleEffect51(spec,'dodge');base.armor+=vehicleEffect51(spec,'armor');}
 return base;
}
// ASHEN 0.6 etap 18: diagnostyka bez efektów ubocznych. Wywołaj w konsoli
// window.ashen060CheckCharacter() — nie zapisuje danych i nie publikuje migawki.
window.ashen060CheckCharacter=function(){
 const ref=window.Ashen060CharacterReference;
 if(!ref)throw Error('Brak referencyjnego kalkulatora etapu 18');
 const equipment={};const equipped={...state.equip};
 for(const uid of new Set(Object.values(equipped).filter(Boolean))){
  const inst=instance(uid),o=statsOf(inst);
  if(!o)throw Error('Brak przedmiotu '+uid);
  equipment[uid]={uid,id:o.id,slot:o.slot,min:o.min,max:o.max,armor:o.armor||0,bonus:{...o.bonus},baseAttacks:o.baseAttacks,extraAttacks:o.extraAttacks};
 }
 const snap={baseAttrs:{...state.attrs},equip:equipped,equipment,
  setEffects:{...setEngineEffects().effects},resonanceBonus:{},
  infirmaryLevel:roomLevel('infirmary'),petArmor:companionId()==='boar'?petPower('boar'):0,
  dominantHand:state.dominantHand,fallbackKnife:statsOf({id:'knife',rarity:0})};
 const expected=ref.calculate(snap),actual={attributes:attrs(),defense:heroDefense(),attacks:heroAttacks()};
 const mismatches=[];
 for(const [k,v] of Object.entries(expected.attributes))if(Math.abs(v-(actual.attributes[k]||0))>1e-9)mismatches.push('atrybut '+k);
 for(const [k,v] of Object.entries(expected.defense))if(Math.abs(v-(actual.defense[k]||0))>1e-9)mismatches.push('obrona '+k);
 if(expected.attackCount!==actual.attacks.length)mismatches.push('liczba ataków');
 for(let i=0;i<Math.min(expected.attackCount,actual.attacks.length);i++){
  const e=expected.attacks[i],a=actual.attacks[i];
  if(e.id!==a.weapon?.id||e.hand!==a.hand||Math.abs(e.power-a.power)>1e-9)mismatches.push('atak '+(i+1));
 }
 return {ok:!mismatches.length,mismatches,expected,actual:{attributes:actual.attributes,defense:actual.defense,attacks:actual.attacks.map(x=>({id:x.weapon?.id,hand:x.hand,power:x.power}))}};
};

function fight(enemy,options={}){
 const a=options.testSnapshot?.attributes||attrs();
 const attacks=options.testSnapshot?.attacks||heroAttacks({combat060:options.combat060===true});
 const arenaSpec=options.arena51&&options.combat060===true&&!options.expedition&&!options.testSnapshot?vehicleSpecialization51():null;
 const d=options.testSnapshot?.defense||heroDefense({...options,arena51:!!arenaSpec});
 // Build 250: zamrożony snapshot rezonansów na początku walki. Wyłącznie lokalne PvE;
 // laboratorium, PvP oraz historyczne tryby nie są modyfikowane.
 const resonanceEngine=options.combat060===true&&!options.testSnapshot?window.Ashen250PveResonance:null;
 const resonanceSim=window.Ashen249Resonance;
 const pveResonance=resonanceEngine?.snapshot(state.artifactStock||[],Object.values(state.equip||{}),window.Ashen060Catalog?.artifact_effects||[],resonanceSim,state.inventory||[])||{};
 const weaponType=w=>{
  const style=weaponStyle(w);
  return style==='firearm'?(w?.slot==='hand2'?'firearm2':'firearm1'):style;
 };
 const resonanceDefense=resonanceEngine?.defense(pveResonance,resonanceSim,[...new Set(attacks.map(x=>weaponType(x.weapon)))])||{};
 const pveDefense={...d,hp:d.hp+(resonanceDefense.hp||0),armor:d.armor+(resonanceDefense.armor||0),dodge:d.dodge+(resonanceDefense.dodge||0),acc:d.acc+(resonanceDefense.accuracy||0)};
 const random=typeof options.testRandom==='function'?options.testRandom:Math.random;
 const randomInt=(lo,hi)=>Math.floor(random()*(hi-lo+1))+lo;
 const se=options.testSnapshot?(options.testSnapshot.setEffects||{}):setEngineEffects().effects;
 const hero={hp:options.testSnapshot&&Number.isFinite(options.testInitialHp)?Math.max(1,Math.min(pveDefense.hp,Math.floor(options.testInitialHp))):pveDefense.hp,acc:pveDefense.acc,dodge:pveDefense.dodge,armor:pveDefense.armor,shield:Math.max(0,se.startShield||0)};
 const xy={missed:false,dodged:false,critProtectedRound:0};
 // Zdolności mistrzowskie są rejestrowane na jedną walkę — nigdy w stanie gracza.
 const zActive=id=>se['master_'+id]===1;
 const mastery={used:new Set(),lastRound:{},roundHits:0,marked:false,dodgeRound:0,chargedDodge:false,
  chargeNomad:false,roundLoss:0,observantRound:0,reflexiveRound:0,lightRound:0,technicalHits:0};
 const zOnce=id=>{if(mastery.used.has(id))return false;mastery.used.add(id);return true};
 const zCooldown=(id,round,interval)=>{if((mastery.lastRound[id]||-100)+interval>round)return false;mastery.lastRound[id]=round;return true};
 const zLog=(r,text)=>lines.push(`Runda ${r}: Mistrzostwo Z — ${text}.`);
 const zShield=(r,amount,text)=>{hero.shield+=Math.max(1,Math.round(amount));zLog(r,`${text} (+${Math.round(amount)} osłony)`)};
 const foe={...enemy},lines=[];
 if(arenaSpec?.scope==='Starcia')lines.push('Transport · '+arenaSpec.name+' · '+arenaSpec.label+'.');
 const activeAnomalous=options.combat060===true&&!options.testSnapshot&&companionStage(companionId())>=0?companionId():null;
 const anomalyCompanion={phantomLastRound:-100,crusherLastRound:0};
 if(zActive('accessory_persuasive'))zLog(1,'Przekonujący: autorytet (+3 celności)');
 // Rozszerzone raporty zapisujemy tylko dla Starć. Wyprawy pozostają bez zmian.
 const recordRounds=!!options.recordRounds;
 // Maksymalne PŻ są niezależne od PŻ początkowych ustawionych przez Laboratorium.
 const heroMaxHp=pveDefense.hp,foeMaxHp=foe.hp,roundHistory=[];
 const battleProfile=recordRounds?{
   hero:{name:state.name,origin:state.origin,gender:state.gender,level:state.level,hp:heroMaxHp,armor:hero.armor,dodge:Math.round(hero.dodge),accuracy:Math.round(hero.acc),str:a.str,dex:a.dex,end:a.end,per:a.per,int:a.int,cha:a.cha,attacks:attacks.length,
     weapons:attacks.map(w=>({name:w.weapon?.name||'Broń',hand:w.hand,power:Math.round(w.power*100),...weaponDamageRange(a,w.weapon,w.power)}))},
   enemy:{name:enemy.name,hp:foeMaxHp,armor:foe.armor,dodge:foe.dodge,accuracy:foe.acc,attackMin:foe.atk[0],attackMax:foe.atk[1]}
 }:null;
 const damageSummary={hero:{attempts:0,hits:0,misses:0,crits:0,damage:0,potential:0,best:0},foe:{attempts:0,hits:0,misses:0,crits:0,damage:0,potential:0,best:0},rounds:0};
 const hitAttack=(attacker,defender,who,r,weapon=null)=>{
   const isHero=who==='hero',performance=damageSummary[isHero?'hero':'foe'];performance.attempts++;
   const zEarly=isHero&&zActive('accessory_persuasive')?3:0;
   const rp=isHero&&weapon&&resonanceEngine?resonanceEngine.weapon(pveResonance,resonanceSim,weaponType(weapon.weapon)):null;
   const tunedAttributes=rp?.perception?{...a,per:a.per+rp.perception}:a;
   const accuracy=isHero&&weapon?weaponAccuracy(tunedAttributes,weapon.weapon)+(companionId()==='hawk'?petPower('hawk'):0)+(se.accuracy||0)+(rp?.accuracy||0)+(xy.missed?(se.afterMissAccuracy||0):0)+(xy.dodged?(se.afterDodgeAccuracy||0):0)+(r<=2?(se.earlyAccuracy||0):0)+zEarly+(arenaSpec?vehicleEffect51(arenaSpec,'accuracy'):0):attacker.acc;
   const chance=clamp(70+2*(accuracy-defender.dodge)+(isHero?(weapon?.weapon.accuracy||0):0),15,95);
   const handName=weapon?' ('+(weapon.hand==='right'?'prawa':'lewa')+' ręka, '+Math.round(weapon.power*100)+'%)':'';
   // Wspólny resolver 0.6.0: Starcia i samotne Wyprawy.
   // Nie modyfikuje ekspedycji klanowych, PvP online ani Laboratorium.
   const modern=options.combat060===true;
   const criticalChance=isHero?clamp(5+tunedAttributes.per*.5+(weapon?.weapon.critPp||0)+(se.critChance||0),0,35):6;
   const verdict=modern?window.Ashen060PveBridge.outcome({
     attacker:{hp:attacker.hp,acc:accuracy,dodge:attacker.dodge,armor:attacker.armor},
     defender:{hp:defender.hp,acc:defender.acc,dodge:defender.dodge,armor:defender.armor},
     attack:{min:weapon?.weapon.min??attacker.atk?.[0]??1,max:weapon?.weapon.max??attacker.atk?.[1]??1,accuracy:isHero?(weapon?.weapon.accuracy||0):0},
     critChance:criticalChance
   },random):null;
   const failed=modern?verdict.outcome==='miss'||verdict.outcome==='dodge':random()*100>=chance;
   if(failed){performance.misses++;if(isHero)xy.missed=true;else {xy.dodged=true;if(zActive('armor_flexible')||zActive('accessory_reflexive')){mastery.chargedDodge=true;mastery.dodgeRound=r}}lines.push(`Runda ${r}: ${modern&&verdict.outcome==='dodge'?(options.expedition?(isHero?'Przeciwnik unika Twojego ataku':'Unikasz ataku przeciwnika'):'Unik'):isHero?'Chybiasz':'Przeciwnik chybia'}${handName}.`);return}
   const critical=modern?verdict.critical:isHero?random()<criticalChance/100:random()<.06;
   let raw;
   if(weapon){raw=Math.max(1,Math.floor((randomInt(weapon.weapon.min,weapon.weapon.max)+weaponAttributeDamage(tunedAttributes,weapon.weapon))*weapon.power));}
   else raw=randomInt(attacker.atk[0],attacker.atk[1]);
   const labWeapon=isHero&&weapon&&(options.testWeaponModel||weapon.weapon.combatV2)?weapon.weapon:null;
   let bonusPen=0;
   if(isHero&&zActive('accessory_technical')&&mastery.technicalHits<2){bonusPen+=defender.armor*.08;mastery.technicalHits++;zLog(r,'Techniczny: skan pancerza')}
   if(isHero&&zActive('accessory_reflexive')&&mastery.chargedDodge&&mastery.dodgeRound<=r&&mastery.reflexiveRound!==r){bonusPen+=4;mastery.reflexiveRound=r;zLog(r,'Refleksyjny: przebicie po uniku')}
   const effectiveArmor=isHero?Math.max(0,defender.armor-(labWeapon?.labPen||0)-(se.armorPen||0)-(rp?.penetration||0)-bonusPen):defender.armor;
   if(isHero){
     raw=Math.max(1,Math.floor(raw*(1+(se.damagePct||0)/100+(rp?.damagePct||0)/100+(companionId()==='wolf'?petPower('wolf'):0)/100+(xy.missed?(se.afterMissDamage||0):0)/100)));
     xy.missed=false;xy.dodged=false;
     if(r===1&&performance.hits===0)raw=Math.floor(raw*(1+(se.firstHit||0)/100));
     if(zActive('armor_agile')&&performance.hits===0&&!modern){raw=Math.max(1,Math.floor(raw*1.12));zLog(r,'Zwinny: błyskawiczny start')}
     if(zActive('armor_flexible')&&mastery.chargedDodge&&zCooldown('armor_flexible',r,2)){raw=Math.max(1,Math.floor(raw*1.08));zLog(r,'Elastyczny: kontratak')}
     if(zActive('armor_iron')&&defender.armor>0&&zCooldown('armor_iron',r,3)){raw=Math.max(1,Math.floor(raw*1.08));zLog(r,'Żelazny: miażdżący cios')}
     if(zActive('armor_nomad')&&mastery.chargeNomad&&zCooldown('armor_nomad',r,3)){raw=Math.max(1,Math.floor(raw*1.10));mastery.chargeNomad=false;zLog(r,'Nomadyczny: instynkt')}
     if(zActive('armor_light')&&mastery.roundHits>=1&&mastery.lightRound<2){raw=Math.max(1,Math.floor(raw*1.04));mastery.lightRound++;zLog(r,'Lekki: seria trafień')}
     if(zActive('accessory_observant')&&mastery.roundHits>=1&&mastery.observantRound!==r){raw=Math.max(1,Math.floor(raw*1.08));mastery.observantRound=r;zLog(r,'Spostrzegawczy: oznaczenie celu')}
   }
   // Stary wzór pozostaje wyłącznie poza Starciami 0.6.0.
   if(!modern&&critical&&!labWeapon)raw=Math.floor(raw*1.6);
   // ASHEN 0.6: w lokalnych walkach PvE pancerz obniża obrażenia z malejącą skutecznością.
   // Wszystkie pozostałe tryby (PvP, Wyprawy, Laboratorium) zachowują dotychczasowy wzór.
   const impact=modern?window.Ashen060PveBridge.impact(
     raw,effectiveArmor,0,critical,labWeapon?.labCritMultiplier||1.6):null;
   let dmg=modern?impact.damage:Math.max(1,Math.floor(raw*(1-clamp(effectiveArmor/100,0,.6))));
   if(!modern&&critical&&labWeapon)dmg=Math.max(1,Math.floor(dmg*(labWeapon.labCritMultiplier||1.6)));
   if(isHero&&critical){
     dmg=Math.max(1,Math.floor(dmg*(1+(se.critDamagePct||0)/100)));
     if(zActive('armor_tracker')&&mastery.marked&&zCooldown('armor_tracker',r,3)){dmg=Math.max(1,Math.floor(dmg*1.10));mastery.marked=false;zLog(r,'Tropicielski: słaby punkt')}
   }
   if(isHero&&zActive('armor_tracker')&&!critical)mastery.marked=true;
   if(!isHero){
     if(critical){
       dmg=Math.max(1,Math.floor(dmg*(1-(se.critResist||0)/100)));
       if(zActive('armor_resistant')&&zOnce('armor_resistant')){const noCrit=modern?impact.normalDamage:Math.max(1,Math.floor(raw/1.6*(1-clamp(effectiveArmor/100,0,.6))));dmg=Math.max(1,dmg-Math.floor(Math.max(0,dmg-noCrit)*.40));zLog(r,'Odporny: stłumienie krytyka')}
     }
     const reduc=(se.damageResist||0)+(se.physicalResist||0)+(r>=5?(se.lateResist||0):0)+(xy.critProtectedRound===r?(se.afterCritResist||0):0);
     dmg=Math.max(1,Math.floor(dmg*(1-Math.min(40,reduc)/100))-(se.flatReduction||0));
     if(critical&&se.afterCritResist)xy.critProtectedRound=r+1;
     if(zActive('armor_plated')&&dmg>=heroMaxHp*.12&&zOnce('armor_plated')){dmg=Math.max(1,Math.floor(dmg*.65));zLog(r,'Pancerny: niezłomna płyta')}
     // Osłona poniżej progu aktywuje się przed ostatecznym trafieniem, również przy ciosie śmiertelnym.
     if(zActive('armor_warden')&&!mastery.used.has('armor_warden')&&hero.hp-dmg<=heroMaxHp*.25){zOnce('armor_warden');zShield(r,heroMaxHp*.15,'Wartowniczy: ostatni bastion')}
     if(hero.shield>0){const absorbed=Math.min(hero.shield,dmg);hero.shield-=absorbed;dmg-=absorbed;if(absorbed)lines.push(`Runda ${r}: Osłona pochłania ${absorbed} obrażeń.`)}
   }
   const actualDamage=Math.min(defender.hp,dmg);
   defender.hp=Math.max(0,defender.hp-dmg);
   performance.hits++;performance.damage+=actualDamage;performance.potential+=dmg;performance.best=Math.max(performance.best,actualDamage);if(critical)performance.crits++;
   if(isHero){
     mastery.roundHits++;
     if(activeAnomalous==='phantom'&&r-anomalyCompanion.phantomLastRound>=3){
       const power=Math.max(1,Math.floor(petPower('phantom')));
       defender.armor=Math.max(0,defender.armor-power);
       defender.dodge=Math.max(0,defender.dodge-power);
       anomalyCompanion.phantomLastRound=r;
       lines.push(`Runda ${r}: Widmowy Kieł osłabia pancerz i unik przeciwnika o ${power}.`);
     }
     if(activeAnomalous==='crusher'&&anomalyCompanion.crusherLastRound!==r&&random()<Math.min(.45,petPower('crusher')/100)&&defender.hp>0){
       const crush=Math.max(1,Math.floor(4+state.level*.7+companionLevel('crusher')*.5));
       const extra=Math.min(defender.hp,crush);
       defender.hp=Math.max(0,defender.hp-crush);
       const broken=Math.max(1,Math.floor(petPower('crusher')/4));
       defender.armor=Math.max(0,defender.armor-broken);
       performance.damage+=extra;performance.potential+=crush;performance.best=Math.max(performance.best,extra);
       anomalyCompanion.crusherLastRound=r;
       lines.push(`Runda ${r}: Miażdżyciel Strefy zadaje ${extra} dodatkowych obrażeń i kruszy pancerz o ${broken}.`);
     }
   } else {
      mastery.roundLoss+=actualDamage;
      if(zActive('armor_reinforced')&&hero.hp>0&&hero.hp<=heroMaxHp*.30&&zOnce('armor_reinforced')){const heal=Math.max(1,Math.round(heroMaxHp*.10));hero.hp=Math.min(heroMaxHp,hero.hp+heal);zLog(r,`Wzmocniony: drugi oddech (+${heal} PŻ)`)}
      if(zActive('accessory_versatile')&&mastery.roundLoss>=heroMaxHp*.25&&zOnce('accessory_versatile'))zShield(r,heroMaxHp*.10,'Wszechstronny: osłona po ciężkim trafieniu');
      if(zActive('armor_nomad')&&mastery.roundLoss>=heroMaxHp*.20)mastery.chargeNomad=true;
   }
   lines.push(`Runda ${r}: ${isHero?'Zadajesz':'Otrzymujesz'} ${actualDamage} obrażeń${handName}${critical?' (KRYTYCZNE)':''}.`);
 };
 const maxRounds=[10,15,20].includes(options.testMaxRounds)&&options.testSnapshot?options.testMaxRounds:([10,15,20].includes(options.maxRounds)?options.maxRounds:10);
 for(let r=1;r<=maxRounds&&hero.hp>0&&foe.hp>0;r++){
   const startLine=lines.length,heroDamageStart=damageSummary.hero.damage,foeDamageStart=damageSummary.foe.damage;
   damageSummary.rounds=r;
   mastery.roundHits=0;mastery.lightRound=0;mastery.roundLoss=0;
   const order=options.combat060===true?window.Ashen060PveBridge.initiativeOrder({
    heroDex:a.dex,heroInitiative:(se.initiative||0)+(zActive('armor_agile')?6:0),enemyInitiative:foe.dodge,
    heroRoll:randomInt(1,20),enemyRoll:randomInt(1,20)
   }):randomInt(1,20)+a.dex+(se.initiative||0)>=randomInt(1,20)+foe.dodge?['hero','foe']:['foe','hero'];
   for(const who of order){
     if(hero.hp<=0||foe.hp<=0)break;
     if(who==='hero'){
       for(const weapon of attacks){if(foe.hp<=0)break;hitAttack(hero,foe,'hero',r,weapon)}
     } else hitAttack(foe,hero,'foe',r);
   }
   if(recordRounds)roundHistory.push({number:r,heroHp:hero.hp,enemyHp:foe.hp,
     heroDamage:damageSummary.hero.damage-heroDamageStart,enemyDamage:damageSummary.foe.damage-foeDamageStart,
     events:lines.slice(startLine)});
 }
 return {won:foe.hp<=0,lines,heroHp:hero.hp,enemyHp:foe.hp,damageSummary,
  ...(arenaSpec?.scope==='Starcia'?{transport51:{name:arenaSpec.name,label:arenaSpec.label}}:{}),
  ...(recordRounds?{battleProfile,roundHistory,heroMaxHp,enemyMaxHp:foeMaxHp}:{})};
}

// ASHEN v0.1.61 — Starcia: pięć rozdziałów po 10 etapów, osobny progres i raporty.
// Każde 10 poziomów stanowi rozdział, a etap 10, 20, 30, 40 i 50 jest bossem.
// Rozdział V domyka pierwszy cykl PvE bez zmiany schematu danych.
const ARENA_STAGES=[
 {level:1,name:'Głodny Włóczęga',epithet:'Cień przy starym wiadukcie',hp:25,atk:[2,4],acc:2,dodge:2,armor:0,description:'Nie znalazł jedzenia od wielu dni. Atakuje każdego, kto wygląda na łatwy cel.',story:'Na skraju wyschniętego kanału słyszysz skrzypienie ostrza. Ktoś zastępuje ci drogę.',reward:{xp:12,scrap:8,credits:8}},
 {level:2,name:'Zbieracz z Żelaznej Drogi',epithet:'Łowca cudzych zapasów',hp:36,atk:[3,5],acc:3,dodge:3,armor:1,description:'Ma tylko metalowy pręt, ale zna każdy zakręt ruin.',story:'Złomiarz unosi pręt jak znak ostrzegawczy. Za chwilę zacznie się walka.',reward:{xp:16,scrap:10,credits:12}},
 {level:3,name:'Rdzawy Rozbójnik',epithet:'Członek bandy z wiaduktu',hp:48,atk:[4,7],acc:4,dodge:4,armor:2,description:'Ruchy pod zbroją ma pewne. Nosi łupiony pancerz pełen kolców.',story:'Na pustej szosie błyska zardzewiały napierśnik. Rozbójnik przyjmuje pozycję bojową.',reward:{xp:20,scrap:14,credits:18}},
 {level:4,name:'Skażony Ratownik',epithet:'Ostatni z żółtego oddziału',hp:58,atk:[5,8],acc:5,dodge:4,armor:3,description:'Z resztek kombinezonu wydostaje się szary pył. Zbliża się bez słowa.',story:'Przy bramie szpitala stoi sylwetka w żółtym hełmie. Dłoń zaciska na ciężkim narzędziu.',reward:{xp:24,scrap:18,credits:24}},
 {level:5,name:'Mutant z Kanałów',epithet:'Żyjący pod spękaną ziemią',hp:72,atk:[6,10],acc:5,dodge:7,armor:1,description:'Szybki i nieprzewidywalny. Ciężki oddech zdradza go na chwilę przed skokiem.',story:'Z ciemnego włazu wychodzi coś, co kiedyś mogło być człowiekiem.',reward:{xp:30,scrap:22,credits:30}},
 {level:6,name:'Dezerter z Posterunku',epithet:'Szkolony do zabijania',hp:86,atk:[7,11],acc:7,dodge:5,armor:5,description:'Wojskowe szkolenie daje mu przewagę, choć sprzęt widział lepsze czasy.',story:'Dezerter sprawdza zamek karabinu. Nie zamierza odpuścić bez walki.',reward:{xp:36,scrap:28,credits:40}},
 {level:7,name:'Pielgrzym Pyłu',epithet:'Człowiek w masce z filtrami',hp:96,atk:[8,13],acc:7,dodge:7,armor:5,description:'Twierdzi, że słyszy szepty Zony. Zanim atakuje, przykłada dłoń do maski.',story:'W ruinach kaplicy metalowe filtry wydają cichy świst. Pielgrzym wyciąga broń.',reward:{xp:43,scrap:33,credits:50}},
 {level:8,name:'Snajper Złomowiska',epithet:'Oko z martwej wieży',hp:104,atk:[9,15],acc:11,dodge:8,armor:5,description:'Nie pozwala zbliżyć się bez walki. Utrzymuje dystans i oszczędza amunicję.',story:'Z drugiej strony placu rozbłyskuje luneta. Wróg zauważył cię pierwszy.',reward:{xp:50,scrap:38,credits:65}},
 {level:9,name:'Żelazny Egzekutor',epithet:'Osobisty strażnik Króla',hp:126,atk:[11,17],acc:9,dodge:6,armor:11,description:'Ciężkie płyty i hełm maskują jego twarz. Każdy cios waży tyle co młot.',story:'Przed bramą złomowiska stoi człowiek w stalowej skorupie. Blokuje przejście.',reward:{xp:64,scrap:50,credits:85}},
 {level:10,name:'Król Złomowiska',epithet:'Władca ruin i pierwszy boss',hp:190,atk:[14,21],acc:11,dodge:9,armor:14,description:'Zbudował swoje królestwo z odpadów i strachu. To pierwsze starcie, które wymaga naprawdę dobrego wyposażenia.',story:'Król unosi młot nad zardzewiałym tronem. Tłum cichnie. Pierwszy rozdział kończy się tutaj.',reward:{xp:120,scrap:100,credits:180},boss:true},

 // ROZDZIAŁ II — ZIEMIE BEZPRAWIA (poziomy 11–20). Trudność orientacyjna; balans zostaje na później.
 {level:11,name:'Łamacz Szlaków',epithet:'Poborca opłat na drodze Północnej',hp:210,atk:[14,23],acc:11,dodge:9,armor:13,description:'Wymusza haracz od każdej karawany, a odmowę traktuje jak zaproszenie do pojedynku.',story:'Na zniszczonym wiadukcie wysoki bandyta blokuje drogę metalową pałką.',reward:{xp:135,scrap:110,credits:195}},
 {level:12,name:'Cichy Nożownik',epithet:'Nocny łowca handlarzy',hp:230,atk:[16,25],acc:12,dodge:14,armor:11,description:'Walcząc dwoma ostrzami stawia na szybkość i uniki, nie na ciężki pancerz.',story:'Z bocznej alejki wychodzi kapturowa postać. W obu dłoniach połyskują noże.',reward:{xp:150,scrap:120,credits:215}},
 {level:13,name:'Łowca Konwojów',epithet:'Złodziej wojskowych zapasów',hp:255,atk:[18,27],acc:15,dodge:12,armor:15,description:'Doświadczony tropiciel z lunetą, który zna każdą drogę ucieczki.',story:'Daleki trzask zamka karabinu zagłusza wiatr. Na wzgórzu stoi łowca.',reward:{xp:170,scrap:135,credits:240}},
 {level:14,name:'Alchemik Wyziewów',epithet:'Chemik z nielegalnej rafinerii',hp:275,atk:[19,30],acc:14,dodge:11,armor:20,description:'Nosi fiolki lotnych substancji i grubą maskę. Jego sprzęt sprawdza się nawet w skażonym pyle.',story:'Za bramą rafinerii słychać syk palnika. Ktoś w żółtym kombinezonie podnosi broń.',reward:{xp:190,scrap:150,credits:270}},
 {level:15,name:'Oko bez Granic',epithet:'Snajperka z gangu Czarnej Linii',hp:300,atk:[22,33],acc:20,dodge:17,armor:14,description:'Wybitna strzelczyni. Dysponuje lekkim wyposażeniem i celuje bez wahania.',story:'Na szczycie opuszczonej stacji zarysowuje się sylwetka snajperki.',reward:{xp:220,scrap:165,credits:295}},
 {level:16,name:'Pięściarz z Betonowni',epithet:'Niepokonany w walkach o racje',hp:345,atk:[24,37],acc:16,dodge:13,armor:21,description:'Walczy pięściami obwiązanymi stalową taśmą i znosi obrażenia, które złamałyby innych.',story:'W betonowym kręgu rozlega się dźwięk uderzających o siebie pięści.',reward:{xp:245,scrap:185,credits:340}},
 {level:17,name:'Podpalacz Karawan',epithet:'Strażnik płonącej granicy',hp:370,atk:[26,39],acc:17,dodge:12,armor:27,description:'Jego improwizowany miotacz płomieni odstrasza nawet doświadczonych najemników.',story:'Spomiędzy wraków unosi się żar. Zamaskowany bandyta odpala palnik.',reward:{xp:275,scrap:205,credits:380}},
 {level:18,name:'Kapitan Zbrojnej Bandy',epithet:'Weteran najemników ze Wschodu',hp:410,atk:[28,43],acc:20,dodge:13,armor:31,description:'Dowodzi najemnikami wśród ruin. Ciężki pancerz i karabin czynią go wyjątkowo groźnym.',story:'Za rozbitym transporterem czeka kapitan. Nie daje rozkazu swoim ludziom — chce walczyć sam.',reward:{xp:305,scrap:230,credits:425}},
 {level:19,name:'Kat Czerwonego Placu',epithet:'Osobisty wykonawca wyroków Egzekutora',hp:465,atk:[31,47],acc:18,dodge:13,armor:36,description:'Nie rozstaje się z wielkim młotem. Każde jego zwycięstwo przypomina ostrzeżenie.',story:'Przed stalowymi drzwiami staje zakapturzony kat. Powoli unosi ciężki młot.',reward:{xp:350,scrap:270,credits:500}},
 {level:20,name:'Egzekutor',epithet:'Władca Ziem Bezprawia · drugi boss',hp:610,atk:[37,54],acc:23,dodge:16,armor:42,description:'Przejął kontrolę nad karawanami i targowiskami. Prowadzi bandy żelazną ręką, a przegranych skazuje na zapomnienie.',story:'Na placu egzekucji milkną generatory. W czerwonym pancerzu pojawia się człowiek, którego wszyscy się boją.',reward:{xp:700,scrap:450,credits:850},boss:true},

 // ROZDZIAŁ III — SKAŻONA STREFA (poziomy 21–30). Roboczy balans bez naruszania zasad starć.
 {level:21,name:'Tropiciel Skażenia',epithet:'Samotny zwiadowca strefy zakazanej',hp:650,atk:[39,57],acc:24,dodge:17,armor:39,description:'Przez wiele miesięcy obserwował życie na granicy toksycznej strefy. Jego filtr ledwo wytrzymuje.',story:'Z zielonej mgły wychodzi wychudzony tropiciel. W spojrzeniu ma więcej nieufności niż strachu.',reward:{xp:760,scrap:490,credits:910}},
 {level:22,name:'Medyk z Sektora C',epithet:'Ostatni sanitariusz zamkniętej placówki',hp:710,atk:[40,61],acc:24,dodge:19,armor:45,description:'Skażony ratownik w szczelnym skafandrze. Jego fiolki nie służą już do leczenia.',story:'Zawiasy drzwi ambulatorium jęczą. Medyk wyciąga zza pleców ciężki skalpel techniczny.',reward:{xp:820,scrap:530,credits:975}},
 {level:23,name:'Zdziczały Tropiciel',epithet:'Bestia z obozu badawczego',hp:790,atk:[44,65],acc:25,dodge:24,armor:35,description:'Szybka, zmutowana istota. Atakuje nagle i częściej unika ciosów niż osłania się pancerzem.',story:'Ciszę przerywa chrobot pazurów na betonie. Z ciemności wyskakuje zdeformowany drapieżnik.',reward:{xp:890,scrap:580,credits:1040}},
 {level:24,name:'Doktor Zarodników',epithet:'Eksperymentator bez skrupułów',hp:830,atk:[46,69],acc:28,dodge:19,armor:52,description:'Badacz, którego ciało przejęły obce zarodniki. Chemiczny osad na odzieży twardnieje jak pancerz.',story:'W szklarni laboratoryjnej ktoś mierzy twoje kroki. Wśród zarodników zapalają się zielone oczy.',reward:{xp:960,scrap:630,credits:1120}},
 {level:25,name:'Strażnik Zielonej Granicy',epithet:'Wojownik w pancerzu z odzysku',hp:910,atk:[48,73],acc:29,dodge:21,armor:57,description:'Były żołnierz, który podporządkował sobie przygranicznych szabrowników.',story:'Wśród toksycznych mokradeł słychać przeładowanie broni. Strażnik nie przepuszcza nikogo dalej.',reward:{xp:1050,scrap:690,credits:1220}},
 {level:26,name:'Nosiciel Zarazy',epithet:'Ofiara eksperymentu biologicznego',hp:1010,atk:[52,78],acc:27,dodge:20,armor:54,description:'Jego mięśnie pokrywa świecąca tkanka. Nie ma już ludzkich odruchów ani lęku.',story:'Ze zbiornika wydostaje się rozprysk zielonego płynu. Postać podnosi zdeformowane ręce.',reward:{xp:1150,scrap:750,credits:1340}},
 {level:27,name:'Dowódca Kwarantanny',epithet:'Egzekutor protokołu odcięcia',hp:1090,atk:[55,83],acc:34,dodge:24,armor:70,description:'Komendant zamkniętej stacji wojskowej. Ciężki kombinezon i broń maszynowa czynią go groźnym.',story:'Czerwona lampka nad śluzą rozbłyskuje. Dowódca daje ci ostatnią szansę odwrotu.',reward:{xp:1260,scrap:830,credits:1460}},
 {level:28,name:'Kryształowy Łowca',epithet:'Cień z reaktora anomalii',hp:1180,atk:[59,90],acc:34,dodge:28,armor:75,description:'Jego pancerz obrósł radioaktywnymi kryształami. Każdy ruch pozostawia ślad toksycznego pyłu.',story:'Pośród popękanych zbiorników rozbrzmiewa suchy trzask kryształów. Łowca rusza w twoją stronę.',reward:{xp:1380,scrap:920,credits:1610}},
 {level:29,name:'Tytan Kwarantanny',epithet:'Ostatni obrońca rdzenia',hp:1330,atk:[64,97],acc:33,dodge:18,armor:97,description:'Olbrzymi mutant w stalowym napierśniku. Jest powolny, ale potrafi przetrwać długie serie trafień.',story:'Za pękniętą pancerną ścianą rozlega się ciężki oddech. Tytan zagradza drogę do serca strefy.',reward:{xp:1520,scrap:1030,credits:1790}},
 {level:30,name:'Matka Skażenia',epithet:'Władczyni toksycznego gniazda · trzeci boss',hp:1790,atk:[73,110],acc:37,dodge:28,armor:108,description:'Centrum biologicznej anomalii, z której wyrosły żywe kolonie grzybni. Płaszcz zarodników chroni ją przed ogniem i stalą.',story:'W podziemnej komorze pulsują zielone pęcherze. Matka Skażenia otwiera oczy i cała strefa zaczyna drżeć.',reward:{xp:2600,scrap:1600,credits:2800},boss:true}
,

 // ROZDZIAŁ IV — MARTWY SEKTOR (poziomy 31–40). Trudność robocza, balans całości później.
 {level:31,name:'Strażnik Wewnętrznej Bramy',epithet:'Ostatni posterunek Martwego Sektora',hp:1880,atk:[78,114],acc:39,dodge:29,armor:102,description:'Weteran służby w podziemnych tunelach. Nie ufa już nikomu bez wojskowego identyfikatora.',story:'Śluza otwiera się z metalicznym hukiem. Żołnierz przy wejściu podnosi broń.',reward:{xp:2740,scrap:1680,credits:3000}},
 {level:32,name:'Weteran z Implantem',epithet:'Żołnierz z oka odzyskanego z laboratorium',hp:1990,atk:[81,119],acc:43,dodge:31,armor:111,description:'W jego ciele działają przedwojenne implanty bojowe, choć część z nich została naprawiona drutem i taśmą.',story:'Błysk sztucznego oka zdradza, że żołnierz analizuje twoją pozycję.',reward:{xp:2920,scrap:1790,credits:3200}},
 {level:33,name:'Łowca z Tunelu 8',epithet:'Snajper podziemnych korytarzy',hp:2120,atk:[85,126],acc:47,dodge:38,armor:103,description:'Wyjątkowo ruchliwy strzelec. Unika zwarcia, wykorzystuje ciemność i zrujnowane przejścia.',story:'W odległym końcu tunelu zapala się laserowy celownik. Łowca już wie, gdzie stoisz.',reward:{xp:3100,scrap:1910,credits:3420}},
 {level:34,name:'Tarczownik Protokołu',epithet:'Żywy mur w stalowej osłonie',hp:2310,atk:[88,130],acc:43,dodge:26,armor:136,description:'Ciężkozbrojna jednostka powołana do obrony laboratoryjnych śluz. Ma ograniczoną mobilność, ale wyjątkowy pancerz.',story:'Stalowe płyty ocierają się o siebie. Tarczownik zagradza przejście.',reward:{xp:3340,scrap:2080,credits:3700}},
 {level:35,name:'Medyk Czarnej Stacji',epithet:'Nadzorca zamkniętego laboratorium',hp:2450,atk:[94,138],acc:48,dodge:33,armor:122,description:'Wojskowy lekarz pilnuje zapasów substancji wykorzystywanych do eksperymentów na żołnierzach.',story:'W opuszczonym ambulatorium zapala się zimne światło. Ktoś sprawdza stan fiolek.',reward:{xp:3580,scrap:2230,credits:3960}},
 {level:36,name:'Jednostka Echo-6',epithet:'Prototypowy żołnierz syntetyczny',hp:2600,atk:[98,144],acc:49,dodge:36,armor:131,description:'Półmechaniczna jednostka o precyzyjnych odruchach. Działa nawet bez łączności z centralą.',story:'Z głębi hangaru dobiega szum serwomechanizmów. Niebieski wizjer kieruje się ku tobie.',reward:{xp:3840,scrap:2390,credits:4220}},
 {level:37,name:'Widmo Siódmego Piętra',epithet:'Zwiadowca o czerwonym wizjerze',hp:2730,atk:[104,151],acc:55,dodge:47,armor:121,description:'Zwiadowca elitarnych oddziałów. Zna wszystkie kanały serwisowe i błyskawicznie zmienia pozycję.',story:'Zgaszone światła ożywają czerwienią optycznego celownika. Wróg schodzi ze schodów.',reward:{xp:4110,scrap:2570,credits:4500}},
 {level:38,name:'Kolumna Żelaznego Serca',epithet:'Ulepszony egzekutor bojowy',hp:2990,atk:[109,161],acc:52,dodge:30,armor:161,description:'Wzmocnione kończyny i pancerz mechaniczny czynią z niego prawdziwą maszynę do przełamywania obrony.',story:'Z wnęki wyłania się masywna sylwetka. Hydraulika skrzypi pod ciężarem zbroi.',reward:{xp:4470,scrap:2830,credits:4950}},
 {level:39,name:'Komendant Ostatniej Warty',epithet:'Dowódca obrony kompleksu',hp:3240,atk:[118,172],acc:62,dodge:39,armor:172,description:'Dowodził oddziałami, które zniknęły wiele lat temu. Jego rozkazy nadal rozbrzmiewają w starych głośnikach.',story:'Głośnik odtwarza sygnał alarmowy. Komendant wychodzi z sali dowodzenia.',reward:{xp:4850,scrap:3110,credits:5450}},
 {level:40,name:'Strażnik Zero',epithet:'Pierwsza i ostatnia linia obrony · czwarty boss',hp:4260,atk:[133,192],acc:69,dodge:43,armor:204,description:'Najbardziej zaawansowany obrońca Martwego Sektora. Pancerz z odzysku i przedwojenny reaktor czynią go niemal niepowstrzymanym.',story:'Za szczelnymi wrotami budzi się olbrzymia maszyna. Błękitne rdzenie pancerza rozświetlają cały bunkier.',reward:{xp:8300,scrap:5100,credits:8950},boss:true},

 // ROZDZIAŁ V — RDZEŃ OTCHŁANI (poziomy 41–50). Najgłębsze szyby i serce dawnego reaktora.
 {level:41,name:'Wartownik Szybu Delta',epithet:'Straż przy wejściu do rdzenia',hp:4410,atk:[138,201],acc:70,dodge:44,armor:211,description:'Patroluje pierwsze szyby prowadzące do Rdzenia Otchłani. Zna każdy pomost, a każdy intruz staje się dla niego celem ćwiczebnym.',story:'Za wrotami serwisowymi słychać metaliczny zgrzyt. Z półmroku wychodzi wartownik w ciężkim pancerzu szybowym.',reward:{xp:8600,scrap:5300,credits:9300}},
 {level:42,name:'Technożerca',epithet:'Padlinożerca karmiący się energią rdzenia',hp:4680,atk:[144,208],acc:72,dodge:46,armor:220,description:'Żywi się tym, co zostało z ludzi i maszyn. Kradnie części, implanty i energię z uszkodzonych modułów reaktora.',story:'Wśród zwisających kabli rozlega się ochrypły syk. Coś wychodzi z kanału technicznego, ciągnąc za sobą przewody.',reward:{xp:9000,scrap:5560,credits:9750}},
 {level:43,name:'Operator Ciśnieniowy',epithet:'Pan zaworów i awaryjnych obejść',hp:4950,atk:[149,216],acc:74,dodge:45,armor:233,description:'Utrzymuje piekielne układy pod ciśnieniem. Każdy wyciek potrafi zamienić w broń, a każdy zawór w pułapkę.',story:'Z rur bucha para, a wskazówki manometrów drżą jak szalone. Ciężki operator odwraca się w twoją stronę z ogromnym kluczem.',reward:{xp:9450,scrap:5850,credits:10250}},
 {level:44,name:'Zwiadowca Iskier',epithet:'Błyskawiczny łowca z górnych pomostów',hp:5220,atk:[153,223],acc:79,dodge:55,armor:225,description:'Lekki, szybki i śmiertelnie precyzyjny. Porusza się po pomostach szybciej niż rozbłysk zwarcia.',story:'Nad głową przeskakują iskry, a w cieniu rusztowań miga czerwony wizjer. Zwiadowca już znalazł najlepszy kąt ataku.',reward:{xp:9950,scrap:6170,credits:10900}},
 {level:45,name:'Kapłan Reaktora',epithet:'Fanatyk służący pulsującemu rdzeniowi',hp:5560,atk:[159,232],acc:78,dodge:50,armor:244,description:'Dawno porzucił rozum dla kultu energii. Wierzy, że rdzeń przemawia, a jego rozkazy wypełnia bez mrugnięcia okiem.',story:'W komorze pełnej świec i przewodów ktoś unosi laskę zwieńczoną świetlistym rdzeniem. W blasku cyjanu otwierają się martwe oczy kapłana.',reward:{xp:10550,scrap:6540,credits:11650}},
 {level:46,name:'Analityk Rdzenia',epithet:'Strażnik danych i błędów systemu',hp:5930,atk:[165,241],acc:82,dodge:53,armor:256,description:'Pół człowiek, pół zimny algorytm. Analizuje ruch, przewiduje słabości i eliminuje zagrożenia z kliniczną precyzją.',story:'Na ścianach zapalają się panele diagnostyczne. Z ich blasku wyłania się twarz rozcięta implantami i zimnym spojrzeniem.',reward:{xp:11250,scrap:6960,credits:12550}},
 {level:47,name:'Młot Otchłani',epithet:'Egzekutor najgłębszych komór',hp:6410,atk:[171,250],acc:81,dodge:46,armor:284,description:'Olbrzym wyznaczony do łamania wszystkiego, co dostało się zbyt blisko jądra kompleksu. Jego młot kończy większość walk jednym wejściem.',story:'Grube wrota rozstępują się powoli. W ich świetle staje masywna sylwetka, a metalowy młot opada na posadzkę z hukiem.',reward:{xp:12100,scrap:7440,credits:13650}},
 {level:48,name:'Nosiciel Czarnego Łuku',epithet:'Skażony anomalią wewnętrznego pierścienia',hp:6980,atk:[178,260],acc:84,dodge:57,armor:279,description:'Anomalia wypaliła w nim wszystko poza gniewem. Ciemna energia rozchodzi się po pancerzu jak pęknięcia po szkle.',story:'Powietrze drży, a nad komorą otwiera się czarny wir. Z jego wnętrza schodzi istota opleciona ciemnymi wyładowaniami.',reward:{xp:12850,scrap:7980,credits:14900}},
 {level:49,name:'Arcywartownik Rdzenia',epithet:'Ostatni dowódca przed tronem',hp:7580,atk:[186,272],acc:89,dodge:60,armor:302,description:'Najdoskonalszy strażnik, jaki przetrwał w głębi obiektu. Dowodził obroną jeszcze przed upadkiem świata i nie uznał, że wojna się skończyła.',story:'Po obu stronach korytarza rozpalają się sygnały alarmowe. Z komory dowodzenia wychodzi arcywartownik z bronią gotową do strzału.',reward:{xp:13850,scrap:8650,credits:16450}},
 {level:50,name:'Serce Otchłani',epithet:'Suweren najgłębszego reaktora · piąty boss',hp:9800,atk:[205,305],acc:95,dodge:62,armor:348,description:'To nie tylko strażnik — to władca zrośnięty z energią reaktora. Jego ciało i rdzeń kompleksu działają jak jeden organizm.',story:'W najgłębszej komorze otwiera się pierścień światła. Z wnętrza rdzenia podnosi się istota, której puls wyznacza rytm całego obiektu.',reward:{xp:22000,scrap:13500,credits:24500},boss:true},

];
let arenaArchivePage=0,arenaArchiveFilter='all',arenaArchiveOpen=true,arenaHelpOpen=false;
function arena24Reward(stage,a){
 if(arenaTestMode)return '<div class="arena-note arena-reward-preview">Próba bez nagród i zapisu postępu</div>';
 const repeat=Number(a.victories[stage.level])>0;
 const value=n=>Math.round(n*(repeat ? 0.25 : 1));
 const {xp,scrap,credits}=stage.reward;
 return `<div class="arena-note arena-reward-preview"><strong>${repeat?'Nagroda za ponowne zwycięstwo (25%)':'Nagroda za pierwsze zwycięstwo'}</strong>
 <span class="a24-xp">+${value(xp)} PD</span>
 <span><img src="./assets/ui/resources/scrap.webp" alt="">+${value(scrap)} złomu</span>
 <span><img src="./assets/ui/resources/credits.webp" alt="">+${value(credits)} kredytów</span>
 ${stage.boss?'<small>'+(repeat?'Jednorazowy przedmiot już zdobyty':'Epicki przedmiot za pierwsze zwycięstwo')+'</small>':''}</div>`;
}
function arena24Archive(history){
 const filtered=history.map((entry,index)=>({entry,index})).filter(({entry})=>arenaArchiveFilter==='all'||arenaOutcome(entry)===arenaArchiveFilter);
 const pages=Math.ceil(filtered.length/10);
 arenaArchivePage=Math.max(0,Math.min(arenaArchivePage,pages-1));
 const start=arenaArchivePage*10;
 return `<section class="arena-reports-area" id="arena24-archive">
 <button class="a24-toggle" data-arena-toggle="history" aria-expanded="${arenaArchiveOpen}">Historia starć <small>${history.length} / 40 · ${arenaArchiveOpen?'Zwiń ▴':'Rozwiń ▾'}</small></button>
 ${arenaArchiveOpen?`<nav class="a24-filters" aria-label="Filtr wyników">${Object.entries({all:'Wszystkie',win:'Zwycięstwa',loss:'Porażki',draw:'Remisy'}).map(([id,label])=>`<button data-arena-filter="${id}" aria-pressed="${arenaArchiveFilter===id}">${label}</button>`).join('')}</nav>
 ${filtered.slice(start,start+10).map(({entry:e,index})=>{
 const n=damageReportStats(e).rounds;
 return `<div class="a24-row"><div class="a244-opponent">${Number.isInteger(e.stage)&&e.stage>=1&&e.stage<=ARENA_STAGES.length?`<img loading="lazy" src="${arenaArt(e.stage)}" alt="">`:''}<div><strong class="${arenaOutcomeClass(e)}">${arenaOutcomeLabel(e)}</strong> · Etap ${e.stage} — ${escape(e.name)}<small>${escape(e.at)}${arenaOutcome(e)==='draw'&&n===15?' · Limit 15 rund':n?' · '+n+(n===1?' runda':n<=4?' rundy':' rund'):''}</small></div></div>
 <span>${e.won?`+${Number(e.xp)||0} PD · +${Number(e.scrap)||0} złomu · +${Number(e.credits)||0} kredytów${e.rewardItem?' · Łup bossa':''}`:'Bez nagród'}</span>
 <button data-arena-report="${index}">Zobacz raport</button></div>`;
 }).join('')||'<p>Brak takich wyników w zapisanej historii.</p>'}
 ${pages>1?`<nav class="a24-pages"><button data-arena-page="${arenaArchivePage-1}" ${arenaArchivePage===0?'disabled':''}>Poprzednia</button> Strona ${arenaArchivePage+1} z ${pages} <button data-arena-page="${arenaArchivePage+1}" ${arenaArchivePage===pages-1?'disabled':''}>Następna</button></nav>`:''}`:''}</section>`;
}
let arenaSelected=1,arenaReportOpen=null,arenaChapter=0,arenaTestMode=false,arenaTestReport=null;
function arenaData(){
 if(!state.arena||typeof state.arena!=='object'||Array.isArray(state.arena))state.arena={};
 const a=state.arena;
 if(!Number.isInteger(a.highest)||a.highest<0)a.highest=0;
 a.highest=Math.min(ARENA_STAGES.length,a.highest);
 if(!a.attempts||typeof a.attempts!=='object'||Array.isArray(a.attempts))a.attempts={};
 if(!a.victories||typeof a.victories!=='object'||Array.isArray(a.victories))a.victories={};
 if(!Array.isArray(a.history))a.history=[];
 // Starsze zapisy nie przechowywały sum porażek/remisów. Migrujemy wyłącznie
 // wyniki z zachowanych raportów; nie wymyślamy wyniku dawniej usuniętych walk.
 if(!a.losses||typeof a.losses!=='object'||Array.isArray(a.losses)){
  a.losses={};for(const r of a.history)if(arenaOutcome(r)==='loss')a.losses[r.stage]=(Number(a.losses[r.stage])||0)+1;
 }
 if(!a.draws||typeof a.draws!=='object'||Array.isArray(a.draws)){
  a.draws={};for(const r of a.history)if(arenaOutcome(r)==='draw')a.draws[r.stage]=(Number(a.draws[r.stage])||0)+1;
 }
 if(a.history.length>40)a.history=a.history.slice(0,40);
 return a;
}
function arenaArt(level){return `./assets/enemies/starcia-${String(level).padStart(2,'0')}.webp?v=0.1.61`}
function arenaEnemy(stage){return {name:stage.name,hp:stage.hp,atk:stage.atk,acc:stage.acc,dodge:stage.dodge,armor:stage.armor}}
// Starcia: zwycięstwo = wróg pokonany; porażka = bohater pokonany;
// remis = po piętnastu rundach obaj nadal żyją. Działa również dla starszych raportów.
function arenaOutcome(entry){
 if(entry?.won===true)return 'win';
 if(Number.isFinite(entry?.heroHp)&&Number.isFinite(entry?.enemyHp)&&entry.heroHp>0&&entry.enemyHp>0)return 'draw';
 return 'loss';
}
function arenaOutcomeLabel(entry){return ({win:'ZWYCIĘSTWO',draw:'REMIS',loss:'PORAŻKA'})[arenaOutcome(entry)]}
function arenaOutcomeClass(entry){return ({win:'good',draw:'arena-draw-text',loss:'bad'})[arenaOutcome(entry)]}
function arenaOutcomeSymbol(entry){return ({win:'✓',draw:'=',loss:'✕'})[arenaOutcome(entry)]}
function arenaReview244(entry,stats){
 const outcome=arenaOutcome(entry);
 const {rounds,hero,legacy}=stats;
 const attacks=entry.battleProfile?.hero?.attacks;
 if(outcome==='win'){
  if(legacy||!Number.isInteger(attacks)||!Number.isInteger(rounds)||rounds<1||!Number.isInteger(hero.attempts))return '';
  const used=hero.attempts-(rounds-1)*attacks;
  if(used<1||used>=attacks)return '';
  return `<p>W ${rounds===1?'pierwszej':'ostatniej'} rundzie wykonano ${used} z ${attacks} możliwych ataków. Po pokonaniu przeciwnika seria się zakończyła. Niewykorzystane ataki nie liczą się jako chybienia.</p>`;
 }
 const start=entry.enemyMaxHp??entry.battleProfile?.enemy?.hp;
 const left=entry.enemyHp;
 const knownHp=Number.isFinite(start)&&start>0&&Number.isFinite(left)&&left>0&&left<=start;
 const accuracy=!legacy&&Number.isInteger(hero.attempts)&&hero.attempts>0&&Number.isInteger(hero.hits)&&hero.hits>=0&&hero.hits<=hero.attempts?hero.hits/hero.attempts:null;
 const facts=[];
 if(knownHp)facts.push('Przeciwnik stracił '+((start-left)*100/start).toLocaleString('pl-PL',{maximumFractionDigits:1})+'% PŻ');
 if(rounds>0&&rounds<=15)facts.push('Rundy '+rounds+'/15');
 if(accuracy!==null)facts.push('Skuteczność '+Math.round(accuracy*100)+'%');
 if(!facts.length)return '';
 let hint='';
 if(accuracy!==null&&hero.attempts>=5&&accuracy<.5)hint='Mniej niż połowa ataków trafiła w cel. Wypróbuj zestaw z większą celnością.';
 else if(outcome==='draw')hint='Udało Ci się przetrwać wszystkie rundy. Spróbuj zwiększyć obrażenia na rundę, żeby pokonać przeciwnika przed upływem limitu.';
 else if(knownHp&&left/start<=.1)hint='Przeciwnikowi zostało najwyżej 10% PŻ. Spróbuj zwiększyć obrażenia, żeby zakończyć walkę wcześniej.';
 else if(!legacy&&rounds>0&&rounds<15&&entry.heroHp===0)hint='Twoja postać poległa przed limitem rund. Sprawdź, czy większy pancerz lub więcej PŻ pozwolą przetrwać kolejną rundę.';
 return `<section class="a244-review"><strong>Analiza starcia</strong><div>${facts.join(' · ')}</div>${hint?'<p>'+hint+'</p>':''}</section>`;
}
function arenaOutcomeReason(entry){
 const outcome=arenaOutcome(entry);
 if(outcome==='draw')return 'Upłynął limit 15 rund, a obaj walczący nadal mają PŻ. Remis nie odblokowuje kolejnego etapu ani nie daje nagród.';
 if(outcome==='win')return 'Przeciwnik stracił wszystkie PŻ. Starcie zakończyło się zwycięstwem.';
 return 'Twoja postać straciła wszystkie PŻ, zanim zdołała pokonać przeciwnika.';
}
function startArenaFight(number){
 if(state.mission){message="Nie można rozpocząć starcia podczas wyprawy.";render();return;}
 const stage=ARENA_STAGES.find(s=>s.level===number),progress=arenaData();
 if(!stage||!state.created||(!arenaTestMode&&number>Math.min(ARENA_STAGES.length,progress.highest+1)))return;
 if(!confirm(`${arenaTestMode?'TEST · bez nagród i zapisu postępu\n\n':''}Etap ${number}/${ARENA_STAGES.length}: ${stage.name}${stage.boss?' (BOSS)':''}\n\nWalka trwa maksymalnie 15 rund. Zwyciężysz, jeśli pokonasz przeciwnika. Jeśli po 15 rundach obie strony nadal żyją, nastąpi REMIS: bez nagród i odblokowania kolejnego etapu.\n\nRozpocząć starcie?`))return;
 const result=fight(arenaEnemy(stage),{recordRounds:true,combat060:true,maxRounds:15,arena51:true});
 result.combatEngine='060-pve-unified';
 // Profil taktyczny jest pochodną bazowych statystyk wroga; nie zmienia walki.
 result.battleProfile.enemy.attributes=arenaEnemyAttributes(stage);
 if(arenaTestMode){
  // Próba testowa nie zapisuje postępu, statystyk ani nagród do stanu gry.
  arenaTestReport={stage:number,name:stage.name,boss:!!stage.boss,won:result.won,firstWin:false,at:new Date().toLocaleString('pl-PL'),xp:0,scrap:0,credits:0,levels:0,rewardItem:null,testOnly:true,...result};
  arenaSelected=number;arenaChapter=Math.ceil(number/10);arenaReportOpen=-1;
  message='';render();return;
 }

 const firstWin=result.won&&!(Number(progress.victories[number])>0);
 const multiplier=result.won?(firstWin?1:.25):0;
 const xp=Math.round(stage.reward.xp*multiplier),scrap=Math.round(stage.reward.scrap*multiplier),credits=Math.round(stage.reward.credits*multiplier);
 progress.attempts[number]=(Number(progress.attempts[number])||0)+1;
 if(result.won){
  progress.victories[number]=(Number(progress.victories[number])||0)+1;
  // Rozdział odblokowuje się wyłącznie po ukończeniu poprzedniego etapu.
  if(number===progress.highest+1)progress.highest=number;
 }
 state.xp+=xp;state.scrap+=scrap;state.credits+=credits;
 if(firstWin)storyUnlockFromArena(number);
 // Zwycięstwa odkrywają kolejne wpisy Kroniki; nie odblokowują całego świata.
 state.battles++;if(result.won)state.wins++;
 if(result.won)gainCompanionXp(firstWin?Math.min(20,5+Math.floor(number/4)):Math.max(1,Math.floor(Math.min(20,5+Math.floor(number/4))*.25)));
 const levels=result.won?levelUp():0;
 let rewardItem=null;
 if(firstWin&&stage.boss){
   const wonItem={uid:'arena-boss-'+number+'-'+Date.now()+'-'+Math.floor(Math.random()*100000),id:number===50?'sentinel':number===40?'exosuit':number===30?'hazmat':number===20?'military':'vest',rarity:3,prefix:number===50?'armor_iron':number===40?'armor_iron':number===30?'armor_resistant':number===20?'armor_plated':'armor_reinforced',suffix:'armor_survivor',upgrade:0,locked:true};
   const awarded=prepare060Award(wonItem);
   Object.assign(wonItem,awarded);
   state.inventory.push(wonItem);
   rewardItem=lootRecord210(wonItem);
 }
 const entry={stage:number,name:stage.name,boss:!!stage.boss,won:result.won,firstWin,at:new Date().toLocaleString('pl-PL'),xp,scrap,credits,levels,rewardItem,...result};
 const outcome=arenaOutcome(entry);
 if(outcome==='loss')progress.losses[number]=(Number(progress.losses[number])||0)+1;
 if(outcome==='draw')progress.draws[number]=(Number(progress.draws[number])||0)+1;
 arenaArchivePage=0;arenaArchiveFilter="all";progress.history.unshift(entry);progress.history=progress.history.slice(0,40);
 arenaSelected=number;arenaChapter=Math.ceil(number/10);arenaReportOpen=0;
 message=''; // Wynik oglądamy od razu na osobnym ekranie raportu, bez komunikatu nad planszą.
 save();render();
}
function arenaHpLabel(value,max){
 if(!Number.isFinite(value))return '—';
 return `${Math.max(0,Math.round(value))}${Number.isFinite(max)?' / '+Math.round(max):' / ?'}`;
}
function arenaHpBar(value,max,enemy=false){
 if(!Number.isFinite(value)||!Number.isFinite(max)||max<=0)return '';
 const pct=Math.max(0,Math.min(100,value/max*100));
 return `<div class="arena-health-track" role="progressbar" aria-valuemin="0" aria-valuemax="${Math.round(max)}" aria-valuenow="${Math.round(Math.max(0,value))}"><span class="${enemy?'is-enemy':'is-hero'}" style="width:${pct}%"></span></div>`;
}
function arenaEnemyAttributes(stage){
 // Wrogowie nie używają sześciu atrybutów bohatera w aktualnym silniku.
 // To jawnie orientacyjny profil taktyczny, wyliczony z ich prawdziwych
 // obrażeń, celności, uniku i PŻ; nie nakładamy ukrytych bonusów do walki.
 const avg=((Number(stage.atk?.[0])||0)+(Number(stage.atk?.[1])||0))/2;
 return {
  str:Math.round(avg*.65), dex:Math.round(stage.dodge*1.25),
  end:Math.round(stage.hp/20), per:Math.round(stage.acc*1.3),
  int:null,cha:null
 };
}
function arenaCombatProfiles(entry,portraits=false){
 const p=entry?.battleProfile;
 if(!p?.hero||!p?.enemy)return portraits?'': '<p>W tym raporcie brakuje statystyk sprzed walki.</p>';
 const hero=p.hero,foe=p.enemy;
 const hasHeroDamage=Array.isArray(hero.weapons)&&hero.weapons.length>0&&hero.weapons.every(w=>Number.isFinite(w.low)&&Number.isFinite(w.high));
 const heroLow=hasHeroDamage?hero.weapons.reduce((sum,w)=>sum+w.low,0):null;
 const heroHigh=hasHeroDamage?hero.weapons.reduce((sum,w)=>sum+w.high,0):null;
 const heroDmg=hasHeroDamage?`${heroLow}–${heroHigh}`:'Brak danych';
 const foeLow=Number(foe.attackMin),foeHigh=Number(foe.attackMax);
 const foeDmg=Number.isFinite(foeLow)&&Number.isFinite(foeHigh)?`${foeLow}–${foeHigh}`:'—';
 // Porównujemy liczby z historycznego zapisu, nie z aktualnego stanu postaci.
 // Dla zakresów mocy porównujemy średnie; przy brakujących wartościach nie kolorujemy.
 const rows=[
  ['PŻ na początku',hero.hp,foe.hp,'main'],
  ['Pancerz',hero.armor,foe.armor,'main'],
  ['Unik',hero.dodge,foe.dodge,'main'],
  ['Celność',hero.accuracy,foe.accuracy,'main'],
  ['Ataki w rundzie',hero.attacks,1,'main'],
  ['Obrażenia / rundę (potencjalne)',heroDmg,foeDmg,'main',hasHeroDamage?(heroLow+heroHigh)/2:null,Number.isFinite(foeLow)&&Number.isFinite(foeHigh)?(foeLow+foeHigh)/2:null],
 ];
 const compare=(ours,theirs)=>{
  if(!Number.isFinite(ours)||!Number.isFinite(theirs))return ['arena-stat-neutral','arena-stat-neutral'];
  if(ours===theirs)return ['arena-stat-even','arena-stat-even'];
  return ours>theirs?['arena-stat-better','arena-stat-worse']:['arena-stat-worse','arena-stat-better'];
 };
 const portraitOrigin=['scout','fighter','tech'].includes(hero.origin)?hero.origin:null;
 const heroPortrait=portraitOrigin?`<img src="${characterPortrait(portraitOrigin,hero.gender||state.gender)}" alt="Portret: ${escape(hero.name)}" loading="eager">`:`<div class="arena-portrait-unknown" aria-label="Portret postaci niedostępny w starszym raporcie">?</div>`;
 const enemyPortrait=ARENA_STAGES.some(x=>x.level===entry.stage)?`<img src="${arenaArt(entry.stage)}" alt="Portret: ${escape(foe.name)}" loading="eager">`:`<div class="arena-portrait-unknown">?</div>`;
 if(portraits)return ` <div class="arena-fighter-portraits"><div class="arena-fighter-portrait is-hero">${heroPortrait}<strong>${escape(hero.name)}</strong><small>Twoja postać · Poziom ${hero.level}</small></div><span class="arena-fighter-versus">VS</span><div class="arena-fighter-portrait is-enemy">${enemyPortrait}<strong>${escape(foe.name)}</strong><small>${entry.boss?'Boss':'Przeciwnik'} · Etap ${entry.stage}</small></div></div>`;
 return `<section class="arena-combat-profile"><h4>Statystyki przed walką</h4>
 <div class="arena-combat-table-wrap"><table class="arena-combat-table arena-comparison-expanded"><thead><tr><th scope="col">Parametr</th><th scope="col">${escape(hero.name)}</th><th scope="col">${escape(foe.name)}</th></tr></thead><tbody>${rows.map(([label,h,f,group,overrideH,overrideF],i)=>{const hNumber=overrideH!==undefined?overrideH:(typeof h==='number'?h:null),fNumber=overrideF!==undefined?overrideF:(typeof f==='number'?f:null);const [hc,fc]=compare(hNumber,fNumber);return `<tr class="${group==='attr'?'arena-attribute-row':''} ${i===6?'arena-attribute-start':''}"><th scope="row">${escape(label)}</th><td class="${hc}">${escape(String(h))}</td><td class="${fc}">${escape(String(f))}</td></tr>`}).join('')}</tbody></table></div>
 <p class="arena-profile-explainer">Zakres obrażeń zakłada trafienie wszystkimi atakami przed uwzględnieniem pancerza i trafień krytycznych. Procent przy broni oznacza jej moc w danej ręce.</p>
 <div class="arena-profile-weapons"><strong>Uzbrojenie bohatera w chwili starcia:</strong> ${arenaWeaponSummary(hero.weapons)}<div><strong>Przeciwnik:</strong> jeden atak ${foeDmg} obrażeń bazowych na rundę.</div></div></section>`;
}

// Grupujemy historyczne migawki ataków wyłącznie w widoku raportu.
// Nigdy nie łączymy różnych rąk ani różnych zakresów obrażeń.
function arenaWeaponSummary(weapons){
 if(!Array.isArray(weapons)||!weapons.length)return 'Brak danych o uzbrojeniu.';
 const groups=new Map();
 for(const w of weapons){
  const key=JSON.stringify([w.name,w.hand,w.power,w.low,w.high]);
  const found=groups.get(key);
  if(found)found.count++;
  else groups.set(key,{...w,count:1});
 }
 return [...groups.values()].map(w=>`${escape(w.name||'Broń')} (${w.hand==='right'?'prawa':'lewa'} ręka, ${escape(String(w.power))}%${Number.isFinite(w.low)&&Number.isFinite(w.high)?`, ${w.low}–${w.high} obr.`:''}, ${w.count} ${w.count===1?'atak':(w.count>=2&&w.count<=4?'ataki':'ataków')})`).join(' · ');
}
function arenaRoundReview(entry){
 if(!Array.isArray(entry?.roundHistory)||!entry.roundHistory.length)return `<div class="arena-report-legacy"><strong>Przebieg rund</strong><p>Ten zapis pochodzi ze starszej wersji, dlatego nie zawiera PŻ po każdej rundzie. Przebieg starszych walk nie zawiera zapisu poszczególnych rund.</p></div>`;
 return `<section class="arena-round-review"><div class="arena-battle-section-title"><h4>Przebieg starcia</h4></div><div class="arena-rounds-list">${entry.roundHistory.map((r,i)=>`<details class="arena-round-card"><summary><span class="arena-round-number">RUNDA ${r.number}</span><span class="arena-round-damage">Zadane ${r.heroDamage} · Otrzymane ${r.enemyDamage}</span><span class="arena-round-expand">Szczegóły</span></summary><div class="arena-round-card-body"><div class="arena-round-hp-grid"><div><span>Twoje PŻ</span><strong>${arenaHpLabel(r.heroHp,entry.heroMaxHp)}</strong>${arenaHpBar(r.heroHp,entry.heroMaxHp)}</div><div><span>PŻ przeciwnika</span><strong>${arenaHpLabel(r.enemyHp,entry.enemyMaxHp)}</strong>${arenaHpBar(r.enemyHp,entry.enemyMaxHp,true)}</div></div><div class="arena-round-events">${(r.events||[]).map(line=>{const event=String(line),critical=/KRYTYCZNE|krytyczne|krytyczny|krytyk/i.test(event),hit=/Zadajesz|Przeciwnik chybia/.test(event);return `<p class="${hit?'is-hero':'is-enemy'}${critical?' is-critical':''}">${escape(event.replace(/^Runda \d+:\s*/,''))}</p>`}).join('')||'<p>W tej rundzie nie zarejestrowano zdarzeń.</p>'}</div></div></details>`).join('')}</div></section>`;
}
function arenaBattleReport(entry,index=0){
 const stats=damageReportStats(entry);
 const maxHero=entry.heroMaxHp??entry.battleProfile?.hero?.hp;
 const maxEnemy=entry.enemyMaxHp??entry.battleProfile?.enemy?.hp??ARENA_STAGES.find(s=>s.level===entry.stage)?.hp;
 return `<div class="arena-report"><div class="arena-report-header"><div><span class="tag">RAPORT · ETAP ${entry.stage}</span><h3 class="${arenaOutcomeClass(entry)}">${arenaOutcomeLabel(entry)} — ${escape(entry.name)}</h3><p class="small muted">${escape(entry.at)} · ${entry.boss?'BOSS':'Przeciwnik'} · ${stats.rounds} ${stats.rounds===1?'runda':stats.rounds>=2&&stats.rounds<=4?'rundy':'rund'}</p></div></div>
 ${entry.transport51?'<p class="small muted">Transport · '+escape(entry.transport51.name)+' · '+escape(entry.transport51.label)+'</p>':''}
 ${arenaCombatProfiles(entry,true)}
 <section class="arena-battle-finale"><div class="arena-outcome-reason is-${arenaOutcome(entry)}"><strong>${arenaOutcomeLabel(entry)} · Powód zakończenia</strong><p>${arenaOutcomeReason(entry)}</p><div class="arena-final-hp"><div><span>${escape(entry.battleProfile?.hero?.name||'Postać')} · PŻ po walce</span><strong>${arenaHpLabel(entry.heroHp,maxHero)}</strong>${arenaHpBar(entry.heroHp,maxHero)}</div><div><span>${escape(entry.name)} · PŻ po walce</span><strong>${arenaHpLabel(entry.enemyHp,maxEnemy)}</strong>${arenaHpBar(entry.enemyHp,maxEnemy,true)}</div></div></div></section>
 ${entry.testOnly||arenaOutcome(entry)!=='win'?'<p class="arena24-empty">'+(entry.testOnly?'Próba testowa bez nagród':'Brak nagród')+'</p>':` <div class="arena-report-reward"><strong>Nagrody:</strong> +${entry.xp} PD · +${entry.scrap} złomu · +${entry.credits} kredytów${entry.levels?' · Awans: '+entry.levels:''}${entry.rewardItem?`<div class="arena-special-loot">★ Łup bossa: ${lootDetailButton(entry.rewardItem)} ${lootDetailName(entry.rewardItem)}</div>`:''}</div>`}
 ${arenaReview244(entry,stats)}
 ${damageReportPanel(entry,true)}
 ${arenaCombatProfiles(entry)}
 ${arenaRoundReview(entry)}
 </div>`;
}
// ASHEN v0.4.5.1 — Laboratorium: symulacje tego samego lokalnego silnika PvE.
// Nigdy nie zmienia `state`, nie wywołuje save() i nie rejestruje nagród.
let combatLabCount=100,combatLabEnemy='scavenger',combatLabRounds=10,combatLabResults=null;
const COMBAT_LAB_FOES={
 scavenger:{label:'Włóczęga (etap 1)',stage:1},
 boss:{label:'Boss początkowy (etap 10)',stage:10},
 veteran:{label:'Boss zaawansowany (etap 20)',stage:20}
};
function combatLabSnapshot(){
 const a={...attrs()},d={...heroDefense()},attacks=heroAttacks().map(w=>({...w,weapon:{...w.weapon}}));
 const knife=statsOf({id:'knife',rarity:0});
 return {attributes:a,defense:d,current:attacks,reference:[{weapon:{...knife},hand:state.dominantHand,power:1}]};
}
function combatLabRandom(seed){
 let x=(seed>>>0)||1;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
}
function combatLabRun(){
 if(!state.created)return;
 const preset=COMBAT_LAB_FOES[combatLabEnemy]||COMBAT_LAB_FOES.scavenger;
 const stage=ARENA_STAGES.find(s=>s.level===preset.stage);
 if(!stage)return;
 const snapshots=combatLabSnapshot(),n=combatLabCount,maxRounds=combatLabRounds;
 const enemy=arenaEnemy(stage);
 const init=()=>({wins:0,draws:0,losses:0,rounds:0,attacks:0,hits:0,damage:0,taken:0,heroHpLeft:0,enemyHpLeft:0,roundLimitDraws:0});
 const current=init(),reference=init();
 const accumulate=(target,result)=>{
   if(result.won)target.wins++;
   else if(result.heroHp>0&&result.enemyHp>0)target.draws++;
   else target.losses++;
   const d=result.damageSummary;
   target.rounds+=d.rounds;target.attacks+=d.hero.attempts;target.hits+=d.hero.hits;
   target.damage+=d.hero.damage;target.taken+=d.foe.damage;
   target.heroHpLeft+=result.heroHp;target.enemyHpLeft+=result.enemyHp;
   if(result.heroHp>0&&result.enemyHp>0&&d.rounds>=maxRounds)target.roundLimitDraws++;
 };
 // Te same ziarna RNG dla pary prób, bez zmiany globalnego Math.random.
 for(let i=0;i<n;i++){
   const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
   accumulate(current,fight(enemy,{testSnapshot:{attributes:snapshots.attributes,defense:snapshots.defense,attacks:snapshots.current},testRandom:combatLabRandom(seed),testMaxRounds:maxRounds}));
   accumulate(reference,fight(enemy,{testSnapshot:{attributes:snapshots.attributes,defense:snapshots.defense,attacks:snapshots.reference},testRandom:combatLabRandom(seed),testMaxRounds:maxRounds}));
 }
 combatLabResults={n,maxRounds,enemyHp:enemy.hp,heroHp:snapshots.defense.hp,enemy:preset.label,at:new Date().toLocaleTimeString('pl-PL'),current,reference,
 currentWeapons:snapshots.current.map(a=>a.weapon.name).join(' + '),referenceWeapon:snapshots.reference[0].weapon.name};
 render();
}
function combatLabHtml(){
 const lab=combatLabResults;
 const fmt=(value,digits=1)=>Number(value).toFixed(digits).replace('.',',');
 const summary=(m,n)=>({wins:`${fmt(100*m.wins/n)}%`,
 accuracy:m.attacks?`${fmt(100*m.hits/m.attacks)}%`:'—',
 avgDamage:fmt(m.damage/n),avgTaken:fmt(m.taken/n),
 avgDamageRound:fmt(m.damage/m.rounds),avgTakenRound:fmt(m.taken/m.rounds),
 heroHpLeft:fmt(m.heroHpLeft/n),enemyHpLeft:fmt(m.enemyHpLeft/n),
 rounds:fmt(m.rounds/n,2),draws:m.draws,losses:m.losses,roundLimitDraws:m.roundLimitDraws});
 const a=lab?summary(lab.current,lab.n):null,b=lab?summary(lab.reference,lab.n):null;
 const rows=lab?[
 ['Wygrane',a.wins,b.wins],['Remisy',a.draws,b.draws],['Porażki',a.losses,b.losses],
 ['Remisy przez limit rund',a.roundLimitDraws,b.roundLimitDraws],
 ['Celność (trafienia / próby)',a.accuracy,b.accuracy],
 ['Średnie zadane obrażenia na walkę',a.avgDamage,b.avgDamage],
 ['Średnie otrzymane obrażenia na walkę',a.avgTaken,b.avgTaken],
 ['Średnie zadane obrażenia na rundę',a.avgDamageRound,b.avgDamageRound],
 ['Średnie otrzymane obrażenia na rundę',a.avgTakenRound,b.avgTakenRound],
 ['Średnie pozostałe PŻ postaci',a.heroHpLeft,b.heroHpLeft],
 ['Średnie pozostałe PŻ przeciwnika',a.enemyHpLeft,b.enemyHpLeft],
 ['Średnia liczba rund',a.rounds,b.rounds]
 ]:[];
 return `<details class="combat-lab" ${lab?'open':''}><summary>🧪 Laboratorium walk · test statystyczny bez nagród</summary>
 <div class="combat-lab-content"><p class="muted">Testuje prawdziwy silnik <strong>Starć PvE</strong> na stałym przeciwniku. Porównuje obecne wyposażenie bojowe ze zwykłym nożem przy takich samych atrybutach i pancerzu. Limit rund zmienia się <strong>tylko w Laboratorium</strong>, nie w prawdziwych Starciach ani Ekspedycjach.</p>
 <div class="combat-lab-config"><label>Przeciwnik testowy<select id="combat-lab-enemy">${Object.entries(COMBAT_LAB_FOES).map(([id,v])=>`<option value="${id}" ${combatLabEnemy===id?'selected':''}>${escape(v.label)}</option>`).join('')}</select></label>
 <label>Liczba symulacji<select id="combat-lab-count">${[10,100,1000].map(n=>`<option value="${n}" ${combatLabCount===n?'selected':''}>${n} walk</option>`).join('')}</select></label>
 <label>Maksymalna liczba rund<select id="combat-lab-rounds">${[10,15,20].map(n=>`<option value="${n}" ${combatLabRounds===n?'selected':''}>${n} rund</option>`).join('')}</select></label>
 <button class="primary" data-combat-lab-run="1">▶ Uruchom porównanie</button></div>
 ${lab?`<div class="combat-lab-outcome"><strong>Wyniki · ${lab.n} prób na zestaw · ${escape(lab.enemy)} · limit ${lab.maxRounds} rund</strong><small>Godzina testu: ${escape(lab.at)}</small></div>
 <div class="combat-lab-vitals"><span><strong>Startowe PŻ postaci:</strong> ${lab.heroHp}</span><span><strong>Startowe PŻ przeciwnika:</strong> ${lab.enemyHp}</span></div>
 <div class="combat-lab-table-wrap"><table><thead><tr><th>Parametr</th><th>Twoje wyposażenie</th><th>Zwykły nóż</th></tr></thead><tbody>
 ${rows.map(([label,x,y])=>`<tr><th>${escape(String(label))}</th><td>${escape(String(x))}</td><td>${escape(String(y))}</td></tr>`).join('')}
 </tbody></table></div><p class="small muted"><strong>Aktualna broń:</strong> ${escape(lab.currentWeapons)} · <strong>Wariant testowy:</strong> ${escape(lab.referenceWeapon)}.</p>
 <p class="small muted">Wartości pozostałych PŻ to średnie ze wszystkich symulacji. „Remis przez limit rund” oznacza, że obie strony przeżyły do końca wybranego limitu. Obrażenia na rundę to suma obrażeń podzielona przez łączną liczbę rozegranych rund.</p>`:'<p class="small muted">Wybierz przeciwnika, liczbę prób i limit rund, a następnie uruchom symulację.</p>'}
 <p class="small muted">Prawdziwe Starcia trwają maksymalnie 15 rund. Laboratorium nie przyznaje XP, surowców, przedmiotów ani postępu; nie zużywa energii. Wyniki są tylko w pamięci strony. Ekspedycje frakcyjne korzystają z osobnego silnika serwerowego.</p></div></details>`;
}

// ASHEN v0.4.6.1 — eksperymentalne uzbrojenie, wyłącznie w Laboratorium.
// Używa produkcyjnego fight() na kopiach danych. Żadne rezultaty nie trafiają do save().
const WEAPON_LAB_MODELS=[{"id":"pipe","name":"Żelazna rura","category":"Biała 1R","oldMin":6,"oldMax":10,"newMin":6,"newMax":10,"attacks":1,"accuracy":-2,"crit":0,"pen":1,"role":"Pancerz / przebicie"},{"id":"knife","name":"Zardzewiały nóż","category":"Biała 1R","oldMin":8,"oldMax":13,"newMin":6,"newMax":10,"attacks":2,"accuracy":4,"crit":3,"pen":0,"role":"Dwa słabe ciosy"},{"id":"cleaver","name":"Tasak z pustkowi","category":"Biała 1R","oldMin":10,"oldMax":16,"newMin":10,"newMax":16,"attacks":1,"accuracy":-3,"crit":5,"pen":0,"role":"Krytyk / ciężki cios"},{"id":"hatchet","name":"Toporek z odzysku","category":"Biała 1R","oldMin":12,"oldMax":18,"newMin":12,"newMax":18,"attacks":1,"accuracy":-2,"crit":2,"pen":2,"role":"Obrażenia / penetracja"},{"id":"saber","name":"Szabla konwojenta","category":"Biała 1R","oldMin":14,"oldMax":21,"newMin":10,"newMax":15,"attacks":2,"accuracy":1,"crit":2,"pen":0,"role":"Dwa cięcia"},{"id":"machete","name":"Maczeta zbieracza","category":"Biała 1R","oldMin":16,"oldMax":24,"newMin":12,"newMax":18,"attacks":2,"accuracy":-1,"crit":1,"pen":0,"role":"Dwa cięcia; wymaga testów"},{"id":"pistol","name":"Pistolet M-9","category":"Palna 1R","oldMin":12,"oldMax":18,"newMin":12,"newMax":18,"attacks":1,"accuracy":5,"crit":0,"pen":0,"role":"Celność"},{"id":"deserteagle","name":"Pistolet pustynny","category":"Palna 1R","oldMin":16,"oldMax":24,"newMin":18,"newMax":27,"attacks":1,"accuracy":-3,"crit":2,"pen":1,"role":"Jeden mocny strzał"},{"id":"revolver","name":"Rewolwer Strażnika","category":"Palna 1R","oldMin":19,"oldMax":28,"newMin":19,"newMax":28,"attacks":1,"accuracy":0,"crit":5,"pen":1,"role":"Krytyk"},{"id":"smg","name":"Pistolet maszynowy Viper","category":"Palna 1R","oldMin":22,"oldMax":32,"newMin":8,"newMax":13,"attacks":3,"accuracy":-7,"crit":-2,"pen":0,"role":"Szybka seria; gorsza celność"},{"id":"rifle","name":"Karabin szabrownika","category":"Palna 2R","oldMin":18,"oldMax":27,"newMin":18,"newMax":27,"attacks":1,"accuracy":2,"crit":0,"pen":1,"role":"Równowaga"},{"id":"carbine","name":"Karabinek warty","category":"Palna 2R","oldMin":21,"oldMax":31,"newMin":13,"newMax":20,"attacks":2,"accuracy":2,"crit":0,"pen":1,"role":"Dwa strzały"},{"id":"shotgun","name":"Strzelba pustkowi","category":"Palna 2R","oldMin":25,"oldMax":38,"newMin":28,"newMax":42,"attacks":1,"accuracy":-7,"crit":1,"pen":1,"role":"Silny strzał, kara do celności"},{"id":"sniper","name":"Karabin dalekiego zasięgu","category":"Palna 2R","oldMin":29,"oldMax":44,"newMin":36,"newMax":54,"attacks":1,"accuracy":5,"crit":5,"pen":4,"role":"Jeden precyzyjny strzał"},{"id":"lmg","name":"Karabin maszynowy PK","category":"Palna 2R","oldMin":34,"oldMax":51,"newMin":13,"newMax":20,"attacks":3,"accuracy":-10,"crit":-2,"pen":1,"role":"Seria, niska celność"},{"id":"crossbow","name":"Kusza tropiciela","category":"Dystansowa 2R","oldMin":18,"oldMax":28,"newMin":18,"newMax":28,"attacks":1,"accuracy":1,"crit":4,"pen":3,"role":"Przebicie"},{"id":"harpoon","name":"Wyrzutnia harpunów","category":"Dystansowa 2R","oldMin":23,"oldMax":36,"newMin":23,"newMax":36,"attacks":1,"accuracy":-3,"crit":3,"pen":4,"role":"Mocna pojedyncza salwa"},{"id":"flame","name":"Miotacz żaru","category":"Technologiczna 2R","oldMin":29,"oldMax":45,"newMin":12,"newMax":19,"attacks":3,"accuracy":-6,"crit":-3,"pen":2,"role":"3 impulsy, redukcja pancerza do testu"},{"id":"crowbar","name":"Łom zbrojony","category":"Biała 2R","oldMin":15,"oldMax":23,"newMin":15,"newMax":23,"attacks":1,"accuracy":-2,"crit":0,"pen":3,"role":"Przebicie"},{"id":"hammer","name":"Młot złomiarza","category":"Biała 2R","oldMin":21,"oldMax":33,"newMin":21,"newMax":33,"attacks":1,"accuracy":-4,"crit":2,"pen":2,"role":"Silny krytyk"},{"id":"rail","name":"Prototypowa broń szynowa","category":"Technologiczna 2R","oldMin":27,"oldMax":42,"newMin":31,"newMax":47,"attacks":1,"accuracy":3,"crit":3,"pen":6,"role":"Celność / przebicie"},{"id":"sledge","name":"Młot wyburzeniowy","category":"Biała 2R","oldMin":32,"oldMax":50,"newMin":32,"newMax":50,"attacks":1,"accuracy":-6,"crit":4,"pen":3,"role":"Największy pojedynczy cios"}];
const WEAPON_LAB_RARITIES=[1,1.14,1.32,1.58,1.95];
const WEAPON_LAB_CRITS={'Biała 1R':2,'Biała 2R':2.8,'Palna 1R':1.6,'Palna 2R':1.8,'Dystansowa 2R':2.3,'Technologiczna 2R':1.8};
let weaponLabConfig={id:'lmg',count:100,enemy:'veteran',armor:60,profile:'average',rarity:0,upgrade:0,workshop:'A',prefix:'none',suffix:'none',dual:false},weaponLabResults=null,weaponLabOpen=false;
// Osobna pamięć Laboratorium: nie dotyka stanu postaci i nie wywołuje zapisu online.
const WEAPON_LAB_FIELDS={id:'wlab-id',enemy:'wlab-enemy',armor:'wlab-armor',profile:'wlab-profile',count:'wlab-count',rarity:'wlab-rarity',upgrade:'wlab-upgrade',workshop:'wlab-workshop',prefix:'wlab-prefix',suffix:'wlab-suffix'};
const WEAPON_LAB_NUMERIC=new Set(['armor','count','rarity','upgrade']);
function weaponLabKey(){return 'ashen-weapon-lab-v0462-'+devActiveId()}
function weaponLabSave(){try{localStorage.setItem(weaponLabKey(),JSON.stringify({config:weaponLabConfig,results:weaponLabResults,open:weaponLabOpen}))}catch{}}
function weaponLabRestore(){
 try{
  const data=JSON.parse(localStorage.getItem(weaponLabKey())||'null');
  if(!data||typeof data!=='object')return;
  const cfg=data.config||{};
  if(WEAPON_LAB_MODELS.some(m=>m.id===cfg.id))weaponLabConfig.id=cfg.id;
  if(Object.hasOwn(COMBAT_LAB_FOES,cfg.enemy))weaponLabConfig.enemy=cfg.enemy;
  if([0,20,40,60].includes(cfg.armor))weaponLabConfig.armor=cfg.armor;
  if(['starter','average','veteran','actual'].includes(cfg.profile))weaponLabConfig.profile=cfg.profile;
  if([10,100,1000].includes(cfg.count))weaponLabConfig.count=cfg.count;
  if([0,1,2,3,4].includes(cfg.rarity))weaponLabConfig.rarity=cfg.rarity;
  if([0,5].includes(cfg.upgrade))weaponLabConfig.upgrade=cfg.upgrade;
  if(['A','B','C'].includes(cfg.workshop))weaponLabConfig.workshop=cfg.workshop;
  if(['none','precise','brutal','destructive','killer','quick','stable'].includes(cfg.prefix))weaponLabConfig.prefix=cfg.prefix;
  if(['none','hunter','sniper','berserk','executioner'].includes(cfg.suffix))weaponLabConfig.suffix=cfg.suffix;
  weaponLabConfig.dual=cfg.dual===true;
  if(data.results?.config&&WEAPON_LAB_MODELS.some(m=>m.id===data.results.model?.id))weaponLabResults=data.results;
  weaponLabOpen=data.open===true||!!weaponLabResults;
 }catch{}
}
function weaponLabReadControls(){
 for(const [key,id] of Object.entries(WEAPON_LAB_FIELDS)){
  const control=$(id);if(control)weaponLabConfig[key]=WEAPON_LAB_NUMERIC.has(key)?Number(control.value):control.value;
 }
 weaponLabConfig.dual=!!$('wlab-dual')?.checked;
 weaponLabSave();
}
function weaponLabPreset(letter){
 const p={A:['lmg',20],B:['sniper',20],C:['lmg',60],D:['sniper',60]}[letter];
 if(!p)return;
 weaponLabConfig={id:p[0],enemy:'veteran',armor:p[1],profile:'average',count:1000,rarity:0,upgrade:0,workshop:'A',prefix:'none',suffix:'executioner',dual:false};
 weaponLabOpen=true;weaponLabResults=null;weaponLabSave();render();
}
weaponLabRestore();
function weaponLabBuild(model,experimental,a){
 const c=weaponLabConfig;
 const old=!experimental;
 const min=old?model.oldMin:model.newMin,max=old?model.oldMax:model.newMax;
 const quality=WEAPON_LAB_RARITIES[c.rarity];
 const p=old?'none':c.prefix, su=old?'none':c.suffix;
 const buffDamage=p==='destructive'?0.08:0;
 const sufDamage=su==='berserk'?0.06:0;
 const damageFactor=1+buffDamage+sufDamage;
 const bonusFlat=c.upgrade?c.workshop==='A'?20:c.workshop==='B'?10:0:0;
 const workshopFactor=c.upgrade?c.workshop==='B'?1.08:c.workshop==='C'?1.14:1:1;
 const scaled=(v)=>Math.max(1,Math.round((v*quality*damageFactor)*workshopFactor+bonusFlat));
 const w={id:model.id,name:model.name,min:scaled(min),max:scaled(max),slot:model.category.includes('1R')?'hand1':'hand2',
 accuracy:experimental?model.accuracy+(p==='precise'?6:p==='stable'?5:0)+(su==='sniper'?5:su==='berserk'?-4:0):0,
 critPp:experimental?model.crit+(p==='killer'?4:p==='stable'?2:0)+(su==='executioner'?3:0):0,
 labPen:experimental?model.pen:0,labCritMultiplier:experimental?WEAPON_LAB_CRITS[model.category]:1.6};
 return {weapon:w,hand:'right',power:1};
}
function weaponLabRun(){
 if(!state.created)return;
 const c=weaponLabConfig,model=WEAPON_LAB_MODELS.find(x=>x.id===c.id);
 if(!model)return;
 const fo=COMBAT_LAB_FOES[c.enemy]||COMBAT_LAB_FOES.veteran;
 const enemy={...arenaEnemy(ARENA_STAGES.find(x=>x.level===fo.stage)),armor:c.armor};
 const base=attrs(),a=c.profile==='actual'?{...base}:c.profile==='starter'?{str:8,dex:8,end:8,per:8,int:8,cha:8}:c.profile==='veteran'?{str:30,dex:30,end:30,per:30,int:30,cha:30}:{str:17,dex:17,end:17,per:17,int:17,cha:17};
 // Both configurations use identical defense; in preset mode there are no equipment/room bonuses.
 const def=c.profile==='actual'?{...heroDefense()}:{hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
 if(c.prefix==='brutal'&&model.category.startsWith('Biała'))a.str+=3;
 if(c.suffix==='hunter'&&(model.category.includes('Palna')||model.category.includes('Dystansowa')))a.per+=3;
 const old=weaponLabBuild(model,false,a),neu=weaponLabBuild(model,true,a);
 const builds=[ [old],Array.from({length:model.attacks},()=>({...neu,weapon:{...neu.weapon}})) ];
 const isOneHand=model.category.endsWith('1R');
 if(c.dual&&isOneHand){builds[0].push({...old,hand:'left',power:.8});
   for(let k=0;k<model.attacks;k++)builds[1].push({...neu,weapon:{...neu.weapon},hand:'left',power:.8});}
 if(c.prefix==='quick'&&model.attacks<3&&['Biała 1R','Palna 1R','Palna 2R','Dystansowa 2R'].includes(model.category)){
   builds[1].push({...neu,weapon:{...neu.weapon},power:.45});
 }
 // For fixed-seed comparisons, random source is reset separately for both builds.
 const summary=()=>({wins:0,draws:0,losses:0,rounds:0,attempts:0,hits:0,crits:0,damage:0,taken:0,hpLeft:0,foeLeft:0});
 const totals=[summary(),summary()];
 for(let i=0;i<c.count;i++){
   const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
   builds.forEach((attacks,j)=>{
     const result=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:j===1});
     const t=totals[j],d=result.damageSummary;
     if(result.won)t.wins++;else if(result.heroHp>0&&result.enemyHp>0)t.draws++;else t.losses++;
     t.rounds+=d.rounds;t.attempts+=d.hero.attempts;t.hits+=d.hero.hits;t.crits+=d.hero.crits;t.damage+=d.hero.damage;t.taken+=d.foe.damage;t.hpLeft+=result.heroHp;t.foeLeft+=result.enemyHp;
   });
 }
 weaponLabResults={model,old:totals[0],new:totals[1],config:{...c},enemy:{name:enemy.name,hp:enemy.hp,armor:enemy.armor},attacks:[builds[0].length,builds[1].length]};
 weaponLabOpen=true;weaponLabSave();render();
}

// ASHEN 0.4.6.3: porównanie klas w identycznych warunkach, bez zmiany ekwipunku.
// Dla uczciwego porównania zróżnicowanych modeli pokazujemy wyniki per model, NIE wyciągamy
// wniosku, że bazowy nóż ma dorównywać zaawansowanej broni technologicznej.
const WEAPON_BALANCE_ARMORS=[0,20,40,60];
let weaponBalanceReport=null,weaponBalanceRunning=false;
function weaponBalanceKey(){return 'ashen-weapon-balance-v0463-'+devActiveId()}
function weaponBalanceRestore(){
 try{const data=JSON.parse(localStorage.getItem(weaponBalanceKey())||'null');
  if(data?.version===1&&Array.isArray(data.results)&&data.results.length===WEAPON_LAB_MODELS.length)weaponBalanceReport=data;
 }catch{}
}
function weaponBalanceSave(){try{localStorage.setItem(weaponBalanceKey(),JSON.stringify(weaponBalanceReport))}catch{}}
weaponBalanceRestore();
function weaponBalanceRun(){
 if(!state.created||weaponBalanceRunning)return;
 weaponLabReadControls();
 const c={...weaponLabConfig};
 const fo=COMBAT_LAB_FOES[c.enemy]||COMBAT_LAB_FOES.veteran;
 const baseEnemy=arenaEnemy(ARENA_STAGES.find(x=>x.level===fo.stage));
 const baseAttrs=attrs();
 const fixedAttrs=c.profile==='actual'?{...baseAttrs}:c.profile==='starter'?{str:8,dex:8,end:8,per:8,int:8,cha:8}:c.profile==='veteran'?{str:30,dex:30,end:30,per:30,int:30,cha:30}:{str:17,dex:17,end:17,per:17,int:17,cha:17};
 // 100 prób × 24 modele × 4 poziomy ochrony = 9600 walk, bez zapisu online.
 const n=100,results=[];
 weaponBalanceRunning=true;
 try{
  for(const model of WEAPON_LAB_MODELS){
   const series=[];
   for(const armor of WEAPON_BALANCE_ARMORS){
    const enemy={...baseEnemy,armor};
    const a={...fixedAttrs};
    if(c.prefix==='brutal'&&model.category.startsWith('Biała'))a.str+=3;
    if(c.suffix==='hunter'&&(model.category.includes('Palna')||model.category.includes('Dystansowa')))a.per+=3;
    const def=c.profile==='actual'?{...heroDefense()}:{hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
    // Build uses config from weaponLabConfig (currently read and frozen for duration of run).
    const current=weaponLabBuild(model,true,a);
    const attacks=Array.from({length:model.attacks},()=>({...current,weapon:{...current.weapon}}));
    if(c.dual&&model.category.endsWith('1R')){
     for(let k=0;k<model.attacks;k++)attacks.push({...current,weapon:{...current.weapon},hand:'left',power:.8});
    }
    if(c.prefix==='quick'&&model.attacks<3&&['Biała 1R','Palna 1R','Palna 2R','Dystansowa 2R'].includes(model.category))attacks.push({...current,weapon:{...current.weapon},power:.45});
    let wins=0,damage=0,rounds=0,attempts=0,hits=0,critical=0;
    for(let i=0;i<n;i++){
     // Ten sam seed dla danego numeru próby we wszystkich konfiguracjach.
     const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
     const r=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:true});
     if(r.won)wins++;
     damage+=r.damageSummary.hero.damage;
     rounds+=r.damageSummary.rounds;
     attempts+=r.damageSummary.hero.attempts;
     hits+=r.damageSummary.hero.hits;
     critical+=r.damageSummary.hero.crits;
    }
    series.push({armor,dpr:rounds?damage/rounds:0,wins:wins/n*100,accuracy:attempts?hits/attempts*100:0,crit:hits?critical/hits*100:0});
   }
   results.push({id:model.id,name:model.name,category:model.category,attacks:model.attacks,series});
  }
  weaponBalanceReport={version:1,at:new Date().toLocaleString('pl-PL'),settings:{enemy:fo.label,profile:c.profile,rarity:c.rarity,upgrade:c.upgrade,workshop:c.workshop,prefix:c.prefix,suffix:c.suffix,dual:c.dual},n,results};
  weaponBalanceSave();weaponLabOpen=true;
 }catch(err){message='Błąd testu równowagi: '+(err?.message||String(err));}
 finally{weaponBalanceRunning=false;render()}
}
function weaponBalanceHtml(){
 const r=weaponBalanceReport;
 const fmt=v=>Number(v||0).toFixed(1).replace('.',',');
 const labels=WEAPON_BALANCE_ARMORS;
 const cells=r?`<div class="combat-lab-table-wrap"><table class="weapon-balance-table"><thead><tr><th>Broń / klasa</th><th>Ataki</th>${labels.map(n=>`<th>Pancerz ${n}<small>obr./rundę</small></th>`).join('')}<th>Zmiana 0→60</th></tr></thead><tbody>${r.results.map(m=>{const lo=m.series[0].dpr,hi=m.series[3].dpr;const fall=lo>0?(1-hi/lo)*100:0;return `<tr><th>${escape(m.name)}<small>${escape(m.category)}</small></th><td>${m.attacks}</td>${m.series.map(v=>`<td>${fmt(v.dpr)}</td>`).join('')}<td>${fmt(fall)}%</td></tr>`}).join('')}</tbody></table></div>`:'';
 const groups=r?[...new Set(r.results.map(x=>x.category))].map(category=>{
  const values=r.results.filter(x=>x.category===category).map(x=>x.series[1].dpr);
  const sum=values.reduce((a,b)=>a+b,0);
  return {category,average:values.length?sum/values.length:0,models:values.length};
 }):[];
 return `<section class="weapon-balance-panel"><h4>⚖ Równowaga klas broni · test zbiorczy</h4><p class="small muted">Cel: każda klasa ma umożliwiać przejście gry przy rozsądnym rozwoju postaci. Zmiana broni pod konkretnego bossa <strong>nie powinna być konieczna</strong>. Różnice w celności, liczbie ataków i krytykach tworzą styl, a nie obowiązkowy zestaw.</p>
 <button type="button" class="primary" data-wlab-balance="1" ${weaponBalanceRunning?'disabled':''}>▶ Przetestuj 24 bronie × 4 poziomy pancerza</button><p class="small muted">96 konfiguracji · po 100 symulacji · jeden przeciwnik i te same atrybuty, jakość, prefiks, sufiks oraz Warsztat co w formularzu powyżej. Wyniki zapisane lokalnie. Test nie przyznaje nagród.</p>
 ${r?`<div class="combat-lab-outcome"><strong>Ostatni test: ${escape(r.at)}</strong><small>${escape(r.settings.enemy)} · 100 prób / konfigurację</small></div>
 <div class="weapon-balance-summary"><strong>Średnia na klasę (pancerz 20) — wyłącznie wskaźnik orientacyjny</strong><div class="combat-lab-table-wrap"><table><thead><tr><th>Klasa</th><th>Modele</th><th>Śr. obrażenia / rundę</th></tr></thead><tbody>${groups.map(g=>`<tr><th>${escape(g.category)}</th><td>${g.models}</td><td>${fmt(g.average)}</td></tr>`).join('')}</tbody></table></div></div>
 ${cells}<p class="small muted"><strong>Uwaga:</strong> zestaw obejmuje broń początkową i zaawansowaną. Różnice między pojedynczymi modelami nie dowodzą nierównowagi całych klas. Test służy do wykrywania skrajności i jest liczony tym samym lokalnym silnikiem, nie serwerowym silnikiem Ekspedycji. Wyniki przy limicie 10 rund i tym przeciwniku mogą być zaniżane przez śmierć postaci.</p>
 <button type="button" data-wlab-balance-copy="1">📋 Kopiuj raport do analizy</button>`:'<p class="small muted">Uruchom pierwszy zbiorczy test, aby zobaczyć wszystkie modele obok siebie.</p>'}
 </section>`;
}
function weaponBalanceCopy(){
 const r=weaponBalanceReport;if(!r)return;
 const fmt=n=>Number(n).toFixed(1).replace('.',',');
 const lines=[`ASHEN · Równowaga 24 broni · ${r.at}`,`Przeciwnik: ${r.settings.enemy}; profil: ${r.settings.profile}; jakość: ${r.settings.rarity}; warsztat: +${r.settings.upgrade}; prefiks: ${r.settings.prefix}; sufiks: ${r.settings.suffix}; dwie bronie: ${r.settings.dual?'tak':'nie'}`,`100 prób na broń i pancerz`, 'Broń | Klasa | Ataki | Pancerz 0 | 20 | 40 | 60', ...r.results.map(m=>[m.name,m.category,m.attacks,...m.series.map(v=>fmt(v.dpr))].join(' | '))];
 const output=lines.join('\n');
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(output).then(()=>{message='Skopiowano raport Laboratorium.';render()}).catch(()=>{window.prompt('Skopiuj raport:',output)});
 else window.prompt('Skopiuj raport:',output);
}


// ASHEN v0.4.6.4 — diagnostyka pełnych specjalizacji (TYLKO LABORATORIUM).
// Wyposażenie jest reprezentatywne, lecz bazowe wartości modeli nie są jeszcze wyrównane.
// Wynik nie może automatycznie zatwierdzić balansu, zwłaszcza przy zerowych zwycięstwach.
const WEAPON_KIT_PROFILES=[
 {id:'melee1',name:'Biała 1R · dwie maczety',category:'Biała 1R',weapon:'machete',dual:true},
 {id:'melee2',name:'Biała 2R · młot wyburzeniowy',category:'Biała 2R',weapon:'sledge',dual:false},
 {id:'gun1',name:'Palna 1R · dwa rewolwery',category:'Palna 1R',weapon:'revolver',dual:true},
 {id:'gun2',name:'Palna 2R · karabin PK',category:'Palna 2R',weapon:'lmg',dual:false},
 {id:'ranged',name:'Dystansowa · wyrzutnia harpunów',category:'Dystansowa 2R',weapon:'harpoon',dual:false},
 {id:'tech',name:'Technologiczna · broń szynowa',category:'Technologiczna 2R',weapon:'rail',dual:false}
];
const WEAPON_KIT_STAGES=[
 {name:'Początek',profile:'starter',rarity:0,upgrade:0,enemy:'scavenger'},
 {name:'Rozwój',profile:'average',rarity:2,upgrade:0,enemy:'boss'},
 {name:'Zaawansowany',profile:'veteran',rarity:4,upgrade:5,enemy:'veteran'}
];
let weaponKitReport=null,weaponKitRunning=false;
function weaponKitKey(){return 'ashen-weapon-kits-v0465-'+devActiveId()}
function weaponKitRestore(){try{const data=JSON.parse(localStorage.getItem(weaponKitKey())||'null');if(data?.version===1&&Array.isArray(data.rows)&&data.rows.length===WEAPON_KIT_PROFILES.length*WEAPON_KIT_STAGES.length)weaponKitReport=data}catch{}}
function weaponKitSave(){try{localStorage.setItem(weaponKitKey(),JSON.stringify(weaponKitReport))}catch{}}
weaponKitRestore();
function weaponKitBuild(model,kit){
 const attrsForKit=model.category.startsWith('Biała')?'str':model.category.startsWith('Technologiczna')?'int':'per';
 // NIE zmieniamy istniejących bonusów atrybutów: działa autentyczny lokalny silnik fight().
 const built=weaponLabBuild(model,true,{});
 let attacks=Array.from({length:model.attacks},()=>({...built,weapon:{...built.weapon}}));
 if(kit.dual){attacks=attacks.concat(Array.from({length:model.attacks},()=>({...built,weapon:{...built.weapon},hand:'left',power:.8})))}
 return attacks;
}
function weaponKitRun(){
 if(!state.created||weaponKitRunning)return;
 weaponLabReadControls();
 const saved={...weaponLabConfig};
 const armors=[0,20,40,60];
 const n=300,rows=[];
 weaponKitRunning=true;
 try{
  for(const stage of WEAPON_KIT_STAGES){
   const preset=COMBAT_LAB_FOES[stage.enemy];
   const baseEnemy=arenaEnemy(ARENA_STAGES.find(x=>x.level===preset.stage));
   const lv=stage.profile==='starter'?8:stage.profile==='average'?17:30;
   const a={str:lv,dex:lv,end:lv,per:lv,int:lv,cha:lv};
   const def={hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
   // Brak prefiksów/sufiksów: najpierw izolujemy klasy, ataki i jakość.
   weaponLabConfig={...saved,rarity:stage.rarity,upgrade:stage.upgrade,workshop:'C',prefix:'none',suffix:'none'};
   for(const kit of WEAPON_KIT_PROFILES){
    const model=WEAPON_LAB_MODELS.find(x=>x.id===kit.weapon);
    const attacks=weaponKitBuild(model,kit);
    const series=[];
    for(const armor of armors){
     const enemy={...baseEnemy,armor};
     const acc={wins:0,draws:0,losses:0,rounds:0,damage:0,potential:0,taken:0,attempts:0,hits:0,crits:0,killRounds:0,heroHpRemaining:0};
     for(let i=0;i<n;i++){
      const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
      const r=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:true});
      const d=r.damageSummary;
      if(r.won)acc.wins++;else if(r.heroHp>0&&r.enemyHp>0)acc.draws++;else acc.losses++;
      acc.rounds+=d.rounds;acc.damage+=d.hero.damage;acc.potential+=d.hero.potential;acc.killRounds+=r.won?d.rounds:0;acc.heroHpRemaining+=r.heroHp;acc.taken+=d.foe.damage;acc.attempts+=d.hero.attempts;acc.hits+=d.hero.hits;acc.crits+=d.hero.crits;
     }
     series.push({armor,dpr:acc.rounds?acc.damage/acc.rounds:0,potentialDpr:acc.rounds?acc.potential/acc.rounds:0,averageKillRounds:acc.wins?acc.killRounds/acc.wins:null,averageHeroHp:acc.heroHpRemaining/n,wins:100*acc.wins/n,draws:100*acc.draws/n,losses:100*acc.losses/n,accuracy:acc.attempts?100*acc.hits/acc.attempts:0,crit:acc.hits?100*acc.crits/acc.hits:0,taken:acc.taken/n});
    }
    rows.push({stage:stage.name,kit:kit.name,category:kit.category,attacks:attacks.length,series});
   }
  }
  weaponKitReport={version:1,at:new Date().toLocaleString('pl-PL'),n,armors,stages:WEAPON_KIT_STAGES.map(x=>x.name),rows,notes:'Reprezentanci klas mają różne wartości bazowe, nie wyrównano budżetu przedmiotów. Przeciwnicy: etap 1 / 10 / 20. Obrażenia rzeczywiste są ograniczone do pozostałego PŻ przeciwnika, a potencjalne liczone po pancerzu, przed ograniczeniem PŻ. Średnie rundy do wygranej tylko z wygranych walk. 10 rund; wspólne losowania; prawdziwy lokalny fight(); bez modyfikatorów. Nie dotyczy serwerowych Ekspedycji.'};
  weaponKitSave();weaponLabOpen=true;
 }catch(err){message='Błąd porównania specjalizacji: '+(err?.message||String(err))}
 finally{weaponLabConfig=saved;weaponLabSave();weaponKitRunning=false;render()}
}
function weaponKitText(){
 if(!weaponKitReport)return '';
 const r=weaponKitReport,f=v=>Number(v).toFixed(1).replace('.',',');
 return [`ASHEN · Specjalizacje · ${r.at}`,`${r.n} prób na zestaw / poziom / pancerz; brak prefiksu i sufiksu`,r.notes,'Etap | Zestaw | Ataki | Pancerz 0 | 20 | 40 | 60 (rzeczywiste obrażenia/rundę) | Potencjał/rundę (pancerz 20) | Wygrane % (pancerz 20) | Średnia runda wygranej (pancerz 20) | PŻ gracza po walce (pancerz 20) | Celność % (pancerz 20) | Krytyki % (pancerz 20)',...r.rows.map(x=>[x.stage,x.kit,x.attacks,...x.series.map(v=>f(v.dpr)),f(x.series[1].potentialDpr),f(x.series[1].wins),x.series[1].averageKillRounds===null?'—':f(x.series[1].averageKillRounds),f(x.series[1].averageHeroHp),f(x.series[1].accuracy),f(x.series[1].crit)].join(' | '))].join('\n');
}
function weaponKitCopy(){const output=weaponKitText();if(!output)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(output).then(()=>{message='Skopiowano porównanie specjalizacji.';render()}).catch(()=>window.prompt('Skopiuj raport:',output));else window.prompt('Skopiuj raport:',output)}
function weaponKitHtml(){
 const r=weaponKitReport;const f=v=>Number(v).toFixed(1).replace('.',',');
 const sections=r?r.stages.map(stage=>{
  const rows=r.rows.filter(x=>x.stage===stage);
  const measured=rows.map(x=>x.series[1].dpr);const high=Math.max(...measured),low=Math.min(...measured);
  const spread=high?100*(high-low)/high:0;
  const allZero=rows.every(x=>x.series[1].wins===0);const allFull=rows.every(x=>x.series[1].wins===100);
  return `<div class="weapon-kit-stage"><h5>${escape(stage)} · pancerz 20 · rozrzut ${f(spread)}%</h5>${allZero?'<p class="weapon-kit-warning">Brak zwycięstw: ten etap nie pozwala ocenić równowagi wygranych. Porównuj na razie obrażenia.</p>':''}${allFull?'<p class="weapon-kit-warning">Wszystkie zestawy wygrywają: odsetek zwycięstw nie rozróżnia siły. Porównaj rundę wygranej i potencjał obrażeń.</p>':''}<div class="combat-lab-table-wrap"><table class="weapon-balance-table"><thead><tr><th>Zestaw</th><th>Ataki</th><th>Pancerz 0</th><th>20</th><th>40</th><th>60</th><th>Potencjał/runda 20</th><th>Wygrane przy 20</th><th>Śr. runda wygranej</th><th>PŻ gracza po walce</th><th>Celność</th><th>Krytyki</th></tr></thead><tbody>${rows.map(x=>`<tr><th>${escape(x.kit)}</th><td>${x.attacks}</td>${x.series.map(v=>`<td>${f(v.dpr)}</td>`).join('')}<td>${f(x.series[1].potentialDpr)}</td><td>${f(x.series[1].wins)}%</td><td>${x.series[1].averageKillRounds===null?'—':f(x.series[1].averageKillRounds)}</td><td>${f(x.series[1].averageHeroHp)}</td><td>${f(x.series[1].accuracy)}%</td><td>${f(x.series[1].crit)}%</td></tr>`).join('')}</tbody></table></div></div>`
 }).join(''):'';
 return `<section class="weapon-balance-panel weapon-kit-panel"><h4>🧪 Laboratorium specjalizacji · ASHEN 0.4.6.5</h4><p class="small muted">Sześć reprezentatywnych <strong>pełnych zestawów</strong>, trzy etapy rozwoju, cztery poziomy pancerza. Dwie bronie 1R są liczone z drugim egzemplarzem na 80% mocy. Ten test bada, czy obrana klasa pozostaje grywalna — <strong>nie wymaga dobierania broni do konkretnego bossa</strong>.</p><button type="button" class="primary" data-wlab-kits="1" ${weaponKitRunning?'disabled':''}>▶ Porównaj specjalizacje (21 600 walk)</button><p class="small muted">6 zestawów × 3 poziomy rozwoju × 4 wartości pancerza × 300 prób = 21 600 symulacji. Przeciwnicy: etap 1 / 10 / 20, odpowiednio do rozwoju. Początek: zwykła +0, rozwój: rzadka +0, zaawansowany: legendarna +5 (Warsztat C). Bez prefiksów i sufiksów. Wyniki zostają zapisane lokalnie. Dodatkowo raport pokazuje <strong>potencjalne obrażenia po pancerzu bez obcięcia do pozostałego PŻ</strong> oraz <strong>rundę zakończenia zwycięskiej walki</strong>.</p><p class="small muted"><strong>Ograniczenie:</strong> bazowe modele (np. młot i harpun) mają różne budżety obrażeń, dlatego to audyt odniesienia, a nie końcowy certyfikat balansu. Krytyki, celność i pancerz działają według testowego lokalnego silnika. Ekspedycje serwerowe pozostają bez zmian.</p>${r?`<strong>Ostatni test: ${escape(r.at)}</strong>${sections}<button type="button" data-wlab-kits-copy="1">📋 Kopiuj pełny raport specjalizacji</button>`:'<p class="small muted">Uruchom test. Możesz przełączać zakładki po zakończeniu; raport zostanie zachowany.</p>'}</section>`;
}


// ASHEN 0.4.6.6 — druga, niezależna próba: kontrolne wyrównanie budżetu obrażeń.
// Nie jest to propozycja nowych statystyk przedmiotów. Lokalny fight(), bez zapisu nagród.
const WEAPON_NORMAL_ARMORS=[0,20,40,60];
let weaponNormalReport=null,weaponNormalRunning=false;
function weaponNormalKey(){return 'ashen-weapon-normal-v0466-'+devActiveId()}
function weaponNormalSave(){try{localStorage.setItem(weaponNormalKey(),JSON.stringify(weaponNormalReport))}catch{}}
function weaponNormalRestore(){try{const r=JSON.parse(localStorage.getItem(weaponNormalKey())||'null');if(r?.version===1&&Array.isArray(r.rows)&&r.rows.length===18)weaponNormalReport=r}catch{}}
weaponNormalRestore();
function weaponNormalBudget(attacks,a){
 let sum=0;
 for(const attack of attacks){
  const w=attack.weapon,average=(w.min+w.max)/2+weaponAttributeDamage(a,w);
  const critChance=clamp(.05+a.per*.005+(w.critPp||0)/100,0,.35);
  const critMultiplier=w.labCritMultiplier||1.6;
  // Model bazowy: oczekiwana wartość ciosów przed ochroną, z krytykiem, bez trafienia.
  sum+=Math.max(1,average)*attack.power*(1+critChance*(critMultiplier-1));
 }
 return Math.max(.001,sum);
}
function weaponNormalRun(){
 if(!state.created||weaponNormalRunning)return;
 weaponLabReadControls();
 const saved={...weaponLabConfig},rows=[],n=300;
 weaponNormalRunning=true;
 try{
  for(const stage of WEAPON_KIT_STAGES){
   const fo=COMBAT_LAB_FOES[stage.enemy];
   const baseEnemy=arenaEnemy(ARENA_STAGES.find(x=>x.level===fo.stage));
   const lv=stage.profile==='starter'?8:stage.profile==='average'?17:30;
   const a={str:lv,dex:lv,end:lv,per:lv,int:lv,cha:lv};
   const def={hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
   weaponLabConfig={...saved,rarity:stage.rarity,upgrade:stage.upgrade,workshop:'C',prefix:'none',suffix:'none'};
   const candidate=WEAPON_KIT_PROFILES.map(kit=>{
    const model=WEAPON_LAB_MODELS.find(x=>x.id===kit.weapon);
    const attacks=weaponKitBuild(model,kit);
    return {kit,model,attacks,rawBudget:weaponNormalBudget(attacks,a)};
   });
   // Każdy etap ma własny wspólny budżet; nie zmieniamy liczby ataków ani krytyków.
   const target=candidate.reduce((sum,x)=>sum+x.rawBudget,0)/candidate.length;
   for(const entry of candidate){
    const factor=target/entry.rawBudget;
    const attacks=entry.attacks.map(x=>{
     const w={...x.weapon};
     // Skalujemy obrażenia broni; nie skaluje to premii atrybutów, krytyka ani penetracji.
     const attribute=weaponAttributeDamage(a,w);
     w.min=Math.max(1,Math.round((w.min+attribute)*factor-attribute));
     w.max=Math.max(w.min,Math.round((w.max+attribute)*factor-attribute));
     return {...x,weapon:w};
    });
    const series=[];
    for(const armor of WEAPON_NORMAL_ARMORS){
     const enemy={...baseEnemy,armor};
     const agg={wins:0,rounds:0,potential:0,damage:0,hp:0,killRounds:0,attempts:0,hits:0,crits:0};
     for(let i=0;i<n;i++){
      const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
      const r=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:true});
      const d=r.damageSummary;
      agg.wins+=r.won?1:0;agg.killRounds+=r.won?d.rounds:0;
      agg.rounds+=d.rounds;agg.potential+=d.hero.potential;agg.damage+=d.hero.damage;
      agg.hp+=r.heroHp;agg.attempts+=d.hero.attempts;agg.hits+=d.hero.hits;agg.crits+=d.hero.crits;
     }
     series.push({armor,potential:agg.potential/Math.max(1,agg.rounds),dpr:agg.damage/Math.max(1,agg.rounds),wins:agg.wins/n*100,killRound:agg.wins?agg.killRounds/agg.wins:null,hp:agg.hp/n,accuracy:agg.attempts?100*agg.hits/agg.attempts:0});
    }
    rows.push({stage:stage.name,kit:entry.kit.name,attacks:attacks.length,originalBudget:entry.rawBudget,target,factor,actualBudget:weaponNormalBudget(attacks,a),series});
   }
  }
  weaponNormalReport={version:1,at:new Date().toLocaleString('pl-PL'),n,rows};
  weaponNormalSave();weaponLabOpen=true;
 }catch(e){message='Błąd testu kontrolnego: '+(e?.message||String(e))}
 finally{weaponLabConfig=saved;weaponLabSave();weaponNormalRunning=false;render()}
}
function weaponNormalText(){
 const r=weaponNormalReport;if(!r)return '';
 const f=x=>Number(x).toFixed(1).replace('.',',');
 return [`ASHEN · Kontrola klas / równy budżet · ${r.at}`,
  `${r.n} prób / zestaw / etap / pancerz · silnik Starć · bez prefiksów i sufiksów`,
  'Uwaga: skalowanie tylko eksperymentalne; budżet = oczekiwane obrażenia wszystkich prób ataków przed pancerzem i trafieniem, z krytykami. Nie są to statystyki docelowych przedmiotów.',
  'Etap | Zestaw | Ataki | Budżet wyjściowy | Wspólny cel | Współczynnik | Budżet po zaokrągleniu | Potencjał/runda 0 | 20 | 40 | 60 | Wygrane % (pancerz 20) | Runda wygranej (20) | PŻ postaci po walce (20)',
  ...r.rows.map(x=>[x.stage,x.kit,x.attacks,f(x.originalBudget),f(x.target),f(x.factor),f(x.actualBudget),...x.series.map(v=>f(v.potential)),f(x.series[1].wins),x.series[1].killRound===null?'—':f(x.series[1].killRound),f(x.series[1].hp)].join(' | '))
 ].join('\n');
}
function weaponNormalCopy(){const content=weaponNormalText();if(!content)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(content).then(()=>{message='Skopiowano test kontrolny.';render()}).catch(()=>window.prompt('Skopiuj raport:',content));else window.prompt('Skopiuj raport:',content)}
function weaponNormalHtml(){
 const r=weaponNormalReport,f=x=>Number(x).toFixed(1).replace('.',',');
 const stages=r?[...new Set(r.rows.map(x=>x.stage))]:[];
 const tables=stages.map(stage=>{
  const rows=r.rows.filter(x=>x.stage===stage);
  const values=rows.map(x=>x.series[1].potential),max=Math.max(...values),min=Math.min(...values);
  return `<h5>${escape(stage)} · rozrzut potencjału przy pancerzu 20: ${f(max>0?100*(max-min)/max:0)}%</h5><div class="combat-lab-table-wrap"><table class="weapon-balance-table"><thead><tr><th>Zestaw</th><th>Ataki</th><th>Skala obrażeń</th><th>Budżet</th><th>Potencjał 0</th><th>20</th><th>40</th><th>60</th><th>Wygrane 20</th><th>Runda wygranej</th></tr></thead><tbody>${rows.map(x=>`<tr><th>${escape(x.kit)}</th><td>${x.attacks}</td><td>×${f(x.factor)}</td><td>${f(x.actualBudget)}</td>${x.series.map(v=>`<td>${f(v.potential)}</td>`).join('')}<td>${f(x.series[1].wins)}%</td><td>${x.series[1].killRound===null?'—':f(x.series[1].killRound)}</td></tr>`).join('')}</tbody></table></div>`;
 }).join('');
 return `<section class="weapon-balance-panel weapon-kit-panel"><h4>⚖ Test kontrolny · wyrównany budżet klas (0.4.6.6)</h4><p class="small muted">Eksperymentalnie wyrównujemy <strong>oczekiwane obrażenia serii przed pancerzem</strong> w ramach jednego etapu rozwoju. Nie zmieniamy liczby ataków, zasad trafień, krytyków ani penetracji. W ten sposób sprawdzimy, czy przewaga klasy bierze się z mechaniki, czy z samych wartości broni. <strong>To nie jest automatyczny balans ani nowe statystyki ekwipunku.</strong></p><button type="button" class="primary" data-wlab-normal="1" ${weaponNormalRunning?'disabled':''}>▶ Porównaj 6 klas przy równym budżecie (21 600 walk)</button><p class="small muted">3 etapy × 6 zestawów × 4 poziomy pancerza × 300 prób. Przeciwnicy etap 1 / 10 / 20. Raport zapisuje się lokalnie. Przy wysokim odsetku zwycięstw porównuj przede wszystkim potencjał i rundy wygranej. Pojedyncze ataki mogą się różnić z powodu zaokrągleń.</p>${r?`<strong>Ostatni test: ${escape(r.at)}</strong>${tables}<button type="button" data-wlab-normal-copy="1">📋 Kopiuj raport kontrolny</button>`:''}</section>`;
}


// ASHEN v0.4.6.7 - pierwsza STAŁA kalibracja testowych klas, nie zmienia graczy ani serwera.
// Mnożniki zaokrąglone z testu v0.4.6.6; ten sam na wszystkich etapach rozwoju.
const WEAPON_CANDIDATE_CLASS_SCALE={melee1:.72,melee2:.91,gun1:1.12,gun2:.93,ranged:1.42,tech:1.22};
const WEAPON_CANDIDATE_LABEL={melee1:'Biała 1R · dwie maczety',melee2:'Biała 2R · młot',gun1:'Palna 1R · dwa rewolwery',gun2:'Palna 2R · PK',ranged:'Dystansowa · harpuny',tech:'Technologiczna · szynowa'};
const WEAPON_CANDIDATE_IDS={melee1:'machete',melee2:'sledge',gun1:'revolver',gun2:'lmg',ranged:'harpoon',tech:'rail'};
let weaponCandidateReport=null,weaponCandidateRunning=false;
function weaponCandidateKey(){return 'ashen-weapon-candidate-v0467-'+devActiveId()}
function weaponCandidateSave(){try{localStorage.setItem(weaponCandidateKey(),JSON.stringify(weaponCandidateReport))}catch{}}
function weaponCandidateRestore(){try{const r=JSON.parse(localStorage.getItem(weaponCandidateKey())||'null');if(r?.version===1&&r.rows?.length===18)weaponCandidateReport=r}catch{}}
weaponCandidateRestore();
function weaponCandidateRun(){
 if(!state.created||weaponCandidateRunning)return;
 weaponLabReadControls();
 const saved={...weaponLabConfig},rows=[],n=300;
 const kitToClass={melee1:'melee1',melee2:'melee2',gun1:'gun1',gun2:'gun2',ranged:'ranged',tech:'tech'};
 weaponCandidateRunning=true;
 try{
  for(const stage of WEAPON_KIT_STAGES){
   const fo=COMBAT_LAB_FOES[stage.enemy];
   const baseEnemy=arenaEnemy(ARENA_STAGES.find(x=>x.level===fo.stage));
   const lv=stage.profile==='starter'?8:stage.profile==='average'?17:30;
   const a={str:lv,dex:lv,end:lv,per:lv,int:lv,cha:lv};
   const def={hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
   weaponLabConfig={...saved,rarity:stage.rarity,upgrade:stage.upgrade,workshop:'C',prefix:'none',suffix:'none'};
   for(const kit of WEAPON_KIT_PROFILES){
    const model=WEAPON_LAB_MODELS.find(x=>x.id===kit.weapon);
    const scale=WEAPON_CANDIDATE_CLASS_SCALE[kitToClass[kit.id]];
    if(!Number.isFinite(scale))throw new Error('Brak kalibracji dla '+kit.id);
    const original=weaponKitBuild(model,kit);
    // Kalibrujemy tylko bazowe obrażenia modelu przed modyfikacją rzadkością i warsztatem.
    // Rarity/upgrade pozostają identyczne z oryginalną konfiguracją etapu.
    const candidateModel={...model,newMin:Math.max(1,Math.round(model.newMin*scale)),newMax:Math.max(1,Math.round(model.newMax*scale))};
    const attacks=weaponKitBuild(candidateModel,kit);
    const series=[];
    for(const armor of WEAPON_NORMAL_ARMORS){
     const enemy={...baseEnemy,armor};
     const results=[];
     for(const active of [original,attacks]){
      const agg={wins:0,draws:0,losses:0,rounds:0,potential:0,real:0,hp:0,killRounds:0,attempts:0,hits:0,crits:0};
      for(let i=0;i<n;i++){
       const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
       const r=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks:active},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:true});
       const d=r.damageSummary;
       agg.wins+=r.won?1:0;
       agg.draws+=!r.won&&r.heroHp>0&&r.enemyHp>0?1:0;
       agg.losses+=!r.won&&(r.heroHp<=0||r.enemyHp<=0)?1:0;
       agg.killRounds+=r.won?d.rounds:0;
       agg.rounds+=d.rounds;agg.potential+=d.hero.potential;agg.real+=d.hero.damage;
       agg.hp+=r.heroHp;agg.attempts+=d.hero.attempts;agg.hits+=d.hero.hits;agg.crits+=d.hero.crits;
      }
      results.push({dpr:agg.potential/Math.max(1,agg.rounds),wins:agg.wins*100/n,kill:agg.wins?agg.killRounds/agg.wins:null,hp:agg.hp/n,acc:agg.attempts?100*agg.hits/agg.attempts:0,crit:agg.hits?100*agg.crits/agg.hits:0});
     }
     series.push({armor,before:results[0],after:results[1]});
    }
    rows.push({stage:stage.name,kit:kit.name,scale,oldRange:`${model.newMin}–${model.newMax}`,newRange:`${candidateModel.newMin}–${candidateModel.newMax}`,attacks:attacks.length,series});
   }
  }
  weaponCandidateReport={version:1,at:new Date().toLocaleString('pl-PL'),n,rows};
  weaponCandidateSave();weaponLabOpen=true;
 }catch(e){message='Błąd testu kalibracji: '+(e?.message||String(e))}
 finally{weaponLabConfig=saved;weaponLabSave();weaponCandidateRunning=false;render()}
}
function weaponCandidateText(){
 const r=weaponCandidateReport;if(!r)return '';
 const f=x=>x===null?'—':Number(x).toFixed(1).replace('.',',');
 return [`ASHEN · Stała kalibracja klas 0.4.6.7 · ${r.at}`,
  '300 prób na wariant / zestaw / etap / pancerz (łącznie 43 200 walk); ten sam mnożnik niezależnie od etapu; nic nie zmienia w prawdziwym eq ani walkach.',
  'Parametry z v0.4.6.6 wyznaczają jedynie mnożniki na start; wartości docelowe wymagają testów także z prefiksami/sufiksami i różnymi atrybutami.',
  'Etap | Zestaw | Ataki | Współczynnik | Dmg bazowe przed | Po | Potencjał stary przy pancerzu 0 / 20 / 40 / 60 | Potencjał kalibrowany przy pancerzu 0 / 20 / 40 / 60 | Wygrane stary/nowy (pancerz 20) | Runda wygranej stary/nowy',
  ...r.rows.map(x=>[x.stage,x.kit,x.attacks,f(x.scale),x.oldRange,x.newRange,
   x.series.map(y=>f(y.before.dpr)).join(' / '),x.series.map(y=>f(y.after.dpr)).join(' / '),
   `${f(x.series[1].before.wins)}% / ${f(x.series[1].after.wins)}%`,
   `${f(x.series[1].before.kill)} / ${f(x.series[1].after.kill)}`].join(' | '))].join('\n');
}
function weaponCandidateCopy(){const val=weaponCandidateText();if(!val)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(val).then(()=>{message='Skopiowano kalibrację.';render()}).catch(()=>window.prompt('Skopiuj raport:',val));else window.prompt('Skopiuj raport:',val)}
function weaponCandidateHtml(){
 const r=weaponCandidateReport,f=x=>x===null?'—':Number(x).toFixed(1).replace('.',',');
 const stages=r?[...new Set(r.rows.map(x=>x.stage))]:[];
 const content=stages.map(stage=>{
  const rows=r.rows.filter(x=>x.stage===stage);
  const values=rows.map(x=>x.series[1].after.dpr);
  const hi=Math.max(...values),lo=Math.min(...values);
  return `<h5>${escape(stage)} · pancerz 20 · rozrzut ${f(100*(hi-lo)/hi)}%</h5><div class="combat-lab-table-wrap"><table class="weapon-balance-table"><thead><tr><th>Zestaw</th><th>Ataki</th><th>Skala</th><th>Obrażenia bazowe przed → po</th><th>Stary 20</th><th>Nowy 20</th><th>Nowy 0</th><th>Nowy 40</th><th>Nowy 60</th><th>Wygrane 20</th><th>Runda wygranej 20</th></tr></thead><tbody>${rows.map(x=>`<tr><th>${escape(x.kit)}</th><td>${x.attacks}</td><td>×${f(x.scale)}</td><td>${x.oldRange} → ${x.newRange}</td><td>${f(x.series[1].before.dpr)}</td><td>${f(x.series[1].after.dpr)}</td><td>${f(x.series[0].after.dpr)}</td><td>${f(x.series[2].after.dpr)}</td><td>${f(x.series[3].after.dpr)}</td><td>${f(x.series[1].after.wins)}%</td><td>${f(x.series[1].after.kill)}</td></tr>`).join('')}</tbody></table></div>`;
 }).join('');
 return `<section class="weapon-balance-panel weapon-kit-panel"><h4>⚖ Pierwsza stała kalibracja · kandydat do ASHEN 0.5</h4><p class="small muted">Z poprzedniej kontroli przyjęliśmy <strong>stały współczynnik obrażeń dla każdego z 6 testowych modeli</strong> (taki sam na wszystkich trzech etapach), zamiast liczyć nowe wyrównanie dla każdej symulacji. Otrzymasz wyniki przed i po kalibracji w identycznych warunkach. <strong>To prototyp: nie zmienia prawdziwych broni, Starć, nagród ani Ekspedycji.</strong></p><button type="button" class="primary" data-wlab-candidate="1" ${weaponCandidateRunning?'disabled':''}>▶ Testuj pierwszą kalibrację (43 200 walk)</button><p class="small muted">6 zestawów × 3 etapy × 4 pancerze × 300 prób × 2 warianty. Mierzymy potencjał obrażeń, nie tylko obrażenia obcięte do PŻ przeciwnika. Przy 100% wygranych liczy się potencjał i szybkość zwycięstwa. Zapis raportu działa lokalnie.</p>${r?`<strong>Ostatni test: ${escape(r.at)}</strong>${content}<button type="button" data-wlab-candidate-copy="1">📋 Kopiuj raport stałej kalibracji</button>`:''}</section>`;
}

// ASHEN v0.4.6.8 — test odpornosci pierwszej kalibracji na atrybuty i modyfikatory.
// Nie modyfikuje wyposazenia ani walk; wykorzystuje lokalny fight() i testSnapshot.
const WEAPON_STRESS_BUILDS=[
 {id:'balanced',name:'Równe atrybuty'},
 {id:'focused',name:'Specjalizacja klasy'}
];
const WEAPON_STRESS_MODS=[
 {id:'none',name:'Bez modyfikatorów',prefix:'none',suffix:'none'},
 {id:'damage',name:'Niszczycielski + Berserkera',prefix:'destructive',suffix:'berserk'},
 {id:'critical',name:'Zabójczy + Egzekutora',prefix:'killer',suffix:'executioner'},
 {id:'speed',name:'Szybki + Łowcy (zgodność warunkowa)',prefix:'quick',suffix:'hunter'}
];
let weaponStressReport=null,weaponStressRunning=false;
function weaponStressKey(){return 'ashen-weapon-stress-v0468-'+devActiveId()}
function weaponStressSave(){try{localStorage.setItem(weaponStressKey(),JSON.stringify(weaponStressReport))}catch{}}
function weaponStressRestore(){try{const x=JSON.parse(localStorage.getItem(weaponStressKey())||'null');if(x?.version===1&&Array.isArray(x.rows)&&x.rows.length===144)weaponStressReport=x}catch{}}
weaponStressRestore();
function weaponStressAttrs(kit,level,focused){
 const a={str:level,dex:level,end:level,per:level,int:level,cha:level};
 if(!focused)return a;
 // Staly budzet sumy atrybutow. Na starcie +/-7, aby uniknac uciecia statystyki do 1.
 const delta=level<9?7:8;
 const changes=kit.id.startsWith('melee')?{str:delta,dex:4,per:-delta,int:-4}:
  kit.id.startsWith('gun')?{per:delta,dex:4,str:-delta,int:-4}:
  kit.id==='ranged'?{dex:delta,per:4,str:-delta,int:-4}:
  {int:delta,per:4,str:-delta,dex:-4};
 for(const [key,change] of Object.entries(changes))a[key]=Math.max(1,a[key]+change);
 return a;
}
function weaponStressAttacks(kit,mod,attrs){
 const model=WEAPON_LAB_MODELS.find(x=>x.id===kit.weapon);
 const scale=WEAPON_CANDIDATE_CLASS_SCALE[kit.id];
 const testModel={...model,newMin:Math.max(1,Math.round(model.newMin*scale)),newMax:Math.max(1,Math.round(model.newMax*scale))};
 const attacks=weaponKitBuild(testModel,kit);
 // Ten sam eksperymentalny bonus Szybki co w porownaniu starego i nowego modelu.
 if(mod.prefix==='quick'&&model.attacks<3&&['Biała 1R','Palna 1R','Palna 2R','Dystansowa 2R'].includes(model.category)){
  const extra=attacks[0];attacks.push({...extra,weapon:{...extra.weapon},power:.45});
 }
 return attacks;
}
function weaponStressRun(){
 if(!state.created||weaponStressRunning)return;
 weaponLabReadControls();
 const saved={...weaponLabConfig},rows=[];
 const n=150,armors=[20,60];
 weaponStressRunning=true;
 try{
  for(const stage of WEAPON_KIT_STAGES){
   const preset=COMBAT_LAB_FOES[stage.enemy];
   const baseEnemy=arenaEnemy(ARENA_STAGES.find(x=>x.level===preset.stage));
   const level=stage.profile==='starter'?8:stage.profile==='average'?17:30;
   for(const build of WEAPON_STRESS_BUILDS){
    for(const mod of WEAPON_STRESS_MODS){
     weaponLabConfig={...saved,rarity:stage.rarity,upgrade:stage.upgrade,workshop:'C',prefix:mod.prefix,suffix:mod.suffix};
     for(const kit of WEAPON_KIT_PROFILES){
      const a=weaponStressAttrs(kit,level,build.id==='focused');
      // Sufiks Łowcy ma bonus percepcji wyłącznie w palnej/dystansowej (jak w głównym teście).
      if(mod.suffix==='hunter'&&(kit.id.startsWith('gun')||kit.id==='ranged'))a.per+=3;
      const def={hp:60+a.end*10,acc:6+a.per*1.3,dodge:3+a.dex*1.1,armor:Math.floor(a.end/4)};
      const attacks=weaponStressAttacks(kit,mod,a);
      const series=[];
      for(const armor of armors){
       const enemy={...baseEnemy,armor};
       const acc={wins:0,rounds:0,potential:0,hp:0,killRounds:0,hits:0,attempts:0,crits:0};
       for(let i=0;i<n;i++){
        const seed=(0x9e3779b9^Math.imul(i+1,2654435761))>>>0;
        const result=fight(enemy,{testSnapshot:{attributes:a,defense:def,attacks},testRandom:combatLabRandom(seed),testMaxRounds:10,testWeaponModel:true});
        const d=result.damageSummary;
        acc.wins+=result.won?1:0;
        acc.rounds+=d.rounds;acc.potential+=d.hero.potential;acc.hp+=result.heroHp;
        acc.killRounds+=result.won?d.rounds:0;
        acc.hits+=d.hero.hits;acc.attempts+=d.hero.attempts;acc.crits+=d.hero.crits;
       }
       series.push({armor,dpr:acc.potential/Math.max(1,acc.rounds),wins:100*acc.wins/n,kill:acc.wins?acc.killRounds/acc.wins:null,hp:acc.hp/n,accuracy:acc.attempts?100*acc.hits/acc.attempts:0,crits:acc.hits?100*acc.crits/acc.hits:0});
      }
      rows.push({stage:stage.name,build:build.name,mod:mod.name,kit:kit.name,attacks:attacks.length,series});
     }
    }
   }
  }
  weaponStressReport={version:1,at:new Date().toLocaleString('pl-PL'),n,rows};
  weaponStressSave();weaponLabOpen=true;
 }catch(e){message='Błąd testu odporności balansu: '+(e?.message||String(e))}
 finally{weaponLabConfig=saved;weaponLabSave();weaponStressRunning=false;render()}
}
function weaponStressSummary(){
 const r=weaponStressReport;if(!r)return [];
 const groups=[];
 for(const stage of WEAPON_KIT_STAGES){for(const build of WEAPON_STRESS_BUILDS){for(const mod of WEAPON_STRESS_MODS){
  const set=r.rows.filter(x=>x.stage===stage.name&&x.build===build.name&&x.mod===mod.name);
  const low=Math.min(...set.map(x=>x.series[0].dpr)),hi=Math.max(...set.map(x=>x.series[0].dpr));
  groups.push({stage:stage.name,build:build.name,mod:mod.name,low,hi,gap:hi>0?100*(hi-low)/hi:0});
 }}}
 return groups;
}
function weaponStressText(){
 const r=weaponStressReport;if(!r)return '';
 const fmt=x=>Number(x).toFixed(1).replace('.',',');
 return [`ASHEN · Odporność balansu klas · ${r.at}`,
 `${r.n} prób × 6 zestawów × 3 etapy × 2 pancerze × 2 rozkłady atrybutów × 4 zestawy modyfikatorów = 43 200 symulacji`,
 'Stałe mnożniki z 0.4.6.7. Rozkład specjalizacji przesuwa atrybuty bez zwiększania ich sumy. Zestaw Szybki+Łowcy działa tylko w zakresie zgodności z modelem.',
 'UWAGA: ten test nie wyrównuje budżetów po dodaniu modyfikatorów, sprawdza ich wpływ.',
 'Rozrzut przy pancerzu 20 (od min do max względem max):',
 'Etap | Atrybuty | Modyfikatory | Minimum | Maksimum | Rozrzut %',
 ...weaponStressSummary().map(x=>[x.stage,x.build,x.mod,fmt(x.low),fmt(x.hi),fmt(x.gap)].join(' | ')),
 '', 'Szczegóły:',
 'Etap | Atrybuty | Modyfikatory | Zestaw | Ataki | Potencjał p20 | Potencjał p60 | Wygrane p20 | Runda zwycięstwa p20 | Celność p20 | Krytyki p20',
 ...r.rows.map(x=>[x.stage,x.build,x.mod,x.kit,x.attacks,...x.series.map(y=>fmt(y.dpr)),fmt(x.series[0].wins),x.series[0].kill===null?'—':fmt(x.series[0].kill),fmt(x.series[0].accuracy),fmt(x.series[0].crits)].join(' | '))].join('\n');
}
function weaponStressCopy(){const t=weaponStressText();if(!t)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>{message='Skopiowano raport odporności balansu.';render()}).catch(()=>window.prompt('Skopiuj raport:',t));else window.prompt('Skopiuj raport:',t)}
function weaponStressHtml(){
 const r=weaponStressReport,fmt=x=>Number(x).toFixed(1).replace('.',',');
 const groups=weaponStressSummary();
 const table=r?`<div class="combat-lab-table-wrap"><table class="weapon-balance-table"><thead><tr><th>Etap</th><th>Atrybuty</th><th>Modyfikatory</th><th>Min p20</th><th>Max p20</th><th>Rozrzut</th></tr></thead><tbody>${groups.map(x=>`<tr><td>${escape(x.stage)}</td><td>${escape(x.build)}</td><td>${escape(x.mod)}</td><td>${fmt(x.low)}</td><td>${fmt(x.hi)}</td><td>${fmt(x.gap)}%</td></tr>`).join('')}</tbody></table></div>`:'';
 return `<section class="weapon-balance-panel weapon-kit-panel"><h4>🧪 Odporność balansu · atrybuty i modyfikatory (0.4.6.8)</h4><p class="small muted">Sprawdzamy stałą kalibrację w <strong>dwóch rozkładach atrybutów</strong> i czterech kombinacjach modyfikatorów. Celem jest wykrycie sytuacji, w których klasa nagle staje się dominująca. Wariant specjalizacji ma taki sam łączny budżet atrybutów jak wariant równy. Zestaw „Szybki + Łowcy” nie zapewnia identycznych efektów wszystkim klasom — jest celowym testem zgodności, nie uczciwym porównaniem uniwersalnych premii.</p>
 <button type="button" class="primary" data-wlab-stress="1" ${weaponStressRunning?'disabled':''}>▶ Sprawdź atrybuty i modyfikatory (43 200 walk)</button><p class="small muted">6 zestawów × 3 etapy × 2 pancerze × 2 profile × 4 kombinacje × 150 prób. Lokalny silnik Starć, 10 rund. Nie zmienia wyposażenia ani nagród. Pełne wyniki dostępne po skopiowaniu raportu.</p>
 ${r?`<strong>Ostatni raport: ${escape(r.at)}</strong>${table}<button type="button" data-wlab-stress-copy="1">📋 Kopiuj pełny raport</button>`:''}</section>`;
}

function weaponLabHtml(){
 const c=weaponLabConfig,r=weaponLabResults;
 const options=(arr,value)=>arr.map(([v,label])=>`<option value="${escape(String(v))}" ${String(v)===String(value)?'selected':''}>${escape(String(label))}</option>`).join('');
 const field=(name,id,arr,val)=>`<label>${name}<select id="${id}">${options(arr,val)}</select></label>`;
 const format=(x,places=1)=>Number(x).toFixed(places).replace('.',',');
 const col=(t,n)=>({wins:format(t.wins/n*100)+'%',draws:t.draws,losses:t.losses,attacks:format(t.attempts/t.rounds,2),accuracy:t.attempts?format(t.hits/t.attempts*100)+'%':'—',crits:t.hits?format(t.crits/t.hits*100)+'%':'—',damage:format(t.damage/t.rounds),taken:format(t.taken/n),rounds:format(t.rounds/n,2),hp:format(t.hpLeft/n),foe:format(t.foeLeft/n)});
 const a=r?col(r.old,r.config.count):null,b=r?col(r.new,r.config.count):null;
 const metrics=r?[['Wygrane',a.wins,b.wins],['Remisy',a.draws,b.draws],['Porażki',a.losses,b.losses],['Ataki na rundę (próby)',a.attacks,b.attacks],['Celność',a.accuracy,b.accuracy],['Krytyki / trafienia',a.crits,b.crits],['Średnie obrażenia na rundę',a.damage,b.damage],['Średnie obrażenia otrzymane / walka',a.taken,b.taken],['Średnia liczba rund',a.rounds,b.rounds],['Średnie pozostałe PŻ gracza',a.hp,b.hp],['Średnie pozostałe PŻ bossa',a.foe,b.foe]]:[];
 return `<details class="combat-lab weapon-lab" ${weaponLabOpen?'open':''}><summary>⚙ Laboratorium wyposażenia · model Necro II / ASHEN (TEST)</summary>
 <div class="combat-lab-content"><p class="muted">Dwa modele porównywane w <strong>tym samym silniku Starć</strong> na identycznym przeciwniku. Wariant nowy używa tabeli 24 broni, zróżnicowanej liczby ataków, celności, przebicia i krytyków. Wariant stary zachowuje podstawowe parametry broni (1 atak), przy tej samej wybranej jakości i ulepszeniu. Prefiksy/sufiksy działają tylko w nowym modelu. Wszystko wyłącznie do testów — bez zapisu i nagród.</p>
 <div class="weapon-lab-presets"><strong>Gotowe testy porównawcze — jednakowe pozostałe ustawienia:</strong>
 <div class="weapon-lab-preset-buttons">${[['A','A · PK / pancerz 20'],['B','B · Snajper / pancerz 20'],['C','C · PK / pancerz 60'],['D','D · Snajper / pancerz 60']].map(([k,label])=>`<button type="button" data-wlab-preset="${k}">${label}</button>`).join('')}</div>
 <small>Ustawiają automatycznie: Boss etap 20, postać średnia (17), 1000 prób, jakość zwykła, Warsztat +0 (model A), prefiks brak, sufiks Egzekutora, jedna broń. Po wybraniu kliknij „Porównaj stare i nowe”.</small>
 </div>
 <div class="combat-lab-config">
 ${field('Broń', 'wlab-id',WEAPON_LAB_MODELS.map(x=>[x.id,x.name]),c.id)}
 ${field('Przeciwnik','wlab-enemy',Object.entries(COMBAT_LAB_FOES).map(([id,x])=>[id,x.label]),c.enemy)}
 ${field('Pancerz celu (testowy)','wlab-armor',[[0,'0 · brak'],[20,'20 · lekki'],[40,'40 · średni'],[60,'60 · ciężki']],c.armor)}
 ${field('Atrybuty postaci','wlab-profile',[['starter','Początkujący (8)'],['average','Średni (17)'],['veteran','Rozwinięty (30)'],['actual','Moja postać']],c.profile)}
 ${field('Próby na wariant','wlab-count',[[10,'10'],[100,'100'],[1000,'1000']],c.count)}
 ${field('Jakość','wlab-rarity',[[0,'Zwykła'],[1,'Ulepszona'],[2,'Rzadka'],[3,'Epicka'],[4,'Legendarna']],c.rarity)}
 ${field('Warsztat','wlab-upgrade',[[0,'+0'],[5,'+5']],c.upgrade)}
 ${field('Model Warsztatu','wlab-workshop',[['A','A: +20'],['B','B: +10 i +8%'],['C','C: +14%']],c.workshop)}
 ${field('Prefiks (nowy model)','wlab-prefix',[['none','Brak'],['precise','Precyzyjny'],['brutal','Brutalny'],['destructive','Niszczycielski'],['killer','Zabójczy'],['quick','Szybki'],['stable','Stabilny']],c.prefix)}
 ${field('Sufiks (nowy model)','wlab-suffix',[['none','Brak'],['hunter','Łowcy'],['sniper','Snajpera'],['berserk','Berserkera'],['executioner','Egzekutora']],c.suffix)}
 <label class="weapon-lab-dual"><input type="checkbox" id="wlab-dual" ${c.dual?'checked':''}> Dwie takie same bronie 1R (test)</label>
 <button class="primary" data-weapon-lab-run="1">▶ Porównaj stare i nowe</button></div>
 ${r?`<div class="combat-lab-outcome"><strong>${escape(r.model.name)} · ${r.config.count} prób · ${escape(r.enemy.name)} · pancerz ${r.enemy.armor}</strong></div>
 <div class="combat-lab-table-wrap"><table><thead><tr><th>Parametr</th><th>Stary model</th><th>Nowy model</th></tr></thead><tbody>${metrics.map(([name,x,y])=>`<tr><th>${escape(name)}</th><td>${escape(String(x))}</td><td>${escape(String(y))}</td></tr>`).join('')}</tbody></table></div>
 <p class="small muted">Użyto ${r.attacks[0]} / ${r.attacks[1]} ataków na rundę. Limit walki 10 rund. Testowy pancerz jest redukowany według istniejącego wzoru ASHEN z limitem 60%; w nowym modelu stosuje się punkty przebicia przed redukcją. Dla modyfikatorów poza zgodnością z klasą broni użyto wyłącznie wstępnego zestawu efektów. Pierwsza trafiona próba nie ma jeszcze specjalnego bonusu „Snajpera”.</p>`:
 '<p class="small muted">Wybierz broń i parametry, następnie uruchom porównanie. Wyniki nie zmieniają ekwipunku.</p>'}
 ${weaponBalanceHtml()}
 ${weaponKitHtml()}${weaponNormalHtml()}${weaponCandidateHtml()}${weaponStressHtml()}
 <details><summary>Lista wszystkich 24 modeli i ról</summary><div class="combat-lab-table-wrap"><table><thead><tr><th>Broń</th><th>Stare dmg / ataki</th><th>Nowe dmg / ataki</th><th>Rola</th></tr></thead><tbody>${WEAPON_LAB_MODELS.map(w=>`<tr><td>${escape(w.name)}</td><td>${w.oldMin}–${w.oldMax} / 1</td><td>${w.newMin}–${w.newMax} / ${w.attacks}</td><td>${escape(w.role)}</td></tr>`).join('')}</tbody></table></div></details>
 <p class="small muted">Eksperyment: nie zmienia prawdziwych Wypraw, Starć, Ekspedycji ani zapisów. Osobny serwerowy silnik Ekspedycji nie jest jeszcze porównywany.</p></div></details>`;
}
// ASHEN 281 V8 — testowe zmiany poziomu Kryjówki tylko w Laboratorium.
// UWAGA: wybór poziomu zapisuje stan i zmienia rzeczywiste bonusy postaci.
// Zwykła rozbudowa pozostaje w Kryjówce i nadal pobiera zasoby.
function bunkerLabPanel(){
 return `<div class="ashen-281-v8-bunker-lab" aria-label="Testowanie poziomów Kryjówki">
 <div class="notice" role="note"><strong>UWAGA · Zmiana prawdziwego zapisu testowego</strong><p>To nie jest podgląd bez skutków. Wybrany poziom pomieszczenia zostaje zapisany i wpływa na aktywne bonusy. Przed testami wyeksportuj zapis JSON w Kryjówce. Test trwale odblokowuje również wszystkie pięć poziomów wskazanego pomieszczenia bez kosztów. Cofnięcie nie zwraca surowców.</p><button type="button" data-page="bunker">Przejdź do Kryjówki i eksportu JSON</button></div>
 <div class="ashen-281-v8-bunker-grid">${Object.entries(BUNKER_ROOMS).map(([id,room])=>{
  const lvl=roomLevel(id),max=Number(state.roomUnlocked?.[id]||lvl);
  return `<section class="ashen-281-v8-bunker-card"><span class="tag">KRYJÓWKA · TEST 1–5</span><h4>${escape(room.name)}</h4><p>Aktywny poziom: <strong>${lvl}/5</strong> · najwyższy odblokowany: ${max}/5</p><p class="small muted">${escape(roomBonusText(id))}</p><div class="ashen-room-level-buttons">${[1,2,3,4,5].map(n=>`<button type="button" data-room-test-level="${id}:${n}" class="${n===lvl?'primary is-current':''}" aria-pressed="${n===lvl}" title="Zmienia zapis i bonusy: poziom ${n}">${n}</button>`).join('')}</div></section>`;
 }).join('')}</div></div>`;
}
// ASHEN Build 281 V6 — wydzielone narzędzia testowe, bez zmian algorytmów.
// Wyniki symulacji oraz planer pozostają lokalne; ustawienia Starć wpływają na tryb testowy.
// Build 281 V99 — narzedzia Strefy Anomalii sa dostepne tylko w Laboratorium.
function zoneLaboratoryPanel(){
 if(!window.AshenZone239)return '<p class="muted">Moduł Strefy jest niedostępny.</p>';
 const session=zone239Read();
 const active=!!session&&session.status!=='finished';
 const options=window.AshenZone239.fullStories.map(story=>`<option value="${escape(story.id)}" ${story.id===session?.story?'selected':''}>${escape(story.region)} · ${escape(story.title)}</option>`).join('');
 const noReward=`<div class="panel"><h4>Powtórki bez nagród</h4><p>Dowolna historia, bez PD, surowców i artefaktów. Rezonator zachowuje termin regeneracji.</p><label for="zone-253-story">Historia testowa</label><select id="zone-253-story" aria-label="Historia do testowania">${options}</select><button type="button" data-zone-test-253="1" ${active?'disabled':''}>Uruchom próbę bez nagród</button>${active?'<p class="small muted">Zakończ obecną historię, aby rozpocząć następną próbę.</p>':''}</div>`;
 const tests=[];
 if(zone245CanRewardTest())tests.push('<button type="button" data-zone-reward-test="1">Jednorazowy test nagród Build 245</button>');
 if(zone246CanRewardTest())tests.push('<button type="button" data-zone-reward-test-246="1">Jednorazowy test nagród Build 246</button>');
 if(zone251CanTest())tests.push('<button type="button" data-zone-test-251="1">Jednorazowy test historii Build 251</button>');
 if(zone252CanTest())tests.push(`<label for="zone-252-test-story">Historia do próby z nagrodami</label><select id="zone-252-test-story">${options}</select><button type="button" data-zone-test-252="1">Jednorazowy test Build 252 z nagrodami</button>`);
 return `<div class="ashen-zone-lab-controls">${noReward}<details class="panel l36-warning"><summary>Zaawansowane testy nagród — mogą zmienić zapis postaci</summary><p class="small muted">Próby uruchamiają rzeczywiste rozliczenia i mogą uruchomić regenerację odpowiednią dla regionu. Korzystaj z kont testowych.</p>${tests.join('')||'<p class="small muted">Brak obecnie dostępnych jednorazowych testów.</p>'}</details><button type="button" data-page="zone">Przejdź do Strefy Anomalii</button></div>`;
}
/* V36 — audyt kopii. Domyślnie odczyt; usuwanie tylko znanych kopii po weryfikacji pliku. */
const ASHEN_RECONNECT_OLD=/^ashen-cloud-reconnect-v152:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9]{10,16}$/i;
const storageV36Verified=new Map();
let storageV36Verification='',storageV36ProofOrigin='';
function storageV36Character(raw){
 try{const x=JSON.parse(raw);return !!x&&x.version===1&&typeof x.name==='string'&&Array.isArray(x.inventory)&&typeof x.equip==='object'&&x.equip!==null}catch{return false}
}
function storageV36Class(key,value){
 // All registered slots and the main legacy/mirror remain protected. Unknown slots never removable.
 const protectedKeys=new Set([KEY,LEGACY_KEY,DEV_ACTIVE,DEV_PROFILES,devProfileSaveKey('main'),...devProfileList().map(p=>devProfileSaveKey(p.id))]);
 if(protectedKeys.has(key))return {kind:'profile',label:key===KEY?'Aktywny zapis':key===DEV_ACTIVE||key===DEV_PROFILES?'Konfiguracja profili':'Chroniony zapis / kopia główna',removable:false};
 const old=key.match(/^(ashen-save-v010|ashen-dev-slot-v021:(?:main|test-[a-z0-9]+-[a-z0-9]+))-(backup-before-import|before-quality-185|backup-before-237-artifacts|backup-before-reset)$/);
 if(old){
  const live=old[1]==='ashen-dev-slot-v021:main'?LEGACY_KEY:old[1];
  const current=localStorage.getItem(live);
  const known=protectedKeys.has(live);
  return {kind:'backup',label:old[2]==='backup-before-import'?'Kopia przed importem (przywracanie)':old[2]==='backup-before-reset'?'Kopia przed resetem':'Kopia migracji',removable:known&&storageV36Character(current)&&storageV36Character(value)};
 }
 if(ASHEN_RECONNECT_OLD.test(key))return {kind:'backup',label:'Historyczna kopia reconnect',removable:typeof value==='string'&&value.length>0};
 if(/^ashen-060-before-online-loot:/.test(key)||/(?:backup-before|before-quality|before-237)/.test(key))return {kind:'backup',label:'Kopia niezweryfikowanego typu · chroniona',removable:false};
 if(/^ashen-(?:weapon-(?:lab|balance|kits|normal|candidate|stress)-v\d+|set-(?:planner|compare|design)|all-sets|evolution)/.test(key))return {kind:'test',label:'Dane dawnych narzędzi',removable:false};
 return {kind:'other',label:'Pozostałe dane · chronione',removable:false};
}
function ashenStorageAudit(){
 const entries=[];
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(key===null)continue;
   const value=localStorage.getItem(key);if(value===null)continue;
   entries.push({key,bytes:(key.length+value.length)*2,owned:key.startsWith('ashen-')||key.startsWith('ASHEN'),...storageV36Class(key,value)});
  }
 }catch(err){return {error:'Odczyt danych przeglądarki jest zablokowany: '+String(err?.message||err)}}
 entries.sort((a,b)=>b.bytes-a.bytes);
 return {entries,bytes:entries.reduce((sum,e)=>sum+e.bytes,0),ashenBytes:entries.filter(e=>e.owned).reduce((sum,e)=>sum+e.bytes,0)};
}
function storageV36CanRemove(key){
 const value=localStorage.getItem(key);
 return storageV36ProofOrigin===location.origin&&value!==null&&storageV36Verified.has(key)&&storageV36Verified.get(key)===value&&storageV36Class(key,value).removable;
}
function storageV36Verify(data){
 storageV36Verified.clear();storageV36ProofOrigin='';
 if(!data||data.format!=='ashen-localstorage-audit-v1'||data.origin!==location.origin||!data.entries||typeof data.entries!=='object'||Array.isArray(data.entries))throw Error('To nie jest pełna kopia pamięci z tego adresu gry.');
 const audit=ashenStorageAudit();if(audit.error)throw Error(audit.error);
 // Require the backup to contain every currently stored registered character, too.
 for(const k of new Set([KEY,LEGACY_KEY,...devProfileList().map(p=>p.id==='main'?LEGACY_KEY:devProfileSaveKey(p.id))])){
  if(localStorage.getItem(k)!==null&&(!Object.prototype.hasOwnProperty.call(data.entries,k)||!storageV36Character(data.entries[k])))throw Error('Kopia nie zawiera wszystkich zapisanych profili postaci.');
 }
 for(const e of audit.entries){
  if(!e.removable)continue;
  const current=localStorage.getItem(e.key);
  if(Object.prototype.hasOwnProperty.call(data.entries,e.key)&&typeof data.entries[e.key]==='string'&&current!==null&&data.entries[e.key]===current&&storageV36Class(e.key,current).removable)storageV36Verified.set(e.key,current);
 }
 storageV36ProofOrigin=location.origin;
 return storageV36Verified.size;
}
let storageV36ReadId=0;
async function storageV36VerifyFile(file){
 const id=++storageV36ReadId;storageV36Verified.clear();storageV36ProofOrigin='';storageV36Verification='';
 try{
  if(!file||file.size>32*1024*1024)throw Error('Wybierz pełną kopię JSON (maks. 32 MiB).');
  const data=JSON.parse(await file.text());if(id!==storageV36ReadId)return;
  const n=storageV36Verify(data);storageV36Verification=n?'Zweryfikowano '+n+' kopii. Możesz usuwać wyłącznie ich niezmienione odpowiedniki.':'Brak zgodnych kopii możliwych do usunięcia. Wykonaj aktualny eksport.';
 }catch(err){if(id!==storageV36ReadId)return;storageV36Verified.clear();storageV36ProofOrigin='';storageV36Verification='Weryfikacja nieudana: '+String(err.message||err)}
 render();
}
function storageV36Remove(key){
 if(page!=='laboratory'||!storageV36CanRemove(key))return false;
 const label=storageV36Class(key,localStorage.getItem(key)).label;
 if(!confirm('Usunąć wyłącznie tę kopię lokalną?\n'+key+'\n'+label+'\nJeśli jest to kopia importu, opcja przywrócenia z tej lokalnej kopii przestanie działać. Zachowaj wyeksportowany plik JSON.'))return false;
 // Re-check the exact current bytes, eligibility and protection after confirmation.
 if(!storageV36CanRemove(key)){storageV36Verification='Kopia zmieniła się. Wykonaj nowy eksport i weryfikację.';render();return false}
 try{
  localStorage.removeItem(key);
  if(localStorage.getItem(key)!==null)throw Error('Nie udało się usunąć kopii.');
  storageV36Verified.delete(key);storageV36Verification='Usunięto wybraną kopię. Aktywne zapisy pozostają nietknięte.';
 }catch(err){storageV36Verification='Błąd usuwania: '+String(err.message||err);render();return false}
 render();return true;
}
function ashenStorageAuditHtml(){
 const data=ashenStorageAudit();if(data.error)return '<div class="notice">'+escape(data.error)+'</div>';
 const mib=bytes=>(bytes/1048576).toFixed(2).replace('.',',')+' MiB';
 const percent=Math.round(data.bytes/(5*1048576)*100);
 const eligible=data.entries.filter(e=>e.removable),possible=eligible.reduce((n,e)=>n+e.bytes,0);
 const groups=[['profile','Zapisy i konfiguracja profili'],['backup','Kopie zapasowe'],['test','Dawne dane testowe'],['other','Pozostałe wpisy']];
 const rows=(entries)=>entries.map(e=>`<tr><td><strong>${escape(e.label)}</strong><small>${escape(e.key)}</small></td><td>${mib(e.bytes)}</td><td>${e.removable?`<button type="button" class="l36-danger" data-storage-v36-remove="${escape(e.key)}" ${storageV36CanRemove(e.key)?'':'disabled'}>Usuń kopię</button>`:'Chronione'}</td></tr>`).join('');
 return `<div class="panel section ashen-storage-audit">
 <div class="l36-memory"><div><h3>Stan pamięci lokalnej</h3><strong class="l36-usage ${percent>=80?'l36-alert':''}">${mib(data.bytes)}</strong><small>Dane ASHEN: ${mib(data.ashenBytes)} · ${data.entries.length} wpisów</small></div><div><h4>Znane kopie do ewentualnego usunięcia</h4><strong>${mib(possible)}</strong><small>${eligible.length} kopii · po weryfikacji pliku i potwierdzeniu</small></div></div>
 <div class="l36-meter" role="progressbar" aria-label="Orientacyjna zajętość pamięci" aria-valuenow="${Math.min(100,percent)}" aria-valuemin="0" aria-valuemax="100"><span class="${percent>=80?'l36-alert':''}" style="width:${Math.max(0,Math.min(100,percent))}%"></span></div>
 <p class="${percent>=80?'l36-alert':'muted'}">${percent>=80?'Uwaga: pamięć prawdopodobnie zbliża się do limitu. Zabezpiecz postać przed dalszymi testami.':'Pamięć poniżej orientacyjnego progu ostrzeżenia.'} Szacunek UTF-16 względem 5 MiB, nie pomiar rzeczywistego limitu przeglądarki.</p>
 <div class="l36-actions"><button type="button" class="primary" data-action="export">Eksportuj aktywną postać (JSON)</button><button type="button" class="primary" data-action="export-storage-audit">Eksportuj pełną kopię pamięci (JSON)</button></div>
 <p class="small muted">Pełna kopia może zawierać dane sesji. Zachowaj ją prywatnie. Nic nie jest usuwane automatycznie.</p>
 <label class="l36-proof">Zweryfikuj pobraną pełną kopię JSON <input type="file" id="l36-backup-file" accept=".json,application/json"></label>
 <p role="status" class="small">${escape(storageV36Verification||'Wybierz pobrany plik. Gra lokalnie porówna zawartość kopii przed udostępnieniem usuwania.')}</p>
 ${groups.map(([kind,title])=>{const subset=data.entries.filter(e=>e.kind===kind);return `<details class="l36-audit-group" data-l36-group="${kind}" ${laboratoryOpen36.has('audit-'+kind)?'open':''}><summary>${title} · ${subset.length} · ${mib(subset.reduce((n,e)=>n+e.bytes,0))}</summary>${subset.length?`<div class="l36-table-wrap"><table><thead><tr><th>Wpis</th><th>Rozmiar (szac.)</th><th>Akcja</th></tr></thead><tbody>${rows(subset)}</tbody></table></div>`:'<p class="small muted">Brak wpisów.</p>'}</details>`}).join('')}
 </div>`;
}
function exportStorageAudit(){
 const data={format:'ashen-localstorage-audit-v1',savedAt:new Date().toISOString(),origin:location.origin,entries:Object.create(null)};
 for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key!==null)data.entries[key]=localStorage.getItem(key);}
 exportSave(data,'ashen-pelna-kopia-pamieci');
 // Download initiation alone is not proof; a matching local file is required.
}
 const merchantArtFiles={scrapper:['scrapper-01.webp','scrapper-02.webp','scrapper-03.webp','scrapper-04.webp','scrapper-05.webp'],armorer:['quartermaster-01.webp','quartermaster-02.webp','quartermaster-03.webp','quartermaster-04.webp','quartermaster-05.webp'],broker:['broker-01.webp','broker-02.webp','broker-03.webp','broker-04.webp','broker-05.webp']};
function artTestCards(){
 function card(name,urls){
  return `<label>${escape(name)}<img loading="lazy" src="${escape(urls[0])}" alt=""><select class="input" data-u17-art>${urls.map((url,i)=>`<option value="${escape(url)}">Etap ${i+1}</option>`).join('')}</select></label>`;
 }
 return Object.entries(merchantArtFiles).map(([id,files])=>card(ASHEN_MERCHANTS[id].name,files.map(f=>'./assets/merchants-v1/'+f))).join('')+
 companionCatalogOrdered().map(([id,c])=>{
  const template=document.createElement('template');
  return card(c.name,[0,1,2].map(n=>{template.innerHTML=companionArt(id,n);return template.content.querySelector('img')?.getAttribute('src')||''}));
 }).join('');
}
function vehicleArtTestCards36(){
 return VEHICLES.map(v=>{const template=document.createElement('template');const urls=(v.id==='foot'?[0]:[0,1,2]).map(n=>{template.innerHTML=vehicleArt(v.id,n);return template.content.querySelector('img')?.getAttribute('src')||''});
 return `<label>${escape(v.name)}<img loading="lazy" src="${escape(urls[0])}" alt=""><select class="input" data-u17-art aria-label="Etap pojazdu ${escape(v.name)}">${urls.map((url,i)=>`<option value="${escape(url)}">Etap ${i+1}</option>`).join('')}</select></label>`;
 }).join('');
}
document.addEventListener('change',e=>{if(e.target.matches('[data-u17-art]'))e.target.previousElementSibling.src=e.target.value});
const laboratoryOpen36=new Set(['memory']);
function labGroup36(id,title,description,body,risk=false){
 return `<details class="ashen-tools-details l36-group ${risk?'ashen-tools-risk':''}" data-l36-section="${id}" ${laboratoryOpen36.has(id)?'open':''}><summary>${title}</summary><div class="l36-content">${description?'<p class="small muted">'+description+'</p>':''}${body}</div></details>`;
}
function laboratory(){
 return section('Narzędzia testowe',`<div class="ashen-281-v6-laboratory ashen-tools-clean l36">
 <div class="ashen-281-v6-lab-hero"><h3>Kontrola gry</h3><p>Diagnostyka, kopie zapasowe i testy rozgrywki.</p></div>
 ${labGroup36('memory','Bezpieczeństwo zapisów','',ashenStorageAuditHtml())}
 ${labGroup36('play','Testowanie rozgrywki','Próby bez nagród nie odblokowują postępu.',`
  <h4>Starcia</h4><div class="arena-test-controls ${arenaTestMode?'is-active':''}"><div><strong>${arenaTestMode?'Tryb testowy aktywny':'Tryb testowy wyłączony'}</strong><p>Można wybierać niedostępne etapy bez PD i łupów.</p></div><button type="button" data-arena-test-toggle="1" aria-pressed="${arenaTestMode}" class="${arenaTestMode?'primary':''}">${arenaTestMode?'✓ Wyłącz tryb testowy':'Włącz tryb testowy'}</button><button type="button" data-page="arena">Przejdź do Starć</button></div>
  <h4>Strefa Anomalii</h4>${zoneLaboratoryPanel()}
  <h4>PvP online</h4><p class="small muted">Diagnostyka oraz testy Z; sprawdzaj ostrzeżenia poszczególnych operacji.</p>${window.ASHEN_ONLINE?.pvpLaboratoryHtml?.()||'<p class="muted">Moduł PvP niedostępny.</p>'}`)}
 ${labGroup36('visual','Symulatory wizualne','Podglądy nie zmieniają zapisów ani premii.',`
 <div class="l36-actions"><button type="button" data-bunker-test30>Otwórz symulator Kryjówki</button><button type="button" data-page="clans">Frakcje · narzędzia testowe osady</button></div><p class="small muted">Symulator osady znajduje się w zakładce Frakcje.</p>
 <details><summary>Handlarze i Towarzysze</summary><div class="u17-art-test">${artTestCards()}</div></details>
 <details><summary>Transport</summary><div class="u17-art-test">${vehicleArtTestCards36()}</div></details>`)}
 ${labGroup36('diagnostic','Diagnostyka katalogu','Audyt katalogu 100 przedmiotów bez przyznawania wyposażenia.',equipmentCatalogPanel())}
 ${labGroup36('mutate','Modyfikacja postaci testowej','',`<div class="notice l36-warning" role="note"><strong>UWAGA · Zmiana zapisanej postaci</strong><p>Przed użyciem wykonaj eksport JSON. Testy mogą trwale zmieniać bonusy, poziomy i wyposażenie.</p></div>
 <h4>Transport · odblokowanie bez kosztów</h4>${VEHICLES.filter(v=>v.id!=='foot'&&!state.ownedVehicles?.includes(v.id)).map(v=>`<button data-vehicle-test-unlock="${v.id}">Odblokuj · ${v.name}</button>`).join('')||'Wszystkie pojazdy są w garażu.'}
 <h4>Poziomy pomieszczeń Kryjówki</h4>${bunkerLabPanel()}<h4>Sety Z i Mistrzostwo</h4>${zLabPanel()}`,true)}
 </div>`);
}
document.addEventListener('toggle',e=>{
 const t=e.target;if(!t?.isConnected)return;
 const key=t.dataset?.l36Section||(t.dataset?.l36Group?'audit-'+t.dataset.l36Group:'');
 if(key){if(t.open)laboratoryOpen36.add(key);else laboratoryOpen36.delete(key)}
},true);
document.addEventListener('change',e=>{if(e.target?.id==='l36-backup-file'&&page==='laboratory'&&e.target.files?.[0])void storageV36VerifyFile(e.target.files[0])});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-storage-v36-remove]');if(b&&!b.disabled)storageV36Remove(b.dataset.storageV36Remove)});
function arena(){
 const a=arenaData(),max=Math.min(ARENA_STAGES.length,a.highest+1);
 if(!arenaChapter||!arenaTestMode&&(arenaSelected>max||arenaChapter>Math.ceil(max/10))){
  arenaSelected=max;
  arenaChapter=Math.ceil(max/10);
 }
 const stage=ARENA_STAGES.find(s=>s.level===arenaSelected)||ARENA_STAGES[0];
 if(arenaReportOpen!==null&&!(arenaReportOpen===-1?arenaTestReport:a.history[arenaReportOpen]))arenaReportOpen=null;
 const locked=!arenaTestMode&&stage.level>max,last=a.history[0];
 const completed=a.highest===ARENA_STAGES.length;
 const chapters=[{id:1,start:1,end:10,title:'Ruiny cywilizacji',tag:'ROZDZIAŁ I'},{id:2,start:11,end:20,title:'Ziemie bezprawia',tag:'ROZDZIAŁ II'},{id:3,start:21,end:30,title:'Skażona strefa',tag:'ROZDZIAŁ III'},{id:4,start:31,end:40,title:'Martwy sektor',tag:'ROZDZIAŁ IV'},{id:5,start:41,end:50,title:'Rdzeń otchłani',tag:'ROZDZIAŁ V'}];
 const activeChapter=chapters.find(c=>c.id===arenaChapter)||chapters[0];
 const shownStages=ARENA_STAGES.filter(s=>s.level>=activeChapter.start&&s.level<=activeChapter.end);
 const total=counts=>Object.values(counts).reduce((n,k)=>n+(Number(k)||0),0);
 const attempts=total(a.attempts),wins=total(a.victories);
 const winRate=attempts?(100*wins/attempts).toLocaleString('pl-PL',{maximumFractionDigits:1})+'%':'—';
 const chapterPicture=id=>`<img class="a24-landscape" src="./assets/ui-281/starcia-v242/rozdzial-${id}.webp" alt="" aria-hidden="true">`;
 return `<section class="section arena24"><div class="arena-screen">
 <div class="arena-hero" >${chapterPicture(activeChapter.id)}<div><h2>STARCIA <button class="a24-help" data-arena-toggle="help" aria-label="Zasady starć" aria-expanded="${arenaHelpOpen}">i</button></h2><strong>${activeChapter.tag} · ${activeChapter.title}</strong>${!completed&&!arenaTestMode&&arenaSelected<max?`<button class="a244-next" data-arena-select="${max}">Przejdź do etapu ${max}</button>`:''}</div><div class="arena-progress"><strong>${a.highest}<span>/${ARENA_STAGES.length}</span></strong><small>${completed?'WSZYSTKIE DOSTĘPNE ETAPY UKOŃCZONE':'POKONANYCH ETAPÓW'}</small><div class="arena-progress-track"><div style="width:${100*a.highest/ARENA_STAGES.length}%"></div></div></div></div>
 ${arenaHelpOpen?'<div class="arena-note">Walczysz automatycznie przez maksymalnie 15 rund. Jeśli obie strony przetrwają, pada remis. Tylko zwycięstwo daje nagrody i otwiera kolejny etap. Za powtórki otrzymujesz 25% PD, złomu i kredytów. Przedmiot bossa zdobywasz raz. Porażka i remis nie niszczą sprzętu. Specjalizacja aktywnego pojazdu oznaczona jako Starcia działa również tutaj (informacja w raporcie).</div>':''}
 ${arenaTestMode?'<div class="ashen-lab-arena-flag">⚗ Aktywny tryb testowania Starć — bez nagród i zapisu postępu. <button data-page="laboratory">Narzędzia testowe</button></div>':''}
 <div class="arena-chapter-tabs" aria-label="Rozdziały Starć">${chapters.map(c=>!arenaTestMode&&c.start>max
 ?`<button type="button" disabled class="arena-chapter-tab" data-chapter-state="locked" aria-pressed="false">${chapterPicture(c.id)}<span>${c.tag}</span><strong>Nieodkryty</strong><small>Ukończ etap ${c.start-1}</small></button>`
 :`<button type="button" data-arena-chapter="${c.id}" data-chapter-state="${a.highest>=c.end?'completed':'available'}" class="arena-chapter-tab ${arenaChapter===c.id?'selected':''}" aria-pressed="${arenaChapter===c.id}" ${arenaChapter===c.id?'aria-current="true"':''}>${chapterPicture(c.id)}<span>${c.tag}</span><strong>${c.title}</strong><small>Etapy ${c.start}–${c.end} ${a.highest>=c.end?'· ✓ ukończony':arenaTestMode?'· TEST':'· '+Math.max(0,a.highest-c.start+1)+'/10'}</small></button>`).join('')}</div><div class="arena-level-grid" aria-label="Wybór poziomu Starć">${shownStages.map(s=>{const done=s.level<=a.highest,isLocked=!arenaTestMode&&s.level>max;return `<button type="button" ${isLocked?'disabled':'data-arena-select="'+s.level+'"'} class="arena-level-btn ${s.boss?'boss':''} ${done?'completed':''} ${isLocked?'locked':''} ${arenaSelected===s.level?'selected':''}" aria-pressed="${arenaSelected===s.level}" title="${isLocked?'Ukończ etap '+(s.level-1):escape(s.name)}">${s.boss&&!isLocked?'♛ ':''}${s.level}${done?' ✓':isLocked?' 🔒':''}</button>`}).join('')}</div>
 <div class="arena-layout"><article class="arena-enemy-card ${stage.boss?'boss':''}"><div class="arena-portrait-wrap"><img src="${arenaArt(stage.level)}" alt="${escape(stage.name)}" loading="eager"><div class="arena-portrait-number">ETAP ${stage.level} / ${ARENA_STAGES.length} ${stage.boss?'· BOSS':''}</div></div><div class="arena-enemy-details"><span class="tag">${stage.boss?'⚔ WALKA Z BOSSEM':'PRZECIWNIK'}</span><h3>${escape(stage.name)}</h3><p class="arena-epithet">${escape(stage.epithet)}</p><p>${escape(stage.description)}</p><p class="arena-story">${escape(stage.story)}</p><div class="arena-stat-grid">${[['PŻ',stage.hp],['Obrażenia',stage.atk.join('–')],['Celność',stage.acc],['Unik',stage.dodge],['Pancerz',stage.armor],['Próby na etapie',Number(a.attempts[stage.level])||0]].map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('')}</div><div class="arena-enemy-actions"><button class="primary" data-arena-fight="${stage.level}" ${locked||state.mission?'disabled':''}>${state.mission?'Wyprawa w toku':locked?'🔒 Pokonaj poprzedniego przeciwnika':arenaTestMode?'🧪 Testuj starcie':stage.boss?'Zmierz się z bossem':'Rozpocznij starcie'}</button>${arenaTestMode?'<span class="tag">Bez nagród i postępu</span>':stage.level<=a.highest?'<span class="tag">✓ Pokonany · można powtórzyć</span>':''}</div><small class="a244-limit">Jeśli po 15 rundach obie strony mają PŻ, walka kończy się remisem.</small></div></article>
 <aside class="arena-sidebar"><div class="arena-note"><span class="tag">TWOJE POSTĘPY</span><div class="arena-progress-stats"><div><span>Wszystkie próby</span><strong>${attempts}</strong></div><div><span class="good">Zwycięstwa</span><strong class="good">${wins}</strong></div><div><span>Odsetek zwycięstw</span><strong>${winRate}</strong></div><div><span class="bad">Porażki</span><strong class="bad">${total(a.losses)}</strong></div><div><span class="arena-draw-text">Remisy</span><strong class="arena-draw-text">${total(a.draws)}</strong></div></div></div>${arena24Reward(stage,a)}</aside></div>
 ${last?arena24Archive(a.history):''}
</div>${arenaReportOpen!==null?`<div class="arena-report-overlay" data-arena-overlay="1"><div class="arena-report-dialog" role="dialog" aria-modal="true" aria-label="Raport starcia, etap ${(arenaReportOpen===-1?arenaTestReport:a.history[arenaReportOpen]).stage}"><div class="arena-report-dialog-toolbar"><span>⚔ RAPORT STARCIA</span><button type="button" data-arena-report-close="1">✕ Wróć do Starć</button></div><div class="arena-report-dialog-scroll">${arenaBattleReport(arenaReportOpen===-1?arenaTestReport:a.history[arenaReportOpen],arenaReportOpen)}</div></div></div>`:''}</section>`;
}

const COMPANIONS={
 dog:{name:'Pies tropiciel',desc:'Najlepszy tropiciel ukrytych skrytek. Może odnaleźć dodatkowy przedmiot na wyprawie.',icon:'🐕'},
 cat:{name:'Kot cieni',desc:'Cichy szabrownik wyszukujący złom i drobiazgi.',icon:'🐈'},
 raven:{name:'Kruk zwiadowca',desc:'Rozpoznaje teren i pomaga zdobywać doświadczenie.',icon:'🐦'},
 rat:{name:'Szczur kanałowy',desc:'Zwinny zbieracz części. Podczas zwycięskich wypraw ma szansę odnaleźć dodatkowe materiały: mechaniczne, elektroniczne lub chemiczne.',icon:'🐀'},
 fox:{name:'Lis pustkowi',desc:'Instynkt poszukiwacza podnosi Szczęście i jakość łupów ze zwykłych wypraw.',icon:'🦊'},
 hawk:{name:'Jastrząb ruin',desc:'Precyzyjnie wskazuje słabe punkty przeciwników. Zwiększa celność w lokalnych walkach PvE.',icon:'🦅'},
 wolf:{name:'Wilk popiołów',desc:'Groźny drapieżnik zwiększający obrażenia podczas lokalnych walk PvE.',icon:'🐺'},
 owl:{name:'Sowa milczenia',desc:'Mistrzyni cichego zwiadu. Przyszły bonus do Wywiadu na Pustkowiach i szpiegowania.',icon:'🦉'},
 monitor:{name:'Waran skażenia',desc:'Odporny na zagrożenia Pustkowi. Przyszły bonus ochronny w Strefie Anomalii.',icon:'🦎'},
 boar:{name:'Dzik pustkowi',desc:'Wytrzymały obrońca. Zwiększa pancerz i zdolność unikania ran.',icon:'🐗'},
 phantom:{name:'Widmowy Kieł',desc:'Pojmany drapieżnik Zony. Jego widmowy impuls destabilizuje obronę i uniki wrogów w lokalnych walkach PvE.',icon:'👻'},
 crusher:{name:'Miażdżyciel Strefy',desc:'Ustabilizowana bestia Anomalii. Potężny cios wspierający kruszy pancerz przeciwnika w lokalnych walkach PvE.',icon:'🦍'}
};
const PET_BONUSES={dog:[12,18,25],cat:[10,15,20],raven:[8,12,16],rat:[15,25,35],fox:[2,4,6],hawk:[2,4,6],wolf:[2,4,6],owl:[2,4,6],monitor:[2,4,6],boar:[2,4,6],phantom:[3,5,8],crusher:[8,12,16]};
const COMPANION_UNLOCK_LEVEL={cat:1,rat:3,dog:5,fox:8,raven:10,hawk:13,boar:15,wolf:20,owl:25,monitor:30,phantom:35,crusher:40};
const COMPANION_TRAIN_LEVEL={cat:[3,8,15],rat:[5,10,17],dog:[7,12,20],fox:[10,16,24],raven:[12,18,25],hawk:[15,21,28],boar:[17,23,30],wolf:[22,28,35],owl:[27,33,40],monitor:[32,38,45],phantom:[37,43,50],crusher:[42,48,55]};
const COMPANION_TRAIN_PET_LEVEL=[2,4,6];
// Sortowanie po poziomie, a nie kolejności wpisania w katalogu.
function companionCatalogOrdered(){return Object.entries(COMPANIONS).sort(([a,ca],[b,cb])=>(COMPANION_UNLOCK_LEVEL[a]??999)-(COMPANION_UNLOCK_LEVEL[b]??999)||ca.name.localeCompare(cb.name,'pl'))}
const ANOMALY_COMPANION_COST={phantom:{cores:2},crusher:{cores:4}}; // wartosci testowe, balans pozniej
const COMPANION_TRAIN_COST=[{credits:200,scrap:60,parts:10},{credits:450,scrap:120,parts:20},{credits:900,scrap:240,parts:40}];
function companionStage(id=companionId()){if(!id)return -1;const n=Number(state.companionLevels?.[id]);return Number.isFinite(n)?Math.max(-1,Math.min(2,Math.trunc(n))):-1}
function petPower(id=companionId()){const stage=companionStage(id);return id&&PET_BONUSES[id]&&stage>=0?PET_BONUSES[id][stage]*(1+0.025*(roomLevel('sanctuary')-1))*(1+0.015*(companionLevel(id)-1)):0}
// Brak limitu poziomów zwierząt. Koszt PD rośnie liniowo: 70, 110, 150...
function companionXpNeed(level){return 70+Math.max(0,Math.floor(Number(level)||1)-1)*40}
function companionTrainRequirements(id){const next=companionStage(id)+1;if(next>2||!COMPANION_TRAIN_LEVEL[id])return null;return {step:next,character:COMPANION_TRAIN_LEVEL[id][next],pet:COMPANION_TRAIN_PET_LEVEL[next],cost:COMPANION_TRAIN_COST[next]}}
function companionTrainBlock(id){const req=companionTrainRequirements(id);if(!req)return '';const missing=[];if(state.level<req.character)missing.push(`postać: poziom ${req.character}`);if(companionLevel(id)<req.pet)missing.push(`zwierzę: poziom ${req.pet}`);return missing.join(' · ')}
function companionProgress(id){return state.companionExperience?.[id]||{level:1,xp:0}}
function companionLevel(id){return Math.max(1,Math.trunc(Number(companionProgress(id).level)||1))}
function companionExp(id){return Math.max(0,Number(companionProgress(id).xp)||0)}
function isCompanionOwned(id){return Array.isArray(state.ownedCompanions)&&state.ownedCompanions.includes(id)}
function gainCompanionXp(amount){
 const id=companionId();if(!id||!isCompanionOwned(id))return;
 const before=companionLevel(id);let level=before,xp=companionExp(id)+Math.max(0,Math.round(amount));
 // Duze paczki PD moga dac kilka poziomow, bez sztucznego maksimum.
 while(xp>=companionXpNeed(level)){xp-=companionXpNeed(level);level++}
 state.companionExperience[id]={level,xp};
 if(level>before)message=`${COMPANIONS[id].name} osiągnął poziom ${level}!`;
}

function companionBonus(id=companionId()){
 if(!id||!PET_BONUSES[id])return '';
 const n=petPower(id),shown=Number(n.toFixed(1));
 if(companionStage(id)<0)return 'Trening I: nieaktywny';
 return id==='dog'?`${Math.min(100,shown)}% szans na dodatkowy łup`:id==='cat'?`+${shown}% złomu`:id==='raven'?`+${shown}% doświadczenia`:id==='rat'?`${Math.min(100,shown)}% szans na dodatkowe materiały`:id==='fox'?`+${Math.floor(n)} Szczęścia`:id==='hawk'?`+${shown} celności w PvE`:id==='wolf'?`+${shown}% obrażeń w PvE`:id==='owl'?`Wywiad / szpiegowanie · etap ${companionStage(id)+1}/3 (integracja w planie)`:id==='monitor'?`Odporność / Anomalie · etap ${companionStage(id)+1}/3 (integracja w planie)`:id==='phantom'?`−${shown} pancerza i uniku wroga w PvE (impuls po trafieniu)`:id==='crusher'?`${Math.min(45,shown)}% szans na Miażdżący Cios w PvE`:`+${shown} pancerza i uniku`;
}
function companionArt(id,stage=companionStage(id)){
 if(!COMPANIONS[id])return '<span>🐾</span>';
 const n=Math.max(1,Math.min(3,Number(stage)+1||1));
 const placeholder=`<div class="ashen-pet-art-placeholder ashen-pet-art-${id}" role="img" aria-label="${escape(COMPANIONS[id].name)} — grafika etapu ${n} w przygotowaniu"><span class="ashen-pet-placeholder-glyph" aria-hidden="true">${COMPANIONS[id].icon}</span><span class="ashen-pet-placeholder-name">${escape(COMPANIONS[id].name.toLocaleUpperCase('pl-PL'))}</span><span class="ashen-pet-placeholder-step">ETAP ${n} · GRAFIKA W PRZYGOTOWANIU</span></div>`;
 // Zatwierdzone ilustracje szczura i lisa: nazwy plikow sa juz ustalone.
 // Jesli obrazy nie zostaly jeszcze przeslane do repo, pozostaw estetyczny placeholder.
 if(id==='rat'||id==='fox'||id==='hawk'||id==='wolf'||id==='owl'||id==='monitor'||id==='cat'||id==='dog'||id==='raven'||id==='boar'){
  return `<div class="ashen-companion-art-file"><img src="./assets/rosters/companion-${id}-${n}.webp?v=${id==='boar'?'boar-unified-20261212-v1':id==='raven'?'raven-unified-20261212-v1':id==='dog'?'dog-unified-20261212-v1':id==='cat'?'cat-unified-20261212-v1':id==='monitor'?'monitor-stages-v1':id==='owl'?'owl-unified-10ea32b-6a2cd96-fa11429-v5':'281-companion-owl-unified-v4'}" alt="${escape(COMPANIONS[id].name)}, etap ${n}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="ashen-companion-art-fallback" style="display:none">${placeholder}</div></div>`;
 }
 
 if(id==='phantom')return `<div class="ashen-companion-art-file"><img src="./assets/rosters/companion-phantom-${n}.webp?v=phantom-tiger-20261212-v1" alt="${escape(COMPANIONS[id].name)}, etap ${n}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="ashen-companion-art-fallback" style="display:none">${placeholder}</div></div>`;
  if(id==='crusher')return `<div class="ashen-companion-art-file"><img src="./assets/rosters/companion-crusher-${n}.webp?v=crusher-20261212-v1" alt="${escape(COMPANIONS[id].name)}, etap ${n}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="ashen-companion-art-fallback" style="display:none">${placeholder}</div></div>`;
 return `<img src="./assets/rosters/companion-${id}-${n}.webp?v=${APP_VERSION}" alt="${escape(COMPANIONS[id].name)}, etap ${n}" loading="lazy">`;
}
function vehicleArt(id,stage=0){
 const v=VEHICLES.find(x=>x.id===id);
 if(!v)return '<span class="ashen-onfoot">🥾</span>';
 if(id==='apc'){
  const n=Math.max(1,Math.min(3,Number(stage)+1||1));
  return `<img src="./assets/rosters/vehicle-apc-${n}.webp?v=apc-20261212-final-v1" alt="${escape(v.name)}, etap ${n}" loading="lazy">`;
 }
 if(id==='quad'){
  const n=Math.max(1,Math.min(3,Number(stage)+1||1));
  return `<img src="./assets/rosters/vehicle-quad-${n}.webp?v=quad-f3cf992-20261212" alt="${escape(v.name)}, etap ${n}" loading="lazy">`;
 }
 return `<img src="./assets/rosters/vehicle-${id}-${id==='foot'?1:stage+1}.webp?v=${APP_VERSION}&load=${VEHICLE_ART_LOAD_TOKEN}" alt="${escape(v.name)}${id==='foot'?'':`, etap ${stage+1}`}" loading="lazy">`;
}
const VEHICLES=[
 {id:'foot',name:'Pieszo',level:1,credits:0,scrap:0,part:0,factor:1,icon:'🥾'},
 {id:'bike',name:'Rower szabrownika',level:5,credits:180,scrap:65,part:0,factor:.85,icon:'🚲'},
 {id:'motorbike',name:'Motocykl zwiadowcy',level:10,credits:800,scrap:180,part:30,factor:.70,icon:'🏍️'},
 {id:'quad',name:'Quad zwiadowczy',level:15,credits:1600,scrap:300,part:55,factor:.60,icon:'🏎️'},
 {id:'buggy',name:'Buggy pustkowi',level:20,credits:2500,scrap:450,part:85,factor:.52,icon:'🚙'},
 {id:'car',name:'Samochód osobowy',level:25,credits:3800,scrap:650,part:120,factor:.46,icon:'🚗'},
 {id:'van',name:'Van / kamper',level:30,credits:5600,scrap:910,part:175,factor:.42,icon:'🚐'},
 {id:'truck',name:'Ciężarówka opancerzona',level:35,credits:8000,scrap:1300,part:230,factor:.38,icon:'🚚'},
 {id:'apc',name:'Transporter pancerny',level:40,credits:11000,scrap:1800,part:320,factor:.34,icon:'🛡️'}
];
// V51.1 — specjalizacja rośnie z trwałym etapem pojazdu, niezależnie od Garażu i modułów.
const VEHICLE_SPECIALIZATIONS51=Object.freeze({
 bike:{name:'Szabrownik',scope:'Wyprawy',key:'scrapPct',values:[10,20,30],unit:'% złomu'},
 motorbike:{name:'Zwiad',scope:'Wyprawy',key:'explore',values:[4,7,10],unit:' p.p. szansy eksploracji (maks. 90%)'},
 quad:{name:'Tropienie',scope:'Wyprawy',key:'luck',values:[2,3,4],unit:' Szczęścia'},
 buggy:{name:'Manewrowość',scope:'Starcia',key:'dodge',values:[2,4,6],unit:' uniku'},
 car:{name:'Wsparcie celowania',scope:'Starcia',key:'accuracy',values:[2,3,5],unit:' celności'},
 van:{name:'Mobilne zaplecze',scope:'Wyprawy',key:'xpPct',values:[5,12,20],unit:'% PD za zwycięstwo'},
 truck:{name:'Osłona pancerna',scope:'Starcia',key:'armor',values:[4,8,12],unit:' pancerza'},
 apc:{name:'Ochrona załogi',scope:'Starcia',key:'hpPct',values:[3,5,8],unit:'% maks. PŻ przed rezonansem'}
});
function vehicleSpecialization51(id=vehicleDef().id,preview=false,stageOverride){
 if(!Object.hasOwn(VEHICLE_SPECIALIZATIONS51,id))return null;
 const owned=Array.isArray(state.ownedVehicles)&&state.ownedVehicles.includes(id);
 if(!preview&&!owned)return null;
 const stage=stageOverride??(owned?vehicleStage(id):0);
 if(!Number.isInteger(stage)||stage<0||stage>2)return null;
 const spec=VEHICLE_SPECIALIZATIONS51[id],value=spec.values[stage];
 return {name:spec.name,scope:spec.scope,key:spec.key,value,stage,label:'+'+value+spec.unit};
}
function vehicleEffect51(spec,key){return spec?.key===key?spec.value:0;}
function vehicleMissionSpec51(m){
 const id=m?.exploration?.vehicle51;
 // V51 przyznawała pełną premię na każdym etapie. Nie zmieniaj trwającej wyprawy.
 const stage=m?.exploration?.vehicleStage511;
 if(stage!==undefined&&(!Number.isInteger(stage)||stage<0||stage>2))return null;
 const spec=typeof id==='string'?vehicleSpecialization51(id,false,stage??2):null;
 return spec?.scope==='Wyprawy'?spec:null;
}
function vehicleSpecializationHtml51(v){
 const spec=vehicleSpecialization51(v.id,true);
 return spec?'<div class="t51-spec"><small>'+escape(spec.name)+' · '+spec.scope+'</small><strong>'+escape(spec.label)+'</strong></div>':'';
}
function vehicleSpecializationProgress511(v){
 const spec=vehicleSpecialization51(v.id,true);
 if(!spec)return '';
 const cfg=VEHICLE_SPECIALIZATIONS51[v.id];
 return '<div class="t34-stage"><h4>Rozwój specjalizacji · '+escape(spec.name)+'</h4>'+cfg.values.map((value,i)=>'<div class="t34-cost-row"><span>Etap '+(i+1)+'/3'+(i===spec.stage?(vehicleOwned34(v.id)?' · obecny':' · po zdobyciu'):'')+'</span><b>'+escape('+'+value+cfg.unit)+'</b></div>').join('')+'</div>';
}
function companionId(){return COMPANIONS[state.companion]?state.companion:null}
function vehicleDef(){return VEHICLES.find(v=>v.id===state.vehicle)||VEHICLES[0]}
// V34: zakupiony etap jest trwały; poprzednie pojazdy nadal można aktywować.
function vehicleUnlockedStage(id=vehicleDef().id){return id==='foot'?0:Math.max(0,Math.min(2,Math.trunc(Number(state.vehicleUpgrades?.[id])||0)))}
function vehicleStage(id=vehicleDef().id){return vehicleUnlockedStage(id)}
function vehicleMigrateStages34(){delete state.vehicleSelectedStages}
const VEHICLE_MODULES={engine:{name:'Silnik',desc:'Skraca czas wypraw',max:3},cargo:{name:'Ładowność',desc:'Zwiększa zdobywany złom',max:3},armor:{name:'Pancerz',desc:'Zwiększa pancerz w walce na zwykłej wyprawie',max:3}};
function vehicleModuleLevel(id,key){return Math.max(0,Math.min(3,Math.trunc(Number(state.vehicleModules?.[id]?.[key])||0)))}
function activeVehicleModule(key){const id=vehicleDef().id;return id==='foot'?0:vehicleModuleLevel(id,key)}
function vehicleTimeFactor(id=vehicleDef().id,preview={}){
 const v=VEHICLES.find(x=>x.id===id)||VEHICLES[0];
 if(v.id==='foot')return 1;
 const stage=preview.stage??vehicleStage(v.id),engine=preview.engine??vehicleModuleLevel(v.id,'engine');
 return v.factor*(1-.08*stage)*(1-.025*(roomLevel('garage')-1))*(1-.04*engine);
}
function travelSeconds(loc){return Math.max(2,Math.ceil(loc.time*vehicleTimeFactor()))}
function vehicleModuleCost(key,level){const m=level+1;return {credits:m*(key==='armor'?430:350),scrap:m*(key==='cargo'?100:80),parts:m*(key==='engine'?30:20)}}
function upgradeVehicleModule(key){
 const v=vehicleDef();if(zone255EquipmentLocked()||v.id==='foot'||!VEHICLE_MODULES[key])return;
 if(!state.ownedVehicles.includes(v.id)){message='Najpierw zdobądź pojazd.';render();return}
 const level=activeVehicleModule(key);if(level>=3)return;
 const cost=vehicleModuleCost(key,level);
 if(state.credits<cost.credits||state.scrap<cost.scrap||getStock('czesci')<cost.parts){message='Brakuje zasobów na ulepszenie modułu.';render();return}
 if(!confirm(`Ulepszyć ${VEHICLE_MODULES[key].name.toLowerCase()} w ${v.name} na poziom ${level+1}/3?\n${cost.credits} kredytów · ${cost.scrap} złomu · ${cost.parts} części`))return;
 state.credits-=cost.credits;state.scrap-=cost.scrap;state.materials.czesci-=cost.parts;
 if(!state.vehicleModules[v.id])state.vehicleModules[v.id]={};state.vehicleModules[v.id][key]=level+1;
 message=`${v.name}: ${VEHICLE_MODULES[key].name} ${level+1}/3.`;save();render();
}
function vehicleModulesPanel(){
 const v=vehicleDef();if(v.id==='foot')return '';
 const blocked=zone255EquipmentLocked();
 return `<section class="t34-frame t34-modules"><h3>Moduły pojazdu · ${escape(v.name)}</h3><div class="t34-grid">${Object.entries(VEHICLE_MODULES).map(([key,mod])=>{
 const level=activeVehicleModule(key),cost=vehicleModuleCost(key,level),afford=vehicleCanAfford34(cost);
 return `<article class="t34-module"><div class="t34-module-head"><h4>${mod.name}</h4><span>${level}/3</span></div><p class="t34-muted">${mod.desc}</p><strong class="t34-benefit">${vehicleModuleEffect34(key,level)}${level<3?' → '+vehicleModuleEffect34(key,level+1):''}</strong>${level>=3?'':`<div class="t34-module-next">${key==='engine'?'<small>Łączne skrócenie: '+vehicleReduction34(v.id)+' → '+vehicleReduction34(v.id,{engine:level+1})+'</small>':''}${vehicleCosts34(cost)}<button type="button" class="primary" data-vehicle-module="${key}" ${blocked||!afford?'disabled':''}>Ulepsz do ${level+1}/3</button></div>`}</article>`;
 }).join('')}</div></section>`;
}
// ASHEN 0.1.54.3: swobodny podgląd testowy zwierząt i pojazdów.
// Ustawienie jest zapisywane; nie kosztuje zasobów i nie wymaga poziomu postaci.
function companionTestSelect(id){
 if(id!=='none'&&!Object.prototype.hasOwnProperty.call(COMPANIONS,id))return;
 if(id!=='none'&&!isCompanionOwned(id))state.ownedCompanions.push(id);
 state.companion=id==='none'?null:id;
 message=id==='none'?'TEST: towarzysz odłączony.':`TEST: wybrano ${COMPANIONS[id].name}, bez kosztów i wymagań.`;
 save();render();
}

let companionGalleryOpen=null;
document.addEventListener('keydown',e=>{
 if(!companionGalleryOpen||page!=='companion')return;
 if(e.key==='Escape'){e.preventDefault();document.querySelector('[data-companion-gallery-close]')?.click()}
 if(e.key==='Tab'&&document.querySelector('.c33-dialog')){e.preventDefault();document.querySelector('[data-companion-gallery-close]')?.focus()}
});

function companionGalleryPanel(){
 const id=companionGalleryOpen;
 if(!id||!COMPANIONS[id])return '';
 const c=COMPANIONS[id],owned=isCompanionOwned(id),locked=!owned&&state.level<COMPANION_UNLOCK_LEVEL[id];
 return `<div class="c33-overlay" data-companion-gallery-overlay="1"><section class="c33-dialog c33-frame" role="dialog" aria-modal="true" aria-labelledby="c33-dialog-title"><header><h3 id="c33-dialog-title">${escape(c.name)}</h3><button type="button" data-companion-gallery-close="1">✕ Zamknij</button></header><div class="c33-dialog-grid"><div class="c33-dialog-art ${locked?'c33-locked-art':''}">${companionArt(id,owned?companionStage(id):-1)}</div><div class="c33-dialog-copy"><p>${escape(c.desc)}</p>${owned?petSummary(id)+companionXpBar33(id)+companionTrainingDetails(id):`<p>${locked?'Od poziomu '+COMPANION_UNLOCK_LEVEL[id]:'Dostępny do pozyskania'}</p><p>${escape(companionAcquireLabel33(id))}</p>${companionTrainingDetails(id,true)}`}${companionScope33(id)}</div></div></section></div>`;
}

function vehicleTestSelect(id){
 const v=VEHICLES.find(v=>v.id===id);if(!v)return;
 state.vehicle=id;
 message=`TEST: wybrano ${v.name}, bez opłat i ograniczeń.`;
 save();render();
}
function testUnlockVehicle(id){
 const v=VEHICLES.find(x=>x.id===id);if(!v||v.id==='foot')return;
 if(!Array.isArray(state.ownedVehicles))state.ownedVehicles=[];
 if(!state.ownedVehicles.includes(id))state.ownedVehicles.push(id);
 message=`TEST: odblokowano pojazd ${v.name} bez opłat. Wybierz „Aktywuj”, aby nim podróżować.`;
 save();render();
}




function chooseCompanion(id){
 if(!COMPANIONS[id]||state.mission)return;
 if(state.companion===id)return;
 if(isCompanionOwned(id)){
  state.companion=id;message=`Aktywny towarzysz: ${COMPANIONS[id].name}.`;save();render();return;
 }
 if(state.level<COMPANION_UNLOCK_LEVEL[id]){message=`${COMPANIONS[id].name} wymaga poziomu postaci ${COMPANION_UNLOCK_LEVEL[id]}.`;render();return}
 const anomalyCost=ANOMALY_COMPANION_COST[id];
 if(anomalyCost){
  const cores=Number(state.cores)||0;
  if(cores<anomalyCost.cores){message=`Aby ustabilizować ${COMPANIONS[id].name}, potrzebujesz ${anomalyCost.cores} rdzeni Anomalii (masz ${cores}).`;render();return}
  if(!confirm(`Ustabilizować i związać na stałe: ${COMPANIONS[id].name}?\nKoszt testowy: ${anomalyCost.cores} rdzeni Anomalii. System pojmania w Strefie zostanie rozbudowany później.`))return;
  state.cores=cores-anomalyCost.cores;state.ownedCompanions.push(id);state.companionLevels[id]=-1;state.companion=id;
  message=`${COMPANIONS[id].name} został ustabilizowany w Legowisku.`;save();render();return;
 }
 const cost=state.ownedCompanions.length?500:0;
 if(state.credits<cost){message=`Potrzebujesz ${cost} kredytów na przygarnięcie towarzysza.`;render();return}
 if(!confirm(`Przygarnąć na stałe: ${COMPANIONS[id].name}${cost?' za '+cost+' kredytów':' bez kosztów'}?`))return;
 state.credits-=cost;state.ownedCompanions.push(id);state.companionLevels[id]=-1;state.companion=id;
 message=`${COMPANIONS[id].name} dołączył do Legowiska i może być wybierany w dowolnej chwili.`;
 save();render();
}
function upgradeCompanion(){
 const id=companionId(),req=companionTrainRequirements(id);
 if(!id||!req||state.mission)return;
 const block=companionTrainBlock(id);
 if(block){message=`Trening ${req.step+1}/3 zablokowany — wymagane: ${block}.`;render();return}
 const {credits,scrap,parts}=req.cost;
 if(state.credits<credits||state.scrap<scrap||getStock('czesci')<parts){message='Brakuje zasobów na szkolenie towarzysza.';render();return}
 if(!confirm(`Rozwinąć ${COMPANIONS[id].name} do treningu ${req.step+1}/3?\nWymagania: postać ${req.character} lvl, zwierzę ${req.pet} lvl.\nKoszt: ${credits} kr., ${scrap} złomu i ${parts} części.`))return;
 state.credits-=credits;state.scrap-=scrap;state.materials.czesci-=parts;
 state.companionLevels[id]=req.step;
 message=`${COMPANIONS[id].name}: ukończono trening ${req.step+1}/3!`;
 save();render();
}
function acquireVehicle(id){
 if(zone255EquipmentLocked())return;const v=VEHICLES.find(x=>x.id===id);if(!v)return;
 if(v.id==='foot'){state.vehicle='foot';message='Wyruszasz pieszo.';save();render();return}
 if(!Array.isArray(state.ownedVehicles))state.ownedVehicles=[];
 // Posiadany (również testowo odblokowany) pojazd można aktywować niezależnie od wymaganego poziomu.
 if(state.ownedVehicles.includes(id)){state.vehicle=id;message='Wybrano pojazd: '+v.name;save();render();return}
 if(state.level<v.level){message='Wymagany poziom: '+v.level;render();return}
 if(state.credits<v.credits||state.scrap<v.scrap||getStock('czesci')<v.part){message='Brakuje zasobów na pojazd.';render();return}
 if(!confirm('Zdobyć '+v.name+' za '+v.credits+' kredytów, '+v.scrap+' złomu i '+v.part+' części?'))return;
 state.credits-=v.credits;state.scrap-=v.scrap;state.materials['czesci']-=v.part;state.ownedVehicles.push(id);state.vehicle=id;message='Zdobyto pojazd: '+v.name+'.';save();render();
}
function upgradeVehicle(){
 if(zone255EquipmentLocked())return;const v=vehicleDef(),lvl=vehicleUnlockedStage();if(v.id==='foot'||lvl>=2||!state.ownedVehicles?.includes(v.id))return;
 const {credits,parts,scrap}=vehicleStageCost34(lvl);
 if(state.credits<credits||state.scrap<scrap||getStock('czesci')<parts){message='Brakuje zasobów na usprawnienie transportu.';render();return}
 if(!confirm('Usprawnić '+v.name+' do poziomu '+(lvl+2)+' za '+credits+' kr., '+scrap+' złomu i '+parts+' części?'))return;
 state.credits-=credits;state.scrap-=scrap;state.materials['czesci']-=parts;state.vehicleUpgrades[v.id]=lvl+1;message='Usprawniono pojazd. Nowy etap został aktywowany.';save();render();
}
const EXPEDITION_STORIES={
 "ruins": [
  "Przy zardzewiałej huśtawce dostrzegasz świeże ślady butów. Podążasz za nimi do klatki schodowej, gdzie za wybitym oknem ktoś urządził sobie kryjówkę.",
  "Na czwartym piętrze blokowiska skrzypi niedomknięte okno. W mieszkaniu wciąż stoi nakryty stół, ale pod obrusem leży tylko gruby kurz i wojskowy notatnik.",
  "Z piwnicy dobiega rytmiczne stukanie. Okazuje się, że wiatr porusza metalową rurą, lecz hałas zwabił już kogoś jeszcze.",
  "W dawnym sklepie spożywczym znajdujesz zapadnię przykrytą lodówką. Prowadzi do wąskiego schowka, którego właściciel nie zdążył opróżnić.",
  "Na ścianie szkoły widnieje kredowy napis: „Nie idź za światłem”. Kilka minut później dostrzegasz słaby blask w głębi sąsiedniego budynku.",
  "Z opuszczonego balkonu spada doniczka i roztrzaskuje się tuż przed tobą. To nie wiatr — na wyższych piętrach ktoś obserwuje twoją drogę.",
  "Zardzewiały tramwaj tarasuje ulicę między blokami. Przeciskasz się przez jego wnętrze, gdzie w ciemności szeleści coś większego od szczura.",
  "W osiedlowej kotłowni pracuje jeszcze stary zegar. Jego wskazówki stanęły dokładnie w godzinie, w której rozpoczął się Czarny Świt.",
  "Za zarośniętym placem zabaw znajdujesz garaż ze świeżo naprawionym zamkiem. Ktoś wrócił tu niedawno i raczej nie życzy sobie gości.",
  "W windzie martwego wieżowca dostrzegasz smugę błota. Ślad prowadzi przez otwarty szyb techniczny do pustej dyżurki dozorcy.",
  "Między dachami rozwieszono prowizoryczny most z desek. Przechodzisz ostrożnie i odkrywasz punkt obserwacyjny z widokiem na całe osiedle.",
  "Na przystanku autobusowym leży mapa miasta, na której zaznaczono czerwonym tuszem kilka piwnic. Jedna z nich znajduje się tuż obok.",
  "W zalanej pralni odnajdujesz ślady małego ogniska. Ktoś ogrzewał się tutaj podczas ostatniej burzy, pozostawiając po sobie kilka drobiazgów.",
  "Z ciemnego mieszkania rozlega się stara audycja radiowa. Gdy docierasz do środka, odbiornik milknie, a na podłodze leży rozładowany akumulator.",
  "Przy osiedlowym śmietniku zauważasz świeżo poruszone płyty chodnikowe. Pod jedną ukryto skrzynkę, lecz jej zawartość ktoś już próbował przejąć.",
  "Na tablicy ogłoszeń ktoś codziennie dopisuje datę i liczbę mieszkańców. Dzisiejsza liczba jest większa niż wczorajsza, chociaż wszystkie bloki wydają się opuszczone.",
  "W piwnicy pod dawną piekarnią odnajdujesz szczelnie zamknięty piec. Po drugiej stronie ściany rozlega się cichy sygnał krótkofalówki i szelest przesuwanych skrzynek.",
  "Na dachu bloku stoi deszczomierz z prowizorycznym filtrem. Ktoś starannie zbiera tu wodę, ale na drzwiach schodów pozostawił ostrzeżenie przed nocnymi gośćmi.",
  "Pomiędzy budynkami ciągnie się kabel zasilający. Prowadzi do mieszkania, gdzie na ścianie wyrysowano dziesiątki kresek oznaczających kolejne dni po Czarnym Świcie.",
  "Przy furtce dawnego przedszkola odnajdujesz świeże odciski dziecięcych butów. W środku ktoś przygotował schronienie, a na stole zostawił mapę bezpiecznej drogi przez ruiny."
 ],
 "hospital": [
  "W rejestracji wciąż wiszą listy pacjentów sprzed katastrofy. Na odwrocie jednej karty ktoś narysował drogę do zamkniętego skrzydła.",
  "W korytarzu oddziału chirurgicznego migocze samotna lampa. Jej przewody prowadzą do pomieszczenia, w którym ktoś niedawno uruchomił generator.",
  "Od strony prosektorium dobiega brzęk metalowej tacy. Zatrzymujesz się za rogiem i obserwujesz ruch cieni na popękanych kafelkach.",
  "W aptece szpitalnej wszystkie półki są puste, poza jedną szafką z zabezpieczonym zamkiem. Pod nogami chrupią resztki rozbitego szkła.",
  "Na ścianie sali zabiegowej zachował się napis: „Strefa B — bez dostępu”. Ktoś wyrwał pieczęć z drzwi zaledwie kilka dni temu.",
  "W pokoju pielęgniarek znajdujesz zeszyt dyżurów. Ostatnie wpisy kończą się zdaniem: „Nie otwierać piwnicy po zmroku”.",
  "Z piwnicznej wentylacji wydobywa się chłodne powietrze. Niewielkie urządzenie wciąż działa, chociaż reszta szpitala dawno zgasła.",
  "W zrujnowanej sali dziecięcej wisi papierowy żuraw. Kiedy go podnosisz, za ścianą słychać przesuwanie ciężkich mebli.",
  "Przechodzisz przez zarośnięty dziedziniec pogotowia. W ambulansie odnajdujesz skrzynkę narzędziową, ale drzwi pojazdu nagle zatrzaskują się za tobą.",
  "W izolatce zachowały się szczelnie zamknięte szafki. Jedna z nich nosi ślady świeżego łomu i odciski zakrwawionej dłoni.",
  "Za zasłoną na końcu korytarza ktoś zbudował prowizoryczne legowisko. Obok pozostawiono kubek jeszcze pachnący gorzkimi ziołami.",
  "Na bloku operacyjnym widzisz ślady stóp prowadzące po suficie technicznym. Podążasz za nimi, zanim odgłosy ucichną.",
  "W magazynie sprzętu medycznego działa awaryjny alarm. Jego monotonny sygnał zagłusza kroki zbliżającego się nieznajomego.",
  "W starej pracowni rentgenowskiej odkrywasz kasetę z czarno-białymi zdjęciami. Jedno przedstawia coś, co nie przypomina ludzkiego szkieletu.",
  "Zamknięta winda nagle rusza o jedno piętro. Kiedy drzwi się otwierają, z kabiny wydobywa się zapach środka odkażającego i mokrej ziemi.",
  "W archiwum oddziału zakaźnego natrafiasz na kartoteki opatrzone pieczęcią „Program Popiół”. Z ostatniej strony wyrwano wszystkie nazwiska lekarzy prowadzących.",
  "Z sufitu sali obserwacyjnej kapie woda, choć na zewnątrz nie padało od tygodni. Kiedy odnajdujesz pękniętą rurę, dostrzegasz świeżo odkręcony zawór.",
  "W punkcie pobrań działa mała chłodziarka podłączona do akumulatora. W środku leży jedna fiolka i kartka z ostrzeżeniem, by nie wynosić jej poza szpital.",
  "Za drzwiami zamkniętej izby przyjęć znajdujesz korytarz pełen wózków. Każdy ustawiono dokładnie w stronę windy, która według planów nie powinna istnieć.",
  "W gabinecie ordynatora znajduje się magnetofon z niedokończonym nagraniem. Głos wspomina o pacjencie, który wracał na oddział nawet po zamknięciu wejść."
 ],
 "outpost": [
  "Przy głównej bramie dostrzegasz nowe ślady opon. Ktoś używał tego posterunku na długo po upadku armii.",
  "Wieża wartownicza trzeszczy pod naporem wiatru. Na górze znajdujesz lornetkę skierowaną w stronę Schronu 17.",
  "Za linią worków z piaskiem leży dziennik służby. Ostatni rozkaz nakazywał zamknąć wszystkie wyjścia, bez względu na liczbę ocalałych.",
  "W hangarze stoi pojazd pozbawiony silnika. Na jego masce ktoś wykreślił mapę pobliskich tuneli wojskowych.",
  "Starannie omijasz zardzewiałe zapory. Pod jedną z nich tkwi przewód alarmowy, najwyraźniej niedawno ponownie podłączony.",
  "Z bunkra łączności dobiegają urwane trzaski radia. W eterze ktoś powtarza trzy cyfry i prosi o natychmiastową ewakuację.",
  "W opuszczonej zbrojowni znajdujesz pustą gablotę z napisem „Prototyp”. Na posadzce widać świeże ślady przeciąganego ładunku.",
  "Na placu apelowym leży przewrócony maszt flagowy. Pod nim zakopano metalową puszkę z dokumentami opatrzonymi pieczęcią sztabu.",
  "Przed wejściem do magazynu amunicji odnajdujesz stary identyfikator. Jego właściciel figuruje jako zaginiony od ponad stu lat.",
  "Pod betonowym schronem odkrywasz korytarz techniczny. W ciemności słychać wolno obracający się wentylator i cichy stuk obcasów.",
  "W kabinie strażnika wisi tablica z nazwiskami wartowników. Wszystkie przekreślono czerwonym markerem, oprócz jednego.",
  "Przy stanowisku radarowym migocze zielona dioda. Panel pokazuje sygnał poruszający się wprost w twoim kierunku.",
  "Za zasiekami znajdujesz niewielki obóz szabrowników. Ogień już zgasł, ale popiół nadal jest ciepły.",
  "W podziemnej sali odpraw dostrzegasz ślady niedawnej walki. Pęknięta szyba zasłania mapę sektorów, których nie ma na żadnym cywilnym planie.",
  "Z betonowego silosu słychać serię krótkich uderzeń. Kiedy otwierasz właz, odkrywasz coś, czego obsługa posterunku próbowała się pozbyć.",
  "Na bocznej bramie posterunku dostrzegasz świeży znak rozpoznawczy nieznanej frakcji. Pod farbą widać starszy numer jednostki, celowo zeszlifowany z metalu.",
  "W schronie dowodzenia odnajdujesz listę transportów, które nigdy nie dotarły do celu. Jeden wpis oznaczono współrzędnymi prowadzącymi wprost pod zabudowania posterunku.",
  "Na stanowisku obserwacyjnym działa ręczny dalmierz. Ktoś wycelował go w drogę do osady i zaznaczył w notatniku godziny przejazdu samotnych wędrowców.",
  "Za magazynem paliwa napotykasz tunel ze śladami ciężkich butów. Na końcu czeka zamknięta skrzynia z rozkazem, którego podpis jest starszy niż sam posterunek.",
  "W koszarach odkrywasz ścianę pokrytą nazwiskami dezerterów. Przy ostatnim widnieje dopisek: „Wrócił sam, ale nie był już jednym z nas”."
 ]
};
function storyForExpedition(id){
 const list=EXPEDITION_STORIES[id]||EXPEDITION_STORIES.ruins;
 if(!state.lastStoryIds||typeof state.lastStoryIds!=='object')state.lastStoryIds={};
 // Unikaj powrotu do jednej z trzech ostatnich historii tej lokacji.
 // Starsze zapisy przechowywały tylko pojedynczy indeks — zachowujemy zgodność.
 const previous=state.lastStoryIds[id];
 const recent=(Array.isArray(previous)?previous:[previous]).filter(x=>Number.isInteger(x)&&x>=0&&x<list.length).slice(-3);
 const available=list.map((_,i)=>i).filter(i=>!recent.includes(i));
 const candidates=available.length?available:list.map((_,i)=>i);
 const picked=candidates[Math.floor(Math.random()*candidates.length)];
 state.lastStoryIds[id]=[...recent,picked].slice(-3);
 return {text:list[picked],id:picked};
}
function reportLocId(r){if(r.route411?.length)return reportLocId(r.route411[0]);return r.location?.includes('szpital')?'hospital':r.location?.includes('Posterunek')?'outpost':'ruins'}
function reportStory(r){return r.story||'Wśród ruin doszło do nieoczekiwanego spotkania. Szczegółowy zapis tej wyprawy pochodzi ze starszej wersji gry.'}
function resolveMissionStage411(m){
 let loc=locations.find(x=>x.id===m.id),enemy=loc.enemies[rand(0,loc.enemies.length-1)],result=fight(enemy,{expedition:true,combat060:true}),xp=result.won?rand(...loc.xp):Math.min(10,Math.ceil(loc.xp[0]*.15)),scrap=result.won?rand(...loc.scrap):0;
 const spec=vehicleMissionSpec51(m);
 const factors=missionRewardFactors52(spec,result.won);xp=missionRewardAmount52(xp,factors.xp);scrap=missionRewardAmount52(scrap,factors.scrap);state.xp+=xp;state.scrap+=scrap;state.battles++;if(result.won)state.wins++;
  // Porażka: bez przedmiotów wyposażenia; niezależne zapasy mogą nadal zostać odnalezione.
  const snapshot=m.exploration||explorationStats();
  const anomaly=result.won?rollAnomaly(loc,snapshot):null;
  const chance=clamp(snapshot.chance+(anomaly?.explore||0),0,95);
  const luck=Math.max(0,Math.floor((Number(snapshot.rawLuck??snapshot.luck)||0)+(anomaly?.luck||0)));
  // V84: zachowaj startowe wartosci oddzielnie od ewentualnej zmiany przez zjawisko.
  // Jest to tylko metryka raportu; zasady losowania pozostaja takie same.
  const exploration={...snapshot,startLuck:Math.max(0,Number(snapshot.luck)||0),startChance:Number(snapshot.chance)||0,
   anomalyLuck:Number(anomaly?.luck)||0,anomalyExplore:Number(anomaly?.explore)||0,
   chance,luck,success:result.won&&Math.random()*100<chance,rarityWeights:modernRarityWeightsFor(loc,luck)};
  const rolledLoot=result.won?pickLoot(loc,exploration,null,m.operation47):[];
  // pickLoot appends the exploration bonus after base items, only if actually awarded.
  const lootSources=rolledLoot.map((_,i)=>exploration.bonusItemAwarded&&i===rolledLoot.length-1?'exploration':null);
  if(result.won&&anomaly?.bonusLoot){for(let i=0;i<anomaly.bonusLoot&&rolledLoot.length<3;i++){
   const extra=pickLoot(loc,{...exploration,success:false},1,m.operation47)[0];if(extra){rolledLoot.push(extra);lootSources.push('resonance')}
  }}
  if(result.won&&rolledLoot.length<3&&companionId()==='dog'&&Math.random()<Math.min(1,petPower('dog')/100)){const extra=pickLoot(loc,{...exploration,success:false},1,m.operation47)[0];if(extra){rolledLoot.push(extra);lootSources.push('companion')}}
 const drops=rolledLoot.map((inst,i)=>{const entry=lootRecord210(inst);return lootSources[i]?{...entry,lootSource:lootSources[i]}:entry});
 const artifactFind=null; // Nowe artefakty wyłącznie w przyszłej Strefie Anomalii.
 // Komponenty nie zaliczaja sie do limitu 1–3 przedmiotow ekwipunku po zwyciestwie.
 // Znaleziska materiałów i zapasów są niezależne od przedmiotów wyposażenia.
 // Przetrwanie: proste znaleziska na każdej wyprawie, bez głodu i opłat pasywnych.
 // Surowce są prywatne; przekazanie frakcji wymaga osobnej decyzji gracza.
 const supplies={food:0,water:0,medical:0};
 const supplyChances={ruins:[.47,.27,.09],hospital:[.43,.41,.32],outpost:[.51,.34,.22]};
 const chances=supplyChances[loc.id]||supplyChances.ruins;
 for(const [i,key] of ['food','water','medical'].entries()){
  if(Math.random()<chances[i]){const qty=rand(1,loc.id==='outpost'?4:3);state.materials[key]=(state.materials[key]||0)+qty;supplies[key]=qty;}
 }
 const special={cores:0,schematics:0};
 if(loc.id==='outpost'&&result.won){
  if(Math.random()<.08){state.cores+=1;special.cores=1;}
  if(Math.random()<.03){state.schematics+=1;special.schematics=1;}
 }
 if(anomaly?.scrap){
  const change=anomaly.scrap<0?-Math.min(state.scrap,-anomaly.scrap):anomaly.scrap;
  state.scrap+=change;scrap+=change;anomaly.scrap=change;
 }
 // Szczur: jeden dodatkowy pakiet materiałów na udanej wyprawie. Nie zabiera slotu łupu i nie powiela premii kota do złomu.
 const ratMaterials={};
 if(result.won&&companionId()==='rat'&&companionStage('rat')>=0&&Math.random()<Math.min(1,petPower('rat')/100)){
  const keys=['czesci','elektronika','tworzywo'];
  const key=keys[Math.floor(Math.random()*keys.length)];
  const quantity=rand(1,3);
  state.materials[key]=(Number(state.materials[key])||0)+quantity;
  ratMaterials[key]=quantity;
 }
 // Lis wpływa na Szczęście przed zapisaniem migawki wyprawy; usunięto błędne nagrody z poprzedniej rewizji.
  if(result.won)gainCompanionXp(({ruins:12,hospital:23,outpost:35}[loc.id]||12));
 const radio40=radioResolve40(m,result.won);
 let levels=levelUp();const story=storyForExpedition(loc.id);return { ...(spec?{transport51:{name:spec.name,label:spec.label}}:{}),...(radio40?{radio40}:{}),...(m.operation47?{operation47:{...m.operation47}}:{}),equipmentSnapshot:m.equipmentSnapshot||null,story:story.text,storyId:story.id,at:new Date(m.ends).toLocaleString('pl-PL'),location:loc.name,enemy:enemy.name,...result,xp,scrap,drops,artifactFind,special,supplies,ratMaterials,exploration,anomaly,drop:drops[0]?.name||null,dropRarity:drops[0]?.rarity||null,levels};
}
// V52: te same czynniki w rzeczywistym rozliczeniu i podglądzie, bez zmiany kolejności mnożenia.
function missionRewardFactors52(spec,won=true){
 return {xp:[1+0.03*(roomLevel('bedroom')-1),companionId()==='raven'?1+petPower('raven')/100:1,1+(won?vehicleEffect51(spec,'xpPct'):0)/100],
  scrap:[companionId()==='cat'?1+petPower('cat')/100:1,1+activeVehicleModule('cargo')*.05,1+(won?vehicleEffect51(spec,'scrapPct'):0)/100]};
}
function missionRewardAmount52(base,factors){return Math.ceil(factors.reduce((v,k)=>v*k,base));}
function aggregateMission411(m,stages){
 const sum=k=>stages.reduce((n,r)=>n+(Number(r[k])||0),0);
 const merge=k=>{const out={};for(const r of stages)for(const [id,v] of Object.entries(r[k]||{}))out[id]=(out[id]||0)+v;return out;};
 const drops=stages.flatMap(r=>r.drops||[]);
 return {route411:stages,location:'Seria wypraw',at:stages.at(-1).at,won:stages.every(r=>r.won),xp:sum('xp'),scrap:sum('scrap'),levels:sum('levels'),drops,special:merge('special'),supplies:merge('supplies'),ratMaterials:merge('ratMaterials'),equipmentSnapshot:m.equipmentSnapshot};
}
// V47.1: stable comparison for snapshots coming through JSON/JSONB.
function missionSnapshotEqual471(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const ak=Object.keys(a).sort(),bk=Object.keys(b).sort();
 return ak.length===bk.length&&ak.every((k,i)=>k===bk[i]&&missionSnapshotEqual471(a[k],b[k]));
}
function missionFailure471(m){return missionFailureState471()?.key===missionFailureKey471(m)?missionFailureState471():null;}
function missionFailureKey471(m){return m?JSON.stringify([m.id,m.started,m.ends]):'';}
function missionFailureState471(){return finish.failure471||null;}
function missionFailureSet471(m,code,detail){
 const text=({quota:'Brak miejsca na zapis wyniku. Zabezpiecz pełną kopię JSON i zwolnij miejsce przez Narzędzia testowe.',save:'Nie udało się zapisać wyniku. Sprawdź dostęp do pamięci przeglądarki i ponów rozliczenie.',snapshot:'Wyposażenie różni się od zapisanego przy starcie. Wyeksportuj postać do diagnostyki.',invalid:'Nieprawidłowe dane wyprawy. Wyeksportuj postać do diagnostyki.',engine:'Błąd rozliczenia wyprawy. Wynik nie został zapisany. Ponów próbę; jeśli błąd powróci, przekaż jego kod.'})[code];
 finish.failure471={key:missionFailureKey471(m),code,text,detail:detail?String(detail).slice(0,200):'',retryAt:Date.now()+5000};
 message=text;
}
function missionFailureHtml471(m){
 const f=missionFailure471(m);if(!f)return '';
 return '<div class="notice mission-failure471" role="alert"><strong>Rozliczenie wstrzymane</strong><p>'+escape(f.text)+'</p>'+(f.code==='engine'&&f.detail?'<small>'+escape(f.detail)+'</small>':'')+'<div class="mission-failure-actions471"><button type="button" class="ashen-graphic-inventory-button" data-mission-retry471>Ponów rozliczenie</button><button type="button" class="ashen-graphic-inventory-button" data-action="export">Eksportuj postać (JSON)</button>'+(f.code==='quota'||f.code==='save'?'<button type="button" class="ashen-graphic-inventory-button" data-action="export-storage-audit">Eksportuj pełną kopię pamięci</button><button type="button" class="ashen-graphic-inventory-button" data-page="laboratory">Pamięć przeglądarki</button>':'')+'</div></div>';
}
function finish(){
 let m=state.mission;if(!m||Date.now()<m.ends)return;
 if(m.operation47!==undefined&&!validMissionOperation47(m)){missionFailureSet471(m,'invalid');return false;}
 if(m.route411!==undefined&&!validMissionRoute411(m)){missionFailureSet471(m,'invalid');return false;}
 if(m.equipmentSnapshot&&!missionSnapshotEqual471(zone255MissionSnapshot(),m.equipmentSnapshot)){missionFailureSet471(m,'snapshot');return false;}
 const backup=JSON.stringify(state);
 try{
  let report;
  if(m.route411){let at=m.started;const stages=m.route411.map(x=>{const start=at;at+=x.durationMs;const r=resolveMissionStage411({...m,id:x.id,started:start,ends:at,durationMs:x.durationMs});delete r.equipmentSnapshot;return r;});report=aggregateMission411(m,stages);}
  else report=resolveMissionStage411(m);
  state.reports.unshift(report);
 state.reports=state.reports.slice(0,30);missionArchiveItem=-1;missionArchivePage=0;missionExpand.report=false;state.mission=null;state.missionOutcomePending=true;
 storyUnlockFirstMission(); // Pierwszy powrót: także przy porażce; jednorazowy wpis fabularny.
 // Fabuła i dostęp do Starć nie zależą od samouczka. Zakończenie pierwszej
 // wyprawy zamyka jego wprowadzenie bez powtórek po zmianie zakładki.
 if(state.tutorial&&state.tutorial.step!=='done'&&!state.tutorial.firstMissionCompleted){
  state.tutorial.firstMissionCompleted=true;
  state.tutorial.firstMissionStarted=true;
  if(!state.tutorial.guides||typeof state.tutorial.guides!=='object')state.tutorial.guides={};
  // Zostaw 6/7. Pierwszy trop sam zasłoni samouczek na moment,
  // a po scenie to użytkownik przełączy 6/7 na 7/7.
  state.tutorial.step='waiting';
  ashenTourDeferred=null;ashenTourWaitAcknowledged=false;
 }
 message=''; // Pełny raport wyprawy jest już wyświetlany na ekranie Wypraw.
 if(!save()){
  const reason=typeof lastSaveError471!=='undefined'?lastSaveError471:null;
  throw Object.assign(Error('save'),{missionSave471:true,reason});
 }
 finish.failure471=null;return true;
 }catch(err){
  const restored=JSON.parse(backup);for(const k of Object.keys(state))delete state[k];Object.assign(state,restored);
  const reason=err?.reason,code=err?.missionSave471?(reason?.name==='QuotaExceededError'||reason?.code===22||reason?.code===1014?'quota':'save'):'engine';
  missionFailureSet471(m,code,code==='engine'?(err?.name||'Error')+': '+(err?.message||err):'');
  if(typeof console!=='undefined')console.warn('ASHEN: rozliczenie wyprawy cofnięte',code,err);
  return false;
 }
}
function sync(){if(!state.rooms||typeof state.rooms!=='object')state.rooms={};if(!state.roomUnlocked||typeof state.roomUnlocked!=='object')state.roomUnlocked={};for(const id of ['bedroom','storage','workshop','sanctuary','garage','infirmary']){const lv=roomLevel(id);state.rooms[id]=lv;state.roomUnlocked[id]=Math.max(lv,Math.min(5,Math.max(1,Number(state.roomUnlocked[id])||1)))}if(!state.companionLevels||typeof state.companionLevels!=='object')state.companionLevels={};
 if(state.companion==='falcon')state.companion='raven';
 if(!Array.isArray(state.ownedCompanions))state.ownedCompanions=[];
 const owned=new Set(state.ownedCompanions.filter(id=>Object.prototype.hasOwnProperty.call(COMPANIONS,id)));
 if(state.companion&&COMPANIONS[state.companion])owned.add(state.companion);
 state.ownedCompanions=Array.from(owned);
 // Migracja 0.5.2: wcześniej każde posiadane zwierzę miało od razu trening I.
 // Zachowujemy wszystkie już zdobyte etapy; dopiero nowe zwierzęta zaczynają od 0/3.
 if(state.companionTrainingSchema!==1){for(const id of owned)if(state.companionLevels[id]===undefined)state.companionLevels[id]=0;state.companionTrainingSchema=1}
 if(!state.companionExperience||typeof state.companionExperience!=='object'||Array.isArray(state.companionExperience))state.companionExperience={};
 for(const id of Object.keys(COMPANIONS)){const old=state.companionExperience[id];if(!old)continue;
  const level=Math.max(1,Math.trunc(Number(old.level)||1));
  state.companionExperience[id]={level,xp:Math.max(0,Math.min(companionXpNeed(level)-1,Math.trunc(Number(old.xp)||0)))};
 }
 const oldVehicleMap={wreck:'buggy',offroad:'buggy',camper:'van'};if(oldVehicleMap[state.vehicle])state.vehicle=oldVehicleMap[state.vehicle];if(Array.isArray(state.ownedVehicles))state.ownedVehicles=[...new Set(state.ownedVehicles.map(id=>oldVehicleMap[id]||id))];if(!state.vehicle||!VEHICLES.some(v=>v.id===state.vehicle))state.vehicle='foot';if(!Array.isArray(state.ownedVehicles))state.ownedVehicles=[];state.ownedVehicles=[...new Set(state.ownedVehicles.filter(id=>VEHICLES.some(v=>v.id===id&&id!=='foot')))];if(state.vehicle!=='foot'&&!state.ownedVehicles.includes(state.vehicle))state.ownedVehicles.push(state.vehicle);if(!state.vehicleModules||typeof state.vehicleModules!=='object'||Array.isArray(state.vehicleModules))state.vehicleModules={};for(const v of VEHICLES){if(v.id==='foot')continue;const data=state.vehicleModules[v.id];state.vehicleModules[v.id]={};for(const key of Object.keys(VEHICLE_MODULES))state.vehicleModules[v.id][key]=Math.max(0,Math.min(3,Math.trunc(Number(data?.[key])||0)))}if(!state.vehicleUpgrades||typeof state.vehicleUpgrades!=='object')state.vehicleUpgrades={};for(const [legacy,current] of Object.entries(oldVehicleMap)){if(state.vehicleUpgrades[legacy]!==undefined)state.vehicleUpgrades[current]=Math.max(Number(state.vehicleUpgrades[current])||0,Number(state.vehicleUpgrades[legacy])||0)}// V34: stare wybory niższego etapu nie mają już zastosowania.
 vehicleMigrateStages34();
 if(!companionId())state.companion=null;regen();if(state.mission&&!state.mission.equipmentSnapshot)state.mission.equipmentSnapshot=zone255MissionSnapshot();if(state.mission&&Date.now()>=state.mission.ends){const f=missionFailure471(state.mission);if(!f||Date.now()>=f.retryAt)finish();if(state.mission&&missionFailure471(state.mission))return;}save()}
function bar(label,val,max,color=''){return `<div class="small muted">${label}: ${val} / ${max}</div><div class="bar ${color}"><div class="fill" style="width:${clamp(val/max*100,0,100)}%"></div></div>`}
function card(title,body){return `<div class="tile"><h3>${title}</h3>${body}</div>`}
function section(title,body){return `<section class="section"><h2>${title}</h2>${body}</section>`}
const NAV_MENU_ITEMS=[
 ['character','Postać','character','survivor'],
 ['chronicle','Kronika','messages','comms'],
 ['messages','Wiadomości','messages','comms'],
 ['inventory','Ekwipunek','inventory','gear'],
 ['missions','Wyprawy','missions','expedition'],
 ['zone','Strefa Anomalii','zone','anomaly'],
 ['arena','Starcia','arena','combat'],
 ['pvp','PvP','pvp','combat'],
 ['clans','Frakcje','clans','faction'],
 ['expeditions','Ekspedycje','expeditions','expedition'],
 ['bunker','Kryjówka','bunker','base'],
 ['workshop','Warsztat','workshop','craft'],
 ['storage','Magazyn','storage','gear'],
 ['merchants','Handlarze','storage','craft'],
 ['companion','Towarzysze','companion','companion'],
 ['transport','Transport','transport','transport'],
 ['players','Gracze','players','survivor'],
 ['laboratory','Narzędzia testowe','laboratory','lab']
];
function nav(){
 const unread=window.ASHEN_ONLINE?.unreadCount?.()||0;
 return NAV_MENU_ITEMS.map(([k,label,icon,theme])=>{
  const badge=k==='messages'&&unread?`<span class="ashen-nav-badge" aria-label="${unread} nieprzeczytanych wiadomości">${unread}</span>`:'';
  const itemLabel=label;
  const locked=!tutorialPageAllowed(k);
  return `<button data-page="${k}" data-nav="${theme}" class="ashen-nav-button ${page===k?'active':''} ${locked?'ashen-tutorial-locked':''}" ${locked?'disabled aria-disabled="true" title="Odblokujesz po wprowadzeniu do gry"':''} aria-current="${page===k?'page':'false'}"><span class="ashen-nav-icon" aria-hidden="true"><img src="./assets/emblems-v26/${icon}.webp" alt="" decoding="async"></span><span class="ashen-nav-text">${escape(itemLabel)}</span>${badge}</button>`;
 }).join('')
}
function home(){return `<div class="hero"><div class="sub">SEKTOR 17 · ROK 2197</div><h1>Witaj na Pustkowiach, ${escape(state.name)}</h1><p class="muted">Świat po Czarnym Świcie nie wybacza błędów. Przeszukuj ruiny, walcz o przetrwanie i zbieraj wyposażenie.</p><button class="primary" data-page="missions">Wyrusz na wyprawę →</button></div><div class="grid">${card('Postać',`<div class="value">Poziom ${state.level}</div>${bar('Doświadczenie',state.xp,xpNeed(),'gold')}`)}${card('Zasoby',`<div class="value">${state.scrap} złomu</div><p>Energia: bez limitu (testy)</p>`)}${card('Przetrwanie',`<div class="value">${state.wins}/${state.battles}</div><p>Wygrane walki / wszystkie walki</p>`)}</div><div class="divider"></div>${card('Sygnał z radiostacji',`<p>Na północ od schronu wykryto aktywność. Pierwsza wyprawa do ruin osiedla jest dostępna już teraz.</p><button data-page="missions">Sprawdź lokacje</button>`)}`}
function characterPortrait(id=state.origin,gender=state.gender){return `./assets/characters/${characterAssetBase(id,gender)}.webp`}
function characterFigure(id=state.origin,gender=state.gender){return `./assets/characters/${characterAssetBase(id,gender)}-full.png?v=${APP_VERSION}`}
function companionVisual(id){return companionArt(id)}

// Podsumowanie siły bojowej — wartości wyliczane tymi samymi regułami co walka.
// Fixed PvE values for both the character sheet and attribute previews.
// Conditional bonuses (round, target, dodge, miss) are resolved only in fight().
function characterPveStats(a,attacks,options={}){
 const se=setEngineEffects().effects,pet=companionId(),d=heroDefense(options),spec=options.arena51&&!options.expedition?vehicleSpecialization51():null;
 const engine=window.Ashen250PveResonance,sim=window.Ashen249Resonance;
 const tiers=engine?.snapshot(state.artifactStock||[],Object.values(state.equip||{}),window.Ashen060Catalog?.artifact_effects||[],sim,state.inventory||[])||{};
 const type=w=>weaponStyle(w)==='firearm'?(w.slot==='hand2'?'firearm2':'firearm1'):weaponStyle(w);
 const def=engine?.defense(tiers,sim,[...new Set(attacks.map(x=>type(x.weapon)))])||{};
 const initiative=a.dex+(se.initiative||0)+(se.master_armor_agile===1?6:0);
 const hawk=pet==='hawk'?petPower('hawk'):0,wolf=pet==='wolf'?petPower('wolf'):0;
 function shot(x){
  const w=x.weapon,rp=engine?.weapon(tiers,sim,type(w))||{};
  const tuned=rp.perception?{...a,per:a.per+rp.perception}:a;
  const base=weaponAccuracy(a,w),acc=weaponAccuracy(tuned,w)+hawk+(se.accuracy||0)+(rp.accuracy||0)+(spec?vehicleEffect51(spec,'accuracy'):0);
  const crit=clamp(5+tuned.per*.5+(w.critPp||0)+(se.critChance||0),0,35);
  const factor=1+(se.damagePct||0)/100+(rp.damagePct||0)/100+wolf/100;
  const raw=weaponDamageRange(tuned,w,x.power);
  const scale=n=>Math.max(1,Math.floor(n*factor));
  return {low:scale(raw.low),high:scale(raw.high),base,acc,crit,weaponBonus:w.accuracy||0};
 }
 return {shot,tiers,initiative,critBonus:se.critDamagePct||0,extraHp:def.hp||0,
  defense:{...d,hp:d.hp+(def.hp||0),armor:d.armor+(def.armor||0),dodge:d.dodge+(def.dodge||0)}};
}
// Jeden podgląd lokalnego PvE 0.6 dla Postaci, Ekwipunku i zamiany sprzętu.
function pveCombatSummary(options={}){
 const attributes=attrs(),sequence=heroAttacks({combat060:true});
 const stats=characterPveStats(attributes,sequence,options),defense=stats.defense;
 const attackRanges=sequence.map(x=>({...x,...stats.shot(x)}));
 const range=attackRanges.reduce((sum,x)=>({low:sum.low+x.low,high:sum.high+x.high}),{low:0,high:0});
 const main=attackRanges[0];
 return {attributes,stats,defense,attackRanges,range,attacks:sequence.length,weapon:main?.weapon,
  accuracy:main?main.acc+main.weaponBonus:0,crit:main?.crit??0,
  critMultiplier:(main?.weapon.combatV2&&main.weapon.labCritMultiplier||1.6)*(1+stats.critBonus/100),
  hp:defense.hp,armor:defense.armor,dodge:defense.dodge};
}
function attackCountText(n){
 return n+' '+(n===1?'atak':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'ataki':'ataków');
}
function critText(chance){return chance.toFixed(1).replace('.',',')+'%'}
function multiplierText(n){return '×'+n.toFixed(2).replace('.',',')}
function combatPanel(){
 const {attributes:a,attackRanges:attacks,stats,defense:d,range,accuracy:mainAcc,crit,critMultiplier}=pveCombatSummary(),init=stats.initiative;
 const armor=d.armor,dodge=d.dodge;
 const groups=[];
 for(const x of attacks){
  const last=groups[groups.length-1];
  if(last&&last.weapon===x.weapon&&last.hand===x.hand&&last.extra===!!x.extra&&last.power===x.power)last.count++;
  else groups.push({...x,extra:!!x.extra,count:1});
 }
 const minHit=attacks.length?Math.min(...attacks.map(x=>x.low)):0;
 const maxHit=Math.max(0,...attacks.map(x=>x.high));
 const mainStyle=attacks.length?WEAPON_STYLES[weaponStyle(attacks[0].weapon)]:null;
 const fmt=x=>Number(x).toFixed(1).replace('.',',');
 const attackRows=groups.map((x)=>{
  const w=x.weapon,style=WEAPON_STYLES[weaponStyle(w)],range=x,{base,acc,crit,weaponBonus}=range;
  const parts=`Baza ${fmt(base)}${acc!==base?' · premie '+(acc>base?'+':'')+fmt(acc-base):''}${weaponBonus?' · broń '+(weaponBonus>0?'+':'')+fmt(weaponBonus):''}`;
  return `<tr><td><strong>${escape(w.name)}</strong><small>${attackCountText(x.count)} · ${x.hand==='right'?'prawa':'lewa'} ręka${x.extra?' · dodatkowe':''} · ${Math.round(x.power*100)}% mocy</small><small>${escape(style.label)}</small></td><td><strong>${range.low}–${range.high}</strong><small>za jeden atak</small></td><td><strong>${x.count}× (${range.low}–${range.high})</strong><small>${x.count*range.low}–${x.count*range.high} w serii</small></td><td>${fmt(acc+weaponBonus)} pkt<small>${parts}</small></td><td>${fmt(crit)}%</td></tr>`;
 }).join('');
 return `<section class="ashen-combat-panel ashen-281-combat" aria-label="Siła bojowa">
  <div class="ashen-combat-heading"><div><h3>Siła bojowa</h3></div><span class="ashen-combat-attack-count">Ataki na rundę <strong>${attacks.length}</strong></span></div>
  <div class="ashen-281-combat-top" aria-label="Szybkie podsumowanie walki">
   <div class="ashen-281-combat-feature ashen-281-combat-feature-damage"><span class="ashen-281-combat-label">OBRAŻENIA SERII</span><strong>${range.low}–${range.high}</strong><small>Cała seria przed unikami i pancerzem wroga</small><i aria-hidden="true" class="combat18 c0"></i></div>
   <div class="ashen-281-combat-feature"><span class="ashen-281-combat-label">JEDNO TRAFIENIE</span><strong>${minHit}–${maxHit}</strong><small>Od najsłabszego do najsilniejszego ataku w serii</small><i aria-hidden="true" class="combat18 c1"></i></div>
   <div class="ashen-281-combat-feature"><span class="ashen-281-combat-label">PUNKTY ŻYCIA</span><strong>${d.hp}</strong><small>Maksymalna liczba PŻ w walce</small><i aria-hidden="true" class="combat18 c2"></i></div>
   <div class="ashen-281-combat-feature"><span class="ashen-281-combat-label">PANCERZ</span><strong>${armor}</strong><small>Zmniejsza otrzymywane obrażenia</small><i aria-hidden="true" class="combat18 c3"></i></div>
  </div>
  <div class="ashen-281-combat-secondary ashen-281-v13-secondary" aria-label="Pozostałe parametry walki">
   <div class="ashen-281-v13-combat-card"><i aria-hidden="true" class="combat18 c4"></i><div class="ashen-281-v13-combat-copy"><span>Uniki</span><strong>${fmt(dodge)} pkt</strong><small>Zwiększają szansę na uniknięcie ataku</small></div></div>
   <div class="ashen-281-v13-combat-card"><i aria-hidden="true" class="combat18 c5"></i><div class="ashen-281-v13-combat-copy"><span>Celność broni głównej</span><strong>${fmt(mainAcc)} pkt</strong><small>Wpływa na szansę trafienia przeciwnika</small></div></div>
   <div class="ashen-281-v13-combat-card"><i aria-hidden="true" class="combat18 c6"></i><div class="ashen-281-v13-combat-copy"><span>Inicjatywa</span><strong>${init+1}–${init+20}</strong><small>Wyższa wartość pomaga działać wcześniej</small></div></div>
   <div class="ashen-281-v13-combat-card"><i aria-hidden="true" class="combat18 c7"></i><div class="ashen-281-v13-combat-copy"><span>Trafienia krytyczne</span><strong class="crit211-values"><span>${critText(crit)}</span><span>${multiplierText(critMultiplier)}</span></strong><small class="crit211-labels"><span>Szansa na krytyk</span><span>Obrażenia krytyczne</span></small></div></div>
  </div>
  <details class="ashen-281-combat-detail"><summary><span>Szczegóły ataków i broni</span><span class="ashen-281-combat-expand">▾</span></summary>
   <div class="ashen-combat-scroll"><table class="ashen-combat-table"><thead><tr><th>Broń i ataki</th><th>Jedno trafienie</th><th>Seria</th><th>Celność</th><th>Krytyk</th></tr></thead><tbody>${attackRows}</tbody></table></div>
   ${mainStyle?`<div class="ashen-combat-specialization"><strong>${escape(mainStyle.label)}</strong><span>${escape(mainStyle.desc)}</span></div>`:''}
   <p class="ashen-combat-note">Statystyki uwzględniają stałe premie w PvE. Efekty zależne od przebiegu walki pojawiają się w trakcie starcia. W PvP wartości mogą się różnić.</p>
  </details>
  <details class="ashen-281-combat-detail"><summary><span>Obrona i sposób liczenia statystyk</span><span class="ashen-281-combat-expand">▾</span></summary>
   <div class="ashen-281-combat-defense">
    <div><span>Maksymalne PŻ</span><strong>${d.hp}</strong></div><div><span>Pancerz łącznie</span><strong>${armor}</strong></div>
    <div><span>Uniki</span><strong>${fmt(dodge)} pkt</strong></div><div><span>Redukcja od pancerza</span><strong>${fmt17(100*armor/(100+armor))}%</strong></div>
    <div><span>Premia pancerza z zestawów</span><strong>+${d.setArmor}%</strong></div><div><span>Wytrzymałość</span><strong>${a.end}</strong></div>
   </div>
   <p class="ashen-combat-note"><strong>Inicjatywa:</strong> gra losuje liczbę od 1 do 20 i dodaje Zręczność (${a.dex})${init!==a.dex?" oraz premię do inicjatywy ("+fmt17(init-a.dex)+")":""}. Dlatego Twój zakres to ${init+1}–${init+20}.</p>
   <p class="ashen-combat-note"><strong>Celność:</strong> im wyższa celność, tym łatwiej trafić przeciwnika. W PvE po udanym rzucie na trafienie wróg może jeszcze wykonać unik.</p>
   <p class="ashen-combat-note"><strong>Pancerz:</strong> zmniejsza obrażenia. Podana redukcja zakłada, że przeciwnik nie przebija pancerza.</p>
  </details>
 </section>`;
}

const MISSION_HELP22={
 zoneRules:{title:'Zasady Strefy Anomalii',icon:'./assets/emblems-v26/arena.webp',text:'Każdy region regeneruje się niezależnie (12 / 24 / 36 / 48 / 72 h). Możesz prowadzić jedną historię naraz. Po jej zakończeniu wybierz inny gotowy region. Dalsze regiony wymagają postępu w Starciach i ukończenia historii w poprzednim regionie. Ekwipunek jest zablokowany podczas historii. Szansa na artefakt na karcie to wartość bazowa — decyzje, wynik walki i Szczęście wpływają na końcowe losowanie.'},
 missionRules:{title:'Zasady wypraw',icon:'./assets/emblems-v26/arena.webp',text:'Ekwipunek jest zablokowany na czas wyprawy. Szczęście jest zapisywane przy wyruszeniu; zdarzenie Rezonansu może zmienić je dla tej wyprawy. Łupy przyznawane są automatycznie po zakończeniu. Szanse jakości na kartach uwzględniają Szczęście, przed wpływem zjawisk. Centrum dowodzenia od poziomu 1 pozwala zaplanować kilka wypraw naraz (5 na poziom, maksymalnie 25). Od poziomu 4 można łączyć lokacje w trasie. Łączny czas i koszt energii to suma wypraw, a każda ma własne wyniki. Jeden raport po powrocie; bez pauzy i zmian wyposażenia w trakcie.'},
 missionExplore:{title:'Szansa eksploracji',icon:'./assets/emblems-v26/arena.webp',text:'Szansa na dodatkowy przedmiot PO zwycięstwie, przed wpływem zjawisk. Zależy od Percepcji, Inteligencji i Zręczności. Motocykl zwiadowcy daje +4 / +7 / +10 p.p. zależnie od etapu (do 90% przed zjawiskiem). Nie jest szansą zwycięstwa.'},
 missionLoot:{title:'Łupy',icon:'./assets/emblems-v26/inventory.webp',text:'Po zwycięstwie otrzymujesz 1–3 przedmioty wyposażenia. Zapasy i materiały są liczone osobno. Łupy przyznawane są automatycznie.'},
 missionPhenomenon:{title:'Zjawisko Rezonansu',icon:'./assets/emblems-v26/arena.webp',text:'Szansa na losowe wydarzenie po zwycięstwie: może ułatwiać lub utrudniać eksplorację, zmieniać jakość znalezisk, liczbę łupów lub złom. To nie jest wejście do Strefy Anomalii.'}
};
const ATTRIBUTE_HELP={
 str:'Najważniejsza dla ciężkiej broni białej (obrażenia i celność); wspiera obrażenia lekkiej broni białej. Nie wzmacnia bezpośrednio broni palnej.',
 dex:'Zwiększa uniki o 1,1 pkt na punkt oraz inicjatywę (k20 + Zręczność). Decyduje o celności lekkiej broni białej, pomaga ciężkiej, palnej i dystansowej; zwiększa obrażenia broni białej i dystansowej niepalnej.',
 end:'Każdy punkt Wytrzymałości zwiększa bazową liczbę PŻ o 10. Co 4 punkty zyskujesz 1 punkt pancerza.',
 per:'Kluczowa dla broni palnej i dystansowej: zwiększa ich celność i obrażenia. Daje też 0,5 punktu procentowego szansy na trafienie krytyczne na punkt (maks. 35%).',
 int:'Obecnie służy jako atrybut wyposażenia i premii; bez bezpośredniego wpływu na aktualną symulację walki. Od poziomu 3 Centrum dowodzenia umożliwia porównanie 2, 3 lub 4 zapisanych zestawów (odpowiednio poniżej 10, od 10 i od 20 Inteligencji).',
 cha:'Obecnie służy jako atrybut wyposażenia i premii; bez bezpośredniego wpływu na aktualną symulację walki. Od poziomu 3 Centrum łączności zwiększa kredytowe wynagrodzenie zleceń radiowych o 1% za punkt powyżej 5 (maks. 20%).',
 luck:'Szczęście zwiększa szanse na znalezienie przedmiotów lepszej jakości podczas zwykłych wypraw. Wartość jest ustalana przy rozpoczęciu wyprawy i uwzględnia aktualnie założone wyposażenie, modyfikatory, aktywne zestawy, osadzone artefakty i premię aktywnego Lisa pustkowi.'
};
// BUILD 281: approval is required before spending an attribute point.
// This overlay does not mutate state until the player explicitly confirms.
// Preview the same values as the character panel, without touching saved attributes.
function attributePreview18(key){
 const a=attrs(),b={...a,[key]:a[key]+1},rows=[];
 const add=(name,x,y)=>{if(x!==y)rows.push('<div>'+name+' <b>'+x+' → '+y+'</b></div>')};
 const shots=heroAttacks({combat060:true}),before=characterPveStats(a,shots),after=characterPveStats(b,shots);
 if(key==='end'){
  add('Maksymalne PŻ',before.defense.hp,hpForEndurance(b.end)+before.extraHp);
  const arm=before.defense.armor;
  add('Pancerz',fmt17(arm),fmt17(arm+Math.floor(b.end/4)-Math.floor(a.end/4)));
 }
 if(key==='dex'){
  add('Uniki',fmt17(before.defense.dodge),fmt17(before.defense.dodge+1.1));
  const order=t=>t.initiative+1+'–'+(t.initiative+20);
  add('Inicjatywa',order(before),order(after));
 }
 if(['str','dex','per'].includes(key)&&shots.length){
  const range=t=>{let lo=0,hi=0;for(const x of shots){const r=t.shot(x);lo+=r.low;hi+=r.high}return lo+'–'+hi};
  add('Obrażenia serii',range(before),range(after));
  const main=before.shot(shots[0]),next=after.shot(shots[0]);
  add('Celność broni głównej',fmt17(main.acc+main.weaponBonus),fmt17(next.acc+next.weaponBonus));
  add('Szansa na krytyk broni głównej',fmt17(main.crit)+'%',fmt17(next.crit)+'%');
 }
 return rows.length?'<div class="gain18">'+rows.join('')+'</div>':'';
}
function showAttributeConfirm(key){
 if(!Object.prototype.hasOwnProperty.call(attrNames,key)||state.points<=0)return;
 if(document.querySelector('.ashen-281-confirm-dialog'))return;
 const name=attrNames[key],now=Number(state.attrs[key])||0,total=Number(attrs()[key])||now;
 const dialog=document.createElement('dialog');
 dialog.className='ashen-281-confirm-dialog';
 dialog.innerHTML=`<form method="dialog" class="ashen-281-confirm-body"><span class="ashen-281-modal-kicker">ROZWÓJ POSTACI</span><h3>Zwiększyć ${({str:'Siłę',dex:'Zręczność',end:'Wytrzymałość',int:'Inteligencję',per:'Percepcję',cha:'Charyzmę'})[key]||escape(name)} o 1?</h3><p class="ashen-281-modal-desc">Wydanie punktu jest trwałe.</p><div class="ashen-281-modal-change"><div><small>Baza atrybutu</small><strong>${now} → ${now+1}</strong></div><div><small>Wartość końcowa</small><strong>${total} → ${total+1}</strong></div><div><small>Punkty do rozdania</small><strong>${state.points} → ${state.points-1}</strong></div></div>${attributePreview18(key)}<p class="ashen-281-modal-help">${escape(ATTRIBUTE_HELP[key])}</p><div class="ashen-281-modal-actions"><button type="submit" value="cancel" class="ashen-281-cancel">Anuluj</button><button type="submit" value="approve" class="ashen-281-approve">Wydaj 1 punkt</button></div></form>`;
 document.body.appendChild(dialog);
 let handled=false;
 dialog.addEventListener('close',()=>{
   if(handled)return;handled=true;
   const approved=dialog.returnValue==='approve';dialog.remove();
   if(!approved)return;
   if(state.points<=0||!Object.prototype.hasOwnProperty.call(state.attrs,key)||state.attrs[key]!==now){message='Statystyki zmieniły się podczas potwierdzania. Spróbuj ponownie.';render();return;}
   state.attrs[key]++;state.points--;save();render();
 });
 try{dialog.showModal();}catch(e){dialog.remove();message='Nie można otworzyć potwierdzenia. Punkty nie zostały wydane.';render();}
}
// Komiks V1: puste dymki w grafice oraz osobna warstwa polskich napisów.
const ASHEN_COMIC_ASSET_VERSION='comic-typografia-v6';
let ashenChronicleComicStep=null;
let ashenCinemaTransitioning=false;
const ASHEN_COMIC_MIN_READ_MS=0; // Gracz sam wybiera tempo czytania komiksu.
let ashenComicFirstShownAt=0;
const ASHEN_COMIC_SCENES={
 ostoja:{art:'prolog-ostoja-powrot.webp',lettering:'prolog-ostoja-teksty.png',alt:'Powrót do Ostoi. Osadzie brakuje wody; Nera informuje o zaginięciu Karela, a Boran pokazuje jego zdjęcie.'},
 karel:{art:'prolog-karel-wyjazd.webp',lettering:'prolog-karel-teksty.png',alt:'Dzień wcześniej Boran ostrzega Karela przy mapie. Karel przygotowuje się, żegna z Nerą i odjeżdża północnym szlakiem.'}
};
const ASHEN_COMIC_TRANSCRIPTS={
 ostoja:'<p><strong>Narracja:</strong> Ostoja. Dzisiaj, o świcie.</p><p><strong>Mieszkaniec:</strong> Pompa znów nie działa.</p><p><strong>Nera:</strong> Karel nie wrócił z północy.</p><p><strong>Boran:</strong> Znalazłem ślad jego wozu.</p><p><strong>Bohater:</strong> Dokąd prowadzi?</p><p><strong>Narracja:</strong> Północny szlak. Ślad urywa się przy posterunku.</p>',
 karel:'<p><strong>Narracja:</strong> Ostoja. Dzień wcześniej.</p><p><strong>Boran:</strong> Omijaj stary posterunek, Karel.</p><p><strong>Karel:</strong> Co tam jest?</p><p><strong>Karel:</strong> Sprawdzę szlak. Wrócę przed nocą.</p><p><strong>Karel:</strong> Obiecuję, Nera.</p><p><strong>Nera:</strong> Uważaj. Ludzie znikają.</p><p><strong>Narracja:</strong> Karel rusza na północ. Nikt go nie widział.</p>'
};
function ashenComicScene(scene='ostoja'){
 const data=ASHEN_COMIC_SCENES[scene]||ASHEN_COMIC_SCENES.ostoja;
 const dir='./assets/story/';
 const image=dir+data.art+'?v='+ASHEN_COMIC_ASSET_VERSION;
 const letters=dir+data.lettering+'?v='+ASHEN_COMIC_ASSET_VERSION;
 return `<div class="ashen-comic-stage" aria-label="${escape(data.alt)}"><img class="ashen-comic-art" src="${image}" alt="${escape(data.alt)}" onerror="this.parentNode.classList.add('ashen-comic-missing')" loading="eager"><img class="ashen-comic-lettering" src="${letters}" alt="" aria-hidden="true" onerror="this.parentNode.classList.add('ashen-comic-missing')" loading="eager"></div>`;
}
function storyPrologueIntro(){
 const locked=!!(state.created&&state.storyOrigin&&!state.storyIntroSeen);
 if(!locked&&ashenChronicleComicStep===null)return '';
 const archive=!locked;
 const step=archive?ashenChronicleComicStep:(Number(state.storyIntroStep)===1?1:0);
 if(step===0&&!ashenComicFirstShownAt)ashenComicFirstShownAt=Date.now();
 if(step!==0)ashenComicFirstShownAt=0;
 const scene=step===0?'ostoja':'karel';
 const heading=step===0?'Powrót do Ostoi':'Ostatni wyjazd Karela';
 return `<dialog class="ashen-story-cinema" aria-modal="true" aria-labelledby="ashen-cinema-title" data-ashen-cinema="1"><div class="ashen-story-cinema-frame"><div class="ashen-story-cinema-head"><span class="ashen-story-cinema-kicker">ASHEN · KRONIKI UPADKU · PROLOG</span><span class="ashen-story-cinema-counter">PLANSZA ${step+1} / 2 · ZMIANA TYLKO PRZYCISKIEM</span></div><h2 id="ashen-cinema-title">${heading}</h2><div class="ashen-story-cinema-image">${ashenComicScene(scene)}<div class="ashen-comic-fallback"><p>Nie można wczytać planszy. Użyj transkrypcji poniżej.</p></div></div><div class="ashen-story-cinema-bottom"><details class="ashen-comic-transcript"><summary>Dialogi w wersji tekstowej</summary>${ASHEN_COMIC_TRANSCRIPTS[scene]}</details><div class="ashen-story-cinema-buttons">${archive&&step===0?'<button type="button" class="ashen-story-cinema-secondary" data-action="story-archive-close">Wróć do Kroniki</button>':''}${step===1?'<button type="button" class="ashen-story-cinema-secondary" data-action="story-intro-prev">Poprzednia plansza</button>':''}<button type="button" class="ashen-story-cinema-primary" data-action="${archive?(step===0?'story-archive-next':'story-archive-close'):(step===0?'story-intro-next':'story-intro-dismiss')}">${step===0?'Następna plansza':(archive?'Wróć do Kroniki':'Rozpocznij grę')}</button></div></div></div></dialog>`;
}
// ASHEN Kronika V1: wyłącznie powtórny odczyt, bez wypłat nagród i mutacji postępu.
const CHRONICLE_ORIGIN_SCENES={
 roads:'Wracasz do osady po długiej drodze. Przy bramie czeka Karel, człowiek, który niegdyś pomógł ci przeżyć napad na karawanę.',
 bastion:'Kończysz wartę przy bramie. Karel, dawny przewodnik podczas twoich pierwszych patroli, sprawdza pakunki na drogę.',
 scrapper:'W warsztacie gasną lampy. Karel przywozi ostatnią skrzynkę części i pomaga ci uporządkować stare narzędzia.'
};
function storySceneData(){
 if(!state.storyScenes||typeof state.storyScenes!=='object'||Array.isArray(state.storyScenes))state.storyScenes={};
 const x=state.storyScenes;
 if(!x.unlocked||typeof x.unlocked!=='object'||Array.isArray(x.unlocked))x.unlocked={};
 if(!x.read||typeof x.read!=='object'||Array.isArray(x.read))x.read={};
 if(!Array.isArray(x.pending))x.pending=[];
 x.pending=x.pending.filter(id=>Object.hasOwn(window.ASHEN_STORY_MILESTONES||{},id)&&x.unlocked[id]&&!x.read[id]);
 return x;
}
const OSTOJA_UNLOCK_SEQUENCE=Object.freeze([
 {page:'storage',scene:'ostoja_storage',required:'arena_1'},
 {page:'bunker',scene:'ostoja_bunker',required:'ostoja_storage'},
 {page:'workshop',scene:'ostoja_workshop',required:'ostoja_bunker'},
 {page:'merchants',scene:'ostoja_merchants',required:'ostoja_workshop'},
 // Osobne odkrycia kolejnych systemów: kolejność poznawania nie zmienia
 // poziomów odblokowania zwierząt ani kosztów/poziomów pojazdów.
 {page:'transport',scene:'ostoja_transport',required:'ostoja_merchants'},
 {page:'companion',scene:'ostoja_companion',required:'ostoja_transport'},
 // Dalsza odkrywana droga: tajemnica Anomalii, potem społeczność ocalałych.
 {page:'zone',scene:'odkrycie_anomalii',required:'ostoja_companion'},
 {page:'pvp',scene:'odkrycie_pvp',required:'odkrycie_anomalii'},
 {page:'clans',scene:'odkrycie_frakcji',required:'odkrycie_pvp'},
 {page:'expeditions',scene:'odkrycie_ekspedycji',required:'odkrycie_frakcji'}
]);
function storyUnlockOstojaOnVisit(){
 const step=OSTOJA_UNLOCK_SEQUENCE.find(entry=>entry.page===page);
 if(!step||!state.created||!state.storyIntroSeen)return false;
 const x=storySceneData();
 if(!(step.page==='storage'?x.unlocked.arena_1:x.read[step.required])||x.unlocked[step.scene]||!window.ASHEN_STORY_MILESTONES?.[step.scene])return false;
 x.unlocked[step.scene]=true;
 if(!x.pending.includes(step.scene))x.pending.push(step.scene);
 save();
 return true;
}
function storyUnlockFirstMission(){
 const id='mission_first',scene=window.ASHEN_STORY_MILESTONES?.[id];
 if(!scene)return false;
 const x=storySceneData();
 if(x.unlocked[id])return false;
 x.unlocked[id]=true;
 if(!x.pending.includes(id))x.pending.push(id);
 return true;
}
function storyUnlockFromArena(number){
 const id='arena_'+number,scene=window.ASHEN_STORY_MILESTONES?.[id];
 if(!scene)return false;
 const x=storySceneData();
 if(x.unlocked[id])return false;
 x.unlocked[id]=true;
 if(!x.pending.includes(id))x.pending.push(id);
 return true;
}
function showStoryPending(){
 if(arenaReportOpen!==null||ashenChronicleComicStep!==null||!state.created||!state.storyIntroSeen||document.querySelector('.ashen-story-overlay'))return;
 storyUnlockOstojaOnVisit();
 const x=storySceneData(),id=x.pending[0],scene=window.ASHEN_STORY_MILESTONES?.[id];
 // Pierwszy trop ma się pojawić po powrocie z wyprawy, przed ręcznym
 // zamknięciem raportu. Pozostałe sceny nie zasłaniają raportu.
 if(!scene||state.mission||(page==='missions'&&state.missionOutcomePending&&id!=='mission_first'))return;
 if(document.querySelector('[data-ashen-cinema], .ashen-item-modal, .arena-report-overlay'))return;
 const overlay=document.createElement('div');
 overlay.className='ashen-story-overlay';
 overlay.setAttribute('role','presentation');
 const paragraphs=(Array.isArray(scene.paragraphs)&&scene.paragraphs.length?scene.paragraphs:[scene.text]).map(line=>`<p>${escape(line)}</p>`).join('');
 const unlockNote=scene.unlockLabel?`<div class="ashen-story-unlock" role="status">${escape(scene.unlockLabel)}</div>`:'';
 overlay.innerHTML=`<section class="ashen-story-card ${scene.source==='ostoja'?'ashen-story-card-ostoja':''}" role="dialog" aria-modal="true" aria-labelledby="ashen-story-title"><span class="ashen-story-kicker">ASHEN · Akt ${scene.act} · ${scene.source==='ostoja'?'Życie w Ostoi':'Nowe odkrycie'}</span><h2 id="ashen-story-title">${escape(scene.title)}</h2><div class="ashen-story-paragraphs">${paragraphs}</div>${unlockNote}<button type="button" data-story-milestone-close>${scene.source==='ostoja'?'Poznaj to miejsce':'Wróć do gry'}</button></section>`;
 document.body.appendChild(overlay);
 const button=overlay.querySelector('[data-story-milestone-close]');
 button.focus();
 button.addEventListener('click',()=>{
  const current=storySceneData();
  current.read[id]=true;
  current.pending=current.pending.filter(v=>v!==id);
  overlay.remove();
  // Scena fabularna tylko przerywa krok 6/7, nie przełącza go na 7/7.
  // Po zamknięciu wróć do 6/7; gracz musi sam nacisnąć „Dalej do raportu”.
  if(id==='mission_first'&&state.tutorial&&state.tutorial.step!=='done'&&state.tutorial.step!=='explore'&&!state.tutorial.basicFinished){
   state.tutorial.step='waiting';
   state.tutorial.firstMissionCompleted=true;
   state.tutorial.firstMissionStarted=true;
   state.missionOutcomePending=true;
   page='missions';
   ashenTourDeferred=null;
   ashenTourWaitAcknowledged=false;
  }
  save();
  render();
  setTimeout(showStoryPending,0);
 },{once:true});
}
/* Progressive onboarding. The player can use any unlocked tab at any time.
   The coachmark for a new tab appears on first visit, not in a forced sequence. */
let ashenTourDeferred=null;
let ashenTourWaitAcknowledged=false;
let ashenTourScrollBound=false;
const TUTORIAL_CORE_STEPS=['character','attributes','inventory','equipment','mission','waiting','loot','loot-inventory'];
const TUTORIAL_PAGE_GUIDES={
 arena:{target:'.arena-progress-stats, .arena-note, .arena-progress, .section',title:'Starcia · Droga przez Pustkowia',detail:'Tutaj walczysz z kolejnymi przeciwnikami. Etapy odblokowujesz po zwycięstwie, a walka rozgrywa się automatycznie. Przed rozpoczęciem sprawdź przeciwnika i swoje wyposażenie. Po walce przeczytaj raport, aby zrozumieć trafienia, uniki i obrażenia. Pierwsze zwycięstwa w ważnych etapach odkrywają fragmenty Kroniki.'},
 chronicle:{target:'.ashen-chronicle, .section',title:'Kronika · Ślady przeszłości',detail:'Twoja historia odkrywa się podczas normalnej gry. W Kronice wrócisz do komiksowego prologu oraz poznanych wydarzeń. Nie musisz czytać wszystkiego od razu; odkryte wpisy zostaną tutaj. Samo czytanie nie zużywa zasobów ani nie przyznaje dodatkowych nagród.'},
 companion:{target:'.section',title:'Towarzysze · Nie jesteś sam',detail:'Towarzysze pomagają w walce i mają własny rozwój. Kolejnych poznasz wraz ze wzrostem poziomu postaci. Wybierz dostępnego pomocnika, obejrzyj jego premie i rozwijaj go w swoim tempie. Nie każdy towarzysz pasuje do tego samego stylu walki.'},
 transport:{target:'.section',title:'Transport · Dalej na szlak',detail:'Pojazdy to osobny sposób rozwijania możliwości wypraw. Sprawdź dostępne modele, ich wymagania oraz ulepszenia. Przed wydaniem zasobów porównaj korzyści — nie musisz od razu inwestować w pierwszy pojazd.'},
 zone:{target:'.section',title:'Strefa Anomalii · Nasłuchuj sygnału',detail:'Wybierasz region, a Rezonator prowadzi Cię przez niebezpieczną historię. To tutaj zdobywa się artefakty do gniazd ekwipunku. Regiony różnią się trudnością i czasem regeneracji Rezonatora. Po zakończeniu opowieści możesz wrócić do niej w Dzienniku odkryć.'},
 pvp:{target:'.section',title:'PvP · Inni ocalali',detail:'W tej zakładce możesz odszukać innych graczy i sprawdzić ich profile. Walki rozstrzygane są automatycznie, a ich przebieg zapisuje raport. Jednego przeciwnika możesz zaatakować maksymalnie dwa razy dziennie. Członkowie tej samej frakcji nie mogą walczyć przeciw sobie.'},
 clans:{target:'.section',title:'Frakcje · Siła ocalałych',detail:'Frakcja pozwala współpracować z innymi graczami i wspólnie podejmować wyzwania. Członkostwo otwiera drogę do ekspedycji frakcyjnych, ale nie jest obowiązkowe do rozwijania samotnej postaci ani poznawania głównej historii.'},
 expeditions:{target:'.section',title:'Ekspedycje · Wspólne starcie',detail:'Ekspedycja to walka drużyny z potężnym przeciwnikiem. Uczestnicy przygotowują wyposażenie przed wyznaczoną godziną; na pięć minut przed rozstrzygnięciem skład i ekwipunek zostają zamrożone. Po walce sprawdź raport i indywidualnie przyznane nagrody.'},
 bunker:{target:'.section',title:'Kryjówka · Twój azyl',detail:'Kryjówka to miejsce stopniowego rozwoju zaplecza postaci. Każde pomieszczenie ma własne poziomy i korzyści. Sprawdź wymagane materiały przed rozbudową — nie musisz rozwijać wszystkich pomieszczeń jednocześnie.'},
 workshop:{target:'.section',title:'Warsztat · Ulepsz wyposażenie',detail:'Tutaj rozwijasz wybrane elementy wyposażenia z wykorzystaniem dostępnych zasobów. Przed potwierdzeniem sprawdź koszt i wymagania ulepszenia. Warto zachować materiały na przedmiot, którego rzeczywiście zamierzasz używać.'},
 storage:{target:'.section',title:'Magazyn · Zapasy ocalałego',detail:'Magazyn gromadzi zasoby potrzebne do rozwoju i wytwarzania. Możesz tu sprawdzić, co posiadasz, zanim zaplanujesz ulepszenie albo rozbudowę Kryjówki. Wyposażenie postaci i jego zestawy znajdziesz w Ekwipunku.'},
 merchants:{target:'.section',title:'Handlarze · Handel na Pustkowiach',detail:'Handlarze mają różne oferty. Obejrzyj przedmiot i jego cenę, zanim wydasz zasoby. Zakup nie musi oznaczać, że przedmiot będzie lepszy od łupu znalezionego na wyprawie.'},
 messages:{target:'.section',title:'Wiadomości · Wieści z Pustkowi',detail:'Tutaj trafiają wiadomości i informacje o wydarzeniach, w tym dostępne raporty z aktywności frakcji. Sprawdzaj skrzynkę po ważniejszych działaniach — nie musisz jednak zaglądać tu po każdej wyprawie.'},
 players:{target:'.section',title:'Gracze · Poznaj ocalałych',detail:'Wyszukaj innych ocalałych i zajrzyj na ich profile. Możesz porównać postacie i poznać przeciwników przed podjęciem decyzji o walce. Ta lista nie jest samouczkiem PvP — szczegóły walk poznasz w zakładce PvP.'}
};
const TUTORIAL_TOUR={
 character:{page:'character',target:'.ashen-281-v9-identity',title:'1 / 7 · Ocalony na Pustkowiach',detail:'To Twoja postać. Tutaj widzisz poziom, postęp doświadczenia i najważniejsze informacje. Z czasem będą pojawiać się nowe możliwości, ale nie musisz poznawać ich wszystkich od razu.',next:'Dalej'},
 attributes:{page:'character',target:'.ashen-281-v9-attribute-map, .ashen-281-attribute-map, .character-info-panel',title:'2 / 7 · Twoje atrybuty',detail:'Wydawaj zdobyte punkty, aby rozwijać postać w wybranym kierunku. Ikony „i” wyjaśniają działanie poszczególnych atrybutów. Nie ma obowiązku wydawania wszystkich punktów od razu.',next:'Otwórz Ekwipunek'},
 inventory:{page:'inventory',target:'.inventory-premium-stage .paperdoll, .inventory-premium-stage',title:'3 / 7 · To, co masz przy sobie',detail:'Ekwipunek pokazuje broń, odzież, akcesoria i dostępne miejsca na wyposażenie. Przedmioty założone na postać wpływają na jej możliwości w walce. Możesz wracać tutaj po każdym nowym łupie.',next:'Dalej'},
 equipment:{page:'inventory',target:'[data-slot="right"],.inventory-premium-stage',title:'4 / 7 · Poznaj swój sprzęt',detail:'Kliknij przedmiot, aby obejrzeć jego statystyki. Zwróć uwagę na jakość, wymagania i ewentualne premie. Później poznasz też zestawy oraz gniazda artefaktów. Podczas trwającej zwykłej wyprawy wyposażenia nie można zmieniać.',next:'Przejdź do Wypraw'},
 mission:{page:'missions',target:'[data-mission="ruins"]',title:'5 / 7 · Pierwszy krok poza Ostoję',detail:'Ruiny osiedla to pierwszy teren zwykłych wypraw. Wybierz podświetlony przycisk wyprawy, aby rozpocząć prawdziwe poszukiwanie zasobów i przedmiotów. Możesz też pominąć instrukcję i wybrać własne tempo gry.',action:true},
 waiting:{page:'missions',target:'.mission-active-strip, .mission-screen',title:'6 / 7 · Wyprawa już trwa',detail:'Wyprawy wymagają czasu i rozstrzygają się automatycznie. W czasie oczekiwania możesz przeglądać poznane już zakładki. Po powrocie otrzymasz wynik i ewentualne łupy bez osobnego przycisku odbioru.',next:'Rozumiem'},
 loot:{page:'missions',target:'#mission-result-now .mission-result-columns > div:last-child, #mission-result-now',title:'7 / 7 · Raport i zdobyte łupy',detail:'To wynik pierwszej wyprawy. W raporcie znajdziesz zdobyte doświadczenie i przedmioty — jeśli udało się je zdobyć. Nagrody są przyznawane automatycznie. Możesz teraz wrócić do Ekwipunku, ruszyć na kolejną wyprawę albo spróbować Starć.',next:'Zakończ wprowadzenie'},
 'loot-inventory':{page:'inventory',target:'.inventory-premium-layout, .inventory-premium-stage',title:'7 / 7 · Teraz decydujesz Ty',detail:'Porównaj łupy z tym, co już nosisz. Możesz dalej chodzić na wyprawy, rozwijać atrybuty albo wybrać nowo dostępną zakładkę Starcia czy Kronika. Każdą nową część gry poznasz w osobnym, krótkim wprowadzeniu.',next:'Rozpocznij odkrywanie'}
};
function tutorialActive(){return !!(state.tutorial&&typeof state.tutorial==='object'&&state.tutorial.step!=='done'&&state.storyIntroSeen)}
function tutorialStage(){
 if(!tutorialActive())return null;
 return TUTORIAL_CORE_STEPS.includes(state.tutorial.step)?state.tutorial.step:null;
}
function tutorialBasicUnlocked(){
 return !!storySceneData().unlocked.mission_first;
}
function tutorialPageAllowed(target){
 if(!state?.created||!state.storyIntroSeen)return true;
 if(['character','inventory','missions'].includes(target))return true;
 // Pomiń całe wprowadzenie lub zachowaj dostęp starych ukończonych profili.
 if(state.tutorial?.fullUnlocked||state.tutorial?.step==='done')return true;
 // Wiadomości i Kronika są dostępne od pierwszego powrotu z Pustkowi.
 if(target==='messages'||target==='chronicle')return tutorialBasicUnlocked();
 if(target==='arena')return tutorialBasicUnlocked();
 if(target==='players')return !!storySceneData().read.odkrycie_pvp;
 // Narzędzia testowe w aktualnym buildzie są dostępne po odkryciu całego świata.
 if(target==='laboratory')return !!storySceneData().read.odkrycie_ekspedycji;
 const ostoja=OSTOJA_UNLOCK_SEQUENCE.find(entry=>entry.page===target);
 if(ostoja){
  const progress=storySceneData();
  // Magazyn jest dostępny bez czytania sceny Starć: wystarczy zwycięstwo.
  // Każdą następną lokację odkrywa obejrzenie sceny poprzedniej.
  return ostoja.page==='storage'?!!progress.unlocked.arena_1:!!progress.read[ostoja.required];
 }
 // Pozostałe moduły czekają na osobne, zatwierdzone warunki fabularne.
 return false;
}
function tutorialBanner(){return ''}
function removeTutorialOverlay(){document.getElementById('ashen-tour-root')?.remove()}
function tutorialGuide(){
 if(!tutorialActive()||!state.created)return null;
 if(!state.tutorial.guides||typeof state.tutorial.guides!=='object'||Array.isArray(state.tutorial.guides))state.tutorial.guides={};
 const step=tutorialStage(),core=TUTORIAL_TOUR[step];
 // Starszy zapis mógł zatrzymać instrukcję przed zakończeniem pierwszej
 // wyprawy. Odzyskaj stan z niezależnego, zapisanego kamienia milowego.
 if(storySceneData().unlocked.mission_first&&!state.tutorial.firstMissionCompleted&&['mission','waiting','loot','loot-inventory'].includes(step)){
  state.tutorial.firstMissionCompleted=true;
  state.tutorial.basicFinished=true;
  state.tutorial.step='explore';
  if(!state.tutorial.guides||typeof state.tutorial.guides!=='object')state.tutorial.guides={};
  state.tutorial.guides.missions=true;
  save();
 }
 // Kroki 5 i 7 należą do jednorazowej ścieżki pierwszej wyprawy.
 // Nie wolno ich chować pod flagą ogólnego wprowadzenia do Wypraw.
 if(core&&page===core.page&&!state.tutorial.basicFinished&&(
   (step==='mission'&&!state.tutorial.firstMissionStarted)||
   (step==='waiting'&&state.tutorial.firstMissionStarted)||
   (step==='loot'&&!!storySceneData().read.mission_first)||
   !state.tutorial.guides?.[page]
 )){
  // Ten sam numer kroku po scenie, ale opis już dotyczy zakończonej wyprawy.
  if(step==='waiting'&&storySceneData().read.mission_first&&state.missionOutcomePending){
   return {id:step,...core,title:'6 / 7 · Wyprawa zakończona',
    detail:'Wróciłeś z pierwszej wyprawy i odkryłeś trop związany z Karelem. Raport jest już gotowy. Kiedy przeczytasz ten komunikat, przejdź dalej — w ostatnim kroku zobaczysz wynik i zdobyte łupy.',
    next:'Dalej do raportu'};
  }
  return {id:step,...core};
 }
 // A player may enter an unlocked section before finishing earlier tips.
 // In that case, explain the new screen on entry without forcing the old sequence.
 if(page==='inventory'&&!state.tutorial.guides?.inventory&&step!=='inventory'&&step!=='equipment'&&step!=='loot-inventory'){
  // Naprawa wcześniejszych zapisów: po rozpoczęciu gry poza Ostoją
  // Ekwipunek był już wprowadzony, ale etap nie zapisywał guides.inventory.
  if(state.tutorial.firstMissionStarted||storySceneData().unlocked.mission_first){
   state.tutorial.guides.inventory=true;save();
  }else return {id:'intro:inventory',page:'inventory',...TUTORIAL_TOUR.inventory,next:'Rozumiem',module:true};
 }
 if(page==='missions'&&!state.mission&&step!=='mission'&&step!=='waiting'&&step!=='loot'&&!state.tutorial.guides?.missions)
  return {id:'intro:missions',page:'missions',...TUTORIAL_TOUR.mission,action:false,next:'Rozumiem',module:true};
 const guide=TUTORIAL_PAGE_GUIDES[page];
 // Pierwsze Starcie: podświetlamy prawdziwy przycisk walki.
 // Po jej uruchomieniu oznaczamy etap jako poznany — niezależnie od wyniku.
 if(page==='arena'&&!state.tutorial.guides?.arena&&!storySceneData().unlocked.arena_1)
  return {id:'guide:arena-first',page:'arena',target:'[data-arena-fight="1"]',
    title:'Starcia · Pierwsza walka',detail:'Wybierz podświetlone pierwsze Starcie. Walka rozegra się automatycznie, a raport pokaże wynik i zdobyte nagrody. Możesz też wrócić do Wypraw i lepiej przygotować wyposażenie.',action:true,module:true};
 if(guide&&!state.tutorial.guides?.[page]&&tutorialPageAllowed(page))return {id:'guide:'+page,page,...guide,next:'Rozumiem',module:true};
 return null;
}
function tutorialAction(action){
 if(!tutorialActive())return;
 const t=state.tutorial,step=tutorialStage(),guide=tutorialGuide();
 if(!guide)return;
 const completeModule=()=>{
  if(!t.guides||typeof t.guides!=='object')t.guides={};
  t.guides[page]=true;
  ashenTourDeferred=null;removeTutorialOverlay();save();render();
 };
 if(action==='skip'){
  // Ten przycisk kończy całe wprowadzenie, a nie pojedynczą lekcję.
  // Nie zmieniamy postępu historii ani wymagań samych aktywności.
  t.step='done';t.basicFinished=true;t.fullUnlocked=true;t.openCombat=true;
  ashenTourDeferred=null;ashenTourWaitAcknowledged=false;
  removeTutorialOverlay();save();render();return;
 }
 if(action==='wait'&&step==='waiting'){
  // Przed końcem wyprawy przycisk tylko zamyka wyjaśnienie czasu.
  // Dopiero PO obejrzeniu sceny fabularnej przechodzi do 7/7.
  if(storySceneData().read.mission_first&&state.missionOutcomePending){
   t.step='loot';
   ashenTourWaitAcknowledged=false;ashenTourDeferred=null;
   removeTutorialOverlay();save();render();
  }else{
   ashenTourWaitAcknowledged=true;ashenTourDeferred='waiting';removeTutorialOverlay();
  }
  return;
 }
 if(action!=='next')return;
 if(guide.module){completeModule();return;}
 const next={character:'attributes',attributes:'inventory',inventory:'equipment',equipment:'mission'};
 if(step==='equipment'){
  if(!t.guides||typeof t.guides!=='object')t.guides={};
  t.guides.inventory=true;
 }
 if(next[step]){
  t.step=next[step];
  ashenTourDeferred=null;
  setPage(TUTORIAL_TOUR[t.step].page);
 }else if(step==='loot'){
  // Jedyny finał 7/7: raport i łupy. Po jego przeczytaniu gracz sam
  // wybiera Ekwipunek, Starcia lub kolejną Wyprawę.
  t.basicFinished=true;t.openCombat=true;t.step='explore';
  if(!t.guides||typeof t.guides!=='object')t.guides={};
  t.guides.missions=true;
  ashenTourDeferred=null;
 }else if(step==='loot-inventory'){
  // Obsługa starych zapisów z podwójnym krokiem 7/7.
  t.basicFinished=true;t.step='explore';ashenTourDeferred=null;
 }else return;
 removeTutorialOverlay();save();render();
}
function tutorialPosition(){
 const root=document.getElementById('ashen-tour-root');
 if(!root)return;
 const guide=tutorialGuide();
 if(!guide)return;
 const target=document.querySelector(guide.target);
 if(!target)return;
 const rect=target.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight,pad=8;
 const x=Math.max(8,Math.min(vw-8,rect.left-pad)),y=Math.max(8,Math.min(vh-8,rect.top-pad));
 const right=Math.max(x,Math.min(vw-8,rect.right+pad)),bottom=Math.max(y,Math.min(vh-8,rect.bottom+pad));
 const shade=root.querySelectorAll('.ashen-tour-shade');
 const box=(el,l,t,w,h)=>{el.style.left=l+'px';el.style.top=t+'px';el.style.width=Math.max(0,w)+'px';el.style.height=Math.max(0,h)+'px'};
 box(shade[0],0,0,vw,y);box(shade[1],0,y,x,bottom-y);box(shade[2],right,y,vw-right,bottom-y);box(shade[3],0,bottom,vw,vh-bottom);
 box(root.querySelector('.ashen-tour-ring'),x,y,right-x,bottom-y);
 const card=root.querySelector('.ashen-tour-dialog'),w=Math.min(470,vw-28);
 card.style.width=w+'px'; // Ustal szerokość przed pomiarem wysokości; tekst zawija się zależnie od szerokości.
 const h=Math.min(card.offsetHeight||210,vh-24);
 let left=right+18,top=y;
 if(left+w>vw-12)left=Math.max(12,x-w-18);
 if(left+w>vw-12||left<12)left=Math.max(12,Math.min(vw-w-12,x));
 if(top+h>vh-12)top=Math.max(12,vh-h-12);
 if(top<12)top=12;
 if(vw<720){left=Math.max(12,Math.round((vw-w)/2));top=Math.max(12,vh-h-14)}
 card.style.left=left+'px';card.style.top=top+'px';card.style.width=w+'px';
}
function showTutorialOverlay(){
 removeTutorialOverlay();
 const guide=tutorialGuide();
 if(!guide||(guide.id==='waiting'&&ashenTourWaitAcknowledged&&!storySceneData().read.mission_first)||ashenTourDeferred===guide.id||document.querySelector('[data-ashen-cinema]')||document.querySelector('.ashen-story-overlay')||document.querySelector('.arena-report-overlay')||document.querySelector('.ashen-item-modal'))return;
 const target=document.querySelector(guide.target);
 if(!target)return;
 const root=document.createElement('div');root.id='ashen-tour-root';
 const realAction=!!guide.action;
 root.innerHTML=`<div class="ashen-tour-shade"></div><div class="ashen-tour-shade"></div><div class="ashen-tour-shade"></div><div class="ashen-tour-shade"></div><div class="ashen-tour-ring"></div><section class="ashen-tour-dialog" role="dialog" aria-modal="false" aria-label="Samouczek ASHEN"><span class="ashen-tour-kicker">ASHEN · PRZEWODNIK OCALAŁEGO</span><h3>${escape(guide.title)}</h3><p>${escape(guide.detail)}</p><div class="ashen-tour-controls">${realAction?'<span class="ashen-tour-task">Kliknij wskazany przycisk</span>':`<button type="button" class="ashen-tour-next" data-tour-action="${guide.id==='waiting'?'wait':'next'}">${escape(guide.next)}</button>`}<button type="button" class="ashen-tour-skip" data-tour-action="skip">Pomiń samouczek</button></div></section>`;
 document.body.appendChild(root);
 const bounds=target.getBoundingClientRect();
 if(bounds.top<85||bounds.bottom>window.innerHeight-110)target.scrollIntoView({behavior:'auto',block:'center'});
 requestAnimationFrame(tutorialPosition);
 root.addEventListener('click',event=>{const btn=event.target.closest('[data-tour-action]');if(btn)tutorialAction(btn.dataset.tourAction)});
 if(realAction){
  // Podświetlenie kieruje uwagę na przycisk, ale nie odcina poznanych zakładek.
  root.querySelector('.ashen-tour-ring').style.pointerEvents='none';
 }
 if(!ashenTourScrollBound){
  ashenTourScrollBound=true;
  window.addEventListener('resize',tutorialPosition,{passive:true});
  window.addEventListener('scroll',tutorialPosition,{passive:true,capture:true});
 }
}
// Starsze profile mogły już zdobyć etapy przed dodaniem ich opowieści.
function storyRecoverArenaDiscoveries(){
 if(!state.created||!state.storyIntroSeen)return false;
 const a=state.arena;
 if(!a)return false;
 const scenes=storySceneData();
 let changed=false;
 for(const scene of Object.values(window.ASHEN_STORY_MILESTONES||{})){
  if(scene.source!=='arena'||!Number.isInteger(scene.stage)||scenes.unlocked[scene.id])continue;
  if(Number(a.highest)>=scene.stage||Number(a.victories?.[scene.stage])>0){
   // Odkrycie trafia do archiwum, bez wymuszania serii dawnych okien.
   scenes.unlocked[scene.id]=true;changed=true;
  }
 }
 if(changed)save();
 return changed;
}
const journalActs19=['Prawo Popiołu','Ziemie Bezprawia','Skażona Strefa','Martwy Sektor','Rdzeń Otchłani'];
function journalUnread19(n){
 const form=new Intl.PluralRules('pl').select(n);
 return n+' '+(form==='one'?'nowy':form==='few'?'nowe':'nowych');
}
function journalSource19(scene){
 if(scene.source==='arena')return 'Starcie nr '+scene.stage;
 if(scene.id==='mission_first')return 'Pierwsza wyprawa';
 const place={storage:'Magazynu',bunker:'Kryjówki',workshop:'Warsztatu',merchants:'Handlarzy',
  transport:'Transportu',companion:'Towarzyszy',zone:'Strefy Anomalii',pvp:'PvP',clans:'Frakcji',expeditions:'Ekspedycji'}[scene.page];
 return place?'Odkrycie '+place:'';
}
// Odczyt archiwalny nie może kończyć scen samouczka ani usuwać ich z kolejki.
document.addEventListener('toggle',event=>{
 const entry=event.target;
 if(!entry.open||!entry.matches?.('.journal19 details[data-discovery]')||!entry.isConnected)return;
 const marker=entry.querySelector('.j19-new');
 if(!marker)return;
 const id=entry.dataset.discovery,scenes=storySceneData();
 if(!scenes.unlocked[id])return;
 (scenes.archiveRead??={})[id]=true;
 marker.remove();
 const act=entry.closest('.j19-act');
 const badge=act.querySelector(':scope > summary .j19-new');
 const left=act.querySelectorAll('.j19-entry .j19-new').length;
 if(badge&&left)badge.textContent=journalUnread19(left);
 else badge?.remove();
 save();
},true);
function chronicle(){
 storyRecoverArenaDiscoveries();
 const chosen=normalizeStoryOrigin(state.storyOrigin),scenes=storySceneData();
 const catalog=Object.values(window.ASHEN_STORY_MILESTONES||{});
 // Pierwsze Starcie poprzedza wizyty w zapleczu Ostoi, choć w katalogu jest za nimi.
 const first=catalog.findIndex(s=>s.id==='arena_1');
 const storage=catalog.findIndex(s=>s.id==='ostoja_storage');
 if(storage>=0&&first>storage)catalog.splice(storage,0,catalog.splice(first,1)[0]);
 const known=catalog.filter(s=>scenes.unlocked[s.id]);
 const unread=s=>!scenes.read[s.id]&&!scenes.archiveRead?.[s.id];
 const marker='<span class="j19-new">Nowe</span>';
 const art=i=>'<img class="j19-art" alt="" src="./assets/chronicle19/'+i+'.webp">';
 const intro=`<div class="ashen-chronicle-frame j19-cover">
  <div class="j19-banner">${art(0)}<div><small>Prolog</small><strong>Pusta Brama</strong>
  ${state.storyIntroSeen?`<button class="ashen-graphic-inventory-button" data-action="story-archive-open">${chosen?'Obejrzyj ponownie':'Obejrzyj prolog'}</button>`:'<span>Jeszcze nieodkryty</span>'}</div></div>
  ${chosen&&state.storyIntroSeen?`<details class="j19-entry"><summary>Pochodzenie · ${escape(storyOriginTitle(chosen))}</summary><p>${escape(CHRONICLE_ORIGIN_SCENES[chosen])}</p></details>`:''}</div>`;
 const chapters=journalActs19.map((title,i)=>{
  const act=i+1,rows=known.filter(s=>s.act===act),total=catalog.filter(s=>s.act===act).length;
  const count=rows.filter(unread).length;
  const banner=`${art(act)}<span class="j19-label"><small>Akt ${['I','II','III','IV','V'][i]}${count?`<span class="j19-new">${journalUnread19(count)}</span>`:''}</small><strong>${rows.length?title:'Nieodkryty'}</strong></span><span class="j19-count" aria-label="Odkrycia ${rows.length} z ${total}">${rows.length} / ${total}</span>`;
  if(!rows.length)return `<div class="ashen-chronicle-frame j19-locked"><div class="j19-banner">${banner}</div></div>`;
  return `<details class="ashen-chronicle-frame j19-act"><summary class="j19-banner">${banner}</summary>
   ${rows.map(s=>`<details class="j19-entry" data-discovery="${escape(s.id)}"><summary><span>${escape(s.title)}</span>${unread(s)?marker:''}</summary><p>${escape(s.text)}</p><small class="j19-source">${escape(journalSource19(s))}</small></details>`).join('')}
  </details>`;
 }).join('');
 return section('Kronika',`<div class="ashen-chronicle journal19">${intro}<div class="j19-heading"><h3>Archiwum odkryć</h3><span>${known.length} / ${catalog.length}</span></div>${chapters}</div>`);
}
function character(){let a=attrs();const comp=companionId()?COMPANIONS[companionId()]:null;const vehicle=vehicleDef();const travelBonus=fmt17((1-vehicleTimeFactor())*100);return section('Postać',`<div class="character-screen-modern"><div class="character-top-grid"><div class="character-figure-panel"><div class="ashen-281-v9-portrait-caption"><span>OCALAŁY</span><span>ASHEN · KRONIKI UPADKU</span></div><div class="character-figure-frame"><img src="${characterFigure(state.origin,state.gender)}" alt="Pełna sylwetka postaci – ${originTitle(state.origin,state.gender)}"></div><div class="character-figure-caption">${originTitle(state.origin,state.gender)}</div><div class="character-sidecards"><div class="character-sidecard ashen-281-v13-sidecard ashen-281-v13-companion"><div class="character-sidevisual ${comp?'':'placeholder'}">${comp?companionVisual(state.companion):'<svg class="ashen-281-v13-empty-companion" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="21" cy="9" r="2"/><path d="M12 12c-3 0-5 5-6 7-1 4 4 4 6 2 3-2 7 2 7-2 0-3-4-7-7-7Z"/></svg>'}</div><div class="character-sidecontent"><div class="tag">AKTYWNY TOWARZYSZ</div><h4>${comp?comp.name:'Brak towarzysza'}</h4><p class="small muted">${comp?comp.desc:`Nie wybrano towarzysza. ${state.level>=COMPANION_UNLOCK_LEVEL.cat?'Kot cieni jest dostępny od poziomu 1.':'Towarzysze odblokowują się wraz z poziomem.'}`}</p><p class="good small">${comp?companionBonus():'Sprawdź dostępne zwierzęta w zakładce Towarzysze.'}</p><button class="ashen-graphic-inventory-button" data-page="companion">${comp?'Zmień towarzysza':'Przejdź do towarzyszy'}</button></div></div><div class="character-sidecard ashen-281-v13-sidecard ashen-281-v13-transport"><div class="character-sidevisual transport">${vehicleArt(vehicle.id,vehicleStage())}</div><div class="character-sidecontent"><div class="tag">AKTUALNY TRANSPORT</div><h4>${vehicle.name}</h4><p class="small muted">Skrócenie czasu wypraw o <strong>${travelBonus}%</strong>. Usprawnienie: ${vehicleStage()+1}/3.</p><p class="good small">Silnik, ładowność i pancerz wspierają zwykłe wyprawy.${vehicleSpecialization51()?'<br>'+escape(vehicleSpecialization51().scope+' · '+vehicleSpecialization51().label):''}</p><button class="ashen-graphic-inventory-button" data-page="transport">Zarządzaj transportem</button></div></div></div></div><div class="character-info-panel"><div class="ashen-281-v9-identity" aria-label="Dane bohatera"><div class="ashen-281-v9-identity-main"><div class="ashen-281-v9-identity-seal ashen-281-v11-seal" aria-hidden="true"><img class="ashen-281-v11-seal-frame" src="./assets/ui-281/medalion.webp" alt=""><img class="ashen-281-v11-seal-symbol" src="./assets/ui-281/icons/${state.origin==='fighter'?'str':state.origin==='scout'?'dex':'int'}.webp" alt=""></div><div class="ashen-281-v9-identity-copy"><span class="ashen-281-v9-kicker">KARTOTEKA OCALAŁEGO · ${escape(originTitle(state.origin,state.gender))}</span><div class="ashen-281-v9-identity-name"><h3>${escape(state.name)}</h3></div></div><div class="ashen-281-v9-identity-meta"><span class="ashen-281-v9-meta-item"><small>PŁEĆ POSTACI</small><strong>${genderLabel(state.gender)}</strong></span><span class="ashen-281-v9-meta-item"><small>POCHODZENIE</small><strong>${escape(storyOriginTitle(state.storyOrigin))}</strong></span><div class="ashen-281-v9-hand"><div><small>RĘKA DOMINUJĄCA</small><strong>${state.dominantHand==='left'?'Lewa':'Prawa'}</strong></div></div></div></div><div class="ashen-281-v9-identity-lower"><div class="ashen-281-v9-xp"><div class="ashen-281-v9-xp-caption"><strong>Doświadczenie</strong><span>${state.xp.toLocaleString('pl-PL')} / ${xpNeed().toLocaleString('pl-PL')} PD</span></div><div class="ashen-281-v9-xp-track" role="progressbar" aria-label="Postęp doświadczenia" aria-valuemin="0" aria-valuemax="${xpNeed()}" aria-valuenow="${Math.min(state.xp,xpNeed())}"><span style="width:${Math.max(0,Math.min(100,(state.xp/Math.max(1,xpNeed()))*100))}%"></span></div></div></div></div><section class="ashen-257-attributes ashen-281-attributes ashen-281-visual" aria-label="Atrybuty postaci"><div class="ashen-257-attributes-heading"><h3>Atrybuty postaci</h3><span class="ashen-281-guide">Wybierz +1, aby sprawdzić zmianę przed zatwierdzeniem.</span></div><div class="ashen-281-attribute-map"><svg class="ashen-281-branches" aria-hidden="true" focusable="false" preserveAspectRatio="none"><defs><filter id="ashen-281-line-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter></defs>${[1,2,3,4,5,6].map(i=>`<g class="ashen-281-branch" data-branch="${i}"><path class="ashen-281-branch-shadow" data-branch-shadow="${i}"/><path class="ashen-281-branch-tube" data-branch-tube="${i}"/><path class="ashen-281-branch-rail" data-branch-rail="${i}"/><path class="ashen-281-branch-halo" data-branch-halo="${i}"/><path class="ashen-281-branch-core" data-branch-core="${i}"/><circle class="ashen-281-branch-bolt" data-branch-bolt="${i}" r="5"/><circle class="ashen-281-branch-rivet" data-branch-rivet="${i}" r="2"/></g>`).join('')}</svg>${ashenV81LuckCard()}<div class="ashen-281-hub" aria-label="Poziom ${state.level}, punkty do rozdania ${state.points}"><span class="ashen-281-hub-label">POZIOM</span><strong class="ashen-281-hub-level">${state.level}</strong><span class="ashen-281-hub-points ashen-281-v14-counter" aria-label="Punkty do rozdania: ${state.points}"><span>PUNKTY DO ROZDANIA</span><strong>${state.points}</strong></span></div>${Object.entries(attrNames).map(([k,n],index)=>`<article class="ashen-281-node ashen-281-node-${index+1}" aria-label="${n}: ${a[k]}"><div class="ashen-281-node-head"><span class="ashen-281-node-icon" aria-hidden="true"><img src="./assets/ui-281/icons/${k}.webp" alt="" decoding="async"></span><div class="ashen-281-node-label"><span>${n.toLocaleUpperCase('pl-PL')}</span></div><strong class="ashen-281-node-value">${a[k]}</strong><button type="button" class="ashen-281-help-trigger ashen-281-v15-help" data-attr-help="${k}" aria-label="Opis atrybutu ${n}" aria-expanded="false">i</button></div><div class="ashen-281-node-foot"><div class="ashen-281-node-sources" aria-label="Wartość bazowa ${state.attrs[k]}, premia ${a[k]-state.attrs[k]}"><span class="ashen-281-source"><span>BAZA</span><strong>${state.attrs[k]}</strong></span><i aria-hidden="true"></i><span class="ashen-281-source"><span>PREMIA</span><strong class="${a[k]-state.attrs[k]>0?'positive':''}">${a[k]-state.attrs[k]>=0?'+':''}${a[k]-state.attrs[k]}</strong></span></div><button type="button" data-attr="${k}" aria-label="Rozwiń ${n} o 1 punkt" ${state.points<=0?'disabled':''}>+1</button></div></article>`).join('')}</div></section></div></div>${combatPanel()}${characterBonusesOverviewPanel()}</div>`)}
// V33 — widok Towarzyszy używa tych samych formuł co walka i trening.
const COMPANION_FILTERS33={all:'Wszystkie',owned:'Posiadane',available:'Dostępne',locked:'Zablokowane'};
let companionFilter33='all';
function companionStatus33(id){
 return isCompanionOwned(id)?'owned':state.level>=COMPANION_UNLOCK_LEVEL[id]?'available':'locked';
}
function companionAcquireLabel33(id){
 if(ANOMALY_COMPANION_COST[id])return 'Ustabilizuj · '+ANOMALY_COMPANION_COST[id].cores+' rdzenie';
 return 'Przygarnij'+(state.ownedCompanions?.length?' · 500 kr.':' · za darmo');
}
function companionScope33(id){
 const scopes={dog:'Zwykłe wyprawy · szansa na dodatkowy przedmiot po zwycięstwie.',cat:'Zwykłe wyprawy · więcej zdobytego złomu.',raven:'Zwykłe wyprawy · więcej doświadczenia postaci.',rat:'Zwykłe wyprawy · szansa na dodatkowe materiały po zwycięstwie.',fox:'Zwykłe wyprawy · zwiększa Szczęście wpływające na jakość znalezisk, nie obrażenia.',hawk:'Walki PvE · zwiększa celność.',boar:'Walki PvE · zwiększa pancerz i unik.',wolf:'Walki PvE · zwiększa obrażenia.',phantom:'Lokalne walki PvE · osłabia pancerz i unik przeciwnika po trafieniu.',crusher:'Lokalne walki PvE · szansa na cios wspierający.',owl:'Wywiad i szpiegowanie w przygotowaniu — obecnie bez aktywnej premii.',monitor:'Ochrona przed anomaliami w przygotowaniu — obecnie bez aktywnej premii.'};
 return '<p class="c33-scope">'+escape(scopes[id]||'')+'</p>';
}
function companionEffect33(id,power){
 const n=fmt17(power),cap=(max)=>fmt17(Math.min(max,power));
 return ({dog:cap(100)+'% szans na dodatkowy przedmiot',cat:'+'+n+'% złomu',raven:'+'+n+'% doświadczenia',rat:cap(100)+'% szans na dodatkowe materiały',fox:'+'+Math.floor(power)+' Szczęścia',hawk:'+'+n+' pkt celności',wolf:'+'+n+'% obrażeń',owl:'Wywiad i szpiegowanie (planowane)',monitor:'Ochrona przed anomaliami (planowana)',boar:'+'+n+' pancerza i uniku',phantom:'−'+Math.max(1,Math.floor(power))+' pancerza i uniku wroga',crusher:cap(45)+'% szans na Miażdżący Cios'})[id]||'';
}
// Podgląd realnie osiągalnego następnego treningu, bez zmieniania danych.
function companionProjectedPower33(id,step){
 const level=Math.max(isCompanionOwned(id)?companionLevel(id):1,COMPANION_TRAIN_PET_LEVEL[step]);
 return PET_BONUSES[id][step]*(1+0.025*(roomLevel('sanctuary')-1))*(1+0.015*(level-1));
}
function companionRequirement33(label,current,required){
 const ok=current!==null&&current>=required;
 return `<div class="c33-requirement ${ok?'good':'c33-missing'}"><span><span aria-hidden="true">${ok?'✓':'✕'}</span> ${label}</span><b>${current===null?'—':fmt17(current)} / ${fmt17(required)}</b></div>`;
}
function companionTrainingDetails(id,preview=false){
 if(!COMPANIONS[id]||(!isCompanionOwned(id)&&!preview))return '';
 const owned=isCompanionOwned(id),step=owned?companionStage(id)+1:0;
 if(step>=3)return '<div class="c33-training completed"><strong>✓ Trening ukończony · 3/3</strong><small>Towarzysz nadal zdobywa PD i kolejne poziomy.</small></div>';
 const req=owned?companionTrainRequirements(id):{step:0,character:COMPANION_TRAIN_LEVEL[id][0],pet:COMPANION_TRAIN_PET_LEVEL[0],cost:COMPANION_TRAIN_COST[0]};
 if(!req)return '';
 const planned=['owl','monitor'].includes(id);
 const projected=companionProjectedPower33(id,step);
 const costs=[['Kredyty',req.cost.credits,state.credits],['Złom',req.cost.scrap,state.scrap],['Części',req.cost.parts,getStock('czesci')]];
 return `<div class="c33-training"><h4>Następny trening · ${step+1}/3</h4><strong class="c33-next-effect">${planned?'Zdolność w przygotowaniu':escape(companionEffect33(id,projected))}</strong>${planned?'':'<small>Premia po treningu przy co najmniej wymaganym poziomie towarzysza i obecnym Legowisku.</small>'}<div class="c33-requirements"><small>Poziom obecny / wymagany</small>${companionRequirement33('Poziom postaci',state.level,req.character)}${companionRequirement33('Poziom towarzysza',owned?companionLevel(id):null,req.pet)}</div><div class="c33-costs"><small>Potrzeba / posiadasz</small>${costs.map(([name,need,have])=>`<div><span>${name}</span><b class="${have>=need?'good':'c33-missing'}">${fmt17(need)} / ${fmt17(have||0)}</b></div>`).join('')}</div></div>`;
}
function fmt17(n){return n.toLocaleString('pl-PL',{maximumFractionDigits:1})}
function petSummary(id,compact=false){
 const count=companionStage(id)+1,planned=['owl','monitor'].includes(id);
 const effect=planned?'Zdolność w przygotowaniu':count?companionEffect33(id,petPower(id)):compact?'Po treningu I: '+companionEffect33(id,companionProjectedPower33(id,0)):'Premia po pierwszym treningu';
 return `<div class="c33-meta"><span>Poziom <b>${companionLevel(id)}</b></span><span title="Trening ${count}/3" aria-label="Trening ${count} z 3">Trening ${count}/3 <span aria-hidden="true" class="c33-stars">${'★'.repeat(count)}${'☆'.repeat(3-count)}</span></span></div><strong class="c33-effect ${planned||!count?'muted':''}">${escape(effect)}</strong>`;
}
function companionXpBar33(id,compact=false){
 const xp=companionExp(id),need=companionXpNeed(companionLevel(id));
 return `<div class="c33-xp">${compact?'':`<span>PD ${xp} / ${need}</span>`}<progress value="${xp}" max="${need}" aria-label="Postęp poziomu towarzysza"></progress></div>`;
}
function companionCard33(id,c,selected,blocked){
 const status=companionStatus33(id),has=status==='owned',locked=status==='locked',chosen=has&&selected===id,visible=companionFilter33==='all'||companionFilter33===status;
 return `<article class="c33-card c33-frame ${chosen?'c33-selected':''}" data-c33-status="${status}" ${visible?'':'hidden'}><button type="button" class="c33-card-image ${locked?'c33-locked-art':''}" data-companion-preview="${id}" aria-label="Podgląd: ${escape(c.name)}">${companionArt(id,has?companionStage(id):-1)}${chosen?'<span class="c33-active-mark" aria-hidden="true">✓ Aktywny</span>':''}</button><div class="c33-card-body"><button type="button" class="c33-name" data-companion-preview="${id}">${escape(c.name)}</button>${has?petSummary(id,true)+companionXpBar33(id,true):`<span class="c33-availability">${locked?'Wymagany poziom '+COMPANION_UNLOCK_LEVEL[id]:'Możesz pozyskać'}</span>`}<button type="button" data-companion="${id}" ${chosen||blocked||locked?'disabled':''} class="${chosen?'premium-outline':'primary'}">${chosen?'✓ Aktywny':has?'Aktywuj':locked?'Zablokowany':companionAcquireLabel33(id)}</button></div></article>`;
}
function companionFilterCount33(filter=companionFilter33){return companionCatalogOrdered().filter(([id])=>filter==='all'||companionStatus33(id)===filter).length}
function companionSetFilter33(filter){
 if(!Object.hasOwn(COMPANION_FILTERS33,filter))return;
 companionFilter33=filter;
 const root=document.querySelector('.c33');if(!root)return;
 for(const card of root.querySelectorAll('[data-c33-status]'))card.hidden=filter!=='all'&&card.dataset.c33Status!==filter;
 for(const button of root.querySelectorAll('[data-companion-filter33]'))button.setAttribute('aria-pressed',String(button.dataset.companionFilter33===filter));
 const count=companionFilterCount33(filter);
 root.querySelector('[data-c33-empty]').hidden=count!==0;
 root.querySelector('[data-c33-upcoming]').hidden=filter!=='all';
}
function companion(){
 const selected=companionId(),active=selected?COMPANIONS[selected]:null;
 const owned=companionCatalogOrdered().filter(([id])=>isCompanionOwned(id)).length;
 const level=roomLevel('sanctuary'),blocked=zone255EquipmentLocked();
 const req=active?companionTrainRequirements(selected):null,block=active?companionTrainBlock(selected):'';
 const afford=req&&state.credits>=req.cost.credits&&state.scrap>=req.cost.scrap&&getStock('czesci')>=req.cost.parts;
 const count=companionFilterCount33();
 return section('Towarzysze Pustkowi',`<div class="c33"><div class="c33-header-wrap"><header class="c33-hero c33-frame"><img src="./assets/bunker/rooms/sanctuary-level${level}.webp?v=legowisko-nowa-seria-20261210" alt=""><div><h2>Towarzysze Pustkowi</h2><p>Legowisko ${level}/5 · Premia do siły zdolności <strong>+${fmt17(2.5*(level-1))}%</strong></p></div></header><details class="c33-help"><summary aria-label="Jak rozwijać towarzysza?" title="Jak rozwijać towarzysza?">i</summary><div class="c33-frame c33-help-copy"><h3>Rozwój towarzysza</h3><p>Aktywny towarzysz zdobywa PD za zwycięskie wyprawy i Starcia. Powtórzone Starcie daje 25% PD (minimum 1).</p><p>Każdy kolejny poziom dodaje 1,5% bazowej premii. Poziomy są bez limitu. Trzy treningi uruchamiasz ręcznie.</p><p>Premię zapewnia tylko aktywny towarzysz. Legowisko wzmacnia jego zdolność. Od poziomu 3/5 pozwala zapisywać towarzysza w zestawach wyposażenia.</p></div></details></div>
 ${blocked?'<p class="notice">Zmiana towarzysza i trening są obecnie zablokowane.</p>':''}
 <section class="c33-active c33-frame">${active?`<button type="button" class="c33-active-image" data-companion-preview="${selected}" aria-label="Powiększ ilustrację i zobacz zdolność">${companionArt(selected)}</button><div class="c33-active-copy"><span class="c33-kicker">Aktywny towarzysz</span><h3>${escape(active.name)}</h3>${petSummary(selected)}${companionScope33(selected)}${companionXpBar33(selected)}${companionTrainingDetails(selected)}${req?`<button type="button" class="primary c33-train-btn" data-companion-upgrade ${blocked||block||!afford?'disabled':''}>Rozwiń trening ${req.step+1}/3</button>`:'<button type="button" data-page="bunker">Zobacz Legowisko</button>'}</div>`:'<div class="c33-no-active"><h3>Brak aktywnego towarzysza</h3><p>Wybierz towarzysza z kolekcji.</p></div>'}</section>
 <div class="c33-collection-head"><h3>Twoja kolekcja</h3><span>Posiadane: ${owned} / ${Object.keys(COMPANIONS).length} gatunków</span></div><div class="c33-filters"><div role="group" aria-label="Filtr towarzyszy">${Object.entries(COMPANION_FILTERS33).map(([id,label])=>`<button type="button" data-companion-filter33="${id}" aria-pressed="${companionFilter33===id}">${label}</button>`).join('')}</div></div>
 <div class="c33-grid">${companionCatalogOrdered().map(([id,c])=>companionCard33(id,c,selected,blocked)).join('')}</div><p data-c33-empty role="status" ${count?'hidden':''}>Brak towarzyszy spełniających filtr.</p>
 <section data-c33-upcoming ${companionFilter33==='all'?'':'hidden'}><div class="c33-collection-head"><h3>Przyszłe bestie Anomalii</h3><span>3 gatunki · w przygotowaniu</span></div><div class="c33-grid">${[1,2,3].map(n=>`<article class="c33-frame c33-soon"><div class="c33-soon-art" aria-hidden="true"><span>⌁</span></div><h4>Nieodkryta bestia ${String(n).padStart(2,'0')}</h4></article>`).join('')}</div></section>
 ${companionGalleryPanel()}</div>`);
}
// V34 — Transport w standardzie wizualnym Towarzyszy.
const TRANSPORT_FILTERS34={all:'Wszystkie',owned:'Posiadane',available:'Dostępne',locked:'Zablokowane'};
let transportFilter34='all',transportDetail34=null;
function vehicleOwned34(id){return id==='foot'||(state.ownedVehicles||[]).includes(id)}
function vehicleStatus34(v){return vehicleOwned34(v.id)?'owned':state.level>=v.level?'available':'locked'}
function vehicleCost34(v){return {credits:v.credits,scrap:v.scrap,parts:v.part}}
function vehicleCanAfford34(cost){return state.credits>=cost.credits&&state.scrap>=cost.scrap&&getStock('czesci')>=cost.parts}
function vehicleCosts34(cost){
 const rows=[['Kredyty',cost.credits,state.credits],['Złom',cost.scrap,state.scrap],['Części',cost.parts,getStock('czesci')]];
 return `<div class="t34-costs"><small>Potrzeba / posiadasz</small>${rows.filter(([,need])=>need>0).map(([name,need,have])=>`<div><span>${name}</span><b class="${have>=need?'good':'t34-missing'}">${fmt17(need)} / ${fmt17(have||0)}</b></div>`).join('')}</div>`;
}
function vehicleStageCost34(stage){return {credits:(stage+1)*500,scrap:(stage+1)*90,parts:(stage+1)*25}}
function vehicleReduction34(id,preview={}){return fmt17((1-vehicleTimeFactor(id,preview))*100)+'%'}
function vehicleModuleEffect34(key,level){return key==='engine'?'−'+level*4+'% czasu':key==='cargo'?'+'+level*5+'% złomu':'+'+level*2+' pancerza'}
function vehicleStats34(v,owned=vehicleOwned34(v.id)){
 if(v.id==='foot')return '<p class="t34-muted">Podróż bez pojazdu · standardowy czas wypraw, bez premii Garażu.</p>';
 const stage=owned?vehicleStage(v.id):0,engine=owned?vehicleModuleLevel(v.id,'engine'):0;
 return `<strong class="t34-benefit">Łączne skrócenie czasu: ${vehicleReduction34(v.id,{stage,engine})}</strong><p class="t34-muted">Pojazd −${fmt17(100*(1-v.factor))}% · etap −${stage*8}% · Garaż −${fmt17(2.5*(roomLevel('garage')-1))}% · silnik −${engine*4}%</p>`;
}
// V34.1: wspólne wartości do podsumowania i porównania, bez zmiany mechaniki.
function vehicleBenefits341(v,owned=vehicleOwned34(v.id)){
 const usable=v.id!=='foot'&&owned,preview=usable?{}:{stage:0,engine:0};
 return {time:(1-vehicleTimeFactor(v.id,preview))*100,cargo:usable?vehicleModuleLevel(v.id,'cargo')*5:0,armor:usable?vehicleModuleLevel(v.id,'armor')*2:0};
}
function vehicleBonusSummary341(v,owned=vehicleOwned34(v.id)){
 if(v.id==='foot')return '';
 const b=vehicleBenefits341(v,owned);
 return `<div class="t34-bonus-summary" aria-label="Dodatkowe premie na zwykłych wyprawach"><div><span>Złom</span><strong>+${fmt17(b.cargo)}%</strong></div><div><span>Pancerz na wyprawie</span><strong>+${fmt17(b.armor)}</strong></div></div>`;
}
function vehicleComparison341(v,owned=vehicleOwned34(v.id)){
 const current=vehicleDef();if(current.id===v.id)return '';
 const a=vehicleBenefits341(current),b=vehicleBenefits341(v,owned);
 const rows=[['Skrócenie czasu',a.time,b.time,'%',' p.p.'],['Premia ładowności do złomu',a.cargo,b.cargo,'%',' p.p.'],['Pancerz na wyprawie',a.armor,b.armor,'','']];
 return `<div class="t34-stage t34-compare"><h4>Porównanie z aktywnym transportem</h4><p class="t34-muted">${escape(current.name)} → ${escape(v.name)}${owned?'':' (po zdobyciu, etap 1, bez modułów)'}</p><table><thead><tr><th scope="col">Premia</th><th scope="col">Aktywny</th><th scope="col">Wybrany</th><th scope="col">Różnica</th></tr></thead><tbody>${rows.map(([label,from,to,unit,deltaUnit])=>{const delta=Math.round((to-from)*10)/10;return `<tr><th scope="row">${label}</th><td>${fmt17(from)}${unit}</td><td>${fmt17(to)}${unit}</td><td class="${delta>0?'t34-gain':delta<0?'t34-loss':'t34-equal'}">${delta===0?'—':(delta>0?'+':'−')+fmt17(Math.abs(delta))+deltaUnit}</td></tr>`}).join('')}</tbody></table><small>Moduły i czas dotyczą zwykłych wypraw. Specjalizacja: ${escape(vehicleSpecialization51(current.id,true)?.label||'brak')} → ${escape(vehicleSpecialization51(v.id,true)?.label||'brak')}. Nie zmienia aktywnego transportu.</small></div>`;
}
function vehicleTimes34(v,owned){
 const preview=owned?{}:{stage:0,engine:0};
 return `<div class="t34-times">${locations.map(loc=>{const t=owned&&v.id===vehicleDef().id?travelSeconds(loc):Math.max(2,Math.ceil(loc.time*vehicleTimeFactor(v.id,preview)));return `<div><span>${escape(loc.name.split(' ')[0])}</span><b>${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</b></div>`}).join('')}</div>`;
}
function vehicleStagePanel34(v,action=false){
 if(v.id==='foot')return '';
 const owned=vehicleOwned34(v.id),stage=owned?vehicleStage(v.id):0,blocked=zone255EquipmentLocked();
 if(!owned)return '';
 if(stage>=2)return '<div class="t34-stage"><strong>Etap pojazdu 3/3 · maksimum</strong></div>';
 const cost=vehicleStageCost34(stage);
 return `<div class="t34-stage"><h4>Następny etap · ${stage+2}/3</h4><strong class="t34-benefit">${vehicleReduction34(v.id)} → ${vehicleReduction34(v.id,{stage:stage+1})} skrócenia czasu</strong><p class="small t34-benefit">Specjalizacja: ${escape(vehicleSpecialization51(v.id,true,stage).label)} → ${escape(vehicleSpecialization51(v.id,true,stage+1).label)}</p>${vehicleCosts34(cost)}${action?`<button type="button" class="primary" data-vehicle-upgrade ${blocked||!vehicleCanAfford34(cost)?'disabled':''}>Rozwiń etap ${stage+2}/3</button>`:''}</div>`;
}
function vehicleCard34(v,selected,blocked){
 const status=vehicleStatus34(v),owned=status==='owned',locked=status==='locked',chosen=v.id===selected,
 visible=transportFilter34==='all'||transportFilter34===status,stage=owned?vehicleStage(v.id):0;
 const cost=vehicleCost34(v),afford=vehicleCanAfford34(cost);
 return `<article class="t34-frame t34-card ${chosen?'t34-selected':''}" data-t34-status="${status}" ${visible?'':'hidden'}><button type="button" data-vehicle-preview="${v.id}" class="t34-card-image ${locked?'t34-locked-art':''}" aria-label="Podgląd: ${escape(v.name)}">${vehicleArt(v.id,stage)}${chosen?'<span class="t34-active-mark" aria-hidden="true">✓ Aktywny</span>':''}</button><div class="t34-card-body"><button type="button" data-vehicle-preview="${v.id}" class="t34-name">${escape(v.name)}</button><strong class="t34-benefit">${v.id==='foot'?'Standardowy czas':'Łącznie −'+vehicleReduction34(v.id,owned?{}:{stage:0,engine:0})+' czasu'+(owned?'':' po zdobyciu')}</strong><span class="t34-muted">${v.id==='foot'?'Podróż bez pojazdu':owned?'Etap '+(stage+1)+'/3 · W garażu':'Wymagany poziom '+v.level}</span>${vehicleSpecializationHtml51(v)}${!owned?vehicleCosts34(cost):''}<button type="button" data-vehicle="${v.id}" class="${chosen?'premium-outline':'primary'}" ${chosen||blocked||locked||(!owned&&!afford)?'disabled':''}>${chosen?'✓ Aktywny':owned?'Aktywuj':locked?'Zablokowany':'Zdobądź'}</button></div></article>`;
}
function transportSetFilter34(filter){
 if(!Object.hasOwn(TRANSPORT_FILTERS34,filter))return;
 transportFilter34=filter;const root=document.querySelector('.t34');if(!root)return;
 for(const card of root.querySelectorAll('[data-t34-status]'))card.hidden=filter!=='all'&&card.dataset.t34Status!==filter;
 for(const btn of root.querySelectorAll('[data-transport-filter34]'))btn.setAttribute('aria-pressed',String(btn.dataset.transportFilter34===filter));
 root.querySelector('[data-t34-empty]').hidden=VEHICLES.some(v=>filter==='all'||vehicleStatus34(v)===filter);
}
function transportDetails34(){
 const v=VEHICLES.find(v=>v.id===transportDetail34);if(!v)return '';
 const owned=vehicleOwned34(v.id),stage=owned?vehicleStage(v.id):0,locked=vehicleStatus34(v)==='locked';
 return `<div class="t34-overlay" data-transport-overlay><section class="t34-dialog t34-frame" role="dialog" aria-modal="true" aria-labelledby="t34-dialog-title"><header><h3 id="t34-dialog-title">${escape(v.name)}</h3><button type="button" data-transport-close>✕ Zamknij</button></header><div class="t34-dialog-grid"><div class="t34-dialog-art ${locked?'t34-locked-art':''}">${vehicleArt(v.id,stage)}</div><div class="t34-dialog-copy">${v.id==='foot'?'':`<span class="t34-muted">${owned?'Etap '+(stage+1)+'/3':'Podgląd pierwszego etapu · wymagany poziom '+v.level}</span>`}${vehicleStats34(v,owned)}${vehicleSpecializationHtml51(v)}${vehicleTimes34(v,owned)}${vehicleSpecializationProgress511(v)}${vehicleComparison341(v,owned)}${v.id!=='foot'&&owned?`<div class="t34-stage">${Object.keys(VEHICLE_MODULES).map(key=>`<div class="t34-cost-row"><span>${VEHICLE_MODULES[key].name} ${vehicleModuleLevel(v.id,key)}/3</span><b>${vehicleModuleEffect34(key,vehicleModuleLevel(v.id,key))}</b></div>`).join('')}</div>${vehicleStagePanel34(v)}`:v.id!=='foot'?vehicleCosts34(vehicleCost34(v)):''}</div></div></section></div>`;
}
function transportClose34(){
 const id=transportDetail34;transportDetail34=null;render();
 if(id)document.querySelector(`[data-vehicle-preview="${id}"]`)?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
 if(page!=='transport'||!transportDetail34)return;
 if(e.key==='Escape'){e.preventDefault();transportClose34()}
 if(e.key==='Tab'&&document.querySelector('.t34-dialog')){e.preventDefault();document.querySelector('[data-transport-close]')?.focus()}
});
function transport(){
 const current=vehicleDef(),stage=vehicleStage(),owned=VEHICLES.filter(v=>v.id!=='foot'&&vehicleOwned34(v.id)).length,level=roomLevel('garage'),blocked=zone255EquipmentLocked();
 return section('Pojazdy Pustkowi',`<div class="t34"><div class="t34-header-wrap"><header class="t34-hero t34-frame"><img src="./assets/bunker/rooms/garage-level${level}.webp?v=garaz-nowa-seria-20261210" alt=""><div><h2>Pojazdy Pustkowi</h2><p>Garaż ${level}/5 · Skrócenie czasu wypraw pojazdem <strong>−${fmt17(2.5*(level-1))}%</strong></p></div></header><details class="t34-help"><summary aria-label="Jak działa transport?" title="Jak działa transport?">i</summary><div class="t34-frame t34-help-copy"><h3>Jak działa transport?</h3><p>Możesz zmieniać posiadany pojazd. Zakupione etapy są trwałe i nie można ich obniżyć.</p><p>Premie pojazdu, etapu, Garażu i silnika naliczane są kolejno od pozostałego czasu zwykłej wyprawy, a nie dodawane. Garaż nie wpływa na podróże piesze.</p><p>Moduły zachowują swoje poziomy po zmianie pojazdu. Nie działają w ekspedycjach frakcyjnych. Garaż 3/5 odblokowuje zapisywanie pojazdu w zestawach wyposażenia.</p><p>Każdy pojazd ma jedną specjalizację, która rośnie wraz z trzema trwałymi etapami pojazdu, niezależnie od Garażu i modułów. Pieszo brak specjalizacji. Działa tylko w podanym trybie (Wyprawy albo Starcia), nie w PvP, Strefie Anomalii ani ekspedycjach frakcyjnych. Premie procentowe do złomu i PD mnożą się z dotychczasowymi premiami. W Starciach premia PŻ działa przed rezonansem.</p></div></details></div>
 ${blocked?'<p class="notice">Zmiana transportu i ulepszanie są obecnie zablokowane.</p>':''}
 <section class="t34-frame t34-active"><button type="button" class="t34-active-image" data-vehicle-preview="${current.id}" aria-label="Powiększ ilustrację pojazdu">${vehicleArt(current.id,stage)}</button><div class="t34-active-copy"><span class="t34-kicker">${current.id==='foot'?'Aktywny tryb podróży':'Aktywny pojazd'}</span><h3>${escape(current.name)}</h3>${current.id!=='foot'?'<span class="t34-muted">Etap '+(stage+1)+'/3</span>':''}${vehicleStats34(current)}${vehicleBonusSummary341(current)}${vehicleSpecializationHtml51(current)}${vehicleTimes34(current,true)}${vehicleStagePanel34(current,true)}<button type="button" data-transport-garage34>Garaż w Kryjówce</button></div></section>
 ${vehicleModulesPanel()}
 <div class="t34-collection-head"><h3>Twoja kolekcja pojazdów</h3><span>Posiadane: ${owned} / ${VEHICLES.length-1} pojazdów</span></div><div class="t34-filters" role="group" aria-label="Filtr pojazdów">${Object.entries(TRANSPORT_FILTERS34).map(([id,label])=>`<button type="button" data-transport-filter34="${id}" aria-pressed="${transportFilter34===id}">${label}</button>`).join('')}</div>
 <div class="t34-grid">${VEHICLES.map(v=>vehicleCard34(v,current.id,blocked)).join('')}</div><p data-t34-empty role="status" ${VEHICLES.some(v=>transportFilter34==='all'||vehicleStatus34(v)===transportFilter34)?'hidden':''}>Brak pojazdów spełniających filtr.</p>
 <section class="t34-upcoming"><div class="t34-collection-head"><h3>Przyszłe pojazdy Anomalii</h3><span>3 pojazdy · w przygotowaniu</span></div><div class="t34-grid">${[1,2,3].map(n=>`<article class="t34-frame t34-soon"><div class="t34-soon-art" aria-hidden="true"><span>⌁</span></div><h4>Nieodkryty transport ${String(n).padStart(2,'0')}</h4></article>`).join('')}</div></section>${transportDetails34()}</div>`);
}
function missionImage(id){return `./assets/missions/${id}.webp?v=${APP_VERSION}`}
function missionFlavor(id){return ({ruins:'Ciche bloki i zarośnięte podwórza, gdzie każdy ruch może ściągnąć szabrowników.',hospital:'Zrujnowany kompleks medyczny pełen ciemnych korytarzy i niepokojącej ciszy.',outpost:'Porzucona placówka wojskowa z ciężkimi bramami, umocnieniami i śladami dawnych walk.'})[id]||'Nieznana lokacja.'}
function missionDifficultyMeta(loc){return loc.id==='ruins'?{label:'Niska',cls:'low'}:loc.id==='hospital'?{label:'Średnia',cls:'mid'}:{label:'Wysoka',cls:'high'}}
function missionDurationLabel(loc){return ({ruins:'ok. 1 h',hospital:'ok. 2 h',outpost:'ok. 4 h'})[loc.id]||(`${travelSeconds(loc)} s`)}
function missionSidebarImage(){return missionImage(state.reports[0]?.location?.includes('szpital')?'hospital':state.reports[0]?.location?.includes('Posterunek')?'outpost':'outpost')}
let missionExpand={report:false};
// Raporty mogą zawierać tylko część danych. Nie zastępuj ich bieżącym sprzętem.
function lootRecord210(inst){
 const o=statsOf(inst);
 const {min,max,armor,bonus,accuracy,critPp,labPen,labCritMultiplier}=o;
 return {uid:inst.uid,id:inst.id,name:o.name,rarity:o.rarity,slot:o.slot,details:statDetails(o),
  prefix:inst.prefix||null,suffix:inst.suffix||null,effects:o.effects,
  recorded:{min,max,armor,pveAttacks:weaponSlot(o.slot)?itemAttacks210(o):undefined,bonus:{...bonus,luck:ashenV74ItemLuck(inst)},accuracy,critPp,labPen,labCritMultiplier:weaponSlot(o.slot)?labCritMultiplier:undefined}};
}
function reportItemAttr210(id,name,quality,stats,details='',effects=[],missing=false){
 const s=stats||{},rows=[];
 const add=(label,val)=>rows.push([label,String(val)]);
 if(Number.isFinite(s.min)&&Number.isFinite(s.max))add('Obrażenia',s.min+'–'+s.max);
 else if(Number.isFinite(s.min))add('Min. obrażenia',s.min);
 else if(Number.isFinite(s.max))add('Maks. obrażenia',s.max);
 if(Number.isInteger(s.pveAttacks))add('Ataki na rundę w PvE',s.pveAttacks);
 if(Number.isFinite(s.armor))add('Pancerz',s.armor);
 for(const [key,label] of Object.entries({...attrNames,luck:'Szczęście',accuracy:'Celność',critPp:'Szansa na krytyk',labPen:'Przebicie pancerza'})){
  const n=s[key]??s.bonus?.[key];
  if(Number.isFinite(n)&&n)add(label,(n>0?'+':'')+n.toLocaleString('pl-PL')+(key==='critPp'?' p.p.':['accuracy','labPen'].includes(key)?' pkt':''));
 }
 if(Number.isFinite(s.labCritMultiplier))add('Obrażenia krytyczne','×'+s.labCritMultiplier.toFixed(2).replace('.',','));
 if(Number.isInteger(s.strikes)&&s.strikes>0)add('Ataki na rundę',s.strikes);
 const mods=Array.isArray(effects)?effects.filter(m=>m?.name&&m.description).slice(0,2).map(m=>[m.name,m.description]):[];
 return `data-report-item="${escape(JSON.stringify({id,name,quality,rows,details,mods,missing}))}"`;
}
window.ASHEN_REPORT_ITEM_ATTR=reportItemAttr210;
function missingLoot210(x){
 return Boolean(x.uid&&x.id&&instance(x.uid)?.id!==x.id);
}
function missingLabel210(){
 return '<small class="loot-missing210">Brak w ekwipunku</small>';
}
window.ASHEN_MISSING_REWARD210=(key,id)=>{
 if(!key||!state.expeditionRewardIds?.includes(String(key)))return '';
 return missingLoot210({uid:'raid-'+key,id})?missingLabel210():'';
};
function lootKey210(x){
 const current=x.uid&&instance(x.uid);
 return current&&current.id===x.id?`data-item-open="${escape(current.uid)}"`:reportItemAttr210(x.id,x.name,x.rarity,x.recorded,x.recorded?'':x.details,x.effects,missingLoot210(x));
}
function showReportItem210(el){
 if(document.querySelector('dialog.report210'))return;
 const {id,name,quality,rows,details,mods,missing}=JSON.parse(el.dataset.reportItem);
 const d=item(id),dialog=document.createElement('dialog');
 dialog.className='report210 ashen-item-modal item215 ashen-premium-shell';
 dialog.setAttribute('aria-labelledby','title210');
 const art=d?`<div class="ashen-item-art"><div class="ashen-item-art-stack">${itemDetailImage(d)}</div>${d.flavor?`<p class="ashen-v34-item-flavor">${escape(d.flavor)}</p>`:''}</div>`:'';
 dialog.innerHTML=`<header class="heading215"><button class="ashen-item-close ashen-graphic-inventory-button" aria-label="Zamknij podgląd">✕</button><div class="tag">Zapis z raportu${quality?' · '+escape(quality):''}</div><h2 id="title210">${escape(name||d?.name||'Przedmiot')}</h2>${missing?'<div class="loot-missing210">Nie masz już tego egzemplarza.</div>':''}</header>
 <div class="${art?'ashen-item-modal-grid':''}">${art}<div class="ashen-item-facts stats2171">
 <h3 class="ashen-v34-item-title">Statystyki z raportu</h3>
 ${rows.length?`<dl class="total2171">${rows.map(([label,val])=>`<div class="line2171"><dt>${escape(label)}</dt><dd class="${val.startsWith('+')?'plus2171':val.startsWith('-')?'minus2171':''}">${escape(val)}</dd></div>`).join('')}</dl>`:`<p>${escape(details||'W tym raporcie nie zapisano parametrów przedmiotu.')}</p>`}
 ${mods.map(([label,desc])=>`<div class="origin2171"><strong>${escape(label)}</strong>${escape(desc)}</div>`).join('')}
 </div></div>`;
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close()}});
 dialog.addEventListener('close',()=>{dialog.remove();if(el.isConnected)el.focus({preventScroll:true})},{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
document.addEventListener('click',e=>{
 const el=e.target.closest?.('[data-report-item]');
 if(el)showReportItem210(el);
});
document.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)&&e.target.matches?.('span[data-report-item]')){e.preventDefault();showReportItem210(e.target)}
});
function lootDetailButton(x,withImage=true){
 const owned=x.uid&&instance(x.uid);
 const catalog=!owned&&x.id&&item(x.id);
 if(!owned&&!catalog)return `<span class="loot-static-icon">${withImage?itemIcon(x,'sm'):''}</span>`;
 const key=lootKey210(x);
 return `<button type="button" class="loot-open-icon" ${key} aria-label="Otwórz szczegóły: ${escape(x.name||item(x.id)?.name||'przedmiot')}">${withImage?itemIcon(owned||item(x.id),'sm'):''}</button>`;
}
function lootAffixBadges(x){
 // Wykorzystujemy migawkę wyprawy: przedmiot mógł być później sprzedany.
 const owned=x?.uid&&instance(x.uid);
 const d=(owned&&def(owned))||(x?.id&&item(x.id));
 if(!d)return '';
 const snap=x?.prefix||x?.suffix?x:owned;
 if(snap?.prefix||snap?.suffix){
  const pref=findModifier(prefixDefs,snap.prefix),suf=findModifier(suffixDefs,snap.suffix);
  return `<span class="ashen-mod-badges loot-affix-badges">${pref?modifierGlyph('prefix',d,pref):''}${suf?modifierGlyph('suffix',d,suf):''}</span>`;
 }
 // Raport sprzed wersji zapisującej identyfikatory modyfikatorów.
 if(Array.isArray(x?.effects)&&x.effects.length){
  return `<span class="ashen-mod-badges loot-affix-badges">${x.effects.slice(0,2).map((e,i)=>{
   const kind=i===0?'prefix':'suffix';
   const fallback=String(e.name||'');
   const guess=(i===0?prefixDefs:suffixDefs).find(z=>z.name===fallback||prefixLabel(z,d)===fallback);
   if(guess)return modifierGlyph(kind,d,guess);
   const text=(i?'Sufiks':'Prefiks')+': '+fallback+' — '+String(e.description||'');
   return `<span class="ashen-mod-icon ${kind}" tabindex="0" role="img" title="${escape(text)}" aria-label="${escape(text)}">${i?'✦':'◆'}<span class="ashen-mod-tooltip">${escape(text)}</span></span>`;
  }).join('')}</span>`;
 }
 return '';
}
function lootDetailName(x){
 const owned=x.uid&&instance(x.uid);
 const catalog=!owned&&x.id&&item(x.id);
 const color=rarities.find(q=>q.name===x.rarity)?.color||'#e8dccb';
 const name=escape(x.name||item(x.id)?.name||'Przedmiot');
 const label=owned||catalog?`<button class="loot-open-name" style="color:${color}" ${lootKey210(x)}>${name}</button>`:`<strong style="color:${color}">${name}</strong>`;
 return label+(missingLoot210(x)?missingLabel210():'');
}
function missionDropCount22(r){return Array.isArray(r.drops)?r.drops.length:Number(!!r.drop)}
function missionLootLabel22(r){const n=missionDropCount22(r);return n+' '+(n===1?'przedmiot':n>=2&&n<=4?'przedmioty':'przedmiotów')}
function missionResourceIcon22(id){return '<img class="mission-v22-resource-icon" src="./assets/ui/resources/'+id+'.webp" alt="" aria-hidden="true">'}
function missionResourceDetails22(r){
 const s=r.supplies||{},p=r.special||{},m=r.ratMaterials||{};
 const entries=[['food',s.food,'Żywność'],['water',s.water,'Czysta woda'],['medical',s.medical,'Zaopatrzenie medyczne'],['cores',p.cores,'Rdzeń technologiczny'],['schematics',p.schematics,'Schemat przedwojenny'],['parts',m.czesci,'Części mechaniczne · Szczur kanałowy'],['electronics',m.elektronika,'Elektronika · Szczur kanałowy'],['polymer',m.tworzywo,'Chemikalia · Szczur kanałowy']].filter(x=>Number(x[1])>0);
 return entries.length?'<div class="mission-v22-resources"><h4>Zaopatrzenie i materiały</h4><div>'+entries.map(([key,n,label])=>'<span>'+missionResourceIcon22(key)+escape(label)+' × '+Number(n)+'</span>').join('')+'</div></div>':'';
}
function missionLootSource23(x){
 const labels={exploration:'Eksploracja',resonance:'Zjawisko Rezonansu',companion:'Towarzysz'};
 return Object.hasOwn(labels,x?.lootSource)?'<span class="mission-v23-loot-source mission-v23-source-'+x.lootSource+'">'+labels[x.lootSource]+'</span>':'';
}
function missionLootDetails(r){
 const ds=Array.isArray(r.drops)?r.drops:(r.drop?[{name:r.drop,rarity:r.dropRarity}]:[]);
 return `<div class="mission-loot-grid">${ds.map(x=>`<div class="mission-loot-item">${lootDetailButton(x)}<div class="grow">${lootDetailName(x)}${lootAffixBadges(x)}<div class="mission-v23-loot-meta"><span class="small muted">${escape(x.rarity||'Znaleziony przedmiot')}</span>${missionLootSource23(x)}</div><details class="mission-loot-more"><summary>Parametry przedmiotu</summary><p>${escape(x.details||'Brak zapisanych parametrów')}</p>${(x.effects||[]).map(e=>`<p>${escape(e.name)}: ${escape(e.description)}</p>`).join('')}</details></div></div>`).join('')||'<p class="muted small">Brak przedmiotów wyposażenia.</p>'}</div>${r.artifactFind?'<p class="small">Artefakt: '+escape(r.artifactFind.name||'')+'</p>':''}${missionResourceDetails22(r)}`;
}
function missionRewardSummary(r){
 // Raporty historyczne zachowują własne pola; nie zakładamy, że przegrana gwarantuje przedmiot.
 const drops=Array.isArray(r.drops)?r.drops:(r.drop?[{name:r.drop}]:[]);
 const supplies=r.supplies&&typeof r.supplies==='object'?r.supplies:{};
 const provisions=['food','water','medical'].reduce((sum,key)=>sum+Math.max(0,Number(supplies[key])||0),0);
 const ratFinds=r.ratMaterials&&typeof r.ratMaterials==='object'?Object.entries(r.ratMaterials).filter(([k,v])=>['czesci','elektronika','tworzywo'].includes(k)&&Number(v)>0):[];

 const special=r.special&&typeof r.special==='object'?r.special:{};
 const rare= Math.max(0,Number(special.cores)||0)+Math.max(0,Number(special.schematics)||0);
 const n= drops.length;
 const label=n===1?'przedmiot':n>=2&&n<=4?'przedmioty':'przedmiotów';
 return `<div class="mission-reward-summary" aria-label="Podsumowanie zdobyczy"><span class="${n?'earned':'empty'}">${n} ${label} ekwipunku</span>${provisions?`<span>Zapasy × ${provisions}</span>`:''}${rare?`<span>${rare} rzadkich zasobów</span>`:''}${ratFinds.length?`<span>${ratFinds.map(([k,v])=>`+${Math.floor(Number(v))} ${escape(materialLabels[k]||k)}`).join(' · ')} · Szczur kanałowy</span>`:''}${!r.won&&!r.route411?'<span class="empty">Bez gwarantowanego łupu</span>':''}</div>`;
}
function missionStoryBody(r){
 return `<p class="mission-story-copy">${escape(reportStory(r))}</p>`;
}
// Presentation of old lines: only infer the attacker if the recorded hand identifies it.
function missionBattleLine22(line){
 return String(line).replace(/^(Runda \d+: )Unik \((prawa|lewa) ręka, (\d+)%\)\.$/,'$1Przeciwnik unika Twojego ataku ($2 ręka, moc $3%).')
  .replace(/\((prawa|lewa) ręka, (\d+)%\)/g,'($1 ręka, moc $2%)');
}
function missionDate23(value){
 const raw=String(value||'');
 const parts=raw.match(/^(\d{1,2}\.\d{1,2}\.\d{4})[,\s]+(\d{1,2}:\d{2}(?::\d{2})?)$/);
 return parts?`<span>${escape(parts[1])}</span><span>${escape(parts[2])}</span>`:`<span>${escape(raw)}</span>`;
}
function missionAwards22(r,archive=false){const signed=n=>Number(n||0)>=0?'+'+Number(n||0):String(Number(n||0));return `<span>${signed(r.xp)} PD</span><span>${missionResourceIcon22('scrap')}${signed(r.scrap)} złomu</span>${r.levels&&!archive?'<span class="good">Awans +'+Number(r.levels)+'</span>':''}`;}
function missionOutcome411(r,win,loss){return r.route411? r.route411.filter(x=>x.won).length+'/'+r.route411.length+' zwycięstw':r.won?win:loss;}
function missionReportDetail(r,showAwards=true){
 if(Array.isArray(r.route411))return '<div class="b411-route-report">'+r.route411.map((stage,i)=>'<details><summary>Wyprawa '+(i+1)+' · '+escape(stage.location)+' · '+missionOutcome411(stage,'Zwycięstwo','Porażka')+'</summary>'+missionReportDetail(stage,true)+'</details>').join('')+'</div>';
 return `<div class="mission-inline-report mission-v22-report"><div class="mission-result-columns"><div class="mission-v22-story"><h3>Historia wyprawy</h3>${validOperationTarget47(r.operation47)?'<p class="small good">Operacja poszukiwawcza · '+escape(operationLabel47(r.operation47.group))+'</p>':''}${missionStoryBody(r)}<p class="small muted">Przeciwnik: ${escape(r.enemy||'Nieznany przeciwnik')}</p>${showAwards?`<div class="mission-v22-awards">${missionAwards22(r)}</div>`:''}${r.transport51?'<p class="small muted">Transport · '+escape(r.transport51.name)+' · '+escape(r.transport51.label)+'</p>':''}${radioReport40(r)}${anomalyReportPanel(r)}${explorationReportPanel(r)}</div><div class="mission-v22-loot"><h3>Zdobyte łupy</h3>${missionLootDetails(r)}</div></div><details class="mission-v22-combat"><summary>Szczegóły walki</summary>${damageReportPanel(r)}<h4>Przebieg walki</h4><div class="mission-battle-lines">${(r.lines||[]).map(line=>`<p>${escape(missionBattleLine22(line))}</p>`).join('')||'<p>Brak szczegółowego raportu z wcześniejszej wersji.</p>'}</div></details></div>`;
}
function missionRepeatButton23(r){
 if(!r||tutorialActive()||r.route411)return '';
 if(validOperationTarget47(r.operation47))return commandLevel41()?'<button type="button" class="ashen-graphic-inventory-button" data-command-open41>Zaplanuj kolejną operację</button>':'';
 const name=String(r.location||'').trim();
 const loc=locations.find(x=>name===x.name||name===x.name.replace(/^.*—\s*/,''));
 if(!loc)return '';
 const unavailable=!!state.mission||zone255EquipmentLocked();
 return `<button type="button" class="ashen-graphic-inventory-button mission-v23-repeat" data-mission="${loc.id}" data-mission-repeat="1" ${unavailable?'disabled aria-disabled="true"':''} aria-label="Powtórz wyprawę: ${escape(loc.name)}">Powtórz wyprawę</button>`;
}
function missionInstantResult(){
 const r=state.reports[0];if(!r||!state.missionOutcomePending)return '';
 return `<div class="mission-result-now ashen-frame-major ashen-mission-result-framed" id="mission-result-now"><div class="mission-result-head"><div class="mission-v22-result-title"><img src="${missionImage(reportLocId(r))}" alt=""><div><h2 class="${r.route411?'':r.won?'good':'bad'}">${missionOutcome411(r,'Powrót ze zwycięstwem','Powrót po porażce')}</h2><p>${escape(r.location||'Nieznana lokacja')} · ${escape(r.at||'')}</p><div class="mission-v22-awards">${missionAwards22(r)}</div></div></div><div class="mission-v23-result-actions">${missionRepeatButton23(r)}<button type="button" class="ashen-graphic-inventory-button ashen-mission-report-close" data-action="mission-dismiss-result" aria-label="Zamknij raport z wyprawy">Zamknij</button></div></div>${missionReportDetail(r,false)}</div>`;
}
// 30 entries retained, UI paging only; never modify saved reports.
let missionArchiveVisible=false,missionArchiveItem=-1,missionArchivePage=0;
const MISSION_ARCHIVE_PAGE_SIZE22=10;
function missionArchiveView(){
 const entries=Array.isArray(state.reports)?state.reports:[];
 const pages=Math.max(1,Math.ceil(entries.length/MISSION_ARCHIVE_PAGE_SIZE22));
 missionArchivePage=Math.max(0,Math.min(pages-1,missionArchivePage));
 const start=missionArchivePage*MISSION_ARCHIVE_PAGE_SIZE22;
 return `<div class="ashen-mission-archive ashen-frame-major">
  <button type="button" class="ashen-mission-archive-toggle" data-mission-archive-toggle aria-expanded="${missionArchiveVisible}">
   <span><strong>HISTORIA WYPRAW</strong></span>
   <span>${entries.length} / 30 · ${missionArchiveVisible?'ZWIŃ':'ROZWIŃ'} ${missionArchiveVisible?'▴':'▾'}</span>
  </button>
  ${missionArchiveVisible?`<div class="ashen-mission-archive-list">
   ${entries.length?entries.slice(start,start+MISSION_ARCHIVE_PAGE_SIZE22).map((r,offset)=>{const i=start+offset;return `<div class="ashen-mission-archive-entry">
    <div class="ashen-mission-archive-row"><div><strong class="${r.route411?'':r.won?'good':'bad'}">${missionOutcome411(r,'ZWYCIĘSTWO','PORAŻKA')}</strong> · ${escape(r.location||'Nieznana lokacja')}<small class="mission-v23-date">${missionDate23(r.at)}${r.levels?'<span class="good">Awans +'+Number(r.levels)+'</span>':''}</small></div>
    <div class="ashen-mission-archive-awards">${missionAwards22(r,true)}<span>${missionLootLabel22(r)}</span></div>
    <button type="button" class="ashen-graphic-inventory-button ashen-mission-archive-open" data-mission-archive-item="${i}" aria-expanded="${missionArchiveItem===i}">${missionArchiveItem===i?'Zwiń raport':'Zobacz raport'}</button></div>
    ${missionArchiveItem===i?`<div class="ashen-mission-archive-report">${missionReportDetail(r,false)}</div>`:''}
   </div>`}).join(''):'<p class="muted small">Brak zapisanych wypraw.</p>'}
   ${pages>1?`<div class="mission-v22-pager" aria-label="Strony historii wypraw"><button type="button" class="ashen-graphic-inventory-button" data-mission-archive-page="${missionArchivePage-1}" ${missionArchivePage===0?'disabled':''}>Poprzednia</button><span>Strona ${missionArchivePage+1} z ${pages}</span><button type="button" class="ashen-graphic-inventory-button" data-mission-archive-page="${missionArchivePage+1}" ${missionArchivePage===pages-1?'disabled':''}>Następna</button></div>`:''}
  </div>`:''}
 </div>`;
}
function lastMissionCard(){
 const r=state.reports[0];if(!r)return '<div class="mission-empty">Nie masz jeszcze ukończonej wyprawy.</div>';
 return `<div class="mission-latest-card"><img src="${missionImage(reportLocId(r))}" alt="${escape(r.location||'')}"><div class="mission-latest-copy"><h4>${escape(r.location?.replace(/^.*—\s*/, '')||'Nieznana lokacja')}</h4><div class="state ${r.route411?'':r.won?'good':'bad'}">${missionOutcome411(r,'Zwycięstwo','Porażka')}</div><div class="minirow"><span>${escape(r.at||'')}</span>${missionAwards22(r)}</div>${missionExpand.report?'':missionRewardSummary(r)}</div><div class="mission-latest-actions"><button data-mission-detail="report" aria-expanded="${missionExpand.report}" class="ashen-graphic-inventory-button ashen-mission-report-button ${missionExpand.report?'ashen-graphic-inventory-selected':''}">${missionExpand.report?'Zwiń raport':'Zobacz raport'}</button>${missionRepeatButton23(r)}</div></div>${missionExpand.report?`<div class="mission-inline-section">${missionReportDetail(r,false)}</div>`:''}`;
}
function missionReadout22(icon,label,value,key){
 return `<span class="ashen-frame-mini ashen-v127-readout-box"><img src="${icon}" alt="" aria-hidden="true"><span class="ashen-v128-readout-copy"><b>${label}</b></span><strong>${value}</strong><button type="button" class="ashen-281-help-trigger mission-v22-help" data-attr-help="${key}" aria-label="Informacje: ${label}" aria-expanded="false">i</button></span>`;
}
function resourceBar(){
 const all=[
  {icon:'credits',label:'Kredyty',value:state.credits},
  {icon:'scrap',label:'Złom',value:state.scrap},
  {icon:'fabric',label:'Tkanina',value:getStock('tkanina')},
  {icon:'leather',label:'Skóra',value:getStock('skora')},
  {icon:'polymer',label:'Chemikalia',value:getStock('tworzywo')},
  {icon:'electronics',label:'Elektronika',value:getStock('elektronika')},
  {icon:'parts',label:'Części',fullLabel:'Części mechaniczne',value:getStock('czesci')},
  {icon:'food',label:'Żywność',value:getStock('food')},
  {icon:'water',label:'Woda',fullLabel:'Czysta woda',value:getStock('water')},
  {icon:'medical',label:'Medyczne',fullLabel:'Zaopatrzenie medyczne',value:getStock('medical')},
  {icon:'cores',label:'Rdzenie',fullLabel:'Rdzenie technologiczne',value:state.cores},
  {icon:'schematics',label:'Schematy',fullLabel:'Schematy przedwojenne',value:state.schematics}
 ];
 return `<div class="mission-topbar ashen-global-resources is-compact" aria-label="Wszystkie zasoby postaci">${all.map(r=>`<div class="mission-resource" title="${escape(r.fullLabel||r.label)}: ${Number(r.value||0).toLocaleString('pl-PL')}"><div class="ico">${r.icon?`<img src="./assets/ui/resources/${r.icon}.webp" alt="">`:`<span aria-hidden="true">${r.emoji}</span>`}</div><div class="resource-copy"><div class="lab">${r.label}</div><div class="num">${Number(r.value||0).toLocaleString('pl-PL')}</div></div></div>`).join('')}</div>`;
}
// V88: tylko zaokraglenie wyswietlania; silnik korzysta z niezmienionych wag.
function expeditionPercentLabel(value){
 const n=Number(value)||0;
 if(n<=0)return '0%';
 const digits=n<.01?4:n<1?3:2;
 return n.toLocaleString('pl-PL',{minimumFractionDigits:digits,maximumFractionDigits:digits})+'%';
}
function expeditionQualityDisplay(weights,quality){
 const cols=['ordinary','rare','epic','legendary','mythic'];
 const items=weights.map((w,j)=>({w:Number(w)||0,j})).filter(x=>x.w>0);
 const labels=items.map(({w,j})=>`<span class="ashen-v88-quality ashen-v88-${cols[j]}"><b>${escape(quality[j])}</b> <strong>${expeditionPercentLabel(w)}</strong></span>`).join('');
 const bar=items.map(({w,j})=>`<span class="ashen-v88-bar-part ashen-v88-${cols[j]}" style="width:${Math.max(0,Math.min(100,w))}%" title="${escape(quality[j])}: ${expeditionPercentLabel(w)}"></span>`).join('');
 return `<div class="ashen-v88-quality-bar" role="img" aria-label="Szanse jakości znalezisk: ${items.map(({w,j})=>escape(quality[j])+': '+expeditionPercentLabel(w)).join(', ')}">${bar}</div><div class="ashen-v86-odds-values ashen-v88-odds-values">${labels}</div>`;
}
let routeOwner411=null,routeCounts411={},routeDraft411=[];
function routeUiSync411(){if(routeOwner411!==state){routeOwner411=state;routeCounts411={};routeDraft411=[];}}
function routeLimit48(){return state.created&&!tutorialActive()?Math.max(1,Math.min(25,commandLevel41()*5)):1;}
function routeCanRepeat411(){return routeLimit48()>1;}
function routeCount48(id){const n=routeCounts411[id];return Number.isInteger(n)?Math.max(1,Math.min(routeLimit48(),n)):1;}
function routeRuns48(ids){const runs=[];ids.forEach((id,i)=>{const last=runs.at(-1);if(last?.id===id){last.count++;last.end=i;}else runs.push({id,count:1,end:i});});return runs;}
function routePlan411(ids){return ids.map(id=>{const l=locations.find(x=>x.id===id);return {id,durationMs:travelSeconds(l)*1000};});}
function routeTotal411(ids){const ms=routePlan411(ids).reduce((n,x)=>n+x.durationMs,0),energy=ids.reduce((n,id)=>n+locations.find(x=>x.id===id).cost,0);return {ms,energy};}
function routeSummary411(ids){if(!ids.length)return '';const {ms,energy}=routeTotal411(ids);return '<p class="small">Łącznie: <strong>'+ms/1000+' s</strong> · Energia: '+energy+' (koszt docelowy; test nie pobiera) · Powrót ok. '+new Date(Date.now()+ms).toLocaleTimeString('pl-PL')+'</p>';}
function missionStart411(ids,operationGroup=null){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!locations.some(l=>l.id===id))||zone255EquipmentLocked())return false;
 const multi=ids.length>1,operation=operationGroup===null?null:{group:operationGroup,tier:Math.min(2,commandLevel41())};
 if(operation&&(!validOperationTarget47(operation)||multi||!state.created||tutorialActive()||!bunkerHydroContext38()))return false;
 if(multi&&(!validRouteIds411(ids)||ids.length>routeLimit48()||new Set(ids).size>1&&commandLevel41()<4))return false;
 if(state.tutorial?.step==='mission'&&ids[0]!=='ruins')return false;
 const started=Date.now(),route=routePlan411(ids),durationMs=operation?operationDuration47(route[0].durationMs/1000):route.reduce((n,x)=>n+x.durationMs,0),ends=started+durationMs;
 const lock=window.ASHEN_EXPEDITIONS?.equipmentLock?.();if((multi||operation)&&lock?.nextLockAt&&ends>=Number(lock.nextLockAt)){message='Trasa koliduje z końcową fazą ekspedycji frakcyjnej.';render();return false;}
 const old=JSON.stringify(state);
 if(tutorialActive()&&!state.tutorial.firstMissionStarted){state.tutorial.firstMissionStarted=true;state.tutorial.step='waiting';ashenTourDeferred=null;}
 state.missionOutcomePending=false;state.mission={id:ids[0],started,durationMs,ends,exploration:explorationStats(true),equipmentSnapshot:zone255MissionSnapshot(),...(multi?{route411:route}:{}),...(operation?{operation47:operation}:{})};
 message='';let ok=false;try{ok=save()===true;}catch{}
 if(!ok){const restored=JSON.parse(old);for(const k of Object.keys(state))delete state[k];Object.assign(state,restored);message='Nie zapisano rozpoczęcia wyprawy.';render();return false;}
 finish.failure471=null;setPage('missions');render();return true;
}
function missionStageLabel411(m,now=Date.now()){
 if(!m.route411||!validMissionRoute411(m))return (validMissionOperation47(m)?'Poszukiwanie · '+operationLabel47(m.operation47.group)+' · ':'')+(locations.find(l=>l.id===m.id)?.name||'Nieznana lokacja');
 let end=m.started;const i=m.route411.findIndex(x=>{end+=x.durationMs;return now<end;});const index=i<0?m.route411.length-1:i;
 return 'Wyprawa '+(index+1)+'/'+m.route411.length+' · '+locations.find(l=>l.id===m.route411[index].id).name;
}
function routeCountHtml411(l){
 if(!routeCanRepeat411()||state.mission)return '';routeUiSync411();const n=routeCount48(l.id),max=routeLimit48();
 const control=(count,label,aria,disabled)=>'<button type="button" class="ashen-graphic-inventory-button" data-route-count411="'+l.id+':'+count+'" aria-label="'+aria+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 return '<div class="b411-route"><div class="b48-route-counter"><span>Liczba wypraw</span><div class="b48-route-stepper">'+control(n-1,'−','Zmniejsz liczbę wypraw',n<=1)+'<strong aria-live="polite">'+n+' / '+max+'</strong>'+control(n+1,'+','Zwiększ liczbę wypraw',n>=max)+control(max,'Maks.','Ustaw maksymalną liczbę wypraw',n>=max)+'</div></div>'+routeSummary411(Array(n).fill(l.id))+'</div>';
}
function missions(){
 const stats=expeditionDisplayStats();
 const active=state.mission;
 const quality=window.Ashen060Quality.NEW;
 const cards=locations.map((l,i)=>{
  const diff=missionDifficultyMeta(l);
  const weights=modernRarityWeightsFor(l,stats.luck);
  const found=expeditionQualityDisplay(weights,quality);
  return `<article class="ashen-v86-site mission-card ashen-frame-panel ashen-v86-site-${l.id}">
   <div class="ashen-v86-site-art"><img src="${missionImage(l.id)}" alt="${escape(l.name)}" loading="lazy"><div class="ashen-v86-site-vignette"></div><div class="ashen-v86-site-identity"><span class="ashen-v86-site-tag">${escape(l.name.split(" — ")[0].toUpperCase())}</span><h3>${escape(l.name.replace(/^.*—\s*/,''))}</h3></div></div>
   <div class="ashen-v86-site-content"><p class="ashen-v86-flavor">${missionFlavor(l.id)}</p>
    <div class="ashen-v86-site-stats ashen-v127-site-stats"><div class="ashen-v127-site-stat ashen-v127-stat-difficulty"><small>TRUDNOŚĆ</small><strong class="ashen-v86-difficulty ${diff.cls}">${diff.label}</strong></div><div class="ashen-v127-site-stat ashen-v127-stat-level"><small>ZALECANY POZIOM</small><strong>${l.level}+</strong></div><div class="ashen-v127-site-stat ashen-v127-stat-time"><small>CZAS</small><strong>${travelSeconds(l)} s</strong></div></div>
    <div class="ashen-v86-site-odds ashen-v95-plain-odds"><div class="ashen-v86-odds-head">AKTUALNE SZANSE JAKOŚCI <span title="Szczęście przed zjawiskiem Rezonansu">✧ +${stats.luck}</span></div>${found}</div>
    <div class="ashen-v86-site-footnote">⚔ Min. 1 przedmiot po zwycięstwie <span><button type="button" class="ashen-281-help-trigger mission-v22-help" data-attr-help="missionPhenomenon" aria-label="Informacje o zjawisku Rezonansu" aria-expanded="false">i</button> Zjawisko Rezonansu ${ANOMALY_FREQUENCY[l.id]}%</span></div>
    ${routeCountHtml411(l)}
    <button type="button" class="ashen-v86-launch ashen-frame-action" data-mission="${l.id}" ${active?'disabled aria-disabled="true"':''} aria-label="${active?'Wyprawa już trwa':'Rozpocznij wyprawę: '+escape(l.name)}"><span class="ashen-v86-launch-symbol" aria-hidden="true">⌖</span><span>${active?'WYPRAWA W TOKU':'WYRUSZ NA WYPRAWĘ'}</span><span class="ashen-v86-launch-arrow" aria-hidden="true">➤</span></button>
    ${state.level<l.level?'<div class="mission-locked">Ryzykowna wyprawa dla Twojej postaci.</div>':''}
   </div>
  </article>`;
 }).join('');
 return `<section class="section mission-screen ashen-v86-screen">
  ${missionInstantResult()}
  <div class="ashen-v86-intro ashen-frame-major ashen-overview-banner"><img class="ashen-overview-art" src="./assets/ui-281/headers-v246/wyprawy.webp" alt="" aria-hidden="true"><h2>WYPRAWY NA PUSTKOWIA <button type="button" class="ashen-281-help-trigger mission-v22-help" data-attr-help="missionRules" aria-label="Zasady wypraw" aria-expanded="false">i</button></h2><p>Wybierz cel wyprawy.</p></div>
  <div class="ashen-v86-readout ashen-v127-readout">${missionReadout22('./assets/emblems-v26/arena.webp','SZANSA EKSPLORACJI',stats.chance+'%','missionExplore')}${missionReadout22('./assets/ui-281/icons/luck.webp','SZCZĘŚCIE','+'+stats.rawLuck,'luck')}${missionReadout22('./assets/emblems-v26/inventory.webp','ŁUPY','1–3','missionLoot')}</div>
  ${active?`<div class="mission-active-strip ashen-v86-active" role="status"><div class="mission-active-main"><div><span class="mission-active-label" id="mission-status471">${missionFailure471(active)?'ROZLICZENIE WSTRZYMANE':Date.now()>=active.ends?'ROZLICZANIE WYPRAWY':'⌛ TRWA WYPRAWA'}</span><strong id="mission-stage411">${escape(missionStageLabel411(active))}</strong></div><div class="mission-active-time">Pozostało <strong id="countdown">${Math.max(0,Math.ceil((active.ends-Date.now())/1000))} s</strong></div></div><div class="mission-active-track"><div id="mission-progress-fill" style="width:${Math.max(0,Math.min(100,100*(1-(active.ends-Date.now())/(active.durationMs||travelSeconds(locations.find(l=>l.id===active.id)||locations[0])*1000))))}%"></div></div></div>`:''}
  <div id="mission-failure471-live">${active?missionFailureHtml471(active):''}</div>
  <div class="ashen-v86-sites">${cards}</div>
  ${radioMissionHtml40()}
  <div class="mission-latest ashen-v86-latest ashen-frame-major"><h3>OSTATNIA WYPRAWA</h3>${lastMissionCard()}</div>
  ${missionArchiveView()}
 </section>`;
}
function itemFamily(d){if(!d)return 'empty';const id=d.id||'';if(d.slot==='material')return 'material';if(d.slot==='shirt')return 'shirt';if(d.slot==='outer')return id==='coat'?'coat':'outer';if(d.slot==='pants')return 'pants';if(d.slot==='boots')return 'boots';if(d.slot==='head'){if(id==='hood')return 'hood';if(id.includes('helm')||id==='helmet'||id==='cap')return 'head';return 'head';}if(d.slot==='hands'){if(id.includes('bracer'))return 'bracer';return 'gloves';}if(d.slot==='extra'){if(d.artifact)return 'extra';if(id.includes('goggle')||id.includes('glasses'))return 'goggles';if(id==='scarf'||id==='neckwarmer'||id==='bandana')return 'neck';if(id==='radio')return 'radio';if(id==='scope')return 'scope';if(id==='injector')return 'injector';if(id==='badge')return 'badge';if(id==='module')return 'module';if(id==='compass')return 'compass';if(id==='bracelet')return 'bracelet';return 'extra';}if(d.slot==='hand1'){if(['knife','machete','saber','cleaver'].includes(id))return 'blade';if(['hatchet'].includes(id))return 'axe';if(['pistol','revolver','deserteagle','smg'].includes(id))return 'pistol';if(['pipe'].includes(id))return 'club';return 'hand1';}if(d.slot==='hand2'){if(['shotgun','rifle','carbine','sniper','lmg','harpoon'].includes(id))return 'rifle';if(['crossbow'].includes(id))return 'crossbow';if(['flame'].includes(id))return 'flame';if(['rail'].includes(id))return 'rail';if(['crowbar','sledge','hammer'].includes(id))return 'heavy';return 'hand2';}return d.slot||'generic'}
function slotPlaceholder(slot){return ({head:'head',extra:'extra',extra2:'extra',extra3:'extra',right:'hand1',left:'hand1',hands:'gloves',shirt:'shirt',outer:'outer',pants:'pants',boots:'boots'})[slot]||'empty'}
function svgIcon(kind,color){const bg='#11171b',accent=color||'#9ba7ad';const start=`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="62" height="62" rx="12" fill="${bg}" stroke="${accent}" stroke-width="1.6"/>`;const end='</svg>';const c=accent;
const map={blade:`<path d="M16 45 L28 33 L31 36 L20 48 Z" fill="${c}"/><path d="M27 32 L45 12 L52 19 L34 39 Z" fill="#d8d7d2" stroke="${c}" stroke-width="1"/><circle cx="30" cy="39" r="2.4" fill="#7b4b2d"/>`,axe:`<path d="M31 12 h4 v36 h-4z" fill="#8b6a43"/><path d="M35 18 q15 4 15 14 q-8 7-18 6 z" fill="${c}"/><path d="M29 24 q-10 2-13 9 q4 7 13 8 z" fill="#6c757c"/>`,pistol:`<path d="M16 28 h26 v8 h-10 l-4 8 h-8 l4-8 h-8 z" fill="${c}"/><rect x="39" y="24" width="10" height="6" rx="2" fill="#76828a"/>`,club:`<path d="M22 16 q10 -4 17 2 q4 5 -2 10 l-2 2 l8 18 l-6 2 l-8-18 l-4 1 q-8 1-11-5 q-2-6 8-12 z" fill="${c}"/>`,rifle:`<path d="M8 33 h38 v5 h-38 z" fill="${c}"/><path d="M24 26 h13 v6 h-13 z" fill="#89959d"/><path d="M37 35 l12 7 l3-3 l-7-7 z" fill="#77553a"/><path d="M16 38 l-3 10 h5 l3-10 z" fill="#6e767c"/>`,crossbow:`<path d="M12 31 q8-12 20-12 q12 0 20 12" fill="none" stroke="${c}" stroke-width="4"/><path d="M32 20 v24" stroke="#d8d7d2" stroke-width="3"/><path d="M24 44 h16" stroke="#8b6a43" stroke-width="4"/>`,flame:`<rect x="18" y="28" width="24" height="10" rx="3" fill="#78838a"/><path d="M44 30 q8 2 10 8 q-4 2-9 1 z" fill="#f59e0b"/><path d="M47 28 q7 2 8 7 q-4 1-7 0 z" fill="#ef4444"/><rect x="14" y="24" width="8" height="18" rx="3" fill="${c}"/>`,rail:`<rect x="12" y="27" width="34" height="10" rx="4" fill="${c}"/><rect x="21" y="22" width="16" height="4" rx="2" fill="#83d0ff"/><path d="M46 29 h9 v6 h-9z" fill="#bfc8cd"/><circle cx="18" cy="32" r="3" fill="#83d0ff"/>`,heavy:`<rect x="29" y="11" width="6" height="38" fill="#8a6940"/><path d="M19 14 h26 v13 h-26 z" fill="${c}"/><path d="M17 25 h30 v4 h-30 z" fill="#788188"/>`,shirt:`<path d="M20 15 l8 5 h8 l8-5 l8 10 l-6 5 v20 h-28 v-20 l-6-5 z" fill="${c}"/>`,outer:`<path d="M17 12 l10 5 h10 l10-5 l7 9 l-7 9 v20 h-30 v-20 l-7-9 z" fill="${c}"/><path d="M32 17 v33" stroke="#10161a" stroke-width="2"/>`,coat:`<path d="M20 10 l12 6 l12-6 l8 12 l-8 7 v22 l-12-7 l-12 7 v-22 l-8-7 z" fill="${c}"/><path d="M32 16 v31" stroke="#10161a" stroke-width="2"/>`,pants:`<path d="M21 14 h22 l-2 16 l5 20 h-10 l-4-15 l-4 15 h-10 l5-20 z" fill="${c}"/>`,boots:`<path d="M18 20 h11 v18 l6 7 h11 v6 h-26 l-6-7 z" fill="${c}"/><path d="M35 24 h11 v13 l4 7 h-15 z" fill="#6f7a82"/>`,head:`<path d="M20 18 q12-12 24 0 v8 q0 8-6 14 l-3 10 h-6 l-3-10 q-6-6-6-14 z" fill="${c}"/>`,hood:`<path d="M18 16 q14-16 28 0 v12 q0 8-6 14 h-16 q-6-6-6-14 z" fill="${c}"/><circle cx="32" cy="29" r="7" fill="#12171a"/>`,gloves:`<path d="M19 17 q4 0 4 4 v8 h2 v-10 q0-3 3-3 q3 0 3 3 v10 h2 v-9 q0-3 3-3 q3 0 3 3 v9 h2 v-7 q0-3 3-3 q3 0 3 3 v15 q0 7-7 11 h-18 q-7-3-7-10 v-10 q0-4 4-4 z" fill="${c}"/>`,bracer:`<path d="M17 18 l13 4 l-4 26 l-13-4 z" fill="${c}"/><path d="M34 22 l13 4 l-4 26 l-13-4 z" fill="#7c858b"/>`,goggles:`<rect x="12" y="26" width="18" height="12" rx="5" fill="${c}"/><rect x="34" y="26" width="18" height="12" rx="5" fill="${c}"/><path d="M30 31 h4" stroke="#95d7ff" stroke-width="3"/><path d="M10 32 h4 M50 32 h4" stroke="#78828a" stroke-width="3"/>`,neck:`<path d="M16 22 q16 10 32 0 v8 q-9 6-9 15 h-14 q0-9-9-15 z" fill="${c}"/>`,compass:`<circle cx="32" cy="32" r="16" fill="${c}"/><circle cx="32" cy="32" r="11" fill="#14191d"/><path d="M32 21 l4 11 l-4 11 l-4-11 z" fill="#e7e8ea"/><path d="M32 21 l4 11 l-4 0 z" fill="#ef4444"/>`,bracelet:`<circle cx="32" cy="32" r="13" fill="none" stroke="${c}" stroke-width="8"/><circle cx="32" cy="32" r="5" fill="#11171b"/>`,radio:`<rect x="20" y="18" width="24" height="30" rx="4" fill="${c}"/><rect x="25" y="23" width="14" height="9" rx="2" fill="#1d2a31"/><circle cx="28" cy="39" r="3" fill="#0e1418"/><circle cx="37" cy="39" r="3" fill="#0e1418"/><path d="M44 20 l5-8" stroke="#bfc8cd" stroke-width="2"/>`,scope:`<rect x="14" y="29" width="36" height="8" rx="4" fill="${c}"/><circle cx="19" cy="33" r="8" fill="none" stroke="#d8d7d2" stroke-width="3"/><circle cx="45" cy="33" r="5" fill="#95d7ff"/>`,injector:`<rect x="18" y="28" width="20" height="8" rx="4" fill="${c}"/><path d="M38 30 l10-10 l4 4 l-10 10 z" fill="#d8d7d2"/><path d="M14 30 h8" stroke="#78828a" stroke-width="3"/>`,badge:`<path d="M32 14 l6 8 l10 2 l-5 8 l2 10 l-10-3 l-10 3 l2-10 l-5-8 l10-2 z" fill="${c}"/>`,module:`<rect x="16" y="16" width="32" height="32" rx="6" fill="${c}"/><rect x="24" y="24" width="16" height="16" rx="3" fill="#11171b"/><path d="M12 24 h6 M12 32 h6 M12 40 h6 M46 24 h6 M46 32 h6 M46 40 h6" stroke="#89c9ff" stroke-width="2"/>`,material:`<path d="M16 34 l12-18 h20 l8 12 l-10 20 h-24 z" fill="${c}"/><path d="M25 22 h10 v8 h-10z" fill="#11171b"/>`,extra:`<circle cx="32" cy="32" r="15" fill="${c}"/><circle cx="32" cy="32" r="6" fill="#11171b"/>`,hand1:`<path d="M20 42 l24-20 l4 4 l-24 20 z" fill="${c}"/>`,hand2:`<path d="M10 32 h40 v4 h-40 z" fill="${c}"/>`,empty:`<path d="M20 20 h24 v24 h-24z" fill="none" stroke="${c}" stroke-dasharray="4 3" stroke-width="2"/><path d="M25 32 h14 M32 25 v14" stroke="${c}" stroke-width="2"/>`}; return start+(map[kind]||map.extra)+end}
const WEAPON_ART_IDS=new Set(['saber','cleaver','smg','machete','revolver','pipe','knife','rifle','pistol','hatchet','harpoon','carbine','hammer','crowbar','rail','flame','sniper','sledge','lmg','crossbow','shotgun','deserteagle']);
const ARMOR_ART_IDS=new Set(['jacket','coat','vest','military','hazmat','riot','kevlar','exosuit','sentinel']);
const PANTS_ART_IDS=new Set(['jeans','cargo','scoutpants','kevlarpants','radiopants']);
const BOOTS_ART_IDS=new Set(['sneakers','workboots','combatboots','silentboots','hazboots']);
const SHIRT_ART_IDS=new Set(['tshirt','thermal','scoutshirt','armorshirt','techshirt']);
const HEAD_ART_IDS=new Set(['cap','hood','helmet','mask','maskhelm','commanderhelm']);
const HANDS_ART_IDS=new Set(['fingerless','workgloves','tacticalgloves','leathergloves','steelbracers','scoutbracers','kevlarbracers','zerobracers']);
const ACCESSORY_ART_IDS=new Set(['goggles','scarf','bandana','dustglasses','badge','bracelet','compass','radio','nightgoggles','scope','module','injector','neckwarmer']);
const EXTRA_HANDS_ART_IDS=new Set(['gloves']);
const MATERIAL_ART_IDS=new Set(['scrap','circuits','fuel','chemicals','parts']);
const ASHEN_ITEM_ART_14=Object.freeze({
 'base-08-06':'shirts','base-08-07':'shirts','base-08-08':'shirts','base-08-09':'shirts',
 'base-09-06':'pants','base-09-08':'pants','base-09-09':'pants',
 'base-10-06':'boots','base-10-07':'boots','base-10-08':'boots','base-10-09':'boots',
 'base-06-07':'head','base-06-08':'head','base-06-09':'head'
});
const ASHEN_WEAPON_ART_11=new Set(["base-01-05","base-01-06","base-01-07","base-03-05","base-03-07","base-04-04","base-04-05","base-04-06","base-05-04","base-05-05","base-05-06"]);
window.ASHEN_REPORT_ART=id=>typeof id==='string'&&/^[a-z0-9_-]+$/i.test(id)?itemArtUrl({id}):null;
function itemArtUrl(d){if(!d)return null; if(ASHEN_WEAPON_ART_11.has(d.id))return `./assets/items/weapons/${d.id}.webp?v=ashen-weapons-postapo-20261214`; const newArtFolder=ASHEN_ITEM_ART_14[d.id]; if(newArtFolder)return `./assets/items/${newArtFolder}/${d.id}.webp`; if(d.id==='base-09-07')return './assets/items/pants/base-09-07.webp'; if(WEAPON_ART_IDS.has(d.id))return `./assets/items/weapons/${d.id}.webp?v=ashen-weapons-postapo-20261214`; if(ARMOR_ART_IDS.has(d.id))return `./assets/items/armor/${d.id}.webp`; if(PANTS_ART_IDS.has(d.id))return `./assets/items/pants/${d.id}.webp`; if(BOOTS_ART_IDS.has(d.id))return `./assets/items/boots/${d.id}.webp`; if(SHIRT_ART_IDS.has(d.id))return `./assets/items/shirts/${d.id}.webp`; if(HEAD_ART_IDS.has(d.id))return `./assets/items/head/${d.id}.webp`; if(HANDS_ART_IDS.has(d.id))return `./assets/items/hands/${d.id}.webp`; if(ACCESSORY_ART_IDS.has(d.id))return `./assets/items/accessories/${d.id}.webp`; if(EXTRA_HANDS_ART_IDS.has(d.id))return `./assets/items/hands/${d.id}.webp`; if(MATERIAL_ART_IDS.has(d.id))return `./assets/items/materials/${d.id}.webp`; return null}
function itemIcon(instOrDef,size=''){const d=instOrDef&&instOrDef.id&&instOrDef.uid===undefined?instOrDef:def(instOrDef); const r=instOrDef&&instOrDef.uid!==undefined?rarity(instOrDef):null; const color=r?.color||'#9ba7ad'; const kind=d?itemFamily(d):'empty'; return `<div class="iconbox ${size} ${r?'ashen-rarity-'+Math.min(4,Math.max(0,Number(instOrDef.rarity)||0)):''} ${itemArtUrl(d)?'has-item-art':''} ${d?.artifact?'ashen-artifact-icon':''}">${d?.artifact?`<span class="ashen-artifact-glyph" style="color:${color}">${d.artifactSign||'◈'}</span>`:itemArtUrl(d)?`<img class="inventory-item-art" src="${itemArtUrl(d)}" alt="${escape(d.name)}" loading="lazy">`:svgIcon(kind,color)}</div>`}
const WEAPON_CATEGORIES={
 'hand1-melee':{name:'Broń biała jednoręczna',ids:['pipe','knife','cleaver','hatchet','saber','machete']},
 'hand1-gun':{name:'Broń palna jednoręczna',ids:['pistol','deserteagle','revolver','smg']},
 'hand2-gun':{name:'Broń palna dwuręczna',ids:['rifle','carbine','shotgun','sniper','lmg']},
 'hand2-ranged':{name:'Broń dystansowa dwuręczna',ids:['crossbow','harpoon','flame']},
 'hand2-melee':{name:'Broń biała dwuręczna',ids:['crowbar','hammer','rail','sledge']}
};
function weaponCategoryFor(d){return d?Object.keys(WEAPON_CATEGORIES).find(k=>WEAPON_CATEGORIES[k].ids.includes(d.id))||null:null}
function inventoryMatchesFilter(inst,filter){const d=def(inst);if(!d)return false;if(filter==='all')return true;if(filter==='free-sockets')return socketFreeCount(inst)>0;if(filter==='full-sockets')return inst.socketCapacity>0&&!socketFreeCount(inst);if(filter==='socketed')return Number.isInteger(inst.socketCapacity)&&inst.socketCapacity>0;if(filter==='weapons-all')return d.slot==='hand1'||d.slot==='hand2';if(filter==='clothing-all')return ['shirt','pants','boots','outer','head','hands'].includes(d.slot);if(filter==='accessories-all')return d.slot==='extra'&&!d.artifact;if(filter==='artifacts-all')return false;return WEAPON_CATEGORIES[filter]?weaponCategoryFor(d)===filter:d.slot===filter}
let openItemDetail=null;
function weaponFamilyLabel(d){const c=weaponCategoryFor(d);return c?WEAPON_CATEGORIES[c].name:slotName(d?.slot||'')}
function itemDetailImage(d){if(itemArtUrl(d))return `<img class="ashen-detail-artwork" src="${itemArtUrl(d)}" alt="${escape(d.name)}">`;return d?.id&&!!weaponCategoryFor(d)?`<div class="detail-placeholder" aria-label="Grafika przedmiotu będzie dodana później">${itemIcon(d,'')}<span>Grafika w przygotowaniu</span></div>`:itemIcon(d,'')}
// Wektorowe piktogramy: rozpoznawalne motywy modyfikatora, a nie jeden znak na kategorię.
const MOD_SYMBOLS=Object.freeze({
 luck:'<path d="M12 10C6 2 2 7 7 12c-7-1-7 7 1 7l4-6 4 6c8 0 8-8 1-7 5-5 1-10-5-2Z"/><path d="M12 13v8"/>',
 eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 ward:'<path d="M12 2 20 5v6c0 5-3.6 8.5-8 11-4.4-2.5-8-6-8-11V5Z"/><path d="m8.5 12 2.3 2.5 4.8-5"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.5 6.5-4.5.5 2.5-6.5Z"/>',
 spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
 survival:'<path d="M12 22s8-4 8-11a8 8 0 0 0-16 0c0 7 8 11 8 11Z"/><path d="M12 7v8m-4-4h8"/>',
 blade:'<path d="M21 3 9 15 5 19l-2 2 4-1 3-4L21 3Z"/><path d="m8 14 2 2M5 17l2 2"/>',
 bolt:'<path d="m13 2-9 11h7l-1 9 10-12h-7Z"/>',
 skill:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 shield:'<path d="M12 2 20 5v6c0 5-4 9-8 11-4-2-8-6-8-11V5Z"/><path d="M9 12h6m-3-3v6"/>',
 circuit:'<circle cx="12" cy="12" r="4"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6M5 5l4 4m6 6 4 4M19 5l-4 4m-6 6-4 4"/>',
 speed:'<path d="M3 7h12M3 12h9M3 17h12m0-13 6 8-6 8"/>',
 focus:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>'
});
// Build 281 V51: rozpoznawalne znaki kazdej rodziny, bez ponownego uzycia ikon atrybutow.
// Identyfikator modyfikatora jest zrodlem ikony; nie zmienia mechaniki ani zapisow.
const ASHEN_V51_SIGNS=Object.freeze({
 fabric:'<path d="M3 5q5-4 9 0t9 0v15q-5 3-9 0t-9 0Z"/><path d="M6 9q6 4 12 0M6 14q6-4 12 0"/>',
 feather:'<path d="M4 20c1-8 9-16 16-16-1 7-8 15-16 16Z"/><path d="M5 19 17 7M7 15l4 1m1-7 3 2"/>',
 hexarray:'<path d="m12 2 6 3.5v7L12 16l-6-3.5v-7Z"/><path d="m5 13 5 3v6l-5-3-3-5Zm14 0-5 3v6l5-3 3-5Z"/>',
 optic:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
 armorplate:'<path d="M12 2 21 6l-2 12-7 4-7-4L3 6Z"/><path d="M6 9h12m-9 4h6m-3-7v12"/>',
 gait:'<path d="M5 20 9 5l5 4-3 11Zm12-7 3-8-6 2-1 5Z"/><path d="M3 22h9m3-2h6"/>',
 irons:'<path d="M5 3h14v18H5zM8 3v18m8-18v18M5 9h14m-14 6h14"/>',
 crosswire:'<path d="M3 4h18v16H3zM7 8h10v8H7zM2 12h5m10 0h5M12 2v6m0 8v6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m9 15 6-6M3 21l5-5"/>',
 burst:'<path d="m12 2 2 7 8 3-7 3-3 7-3-7-7-3 8-3Z"/><path d="M12 8v8m-4-4h8"/>',
 drill:'<path d="m4 20 12-16 4 4L8 22Z"/><path d="M7 17h6m-4-4h6m-3-4h6"/>',
 claw:'<path d="M3 20 8 6l3 5 2-7 3 7 4-5 1 14Z"/><path d="m5 16 4-2m4 1 4-2"/>',
 med:'<path d="M7 3h10v18H7Z"/><path d="M12 6v12M8 12h8"/><path d="M7 5H4v14h3m10-14h3v14h-3"/>',
 handshake:'<path d="m2 10 5-5 5 2 5-2 5 5-7 8-3-2-3 2Z"/><path d="m8 12 4 4 4-4"/>',
 radio:'<rect x="5" y="7" width="14" height="15" rx="2"/><path d="M15 7 19 2M8 11h8m-8 4h5"/><circle cx="15" cy="18" r="1"/>',
 trail:'<path d="M3 20q4-6 8-5t10-11"/><path d="m16 4 5 0 0 5"/><path d="M5 6h5v5H5Z"/>',
 ring:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6 6l12 12M18 6 6 18"/>',
 helm:'<path d="M4 15V11a8 8 0 0 1 16 0v4l-4 5H8Z"/><path d="M4 13h16M9 17h6"/>',
 star:'<path d="m12 2 3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1Z"/>',
 gasmask:'<path d="M6 5q6-5 12 0v10l-6 6-6-6Z"/><circle cx="9" cy="10" r="2"/><circle cx="15" cy="10" r="2"/><path d="M10 15h4"/>',
 flame:'<path d="M13 2q-9 7-5 12-1-6-4-5-5 12 8 13 12-2 8-13-2 4-5 4Q18 7 13 2Z"/>',
 wrench:'<path d="M14 4q6-4 8 2l-5 5-4-1-8 11-3-3L12 8l-1-4Z"/>',
 vision:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><path d="M12 8v8M8 12h8"/>',
 signal:'<path d="M4 20h16M8 20v-6m4 6V9m4 11V4"/><path d="m4 10 5-5 3 2 6-5"/>',
 });
const ASHEN_V51_MOTIFS=Object.freeze({
 weapon_precise:'optic',weapon_brutal:'claw',weapon_destructive:'burst',weapon_lethal:'target',weapon_quick:'flame',weapon_stable:'crosswire',weapon_piercing:'drill',
 armor_reinforced:'irons',armor_plated:'armorplate',armor_agile:'gait',armor_flexible:'fabric',armor_light:'feather',armor_resistant:'helm',armor_tracker:'trail',armor_iron:'claw',armor_warden:'shield',armor_nomad:'gasmask',armor_discovery:'compass',
 accessory_technical:'radio',accessory_observant:'vision',accessory_persuasive:'handshake',accessory_reflexive:'burst',accessory_versatile:'hexarray',accessory_conquest:'star',
 weapon_hunter:'trail',weapon_sniper:'optic',weapon_berserker:'claw',weapon_executioner:'target',weapon_warrior:'helm',weapon_destroyer:'burst',weapon_piercer:'drill',weapon_duelist:'ring',
 armor_survivor:'med',armor_guard:'armorplate',armor_wanderer:'gasmask',armor_scout:'vision',armor_tough:'irons',armor_ironwill:'star',
 accessory_technician:'wrench',accessory_negotiator:'handshake',accessory_tracker:'trail',accessory_leader:'signal',accessory_explorer:'compass',accessory_survivor:'med'
});
// Build 281 V53: kolejne szesc emblematow z osobnymi obrazami w dwoch skalach.
// Build 281 V54: trzecia partia autorskich emblematow bez zmian w mechanice.
// Build 281 V55: czwarta seria emblematow ilustrowanych (6 kolejnych rodzin).
// Build 281 V56: szósta seria sześciu ilustrowanych emblematu modyfikatorów.
// Build 281 V57: kolejna grupa sześciu ilustrowanych modyfikatorów.
// Build 281 V58: wszystkie 42 podstawowe rodziny maja osobne ilustracje.
// V87: piec nowych rodzin szczescia otrzymuje ilustrowane emblematy.
const ASHEN_V87_ART=Object.freeze({
 armor_discovery:'armor_discovery',accessory_conquest:'accessory_conquest',
 weapon_seeker:'weapon_seeker',armor_gatherer:'armor_gatherer',accessory_lucky:'accessory_lucky'
});
const ASHEN_V58_ART=Object.freeze({
 weapon_destroyer:'weapon_destroyer',weapon_piercer:'weapon_piercer',weapon_warrior:'weapon_warrior',armor_tough:'armor_tough',armor_wanderer:'armor_wanderer',armor_ironwill:'armor_ironwill'
});
const ASHEN_V57_ART=Object.freeze({
 weapon_berserker:'weapon_berserker',weapon_hunter:'weapon_hunter',armor_survivor:'armor_survivor',armor_scout:'armor_scout',armor_guard:'armor_guard',accessory_survivor:'accessory_survivor'
});
const ASHEN_V56_ART=Object.freeze({
 weapon_executioner:'weapon_executioner',weapon_duelist:'weapon_duelist',armor_iron:'armor_iron',armor_nomad:'armor_nomad',accessory_tracker:'accessory_tracker',accessory_leader:'accessory_leader'
});
const ASHEN_V55_ART=Object.freeze({
 weapon_destructive:'weapon_destructive',weapon_quick:'weapon_quick',armor_reinforced:'armor_reinforced',armor_warden:'armor_warden',accessory_negotiator:'accessory_negotiator',accessory_explorer:'accessory_explorer'
});
const ASHEN_V54_ART=Object.freeze({
 weapon_lethal:'weapon_lethal',weapon_stable:'weapon_stable',armor_flexible:'armor_flexible',armor_tracker:'armor_tracker',accessory_persuasive:'accessory_persuasive',accessory_technician:'accessory_technician'
});
const ASHEN_V53_ART=Object.freeze({
 weapon_precise:'weapon_precise',weapon_piercing:'weapon_piercing',armor_agile:'armor_agile',armor_resistant:'armor_resistant',accessory_technical:'accessory_technical',accessory_reflexive:'accessory_reflexive'
});
// Build 281 V52: szesc autorskich emblematow 2D w dwoch skalach.
// Pozostale modyfikatory korzystaja z kompletnego katalogu znakow V51.
const ASHEN_V52_ART=Object.freeze({
 weapon_sniper:'weapon_sniper',weapon_brutal:'weapon_brutal',
 armor_plated:'armor_plated',armor_light:'armor_light',
 accessory_observant:'accessory_observant',accessory_versatile:'accessory_versatile'
});
function ashenV52Glyph(mod,kind,size='small'){
 const id=String(mod?.id||'');
 const file=ASHEN_V87_ART[id]||ASHEN_V58_ART[id]||ASHEN_V57_ART[id]||ASHEN_V56_ART[id]||ASHEN_V55_ART[id]||ASHEN_V54_ART[id]||ASHEN_V53_ART[id]||ASHEN_V52_ART[id];
 if(!file)return ashenV51Glyph(mod,kind);
 const folder=ASHEN_V87_ART[id]?'v87':ASHEN_V58_ART[id]?'v58':ASHEN_V57_ART[id]?'v57':ASHEN_V56_ART[id]?'v56':ASHEN_V55_ART[id]?'v55':ASHEN_V54_ART[id]?'v54':ASHEN_V53_ART[id]?'v53':'v52';
 const suffix=size==='large'?'large':'small';
 return `<img class="ashen-v52-icon-art" src="./assets/modifiers/${folder}/${file}-${suffix}.webp" alt="" decoding="async" loading="lazy">`;
}
function ashenV51Glyph(mod,kind){
 const id=String(mod?.id||'');
 const motif=ASHEN_V51_MOTIFS[id]||modifierMotif(mod,kind);
 const sign=ASHEN_V51_SIGNS[motif]||MOD_SYMBOLS[motif]||MOD_SYMBOLS.shield;
 // Wytrawiony znacznik w ramce rozroznia rowniez modyfikatory o podobnym przeznaczeniu.
 const unique=Array.from(id).reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
 const mark=unique%4;
 const corner=[
 '<path d="M2 8V2h6"/>','<path d="M16 2h6v6"/>',
 '<path d="M22 16v6h-6"/>','<path d="M8 22H2v-6"/>'
 ][mark];
 const small=unique%3+1;
 return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="translate(2 2) scale(.83)">${sign}</g><g stroke-width="1.1" opacity=".8">${corner}<path d="M${4+small*3} 23h3"/></g></svg>`;
}
function modifierMotif(mod,kind){
 const id=mod?.id||'',b=mod?.bonus||{};
 // Najpierw konkretny typ rezonansu, później ogólne właściwości.

 if(mod?.luck)return 'luck';
 if(id.includes('tracker')||b.per)return 'eye';
 if(b.end||mod?.armorPct)return 'ward';
 if(id.includes('path')||id.includes('explore'))return 'compass';
 if(mod?.accuracy)return 'focus';
 if(mod?.critPp)return 'spark';
 if(mod?.extraAttacks||b.dex)return 'speed';
 if(mod?.damagePct||b.str)return 'blade';
 if(b.int)return 'circuit';
 return kind==='prefix'?'shield':'spark';
}
function setTooltipHtml(rows){
 return '<span class="ashen-set-tooltip-hint">'+rows.map(({tone,lines})=>
  `<span class="ashen-259-tooltip-part ${tone}">`+lines.map(({text,gap})=>
   `<span class="gear213-row">${escape(text)}${gap?` · <b class="gear213-gap">${escape(gap)}</b>`:''}</span>`
  ).join('')+'</span>'
 ).join('')+'</span>';
}
function modifierGlyph(kind,d,mod=null,setHint='',inst=null){
 const cat=categoryOf(d||{});
 const title=(kind==='prefix'?'Prefiks':'Sufiks')+(mod?': '+mod.name:'');
 const bonus=mod?modifierText(mod,inst):'';
 const description=bonus||(mod?.setId?'Premia po skompletowaniu zestawu':'Modyfikator wyposażenia');
 const tip=title+' — '+description+(setHint?' | '+setHint.flatMap(row=>row.lines.map(line=>[line.text,line.gap].filter(Boolean).join(' · '))).join(' | '):'');
 return `<span class="ashen-mod-icon ${kind} ${cat}" tabindex="0" role="img" aria-label="${escape(tip)}">${ashenV52Glyph(mod,kind)}<span class="ashen-mod-tooltip"><span class="ashen-v51-tooltip-art ${(ASHEN_V58_ART[String(mod?.id||'')]||ASHEN_V57_ART[String(mod?.id||'')]||ASHEN_V56_ART[String(mod?.id||'')]||ASHEN_V55_ART[String(mod?.id||'')]||ASHEN_V54_ART[String(mod?.id||'')]||ASHEN_V53_ART[String(mod?.id||'')]||ASHEN_V52_ART[String(mod?.id||'')])?'ashen-v52-art-frame':''}">${ashenV52Glyph(mod,kind,'large')}</span><strong>${escape(title)}</strong><span>${escape(description)}</span>${setHint?setTooltipHtml(setHint):''}</span></span>`;
}
function itemAffixBadges(o,d,inst=null){
 if(!o?.prefixName&&!o?.suffixName)return '';
 return `<span class="ashen-mod-badges" aria-label="Modyfikatory przedmiotu">${o.prefixName?modifierGlyph('prefix',d,findModifier(prefixDefs,inst?.prefix),inst?equippedSetBonusHint(inst):'',inst):''}${o.suffixName?modifierGlyph('suffix',d,findModifier(suffixDefs,inst?.suffix),'',inst):''}</span>`;
}
// Sumaryczne parametry walki zapisywane przy ukończeniu wyprawy. Historyczne
// raporty pozbawione statystyk odczytujemy z ich tekstu, bez zgadywania krytyków wroga.
function damageReportStats(r){
 if(r?.damageSummary?.hero&&r?.damageSummary?.foe)return {...r.damageSummary,legacy:false};
 const summary={hero:{attempts:0,hits:0,misses:0,crits:0,damage:0,potential:0,best:0},foe:{attempts:0,hits:0,misses:0,crits:0,damage:0,potential:0,best:0},rounds:0,legacy:true};
 for(const line of r?.lines||[]){
  const round=String(line).match(/^Runda (\d+):/);if(round)summary.rounds=Math.max(summary.rounds,Number(round[1]));
  const outgoing=String(line).match(/Zadajesz (\d+) obrażeń/);
  const incoming=String(line).match(/Otrzymujesz (\d+) obrażeń/);
  const who=outgoing?'hero':incoming?'foe':null;
  if(who){const entry=summary[who],value=Number((outgoing||incoming)[1]);entry.attempts++;entry.hits++;entry.damage+=value;entry.best=Math.max(entry.best,value);if(who==='hero'&&line.includes('(KRYTYCZNE)'))entry.crits++;}
  else if(String(line).includes('Chybiasz')){summary.hero.attempts++;summary.hero.misses++;}
  else if(String(line).includes('Przeciwnik chybia')){summary.foe.attempts++;summary.foe.misses++;}
 }
 return summary;
}
function damageReportPanel(r,arenaView=false){
 const x=damageReportStats(r),h=x.hero,f=x.foe;
 const percentage=entry=>entry.attempts?`${Math.round(entry.hits/entry.attempts*100)}%`:'—';
 const row=(title,hero,foe)=>`<tr><th scope="row">${title}</th><td>${hero}</td><td>${foe}</td></tr>`;
 return `<div class="ashen-damage-summary" aria-label="Podsumowanie obrażeń w walce"><div class="ashen-damage-header"><strong>⚔ PODSUMOWANIE WALKI</strong><span>${x.rounds} ${x.rounds===1?'runda':arenaView&&x.rounds>=2&&x.rounds<=4?'rundy':'rund'}</span></div><div class="ashen-damage-table-wrap"><table class="ashen-damage-table"><thead><tr><th>Parametr</th><th>Postać</th><th>Przeciwnik</th></tr></thead><tbody>${row('Zadane obrażenia',h.damage,f.damage)}${row('Najmocniejsze trafienie',h.best,f.best)}${row(arenaView?'Trafienia / wykonane ataki':'Trafienia / próby',`${h.hits} / ${h.attempts}`,`${f.hits} / ${f.attempts}`)}${row('Skuteczność',percentage(h),percentage(f))}${row('Trafienia krytyczne',h.crits,x.legacy?'—':f.crits)}</tbody></table></div><div class="ashen-damage-total"><span>Bilans obrażeń</span><strong class="${h.damage>=f.damage?'good':'bad'}">${h.damage-f.damage>=0?'+':''}${h.damage-f.damage}</strong></div>${x.legacy?'<p class="small muted">Raport ze starszej wersji: wartości odtworzone z przebiegu walki. Niektóre dane mogły nie być zapisywane.</p>':''}</div>`;
}
// ASHEN 0.5.3 — porównanie PRZED założeniem, zawsze na tym samym kalkulatorze postaci.
// Nie zapisujemy tymczasowego wyposażenia: po wyliczeniu przywracamy oryginalną referencję.
let itemCompareSlot=null;
function itemEquipSlots(inst){
 const d=def(inst);if(!d||d.slot==='material'||d.artifact)return [];
 if(d.slot==='hand1')return ['right','left'];
 if(d.slot==='hand2')return ['right'];
 if(d.slot==='extra')return ['extra','extra2','extra3'];
 return [d.slot];
}
function itemEquipDefaultSlot(inst){
 const slots=itemEquipSlots(inst);if(!slots.length)return null;
 if(def(inst)?.slot==='extra')return slots.find(slot=>!state.equip[slot])||slots[0];
 return slots[0];
}
// Ten sam układ slotów obsługuje podgląd i rzeczywiste zakładanie.
// Etap 39 — oddzielny zestaw PvE. Bez ingerencji w wyposażenie publikowane w PvP.
function itemEquipAfter(inst,slot){
 if(armoryPending42(inst))return null;
 const d=def(inst);if(!d||!itemEquipSlots(inst).includes(slot))return null;
 const equip={...state.equip};
 for(const key of Object.keys(equip))if(equip[key]===inst.uid)equip[key]=null;
 if(d.slot==='hand2'){equip.right=inst.uid;equip.left=null;}
 else if(d.slot==='hand1'){
  if(equip.right&&def(instance(equip.right))?.slot==='hand2')equip.right=null;
  equip[slot]=inst.uid;
 }else equip[slot]=inst.uid;
 return equip;
}
function itemCompareSnapshot(equip,options={}){
 const original=state.equip;
 try{
  state.equip=equip;
  const combat=pveCombatSummary(options),{attributes,defense}=combat;
  const sets=setEngineEffects(),luck=luckBreakdown().total;
  return {attributes,defense,combat,sets,luck,...(options.expedition52?{expedition:commandExpeditionMetrics52()}: {})};
 }finally{state.equip=original;}
}
function itemCompareNum(value){return Number.isInteger(value)?String(value):Number(value).toLocaleString('pl-PL',{maximumFractionDigits:1});}
function comparisonChange(diff,unit){
 const value=unit==='×'?diff.toFixed(2).replace('.',','):itemCompareNum(diff);
 return (diff>0?'+':'')+value+(unit==='%'?' p.p.':'');
}
function itemCompareDelta(before,after,unit){
 const diff=Number((after-before).toFixed(2));
 const mode=diff>0?'gain':diff<0?'loss':'same';
 return `<strong class="ashen-compare-${mode}">${comparisonChange(diff,unit)}</strong>`;
}
// ASHEN 0.5.4 — premia zestawu i rezonansu jest opisana osobno od sumy statystyk.
// W podsumowaniu nie dodajemy jej ponownie: tabela bazuje już na pełnym kalkulatorze postaci.
function itemCompareEffectLines(effects,kind){
 const entries=Object.entries(effects||{}).filter(([,value])=>Math.abs(Number(value)||0)>0.00001);
 return entries.map(([key,value])=>{
  const names={str:'Siła',dex:'Zręczność',end:'Wytrzymałość',per:'Percepcja',int:'Inteligencja',cha:'Charyzma'};
  const label=kind==='resonance'?(names[key]||SET_V05_LABELS[key]||key):(SET_V05_LABELS[key]||key);
  return `${escape(label)} ${Number(value)>0?'+':''}${itemCompareNum(Number(value))}`;
 });
}
function itemCompareSets(a,b){
 const map=rows=>new Map(rows.map(x=>[x.category+':'+x.id,x]));
 const first=map(a.sets.active),last=map(b.sets.active);
 const labels=[];
 for(const key of new Set([...first.keys(),...last.keys()])){
  const was=first.get(key),now=last.get(key),v=now||was;
  const label=escape(v.name),levels=r=>`Synergia${r.level>=2?' + Wzmocnienie':''}${r.level>=3?' + Mistrzostwo':''}`;
  if(!was&&now)labels.push(`<div class="ashen-compare-synergy ashen-compare-gain"><strong>✓ ${label}: aktywacja ${levels(now)}</strong><span>${now.count} części · Premie: ${itemCompareEffectLines(now.effects).join(' · ')||'premia reaktywna Z'}</span></div>`);
  else if(was&&!now)labels.push(`<div class="ashen-compare-synergy ashen-compare-loss"><strong>✕ ${label}: utrata ${levels(was)}</strong><span>Przed zmianą: ${was.count} części · Utracone premie: ${itemCompareEffectLines(was.effects).join(' · ')||'premia reaktywna Z'}</span></div>`);
  else if(was&&now&&(was.level!==now.level||was.x!==now.x||was.count!==now.count||was.qualityPoints!==now.qualityPoints)){
   const effects=[];
   for(const effect of new Set([...Object.keys(was.effects||{}),...Object.keys(now.effects||{})])){
    const old=Number(was.effects?.[effect]||0),next=Number(now.effects?.[effect]||0);
    if(Math.abs(next-old)>0.00001)effects.push(`${escape(SET_V05_LABELS[effect]||effect)} ${itemCompareNum(old)} → ${itemCompareNum(next)}`);
   }
   labels.push(`<div class="ashen-compare-synergy"><strong>${label}: ${levels(was)} → ${levels(now)}</strong><span>${was.count} → ${now.count} części · ${effects.join(' · ')||'Bez zmiany premii liczbowych'}</span></div>`);
  }
 }
 const firstTiers=a.combat.stats.tiers,lastTiers=b.combat.stats.tiers;
 for(const family of new Set([...Object.keys(firstTiers),...Object.keys(lastTiers)])){
  const prev=firstTiers[family]||0,next=lastTiers[family]||0;
  if(prev===next)continue;
  const tier=n=>n?n+'/6':'nieaktywny';
  labels.push(`<div class="ashen-compare-synergy ${next>prev?'ashen-compare-gain':'ashen-compare-loss'}"><strong>Rezonans · ${escape(family)}</strong><span>${tier(prev)} → ${tier(next)}</span></div>`);
 }
 const effects1=a.sets.effects,effects2=b.sets.effects;
 const effects=[];
 for(const key of new Set([...Object.keys(effects1),...Object.keys(effects2)])){
  if(key.startsWith('master_'))continue;
  const before=Number(effects1[key]||0),after=Number(effects2[key]||0);
  if(Math.abs(after-before)<0.00001)continue;
  effects.push(`<div>${escape(SET_V05_LABELS[key]||key)}: ${itemCompareNum(before)} → ${itemCompareNum(after)} (${itemCompareDelta(before,after)})</div>`);
 }
 return `<div class="ashen-compare-set-changes"><h4>Wpływ na Synergię, Wzmocnienie, Mistrzostwo i rezonans</h4>${labels.join('')||'<p class="small muted">Bez zmian aktywacji zestawów i rezonansu.</p>'}${effects.length?`<details><summary>Łączne zmiany premii zestawów (${effects.length})</summary>${effects.join('')}</details>`:''}<p class="small muted">Premie zestawów i rezonansu są już zawarte w statystykach „Po zmianie” powyżej. Nie należy dodawać ich ponownie.</p></div>`;
}
function itemCompareVerdict(deltas){
 const gains=deltas.filter(x=>x[2]>x[1]+0.00001),losses=deltas.filter(x=>x[2]<x[1]-0.00001);
 const chips=(entries,positive)=>entries.map(([name,a,b,unit])=>`<span class="ashen-v47-delta-chip ${positive?'is-gain':'is-loss'}">${escape(name)} <b>${comparisonChange(Number((b-a).toFixed(2)),unit)}</b></span>`).join('');
 const heading=gains.length&&losses.length?'Zyski i straty':gains.length?'Zyskujesz':losses.length?'Tracisz':'Bez zmian statystyk';
 return `<div class="ashen-compare-verdict ashen-v47-verdict"><strong>${heading}</strong>${gains.length?`<div class="ashen-v47-delta-group"><small>▲ Zyski</small><div class="ashen-v47-delta-row">${chips(gains,true)}</div></div>`:''}${losses.length?`<div class="ashen-v47-delta-group"><small>▼ Straty</small><div class="ashen-v47-delta-row">${chips(losses,false)}</div></div>`:''}${!gains.length&&!losses.length?'<p class="small muted">Brak zmian podstawowych parametrów.</p>':''}</div>`;
}

function itemComparePanel(inst){
 const slots=itemEquipSlots(inst);if(!slots.length)return '';
 const target=slots.includes(itemCompareSlot)?itemCompareSlot:itemEquipDefaultSlot(inst);
 const afterEquip=itemEquipAfter(inst,target);if(!afterEquip)return '';
 const before=itemCompareSnapshot(state.equip),after=itemCompareSnapshot(afterEquip);
 const removed=Object.entries(state.equip)
  .filter(([slot,uid])=>uid&&uid!==afterEquip[slot]&&instance(uid))
  .map(([slot,uid])=>{
   const old=instance(uid);
   return `<div><small>${escape(def(old)?.slot==='hand2'?'Obie ręce':slotLabels[slot])}</small><strong>${ashenV74RichItemName(old)}</strong></div>`;
  });
 const swap=`<div class="ashen-v47-swap"><div><small>Miejsce</small><strong>${escape(def(inst).slot==='hand2'?'Obie ręce':slotLabels[target])}</strong></div>
  <div><small>${removed.length?'Zdejmiesz':'Wolne miejsce'}</small>${removed.join('')||'<strong>Nic nie zdejmiesz</strong>'}</div></div>`;
 const series=c=>`${c.range.low}–${c.range.high} · ${attackCountText(c.attacks)}`;
 const overview=`<div class="overview215"><div>Teraz<strong>${series(before.combat)}</strong></div><div>Po zmianie<strong>${series(after.combat)}</strong></div></div>`;
 const stats=[
  ['✧ Szczęście',before.luck,after.luck],
  ['PŻ',before.defense.hp,after.defense.hp],
  ['Pancerz',before.defense.armor,after.defense.armor],
  ['Uniki',before.defense.dodge,after.defense.dodge,' pkt'],
  ['Inicjatywa',before.combat.stats.initiative,after.combat.stats.initiative,'range'],
  ['Celność broni głównej',before.combat.accuracy,after.combat.accuracy,' pkt'],
  ['Szansa na krytyk',before.combat.crit,after.combat.crit,'%'],
  ['Obrażenia krytyczne',before.combat.critMultiplier,after.combat.critMultiplier,'×'],
  ['Ataki na rundę',before.combat.attacks,after.combat.attacks],
  ['Obrażenia / runda min.',before.combat.range.low,after.combat.range.low],
  ['Obrażenia / runda maks.',before.combat.range.high,after.combat.range.high],
 ];
 const attrNames={str:'Siła',dex:'Zręczność',end:'Wytrzymałość',per:'Percepcja',int:'Inteligencja',cha:'Charyzma'};
 for(const [key,label] of Object.entries(attrNames))stats.push([label,Number(before.attributes[key]||0),Number(after.attributes[key]||0)]);
  // Różnice odpowiadają dokładnie wartościom pokazanym graczowi.
 for(const row of stats)if(row[3]&&row[3]!=='range'){
  const precision=row[3]==='×'?2:1;
  row[1]=Number(row[1].toFixed(precision));row[2]=Number(row[2].toFixed(precision));
 }
 const rows=stats.map(([label,a,b,unit])=>{
  const format=n=>unit==='range'?`${n+1}–${n+20}`:unit==='×'?multiplierText(n):unit?n.toFixed(1).replace('.',',')+unit:itemCompareNum(n);
  return `<tr><th scope="row">${label}</th><td>${format(a)}</td><td>${format(b)}</td><td>${itemCompareDelta(a,b,unit)}</td></tr>`;
 }).join('');
 return `<section class="ashen-item-compare ashen-v47-compare" tabindex="-1" aria-label="Porównanie wyposażenia przed założeniem"><h3>⚖ Porównanie przed założeniem</h3>${slots.length>1?`<div class="ashen-compare-targets" role="group" aria-label="Wybierz slot do porównania">${slots.map(slot=>`<button type="button" data-item-compare-slot="${slot}" aria-pressed="${slot===target}" class="${slot===target?'primary':''}">${escape(slotLabels[slot])}</button>`).join('')}</div>`:''}${swap}<h4 class="round215">Obrażenia na rundę · PvE</h4>${overview}${itemCompareVerdict(stats)}<details class="ashen-v46-compare-details"><summary>Pełna tabela statystyk (${stats.length})</summary><div class="ashen-compare-table-wrap"><table class="ashen-compare-table"><thead><tr><th>Parametr</th><th>Teraz</th><th>Po zmianie</th><th>Różnica</th></tr></thead><tbody>${rows}</tbody></table></div></details><details class="ashen-v46-compare-details ashen-v47-set-details"><summary>Wpływ na zestawy i rezonanse</summary>${itemCompareSets(before,after)}</details><details class="ashen-v46-compare-details"><summary>Jak liczone są wartości?</summary><p class="small muted ashen-v47-method">Podgląd nie zmienia wyposażenia. Bilans uwzględnia statystyki postaci, zestawy i rezonanse. Zakres obrażeń zakłada wszystkie trafienia bez krytyków i redukcji pancerza. Efekty warunkowe mogą zależeć od przebiegu walki.</p></details></section>`;
}
// Podgląd wdrażanego systemu 0.6 bez przyznawania starym przedmiotom gniazd.

// Testowane lokalnie i zapisywane z przedmiotem, bez kosztów materiałowych.
function changeSocketArtifact(uid,value,mode){
 zone254RequireUnlocked();
 if(state.mission)throw Error('Podczas wyprawy nie można zmieniać artefaktów.');
 const inst=instance(uid),d=def(inst);
 if(!inst||!d||d.artifact||d.slot==='material')throw Error('Nie znaleziono przedmiotu do osadzenia artefaktu.');
 const stock=state.artifactStock||[];
 const slot=Object.keys(state.equip).find(k=>state.equip[k]===uid)||itemEquipDefaultSlot(inst);
 const previousSockets=[...(inst.socketedArtifacts||[])],previousUids=[...(inst.socketArtifactUids||[])];
 let token=null,prevOwner=null,updated;
 if(mode==='install'){
  token=stock.find(x=>x.uid===value);
  if(!token||token.socketItemUid)throw Error('Ten egzemplarz artefaktu nie jest dostępny w magazynie.');
  const canonical=artifactCatalogName(token.name);
  if(!canonical)throw Error('Archiwalny artefakt nie ma jeszcze odpowiednika w katalogu gniazd. Zachowano go w magazynie.');
  updated=window.Ashen236SocketLab.modify(inst,canonical,'install',slot,window.Ashen060Catalog,window.Ashen060Bonuses,window.Ashen060EquipmentPreview);
  prevOwner=token.socketItemUid;
  inst.socketedArtifacts=updated.socketedArtifacts;
  inst.socketArtifactUids=[...previousUids,token.uid];
  token.socketItemUid=uid;
 }else if(mode==='remove'){
  const idx=Number(value);
  if(!Number.isInteger(idx)||idx<0||idx>=previousSockets.length)throw Error('Nie znaleziono artefaktu.');
  token=stock.find(x=>x.uid===previousUids[idx]);
  if(!token||token.socketItemUid!==uid)throw Error('Brak zgodnego egzemplarza w magazynie — przerwano bez zmiany.');
  updated=window.Ashen236SocketLab.modify(inst,idx,'remove',slot,window.Ashen060Catalog,window.Ashen060Bonuses,window.Ashen060EquipmentPreview);
  prevOwner=token.socketItemUid;
  inst.socketedArtifacts=updated.socketedArtifacts;
  inst.socketArtifactUids=previousUids.filter((_,i)=>i!==idx);
  token.socketItemUid=null;
 }else throw Error('Nieznana operacja.');
 try{
  attrs();heroDefense();save();
  message=mode==='install'?'Osadzono posiadany artefakt.':'Wyjęty artefakt wrócił do magazynu.';
 }catch(err){inst.socketedArtifacts=previousSockets;inst.socketArtifactUids=previousUids;if(token)token.socketItemUid=prevOwner;throw err;}
}
function artifactFamilyProgressPanel(expanded=false,modal=false){
 const catalog=window.Ashen060Catalog?.artifact_effects||[];
 const families=[...new Set(catalog.map(x=>x.family))];
 const stock=state.artifactStock||[];
 const present=new Set(stock.filter(x=>x&&x.name).map(x=>artifactCatalogName(x.name)||x.name));
 const wornItemIds=new Set(Object.values(state.equip||{}).filter(Boolean));
 const wornNames=new Map();
 const inventoryByUid=new Map((state.inventory||[]).filter(x=>x&&x.uid).map(x=>[x.uid,x]));
 for(const a of stock){
  if(!a?.socketItemUid||!wornItemIds.has(a.socketItemUid))continue;
  const item=inventoryByUid.get(a.socketItemUid);
  const socketIndex=item?.socketArtifactUids?.indexOf(a.uid)??-1;
  if(socketIndex<0||item.socketedArtifacts?.[socketIndex]!==a.name)continue;
  const name=artifactCatalogName(a.name);if(!name)continue;
  const family=catalog.find(e=>e.artifact===name)?.family;if(!family)continue;
  if(!wornNames.has(family))wornNames.set(family,[]);
  wornNames.get(family).push({name,uid:a.uid,powerTier:a.powerTier});
 }
 if(modal){
  const rows=families.map(family=>{
   const names=[...new Set(catalog.filter(x=>x.family===family).map(x=>x.artifact))];
   const owned=names.filter(name=>present.has(name)).length;
   const equipped=wornNames.get(family)||[];
   const count=Math.min(6,equipped.length);
   const tier=count>=6?6:count>=3?3:0;
   const plan=window.Ashen248FamilyDesign?.[family];
   const numeric=window.Ashen249Resonance?.catalog?.[family];
   const bonusText=arr=>Array.isArray(arr)?arr.map(v=>`${escape(v.stat)} +${v.value}${escape(v.unit)}`).join(' · '):'Brak danych o premii';
   const milestones=[3,6].map(n=>{
    const reached=count>=n;
    const active=(n===tier);
    const values=n===3?numeric?.at3:numeric?.at6;
    return `<div class="ashen-281-v19-tier ${reached?'is-reached':'is-locked'} ${active?'is-current':''}"><span class="ashen-281-v19-tier-label">${reached?'✓':'◇'} Rezonans ${n}/6 ${active?'· aktywny':reached?'· osiągnięty':'· nieaktywny'}</span><span class="ashen-281-v19-tier-effect">${bonusText(values)}</span></div>`;
   }).join('');
   const entries=names.map(name=>{
    const mounted=equipped.some(x=>x.name===name),has=present.has(name);
    return `<li class="${mounted?'is-socketed':has?'is-owned':'is-missing'}"><span aria-hidden="true">${has?artifactArtMarkup(name,'family'):mounted?'◆':'○'}</span><span>${escape(name)}</span><small>${mounted?'Osadzony':has?'W magazynie':'Nieodkryty'}</small></li>`;
   }).join('');
   const ratio=Math.min(100,count/6*100);
   return `<article class="ashen-281-v20-family-card ${tier?'is-resonating':''}"><div class="ashen-281-v20-family-summary"><span class="ashen-281-v19-family-title"><strong>${escape(family)}</strong><small>${count>=6?'Pełny rezonans':count>=3?`Aktywny · do pełnego brakuje ${6-count}`:`Do aktywacji brakuje ${3-count}`}</small></span><span class="ashen-281-v19-family-quantity">${count}/6 <span>osadzonych</span></span><span class="ashen-281-v19-progress" role="meter" aria-label="Osadzone artefakty: ${count} z 6" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${count}"><span style="width:${ratio}%"></span><i class="threshold-3"></i></span><button type="button" class="ashen-281-v20-family-button ashen-graphic-inventory-button" data-artifact-family-trigger="${escape(family)}" data-artifact-family-title="${escape(family)}" aria-label="Szczegóły rodziny ${escape(family)}" aria-expanded="false">Szczegóły <span aria-hidden="true">›</span></button></div><template class="ashen-281-v20-family-template"><div class="ashen-281-v20-family-details"><div class="ashen-281-v20-family-meta"><div><strong>Osadzone w ekwipunku:</strong> ${count}/6</div><div><strong>W kolekcji:</strong> ${owned}/6</div><div><strong>Status:</strong> ${count>=6?'Rezonans 6/6 aktywny':count>=3?'Rezonans 3/6 aktywny':'Brak aktywnego rezonansu'}</div></div>${plan?`<p class="ashen-281-v20-family-copy"><b>Specjalizacja:</b> ${escape(plan.specialization)} — ${escape(plan.description)}</p>`:''}<div class="ashen-281-v19-tiers">${milestones}</div><section class="ashen-281-v20-family-catalog"><h3>Katalog rodziny · ${owned}/6 w kolekcji</h3><ul>${entries}</ul></section><p class="ashen-281-v20-family-note">Progi 3/6 i 6/6 nie sumują się. Rezonans liczy wszystkie egzemplarze tej samej rodziny w założonym wyposażeniu, także identyczne. Maksymalnie sześć najmocniejszych.</p></div></template></article>`;
  }).join('');
  return `<section class="ashen-281-v19-resonance ashen-v94-equip-frame"><div class="ashen-281-v19-legend"><h3>Rezonans artefaktów</h3><span>Progi 3/6 i 6/6 · Premie bojowe w lokalnym PvE</span><details><summary>Zasady rezonansu</summary><p>Postęp liczy wszystkie osadzone egzemplarze w założonych przedmiotach, także identyczne; uwzględnia maksymalnie sześć najmocniejszych. Egzemplarze przechowywane tylko w magazynie nie zwiększają rezonansu.</p><p><b>Progi 3/6 i 6/6 nie sumują się.</b> Kliknij „Szczegóły”, aby otworzyć osobne okno danej rodziny.</p></details></div><div class="ashen-281-v19-family-list">${rows}</div></section>`;
 }
 const html=families.map(family=>{
  const names=[...new Set(catalog.filter(x=>x.family===family).map(x=>x.artifact))];
  const owned=names.filter(name=>present.has(name)).length,active=Math.min(6,wornNames.get(family)?.length||0);
  const tier=active>=6?'6/6':active>=3?'3/6':'brak';
  const labels=names.map(name=>`<span class="${present.has(name)?'good':'muted'}">${present.has(name)?'◆':'◇'} ${escape(name)}</span>`).join(' · ');
  const plan=window.Ashen248FamilyDesign?.[family];
  const simulator=window.Ashen249Resonance;
  const numeric=simulator?.catalog?.[family];
  const proposal=numeric?`<p class="small muted"><strong>Proponowane wartości (testowo aktywne tylko w PvE 0.6):</strong> 3/6 — ${numeric.at3.map(v=>`${escape(v.stat)} +${v.value}${escape(v.unit)}`).join(' · ')}; 6/6 — ${numeric.at6.map(v=>`${escape(v.stat)} +${v.value}${escape(v.unit)}`).join(' · ')}. Progi są łączne, NIE sumują się.</p>`:'';
  const calculated=simulator?simulator.evaluate(family,(wornNames.get(family)||[]).map(x=>x.name)) : null;
  const current=calculated?.tier?`<p class="small"><strong>Symulacja aktualnego wyposażenia:</strong> próg ${calculated.tier}/6 → ${calculated.bonuses.map(v=>`${escape(v.stat)} +${v.value}${escape(v.unit)}`).join(' · ')}. W PvE 0.6 premie bojowe zależą od typu broni, w innych trybach to podgląd.</p>`:'';
  const overview=plan?`<p class="small"><strong>Specjalizacja: ${escape(plan.specialization)}</strong> — ${escape(plan.description)}</p>${proposal}${current}`:'';
  return `<div class="ashen-socket-lab-row" style="display:block"><strong>${escape(family)}</strong> · kolekcja ${owned}/6 · osadzone w założonym ekwipunku: ${active}/6 · rezonans: ${tier}${overview}<p class="small muted">${labels}</p></div>`;
 }).join('');
 return `<details class="ashen-060-in-item" ${expanded?'open':''} style="margin:12px 0"><summary><strong>◈ Kolekcja artefaktów — 8 rodzin / 48 artefaktów</strong></summary><p class="small muted">Każdy z 48 artefaktów ma unikatową nazwę i rodzinę. Progi rezonansu: 3 i 6 egzemplarzy tej samej rodziny (także identycznych) osadzonych w aktualnie założonym wyposażeniu. Premie rezonansu są testowo aktywne tylko w lokalnych walkach PvE 0.6. PvP i łupy pozostają bez zmian, Nomadyczny nadal tylko w podglądzie.</p>${html}</details>`;
}
function grantArtifactTestPack(){
 if(state.artifactTestPack237)throw Error('Próbny przydział został już wykorzystany.');
 if(state.mission)throw Error('Nie można odbierać artefaktów podczas wyprawy.');
 const names=['Płytka Bastionu','Oko Martwej Strefy','Żar Bez Płomienia'];
 const stock=state.artifactStock||(state.artifactStock=[]);
 names.forEach((name,i)=>stock.push({uid:`artifact237:${Date.now()}:${i}`,name,socketItemUid:null,test:true}));
 state.artifactTestPack237=true;save();message='Dodano trzy artefakty testowe do magazynu.';
}

// Production socket selection: only owned, compatible specimens and actual free sockets.
function socketFreeCount(inst){
 const d=inst&&def(inst);
 return d&&!d.artifact&&d.slot!=='material'&&Number.isInteger(inst.socketCapacity)?Math.max(0,inst.socketCapacity-(inst.socketedArtifacts||[]).length):0;
}
function socketTargetSlot(inst){return Object.keys(state.equip||{}).find(k=>state.equip[k]===inst.uid)||itemEquipDefaultSlot(inst);}
function socketChoice(inst,a){
 if(!inst||!a)return null;
 const name=artifactCatalogName(a.name),slot=socketTargetSlot(inst);
 const adapter=window.Ashen060EquipmentPreview,catalog=window.Ashen060Catalog,engine=window.Ashen060Bonuses;
 const category=engine?.SLOT_CATEGORY?.[adapter?.categoryOfGameSlot(slot)];
 const row=name&&category?catalog?.artifact_effects?.find(e=>e.artifact===name&&e.slot_category===category):null;
 const stat=row&&engine?.STAT_KEYS?.[row.key];
 return stat?{name,family:row.family,stat_key:stat[0],operation:stat[1],value:Number(row.value),condition:artifactCondition218(row)}:null;
}
function artifactCondition218(effect){
 if(effect.artifact==='Iskra Tempa'&&effect.slot_category==='broń')return 'Min. 2 ataki bazowe · nieaktywne w lokalnym PvE';
 return effect.condition||'';
}
function socketChoiceEffect(inst,a){
 const x=socketChoice(inst,a);if(!x)return 'Brak zgodnego efektu';
 const labels={armor:'Pancerz',hp:'PŻ',penetration:'Przebicie pancerza',accuracy:'Celność',critChance:'Szansa krytyka',dodge:'Unik',damage:'Obrażenia',extraAttacks:'Dodatkowe ataki',endurance:'Wytrzymałość',strength:'Siła',agility:'Zręczność',perception:'Percepcja',intelligence:'Inteligencja',charisma:'Charyzma',initiative:'Inicjatywa',damageReduction:'Redukcja obrażeń',shieldCapacity:'Osłona',expeditionResources:'Surowce',expeditionXp:'PD z wypraw',criticalBonusReduction:'Odporność na krytyki',hitAfterDodgeDamage:'Kontratak'};
 const passives=window.Ashen235ArtifactPassives;
 const power=window.AshenZone106Power?.tier(a.powerTier)||1;
 const passive=!!passives?.PASSIVE?.[x.stat_key+'|'+x.operation]&&!x.condition;
 const value=passive?passives.scaled(x.value,power):Number(x.value);
 if(passive&&x.stat_key==='accuracy')return 'Celność postaci +'+itemCompareNum(value)+' pkt';
 const unit=x.operation==='percent'||x.operation==='conditional'?'%':x.operation==='percentage_points'?' p.p.':'';
 return (labels[x.stat_key]||x.stat_key)+' '+(value>0?'+':'')+itemCompareNum(value)+unit+(x.condition?' · '+x.condition:passive?'':' · efekt katalogowy');
}
function itemSocketPanel(inst){
 const d=def(inst),capacity=inst.socketCapacity;
 if(!d||d.slot==='material'||d.artifact||!Number.isInteger(capacity)||capacity<=0)return '';
 const names=inst.socketedArtifacts||[],locked=zone255EquipmentLocked();
 const rows=names.map((name,i)=>{
  const token=(state.artifactStock||[]).find(x=>x.uid===inst.socketArtifactUids?.[i]&&x.socketItemUid===inst.uid);
  const effect=token?socketChoiceEffect(inst,token):'Brak powiązanego artefaktu';
  return `<div class="gem218">${artifactArtMarkup(name,'small')}<strong>${escape(name)}</strong><small>${escape(effect)}</small><button type="button" data-socket-remove="${escape(inst.uid)}" data-socket-index="${i}" aria-label="Wyjmij · ${escape(name)}" ${locked||!token?'disabled':''}>Wyjmij</button></div>`;
 }).join('');
 const empty=Array.from({length:socketFreeCount(inst)},(_,i)=>`<button type="button" data-artifact-picker-item="${escape(inst.uid)}" aria-label="Osadź artefakt · gniazdo ${names.length+i+1}" title="Osadź artefakt" ${locked?'disabled':''}>+</button>`).join('');
 return `<section class="sockets218"><h3>Artefakty</h3>${rows}${empty?`<div class="empty218">${empty}</div>`:''}${locked?'<small>Wyposażenie zablokowane</small>':''}</section>`;
}
let socketPickerError='',socketPickerResetScroll=false;
function socketPickerModal(detail){
 const byItem=detail.kind==='socket-picker-item', stock=state.artifactStock||[], locked=zone255EquipmentLocked();
 const inst=byItem?instance(detail.id):null,a=byItem?null:stock.find(x=>x.uid===detail.id);
 const title=byItem?'Wybierz artefakt':'Wybierz przedmiot';
 const subject=byItem?(inst?statsOf(inst)?.name:''):(a?.name||'');
 const equipped=new Set(Object.values(state.equip||{}));
 const entries=byItem?(inst&&socketFreeCount(inst)>0?stock.filter(x=>!x.socketItemUid&&socketChoice(inst,x)).map(x=>[inst,x]):[]):(a&&!a.socketItemUid?(state.inventory||[]).filter(x=>socketFreeCount(x)>0&&socketChoice(x,a)).sort((x,y)=>Number(equipped.has(y.uid))-Number(equipped.has(x.uid))).map(x=>[x,a]):[]);
 const rows=entries.map(([i,t])=>{
  const name=byItem?t.name:statsOf(i)?.name||def(i).name;
  const power=window.AshenZone106Power?.tier(t.powerTier)||1;
  const art=byItem?artifactArtMarkup(t.name,'small'):(itemArtUrl(def(i))?'<img class="ashen-artifact-img-small" src="'+escape(itemArtUrl(def(i)))+'" alt="">':'<span class="ashen-socket-symbol" aria-hidden="true">◇</span>');
  const info=byItem?'Moc '+power+'/6':(equipped.has(i.uid)?'Założony · ':'Magazyn · ')+(slotLabels[socketTargetSlot(i)]||'Wyposażenie');
  return `<div class="ashen-socket-picker-row">${art}<div><strong>${escape(name)}</strong><small>${escape(info)}</small><small>${escape(socketChoiceEffect(i,t))}</small></div><button type="button" class="primary" data-socket-install="${escape(i.uid)}" data-socket-name="${escape(t.uid)}" ${locked?'disabled':''}>Osadź</button></div>`;
 }).join('');
 return `<div class="ashen-item-overlay" role="presentation"><div class="ashen-item-modal" role="dialog" aria-modal="true" aria-labelledby="ashen-item-title"><button class="ashen-item-close" data-item-close aria-label="Zamknij szczegóły">✕</button><h2 id="ashen-item-title">${title}</h2><p>${escape(subject||'Nie znaleziono przedmiotu lub artefaktu')}</p>${locked?'<p class="small muted">Wyposażenie jest obecnie zablokowane.</p>':''}${socketPickerError?'<p class="small" role="alert">'+escape(socketPickerError)+'</p>':''}<section class="ashen-item-compare ashen-socket-picker-panel">${rows||'<p class="small muted">'+(byItem?'Nie masz wolnych, zgodnych artefaktów w magazynie lub przedmiot nie ma wolnego gniazda.':'Nie masz zgodnych przedmiotów z wolnym gniazdem lub artefakt nie jest wolny.')+'</p>'}</section><div class="actions ashen-modal-equip-actions"><button type="button" data-artifact-picker-back>Wróć</button></div></div></div>`;
}
function artifactStockSocketActions(a,mounted){
 const locked=zone255EquipmentLocked();
 if(a.socketItemUid){
  const idx=mounted?.socketArtifactUids?.indexOf(a.uid)??-1;
  return '<p>Osadzony w: '+escape(mounted?statsOf(mounted)?.name||'przedmiot':'niedostępny przedmiot')+'</p>'+(idx>=0?'<button type="button" data-socket-remove="'+escape(mounted.uid)+'" data-socket-index="'+idx+'" '+(locked?'disabled':'')+'>Wyjmij artefakt</button>':'');
 }
 return '<div class="actions"><button type="button" class="primary" data-artifact-picker-artifact="'+escape(a.uid)+'" '+(locked?'disabled':'')+'>Osadź artefakt</button></div>'+(locked?'<p class="small muted">Wyposażenie jest obecnie zablokowane.</p>':'');
}
// Build 258: podpowiedzi osadzonych artefaktów na podstawie właściwego slotu.
function artifactSocketEffectText(name,inst){
 const catalog=window.Ashen060Catalog,engine=window.Ashen060Bonuses,adapter=window.Ashen060EquipmentPreview;
 const equippedSlot=Object.keys(state.equip||{}).find(slot=>state.equip[slot]===inst?.uid);
 const slot=equippedSlot||itemEquipDefaultSlot(inst);
 const category=engine?.SLOT_CATEGORY?.[adapter?.categoryOfGameSlot(slot)];
 const row=catalog?.artifact_effects?.find(x=>x.artifact===name&&x.slot_category===category);
 if(!row)return 'Efekt zależy od kategorii wyposażenia; otwórz szczegóły przedmiotu.';
 const readable={armor:'Pancerz',hp:'PŻ',accuracy:'Celność',dodge:'Unik',endurance:'Wytrzymałość',agility:'Zręczność',perception:'Percepcja',intelligence:'Inteligencja',charisma:'Charyzma',penetration_points:'Przebicie pancerza',damage_reduction_pct:'Redukcja obrażeń',expedition_resources_pct:'Surowce z wypraw',extra_attacks:'Dodatkowe ataki'};
 const label=readable[row.key]||String(row.key).replaceAll('_',' ');
 const amount=String(row.value||'0');
 return `${label}: ${amount.startsWith('-')?'':'+'}${amount}${row.condition?' · '+artifactCondition218(row):''}`;
}
function activeSetTooltipRows(set){
 const {id,category,count,qualityPoints:q,effects}=set;
 const spec=setTierSpec(set);
 // Tylko efekty Synergii, bez doliczania Wzmocnienia i Mistrzostwa.
 const base=evolutionSetFromQuality(id,category,Array(count).fill(0));
 const bonus=Object.keys(base.effects).map(key=>{
  const label=SET_V05_LABELS[key]||key;
  return label.replace(/ *%$/,'')+' +'+Math.round(effects[key])+(label.endsWith('%')?'%':'');
 }).join(' · ');
 const rows=[
  {tone:'is-title',lines:[{text:`Zestaw ${set.name} · ${count}/${category==='clothing'?6:3}`}]},
  {tone:'is-earned',lines:[{text:'Synergia aktywna · '+bonus}]},
  {tone:'is-quality',lines:[{text:`Suma jakości · ${q} pkt`}]}
 ];
 for(const [level,title,description] of [[2,SET_TIER_NAMES.Y,spec?.y],[3,SET_TIER_NAMES.Z,spec?.z]]){
  const goal=setQualityGoal(count,level),earned=set.level>=level;
  const lines=[{text:title+(earned?' · aktywne':'')}];
  if(!earned)lines.push({text:`${q}/${goal} pkt`,gap:`brakuje ${goal-q} pkt`});
  if(description)lines.push({text:description});
  rows.push({tone:earned?'is-earned':'is-locked',lines});
 }
 return rows;
}
function equippedSetBonusHint(inst){
 const clothingId=setPrefixId(inst),id=clothingId||accessorySetPrefixId(inst);
 if(!id)return '';
 const category=clothingId?'clothing':'accessories';
 const result=(clothingId?setResults():accessorySetResults()).find(x=>x.id===id)||{count:0};
 const active=setEngineEffects().active.find(x=>x.category===category&&x.id===id);
 if(active)return activeSetTooltipRows(active);
 const name=(clothingId?SETS:ACCESSORY_SETS)[id].name;
 const missing=3-result.count;
 const minimum=evolutionSetFromQuality(id,category,[0,0,0]).effects;
 const labels=Object.entries(minimum).map(([k,v])=>{
  const label=SET_V05_LABELS[k]||k;
  return label.replace(/ *%$/,'')+' +'+Math.round(v)+(label.endsWith('%')?'%':'');
 });
 return [{tone:'is-title',lines:[{text:`Zestaw ${name} · ${result.count}/${clothingId?6:3}`}]},
  {tone:'is-locked',lines:[{text:`Synergia (3 zwykłe części) · ${labels.join(' i ')}`,gap:`brakuje ${missing} części`}]}];
}
// Build 233: read-only icons for actual socket contents, never simulated artifact choices.
function artifactSocketVisuals(inst){
 if(!inst||!Number.isInteger(inst.socketCapacity)||inst.socketCapacity<=0)return '';
 const capacity=Math.min(3,Math.max(0,inst.socketCapacity));
 const assigned=Array.isArray(inst.socketedArtifacts)?inst.socketedArtifacts.slice(0,capacity):[];
 const glyphs=['✦','◆','✧','⬡','✥','❖','✺','✶'];
 const icons=Array.from({length:capacity},(_,i)=>{
  const name=typeof assigned[i]==='string'?assigned[i].trim():'';
  // Stable visual identity based on the saved artifact name; no extra assets or save migration.
  const sum=Array.from(name).reduce((n,c)=>((n*31+c.codePointAt(0))>>>0),0);
  const symbol=name?glyphs[sum%glyphs.length]:'◇';
  const token=name&&(state.artifactStock||[]).find(x=>x.uid===inst.socketArtifactUids?.[i]&&x.socketItemUid===inst.uid);
  const effect=name?(token?socketChoiceEffect(inst,token):artifactSocketEffectText(name,inst)):'';
  const title=name?`Artefakt ${i+1}: ${name} — ${effect}`:`Gniazdo ${i+1}: puste`;
  return `<span class="ashen-socket-symbol ${name?'filled':'empty'}" aria-label="${escape(title)}" role="img" tabindex="0">${name?artifactArtMarkup(name,'socket',symbol):`<span aria-hidden="true">${symbol}</span>`}${name?`<span class="ashen-mod-tooltip ashen-artifact-hover-tip"><span class="ashen-v51-tooltip-art ashen-v52-art-frame">${artifactArtMarkup(name,'tooltip',symbol)}</span><strong>${escape(name)}</strong><span>${escape(effect)}</span></span>`:""}</span>`;
 }).join('');
 return `<span class="ashen-socket-line" aria-label="Gniazda artefaktów">${icons}</span>`;
}
// Wspólne akcje podglądu przedmiotu: porównanie nie wybiera ręki do założenia.
function itemModalEquipActions(owned,defn,merchantPreview,wornSlot,previewSlot){
 if(merchantPreview||!owned||defn.slot==='material')return '';
 const locked=zone255EquipmentLocked();
 const remove=wornSlot?'<button type="button" class="primary" data-unequip="'+escape(wornSlot)+'"'+(locked?' disabled':'')+'>Zdejmij</button>':'';
 const equipButton=(slot,label,already=false)=>'<button type="button" class="primary" data-equip="'+escape(owned.uid)+'"'+(defn.slot==='hand1'?' data-hand="'+escape(slot)+'"':defn.slot==='extra'?' data-extra-slot="'+escape(slot)+'"':'')+((locked||already)?' disabled':'')+'>'+escape(label)+'</button>';
 if(defn.slot==='hand1')return ['right','left'].map(slot=>equipButton(slot,(slot===wornSlot?'Założony · ':'Załóż · ')+slotLabels[slot],slot===wornSlot)).join('')+remove;
 if(wornSlot)return remove;
 return equipButton(previewSlot,defn.slot==='hand2'?'Załóż broń':'Załóż · '+(slotLabels[previewSlot]||'wybrany slot'));
}

function artifactStockDetail(uid,snapshot=null){
 const stock=state.artifactStock||[],a=snapshot||stock.find(x=>x.uid===uid);if(!a)return '';
 const name=artifactCatalogName(a.name)||a.name;
 const catalog=window.Ashen060Catalog,engine=window.Ashen060Bonuses;
 const effects=(catalog?.artifact_effects||[]).filter(x=>x.artifact===name);
 const family=effects[0]?.family||'Archiwalny';
 const power=window.AshenZone106Power?.tier(a.powerTier)||1;
 const mounted=a.socketItemUid?instance(a.socketItemUid):null;
 const worn=!!mounted&&Object.values(state.equip||{}).includes(mounted.uid);
 const group=window.Ashen281GlobalResonance?.fromStock(stock,Object.values(state.equip||{}),catalog?.artifact_effects||[],state.inventory||[]).find(x=>x.family===family);
 const count=group?.count||0;
 const plan=window.Ashen248FamilyDesign?.[family];
 const numeric=window.Ashen249Resonance?.catalog?.[family];
 const labels={armor:'Pancerz',hp:'PŻ',penetration:'Przebicie pancerza',accuracy:'Celność',critChance:'Szansa krytyka',dodge:'Unik',damage:'Obrażenia',extraAttacks:'Dodatkowe ataki',endurance:'Wytrzymałość',strength:'Siła',agility:'Zręczność',perception:'Percepcja',intelligence:'Inteligencja',charisma:'Charyzma',initiative:'Inicjatywa',damageReduction:'Redukcja obrażeń',shieldCapacity:'Osłona',expeditionResources:'Surowce z wypraw',expeditionXp:'PD z wypraw',criticalBonusReduction:'Odporność na krytyki',hitAfterDodgeDamage:'Kontratak'};
 const fmt=n=>Number(n).toLocaleString('pl-PL',{maximumFractionDigits:2});
 const effectRows=effects.map(e=>{
  const [key,op]=engine?.STAT_KEYS?.[e.key]||[e.key,''];
  const passive=!!window.Ashen235ArtifactPassives?.PASSIVE?.[key+'|'+op]&&!e.condition;
  const value=passive?window.Ashen235ArtifactPassives.scaled(e.value,power):Number(e.value);
  const unit=op==='percent'||op==='conditional'?'%':op==='percentage_points'?' p.p.':'';
  return '<tr><th scope="row">'+escape(e.slot_category)+'</th><td>'+escape(labels[key]||e.key)+'</td><td class="good">'+(value>0?'+':'')+fmt(value)+unit+'</td><td>'+escape(artifactCondition218(e)|| (passive?'Premia stała':'Efekt katalogowy · testowy'))+'</td></tr>';
 }).join('');
 const facts=[['Rodzina',family],['Moc',power+'/6'],['Status',snapshot?.labSignal?'Potencjalne znalezisko':snapshot?.catalogRecord?'Rekord odkrycia':snapshot?'Zapis w raporcie':a.socketItemUid?(worn?'Osadzony · aktywne wyposażenie':'Osadzony'):'Wolny'],['Źródło',snapshot?.labSignal?'Nastrojony Rezonator':snapshot?.catalogRecord?'Laboratorium Anomalii':snapshot?'Strefa Anomalii':a.zoneRewardId?'Strefa Anomalii':a.test?'Egzemplarz testowy':'Magazyn artefaktów']].map(([k,v])=>'<div class="detail-stat ashen-v34-stat-card"><span>'+escape(k)+'</span><strong>'+escape(v)+'</strong></div>').join('');
 const bonuses=arr=>Array.isArray(arr)?arr.map(v=>escape(v.stat)+' +'+escape(String(v.value))+escape(v.unit||'')).join(' · '):'Brak danych';
 return '<div class="ashen-item-overlay" role="presentation"><div class="ashen-item-modal ashen-artifact-stock-modal" role="dialog" aria-modal="true" aria-labelledby="ashen-item-title"><button class="ashen-item-close" data-item-close aria-label="Zamknij szczegóły">✕</button><div class="tag">Artefakt · '+escape(family)+'</div><h2 id="ashen-item-title">'+escape(name)+'</h2><div class="ashen-item-modal-grid"><div class="ashen-item-art">'+(artifactArtDescription(name)?artifactArtMarkup(name,'large'):'<div class="ashen-artifact-stock-placeholder" aria-label="Brak ilustracji archiwalnego artefaktu">✧</div>')+'</div><div class="ashen-item-facts"><section class="ashen-v34-item-section"><h3 class="ashen-v34-item-title">Najważniejsze parametry</h3><div class="ashen-v34-item-stats">'+facts+'</div></section>'+(artifactArtDescription(name)?'<p class="ashen-artifact-flavor">'+escape(artifactArtDescription(name))+'</p>':'')+(snapshot?'':artifactStockSocketActions(a,mounted))+'</div></div><section class="ashen-item-compare"><h3>Efekty w zależności od wyposażenia</h3>'+(effectRows?'<div class="ashen-compare-table-wrap"><table class="ashen-compare-table"><thead><tr><th>Slot</th><th>Efekt</th><th>Wartość</th><th>Warunek / status</th></tr></thead><tbody>'+effectRows+'</tbody></table></div><p class="small muted">Premie stałe uwzględniają moc egzemplarza według aktualnego kalkulatora. Pozostałe efekty są danymi katalogowymi, nie gwarancją aktywnej premii we wszystkich trybach.</p>':'<p class="muted">Brak zgodnych efektów w katalogu 0.6.</p>')+'</section><section class="ashen-item-compare"><h3>Rezonans · '+escape(family)+'</h3><p>Osadzone w założonym wyposażeniu: <strong>'+count+'/6</strong> · '+(count>=6?'Rezonans pełny':count>=3?'Rezonans podstawowy':'Brak aktywnego rezonansu')+'</p>'+(plan?'<p>'+escape(plan.description)+'</p>':'')+(numeric?'<p>Próg 3/6: '+bonuses(numeric.at3)+'</p><p>Próg 6/6: '+bonuses(numeric.at6)+'</p>':'')+'<p class="small muted">Progi nie sumują się. Liczą się maksymalnie sześć najmocniejszych osadzonych egzemplarzy tej rodziny, także identycznych. Premie rezonansu: wartości bazowe, testowy PvE 0.6.</p></section><div class="actions ashen-modal-equip-actions"><button data-item-close>Zamknij</button></div></div></div>';
}

function itemDetailContent(){if(!openItemDetail)return '';
 if(openItemDetail.kind==='socket-picker-item'||openItemDetail.kind==='socket-picker-artifact')return socketPickerModal(openItemDetail);
 if(openItemDetail.kind==='artifact-stock')return artifactStockDetail(openItemDetail.id);
 if(openItemDetail.kind==='zone-artifact-report'||openItemDetail.kind==='lab-catalog')return artifactStockDetail(null,openItemDetail.snapshot);
 const merchantPreview=openItemDetail.kind==='merchant';
 if(merchantPreview&&!merchantOfferForAction32(openItemDetail.shop,openItemDetail.key,openItemDetail.stamp)){openItemDetail=null;return ''}
 const preview=merchantPreview?ashenMerchantPreviewInstance(openItemDetail.shop,openItemDetail.key):null;
 const owned=openItemDetail.kind==='owned'?instance(openItemDetail.id):preview;
 const defn=owned?def(owned):item(openItemDetail.id);
 if(!defn)return '';
 const o=owned?statsOf(owned):{...defn,rarity:'Zwykły',name:defn.name,bonus:defn.bonus||{}};
 const wornSlot=owned?Object.keys(state.equip).find(slot=>state.equip[slot]===owned.uid):null;
 const previewSlot=owned?(itemEquipSlots(owned).includes(itemCompareSlot)?itemCompareSlot:itemEquipDefaultSlot(owned)):null;
 const equipActions=itemModalEquipActions(owned,defn,merchantPreview,wornSlot,previewSlot);
 const facts=itemStats2171(o,defn,owned);
 const sets=owned&&!merchantPreview?itemSetPanel(owned):'';
 const removeOnly=wornSlot&&defn.slot!=='hand1';
 const merchantOffer=merchantPreview?merchantOfferForAction32(openItemDetail.shop,openItemDetail.key,openItemDetail.stamp):null;
 const merchantBuyPanel=merchantOffer?'<div class="ashen-merchant-modal-purchase"><span>Oferta: '+escape(ASHEN_MERCHANTS[openItemDetail.shop].name)+' · '+merchantOffer.price.toLocaleString('pl-PL')+' kr.<br><small>Gniazda artefaktów: '+merchantOffer.socketCapacity+'<br>'+(merchantOffer.sold?'Wykupiono':state.credits>=merchantOffer.price?'Pozostanie '+fmt17(state.credits-merchantOffer.price)+' kr.':'Brakuje '+fmt17(merchantOffer.price-state.credits)+' kr.')+'</small></span><button type="button" data-merchant-buy="'+openItemDetail.shop+':'+openItemDetail.key+'" data-merchant-stamp="'+escape(openItemDetail.stamp)+'" '+(merchantOffer.sold||state.credits<merchantOffer.price||zone255EquipmentLocked()?'disabled':'')+'>'+(merchantOffer.sold?'Wykupiono':'Kup przedmiot')+'</button></div>':'';
 return `<div class="ashen-item-overlay" role="presentation"><div class="ashen-item-modal item215" role="dialog" aria-modal="true" aria-labelledby="ashen-item-title"><header class="heading215"><button class="ashen-item-close" data-item-close aria-label="Zamknij szczegóły">✕</button><div class="tag">${escape(weaponFamilyLabel(defn))}</div><h2 id="ashen-item-title">${owned?ashenV74RichItemName(owned):escape(o.name)}</h2></header><div class="ashen-item-modal-grid"><div class="ashen-item-art"><div class="ashen-item-art-stack">${itemDetailImage(defn)}</div>${defn.flavor?`<p class="ashen-v34-item-flavor">${escape(defn.flavor)}</p>`:''}${owned&&!merchantPreview?itemSocketPanel(owned):''}</div><div class="ashen-item-facts">${facts}${owned?.armory42===true?'<p class="muted">Adaptacja wykorzystana</p>':armoryPending42(owned)?'<p class="notice">Adaptacja w toku · zakończ w Zbrojowni</p>':''}</div></div>${sets}${equipActions&&!removeOnly?`<div class="actions ashen-modal-equip-actions ashen-258-equip-first">${!wornSlot&&!merchantPreview&&owned&&itemEquipSlots(owned).length?'<button type="button" data-jump-compare>Porównaj</button>':''}${equipActions}</div>`:''}${merchantPreview&&owned?merchantEquipped17(owned):''}${merchantBuyPanel}${owned&&!merchantPreview&&!wornSlot&&defn.slot!=='material'?itemComparePanel(owned):''}<div class="actions ashen-modal-equip-actions">${removeOnly?equipActions:''}${owned&&!merchantPreview&&defn.slot!=='material'?`<button data-lock="${escape(owned.uid)}">${owned.locked?'🔒 Odblokuj':'🔓 Zabezpiecz'}</button><button data-sale="${escape(owned.uid)}" ${wornSlot||owned.locked||inventoryPresetNames(owned.uid).length?'disabled':''}>Sprzedaj · ${saleValue(owned)} kr.</button><button data-salvage="${escape(owned.uid)}" ${wornSlot||owned.locked||inventoryPresetNames(owned.uid).length?'disabled':''}>Zezłomuj · ${escape(salvageLabel(salvageValue(owned)))}</button>`:''}<button data-item-close>Zamknij</button></div></div></div>`
}
function slotChip(slot,uid){
 const inst=instance(uid),o=statsOf(inst),empty=!o,label=slotLabels[slot];
 const blocked=slot==='left'&&state.equip.right&&def(instance(state.equip.right))?.slot==='hand2';
 const icon=empty?`<div class="iconbox slot slot-empty">${svgIcon(slotPlaceholder(slot),'#64717a')}</div>`:`<button class="item-view-icon equipped-item-trigger" data-item-open="${escape(inst.uid)}" aria-label="Otwórz opis: ${escape(o.name)}">${itemIcon(inst,'slot')}</button>`;
 const name=empty?(blocked?'<span class="mini blocked-hand-note" title="Slot zajmuje broń dwuręczna">Zajęta (broń dwuręczna)</span>':'<span class="mini">Puste miejsce</span>'):`<button class="item-view-name mini equipped-item-trigger" data-item-open="${escape(inst.uid)}" title="${escape(o.name)}">${ashenV74RichItemName(inst)}</button>`;
 const details=empty?'':`${ashenV74LuckTag(inst)}${itemAffixBadges(o,def(inst),inst)}${artifactSocketVisuals(inst)}`;
 return `<div class="slot-anchor ${empty?'empty':''} ${blocked?'blocked-by-twohanded':''}" data-slot="${slot}"><div class="label">${label}</div>${icon}${name}${details?`<div class="gear213-details">${details}</div>`:''}</div>`
}

function equippedDetail(slot){const uid=state.equip[slot],inst=instance(uid),o=statsOf(inst),blocked=slot==='left'&&state.equip.right&&def(instance(state.equip.right))?.slot==='hand2'; return `<div class="eq-detail"><div>${o?itemIcon(inst):`<div class="iconbox">${svgIcon(slotPlaceholder(slot),'#64717a')}</div>`}</div><div class="grow"><div class="slotname">${slotLabels[slot]}</div>${o?`<button class="item-view-name" style="color:${rarity(inst).color}" data-item-open="${inst.uid}">${ashenV74RichItemName(inst)}</button>${ashenV74LuckTag(inst)}<div class="small muted">${statDetails(o)}</div>${itemAffixBadges(o,def(inst),inst)}${affixDetails(o)}<div class="actions"><button data-unequip="${slot}" ${zone255EquipmentLocked()?'disabled':''}>Zdejmij</button></div>`:`<div class="muted">${blocked?'Zajęta przez broń dwuręczną.':'Brak przedmiotu.'}</div>`}</div></div>`}
function itemSummary(inst,o,showSlot=true){return `<div class="itemline"><button class="item-view-icon" data-item-open="${escape(inst.uid)}" aria-label="Otwórz opis: ${escape(o.name)}">${itemIcon(inst)}</button><div class="grow"><button class="item-view-name" data-item-open="${escape(inst.uid)}" style="color:${rarity(inst).color}">${ashenV74RichItemName(inst)}</button>${ashenV74LuckTag(inst)}${itemAffixBadges(o,def(inst),inst)}</div></div>`}

// Ekonomia v0.1.24: wartości testowe, łatwo zmienialne w jednym miejscu.
const ECONOMY={saleBase:8,saleRarity:[1,1.5,2.4,4.5,8],yieldRarity:[1,1.2,1.5,2,2.7],prefixValue:1.18,suffixValue:1.18};
function getStock(key){return key==='scrap'?state.scrap:(state.materials[key]||0)}
function materialFamily(d){
 const id=d.id;
 if(d.slot==='hand1'||d.slot==='hand2')return rangedIds.has(id)?'gun':'melee';
 if(d.slot==='shirt'||d.slot==='pants')return 'cloth';
 if(d.slot==='boots')return 'leather';
 if(d.slot==='hands')return id.includes('bracer')||id==='bracelet'?'metalarmor':'leather';
 if(d.slot==='outer')return ['jacket','coat'].includes(id)?'leather':'metalarmor';
 if(d.slot==='head')return ['cap','hood','mask'].includes(id)?'cloth':'metalarmor';
 if(d.slot==='extra')return ['scarf','neckwarmer','bandana'].includes(id)?'cloth':['goggles','dustglasses','nightgoggles','radio','scope','injector','module'].includes(id)?'electronics':'plastic';
 return 'plastic';
}
const SALVAGE_BASE={gun:{scrap:6,czesci:3},melee:{scrap:5,czesci:1},cloth:{tkanina:4},leather:{skora:3,tkanina:1},metalarmor:{scrap:4,tworzywo:2},electronics:{elektronika:3,tworzywo:2},plastic:{tworzywo:3}};
function salvageValue(inst){const d=def(inst);if(!d||d.slot==='material')return {};const mult=window.Ashen060QualityBridge.economyMultiplier(inst,'salvage',window.Ashen060Quality,ECONOMY);const raw=SALVAGE_BASE[materialFamily(d)]||SALVAGE_BASE.plastic;return Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Math.max(1,Math.round(v*mult*(1+0.10*(roomLevel('storage')-1))))]))}
function saleValue(inst){const o=statsOf(inst);if(!o||o.slot==='material')return 0;const b=ECONOMY.saleBase+(o.min||0)+(o.max||0)+3*(o.armor||0);const m=window.Ashen060QualityBridge.economyMultiplier(inst,'sale',window.Ashen060Quality,ECONOMY);const bonus=Math.min(15,setEngineEffects().effects.saleCreditsPct||0);return Math.max(1,Math.round(b*m*(inst.prefix?ECONOMY.prefixValue:1)*(inst.suffix?ECONOMY.suffixValue:1)*(1+bonus/100)))}
function salvageLabel(yieldObj){return Object.entries(yieldObj).map(([k,v])=>`${v} × ${materialLabels[k]}`).join(' · ')}
// Build 281 V41 — safety boundary: an item referenced by any saved preset
// remains protected from sale/salvage, even if it is currently unequipped.
function inventoryPresetReferences(){
 const refs=new Map();
 const presets=Array.isArray(state.equipmentPresets)?state.equipmentPresets:[];
 presets.forEach((preset,index)=>{
  if(!preset||!preset.equip||typeof preset.equip!=='object')return;
  Object.values(preset.equip).filter(Boolean).forEach(uid=>{
   if(!refs.has(uid))refs.set(uid,[]);
   refs.get(uid).push(preset.name||`Zestaw ${index+1}`);
  });
 });
 return refs;
}
function inventoryPresetNames(uid){return inventoryPresetReferences().get(uid)||[]}
// V42: filtry statusu odczytuja faktyczny stan przedmiotu, bez zapisu nowych pól.
function inventoryMatchesStatus(inst,filter=inventoryStatusFilter){
 if(!inst)return false;
 const equipped=Object.values(state.equip).includes(inst.uid);
 const inPreset=inventoryPresetReferences().has(inst.uid);
 if(filter==='selected')return eligibleForBulk(inst)&&bulkSelected.has(inst.uid);
 if(filter==='equipped')return equipped;
 if(filter==='locked')return !!inst.locked;
 if(filter==='presets')return inPreset;
 if(filter==='available')return eligibleForBulk(inst);
 if(filter==='unequipped')return !equipped;
 return true;
}
function inventoryText216(value){
 return String(value||'').toLocaleLowerCase('pl-PL').replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function matchesInventoryText(text){
 const haystack=inventoryText216(text);
 return inventoryText216(inventorySearchQuery).trim().split(/\s+/).every(word=>haystack.includes(word));
}
function matchesInventoryCriteria(inst,stats){
 if(inventoryQuality!=='all'&&bulkRarityRank(inst)!==Number(inventoryQuality))return false;
 if(!inventorySearchQuery.trim())return true;
 const o=stats||statsOf(inst),d=def(inst);
 return matchesInventoryText([o?.name,d?.name,d&&slotName(d.slot),rarity(inst)?.name,...modifiersOf(inst).map(x=>x.name)].join(' '));
}
function bulkRarityRank(inst){
 const name=String(rarity(inst)?.name||'').toLocaleLowerCase('pl-PL');
 const names=window.Ashen060Quality.NEW.map(x=>x.toLocaleLowerCase('pl-PL'));
 const index=names.indexOf(name);
 return index>=0?index:99; // never silently include an unknown/new quality
}
function selectBulkByRarity(maxRank){
 const threshold=Number(maxRank);
 if(!Number.isInteger(threshold)||threshold<0||threshold>3)return;
 bulkRarityThreshold=String(threshold);
 let added=0;
 state.inventory.forEach(inst=>{
  if(!eligibleForBulk(inst)||!inventoryMatchesFilter(inst,invFilter)||!inventoryMatchesStatus(inst)||!matchesInventoryCriteria(inst)||bulkRarityRank(inst)>threshold)return;
  if(!bulkSelected.has(inst.uid)){bulkSelected.add(inst.uid);added++}
 });
 message=added?`Dodano ${added} przedmiotów według jakości. Pokazano wszystkie zaznaczone — przejrzyj listę przed potwierdzeniem.`:'Brak nowych przedmiotów spełniających wybrane kryterium. Pokazano dotychczasowe zaznaczenie.';
 // V45: bezpieczne, automatyczne przejście do widoku wybranych przedmiotów.
 // Zachowujemy poprzednie filtry i wyszukiwanie do powrotu.
 if(bulkSelectedItems().length&&inventoryStatusFilter!=='selected'){inventoryShowSelected();return;}
 render();
}
function disposeItem(uid,mode){
 if(zone255EquipmentLocked()){message="Magazyn i operacje na sprzęcie są zablokowane podczas aktywnej wyprawy lub historii Strefy.";render();return}
 const inst=instance(uid),o=statsOf(inst);
 if(!inst||!o||o.slot==='material'){message='Nie można przetworzyć tego przedmiotu.';render();return}
 if(Object.values(state.equip).includes(uid)){message='Najpierw zdejmij ten przedmiot z postaci.';render();return}
 if(inst.locked){message='Przedmiot jest zabezpieczony. Otwórz kłódkę przed sprzedażą lub rozłożeniem.';render();return}
 const referenced=inventoryPresetNames(uid);if(referenced.length){message=`Przedmiot należy do zapisanego zestawu: ${referenced.join(', ')}. Najpierw usuń albo nadpisz ten preset.`;render();return}
 const earned=mode==='sell'?saleValue(inst):salvageValue(inst);
 const detail=mode==='sell'?`${earned} kredytów`:salvageLabel(earned);
 if(!confirm(`${mode==='sell'?'Sprzedać':'Rozłożyć na części'}: ${o.name}?\nOtrzymasz: ${detail}\n\nTej operacji nie można cofnąć.`))return;
 // Wyłącznie jednoznacznie wskazany egzemplarz (UID), nigdy wszystkie przedmioty danego typu.
 const pos=state.inventory.findIndex(x=>x.uid===uid);if(pos<0)return;
 for(const token of state.artifactStock||[])if(token.socketItemUid===uid)token.socketItemUid=null;
 state.inventory.splice(pos,1);bulkSelected.delete(uid);
 if(mode==='sell')state.credits+=earned;
 else for(const [k,v] of Object.entries(earned)){if(k==='scrap')state.scrap+=v;else state.materials[k]=(state.materials[k]||0)+v}
 if(selectedUid===uid)selectedUid=null;
 if(openItemDetail?.kind==='owned'&&openItemDetail.id===uid)openItemDetail=null;
 message=`${mode==='sell'?'Sprzedano':'Rozłożono'}: ${o.name}. Otrzymano ${detail}.`;
 save();render();
}
function eligibleForBulk(inst){return !!inst&&!!statsOf(inst)&&statsOf(inst).slot!=='material'&&!inst.locked&&!Object.values(state.equip).includes(inst.uid)&&!inventoryPresetReferences().has(inst.uid)}
function bulkEligibleVisible(filter){return state.inventory.filter(inst=>inventoryPageIds.has(inst.uid)&&eligibleForBulk(inst)&&inventoryMatchesFilter(inst,filter)&&inventoryMatchesStatus(inst)&&matchesInventoryCriteria(inst))}
function bulkSelectedItems(){return state.inventory.filter(inst=>bulkSelected.has(inst.uid)&&eligibleForBulk(inst))}
function bulkSelectedQualitySummary(arr){
 const counts=new Map();
 for(const inst of arr){const label=rarity(inst)?.name||'Nieznana';counts.set(label,(counts.get(label)||0)+1)}
 return [...counts].map(([label,count])=>`${label}: ${count}`).join(' · ')||'Brak zaznaczonych';
}
function bulkTotals(arr){const mats={};let credits=0;for(const inst of arr){credits+=saleValue(inst);for(const [k,v] of Object.entries(salvageValue(inst))){mats[k]=(mats[k]||0)+v}}return {credits,mats}}
function bulkReview219(mode,arr){
 const sell=mode==='sell',totals=bulkTotals(arr);
 const ids=new Set(arr.map(x=>x.uid));
 const gems=(state.artifactStock||[]).filter(x=>ids.has(x.socketItemUid));
 const outside=arr.filter(x=>!inventoryPageIds.has(x.uid)).length;
 const reward=sell?totals.credits.toLocaleString('pl-PL')+' kr.':salvageLabel(totals.mats);
 const rows=arr.map(x=>({uid:x.uid,name:statsOf(x).name,color:rarity(x).color,value:sell?saleValue(x)+' kr.':salvageLabel(salvageValue(x))}));
 return {ids,gems,outside,reward,rows,totals,signature:JSON.stringify([rows,totals,gems.map(x=>[x.uid,x.socketItemUid])])};
}
function disposeBulk(mode){
 if(zone255EquipmentLocked()||document.querySelector('dialog.review219'))return;
 const arr=bulkSelectedItems();
 if(!arr.length){message='Brak przedmiotów do przetworzenia.';render();return}
 const review=bulkReview219(mode,arr),profile=state,sell=mode==='sell';
 const dialog=document.createElement('dialog');
 dialog.className='review219 ashen-premium-shell';
 dialog.setAttribute('aria-labelledby','title219');
 dialog.innerHTML=`<h2 id="title219">${sell?'Sprzedaż':'Złomowanie'} · ${arr.length}</h2>
  <div>${escape(bulkSelectedQualitySummary(arr))}</div>
  ${review.outside?`<strong class="warn219">Poza bieżącą stroną · ${review.outside}</strong>`:''}
  <ul tabindex="0" aria-label="Wybrane przedmioty">${review.rows.map(x=>`<li><strong style="color:${x.color}">${escape(x.name)}</strong><span>${escape(x.value)}</span></li>`).join('')}</ul>
  ${review.gems.length?`<div>Artefakty wrócą do magazynu · ${review.gems.length}</div>`:''}
  <div>Otrzymasz <strong>${escape(review.reward)}</strong></div>
  <footer><span>Tej operacji nie można cofnąć.</span><button type="button" class="ashen-graphic-inventory-button" autofocus>Anuluj</button><button type="button" class="ashen-graphic-inventory-button ashen-graphic-inventory-danger">${sell?'Sprzedaj':'Zezłomuj'} (${arr.length})</button></footer>`;
 const [cancel,accept]=dialog.querySelectorAll('button');
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 cancel.onclick=()=>dialog.close();
 accept.onclick=()=>{
  if(!dialog.open)return;
  dialog.close();
  if(state!==profile||page!=='inventory'||zone255EquipmentLocked()||review.ids.size!==arr.length||
     bulkReview219(mode,bulkSelectedItems()).signature!==review.signature){
   message='Zmienił się wybór lub stan wyposażenia. Sprawdź zaznaczenie ponownie.';render();return;
  }
  const {ids,totals}=review;
  for(const token of state.artifactStock||[])if(ids.has(token.socketItemUid))token.socketItemUid=null;
  state.inventory=state.inventory.filter(x=>!ids.has(x.uid));
  if(sell)state.credits+=totals.credits;
  else for(const [k,v] of Object.entries(totals.mats)){if(k==='scrap')state.scrap+=v;else state.materials[k]=(state.materials[k]||0)+v}
  bulkSelected.clear();
  if(ids.has(selectedUid))selectedUid=null;
  if(ids.has(workshopUid))workshopUid=null;
  message=`${sell?'Sprzedano':'Zezłomowano'} · ${arr.length}. Otrzymano ${review.reward}.`;
  save();finishSelection219();
 };
 document.body.append(dialog);
 dialog.showModal();
}
function finishSelection219(){
 if(inventoryStatusFilter==='selected'&&!bulkSelected.size)inventoryShowSelected();
 else render();
}

function wallet(){return `<div class="economy-wallet"><div>🪙 Kredyty: <strong>${state.credits.toLocaleString('pl-PL')}</strong></div><div>⚙ Złom: <strong>${state.scrap.toLocaleString('pl-PL')}</strong></div><button data-page="storage">Magazyn surowców →</button><button data-page="workshop">Warsztat →</button></div>`}
// Obrazki Magazynu: fallback tylko do istniejących assetów, dopóki pliki v2 nie są opublikowane.
document.addEventListener('error',e=>{
 const img=e.target;
 if(!(img instanceof HTMLImageElement)||!img.matches(':is(.ashen-storage-v1,.b45-hydro) img[data-storage-fallback]'))return;
 const fallback=img.getAttribute('data-storage-fallback');
 img.removeAttribute('data-storage-fallback');
 if(fallback)img.src=fallback;
},true);

/* ASHEN MERCHANTS V1 BUILD281: osobne placówki, oferty i zakupy w stanie postaci. */
const ASHEN_MERCHANTS={
 scrapper:{name:'Złomiarz',subtitle:'Handel surowcami',icon:'⚙',cost:[0,300,800,1900,4500],place:['Prowizoryczne stoisko','Skład odzysku','Punkt sortowania','Magazyn techniczny','Centrala surowców']},
 armorer:{name:'Kwatermistrz Pustkowi',subtitle:'Wyposażenie bojowe i ochronne',icon:'⚙',cost:[0,500,1400,3200,7500],place:['Prowizoryczny punkt zaopatrzenia','Punkt napraw wyposażenia','Warsztat bojowy','Zbrojownia Pustkowi','Centrum zaopatrzenia']},
 broker:{name:'Czarnorynkowy Pośrednik',subtitle:'Rzadkie i specjalistyczne wyposażenie',icon:'◈',cost:[0,900,2400,5500,13000],place:['Ukryta kryjówka','Sekretny kantor','Skład kontrabandy','Bunkier handlowy','Archiwum tajemnic']}
};
let ashenMerchantSelected='scrapper';
// Tymczasowy podglad artow: wylacznie UI, nie jest zapisywany w stanie postaci.

function ashenMerchantState(){
 if(!state.merchants||typeof state.merchants!=='object'||Array.isArray(state.merchants))state.merchants={};
 for(const id of Object.keys(ASHEN_MERCHANTS)){
  const old=state.merchants[id];
  if(!old||typeof old!=='object'||Array.isArray(old))state.merchants[id]={level:1,cycle:null,offers:[]};
  const m=state.merchants[id];
  m.level=Math.min(5,Math.max(1,Math.floor(Number(m.level)||1)));
  if(!Array.isArray(m.offers))m.offers=[];
 }
 return state.merchants;
}
function ashenMerchantCycle(id){
 const days=Math.floor(Date.now()/86400000);
 return Math.floor(days/(id==='broker'?3:1));
}
function ashenMerchantRng(id,cycle,level){
 // Na potrzeby lokalnych testów oferta jest deterministyczna w obrębie rotacji.
 const identity=[state.name,state.origin,state.gender,state.createdAt||'',devActiveId(),id,cycle,level].join(':');
 let seed=2166136261;
 for(let i=0;i<identity.length;i++)seed=Math.imul(seed^identity.charCodeAt(i),16777619)>>>0;
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
const MERCHANT_RULES32={
 scrapper:{counts:[4,5,6,7,9]},
 armorer:{counts:[4,5,6,7,8],rare:[0,0,.15,.25,.35],epic:[0,0,0,0,0],affix:[0,0,.15,.25,.35],sockets:[0,0,0,0,0]},
 broker:{counts:[3,3,4,4,5],rare:[.25,.30,.40,.50,.58],epic:[0,0,0,0,.02],affix:[.15,.20,.25,.30,.35],sockets:[0,0,.10,.15,.20]}
};
// V32.1: parametry dostawy wynikają z tej samej tabeli co generator.
function merchantStockRows321(id,l){
 const r=MERCHANT_RULES32[id],i=l-1,percent=n=>Math.round(n*100)+'%';
 if(id==='scrapper')return [['Paczki na dostawę',r.counts[i]],['Sztuk w paczce',(4+3*l)+'–'+(10+3*l)]];
 return [['Przedmioty na dostawę',r.counts[i]],['Rzadki przedmiot',percent(r.rare[i]),'rare'],...(id==='broker'?[['Epicki przedmiot',percent(r.epic[i]),'epic']]:[]),[id==='armorer'?'Sufiks':'Prefiks albo sufiks',percent(r.affix[i])],['Jedno gniazdo artefaktu',percent(r.sockets[i])]];
}
function merchantStockRowsHtml321(id,l){
 return '<dl class="m321-delivery-params">'+merchantStockRows321(id,l).map(([label,value,tone])=>`<div><dt>${escape(label)}</dt><dd class="${tone||''}">${escape(String(value))}</dd></div>`).join('')+'</dl>';
}
function merchantVisibleOffers321(id,m){
 return m.offers.filter(o=>merchantOfferAllowed32(id,o));
}
function merchantDeliveryNote321(id,m){
 const expected=MERCHANT_RULES32[id].counts[m.deliveryLevel-1],actual=merchantVisibleOffers321(id,m).length;
 return [m.deliveryLevel!==m.level?'Korzyści z rozbudowy od następnej dostawy.':'',actual<expected?'Bieżąca dostawa ma '+actual+' z '+expected+' przewidzianych pozycji. Nie uzupełniamy jej przed terminem.':''].filter(Boolean).map(t=>'<p class="m32-note">'+escape(t)+'</p>').join('');
}
// Ikony i podglądy modyfikatorów z Ekwipunku, tylko faktyczne cechy towaru.
function merchantTraits321(inst){
 if(!inst)return '';
 const d=def(inst),badges=[['prefix',inst.prefix,prefixDefs],['suffix',inst.suffix,suffixDefs]].map(([kind,id,defs])=>{
  const mod=id&&findModifier(defs,id);
  if(!mod)return '';
  const hint=kind==='prefix'&&mod.setId?equippedSetBonusHint(inst):'';
  if(hint)hint[0].lines[0].text+=' · aktualnie założone';
  return modifierGlyph(kind,d,mod,hint,inst);
 }).join('');
 const capacity=inst.socketCapacity||0;
 const sockets=capacity?'<span class="m321-sockets" title="Puste gniazda artefaktów: '+capacity+'">'+artifactSocketVisuals(inst)+'</span>':'';
 return (badges?'<span class="ashen-mod-badges">'+badges+'</span>':'')+sockets;
}
function merchantPrice32(id,d,q,affix,socket){
 const base=window.Ashen060BaseCatalog.entries().find(x=>(x.matchStatus==='missing'?x.modernId:x.legacyId)===d.id);
 return Math.round((id==='broker'?846:259)*(1+.075*Math.max(0,(base?.requiredLevel||1)-1))*(1+q*1.35)*(affix?1.4:1)*(socket?1.25:1));
}
function merchantOfferAllowed32(id,o){
 if(o.type==='material')return id==='scrapper'&&materialKeys.includes(o.id);
 if(o.type!=='equipment'||id==='scrapper'||!COMMON_EXPEDITION_DROPS.some(d=>d.id===o.id))return false;
 return Number.isInteger(o.rarity)&&o.rarity>=0&&o.rarity<=(id==='broker'?2:1)&&!(o.prefix&&o.suffix)&&!(id==='armorer'&&o.prefix)&&Number.isInteger(o.socketCapacity)&&o.socketCapacity>=0&&o.socketCapacity<=(id==='broker'?1:0);
}
function ashenMerchantOffer(id){
 const m=ashenMerchantState()[id],cycle=ashenMerchantCycle(id);
 if(m.cycle===cycle){
  if(m.offerVersion!==32){
   const old={...m};
   m.deliveryLevel=m.level;m.offerVersion=32;
   m.offers=m.offers.filter(Boolean).map(o=>o.type==='equipment'?{...modernGear185(o),socketCapacity:o.socketCapacity??0}:o).filter(o=>o&& (o.sold||merchantOfferAllowed32(id,o)));
   if(!save())Object.assign(m,old);
  }
  return m;
 }
 const rnd=ashenMerchantRng(id,cycle,m.level);
 const offers=[],r=MERCHANT_RULES32[id],i=m.level-1;
 if(id==='scrapper'){
  const pool=['scrap','czesci','tworzywo','elektronika','tkanina','skora','food','water','medical'];
  for(let n=0;n<r.counts[i];n++){
   const k=pool.splice(Math.floor(rnd()*pool.length),1)[0],qty=4+m.level*3+Math.floor(rnd()*7);
   offers.push({key:'s'+n,type:'material',id:k,quantity:qty,price:Math.ceil(qty*(k==='scrap'?2:k==='elektronika'?10:6)),sold:false});
  }
 }else{
  const catalog=COMMON_EXPEDITION_DROPS.map(row=>item(row.id)).filter(d=>d&&itemArtUrl(d));
  for(let n=0;n<r.counts[i]&&catalog.length;n++){
   const d=catalog.splice(Math.floor(rnd()*catalog.length),1)[0];
   const roll=rnd(),rarity=roll<r.epic[i]?2:roll<r.epic[i]+r.rare[i]?1:0;
   const family=['weapon','hand1','hand2'].includes(d.slot)?'weapon':d.slot==='extra'?'accessory':'clothing';
   let prefix=null,suffix=null;
   if(rnd()<r.affix[i]){
    const usePrefix=id==='broker'&&rnd()<.5;
    const pool=(usePrefix?newPrefixDefs:newSuffixDefs).filter(a=>a.on===family);
    const affix=pool.length?pool[Math.floor(rnd()*pool.length)].id:null;
    if(usePrefix)prefix=affix;else suffix=affix;
   }
   const socketCapacity=rnd()<r.sockets[i]?1:0;
   const price=merchantPrice32(id,d,rarity,prefix||suffix,socketCapacity);
   offers.push({key:'e'+n,type:'equipment',id:d.id,...window.Ashen060Quality.gearQuality(rarity),prefix,suffix,socketCapacity,price,sold:false});
  }
 }
 const old={...m};
 Object.assign(m,{offers,cycle,deliveryLevel:m.level,offerVersion:32});
 if(!save())Object.assign(m,old);
 return m;
}
function ashenMerchantUpgrade(id){
 if(!Object.hasOwn(ASHEN_MERCHANTS,id))return;
 const cfg=ASHEN_MERCHANTS[id],m=ashenMerchantOffer(id);
 if(m.cycle!==ashenMerchantCycle(id)||m.offerVersion!==32){message='Nie udało się zapisać aktualnej dostawy.';render();return;}
 if(m.level>=5){message='Placówka osiągnęła poziom maksymalny.';render();return;}
 const cost=cfg.cost[m.level],scrap=Math.round(cost*.16);
 if(state.credits<cost||state.scrap<scrap){message='Brakuje kredytów lub złomu na rozbudowę.';render();return;}
 state.credits-=cost;state.scrap-=scrap;m.level++;
 if(!save()){state.credits+=cost;state.scrap+=scrap;m.level--;render();return;}
 message=cfg.name+': osiągnięto poziom '+m.level+'. Lepsza oferta od następnej dostawy.';render();
}
function merchantOfferStamp32(id,m,o){
 return encodeURIComponent(JSON.stringify([devActiveId(),id,m.cycle,m.offerVersion,o.key,o.type,o.id,o.rarity??null,o.prefix??null,o.suffix??null,o.socketCapacity??null,o.quantity??null,o.price,!!o.sold]));
}
function merchantOfferForAction32(id,key,stamp){
 if(!Object.hasOwn(ASHEN_MERCHANTS,id))return null;
 const m=ashenMerchantState()[id],o=m.offers.find(x=>x.key===key);
 return m.cycle===ashenMerchantCycle(id)&&m.offerVersion===32&&o&&!o.sold&&merchantOfferAllowed32(id,o)&&stamp===merchantOfferStamp32(id,m,o)?o:null;
}
function ashenMerchantPreviewInstance(id,key){
 if(!Object.hasOwn(ASHEN_MERCHANTS,id))return null;
 const offer=ashenMerchantState()[id].offers.find(x=>x.key===key);
 if(!offer||offer.type!=='equipment'||!items.some(x=>x.id===offer.id))return null;
 return {id:offer.id,...window.Ashen060Quality.gearQuality(offer.rarity),prefix:offer.prefix||undefined,suffix:offer.suffix||undefined,socketCapacity:offer.socketCapacity??0,socketedArtifacts:[],socketArtifactUids:[],upgrade:0,locked:false,uid:'shop-preview-'+id+'-'+key};
}
function ashenMerchantBuy(id,key,stamp){
 const o=merchantOfferForAction32(id,key,stamp);
 if(!o){openItemDetail=null;message='Oferta już nieaktualna. Sprawdź aktualną dostawę.';render();return;}
 if(!Number.isSafeInteger(o.price)||o.price<=0||state.credits<o.price){message='Nie masz wystarczającej liczby kredytów.';render();return;}
 if(o.type==='equipment'&&zone255EquipmentLocked()){message='Wyposażenie jest zablokowane podczas aktywnej wyprawy lub ekspedycji.';render();return;}
 if(o.type==='material'&&(!Number.isSafeInteger(o.quantity)||o.quantity<=0))return;
 const before={credits:state.credits,scrap:state.scrap,materials:{...state.materials},length:state.inventory.length};
 const preview=o.type==='equipment'?ashenMerchantPreviewInstance(id,key):null;
 if(o.type==='equipment'&&!preview)return;
 state.credits-=o.price;o.sold=true;
 if(o.type==='material'){
  if(o.id==='scrap')state.scrap+=o.quantity;
  else state.materials[o.id]=(state.materials[o.id]||0)+o.quantity;
 }else state.inventory.push({...preview,uid:'merchant-'+Date.now()+'-'+Math.floor(Math.random()*1e8),locked:false});
 if(!save()){state.credits=before.credits;state.scrap=before.scrap;state.materials=before.materials;state.inventory.length=before.length;o.sold=false;render();return;}
 openItemDetail=null;
 message='Transakcja zakończona. Towar trafił do '+(o.type==='equipment'?'Ekwipunku.':'Magazynu.');render();
}
function merchantEquipped17(inst){
 const slots=itemEquipSlots(inst);
 if(def(inst).slot==='hand2')slots.push('left');
 return `<details class="u17-worn"><summary>Porównaj z założonym wyposażeniem</summary>${slots.map(slot=>{
  const equipped=instance(state.equip[slot]);
  return `<p>${escape(slotName(slot))} · ${equipped?ashenV74RichItemName(equipped)+'<br>'+escape(statDetails(statsOf(equipped))):'Brak przedmiotu'}</p>`;
 }).join('')}</details>`;
}
function shopClock17(end){
 const min=Math.ceil((end-Date.now())/60000);
 return min<=0?'Nowa dostawa · odśwież ofertę':`Dostawa za ${Math.floor(min/60)} godz. ${min%60} min`;
}
setInterval(()=>document.querySelectorAll('[data-u17-delivery]').forEach(el=>{
 el.textContent=shopClock17(Number(el.dataset.u17Delivery));
}),30000);
function shopInfo17(id,m){
 const end=(m.cycle+1)*(id==='broker'?3:1)*86400000;
 return merchantStockRowsHtml321(id,m.level)+(id==='scrapper'?'':'<p class="m321-odds-note">Szanse dotyczą każdego przedmiotu osobno.</p>')+
 `<div class="m321-delivery-meta"><strong data-u17-delivery="${end}">${shopClock17(end)}</strong><span>Saldo <strong>${fmt17(state.credits)} kr.</strong></span></div>`+merchantDeliveryNote321(id,m)+
 (m.level<5?`<div class="m321-next"><strong>Następny poziom · ${m.level+1}/5</strong>${merchantStockRowsHtml321(id,m.level+1)}<p class="small muted">Aktualna dostawa pozostaje bez zmian.</p></div>`:'');
}
document.addEventListener('keydown',e=>{
 if(e.target.matches?.('[data-companion-preview]:not(button)')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
});
function ashenMerchantView(){
 const shops=ashenMerchantState(),id=ashenMerchantSelected,cfg=ASHEN_MERCHANTS[id],m=ashenMerchantOffer(id);
 const tabs=Object.entries(ASHEN_MERCHANTS).map(([k,v])=>'<button type="button" class="ashen-merchant-tab '+(k===id?'active':'')+'" aria-pressed="'+(k===id)+'" data-merchant-select="'+k+'"><img src="./assets/merchants-v1/'+merchantArtFiles[k][shops[k].level-1]+'" alt=""><span>'+escape(v.name)+'</span><small>Poziom '+shops[k].level+' / 5</small></button>').join('');
 const visibleOffers=merchantVisibleOffers321(id,m);
 const offers=visibleOffers.map(o=>{
  const label=o.type==='material'?materialLabels[o.id]+' × '+o.quantity:item(o.id)?.name||o.id;
  const materialArts={scrap:'scrap',czesci:'parts',tworzywo:'chemicals',elektronika:'electronics',tkanina:'fabric',skora:'leather',food:'food',water:'water',medical:'medical'};
  const art=o.type==='material'?'./assets/storage-v3/'+materialArts[o.id]+'.webp':null;
  const preview=o.type==='equipment'?ashenMerchantPreviewInstance(id,o.key):null;
  const thumb=preview?itemIcon(preview):art?'<div class="ashen-merchant-thumb"><img src="'+escape(art)+'" alt="" loading="lazy" decoding="async"></div>':'';
  const traits=merchantTraits321(preview);
  const stamp=' data-merchant-stamp="'+escape(merchantOfferStamp32(id,m,o))+'"';
  const viewAttrs=preview&&!o.sold?' data-merchant-view="'+id+':'+o.key+'"'+stamp+' title="Pokaż parametry i porównaj" aria-label="Podgląd: '+escape(label)+'"':'';
  const locked=preview&&zone255EquipmentLocked();
  return '<div class="ashen-merchant-offer'+(o.sold?' m32-sold':'')+'"><div class="ashen-merchant-offer-info">'+(viewAttrs?'<button type="button" class="ashen-merchant-offer-image"'+viewAttrs+'>'+thumb+'</button>':thumb)+'<div class="ashen-merchant-offer-desc">'+(viewAttrs?'<button type="button" class="ashen-merchant-offer-title"'+viewAttrs+'>'+ashenV74RichItemName(preview)+'</button>':'<strong>'+ (preview?ashenV74RichItemName(preview):escape(label))+'</strong>')+(preview?(traits?'<div class="m321-traits">'+traits+'</div>':''):'<small>Masz '+fmt17(o.id==='scrap'?state.scrap:state.materials[o.id]||0)+' · '+fmt17(o.price/o.quantity)+' kr./szt.</small>')+'</div></div><div class="ashen-merchant-offer-actions"><button type="button" data-merchant-buy="'+id+':'+o.key+'"'+stamp+' '+(o.sold||locked||state.credits<o.price?'disabled':'')+'>'+(o.sold?'Kupione':locked?'Blokada sprzętu':(state.credits<o.price?'Brakuje '+fmt17(o.price-state.credits):'Kup · '+fmt17(o.price))+' kr.')+'</button></div></div>';
 }).join('');
 const previewLevel=m.level;


 const selectedArt=merchantArtFiles[id]?.[previewLevel-1]||null;
 const previewArt=selectedArt?'<img class="ashen-merchant-scene-photo" alt="" src="./assets/merchants-v1/'+selectedArt+'?v=broker-five-20261212" decoding="async">':'<div class="ashen-merchant-no-art">Ilustracja poziomu '+previewLevel+' w przygotowaniu</div>';
 const cost=m.level<5?cfg.cost[m.level]:0,scrap=Math.round(cost*.16);
 return section('Handlarze Pustkowi', '<div class="ashen-merchant-page m32"><header class="m32-header"><h2>Handlarze Pustkowi</h2><p>Każdą placówkę rozwijasz osobno. Najcenniejsze wyposażenie znajdziesz na wyprawach.</p></header><div class="ashen-merchant-tabs">'+tabs+'</div><div class="ashen-merchant-shop"><div class="ashen-merchant-scene merchant-'+id+' level-'+previewLevel+'">'+previewArt+'<div class="ashen-merchant-scene-caption"><h3>'+escape(cfg.name)+'</h3><p>'+escape(cfg.subtitle)+'</p></div></div><div class="ashen-merchant-development"><div class="ashen-merchant-development-head"><strong>Rozwój placówki</strong><span>POZIOM '+m.level+' / 5</span></div><div class="ashen-merchant-levels">'+Array.from({length:5},(_,i)=>'<span class="'+(i<m.level?'filled':'')+'"></span>').join('')+'</div>'+shopInfo17(id,m)+(m.level<5?'<button class="primary" data-merchant-upgrade="'+id+'" '+(state.credits<cost||state.scrap<scrap?'disabled':'')+'>Rozbuduj · '+cost.toLocaleString('pl-PL')+' kredytów + '+scrap+' złomu</button>':'')+'</div><div class="ashen-merchant-stock"><div class="m32-stock-head"><h3>Aktualna oferta · '+visibleOffers.filter(o=>!o.sold).length+' / '+visibleOffers.length+' dostępnych</h3><button type="button" data-merchant-refresh title="Odświeżenie widoku nie losuje towarów ponownie ani nie kosztuje kredytów.">Odśwież widok</button></div><p class="small muted">'+(id==='broker'?'Nowa oferta co 72 godziny.':'Nowa oferta codziennie.')+' Każdy towar można kupić raz w danej rotacji. Odświeżenie widoku nie losuje towarów ponownie w tej samej rotacji.</p>'+ (offers||'<p>Brak dostępnych pozycji w tej dostawie.</p>')+'</div></div></div>');
}

function storage(){
 const storageLevel=roomLevel('storage'), salvageBonus=(storageLevel-1)*10;
 const resources=[
  {id:'scrap',label:'Złom',source:'./assets/storage-v3/scrap.webp',fallback:'./assets/ui/resources/scrap.webp',group:'technical'},
  {id:'czesci',label:'Części mechaniczne',source:'./assets/storage-v3/parts.webp',fallback:'./assets/ui/resources/parts.webp',group:'technical'},
  {id:'tworzywo',label:'Chemikalia',source:'./assets/storage-v3/chemicals.webp',fallback:'./assets/ui/resources/polymer.webp',group:'technical'},
  {id:'elektronika',label:'Elektronika',source:'./assets/storage-v3/electronics.webp',fallback:'./assets/ui/resources/electronics.webp',group:'technical'},
  {id:'tkanina',label:'Tkanina',source:'./assets/storage-v3/fabric.webp',fallback:'./assets/ui/resources/fabric.webp',group:'utility'},
  {id:'skora',label:'Skóra',source:'./assets/storage-v3/leather.webp',fallback:'./assets/ui/resources/leather.webp',group:'utility'},
  {id:'food',label:'Żywność',source:'./assets/storage-v3/food.webp',fallback:'./assets/ui/resources/food.webp',group:'survival'},
  {id:'water',label:'Czysta woda',source:'./assets/storage-v3/water.webp',fallback:'./assets/ui/resources/water.webp',group:'survival'},
  {id:'medical',label:'Zaopatrzenie medyczne',source:'./assets/storage-v3/medical.webp',fallback:'./assets/ui/resources/medical.webp',group:'survival'}
 ];
 const special=[
  {id:'cores',label:'Rdzenie technologiczne',source:'./assets/storage-v3/core.webp',fallback:'./assets/ui/resources/cores.webp',value:state.cores||0,note:'Do zaawansowanych ulepszeń wyposażenia.'},
  {id:'schematics',label:'Schematy przedwojenne',source:'./assets/storage-v3/schematics.webp',fallback:'./assets/ui/resources/schematics.webp',value:state.schematics||0,note:'Do przyszłych receptur tworzenia wyposażenia. Obecnie niewykorzystywane.'}
 ];
 const fmt=n=>Number(n||0).toLocaleString('pl-PL');
 const card=(x,isSpecial=false)=>`<article class="s31-card s31-frame${isSpecial?' s31-special-card':''}" data-storage-resource="${x.id}"><div class="s31-art"><img loading="lazy" decoding="async" src="${x.source}" data-storage-fallback="${x.fallback}" alt=""></div><div class="s31-copy"><h4>${escape(x.label)}</h4><strong class="s31-number">${fmt(isSpecial?x.value:getStock(x.id))}</strong>${isSpecial?'<p>'+escape(x.note)+'</p>':''}</div></article>`;
 const group=(id,title,entries,isSpecial=false)=>`<section class="s31-group" aria-labelledby="s31-${id}"><div class="s31-group-head"><h3 id="s31-${id}">${title}</h3>${id==='materials'&&tutorialPageAllowed('workshop')?'<button type="button" class="s31-workshop-link" data-page="workshop">Przejdź do Warsztatu</button>':''}</div><div class="s31-grid${isSpecial?' s31-grid-special':''}">${entries.map(x=>card(x,isSpecial)).join('')}</div></section>`;
 const stock=Array.isArray(state.artifactStock)?state.artifactStock:[],artifactFree=stock.filter(x=>!x.socketItemUid).length;
 return section('Magazyn Schronu 17',`
 <div class="ashen-storage-v1 s31">
  <div class="s31-header-wrap">
   <header class="s31-hero s31-frame">
    <img class="s31-header-art" src="./assets/bunker/rooms/storage-level${storageLevel}.webp" alt="">
    <div class="s31-hero-copy"><h2>Magazyn Schronu 17</h2><p>Poziom ${storageLevel}/5 · Odzysk materiałów <strong>+${salvageBonus}%</strong></p></div>
   </header>
   <details class="s31-help"><summary aria-label="Informacje o magazynie" title="Informacje o magazynie">i</summary><div class="s31-help-body s31-frame"><h3>Magazyn i odzysk</h3><p>Poziom magazynu w Kryjówce zwiększa ilość materiałów otrzymywanych za rozkładanie przedmiotów. Aktualna premia: <strong>+${salvageBonus}%</strong>.</p><p>Sprzedaż daje kredyty, a rozkładanie materiały zależne od kategorii i jakości przedmiotu. Obie czynności wykonujesz w Ekwipunku. Założone i zabezpieczone przedmioty podlegają ograniczeniom.</p><h3>Artefakty</h3><p>Posiadane: wszystkie egzemplarze. Osadzone: także w niezałożonym sprzęcie. Wolne: bez przypisanego przedmiotu. Rezonans liczy tylko artefakty osadzone w aktualnie założonym wyposażeniu.</p></div></details>
  </div>
  ${group('special','Zasoby specjalne',special,true)}
  ${group('materials','Materiały',resources.filter(x=>x.group!=='survival'))}
  ${group('survival','Zasoby bytowe',resources.filter(x=>x.group==='survival'))}
  <section class="s31-artifacts s31-frame" aria-label="Magazyn artefaktów">
   <div class="s31-artifact-heading"><img src="./assets/storage-v2/storage-artifact.webp" data-storage-fallback="./assets/ui/resources/cores.webp" alt=""><h3>Artefakty</h3></div>
   <div class="s31-counts"><span title="Wszystkie posiadane egzemplarze artefaktów.">Posiadane <strong>${stock.length}</strong></span><span title="Artefakty osadzone w przedmiotach, także tych niezałożonych.">Osadzone <strong>${stock.length-artifactFree}</strong></span><span title="Artefakty nieosadzone w żadnym przedmiocie.">Wolne <strong>${artifactFree}</strong></span></div>
   <button type="button" class="s31-artifact-link" data-storage-artifacts31>Przeglądaj artefakty</button>
  </section>
 </div>`);
}
function storageOpenArtifacts31(){
 if(page!=='storage'||!state.created||state.storyOrigin&&!state.storyIntroSeen||!tutorialPageAllowed('inventory'))return;
 arenaReportOpen=null;ashenTourDeferred=null;
 setPage('inventory');
 if(page!=='inventory')return;
 invGroup='artifacts';invFilter='artifacts-all';inventoryQuality=inventoryFamily='all';inventorySearchQuery='';inventoryStatusFilter='all';inventoryPreSelectionView=null;inventoryPage=1;inventoryCriteria='';
 message='';render();
 if(!tutorialActive())document.querySelector('.inventory-controls-panel')?.scrollIntoView({block:'start'});
}

// Wersja 0.1.13: warsztat bez ryzyka porażki, koszt każdej kolejnej operacji rośnie.
const WORKSHOP_COST=[
 {credits:100,base:10,special:3,cores:0},
 {credits:250,base:25,special:7,cores:0},
 {credits:600,base:55,special:15,cores:1},
 {credits:1400,base:110,special:30,cores:2},
 {credits:3000,base:210,special:60,cores:3}
];
function workshopCanUpgrade29(inst){return !!statsOf(inst)&&def(inst)?.slot!=='material'&&(Number(inst.upgrade)||0)<roomLevel('workshop');}
function upgradeRecipe(inst,discountPct=workshopDiscount29()){
 const o=statsOf(inst);if(!o||o.slot==='material')return null;
 const lvl=Number(inst.upgrade)||0;if(!Number.isInteger(lvl)||lvl<0||lvl>=5)return null;
 const cfg=WORKSHOP_COST[lvl],mul=1+Math.min(4,Math.max(0,Number(inst.rarity)||0))*.35;
 const materials={};
 const add=(key,value)=>{materials[key]=(materials[key]||0)+Math.ceil(value*mul)};
 const d=def(inst),fam=materialFamily(d);
 if(fam==='gun'){add('scrap',cfg.base);add('czesci',cfg.special)}
 else if(fam==='melee'){add('scrap',cfg.base);add('czesci',Math.max(1,Math.ceil(cfg.special*.5)))}
 else if(fam==='cloth'){add('tkanina',cfg.base);add('skora',Math.max(1,Math.ceil(cfg.special*.5)))}
 else if(fam==='leather'){add('skora',cfg.base);add('tkanina',cfg.special)}
 else if(fam==='metalarmor'){add('scrap',cfg.base);add('tworzywo',cfg.special)}
 else if(fam==='electronics'){add('elektronika',cfg.base);add('tworzywo',cfg.special)}
 else {add('tworzywo',cfg.base);add('elektronika',cfg.special)}
 const discount=1-discountPct/100;
 for(const key of Object.keys(materials))materials[key]=Math.max(1,Math.ceil(materials[key]*discount));
 return {credits:Math.ceil(cfg.credits*mul*discount),materials,cores:cfg.cores,level:lvl+1};
}
function upgradeCanAfford(recipe){return !!recipe&&state.credits>=recipe.credits&&state.cores>=recipe.cores&&Object.entries(recipe.materials).every(([key,amount])=>getStock(key)>=amount)}

let workshopHelpOpen=false;
// Jakość pobieramy ze schematu danego przedmiotu (0.6 lub historycznego 0.5).
function workshopQualityLabel(inst){return window.Ashen060Quality.describe(inst).label;}
let workshopFilter={query:'',category:'all',rarity:'all',upgrade:'all',equipped:'all',afford:'all'};
let workshopPlanTarget29=5;
function workshopGroup(inst){
 const slot=statsOf(inst)?.slot||def(inst)?.slot;
 if(weaponSlot(slot))return 'weapon';
 if(['extra','extra2','extra3'].includes(slot))return 'accessory';
 if(['head','shirt','outer','hands','pants','boots'].includes(slot))return 'clothing';
 return /akcesori|naszyjnik|pierście|amulet/i.test(slotName(slot))?'accessory':'clothing';
}
function workshopSlots30(inst){return Object.entries(state.equip||{}).filter(([,uid])=>uid===inst.uid).map(([slot])=>slot);}
function workshopEquipped29(inst){return workshopSlots30(inst).length>0;}
function workshopSlotLabel30(inst){const slots=workshopSlots30(inst);return slots.length?slots.map(slotName).join(' / '):workshopGroup(inst)==='accessory'?'Akcesorium':slotName(statsOf(inst).slot);}
function workshopItemFacts30(inst){const o=statsOf(inst),base=weaponSlot(o.slot)?'Obrażenia '+o.min+'–'+o.max:'Pancerz '+(o.armor||0),sockets=Number(inst.socketCapacity)||0;return base+(sockets?' · Artefakty '+(inst.socketedArtifacts||[]).length+'/'+sockets:'');}
function workshopAvailable29(){
 const rank=i=>workshopCanUpgrade29(i)?(workshopEquipped29(i)?0:1):(workshopEquipped29(i)?2:3);
 return state.inventory.filter(x=>statsOf(x)&&def(x)?.slot!=='material').sort((a,b)=>rank(a)-rank(b)||(b.upgrade||0)-(a.upgrade||0));
}
function workshopMatches29(inst){
 const lv=Number(inst.upgrade)||0,f=workshopFilter,name=String(statsOf(inst)?.name||'').toLocaleLowerCase('pl-PL');
 return (!f.query.trim()||name.includes(f.query.trim().toLocaleLowerCase('pl-PL')))&&(f.category==='all'||workshopGroup(inst)===f.category)&&(f.rarity==='all'||workshopQualityLabel(inst)===f.rarity)&&(f.upgrade==='all'||(f.upgrade==='not-max'?workshopCanUpgrade29(inst):String(lv)===f.upgrade))&&(f.equipped==='all'||workshopEquipped29(inst))&&(!f.afford||f.afford==='all'||(workshopCanUpgrade29(inst)&&upgradeCanAfford(upgradeRecipe(inst))));
}
function workshopApplyFilters(){
 const root=document.querySelector('.ashen-workshop-v2');if(!root)return;
 let count=0,first=null,selectedVisible=false;
 for(const node of root.querySelectorAll('.work-item[data-workshop-uid]')){
  const inst=instance(node.dataset.workshopUid),match=!!inst&&workshopMatches29(inst);
  node.hidden=!match;if(match){count++;if(!first)first=inst.uid;if(inst.uid===workshopUid)selectedVisible=true;}
 }
 if(!selectedVisible)workshopUid=first;
 for(const node of root.querySelectorAll('.work-item[data-workshop-uid]')){
  const selected=node.dataset.workshopUid===workshopUid;
  node.classList.toggle('selected',selected);node.querySelector('[data-workshop-select]')?.setAttribute('aria-pressed',String(selected));
 }
 const counter=root.querySelector('[data-workshop-count]');if(counter)counter.textContent=count+' pasujących / '+root.querySelectorAll('.work-item[data-workshop-uid]').length+' przedmiotów';
 const empty=root.querySelector('[data-workshop-empty]');if(empty)empty.hidden=count!==0;
 const station=root.querySelector('[data-workshop-station-body]');if(station)station.innerHTML=workshopStation29(instance(workshopUid));
}
document.addEventListener('input',e=>{
 if(e.target?.id!=='ashen-workshop-query')return;
 workshopFilter.query=e.target.value;workshopApplyFilters();
});
document.addEventListener('change',e=>{
 if(e.target?.matches?.('[data-workshop-plan-target]')){
  const n=Number(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=5){workshopPlanTarget29=n;const box=document.querySelector('[data-workshop-plan-cost]');if(box)box.innerHTML=workshopPlanCost29(instance(workshopUid),n);}return;
 }
 const type=e.target?.dataset?.workshopFilter;
 if(!['category','rarity','upgrade','equipped','afford'].includes(type))return;
 workshopFilter[type]=e.target.value;workshopApplyFilters();
});
function workshopStatsPreview(cur,next){
 if(!cur||!next)return '';
 const rows=[];
 if(weaponSlot(cur.slot)){
  rows.push(['Obrażenia minimalne',cur.min,next.min]);
  rows.push(['Obrażenia maksymalne',cur.max,next.max]);
 }else{
  rows.push(['Pancerz',cur.armor||0,next.armor||0]);
 }
 return '<div class="workshop-stat-grid">'+rows.map(([name,from,to])=>'<div class="workshop-stat-row"><span>'+escape(name)+'</span><strong>'+from+' <span class="workshop-stat-arrow">→</span> <em>'+to+'</em></strong><small>+'+(to-from)+'</small></div>').join('')+'</div>';
}
function workshopCurrentStats(cur){
 if(!cur)return '';
 const rows=weaponSlot(cur.slot)?[['Obrażenia minimalne',cur.min],['Obrażenia maksymalne',cur.max]]:[['Pancerz',cur.armor||0]];
 return '<div class="workshop-preview-heading">Aktualne statystyki przedmiotu</div><div class="workshop-current-stats">'+rows.map(([name,value])=>'<div class="workshop-current-stat"><span>'+escape(name)+'</span><strong>'+Number(value||0).toLocaleString('pl-PL')+'</strong></div>').join('')+'</div>';
}
function workshopPlan29(inst,target,discountPct=workshopDiscount29()){
 if(!inst||!Number.isInteger(target)||target>5||target<1||target<=(Number(inst.upgrade)||0))return null;
 const sum={credits:0,cores:0,materials:{}};
 for(let level=Number(inst.upgrade)||0;level<target;level++){
  const step=upgradeRecipe({...inst,upgrade:level},discountPct);if(!step)return null;
  sum.credits+=step.credits;sum.cores+=step.cores;
  for(const [key,value] of Object.entries(step.materials))sum.materials[key]=(sum.materials[key]||0)+value;
 }
 return sum;
}
function workshopCosts29(cost,original=cost){
 if(!cost)return '';
 const icons={credits:'credits',cores:'cores',scrap:'scrap',tkanina:'fabric',skora:'leather',tworzywo:'polymer',elektronika:'electronics',czesci:'parts'};
 const row=(key,name,need,owned,base)=>`<div class="work-cost ${owned>=need?'work-ok':'work-short'}"><span><img src="./assets/ui/resources/${icons[key]}.webp" alt="">${escape(name)}</span><strong>${base>need?`<del class="w30-old-cost">${Number(base).toLocaleString('pl-PL')}</del> `: ''}${Number(need).toLocaleString('pl-PL')} / ${Number(owned).toLocaleString('pl-PL')}</strong></div>`;
 return '<p class="small muted w29-cost-legend">Potrzeba / posiadasz · po zniżce '+workshopDiscount29()+'% (bez rdzeni)</p>'+row('credits','Kredyty',cost.credits,state.credits,original.credits)+Object.entries(cost.materials).map(([k,v])=>row(k,materialLabels[k],v,getStock(k),original.materials[k])).join('')+(cost.cores?row('cores','Rdzenie technologiczne',cost.cores,state.cores):'');
}
function workshopPlanCost29(inst,target){
 if(roomLevel('workshop')<3)return '';
 const cost=workshopPlan29(inst,target);if(!cost)return '';
 const cur=statsOf(inst),goal=statsOf({...inst,upgrade:target});
 const preview=cur&&goal?`<div class="w291-plan-stats"><div class="workshop-preview-heading">Statystyki po ulepszeniu do +${target}</div>${workshopStatsPreview(cur,goal)}</div>`:'';
 return preview+workshopCosts29(cost,workshopPlan29(inst,target,0))+`<p class="small ${upgradeCanAfford(cost)?'good':'muted'}">${upgradeCanAfford(cost)?'Masz wszystkie wymagane zasoby.':'Brakuje wymaganych zasobów.'}</p>${target>roomLevel('workshop')?'<p class="small muted">Cel wymaga rozbudowy Warsztatu. Szacunek używa obecnej zniżki; nie obejmuje kosztu rozbudowy.</p>':''}${target<=roomLevel('workshop')?`<button type="button" class="primary workshop-upgrade-button" data-workshop-upgrade="${escape(inst.uid)}" data-workshop-target="${target}" ${upgradeCanAfford(cost)&&!zone255EquipmentLocked()?'':'disabled'}>Ulepsz do +${target} · 100% sukcesu</button>`:''}`;
}
function workshopPlanPanel29(inst){
 const lv=Number(inst.upgrade)||0;if(roomLevel('workshop')<3||lv>=5)return '';
 const target=Math.max(lv+1,Math.min(5,workshopPlanTarget29));
 return `<div class="w29-plan"><h4>Plan ulepszeń</h4><label>Cel <select data-workshop-plan-target>${Array.from({length:5-lv},(_,i)=>lv+i+1).map(n=>`<option value="${n}" ${n===target?'selected':''}>+${n}</option>`).join('')}</select></label><div data-workshop-plan-cost>${workshopPlanCost29(inst,target)}</div><p class="small muted">Koszt wszystkich etapów. Zakup wymaga potwierdzenia.</p></div>`;
}
function workshopStation29(current){
 const cur=statsOf(current);if(!current||!cur)return '<p class="muted">Wybierz przedmiot z listy.</p>';
 const lv=Number(current.upgrade)||0,cost=upgradeRecipe(current),allowed=workshopCanUpgrade29(current),locked=zone255EquipmentLocked();
 const next=cost?statsOf({...current,upgrade:cost.level}):null;
 const details=`<div class="work-selected"><button type="button" class="item-view-icon" data-item-open="${escape(current.uid)}" aria-label="Otwórz opis">${itemIcon(current)}</button><div><button type="button" class="item-view-name" data-item-open="${escape(current.uid)}" style="color:${rarity(current).color}">${ashenV74RichItemName(current)}</button>${ashenV74LuckTag(current)}<div class="muted small">Aktualnie: +${lv} / +5${workshopEquipped29(current)?' · '+escape(workshopSlotLabel30(current)):''}</div></div></div>`;
 if(!cost)return details+workshopCurrentStats(cur)+'<div class="notice workshop-max-notice">Maksymalny poziom ulepszenia +5 — przedmiot jest gotowy.</div>';
 const afford=upgradeCanAfford(cost),status=!allowed?'Rozbuduj Warsztat do poziomu '+cost.level+'/5.':locked?'Wyposażenie jest obecnie zablokowane.':afford?'Masz wszystkie wymagane zasoby.':'Brakuje wymaganych zasobów.';
 return details+`<div class="workshop-preview-heading">Zmiana statystyk po ulepszeniu do +${cost.level}</div>${workshopStatsPreview(cur,next)}<p class="small muted">Jakość, prefiksy, sufiksy, gniazda, progi zestawów i rezonans pozostają bez zmian.</p><div class="work-need"><h4>Koszt ulepszenia</h4>${workshopCosts29(cost,upgradeRecipe(current,0))}</div><p class="small ${allowed&&afford&&!locked?'good':'muted'}">${status}</p>${!allowed?'<button type="button" class="ashen-graphic-inventory-button" data-workshop-bunker>Rozbuduj Warsztat</button>':''}<button type="button" class="primary workshop-upgrade-button" data-workshop-upgrade="${escape(current.uid)}" ${allowed&&afford&&!locked?'':'disabled'}>Ulepsz do +${cost.level} · 100% sukcesu</button>${workshopPlanPanel29(current)}`;
}
function workshop(){
 const available=workshopAvailable29(),matched=available.filter(workshopMatches29);
 if(!matched.some(x=>x.uid===workshopUid))workshopUid=matched[0]?.uid||null;
 const level=roomLevel('workshop'),discount=workshopDiscount29();
 const sel=(key,choices)=>`<select aria-label="Filtr: ${key}" data-workshop-filter="${key}">${choices.map(([value,label])=>`<option value="${value}" ${workshopFilter[key]===value?'selected':''}>${label}</option>`).join('')}</select>`;
 const filterUi=`<div class="workshop-filters"><label class="workshop-search-label" for="ashen-workshop-query">Szukaj przedmiotu<input id="ashen-workshop-query" type="search" value="${escape(workshopFilter.query)}" placeholder="Nazwa przedmiotu…" autocomplete="off"></label><div class="workshop-filter-row">${sel('category',[['all','Wszystkie typy'],['weapon','Broń'],['clothing','Odzież i pancerze'],['accessory','Akcesoria']])}${sel('rarity',[['all','Każda jakość'],...window.Ashen060Quality.NEW.map(label=>[label,label])])}${sel('upgrade',[['all','Każde ulepszenie'],['not-max','Możliwe do ulepszenia'],...Array.from({length:6},(_,n)=>[String(n),'+'+n])])}${sel('equipped',[['all','Cały ekwipunek'],['equipped','Założone']])}${sel('afford',[['all','Dowolny koszt'],['yes','Stać mnie na ulepszenie']])}</div><p class="small muted" data-workshop-count aria-live="polite">${matched.length} pasujących / ${available.length} przedmiotów</p></div>`;
 const visible=new Set(matched.map(x=>x.uid));
 const list=available.map(inst=>`<div class="work-item ${inst.uid===workshopUid?'selected':''}" data-workshop-uid="${escape(inst.uid)}" ${visible.has(inst.uid)?'':'hidden'}><button type="button" class="item-view-icon" data-item-open="${escape(inst.uid)}" aria-label="Otwórz opis: ${escape(statsOf(inst).name)}">${itemIcon(inst,'sm')}</button><button type="button" class="w29-select" data-workshop-select="${escape(inst.uid)}" aria-pressed="${inst.uid===workshopUid}"><span class="grow"><strong style="color:${rarity(inst).color}">${ashenV74RichItemName(inst)}</strong>${ashenV74LuckTag(inst)}<small>${escape(workshopSlotLabel30(inst))} · ${escape(workshopItemFacts30(inst))}</small></span><span class="w30-item-status">${workshopEquipped29(inst)?'<small class="w30-equipped">Założony</small>':''}<span class="workshop-upgrade-pill">+${Number(inst.upgrade)||0}</span></span></button></div>`).join('');
 const help=workshopHelpOpen?'<div class="workshop-help-overlay" data-workshop-help-close-overlay><div class="workshop-help-modal" role="dialog" aria-modal="true" aria-label="Zasady ulepszania"><div class="workshop-help-head"><h3>Zasady ulepszania</h3><button data-workshop-help-close type="button" aria-label="Zamknij opis">✕</button></div><p>Każde ulepszenie jest skuteczne. Poziom Warsztatu ogranicza nowe ulepszenia do +1…+5; wcześniej ulepszone przedmioty pozostają bez zmian. Jakość przedmiotu nie zmienia się.</p><p>Koszty zależą od rodzaju, jakości i bieżącego ulepszenia przedmiotu. Etapy +3, +4 i +5 wymagają 1, 2 i 3 rdzeni technologicznych.</p><p>Zniżki na kredyty i materiały: 2%, 5%, 10%, 15%, 20%. Nie obejmują rdzeni. Od poziomu 3 dostępny jest plan kosztów i zakup wszystkich etapów do rzeczywistego limitu Warsztatu.</p><button class="primary" data-workshop-help-close type="button">Zamknij</button></div></div>':'';
 return `<section class="section ashen-workshop-v2 w29"><header class="panel workshop-header w29-header" ><img class="w29-header-art" src="./assets/bunker/rooms/workshop-level${level}.webp?v=warsztat-nowa-seria-20261210" alt=""><div><h2>Warsztat Wędrowca</h2><p>Poziom ${level}/5 · Ulepszanie do +${level} · Zniżka ${discount}%</p></div><button type="button" class="workshop-info-button" data-workshop-help-open aria-label="Otwórz zasady ulepszania" title="Zasady ulepszania">i</button></header><div class="work-layout"><div class="panel workshop-catalog"><h3>Wybierz przedmiot</h3>${filterUi}<div class="work-list" data-workshop-list>${list}</div><p data-workshop-empty class="small muted" ${matched.length?'hidden':''}>Brak przedmiotów spełniających filtry.</p></div><div class="panel workshop-station"><h3>Stanowisko ulepszeń</h3><div data-workshop-station-body>${workshopStation29(instance(workshopUid))}</div></div></div><div class="workshop-foot">${state.workshopTestGranted?'':'<button data-action="workshop-test">Odbierz pakiet testowy</button>'}</div>${help}</section>`;
}
function applyUpgrade(uid,target=null){
 if(zone255EquipmentLocked()){message='Nie można ulepszać przedmiotów podczas blokady wyposażenia.';render();return;}
 const inst=instance(uid),start=Number(inst?.upgrade)||0,goal=target===null?start+1:Number(target);
 const recipe=target===null?upgradeRecipe(inst):roomLevel('workshop')>=3&&goal<=roomLevel('workshop')?workshopPlan29(inst,goal):null;
 if(!inst||!recipe){message='Ten przedmiot nie może być dalej ulepszany.';render();return;}
 if(!workshopCanUpgrade29(inst)||goal>roomLevel('workshop')){message='Rozbuduj Warsztat do poziomu '+goal+'/5.';render();return;}
 if(!upgradeCanAfford(recipe)){message='Nie masz wystarczających zasobów na to ulepszenie.';render();return;}
 const name=statsOf(inst).name;
 if(!confirm(`Ulepszyć ${name} do +${goal}?\nKoszt: ${recipe.credits} kredytów, ${Object.entries(recipe.materials).map(([k,v])=>v+' × '+materialLabels[k]).join(', ')}${recipe.cores?', '+recipe.cores+' × rdzeń technologiczny':''}.\nSukces gwarantowany.`))return;
 const recheck=target===null?upgradeRecipe(instance(uid)):workshopPlan29(instance(uid),goal);
 if(zone255EquipmentLocked()||instance(uid)!==inst||Number(inst.upgrade)!==start||!workshopCanUpgrade29(inst)||goal>roomLevel('workshop')||(target!==null&&roomLevel('workshop')<3)||JSON.stringify(recheck)!==JSON.stringify(recipe)||!upgradeCanAfford(recipe)){message='Warunki ulepszenia uległy zmianie. Sprawdź koszt ponownie.';render();return;}
 state.credits-=recipe.credits;state.cores-=recipe.cores;
 for(const [key,amount] of Object.entries(recipe.materials)){if(key==='scrap')state.scrap-=amount;else state.materials[key]-=amount;}
 inst.upgrade=goal;workshopUid=uid;
 message='Ulepszono: '+statsOf(inst).name+'. Operacja zakończona sukcesem.';if(save()===false){state.credits+=recipe.credits;state.cores+=recipe.cores;for(const [key,amount] of Object.entries(recipe.materials)){if(key==='scrap')state.scrap+=amount;else state.materials[key]+=amount;}inst.upgrade=start;message='Nie zapisano ulepszenia. Koszty cofnięte; sprawdź miejsce na zapis.';}render();
}
function grantWorkshopTest(){
 if(state.workshopTestGranted)return;
 if(!confirm('Odebrać JEDNORAZOWY pakiet testowy? Doda 25 000 kredytów, 500 złomu, po 500 pozostałych surowców i 12 rdzeni technologicznych do bieżącego zapisu.'))return;
 state.credits+=25000;state.scrap+=500;for(const key of ['tkanina','skora','tworzywo','elektronika','czesci'])state.materials[key]+=500;state.cores+=12;state.workshopTestGranted=true;
 message='Dodano pakiet testowy warsztatu.';save();render();
}
function grantFactionTestPack(){
 if(state.factionTestPackGranted)return;
 if(!confirm('TESTY FRAKCJI: dodać JEDNORAZOWO do tej postaci 50 000 złomu, 20 000 każdego z pozostałych 8 materiałów, 100 000 kredytów, 100 rdzeni i 100 schematów?\n\nZasoby trafią tylko do prywatnego Magazynu. Do frakcji wpłacasz je oddzielnie.'))return;
 if(!state.materials||typeof state.materials!=='object')state.materials={};
 state.scrap=Math.max(0,Number(state.scrap)||0)+50000;
 for(const key of ['tkanina','skora','tworzywo','elektronika','czesci','food','water','medical'])state.materials[key]=Math.max(0,Number(state.materials[key])||0)+20000;
 state.credits=Math.max(0,Number(state.credits)||0)+100000;
 state.cores=Math.max(0,Number(state.cores)||0)+100;
 state.schematics=Math.max(0,Number(state.schematics)||0)+100;
 state.factionTestPackGranted=true;
 message='Dodano dużą paczkę testową do prywatnego Magazynu.';
 save();render();
}
function compareMetrics(chosen,current){
 const rows=[['Obrażenia min.',chosen?.min||0,current?.min||0],['Obrażenia maks.',chosen?.max||0,current?.max||0],['Pancerz',chosen?.armor||0,current?.armor||0],['Szansa krytyka (p.p.)',chosen?.critPp||0,current?.critPp||0],...Object.entries(attrNames).map(([k,n])=>[n,chosen?.bonus?.[k]||0,current?.bonus?.[k]||0])];
 return `<div class="comparison"><div class="small muted">Porównanie względem wyposażonego przedmiotu (zielony = lepiej, czerwony = gorzej):</div>${rows.filter(([,v,old])=>v!==0||old!==0).map(([name,v,old])=>{const delta=v-old;return `<div class="compare-row"><span>${escape(name)}</span><span>${old} → ${v} <strong class="${delta>0?'good':delta<0?'bad':'muted'}">(${delta>0?'+':''}${delta})</strong></span></div>`}).join('')||'<p class="small muted">Brak różnic w atrybutach bojowych.</p>'}</div>`;
}
const INVENTORY_SORTS=[
 ['rarity-desc','Rzadkość: najlepsze na górze'],
 ['equipped-first','Założone przedmioty na górze'],
 ['rarity-asc','Rzadkość: zwykłe na górze'],
 ['power-desc','Siła / pancerz: malejąco'],
 ['power-asc','Siła / pancerz: rosnąco'],
 ['sockets-desc','Gniazda artefaktów: najwięcej'],
 ['name','Nazwa: A–Z'],
 ['newest','Ostatnio zdobyte'],
 ['oldest','Najdawniej zdobyte']
];
function inventorySortEntries(rows){
 const mode=INVENTORY_SORTS.some(([key])=>key===state.inventorySort)?state.inventorySort:'rarity-desc';
 const power=row=>row.o.slot==='hand1'||row.o.slot==='hand2'?(row.o.max||0):(row.o.armor||0);
 return rows.map((row,index)=>({...row,originalIndex:index})).sort((a,b)=>{
  if(mode==='equipped-first'){const worn=new Set(Object.values(state.equip).filter(Boolean));return Number(worn.has(b.inst.uid))-Number(worn.has(a.inst.uid))||window.Ashen060QualityBridge.ranking(b.inst,window.Ashen060Quality)-window.Ashen060QualityBridge.ranking(a.inst,window.Ashen060Quality)||a.originalIndex-b.originalIndex;}
  if(mode==='newest')return b.originalIndex-a.originalIndex;
  if(mode==='oldest')return a.originalIndex-b.originalIndex;
  if(mode==='name')return a.o.name.localeCompare(b.o.name,'pl')||a.originalIndex-b.originalIndex;
  if(mode==='sockets-desc')return (b.inst.socketCapacity||0)-(a.inst.socketCapacity||0)||window.Ashen060QualityBridge.ranking(b.inst,window.Ashen060Quality)-window.Ashen060QualityBridge.ranking(a.inst,window.Ashen060Quality)||a.originalIndex-b.originalIndex;
  if(mode==='power-desc')return power(b)-power(a)||window.Ashen060QualityBridge.ranking(b.inst,window.Ashen060Quality)-window.Ashen060QualityBridge.ranking(a.inst,window.Ashen060Quality)||a.originalIndex-b.originalIndex;
  if(mode==='power-asc')return power(a)-power(b)||window.Ashen060QualityBridge.ranking(b.inst,window.Ashen060Quality)-window.Ashen060QualityBridge.ranking(a.inst,window.Ashen060Quality)||a.originalIndex-b.originalIndex;
  const rarityDelta=window.Ashen060QualityBridge.ranking(b.inst,window.Ashen060Quality)-window.Ashen060QualityBridge.ranking(a.inst,window.Ashen060Quality);
  const rarityCompare=mode==='rarity-asc'?-rarityDelta:rarityDelta;
  return rarityCompare||(Number(b.inst.upgrade)||0)-(Number(a.inst.upgrade)||0)||power(b)-power(a)||a.o.name.localeCompare(b.o.name,'pl')||a.originalIndex-b.originalIndex;
 });
}

function inventoryAttackSeries(attacks){
 const hands=new Map();
 for(const hit of attacks){
  if(!hands.has(hit.hand))hands.set(hit.hand,{weapon:hit.weapon,hits:[],low:0,high:0});
  const group=hands.get(hit.hand);
  group.hits.push(hit);
  group.low+=hit.low;
  group.high+=hit.high;
 }
 return Array.from(hands,([hand,{weapon,hits,low,high}],index)=>{
  const label=!instance(state.equip[hand])?'Broń domyślna':weapon.slot==='hand2'?'Obie ręce':hand==='right'?'Prawa ręka':'Lewa ręka';
  const power=Math.round(hits[0].power*100);
  const extra=hits.filter(hit=>hit.extra).length;
  return `<section class="series214">
   <small>${label}${index===0&&hands.size>1?' · broń główna':''} · ${power}% mocy</small>
   <b>${escape(weapon.name)}</b>
   <div><span>${attackCountText(hits.length)}${extra?' (w tym '+extra+' dod.)':''}</span><strong>${low}–${high}</strong></div>
  </section>`;
 }).join('');
}
function inventorySummaryPanels(){
 const combat=pveCombatSummary();
 const sets=setEngineEffects().active;
 const lines=[
  ['PŻ maks.',combat.hp,2],
  ['Pancerz',combat.armor,3],
  ['Uniki',combat.dodge.toFixed(1).replace('.',',')+' pkt',4],
  ['Inicjatywa',`${combat.stats.initiative+1}–${combat.stats.initiative+20}`,6],
  ['Celność',combat.accuracy.toFixed(1).replace('.',',')+' pkt',5],
  ['Ataki na rundę',combat.attacks,0],
  ['Szansa na krytyk',critText(combat.crit),7],
  ['Obrażenia krytyczne',multiplierText(combat.critMultiplier),1]
 ].map(([label,val,icon])=>`<div class="inventory-metric"><i aria-hidden="true" class="combat18 c${icon}"></i><span>${label}</span><strong>${val}</strong></div>`).join('');
 return `<aside class="inventory-summary-stack ashen-v37-summary">
  <section class="inventory-summary-card inventory-overview-card ashen-v94-combat-frame combat214">
   <div class="inventory-summary-head"><div><span class="tag">PODSUMOWANIE BOJOWE · PvE</span><h3>Stan ocalałego</h3></div></div>
   <div class="inventory-metric-grid">${lines}</div>
   <div class="inventory-damage-highlight"><span>Obrażenia na rundę</span><strong>${combat.range.low}–${combat.range.high}</strong>
    ${inventoryAttackSeries(combat.attackRanges)}
    <small>Jeśli każdy atak trafi, przed uwzględnieniem pancerza i krytyków. Celność i krytyki dotyczą broni głównej.</small>
    <details class="ashen-damage-breakdown"><summary>Poszczególne ataki</summary>${combat.attackRanges.map((at,i)=>`<div><span>${i+1}. ${at.weapon.slot==='hand2'?'Obie ręce':at.hand==='right'?'Prawa ręka':'Lewa ręka'}${at.extra?' · dodatkowy':''}</span><strong>${at.low}–${at.high}</strong></div>`).join('')}</details>
   </div>
   <div class="ashen-v37-set-status"><span>Aktywne zestawy (${sets.length})</span>${sets.map(x=>`<strong>${escape(x.name)} · ${x.count}/${x.category==='clothing'?6:3}</strong>`).join('')}<button type="button" data-page="character">Szczegóły premii w Postaci</button></div>
  </section>
 </aside>`;
}
function itemNumbers217(o){
 if(o.slot==='material')return '<div class="numbers217">Surowiec</div>';
 if(weaponSlot(o.slot)){
  const base=o.approvedPvEAttacks||o.baseAttacks||1;
  const extra=o.slot==='hand1'?Math.min(3,Math.max(0,Math.floor(o.extraAttacks||0))):0;
  return `<div class="numbers217"><span>Obrażenia <b>${o.min}–${o.max}</b></span><small>Ataki PvE <b>${base}${extra?' + '+extra:''}</b></small></div>`;
 }
 const bonuses=bonusText(Object.fromEntries(Object.entries(o.bonus||{}).filter(([key])=>key!=='luck')));
 return `<div class="numbers217"><span>Pancerz <b>${o.armor||0}</b></span>${bonuses?`<small>${escape(bonuses)}</small>`:''}</div>`;
}
function inventoryItemCard(inst,o){

 const worn=Object.keys(state.equip).find(k=>state.equip[k]===inst.uid);
 const weapon=o.slot==='hand1';
 const rarityMeta=rarity(inst);
 const presetNames=inventoryPresetNames(inst.uid);
 const slotLabel=o.slot==='extra'?(worn?slotLabels[worn]:'Akcesorium'):slotName(o.slot);
 const sockets=artifactSocketVisuals(inst),affixes=itemAffixBadges(o,def(inst),inst),luck=ashenV74LuckTag(inst);
 const reason=worn?'Przedmiot jest założony':inst.locked?'Przedmiot jest zabezpieczony':presetNames.length?'Zapisany w zestawie — '+presetNames.join(', '):'Zaznacz do operacji zbiorczej';
 const blocked=zone255EquipmentLocked()?'disabled':'';
 const quickAction=o.slot==='material'?'':worn?`<button type="button" class="ashen-v39-quick-button" data-unequip="${escape(worn)}" ${blocked}>Zdejmij</button>`:o.slot==='hand1'||o.slot==='extra'?`<button type="button" class="ashen-v39-quick-button primary" data-item-open="${escape(inst.uid)}">${weapon?'Wybierz rękę':'Wybierz slot'}</button>`:`<button type="button" class="ashen-v39-quick-button primary" data-equip="${escape(inst.uid)}" ${blocked}>Załóż</button>`;
 const buttons=o.slot==='material'?'':worn?`<span class="inventory-action-tag equipped">Założony</span><button ${blocked} data-unequip="${escape(worn)}">Zdejmij</button>`:weapon?`<button ${blocked} class="primary" data-equip="${escape(inst.uid)}" data-hand="right">Prawa ręka</button><button ${blocked} data-equip="${escape(inst.uid)}" data-hand="left">Lewa ręka</button>`:(o.slot==='extra'?['extra','extra2','extra3'].map((s,i)=>`<button ${blocked} class="${state.equip[s]?'':'primary'}" data-equip="${escape(inst.uid)}" data-extra-slot="${s}" title="${state.equip[s]?'Zastąpi aktualne akcesorium w tym slocie':'Wolny slot akcesorium'}">Slot ${i+1}${state.equip[s]?' ↺':''}</button>`).join(''):`<button ${blocked} class="primary" data-equip="${escape(inst.uid)}">Załóż</button>`);
 return `<article class="item inventory-premium-item row217 ashen-rarity-${Math.min(4,Math.max(0,Number(inst.rarity)||0))} ${bulkSelected.has(inst.uid)?'bulk-picked':''}" data-inventory-search-text="${escape(`${o.name} ${slotLabel} ${rarityMeta.name}`.toLocaleLowerCase('pl-PL'))}">
   <div class="inventory-premium-head">
      <label class="bulk-select inventory-bulk-marker" title="${escape(reason)}"><input type="checkbox" aria-label="${escape(reason+' · '+o.name)}" data-bulk-uid="${escape(inst.uid)}" ${bulkSelected.has(inst.uid)?'checked':''} ${eligibleForBulk(inst)?'':'disabled'}></label>
      <button class="item-view-icon inventory-premium-icon" data-item-open="${escape(inst.uid)}" aria-label="Otwórz opis: ${escape(o.name)}">${itemIcon(inst)}</button>
      <div class="inventory-premium-copy">
         <div class="inventory-premium-badges"><span class="inventory-slot-chip">${escape(slotLabel)}</span><span class="inventory-rarity-chip" style="--rarity:${rarityMeta.color}">${escape(rarityMeta.name)}</span>${worn?'<span class="inventory-action-tag equipped">Założony</span>':''}${inst.locked?'<span class="inventory-action-tag locked">Zabezpieczony</span>':''}${presetNames.length?`<span class="inventory-action-tag ashen-v41-preset-guard" title="${escape(presetNames.join(', '))}">W zestawie</span>`:''}</div>
         <button class="item-view-name inventory-premium-name" data-item-open="${escape(inst.uid)}" style="color:${rarityMeta.color}">${ashenV74RichItemName(inst)}</button>
         ${affixes||sockets||luck?`<div class="traits217">${affixes}${sockets}${luck}</div>`:''}
      </div>
      ${itemNumbers217(o)}
      <div class="ashen-v39-quick-actions"><button type="button" data-item-open="${escape(inst.uid)}">Opis</button>${quickAction}</div>
   </div>
   <details class="inventory-item-expand"><summary aria-label="Więcej działań i parametrów przedmiotu">Więcej</summary><div class="inventory-item-expanded"><p class="small muted">${escape(statDetails(o))}</p>${setStatusText(inst)}${accessorySetItemPanel(inst)}<div class="inventory-premium-actions"><button data-workshop-select="${escape(inst.uid)}" data-page="workshop" title="Ulepsz w warsztacie">🔧 Warsztat</button>${buttons}<button data-lock="${escape(inst.uid)}" class="${inst.locked?'islocked':''}" title="${inst.locked?'Odblokuj':'Zabezpiecz'} przedmiot">${inst.locked?'🔒 Odblokuj':'🔓 Zabezpiecz'}</button>${o.slot==='material'?'':`<button data-sale="${escape(inst.uid)}" ${worn||inst.locked||presetNames.length?'disabled':''}>Sprzedaj · ${saleValue(inst)} kr.</button><button data-salvage="${escape(inst.uid)}" ${worn||inst.locked||presetNames.length?'disabled':''}>Zezłomuj</button>`}</div></div></details>
 </article>`;
}

// v0.4.9.0 — Laboratorium Setow Z. Generuje prawdziwe prefiksy, lecz wylacznie
// na osobnym profilu lokalnym. Stan sprzed testu jest przywracany w calosci.
// W czasie aktywnego zestawu eksperymentalnego nie publikujemy statystyk online.
const ZLAB_PRESETS={accessory_persuasive:{name:'Przekonujący',slots:['extra','extra2','extra3'],ids:['scarf','bandana','nightgoggles']},armor_light:{name:'Lekki',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},armor_warden:{name:'Wartowniczy',slots:['shirt','pants','outer'],ids:['armorshirt','kevlarpants','kevlar']},armor_reinforced:{name:'Wzmocniony',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},armor_plated:{name:'Pancerny',slots:['shirt','pants','outer'],ids:['armorshirt','kevlarpants','kevlar']},accessory_technical:{name:'Techniczny',slots:['extra','extra2','extra3'],ids:['scarf','bandana','nightgoggles']},armor_agile:{name:'Zwinny',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},armor_iron:{name:'Żelazny',slots:['shirt','pants','outer'],ids:['armorshirt','kevlarpants','kevlar']},accessory_observant:{name:'Spostrzegawczy',slots:['extra','extra2','extra3'],ids:['scarf','bandana','nightgoggles']},armor_flexible:{name:'Elastyczny',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},accessory_reflexive:{name:'Refleksyjny',slots:['extra','extra2','extra3'],ids:['scarf','bandana','nightgoggles']},armor_nomad:{name:'Nomadyczny',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},armor_resistant:{name:'Odporny',slots:['shirt','pants','outer'],ids:['armorshirt','kevlarpants','kevlar']},armor_tracker:{name:'Tropicielski',slots:['shirt','pants','outer'],ids:['thermal','cargo','coat']},accessory_versatile:{name:'Wszechstronny',slots:['extra','extra2','extra3'],ids:['scarf','bandana','nightgoggles']}};
const ZLAB_DEFAULT_QUALITIES=[4,4,4];
let zLabBattleResult=null;
function zLabWardenTest(){
 if(devActiveId()==='main'||!state.labSetBackup)throw Error('Test wymaga aktywnego zestawu na Testerze.');
 const active=setEngineEffects();
 if(!active.active.some(r=>r.id==='armor_warden'&&r.level>=3))throw Error('Załóż kompletny zestaw Wartownika z aktywnym Z.');
 const pct=Number($('zlab-start-hp')?.value);
 if(!Number.isFinite(pct)||pct<1||pct>100)throw Error('Wybierz 1–100% PŻ.');
 const snapshot={attributes:{...attrs()},defense:{...heroDefense()},attacks:heroAttacks().map(w=>({...w,weapon:{...w.weapon}})),setEffects:{...active.effects}};
 const hp=Math.max(1,Math.round(snapshot.defense.hp*pct/100));
 const enemy={name:'Manekin szturmowy (test Z)',hp:1000000,armor:0,dodge:500,acc:500,atk:[60,60]};
 const result=fight(enemy,{testSnapshot:snapshot,testInitialHp:hp,testRandom:combatLabRandom(492),testMaxRounds:10,recordRounds:true});
 const events=result.lines.filter(l=>/ostatni bastion|Osłona pochłania/i.test(l));
 zLabBattleResult={maxHp:snapshot.defense.hp,startHp:hp,expectedShield:Math.round(snapshot.defense.hp*.15),actualHp:result.heroHp,events,activated:result.lines.some(l=>/Wartowniczy: ostatni bastion/i.test(l)),rounds:result.damageSummary.rounds,all:result.lines};
 message=zLabBattleResult.activated?'Laboratorium: Ostatni bastion aktywował się.':'Laboratorium: brak aktywacji w tej próbie — sprawdź log.';
 render();
}
// v0.4.9.4: kontrolowane, odtwarzalne proby mistrzostw Z. Bez zapisu stanu gry.
function zLabOtherMasteryTest(family){
 if(devActiveId()==='main'||!state.labSetBackup)throw Error('Test wymaga aktywnego zestawu na osobnym Testerze.');
 const active=setEngineEffects();
 if(!active.active.some(r=>r.id===family&&r.level>=3))throw Error('Wymagany kompletny zestaw z aktywnym Mistrzostwem Z.');
 const snapshot={attributes:{...attrs()},defense:{...heroDefense()},attacks:heroAttacks().map(w=>({...w,weapon:{...w.weapon}})),setEffects:{...active.effects}};
 if(family==='accessory_persuasive'){
  // W fight() Autorytet dodawany jest tylko przy obliczaniu szansy trafienia,
  // a nie do stalej statystyki d.acc. Obliczamy dokladnie ta sama formule.
  const weapon=snapshot.attacks[0]?.weapon||{type:'firearm',accuracy:0};
  const accuracy=weaponAccuracy(snapshot.attributes,weapon)+(snapshot.setEffects.accuracy||0);
  const dodge=20;
  const chance=value=>clamp(70+2*(value-dodge)+(weapon.accuracy||0),15,95);
  const before=chance(accuracy),after=chance(accuracy+3);
  const enemy={name:'Manekin celności',hp:1000000,armor:0,dodge,acc:-1000,atk:[1,1]};
  const trial=fight(enemy,{testSnapshot:snapshot,testRandom:combatLabRandom(494),recordRounds:true});
  const activated=trial.lines.some(l=>/Przekonujący: autorytet/.test(l));
  zLabBattleResult={type:'negotiator',activated,headline:'Autorytet — kontrola celności',
   metrics:`Celność do obliczenia trafienia: ${accuracy.toFixed(1).replace('.',',')} → ${(accuracy+3).toFixed(1).replace('.',',')} (+3) · szansa przeciw manekinowi: ${before.toFixed(1).replace('.',',')}% → ${after.toFixed(1).replace('.',',')}% (${(after-before)>=0?'+':''}${(after-before).toFixed(1).replace('.',',')} p.p.)`,
   details:'Uwaga: limit szansy trafienia to 15–95%, dlatego faktyczny przyrost szansy może być mniejszy niż 6 p.p. Próba korzysta z bieżących parametrów Testera, ale niczego nie zapisuje.',
   all:trial.lines.filter(l=>/Mistrzostwo Z|Chybiasz|Zadajesz/.test(l)).slice(0,18)};
 } else if(family==='armor_light'){
  // Trzy kontrolowane trafienia jednej rundy sprawdzaja oba uzycia serii.
  // Bron testowa 100 obr., by zaokraglenia nie ukryly 4% premii.
  const weapon={id:'zlab-training',name:'Broń kalibracyjna (tylko próba)',min:100,max:100,accuracy:0,critPp:0,type:'firearm'};
  snapshot.attacks=[0,1,2].map(i=>({weapon:{...weapon},hand:i===0?'right':'left',power:1}));
  const enemy={name:'Manekin serii',hp:1000000,armor:0,dodge:-100,acc:-1000,atk:[1,1]};
  const baseline={...snapshot,setEffects:{...snapshot.setEffects}};
  delete baseline.setEffects.master_armor_light;
  const options={testRandom:()=>0.4,testMaxRounds:10,recordRounds:true};
  const off=fight(enemy,{...options,testSnapshot:baseline});
  const on=fight(enemy,{...options,testSnapshot:snapshot});
  const firstOn=on.roundHistory?.[0];
  const firstOff=off.roundHistory?.[0];
  const activated=firstOn?.events.filter(l=>/Lekki: seria trafień/.test(l)).length||0;
  zLabBattleResult={type:'light',activated:activated===2,headline:'Seria trafień — trzy kontrolowane ataki',
   metrics:`Runda 1 · aktywacje Z: ${activated}/2 · obrażenia bez Z: ${firstOff?.heroDamage??'—'} · obrażenia z Z: ${firstOn?.heroDamage??'—'} · różnica: +${(firstOn?.heroDamage||0)-(firstOff?.heroDamage||0)}`,
   details:'Próba korzysta z laboratoryjnej broni o stałych 100 obrażeniach i trzech wymuszonych trafieniach; to nie zmienia wyposażenia ani statystyk Testera. Premia +4% dotyczy drugiego i trzeciego trafienia w rundzie.',
   all:firstOn?.events||[]};
 } else if(['armor_resistant','armor_tracker','accessory_versatile'].includes(family)){
  // v0.4.9.9: ostatnie 3 Z; prawdziwe fight(), 2 identyczne przebiegi, bez zapisu.
  const weapon={id:'zlab-499',name:'Broń kalibracyjna',min:100,max:100,accuracy:0,critPp:0,type:'firearm'};
  snapshot.attacks=[0,1,2].map(i=>({weapon:{...weapon},hand:i===0?'right':'left',power:1}));
  const maxHp=snapshot.defense.hp;
  const armorFactor=1-clamp(snapshot.defense.armor/100,0,.6);
  const enemy={name:'Manekin krytyków i osłony',hp:1000000,armor:0,dodge:-100,acc:1000,atk:[10,10]};
  // Osłona startowa Y mogłaby ukryć różnicę w obrażeniach albo progu 25%.
  const isolated={...snapshot,setEffects:{...snapshot.setEffects,startShield:0}};
  const baseline={...isolated,setEffects:{...isolated.setEffects}};
  delete baseline.setEffects['master_'+family];
  let randomFactory=()=>()=>.4;
  let showRound=1;
  let details='Dwie identyczne walki w lokalnym silniku. Zmieniamy tylko aktywację Z; nie zapisujemy stanu postaci ani nie testujemy PvP online.';
  if(family==='armor_resistant'){
   // Stałe .01 wymusza trafienie krytyczne przeciwnika; przy tym samym RNG Z osłabia tylko pierwszy krytyk.
   enemy.atk=[Math.max(30,Math.ceil(maxHp*.14/armorFactor)),Math.max(30,Math.ceil(maxHp*.14/armorFactor))];
   randomFactory=()=>()=>.01;
   details='Manekin zadaje kontrolowane trafienia krytyczne. Zmniejszenie obrażeń dodatkowych pierwszego krytyka działa raz na walkę. Startowa osłona Y wyłączona tylko w tej próbie.';
  }else if(family==='armor_tracker'){
   enemy.acc=-1000;
   // Co runde: inicjatywa (2 losowania), zwykle trafienie, krytyk, zwykle trafienie, atak manekina.
   // .4 dla pierwszego i trzeciego krytyka, .01 dla drugiego — znacznik przed krytykiem.
   randomFactory=()=>{let i=0;const seq=[.4,.4,.01,.4,.4,.01,.01,.4,.01,.4,.4,.01,.4,.4];return ()=>seq[(i++)%seq.length]};
   details='Pierwsze trafienie oznacza cel, drugie jest krytykiem. Porównujemy obrażenia krytyka z aktywną premią +10% oraz odstęp 3 rund.';
  }else{
   const blow=Math.ceil(maxHp*.30/armorFactor);
   enemy.atk=[blow,blow];
   enemy.acc=1000;
   randomFactory=()=>()=>.4;
   showRound=2;
   details='Manekin odbiera w pierwszej rundzie ponad 25% maksymalnego PŻ. Osłona Z (10% maks. PŻ) przejmuje obrażenia w następnej rundzie. Bez startowej osłony Y wyłącznie w próbie.';
  }
  const opts={testMaxRounds:10,recordRounds:true};
  const off=fight(enemy,{...opts,testSnapshot:baseline,testRandom:randomFactory()});
  const on=fight(enemy,{...opts,testSnapshot:isolated,testRandom:randomFactory()});
  const patterns={armor_resistant:'Odporny: stłumienie krytyka',armor_tracker:'Tropicielski: słaby punkt',accessory_versatile:'Wszechstronny: osłona po ciężkim trafieniu'};
  const headline={armor_resistant:'Odporny — Stłumienie krytyka',armor_tracker:'Tropicielski — Słaby punkt',accessory_versatile:'Wszechstronny — Osłona ratunkowa'}[family];
  const triggers=on.lines.filter(l=>l.includes(patterns[family]));
  const offHero=off.damageSummary.hero.damage,onHero=on.damageSummary.hero.damage;
  const offFoe=off.damageSummary.foe.damage,onFoe=on.damageSummary.foe.damage;
  // Przy śmierci bohatera sumy otrzymanych obrażeń są ucinane do aktualnych PŻ.
  // Dlatego Odporny sprawdzamy na pierwszym krytyku, nie na sumie po całej walce.
  const firstOffHit=off.roundHistory?.[0]?.enemyDamage;
  const firstOnHit=on.roundHistory?.[0]?.enemyDamage;
  // Osłona Wszechstronnego powstaje po rundzie 1 i chroni od rundy 2.
  // Suma utraconych PŻ po śmierci jest obcinana, dlatego oceniamy rundę 2.
  const shieldOffRound=off.roundHistory?.[1]?.enemyDamage;
  const shieldOnRound=on.roundHistory?.[1]?.enemyDamage;
  const shieldAbsorbed=on.roundHistory?.[1]?.events?.some(l=>/Osłona pochłania/.test(l))||false;
  const diff=family==='armor_resistant'?(firstOffHit??0)-(firstOnHit??0)
   :family==='armor_tracker'?onHero-offHero
   :Number.isFinite(shieldOffRound)&&Number.isFinite(shieldOnRound)?shieldOffRound-shieldOnRound:0;
  const passes=triggers.length>0&&diff>0&&(family!=='armor_resistant'||triggers.length===1)
   &&(family!=='accessory_versatile'||(triggers.length===1&&shieldAbsorbed));
  const metrics=family==='armor_resistant'
   ?`Pierwszy krytyk: bez Z ${firstOffHit??'—'}, z Z ${firstOnHit??'—'} · redukcja: ${diff>=0?'+':''}${diff} PŻ · aktywacje Z: ${triggers.length}/1 · łączne otrzymane obrażenia (mogą zrównać się po śmierci): bez Z ${offFoe}, z Z ${onFoe}`
   :family==='accessory_versatile'
    ?`Runda 2: obrażenia bez Z ${shieldOffRound??'—'}, z Z ${shieldOnRound??'—'} · pochłonięto ${diff} obrażeń · osłona zadziałała: ${shieldAbsorbed?'tak':'nie'} · aktywacje Z: ${triggers.length}/1 · łączne utracone PŻ: bez Z ${offFoe}, z Z ${onFoe}`
    :`Aktywacje Z: ${triggers.length} · Obrażenia zadane bez Z: ${offHero}, z Z: ${onHero} · różnica na korzyść Z: ${diff>=0?'+':''}${diff}`;
  if(family==='armor_resistant')details+=' Ocena używa pierwszego trafienia krytycznego, bo suma utraconych PŻ po śmierci postaci może być identyczna w obu próbach pomimo skutecznej redukcji.';
  if(family==='accessory_versatile')details+=' Ocena używa obrażeń otrzymanych w rundzie 2 i potwierdza komunikat pochłonięcia przez osłonę. Suma utraconych PŻ może zrównać się po śmierci, mimo że osłona zadziałała.';
  zLabBattleResult={type:'comparison',activated:passes,headline,
   metrics,details,all:on.lines.filter(l=>l.includes(patterns[family])||/Zadajesz|Otrzymujesz|Osłona pochłania/.test(l)).slice(0,44)};
 } else if(['armor_flexible','accessory_reflexive','armor_nomad'].includes(family)){
  // v0.4.9.8 — izolowane proby nowych Z, rzeczywisty fight() i ten sam RNG.
  const labHp=snapshot.defense.hp;
  const weapon={id:'zlab-498',name:'Broń kalibracyjna',min:100,max:100,accuracy:0,critPp:0,type:'firearm'};
  snapshot.attacks=[0,1,2].map(i=>({weapon:{...weapon},hand:i===0?'right':'left',power:1}));
  const armor=family==='accessory_reflexive'?50:0;
  const enemy={name:'Manekin uniku i przetrwania',hp:1000000,armor,dodge:-100,
   acc:family==='armor_nomad'?1000:-1000,atk:[1,1]};
  if(family==='armor_nomad'){
   const factor=1-clamp(snapshot.defense.armor/100,0,.6);
   const blow=Math.ceil(labHp*.25/factor);
   enemy.atk=[blow,blow];
  }
  const baseline={...snapshot,setEffects:{...snapshot.setEffects}};
  delete baseline.setEffects['master_'+family];
  const opts={testRandom:()=>.4,testMaxRounds:family==='armor_nomad'?3:6,recordRounds:true};
  const off=fight(enemy,{...opts,testSnapshot:baseline});
  const on=fight(enemy,{...opts,testSnapshot:snapshot});
  const info={
   armor_flexible:['Elastyczny — Kontratak','Elastyczny: kontratak'],
   accessory_reflexive:['Refleksyjny — Przebicie po uniku','Refleksyjny: przebicie po uniku'],
   armor_nomad:['Nomadyczny — Instynkt','Nomadyczny: instynkt']
  }[family];
  const activations=on.lines.filter(line=>line.includes(info[1]));
  const onDamage=on.damageSummary.hero.damage,offDamage=off.damageSummary.hero.damage;
  const showRound=family==='armor_nomad'?2:2;
  const diff=(on.roundHistory?.[showRound-1]?.heroDamage||0)-(off.roundHistory?.[showRound-1]?.heroDamage||0);
  // Brak aktywacji nie moze zaliczyc testu, nawet jesli inne efekty zmienia wynik.
  const passes=activations.length>0&&onDamage>offDamage&&diff>0;
  zLabBattleResult={type:'comparison',activated:passes,headline:info[0],
   metrics:`Runda ${showRound}: obrażenia bez Z ${off.roundHistory?.[showRound-1]?.heroDamage??'—'}, z Z ${on.roundHistory?.[showRound-1]?.heroDamage??'—'} · różnica ${diff>=0?'+':''}${diff} · aktywacje: ${activations.length} · łączna różnica obrażeń: +${onDamage-offDamage}`,
   details:family==='armor_nomad'
    ?'Manekin odbiera co najmniej 20% maksymalnego PŻ w rundzie 1. Kolejny atak Testera sprawdza Instynkt +10% obrażeń. Dwie identyczne walki, bez zapisu.'
    :'Manekin zawsze chybia, dzięki czemu aktywuje się warunek uniku. Dwie identyczne walki z Z i bez Z, bez zapisu. Sprawdzamy kolejne trafienie oraz ograniczenie aktywacji.',
   all:on.lines.filter(line=>line.includes(info[1])||/Zadajesz|Przeciwnik chybia|Otrzymujesz/.test(line)).slice(0,40)};
 } else if(['armor_agile','armor_iron','accessory_observant'].includes(family)){
  // Próby deterministyczne korzystają z normalnego fight(), nie z imitacji bonusów.
  const weapon={id:'zlab-497',name:'Broń kalibracyjna',min:100,max:100,accuracy:0,critPp:0,type:'firearm'};
  snapshot.attacks=[0,1,2].map(i=>({weapon:{...weapon},hand:i===0?'right':'left',power:1}));
  const enemy={name:'Manekin efektów Z',hp:1000000,armor:family==='armor_iron'?50:0,dodge:-100,acc:-1000,atk:[1,1]};
  const baseline={...snapshot,setEffects:{...snapshot.setEffects}};
  delete baseline.setEffects['master_'+family];
  const opts={testRandom:()=>.4,testMaxRounds:10,recordRounds:true};
  const off=fight(enemy,{...opts,testSnapshot:baseline});
  const on=fight(enemy,{...opts,testSnapshot:snapshot});
  const names={armor_agile:'Zwinny — Błyskawiczny start',armor_iron:'Żelazny — Miażdżący cios',accessory_observant:'Spostrzegawczy — Oznaczenie celu'};
  const patterns={armor_agile:/Zwinny: błyskawiczny start/,armor_iron:/Żelazny: miażdżący cios/,accessory_observant:/Spostrzegawczy: oznaczenie celu/};
  const firstOff=off.roundHistory?.[0],firstOn=on.roundHistory?.[0];
  const activations=on.lines.filter(l=>patterns[family].test(l));
  const correctCount=family==='armor_iron'?on.lines.filter(l=>patterns[family].test(l)&&/Runda (1|4|7|10):/.test(l)).length>=1:activations.length>=1;
  const improvement=(firstOn?.heroDamage??0)>(firstOff?.heroDamage??0);
  zLabBattleResult={type:'comparison',activated:correctCount&&improvement,headline:names[family],
   metrics:`Runda 1 · obrażenia bez Z: ${firstOff?.heroDamage??'—'}, z Z: ${firstOn?.heroDamage??'—'} · różnica: +${(firstOn?.heroDamage||0)-(firstOff?.heroDamage||0)} · aktywacje Z w całej próbie: ${activations.length}`,
   details:'Dwa przebiegi normalnego silnika walki z identycznym ciągiem losowym. Przy Zwinny premiowane jest pierwsze trafienie w walce, przy Żelazny aktywacja ma odstęp 3 rund, a przy Spostrzegawczym kolejne trafienie raz na rundę. Próba nie zapisuje danych ani nie dotyczy PvP online.',
   all:on.lines.filter(l=>patterns[family].test(l)||/Zadajesz/.test(l)).slice(0,28)};
 } else if(['armor_reinforced','armor_plated','accessory_technical'].includes(family)){
  // v0.4.9.5: dwa przebiegi tego samego silnika, identyczne dane i sekwencja RNG.
  // Roznica miedzy nimi to tylko flaga mastery w setEffects.
  const labMax=snapshot.defense.hp;
  const enemy={name:'Manekin weryfikacyjny Z',hp:1000000,armor:0,dodge:-100,acc:1000,atk:[1,1]};
  const setup={testSnapshot:snapshot,testRandom:()=>.4,testMaxRounds:10,recordRounds:true};
  let initialHp;
  if(family==='accessory_technical'){
   enemy.armor=50;enemy.acc=-1000;
   const weapon={id:'zlab-technical',name:'Broń kalibracyjna',min:100,max:100,accuracy:0,critPp:0,type:'firearm'};
   snapshot.attacks=[0,1,2].map(i=>({weapon:{...weapon},hand:i===0?'right':'left',power:1}));
  } else if(family==='armor_plated'){
   // Wystarczajaco duze trafienie, zeby przekroczyc prog 12% maks. PZ.
   const armorFactor=1-clamp(snapshot.defense.armor/100,0,.6);
   const blow=Math.ceil(labMax*.25/armorFactor);
   enemy.atk=[blow,blow];
  } else {
   // Start 35%, pierwszy cios przesuwa ponizej progu 30% i pozwala przezyc.
   initialHp=Math.max(2,Math.round(labMax*.35));
   const armorFactor=1-clamp(snapshot.defense.armor/100,0,.6);
   const blow=Math.ceil(labMax*.10/armorFactor);
   enemy.atk=[blow,blow];
  }
  // Izolujemy bonus Z od startowej osłony Y tylko w scenariuszu Wzmocnionego.
  // Osłona Y opóźniała wyzwolenie leczenia do rundy 2, a test porównywał rundę 1.
  // Nie zmieniamy zwykłych walk ani właściwych bonusów setów.
  const probeSnapshot=family==='armor_reinforced'
   ?{...snapshot,setEffects:{...snapshot.setEffects,startShield:0}}
   :snapshot;
  const baseline={...probeSnapshot,setEffects:{...probeSnapshot.setEffects}};
  delete baseline.setEffects['master_'+family];
  const off=fight(enemy,{...setup,testSnapshot:baseline,testInitialHp:initialHp});
  const on=fight(enemy,{...setup,testSnapshot:probeSnapshot,testInitialHp:initialHp});
  const names={armor_reinforced:'Wzmocniony — Drugi oddech',armor_plated:'Pancerny — Niezłomna płyta',accessory_technical:'Techniczny — Skan pancerza'};
  const pattern={armor_reinforced:/Wzmocniony: drugi oddech/,armor_plated:/Pancerny: niezłomna płyta/,accessory_technical:/Techniczny: skan pancerza/}[family];
  const triggers=on.lines.filter(l=>pattern.test(l));
  const bonusText=family==='accessory_technical'
   ?`Obrażenia zadane w rundzie 1: bez Z ${off.roundHistory?.[0]?.heroDamage??0}, z Z ${on.roundHistory?.[0]?.heroDamage??0} · aktywacje skanu: ${triggers.length}/2`
   :family==='armor_plated'
    ?`Obrażenia otrzymane w rundzie 1: bez Z ${off.roundHistory?.[0]?.enemyDamage??0}, z Z ${on.roundHistory?.[0]?.enemyDamage??0} · aktywacje: ${triggers.length}/1`
    :`PŻ po rundzie 1: bez Z ${off.roundHistory?.[0]?.heroHp??0}, z Z ${on.roundHistory?.[0]?.heroHp??0} (maks. ${labMax}) · leczenie: ${Math.round(labMax*.10)} PŻ · aktywacje: ${triggers.length}/1`;
  const improved=family==='accessory_technical'?(on.roundHistory?.[0]?.heroDamage||0)>(off.roundHistory?.[0]?.heroDamage||0)
    :family==='armor_plated'?(on.roundHistory?.[0]?.enemyDamage??Infinity)<(off.roundHistory?.[0]?.enemyDamage??-Infinity):(on.roundHistory?.[0]?.heroHp??0)>(off.roundHistory?.[0]?.heroHp??0);
  const correctCount=family==='accessory_technical'?triggers.length===2:triggers.length===1;
  zLabBattleResult={type:'comparison',activated:correctCount&&improved,headline:names[family],metrics:bonusText,
   details:family==='armor_reinforced'?'Dwie identyczne kontrolowane walki, bez startowej osłony Y, aby wyizolować i zmierzyć efekt leczenia Z. Normalne bonusy i walka pozostają bez zmian. Test nie zapisuje danych i nie dotyczy serwerowego PvP.':'Dwie identyczne kontrolowane walki (Z wyłączone / włączone), z tym samym ciągiem losowym. Test nie zapisuje danych i nie dotyczy serwerowego PvP.',
   all:on.lines.filter(l=>pattern.test(l)||/Otrzymujesz|Zadajesz|Osłona pochłania/.test(l)).slice(0,24)};
 } else throw Error('Nieznana rodzina setu.');
 message=zLabBattleResult.activated?'Laboratorium: zdolność Z zaliczyła próbę.':'Laboratorium: sprawdź raport zdolności Z.';
 render();
}
function zLabBattleHtml(){
 if(!zLabBattleResult)return '';
 const v=zLabBattleResult;if(v.type==='negotiator'||v.type==='light'||v.type==='comparison')return `<div class="panel" style="margin-top:12px"><h4>${escape(v.headline)}</h4><p><strong>${v.activated?'✓ Próba zaliczona':'⚠ Próba niezaliczona'}</strong></p><p>${escape(v.metrics)}</p><p class="small muted">${escape(v.details)}</p><details><summary>Przebieg kontrolny</summary><div class="small">${v.all.map(line=>`<p>${escape(line)}</p>`).join('')}</div></details></div>`;return `<div class="panel" style="margin-top:12px"><h4>Wynik kontrolowanej walki (offline)</h4><p><strong>${v.activated?'✓ Ostatni bastion uruchomiony':'⚠ Brak aktywacji'}</strong> · start ${v.startHp}/${v.maxHp} PŻ · osłona Z: ${v.expectedShield} pkt (15% maks. PŻ) · koniec ${v.actualHp} PŻ · ${v.rounds} rund</p><p class="small muted">Test nie zmienia PŻ, ekwipunku, postępu ani zapisów online. Manekin atakuje za 60 obrażeń przed redukcją, nie można go pokonać.</p><details><summary>Przebieg próby</summary><div class="small">${v.all.map(line=>`<p>${escape(line)}</p>`).join('')}</div></details></div>`;
}

function zLabPanel(){
 const backup=state.labSetBackup,other=devActiveId()!=='main';
 const choices=Object.entries(ZLAB_PRESETS).map(([id,p])=>`<option value="${id}">${escape(p.name)} (${id.startsWith('accessory')?'3 akcesoria':'3 elementy odzieży'})</option>`).join('');
 const quality=(i)=>`<label>Element ${i+1}<select class="input" id="zlab-quality-${i}">${rarities.map((r,j)=>`<option value="${j}" ${j===ZLAB_DEFAULT_QUALITIES[i]?'selected':''}>${escape(r.name)} · ${j} pkt</option>`).join('')}</select></label>`;
 const active=backup?setEngineEffects().active.filter(r=>Object.hasOwn(ZLAB_PRESETS,r.id)).map(r=>`${escape(r.name)}: ${r.count} elementy · ${r.qualityPoints} pkt · Synergia${r.level>=2?'/Wzmocnienie':''}${r.level>=3?'/Mistrzostwo':''}`).join(' · '):'';
 return `<details class="panel section" id="ashen-z-laboratory" ${backup?'open':''} style="margin-bottom:16px"><summary style="cursor:pointer;font-weight:700">🧪 Laboratorium Setów Z · ASHEN 0.4.9.26</summary><p class="small muted">Piętnaście rodzin testowych: Przekonujący, Lekki, Wartowniczy, Wzmocniony, Pancerny, Techniczny, Zwinny, Żelazny, Spostrzegawczy, Elastyczny, Refleksyjny, Nomadyczny, Odporny, Tropicielski i Wszechstronny. Wszystkie 15 zdolności przeszło próby laboratoryjne; silnik SQL 034 obsługuje wszystkie Mistrzostwa Z w PvP online. Wybierz jakość każdego elementu i sprawdź aktywację Synergii, Wzmocnienia i Mistrzostwa. <strong>Wymagane trzy elementy tej samej rodziny.</strong> Próg Z: suma jakości co najmniej 10 punktów dla 3 części (np. 4+4+2).</p>${!other?'<div class="notice">Dla bezpieczeństwa głównej postaci zestawów testowych nie można generować tutaj. Otwórz u góry „Profil”, utwórz lub wybierz Testera 1–4, a następnie wróć do Ekwipunku.</div>':backup?`<div class="notice"><strong>Trwa test na lokalnym profilu.</strong><p>${active||'Sprawdź aktywację w Postaci / Ekwipunku.'}</p><p class="small">Wstrzymano publikowanie statystyk z tym zestawem do Supabase. Po zakończeniu przywróć poprzedni stan. Nie zmieniaj w trakcie testu normalnego ekwipunku, bo te zmiany zostaną cofnięte.</p></div><button class="primary" type="button" data-zlab-restore="1">↩ Przywróć ekwipunek sprzed testu</button>${active.includes('Wartowniczy:')?`<div class="panel" style="margin-top:12px"><h4>⚔ Próba Ostatniego bastionu</h4><p class="small muted">Ustaw PŻ na start i uruchom symulację w lokalnym silniku. To nie jest serwerowe PvP.</p><div class="actions"><label>Startowe PŻ<select class="input" id="zlab-start-hp"><option value="20">20% (poniżej progu)</option><option value="35">35% (nad progiem)</option><option value="100">100% (pełne zdrowie)</option></select></label><button type="button" class="primary" data-zlab-warden-test="1">▶ Testuj Ostatni bastion</button></div>${zLabBattleHtml()}</div>`:active.includes('Przekonujący:')?`<div class="panel" style="margin-top:12px"><h4>🎯 Próba Autorytetu</h4><p class="small muted">Porównanie celności z i bez premii Z na tym samym przeciwniku. Bez zapisu.</p><button class="primary" type="button" data-zlab-other-test="accessory_persuasive">▶ Testuj Autorytet +3</button>${zLabBattleHtml()}</div>`:active.includes('Lekki:')?`<div class="panel" style="margin-top:12px"><h4>⚔ Próba Serii trafień</h4><p class="small muted">Trzy kontrolowane trafienia w jednej rundzie z porównaniem wyniku z Z i bez Z.</p><button class="primary" type="button" data-zlab-other-test="armor_light">▶ Testuj Serię trafień</button>${zLabBattleHtml()}</div>`:['armor_reinforced','armor_plated','accessory_technical','armor_agile','armor_iron','accessory_observant','armor_flexible','accessory_reflexive','armor_nomad','armor_resistant','armor_tracker','accessory_versatile'].some(id=>active.includes(ZLAB_PRESETS[id].name+':'))?`<div class="panel" style="margin-top:12px"><h4>⚔ Porównanie z Z i bez Z</h4><p class="small muted">Dwie deterministyczne próby z tym samym przebiegiem.</p><button class="primary" type="button" data-zlab-other-test="${setEngineEffects().active.find(r=>['armor_reinforced','armor_plated','accessory_technical','armor_agile','armor_iron','accessory_observant','armor_flexible','accessory_reflexive','armor_nomad','armor_resistant','armor_tracker','accessory_versatile'].includes(r.id))?.id||''}">▶ Testuj zdolność Z</button>${zLabBattleHtml()}</div>`:''}`:`<div class="actions" style="align-items:end;flex-wrap:wrap"><label>Rodzina zestawu<select class="input" id="zlab-family">${choices}</select></label>${[0,1,2].map(quality).join('')}</div><div class="actions" style="margin-top:12px"><button type="button" class="primary" data-zlab-generate="1">⚗ Załóż kompletny zestaw na Testerze</button></div><p class="small muted">Ekwipunek i wszystkie zajęte sloty zostaną zapisane jako kopia do przywrócenia. Przedmioty testowe nie są łupami i nie mogą być publikowane w PvP online; walki lokalne można sprawdzać w trybie testowym.</p>`}</details>`;
}
function zLabGenerate(id,qualities){
 zLabBattleResult=null;
 if(devActiveId()==='main'||!state.created||state.labSetBackup)throw Error('Wybierz utworzonego Testera bez aktywnego zestawu testowego.');
 const cfg=ZLAB_PRESETS[id];if(!cfg||qualities.length!==3||qualities.some(q=>!Number.isInteger(q)||q<0||q>4))throw Error('Nieprawidłowy zestaw lub jakość.');
 if(!Array.isArray(state.inventory)||!state.equip)throw Error('Brak ekwipunku postaci.');
 const backup={inventory:structuredClone(state.inventory),equip:structuredClone(state.equip)};
 const generated=cfg.ids.map((itemId,i)=>{
  const base=item(itemId);if(!base)throw Error('Brak przedmiotu w katalogu: '+itemId);
  return {uid:'zlab-'+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2),id:itemId,...window.Ashen060Quality.gearQuality(qualities[i]),prefix:id,suffix:null,upgrade:0,locked:true,labGenerated:true};
 });
 state.labSetBackup=backup;
 for(let i=0;i<3;i++){state.inventory.push(generated[i]);state.equip[cfg.slots[i]]=generated[i].uid}
 const result=setEngineEffects().active.find(r=>r.id===id);
 if(!result||result.count!==3){state.inventory=backup.inventory;state.equip=backup.equip;delete state.labSetBackup;throw Error('Silnik nie rozpoznał pełnego zestawu, operacja cofnięta.');}
 message=`Tester: ${cfg.name} · ${result.qualityPoints} pkt jakości · poziom ${result.level} · ${result.level===3?'Mistrzostwo Z AKTYWNE':'Z nieaktywne (wybierz wyższą jakość)'}.`;
 save();render();
}
function zLabRestore(){
 zLabBattleResult=null;
 if(!state.labSetBackup)return;
 const b=state.labSetBackup;
 if(!Array.isArray(b.inventory)||!b.equip||typeof b.equip!=='object')throw Error('Kopia testowa jest nieprawidłowa — nie usunięto danych.');
 if(!confirm('Zakończyć test i przywrócić cały poprzedni ekwipunek oraz sloty? Zmiany ekwipunku wykonane podczas testu nie zostaną zachowane.'))return;
 state.inventory=b.inventory;convertGear185(state);state.equip=b.equip;delete state.labSetBackup;reconcileArtifactStock();normalizeEquip();
 message='Przywrócono ekwipunek Testera sprzed eksperymentu.';save();render();
}

// ASHEN 222 — dziesięć zestawów wyposażenia w obrębie jednej postaci.
// Zapisywane UID oznacza konkretny egzemplarz, nie jego nazwę ani typ.
const EQUIPMENT_PRESET_COUNT=10;
// V28: opened preset preview is a UI-only state; no change to character save.
let ashenPresetOpenIndex=null;
function equipmentPresets(){
 return Array.isArray(state.equipmentPresets)?state.equipmentPresets:[];
}
// ASHEN 223 — odzyskany katalog 100 baz, wyłącznie do odczytu.
// Diagnostyka nie tworzy obiektów w ekwipunku, nie mutuje zapisów ani nie zmienia dropów.
function equipmentCatalogPanel(){
 const api=window.Ashen060BaseCatalog;
 if(!api||typeof api.audit!=='function'||typeof api.render!=='function')return '';
 try{
  const report=api.audit();
  if(report.total!==100)return `<section class="panel section"><strong>⚠ Katalog 0.6</strong><p>Niepełna lista przedmiotów: ${Number(report.total)||0}/100. Nie wprowadzono zmian do ekwipunku.</p></section>`;
  return api.render();
 }catch(err){console.warn('Katalog 0.6 — nie można odczytać danych:',err);return '<section class="panel section"><strong>⚠ Katalog 0.6 chwilowo niedostępny.</strong></section>'}
}
// V91: ten sam render nazw w ekwipunku, podgladzie i oknie przypietego presetu.
function equipmentPresetItemName(inst){
 return ashenV74RichItemName(inst)||'<span class="bad">Brak przedmiotu</span>';
}

// Build 281 V138: zielone oznaczenie wyłącznie zestawu identycznego z aktualnie założonym ekwipunkiem.
// Porównujemy konkretne UID w każdym slocie (również puste sloty), nie samą nazwę presetu.
// V50: zapisujemy wyłącznie identyfikatory, bez kopii poziomów, treningów i modułów.
function equipmentPresetSupport50(p){
 const has=(k)=>Object.prototype.hasOwnProperty.call(p||{},k);
 const companionUnlocked=roomLevel('sanctuary')>=3,vehicleUnlocked=roomLevel('garage')>=3;
 const storedCompanion=has('companion'),storedVehicle=has('vehicle');
 const hasCompanion=companionUnlocked&&storedCompanion,hasVehicle=vehicleUnlocked&&storedVehicle;
 const companion=hasCompanion?p.companion:companionId(),vehicle=hasVehicle?p.vehicle:vehicleDef().id;
 const petValid=companion===null||typeof companion==='string'&&Object.prototype.hasOwnProperty.call(COMPANIONS,companion)&&isCompanionOwned(companion);
 const vehicleValid=typeof vehicle==='string'&&VEHICLES.some(v=>v.id===vehicle)&&vehicleOwned34(vehicle);
 const error=hasCompanion&&!petValid?'Zapisany towarzysz jest niedostępny.':hasVehicle&&!vehicleValid?'Zapisany pojazd jest niedostępny.':'';
 return {hasCompanion,hasVehicle,storedCompanion,storedVehicle,companionUnlocked,vehicleUnlocked,companion,vehicle,petValid,vehicleValid,error};
}
function presetSupportLabel50(config,key){
 return key==='companion'?(config.companion===null?'Brak towarzysza':config.petValid?COMPANIONS[config.companion].name:'Niedostępny'):(config.vehicleValid?VEHICLES.find(v=>v.id===config.vehicle).name:'Niedostępny');
}
function equipmentPresetSupportPreview50(c,isSaved=true){
 return '<div class="p50-support">'+['companion','vehicle'].map(key=>{
  const explicit=key==='companion'?c.hasCompanion:c.hasVehicle;
  const unlocked=key==='companion'?c.companionUnlocked:c.vehicleUnlocked;
  const stored=key==='companion'?c.storedCompanion:c.storedVehicle;
  const lockedLabel=key==='companion'?'Legowisko 3/5':'Garaż 3/5';
  const valid=key==='companion'?c.petValid:c.vehicleValid;
  const art=explicit&&valid&&c[key]!==null?(key==='companion'?companionArt(c[key]):vehicleArt(c[key],vehicleStage(c[key]))):'';
  return '<div class="p50-support-row'+(!unlocked?' p501-locked':'')+'">'+(art?'<div class="p50-art">'+art+'</div>':'')+'<div><small>'+(key==='companion'?'Towarzysz':'Transport')+'</small><strong>'+escape(!unlocked?'🔒 '+lockedLabel:explicit?presetSupportLabel50(c,key):isSaved?'Bez zmiany':'Zapisze aktualny wybór')+'</strong>'+(!unlocked&&stored?'<small>Zapisany wybór zachowany, nieaktywny</small>':'')+'</div></div>';
 }).join('')+'</div>';
}
function equipmentPresetCommitSlots50(next){
 const previous=state.equipmentPresets,had=Object.prototype.hasOwnProperty.call(state,'equipmentPresets');
 state.equipmentPresets=next;
 try{if(save()!==true)throw Error('Nie udało się zapisać zestawu. Cofnięto zmianę.');}
 catch(err){if(had)state.equipmentPresets=previous;else delete state.equipmentPresets;throw err;}
}
function equipmentPresetWithSupport50(config,fn){
 const keys=['companion','vehicle'],previous=keys.map(k=>[k,Object.prototype.hasOwnProperty.call(state,k),state[k]]);
 try{
  if(config?.hasCompanion)state.companion=config.companion;
  if(config?.hasVehicle)state.vehicle=config.vehicle;
  return fn();
 }finally{for(const [k,had,val] of previous){if(had)state[k]=val;else delete state[k];}}
}
function equipmentPresetCurrentlyWorn(preset){
 if(!preset?.equip||typeof preset.equip!=='object'||!state.equip)return false;
 const keys=Object.keys(slotLabels);
 const c=equipmentPresetSupport50(preset);
 if(c.error||!c.hasCompanion&&!c.hasVehicle&&!keys.some(key=>!!preset.equip[key]))return false;
 return keys.every(key=>(preset.equip[key]||null)===(state.equip[key]||null))&&(!c.hasCompanion||c.companion===companionId())&&(!c.hasVehicle||c.vehicle===vehicleDef().id);
}
function equipmentPresetPanel(){
 const slots=equipmentPresets();
 return `<section class="panel section ashen-presets-panel ashen-258-presets ashen-v95-preset-frame"><div class="ashen-258-preset-heading"><h3>⚔ Zapisane zestawy</h3><details class="preset212-info"><summary aria-label="Jak używać zestawów?">i</summary><p>Zatrzymaj kursor na numerze, aby podejrzeć zestaw w oknie nad ekwipunkiem. Kliknij go lub dotknij, aby przypiąć podgląd i zarządzać zestawem. Wybierz przedmiot, aby zobaczyć jego parametry. Zielony numer oznacza aktywny zestaw. Zapis obejmuje wyposażenie, od Legowiska 3/5 także towarzysza, a od Garażu 3/5 transport. Wczytanie nie cofa rozwoju i nie kosztuje zasobów. Nieodblokowane lub niezapisane wybory pozostają bez zmiany. Po odblokowaniu nadpisz zestaw, aby zapisać aktualny wybór.</p></details></div>
 <div class="ashen-presets-grid" role="group" aria-label="10 zestawów wyposażenia">${Array.from({length:EQUIPMENT_PRESET_COUNT},(_,i)=>{
 const preset=slots[i],name=preset?.name||`Zestaw ${i+1}`;
 const entries=preset?.equip?Object.entries(preset.equip).filter(([,uid])=>!!uid):[];
 const missing=entries.filter(([,uid])=>!instance(uid)).length;
 const support=equipmentPresetSupport50(preset);
 const worn=!missing&&equipmentPresetCurrentlyWorn(preset);
 const presetGroups=[
  {id:'weapons',title:'BROŃ',icon:'⚔',slots:['right','left']},
  {id:'clothing',title:'ODZIEŻ',icon:'⛨',slots:['head','shirt','outer','hands','pants','boots']},
  {id:'accessories',title:'AKCESORIA',icon:'◇',slots:['extra','extra2','extra3']}
 ];
 const presetRows=new Map(entries);
 const preview=presetGroups.map(group=>{
  const rows=group.slots.filter(slot=>presetRows.has(slot)).map(slot=>{
   const inst=instance(presetRows.get(slot));
   const slotName=escape(slotLabels[slot]||slot);
   if(!inst)return `<li class="preset212-missing"><small>${slotName}</small><span class="bad">Brak przedmiotu</span></li>`;
   const bothHands=def(inst)?.slot==='hand2';
   return `<li class="preset212-row"><button type="button" class="preset212-item item-view-icon" data-item-open="${escape(inst.uid)}" aria-label="${slotName} · ${escape(statsOf(inst).name)}${bothHands?' · Zajmuje obie ręce':''}">${itemIcon(inst)}<span><small>${slotName}</small><strong class="ashen-v29-item-name">${equipmentPresetItemName(inst)}</strong>${bothHands?'<small>Zajmuje obie ręce</small>':''}</span></button></li>`;
  }).join('');
  if(!rows)return '';
  return `<section class="ashen-v33-preset-group ashen-v33-group-${group.id}" aria-label="${group.title}"><h4 class="ashen-v33-group-label"><span aria-hidden="true">${group.icon}</span>${group.title}</h4><ul class="ashen-preset-items">${rows}</ul></section>`;
 }).join('');
 return `<div class="ashen-preset-tile ${preset?'saved':'empty'} ${missing||support.error?'missing':''} ${worn?'is-worn':''} ${ashenPresetOpenIndex===i?'is-open':''}">
  <button type="button" class="ashen-preset-trigger" data-preset-preview="${i}" aria-expanded="${ashenPresetOpenIndex===i}" aria-controls="ashen-preset-preview-${i}" aria-label="${worn?'Założony zestaw: ':'Podgląd: '}${escape(name)}" ${worn?'aria-current="true"':''}><span>${i+1}</span>${preset?`<small>${escape(name)}</small>`:''}</button>
  <div class="ashen-preset-popover ashen-v90-presets" id="ashen-preset-preview-${i}" role="region" aria-label="Zawartość zestawu ${escape(name)}"><div class="ashen-v28-preview-head"><div class="ashen-v90-heading"><span class="ashen-v90-kicker">ASHEN / ARSENAŁ OCALAŁEGO · ZESTAW ${String(i+1).padStart(2,'0')}</span><strong>${escape(name)}</strong></div><button type="button" class="ashen-v28-preview-close" data-preset-preview-close aria-label="Zamknij podgląd">×</button></div>
   <div class="actions ashen-v89-preset-actions"><button type="button" class="primary ashen-v90-equip" data-preset-load="${i}" ${!preset||missing||support.error||state.mission||zone255EquipmentLocked()?'disabled':''}>Aktywuj</button>
   ${preset?`<button type="button" data-preset-rename="${i}" ${zone255EquipmentLocked()?'disabled':''}>Zmień nazwę</button>`:''}
   <button type="button" class="ashen-v90-overwrite" data-preset-save="${i}" ${state.mission||zone255EquipmentLocked()?'disabled':''}>${preset?'Nadpisz':'Zapisz'}</button>
   <button type="button" class="ashen-v90-delete" data-preset-clear="${i}" ${!preset||zone255EquipmentLocked()?'disabled':''}>Usuń</button></div>
   <div class="ashen-v90-counter">${preset?`${entries.length} ${entries.length===1?'zapisany przedmiot':entries.length>=2&&entries.length<=4?'zapisane przedmioty':'zapisanych przedmiotów'}`:'Pusty zestaw'} <span class="ashen-v90-legend">Modyfikatory: <b>prefiks</b> / <em>sufiks</em></span></div>
   ${missing?`<p class="bad small">Brak ${missing} przedmiotów — nie można założyć zestawu.</p>`:''}
   ${support.error?`<p class="bad small">${escape(support.error)} Nie można aktywować zestawu.</p>`:''}
   ${equipmentPresetSupportPreview50(support,!!preset)}
   ${preview?`<div class="ashen-v33-groups">${preview}</div>`:preset?'<p class="small muted">Brak zapisanych przedmiotów.</p>':'<p class="small muted">Zapisz aktualne wyposażenie i odblokowane wybory.</p>'}
  </div>
 </div>`;
 }).join('')}</div></section>`;
}
function equipmentPresetRename(i){
 zone254RequireUnlocked();
 if(!Number.isInteger(i)||i<0||i>=EQUIPMENT_PRESET_COUNT)throw Error('Nieprawidłowy numer zestawu.');
 const preset=equipmentPresets()[i];
 if(!preset)return;
 const input=prompt('Nowa nazwa zestawu (maks. 32 znaki)',preset.name);
 if(input===null)return;
 const name=input.trim();
 if(!name||name.length>32)throw Error('Nazwa zestawu musi mieć od 1 do 32 znaków.');
 if(name===preset.name)return;
 const next=equipmentPresets().slice();next[i]={...preset,name};equipmentPresetCommitSlots50(next);
 message='Zmieniono nazwę zestawu.';render();
 document.querySelector(`[data-preset-rename="${i}"]`)?.focus({preventScroll:true});
}
function equipmentPresetSave(i){
 zone254RequireUnlocked();
 if(!Number.isInteger(i)||i<0||i>=EQUIPMENT_PRESET_COUNT)throw Error('Nieprawidłowy numer zestawu.');
 if(state.mission)throw Error('Nie możesz zmieniać ekwipunku podczas wyprawy.');
 const slots=equipmentPresets(),old=slots[i];
 const name=prompt('Nazwa zestawu (maks. 32 znaki):',old?.name||`Zestaw ${i+1}`);
 if(name===null)return;
 const clean=name.trim();if(!clean||clean.length>32)throw Error('Nazwa zestawu musi mieć od 1 do 32 znaków.');
 if(old&&!confirm(`Nadpisać zapisany zestaw „${old.name}”?`))return;
 const equip={};for(const slot of Object.keys(slotLabels))equip[slot]=state.equip[slot]||null;
 const gate=equipmentPresetSupport50(null),candidate={name:clean,equip};
 // Zachowaj wybory zapisane w V50, jeśli poziom pokoju jeszcze nie pozwala ich używać.
 if(gate.companionUnlocked)candidate.companion=companionId();else if(old&&Object.hasOwn(old,'companion'))candidate.companion=old.companion;
 if(gate.vehicleUnlocked)candidate.vehicle=vehicleDef().id;else if(old&&Object.hasOwn(old,'vehicle'))candidate.vehicle=old.vehicle;
 const c=equipmentPresetSupport50(candidate);if(c.error)throw Error(c.error);
 const next=slots.slice();next[i]=candidate;equipmentPresetCommitSlots50(next);message=`Zapisano zestaw: ${clean}.`;ashenPresetOpenIndex=null;render();
}
function equipmentPresetLoad(i){
 zone254RequireUnlocked();
 if(!Number.isInteger(i)||i<0||i>=EQUIPMENT_PRESET_COUNT)throw Error('Nieprawidłowy numer zestawu.');
 if(state.mission)throw Error('Nie możesz zmieniać ekwipunku podczas wyprawy.');
 const preset=equipmentPresets()[i];if(!preset||!preset.equip)throw Error('Ten zestaw jest pusty.');
 const config=equipmentPresetSupport50(preset);if(config.error)throw Error(config.error+' Nie zmieniono zestawu.');
 const next=emptyEquipment(),used=new Set();
 for(const slot of Object.keys(next)){
  const uid=preset.equip[slot];if(!uid)continue;
  const inst=instance(uid);
  if(!inst)throw Error('W plecaku brakuje przedmiotu z zestawu. Nie zmieniono wyposażenia.');
  if(armoryPending42(inst))throw Error('Przedmiot czeka na zakończenie adaptacji w Zbrojowni.');
  if(used.has(uid)||!itemEquipSlots(inst).includes(slot))throw Error('Zapisany zestaw zawiera niezgodne lub powtórzone przedmioty.');
  used.add(uid);next[slot]=uid;
 }
 if(next.left&&next.right&&def(instance(next.right))?.slot==='hand2')throw Error('Nieprawidłowy zestaw: broń dwuręczna blokuje lewą rękę.');
 const previous=['equip','companion','vehicle'].map(k=>[k,Object.prototype.hasOwnProperty.call(state,k),state[k]]);
 try{
  state.equip=next;if(config.hasCompanion)state.companion=config.companion;if(config.hasVehicle)state.vehicle=config.vehicle;
  pveCombatSummary();if(save()!==true)throw Error('Nie udało się zapisać postaci. Cofnięto aktywację zestawu.');
 }catch(err){for(const [k,had,val] of previous){if(had)state[k]=val;else delete state[k];}throw err;}
 message=`Aktywowano zestaw: ${preset.name}.`;ashenPresetOpenIndex=null;render();
}
function equipmentPresetClear(i){
 zone254RequireUnlocked();
 if(!Number.isInteger(i)||i<0||i>=EQUIPMENT_PRESET_COUNT)throw Error('Nieprawidłowy numer zestawu.');
 const slots=equipmentPresets(),preset=slots[i];if(!preset)return;
 if(!confirm(`Usunąć zapis „${preset.name}”? Przedmioty pozostaną w plecaku.`))return;
 const next=slots.slice();next[i]=null;equipmentPresetCommitSlots50(next);message='Usunięto zapis zestawu.';render();
}

function inventoryShowSelected(){
 if(inventoryStatusFilter==='selected'){
  const previous=inventoryPreSelectionView;
  inventoryPreSelectionView=null;
  inventoryStatusFilter=previous?.status||'all';
  inventoryPage=previous?.page||1;inventoryCriteria=previous?.criteria||'';
  invGroup=previous?.group||'all';invFilter=previous?.filter||'all';
  inventorySearchQuery=previous?.query||'';inventoryQuality=previous?.quality||'all';inventoryFamily=previous?.family||'all';
 }else{
  if(!bulkSelectedItems().length){message='Najpierw zaznacz przedmioty do przeglądu.';render();return;}
  inventoryPreSelectionView={page:inventoryPage,criteria:inventoryCriteria,status:inventoryStatusFilter,group:invGroup,filter:invFilter,query:inventorySearchQuery,quality:inventoryQuality,family:inventoryFamily};
  inventoryStatusFilter='selected';invGroup='all';invFilter='all';inventorySearchQuery='';inventoryQuality=inventoryFamily='all';
 }
 render();
}
function inventoryArtifactRows(){
 if(inventoryQuality!=='all'||!['all','artifacts-all'].includes(invFilter)||!['all','equipped','unequipped'].includes(inventoryStatusFilter))return [];
 const stock=Array.isArray(state.artifactStock)?state.artifactStock:[];
 const rows=stock.filter(x=>x&&x.name&&(inventoryStatusFilter==='all'||(inventoryStatusFilter==='equipped'?!!x.socketItemUid:!x.socketItemUid)));
 const power=x=>window.AshenZone106Power?.tier(x.powerTier)||1;
 const mode=state.inventorySort||'rarity-desc';
 if(mode==='name')rows.sort((a,b)=>a.name.localeCompare(b.name,'pl'));
 else if(mode==='newest')rows.reverse();
 else if(mode==='equipped-first')rows.sort((a,b)=>Number(!!b.socketItemUid)-Number(!!a.socketItemUid));
 else if(mode!=='oldest')rows.sort((a,b)=>(['rarity-asc','power-asc'].includes(mode)?1:-1)*(power(a)-power(b)));
 return rows.map(x=>{
  const name=artifactCatalogName(x.name)||x.name;
  const family=(window.Ashen060Catalog?.artifact_effects||[]).find(e=>e.artifact===name)?.family||'';
  const mounted=x.socketItemUid?instance(x.socketItemUid):null;
  const status=x.socketItemUid?'Osadzony'+(mounted?' · '+(statsOf(mounted)?.name||''):''):artifactCatalogName(name)?'Gotowy do osadzenia':'Archiwalny · brak zgodnego efektu';
  if(inventoryFamily!=='all'&&family!==inventoryFamily)return null;
  if(!matchesInventoryText([name,'artefakt',family,status].join(' ')))return null;
  return ()=>`<article class="inventory-premium-item ashen-inventory-artifact-row" data-inventory-search-text="${escape((name+' artefakt '+family+' '+status).toLocaleLowerCase('pl-PL'))}"><div class="ashen-inventory-artifact-main"><button type="button" class="item-view-icon ashen-inventory-artifact-symbol" data-artifact-stock-open="${escape(x.uid)}" aria-label="Podgląd: ${escape(name)}">${artifactArtMarkup(name)}</button><div><button type="button" class="item-view-name" data-artifact-stock-open="${escape(x.uid)}">${escape(name)}</button><div class="small muted">Artefakt${family?' · '+escape(family):''}</div></div></div><div><strong>Moc ${power(x)}/6</strong><div class="small muted">${escape(status)}</div><button type="button" class="ashen-graphic-inventory-button" data-artifact-stock-open="${escape(x.uid)}">Opis</button></div></article>`;
 }).filter(Boolean);
}
document.addEventListener('input',event=>{
 if(event.target?.id!=='ashen-v39-search'||event.isComposing)return;
 inventorySearchQuery=event.target.value;
 const pos=event.target.selectionStart;
 render();
 const field=document.getElementById('ashen-v39-search');
 if(field){field.focus({preventScroll:true});field.setSelectionRange(pos,pos)}
});
function inventoryFilters216(categories,filters,total){
 const artifacts=invGroup==='artifacts';
 const statuses=[['all','Wszystkie statusy'],['equipped',artifacts?'Osadzone':invGroup==='all'?'Założone lub osadzone':'Założone'],['unequipped',artifacts?'Nieosadzone':invGroup==='all'?'Niezałożone lub nieosadzone':'Niezałożone']];
 if(!artifacts)statuses.push(['locked','Zabezpieczone'],['presets','W zapisanych zestawach'],['available','Do sprzedaży lub złomowania'],['selected','Zaznaczone']);
 const families=[...new Set((window.Ashen060Catalog?.artifact_effects||[]).map(x=>x.family).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pl'));
 const quality=[['all','Wszystkie jakości'],...window.Ashen060Quality.NEW.map((name,i)=>[String(i),name])];
 const sorts=artifacts?[['rarity-desc','Moc malejąco'],['rarity-asc','Moc rosnąco'],['equipped-first','Osadzone na górze'],['name','Nazwa A–Z'],['newest','Ostatnio zdobyte'],['oldest','Najdawniej zdobyte']]:INVENTORY_SORTS;
 const sort=artifacts?({'power-asc':'rarity-asc','power-desc':'rarity-desc','sockets-desc':'rarity-desc'}[state.inventorySort]||state.inventorySort):state.inventorySort;
 const select=(title,id,attr,options,current)=>`<label for="${id}">${title}<select class="input" id="${id}" ${attr}>${options.map(([key,label])=>`<option value="${escape(key)}" ${key===current?'selected':''}>${escape(label)}</option>`).join('')}</select></label>`;
 const active=invGroup!=='all'||inventoryQuality!=='all'||inventoryStatusFilter!=='all'||inventorySearchQuery;
 return `<section id="inventory-filters216" class="panel filters216" aria-label="Filtry ekwipunku">
  <div class="search216"><label for="ashen-v39-search">Szukaj</label>
   <input class="input" id="ashen-v39-search" type="search" placeholder="${artifacts?'Nazwa lub rodzina artefaktu':'Nazwa, prefiks, sufiks lub rodzaj'}" value="${escape(inventorySearchQuery)}" autocomplete="off" spellcheck="false">
   <strong id="ashen-v39-count" aria-live="polite">Wyniki: ${total}</strong>
   <button type="button" data-inventory-status-reset ${active?'':'disabled'}>Wyczyść filtry</button>
  </div>
  <div class="inventory-group-nav">${categories.map(([id,label])=>`<button type="button" aria-pressed="${invGroup===id}" class="inventory-group-choice ${invGroup===id?'chosen':''}" data-inv-group="${id}">${label}</button>`).join('')}</div>
  <div class="options216">
   ${filters.length>1?select('Rodzaj','kind216','',filters,invFilter):''}
   ${artifacts?select('Rodzina','family216','',[['all','Wszystkie rodziny'],...families.map(f=>[f,f])],inventoryFamily):select('Jakość','quality216','',quality,inventoryQuality)}
   ${select('Status','ashen-v42-status','data-inventory-status',statuses,inventoryStatusFilter)}
   ${select('Sortowanie','ashen-inventory-sort','data-inventory-sort',sorts,sort||'rarity-desc')}
  </div>
 </section>`;
}
function inventory(){
 const categories=[['all','▣ Wszystko','all'],['sockets','◇ Z gniazdami','socketed'],['weapons','⚔ Broń','weapons-all'],['clothing','⬡ Odzież i pancerz','clothing-all'],['accessories','◈ Akcesoria','accessories-all'],['artifacts','✧ Artefakty','artifacts-all']];
 const filtersByGroup={all:[],sockets:[['socketed','Wszystkie z gniazdami'],['free-sockets','Z wolnym gniazdem'],['full-sockets','Wszystkie zajęte']],weapons:[['weapons-all','Wszystkie bronie'],...Object.entries(WEAPON_CATEGORIES).map(([id,v])=>[id,v.name])],clothing:[['clothing-all','Cała odzież'],['shirt','Koszulki'],['pants','Spodnie'],['boots','Buty'],['outer','Kurtki / pancerze'],['head','Nakrycia głowy'],['hands','Rękawice / karwasze']],accessories:[['accessories-all','Wszystkie akcesoria']],artifacts:[['artifacts-all','Wszystkie artefakty']]};
 const filters=filtersByGroup[invGroup]||[];
 const artifactRows=inventoryArtifactRows();
 const visible=inventorySortEntries(state.inventory.map(inst=>({inst,o:statsOf(inst)})).filter(x=>x.o&&inventoryMatchesFilter(x.inst,invFilter)&&inventoryMatchesStatus(x.inst)&&matchesInventoryCriteria(x.inst,x.o)));
 const {onPage,extras,pager,total}=inventoryWindow(visible,artifactRows);
 for(const uid of [...bulkSelected])if(!eligibleForBulk(instance(uid)))bulkSelected.delete(uid);
 const selectedForBulk=bulkSelectedItems();
 const bulkSum=bulkTotals(selectedForBulk);
 const eligibleShown=bulkEligibleVisible(invFilter);
 const allShown=eligibleShown.length>0&&eligibleShown.every(x=>bulkSelected.has(x.uid));
 const eligibleShownIds=new Set(eligibleShown.map(inst=>inst.uid));
 const selectedInView=selectedForBulk.filter(inst=>eligibleShownIds.has(inst.uid)).length;
 const selectedOutsideView=selectedForBulk.length-selectedInView;
 const availableAll=state.inventory.filter(eligibleForBulk).length;
 const count=selectedForBulk.length,reviewing=inventoryStatusFilter==='selected';
 const matches=visible.filter(x=>eligibleForBulk(x.inst)).length;
 const blocked=!count||zone255EquipmentLocked();
 const opened=document.querySelector('.bulk219')?.open??false;
 const bulkUi=invGroup==='artifacts'?'':`<details class="bulk219 inventory-bulk-panel" ${opened||reviewing?'open':''}>
 <summary><strong>Operacje zbiorcze</strong><span aria-live="polite">Zaznaczono <b>${count}</b>${selectedOutsideView?` · Poza stroną <b class="warn219">${selectedOutsideView}</b>`:''}</span></summary>
 <div class="tools219">
 <div class="group219">
 <button data-action="bulk-visible" ${eligibleShown.length?'':'disabled'}>${allShown?'Odznacz stronę':'Zaznacz stronę'} (${eligibleShown.length})</button>
 ${!reviewing&&matches>eligibleShown.length&&matches<availableAll?`<button data-action="bulk-filtered">Zaznacz wyniki (${matches})</button>`:''}
 ${!reviewing?`<button data-action="bulk-all" ${availableAll?'':'disabled'}>Zaznacz cały ekwipunek (${availableAll})</button>`:''}
 <button data-action="bulk-show-selected" ${count||reviewing?'':'disabled'}>${reviewing?'Wróć do filtrów':'Pokaż zaznaczone'}</button>
 <button data-action="bulk-clear" ${count?'':'disabled'}>Odznacz wszystko</button>
 </div>
 ${!reviewing?`<div class="group219"><select id="ashen-v41-rarity" class="input" aria-label="Jakość w wynikach">${['Tylko zwykłe','Do rzadkich włącznie','Do epickich włącznie','Do legendarnych włącznie'].map((label,i)=>`<option value="${i}" ${String(i)===bulkRarityThreshold?'selected':''}>${label}</option>`).join('')}</select><button data-action="bulk-rarity-select" ${matches?'':'disabled'}>Dodaj z wyników</button></div>`:''}
 ${count?`<div class="qualities219">${escape(bulkSelectedQualitySummary(selectedForBulk))}</div>
 <div class="values219"><div><strong>${bulkSum.credits.toLocaleString('pl-PL')} kr.</strong><button data-action="bulk-sell" ${blocked?'disabled':''}>Sprzedaj (${count})</button></div>
 <div><strong>${escape(salvageLabel(bulkSum.mats))}</strong><button data-action="bulk-salvage" ${blocked?'disabled':''}>Zezłomuj (${count})</button></div></div>`:''}
 </div></details>`;
 return section('Ekwipunek',`${zone254EquipmentStatus()}${equipmentPresetPanel()}
 <div class="inventory-premium-layout">
   <div class="inventory-premium-maincol">
     <div class="equip-stage section inventory-premium-stage ashen-v94-equip-frame">
       <div class="paperdoll-wrap gear213"><div class="paperdoll-title"><h3>Wyposażenie postaci</h3><div class="small muted v8-level">Poziom ${state.level}</div></div>
         <div class="paperdoll">
           <div class="paperdoll-col paperdoll-left">${['head','shirt','right','pants'].map(slot=>slotChip(slot,state.equip[slot])).join('')}</div>
           <div class="figure-stage" data-origin="${normalizeOrigin(state.origin)}" data-gender="${normalizeGender(state.gender)}"><img class="inventory-figure" src="${characterFigure(state.origin,state.gender)}" alt="Sylwetka postaci ${escape(state.name)}"><div class="figure-caption"><strong>${escape(state.name)}</strong>${originTitle(state.origin,state.gender)}</div></div>
           <div class="paperdoll-col paperdoll-right">${['hands','outer','left','boots'].map(slot=>slotChip(slot,state.equip[slot])).join('')}</div>
           <div class="gear213-accessories">${['extra','extra2','extra3'].map(slot=>slotChip(slot,state.equip[slot])).join('')}</div>
         </div>
       </div>
     </div>
   </div>
   ${inventorySummaryPanels()}
 </div>
 ${artifactFamilyProgressPanel(false,true)}
 <div class="inventory-controls-panel">
   ${inventoryFilters216(categories,filters,total)}
   ${bulkUi}
 </div>
 ${pager}<div class="inventory-premium-list">${onPage.map(({inst,o})=>inventoryItemCard(inst,o)).join('')}${extras.map(draw=>draw()).join('')}<p class="panel muted" id="ashen-v39-empty-search" ${total?'hidden':''}>Brak przedmiotów spełniających wybrane kryteria. Zmień filtr lub wyszukiwanie.</p></div>${pager}`)}

function specialLoot(r){const p=r?.special||{},s=r?.supplies||{};
 const rare=(p.cores||p.schematics)?`<div class="notice" style="margin-top:10px"><strong>Rzadkie znaleziska:</strong> ${[p.cores?`⚙ Rdzeń technologiczny × ${p.cores}`:'',p.schematics?`📜 Schemat przedwojenny × ${p.schematics}`:''].filter(Boolean).join(' · ')}</div>`:'';
 const supplies=[s.food?`🥫 Żywność × ${s.food}`:'',s.water?`💧 Czysta woda × ${s.water}`:'',s.medical?`✚ Zaopatrzenie medyczne × ${s.medical}`:''].filter(Boolean);
 return rare+(supplies.length?`<div class="notice" style="margin-top:7px"><strong>Zaopatrzenie z wyprawy:</strong> ${supplies.join(' · ')}</div>`:'');}
function foundLootPreview(r){return `<div class="panel section"><h3 style="color:var(--gold)">Ostatnia ukończona wyprawa: ${escape(r.location)}</h3><p class="small muted">${escape(r.at)}</p><p>Znalazłeś:</p>${(r.drops||[]).map(x=>`<details class="loot-detail"><summary><div class="loot-row">${lootDetailButton(x)}<div>${lootDetailName(x)}${lootAffixBadges(x)}<div class="small muted">Kliknij, aby rozwinąć opis</div></div></div></summary><div class="small muted">${escape(x.details||'Brak zapisanych parametrów')} · ${escape(x.slot?slotName(x.slot):'')}${(x.effects||[]).map(e=>`<div>↳ ${escape(e.name)}: ${escape(e.description)}</div>`).join('')}</div></details>`).join('')||'<p class="muted">Sprawdź starszy raport w zakładce Raporty.</p>'}${r.artifactFind?`<div class="panel"><strong>✧ Znaleziono artefakt: ${escape(r.artifactFind.name)}</strong><p class="small muted">Przeniesiono do Magazynu artefaktów, nie zajmuje miejsca zwykłego łupu.</p></div>`:''}${specialLoot(r)}<button data-page="inventory">Przejdź do ekwipunku</button></div>`}
function reports(){const ah=arenaData().history;return section('Raporty walk',`<div class="arena-report-links"><h3>⚔ Raporty Starć (${ah.length})</h3><p class="small muted">Szczegółowy przebieg i podsumowanie obrażeń znajdziesz w zakładce Starcia.</p>${ah.slice(0,5).map(x=>`<div class="arena-report-brief"><span class="${arenaOutcomeClass(x)}">${arenaOutcomeSymbol(x)} ${arenaOutcomeLabel(x)} · Etap ${x.stage} — ${escape(x.name)}</span><span>${escape(x.at)}</span></div>`).join('')||'<p class="muted small">Nie rozegrano jeszcze starcia.</p>'}<button data-page="arena">Przejdź do Starć</button></div>`+(state.reports.length?`<div class="stack">${state.reports.map((r,i)=>`<div class="panel"><div class="row wrap"><strong class="${r.won?'good':'bad'}">${r.won?'ZWYCIĘSTWO':'PORAŻKA'} · ${escape(r.location)}</strong><span class="small muted">${escape(r.at)}</span></div><p>Przeciwnik: ${escape(r.enemy)}</p>${damageReportPanel(r)}${anomalyReportPanel(r)}${explorationReportPanel(r)}<p class="tag">+${r.xp} XP · +${r.scrap} złomu ${r.levels?'· Awans: +'+r.levels+' poziom':''}</p>${r.artifactFind?`<p class="small">✧ Artefakt: <strong>${escape(r.artifactFind.name)}</strong> (magazyn artefaktów)</p>`:''}${specialLoot(r)}<div class="small"><strong>Znalazłeś (${r.drops?.length||Number(!!r.drop)}):</strong><div class="loot-list">${(r.drops|| (r.drop?[{name:r.drop,rarity:r.dropRarity}]:[])).map(x=>`<details class="loot-detail"><summary><div class="loot-row">${lootDetailButton(x)}<div>${lootDetailName(x)}${lootAffixBadges(x)}<div class="small muted">Kliknij, aby rozwinąć opis</div></div></div></summary><div class="small muted">${escape(x.details||((x.uid&&instance(x.uid))?statDetails(statsOf(instance(x.uid))):'Szczegóły nie były zapisywane w tej wersji raportu.'))}<br>Rzadkość: ${escape(x.rarity||'Nieznana')} · ${escape(x.slot?slotName(x.slot):'Przedmiot ze starszego raportu')}${(x.effects||[]).map(e=>`<div>↳ ${escape(e.name)}: ${escape(e.description)}</div>`).join('')}</div></details>`).join('')||'Brak'}</div></div><details ${i===0?'open':''}><summary>Przebieg walki</summary>${r.lines.map(line=>`<div class="report small">${escape(line)}</div>`).join('')}</details></div>`).join('')}</div>`:'<div class="panel muted">Brak raportów. Wykonaj pierwszą wyprawę.</div>'))}

const HIDEOUT_OPTIONS={
 left:[['none','Puste'],['bed','Łóżko polowe'],['chair','Fotel'],['crate','Skrzynie']],
 center:[['none','Puste'],['table','Stół'],['workbench','Stół warsztatowy'],['rug','Dywan']],
 right:[['none','Puste'],['nightstand','Szafka nocna'],['shelf','Regał'],['locker','Szafa metalowa'],['radio','Radiostacja']],
 wall:[['none','Pusta ściana'],['poster','Plakat'],['map','Mapa Pustkowi'],['trophy','Trofeum']],
 light:[['candle','Świeca'],['bulb','Żarówka'],['neon','Lampa LED']]
};
// Meble to WYŁĄCZNIE wygląd. Premie w przyszłości wynikają z rozwoju pomieszczeń.
const FURNITURE_PLAN={
 bed:{title:'Łóżko',slot:'left',id:'bed',levels:[
  {level:1,name:'Łóżko polowe',scrap:70,mat:'tkanina',qty:15,credits:0},
  {level:20,name:'Łóżko wzmocnione',scrap:240,mat:'skora',qty:50,credits:650},
  {level:30,name:'Łóżko przedwojenne',scrap:530,mat:'tkanina',qty:130,credits:1800}]},
 table:{title:'Stół',slot:'center',id:'table',levels:[
  {level:1,name:'Stół z odzysku',scrap:65,mat:'czesci',qty:8,credits:0},
  {level:20,name:'Stół warsztatowy',scrap:200,mat:'czesci',qty:35,credits:450},
  {level:30,name:'Stół techniczny',scrap:430,mat:'elektronika',qty:60,credits:1500}]},
 nightstand:{title:'Szafka',slot:'right',id:'nightstand',levels:[
  {level:1,name:'Metalowa szafka nocna',scrap:50,mat:'tworzywo',qty:7,credits:0},
  {level:20,name:'Szafka zamykana',scrap:180,mat:'czesci',qty:28,credits:400},
  {level:30,name:'Szafka modułowa',scrap:380,mat:'elektronika',qty:55,credits:1250}]}
};
function hideoutDefault(){return {left:'bed',center:'none',right:'none',wall:'none',light:'candle'}}
function furnitureState(){
 // Starsze zapisy zachowują istniejące umeblowanie bez ponownego płacenia.
 if(!state.furniture||typeof state.furniture!=='object'||Array.isArray(state.furniture)){
  const old=state.hideout||{};
  state.furniture={bed:old.left==='bed'?1:0,table:old.center==='table'?1:0,nightstand:old.right==='nightstand'?1:0};
 }
 for(const key of Object.keys(FURNITURE_PLAN)){
  const n=state.furniture[key];if(!Number.isInteger(n)||n<0||n>3)state.furniture[key]=0;
 }
 return state.furniture;
}
function hideoutState(){
 const defaults=hideoutDefault();if(!state.hideout||typeof state.hideout!=='object')state.hideout={...defaults};
 const f=furnitureState();
 for(const k of ['wall','light'])if(!HIDEOUT_OPTIONS[k].some(x=>x[0]===state.hideout[k]))state.hideout[k]=defaults[k];
 // Wystrój dotychczasowych postaci migruje do systemu mebli; łóżko zawsze zajmuje swój slot.
 state.hideout.left='bed';state.hideout.center=f.table?'table':'none';state.hideout.right=f.nightstand?'nightstand':'none';
 return state.hideout;
}
function furnitureUpgrade(key){
 const f=furnitureState(),plan=FURNITURE_PLAN[key];if(!plan)return;
 const current=f[key],next=plan.levels[current];if(!next){message='Ten mebel ma już najwyższy wariant.';render();return}
 if(state.level<next.level){message=`Wariant ${next.name} wymaga poziomu ${next.level}.`;render();return}
 if(state.scrap<next.scrap||getStock(next.mat)<next.qty||state.credits<next.credits){message='Brakuje surowców lub kredytów na ten wariant.';render();return}
 const cost=`${next.scrap} złomu, ${next.qty} ${materialLabels[next.mat].toLowerCase()}${next.credits?' i '+next.credits+' kredytów':''}`;
 if(!confirm(`Wykonać: ${next.name}?\nKoszt: ${cost}\nMeble są wyłącznie wizualne.`))return;
 state.scrap-=next.scrap;state.materials[next.mat]-=next.qty;state.credits-=next.credits;f[key]=current+1;
 message='Utworzono: '+next.name+'. Zapisano w kryjówce.';save();render();
}
function furnitureControls(){
 const f=furnitureState();return `<div class="furniture-catalog">${Object.entries(FURNITURE_PLAN).map(([key,plan])=>{
 const stage=f[key],next=plan.levels[stage],current=stage?plan.levels[stage-1].name:key==='bed'?'Materac zastępczy':'Puste miejsce';
 const label=next?`${next.scrap} złomu · ${next.qty} ${materialLabels[next.mat]}${next.credits?' · '+next.credits+' kr.':''}`:'Wszystkie 3 warianty odblokowane';
 const locked=next&&state.level<next.level;const unaffordable=next&&(state.scrap<next.scrap||getStock(next.mat)<next.qty||state.credits<next.credits);
 return `<div class="furniture-card"><h3>${plan.title} · ${stage}/3</h3><p class="small muted">Obecnie: <strong>${current}</strong>${key==='bed'?' · wymagane w sypialni':''}</p><p class="small muted">${next?`Następny: ${next.name} (poziom postaci ${next.level})`:'Mebel ukończony'}</p><p class="small muted">${label}</p>${next?`<button class="${!locked&&!unaffordable?'primary':''}" data-furniture-upgrade="${key}" ${locked||unaffordable?'disabled':''}>${locked?'Od poziomu '+next.level:stage?'Ulepsz do wariantu '+(stage+1):'Wykonaj mebel'}</button>`:'<span class="tag">Maksymalny wariant</span>'}</div>`}).join('')}</div><p class="hideout-hint">Na razie tylko pierwszy wariant ma własną grafikę WebP. Wyższe warianty otrzymują rozpoznawalne dodatki wizualne; docelowo podmienimy je na oddzielne ilustracje. Żaden mebel nie zmienia statystyk ani nagród z wypraw.</p>`;
}
function hideoutSvgThing(slot,id){if(id==='none')return '';
 // Grafiki umeblowania sa oddzielnymi assetami w folderze furniture.
 // Pozostale wybory zachowuja dotychczasowe rysunki SVG.
 const furniture={
   'left:bed':{path:'bed-rusty.webp',x:-40,y:302,w:500,h:272},
   'center:table':{path:'table-rusty.webp',x:500,y:334,w:246,h:182},
   'right:nightstand':{path:'nightstand-metal.webp',x:780,y:360,w:122,h:150}
 };
 const art=furniture[slot+':'+id];
 if(art){
 const key=slot==='left'?'bed':slot==='center'?'table':'nightstand',stage=furnitureState()[key];
 if(!stage){return key==='bed'?`<g><ellipse cx="252" cy="495" rx="158" ry="19" fill="#090c0d" opacity=".4"/><path d="M105 450L298 421L407 470L205 509Z" fill="#696354" stroke="#a79879" stroke-width="7"/><path d="M135 447L189 431L225 447L170 460Z" fill="#99917d"/></g>`:'';}
 const image=`<ellipse cx="${art.x+art.w/2}" cy="${Math.min(526,art.y+art.h-6)}" rx="${art.w*.38}" ry="13" fill="#06090a" opacity=".35"/><image href="./assets/bunker/furniture/${art.path}" x="${art.x}" y="${art.y}" width="${art.w}" height="${art.h}" preserveAspectRatio="xMidYMax meet"/>`;
 const enhancements=stage===2?(key==='bed'?`<path d="M100 495L386 496" stroke="#819aa0" stroke-width="8" opacity=".6"/>`:key==='table'?`<path d="M498 411h121" stroke="#abc2ae" stroke-width="7" opacity=".75"/>`:`<rect x="780" y="405" width="28" height="11" rx="3" fill="#b3aa7c" opacity=".9"/>`):stage===3?(key==='bed'?`<path d="M106 495L385 495" stroke="#bda77d" stroke-width="11" opacity=".75"/><rect x="140" y="424" width="64" height="12" rx="4" fill="#6d9b92"/>`:key==='table'?`<path d="M490 410h144" stroke="#9ad2d3" stroke-width="9" opacity=".8"/><rect x="519" y="380" width="57" height="22" rx="3" fill="#4e817e"/>`:`<rect x="775" y="405" width="38" height="14" rx="4" fill="#93ced2" opacity=".85"/>`):'';
 return `<g>${image}${enhancements}</g>`;
 }

 const dark='#273035',iron='#626f70',glow='#d8a25c',wood='#65503a';
 let content='';
 if(id==='bed')content=`<ellipse cx="10" cy="96" rx="142" ry="20" fill="#070a0d" opacity=".45"/><path d="M-136 38 L-41 -4 L124 33 L34 83 Z" fill="#4b4b46" stroke="#979081" stroke-width="3"/><path d="M-108 28 L-53 4 L-6 20 L-59 45 Z" fill="#9e9886"/><path d="M-59 45 L34 83 L124 33 L105 48 L35 95 L-65 58 Z" fill="#3f5147"/><path d="M-128 39 L-128 76 M35 88 L35 109 M124 38 L124 77" stroke="#899196" stroke-width="6"/>`;
 if(id==='chair')content=`<ellipse cx="0" cy="104" rx="92" ry="18" fill="#070a0d" opacity=".5"/><path d="M-64 -53 L58 -53 L53 25 L-61 25 Z" fill="#46534f" stroke="#8c7961" stroke-width="6"/><path d="M-70 28 L68 28 L43 69 L-40 69 Z" fill="#34413d" stroke="#a18a6a" stroke-width="5"/><path d="M-51 69 L-57 105 M40 69 L49 105" stroke="#6f7471" stroke-width="7"/><path d="M-70 -2 L-105 15 L-90 50 M58 -2 L91 15 L88 50" fill="none" stroke="#8c7961" stroke-width="8"/>`;
 if(id==='crate')content=`<ellipse cy="103" rx="120" ry="17" fill="#070a0d" opacity=".4"/><path d="M-107 -8 L-13 -38 L87 -7 L-8 22 Z" fill="#766045" stroke="#a88e60" stroke-width="3"/><path d="M-107 -8 L-8 22 L-8 91 L-107 61 Z" fill="#52412e" stroke="#a88e60" stroke-width="3"/><path d="M-8 22 L87 -7 L87 63 L-8 91 Z" fill="#655038" stroke="#a88e60" stroke-width="3"/><path d="M-99 4 L-17 29 M-99 48 L-17 78 M1 30 L80 4 M1 77 L80 52" stroke="#a17a47" stroke-width="6"/>`;
 if(id==='table')content=`<ellipse cy="99" rx="135" ry="17" fill="#070a0d" opacity=".4"/><path d="M-120 -15 L5 -56 L125 -18 L0 24 Z" fill="#6d5840" stroke="#b49c74" stroke-width="4"/><path d="M-112 -6 L-112 88 M107 -8 L107 89 M0 22 L0 103" stroke="#555d5a" stroke-width="9"/><path d="M-80 -19 L3 -46 L87 -19" fill="none" stroke="#928368" stroke-width="3"/>`;
 if(id==='workbench')content=`<ellipse cy="106" rx="140" ry="16" fill="#070a0d" opacity=".4"/><path d="M-126 -10 L8 -49 L127 -12 L-8 27 Z" fill="#5f5344" stroke="#aba08a" stroke-width="4"/><path d="M-111 14 L-111 98 M113 12 L113 97 M-9 31 L-9 101" stroke="#556569" stroke-width="9"/><rect x="-43" y="-78" width="80" height="31" rx="3" fill="#3d474b" stroke="#768687" stroke-width="3"/><path d="M-26 -59 l19-16 6 5 -19 16 M15 -57 l14 -13" stroke="#adb8b8" stroke-width="5"/><circle cx="60" cy="-32" r="14" fill="#353f45" stroke="#93a3a7" stroke-width="4"/>`;
 if(id==='rug')content=`<path d="M-128 11 L10 -59 L138 13 L-1 89 Z" fill="#574742" stroke="#897668" stroke-width="5"/><path d="M-99 11 L9 -39 L109 13 L-1 68 Z" fill="none" stroke="#b49d77" stroke-width="4"/><path d="M-53 10 L9 -18 L62 11 L0 45 Z" fill="#7a6254"/>`;
 if(id==='shelf')content=`<ellipse cy="110" rx="106" ry="15" fill="#070a0d" opacity=".4"/><path d="M-90 -122 L84 -122 L84 100 L-90 100 Z" fill="#27343a" stroke="#85908a" stroke-width="8"/><path d="M-85 -52 H81 M-85 14 H81 M-85 76 H81" stroke="#8d8e7c" stroke-width="9"/><rect x="-67" y="-102" width="47" height="44" fill="#736c5c"/><rect x="7" y="-94" width="51" height="32" fill="#4d665b"/><rect x="-65" y="-35" width="25" height="40" fill="#726e53"/><rect x="-30" y="-40" width="38" height="45" fill="#4d585c"/><rect x="22" y="-27" width="41" height="29" fill="#877356"/><rect x="-70" y="27" width="50" height="45" fill="#555344"/><rect x="20" y="35" width="43" height="35" fill="#6e735d"/>`;
 if(id==='locker')content=`<ellipse cy="111" rx="92" ry="16" fill="#070a0d" opacity=".4"/><path d="M-78 -128 H79 V106 H-78Z" fill="#414d50" stroke="#85918b" stroke-width="8"/><path d="M0 -124 V105" stroke="#202a2c" stroke-width="6"/><path d="M-63 -111 H-11 V-91 H-63z M15 -111 H65 V-91 H15z" fill="#202c2f"/><path d="M-64 -63 h47 M20 -63 h44 M-64 -49 h47 M20 -49 h44" stroke="#9ba5a0" stroke-width="4"/><path d="M-12 -19 V22 M12 -19 V22" stroke="#b2a58b" stroke-width="7"/>`;
 if(id==='radio')content=`<ellipse cy="111" rx="113" ry="16" fill="#070a0d" opacity=".4"/><path d="M-105 14 L-105 100 M100 16 V100" stroke="#626e6a" stroke-width="8"/><path d="M-124 13 H117" stroke="#8c7755" stroke-width="15"/><rect x="-73" y="-80" width="145" height="94" rx="8" fill="#354344" stroke="#91a39d" stroke-width="5"/><rect x="-51" y="-59" width="61" height="44" fill="#172b32" stroke="#648c8e" stroke-width="2"/><path d="M-45 -26 q25 -28 48 0" fill="none" stroke="#a0bca0" stroke-width="3"/><circle cx="46" cy="-37" r="14" fill="#a38e6a"/><path d="M65 -80 L90 -153" stroke="#a5abaa" stroke-width="5"/>`;
 if(id==='poster')content=`<path d="M-70 -85 H70 V85 H-70Z" fill="#715442" stroke="#a9a093" stroke-width="5"/><path d="M-40 35 L-12 -34 L10 9 L29 -39 L47 38Z" fill="#423d36"/><text x="0" y="64" font-size="13" text-anchor="middle" letter-spacing="2" fill="#ddc38e">PRZETRWAJ</text>`;
 if(id==='map')content=`<path d="M-92 -76 L-30 -89 L24 -74 L88 -91 V87 L26 68 L-31 82 L-92 71Z" fill="#b1a084" stroke="#6a5c48" stroke-width="5"/><path d="M-30 -89 V82 M24 -74 V68" stroke="#675b48" stroke-width="2"/><path d="M-70 22 Q-20 -49 15 -4 T70 -30" fill="none" stroke="#665c4c" stroke-width="5" stroke-dasharray="8 6"/><circle cx="20" cy="-2" r="9" fill="#8d4139"/>`;
 if(id==='trophy')content=`<path d="M-8 -82 h16 v50 h-16z" fill="#7c8b83"/><path d="M-43 -59 Q-23 -80 0 -62 Q23 -80 43 -59 Q51 -28 23 -17 L12 5 H-12 L-23 -17 Q-51 -28 -43 -59Z" fill="#695d4d" stroke="#b8a17d" stroke-width="5"/><path d="M-13 14 H13 L20 57 H-20 Z" fill="#726452"/><path d="M-33 65 H33" stroke="#b8a17d" stroke-width="9"/>`;
 return content?`<g transform="translate(${slot==='left'?218:slot==='center'?488:slot==='right'?759:480} ${slot==='wall'?174:405})">${content}</g>`:'';
}
const bedroomBackgroundByLevel=lvl=>`./assets/bunker/rooms/bedroom-level${Math.max(1,Math.min(5,lvl))}.webp?v=sypialnia-nowa-seria-20261209`;
function hideoutScene(h,lvl=roomLevel('bedroom')){
 const roomLabel=['Poziom 1 — surowa sypialnia','Poziom 2 — odnowiona sypialnia','Poziom 3 — wyposażona sypialnia','Poziom 4 — rozbudowana sypialnia','Poziom 5 — w pełni rozwinięta sypialnia'][lvl-1];
 // Cała scena pochodzi z jednej gotowej ilustracji. Żadnych nakładek z meblami.
 return `<svg viewBox="0 0 960 540" role="img" aria-label="Sypialnia Schronu 17: ${roomLabel}" xmlns="http://www.w3.org/2000/svg"><rect width="960" height="540" fill="#151b20"/><image href="${bedroomBackgroundByLevel(lvl)}" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid meet"/></svg>`;
}

function hideoutChoice(key,current){return `<div class="hideout-group"><h3>${({left:'Lewa strona pomieszczenia',center:'Środek pomieszczenia',right:'Prawa strona pomieszczenia',wall:'Dekoracja ścienna',light:'Oświetlenie'})[key]}</h3><div class="hideout-choice">${HIDEOUT_OPTIONS[key].map(([id,title])=>`<button type="button" data-hideout-slot="${key}" data-hideout-item="${id}" class="${id===current?'selected':''}" aria-pressed="${id===current}">${escape(title)}</button>`).join('')}</div></div>`}
function setHideoutItem(slot,id){if(!['wall','light'].includes(slot)||!HIDEOUT_OPTIONS[slot]?.some(x=>x[0]===id))return;hideoutState()[slot]=id;message='Zmieniono wyposażenie Schronu 17. Zapisano ustawienie.';save();render()}

const BUNKER_ROOMS={bedroom:{name:'Sypialnia',desc:'Osobiste pomieszczenie Wędrowca. Każdy poziom ma gotową scenę bez nakładanych mebli.',unlock:'Gotowe sceny rozwoju',future:'W przyszłości: komfort i odpoczynek'},storage:{name:'Magazyn',desc:'Pomieszczenie do przechowywania materiałów i zdobyczy. Stan surowców jest już dostępny w istniejącym Magazynie.',unlock:'Podgląd surowców',future:'W przyszłości: pojemność składowania'},workshop:{name:'Warsztat',desc:'Miejsce przerabiania zdobyczy i ulepszania ekwipunku. Korzysta z istniejącego systemu ulepszeń +1 do +5.',unlock:'Ulepszanie przedmiotów',future:'W przyszłości: nowe receptury i projekty'},
 sanctuary:{name:'Legowisko towarzyszy',desc:'Przestrzeń wypoczynku i treningu zwierząt. Każdy poziom wzmacnia bonus aktywnego towarzysza; tylko jedno zwierzę daje premie w danej chwili.',unlock:'Silniejszy aktywny towarzysz',future:'Kolekcja i trening towarzyszy'},
 garage:{name:'Garaż',desc:'Baza napraw i przygotowania pojazdów. Wzmacnia skrócenie czasu zwykłych wypraw wykonywanych pojazdem; nie dotyczy podróży pieszych ani ekspedycji frakcyjnych.',unlock:'Krótszy czas wypraw pojazdem',future:'W przyszłości: rozbudowa floty'},
 infirmary:{name:'Ambulatorium',desc:'Punkt medyczny Schronu 17. Rozbudowa zwiększa maksymalne PŻ postaci we wszystkich obliczeniach walki.',unlock:'Więcej punktów życia',future:'W przyszłości: leczenie i medykamenty'}};
let activeBunkerRoom='bedroom';
// Schron 17: poziom schronu nie jest poziomem ulepszenia pokoju (1–5).
// Przełącznik jest wyłącznie stanem widoku; nie modyfikuje zapisów i bonusów.
let activeBunkerFloor=1;
// V28: ephemeral display-only simulation, never persisted or used in combat/roomLevel.
let bunkerPreview28=null,bunkerPreviewOwner28=null,bunkerPreviewOpen28=false;
let bunkerTestOwner30=null;
function bunkerTestActive30(){return bunkerTestOwner30===state;}
function bunkerTestExit30(){bunkerTestOwner30=null;bunkerPreviewReset28();bunkerPreviewOpen28=false;bunkerUpcomingLevels282={};}
function bunkerBonuses30(){return '<details class="b30-bonuses"><summary>Aktywne premie Schronu 17</summary><div>'+Object.entries(BUNKER_ROOMS).map(([id,r])=>`<section><strong>${r.name} · ${roomLevel(id)}/5</strong><small>${roomBonusText(id)}</small></section>`).join('')+'</div></details>';}

function bunkerPreviewActive28(){return bunkerPreview28!==null&&bunkerPreviewOwner28===state;}
function bunkerViewLevel28(id){return bunkerTestActive30()&&bunkerPreviewActive28()?bunkerPreview28[id]:roomLevel(id);}
function bunkerPreviewReset28(){bunkerPreview28=null;bunkerPreviewOwner28=null;}
function bunkerPreviewStart28(){
 if(!bunkerPreviewActive28()){bunkerPreview28=Object.fromEntries(Object.keys(BUNKER_ROOMS).map(id=>[id,roomLevel(id)]));bunkerPreviewOwner28=state;}
}
function bunkerPreviewAll28(level){
 if(!bunkerTestActive30()||!Number.isInteger(level)||level<1||level>5)return;
 bunkerPreviewStart28();for(const id of Object.keys(BUNKER_ROOMS))bunkerPreview28[id]=level;
}
function bunkerPreviewStep28(id,delta){
 if(!bunkerTestActive30()||!Object.prototype.hasOwnProperty.call(BUNKER_ROOMS,id)||![-1,1].includes(delta))return;
 bunkerPreviewStart28();bunkerPreview28[id]=Math.max(1,Math.min(5,bunkerPreview28[id]+delta));
}
function bunkerPreviewPanel28(){
 const active=bunkerPreviewActive28();
 return `<section class="b28-lab"><button type="button" class="b28-lab-toggle" data-bunker-preview-toggle="1" aria-expanded="${bunkerPreviewOpen28}">${bunkerPreviewOpen28?'▾':'▸'} Narzędzia testowe kryjówki</button>${bunkerPreviewOpen28?`<div class="b28-lab-body"><div class="b28-lab-top"><strong>Symulacja poziomów — bez kosztów</strong><div class="actions">${[1,2,3,4,5].map(n=>`<button type="button" data-bunker-preview-all="${n}">Wszystko ${n}</button>`).join('')}<button type="button" data-bunker-preview-reset="1" ${active?'':'disabled'}>Wróć do stanu bazy</button></div></div><div class="b28-lab-grid">${Object.entries(BUNKER_ROOMS).map(([id,r])=>`<div class="b28-lab-row"><span>${r.name}</span><div class="b28-step"><button type="button" data-bunker-preview-step="${id}:-1" aria-label="Obniż poziom: ${r.name}" ${bunkerViewLevel28(id)<=1?'disabled':''}>−</button><strong>${bunkerViewLevel28(id)}/5</strong><button type="button" data-bunker-preview-step="${id}:1" aria-label="Podnieś poziom: ${r.name}" ${bunkerViewLevel28(id)>=5?'disabled':''}>+</button></div></div>`).join('')}</div><p class="small muted">Podgląd nie wydaje zasobów, nie odblokowuje poziomów i nie zmienia aktywnych premii ani zapisu.</p></div>`:''}</section>`;
}
function bunkerSimDetails28(id){
 const actual=roomLevel(id),level=bunkerViewLevel28(id),cfg=ROOM_COSTS[id]?.[level];
 return `<div class="room-upgrade-panel b28-sim-details"><div><h3>Symulacja rozwoju</h3><p>Rzeczywisty poziom: <strong>${actual}/5</strong> · Podgląd: <strong>${level}/5</strong></p><p>Aktywna premia: <strong>${roomBonusText(id)}</strong></p><p>Premia w symulacji: <strong>${ROOM_BONUSES[id][level-1]}</strong></p>${roomPresetFeature501(id,actual)}${roomPresetFeature501(id,level,true)}${cfg?`<p class="small muted">Kolejny poziom podglądu: ${level+1}/5 · Wymagany poziom postaci: ${cfg.level} · Koszt katalogowy: ${cfg.credits} kredytów · ${cfg.scrap} złomu · ${cfg.qty} × ${materialLabels[cfg.mat]}</p>`:'<p class="small muted">Maksymalny poziom podglądu.</p>'}</div></div>`;
}

// V28.2: visual catalogue separate from BUNKER_ROOMS; V37 adds actual power progression below.
const BUNKER_UPCOMING_ROOMS=[
 {id:'communications',name:'Centrum łączności',detail:'Nasłuch i łączność z Pustkowiami',art:true,
  stages:['Lokalny nasłuch radiowy','Odbieranie próśb o pomoc i zleceń','Przechwytywanie zakodowanych transmisji','Lokalizowanie odległych źródeł sygnału','Odkrywanie rzadkich wydarzeń i tajemnic Pustkowi']},
 {id:'armory',name:'Zbrojownia',detail:'Przygotowanie i specjalizacja uzbrojenia',art:true,
  stages:['Jedna propozycja prefiksu','Prefiks albo sufiks','Dwie propozycje','Trzy propozycje','Trzy propozycje i zniżka']},
 {id:'anomalyLab',name:'Laboratorium Anomalii',detail:'Badania artefaktów i rezonansu',art:true,
  stages:['Podstawowa obserwacja artefaktów','Analiza właściwości artefaktów','Pomiary energii anomalnej','Porównywanie i analiza rezonansu','Zaawansowane badania artefaktów i rezonansu']},
 {id:'hydroponics',name:'Hydroponika',detail:'Podziemne uprawy',art:true,
  stages:['Prowizoryczne uprawy warzyw','Podstawowa hydroponika z obiegiem wody','Zróżnicowane uprawy i filtracja','Rozbudowana hala uprawowa','Zautomatyzowane podziemne gospodarstwo']},
 {id:'command',name:'Centrum dowodzenia',detail:'Operacje poszukiwawcze i planowanie tras',art:true,
  stages:['Podstawowe planowanie wypraw','Kartografia i dokumentowanie rozpoznania','Cyfrowa analiza terenu','Zaawansowane planowanie i rozpoznanie','Zintegrowane centrum strategiczne']},
 {id:'power',name:'Elektrownia',detail:'Zasilanie schronu',art:true,
  stages:['Awaryjne zasilanie schronu','Rozbudowa magazynu energii','Sterowanie rozdziałem energii','Stabilne zasilanie modułów schronu','Zintegrowane zarządzanie energią schronu']}
];
let bunkerUpcomingOwner282=null,bunkerUpcomingSelected282=null,bunkerUpcomingLevels282={};
// V43.1: tab-local view preference, independent of character save and simulation.
function bunkerViewKey431(){return 'ashen-bunker-view-v431:'+devActiveId();}
function bunkerViewRead431(){
 try{
  const x=JSON.parse(sessionStorage.getItem(bunkerViewKey431())||'null');
  if(!x||![1,2].includes(x.floor))return null;
  return {floor:x.floor,room:Object.hasOwn(BUNKER_ROOMS,x.room)?x.room:'bedroom',upcoming:BUNKER_UPCOMING_ROOMS.some(r=>r.art&&r.id===x.upcoming)?x.upcoming:'power'};
 }catch{return null;}
}
function bunkerViewRemember431(){
 if(bunkerTestActive30())return;
 try{
  bunkerUpcomingSync282();
  sessionStorage.setItem(bunkerViewKey431(),JSON.stringify({floor:activeBunkerFloor,room:activeBunkerRoom,upcoming:bunkerUpcomingSelected282}));
 }catch{} // storage disabled/full: selection still works in memory
}
const bunkerInitialView431=bunkerViewRead431();
if(bunkerInitialView431){activeBunkerFloor=bunkerInitialView431.floor;activeBunkerRoom=bunkerInitialView431.room;}

function bunkerUpcomingSync282(){
 if(bunkerUpcomingOwner282!==state){
  bunkerUpcomingOwner282=state;bunkerUpcomingSelected282=bunkerTestActive30()?null:bunkerViewRead431()?.upcoming||null;bunkerUpcomingLevels282={};
 }
 if(!BUNKER_UPCOMING_ROOMS.some(r=>r.art&&r.id===bunkerUpcomingSelected282))bunkerUpcomingSelected282=bunkerTestActive30()?BUNKER_UPCOMING_ROOMS.find(r=>r.art)?.id||null:'power';
}
function bunkerUpcomingLevel282(id){bunkerUpcomingSync282();return bunkerUpcomingLevels282[id]||1;}
function bunkerUpcomingSelect282(id){
 bunkerUpcomingSync282();if(!BUNKER_UPCOMING_ROOMS.some(r=>r.art&&r.id===id))return false;
 bunkerUpcomingSelected282=id;return true;
}
function bunkerUpcomingSet282(id,level){
 if(!bunkerTestActive30()||!Number.isInteger(level)||level<1||level>5||!bunkerUpcomingSelect282(id))return false;
 bunkerUpcomingLevels282[id]=level;return true;
}
function bunkerUpcomingImage282(room,level){
 return `<img class="b282-art" src="./assets/bunker/rooms/${room.id}-level${level}.webp?v=281-v28-7" alt="${room.name} — wizualizacja poziomu ${level}/5" width="1439" height="810">`;
}
// V37: actual floor II progression. Only power is implemented; preview never changes it.
const BUNKER_POWER_COST37=[
 {level:0,credits:1800,scrap:650,czesci:90,elektronika:60},
 {level:30,credits:4200,scrap:1400,czesci:180,elektronika:120},
 {level:40,credits:8500,scrap:2800,czesci:320,elektronika:200,schematics:1},
 {level:50,credits:15000,scrap:4800,czesci:500,elektronika:350,schematics:2},
 {level:60,credits:25000,scrap:7500,czesci:700,elektronika:500,schematics:4}
];
const BUNKER_POWER_LABEL37={credits:'Kredyty',scrap:'Złom',czesci:'Części mechaniczne',elektronika:'Elektronika',schematics:'Schematy przedwojenne'};
// V38: passive production. Buffer units are resource × 86,400,000, so no fractional loss.
const HYDRO_DAY38=86400000;
const HYDRO_KEYS38=['food','water','medical'];
const HYDRO_RATES38=[[0,0,0],[5,0,0],[10,5,0],[15,10,2],[20,15,4],[25,20,6]];
const HYDRO_COST38=[
 {level:0,credits:1200,scrap:400,czesci:60,elektronika:40},
 {level:30,credits:2800,scrap:900,czesci:120,elektronika:80},
 {level:40,credits:5500,scrap:1800,czesci:220,elektronika:140},
 {level:50,credits:10000,scrap:3200,czesci:360,elektronika:240,schematics:1},
 {level:60,credits:17000,scrap:5000,czesci:540,elektronika:360,schematics:2}
];
const RADIO_COST40=[
 {level:0,credits:1500,scrap:500,czesci:50,elektronika:80},
 {level:30,credits:3500,scrap:1100,czesci:100,elektronika:160},
 {level:40,credits:7000,scrap:2200,czesci:180,elektronika:280,schematics:2},
 {level:50,credits:12000,scrap:3800,czesci:300,elektronika:450,schematics:5},
 {level:60,credits:21000,scrap:6000,czesci:450,elektronika:650,schematics:10}
];
function validRadio40(c){
 if(c===undefined)return true;
 const day=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000;
 const id=n=>Number.isInteger(n)&&n>=0&&n<6;
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!['level','day','active','done','carry'].includes(k))||!Number.isInteger(c.level)||c.level<1||c.level>5)return false;
 if(c.day!==undefined&&!day(c.day)||c.done!==undefined&&typeof c.done!=='boolean'||(c.active||c.done||c.carry)&&c.day===undefined)return false;
 const a=c.active;
 if(a!==undefined&&a!==null&&(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==4||!id(a.id)||!Number.isSafeInteger(a.accepted)||Math.floor(a.accepted/86400000)!==c.day||!Number.isInteger(a.progress)||a.progress<0||a.progress>=[1,2,2,2,3,3][a.id]||!Number.isInteger(a.bonus)||a.bonus<0||a.bonus>20||c.level<3&&a.bonus!==0||c.done))return false;
 const carry=c.carry;
 if(carry!==undefined&&(!carry||typeof carry!=='object'||Array.isArray(carry)||Object.keys(carry).length!==2||c.level!==5||!day(carry.day)||!id(carry.id)||carry.day>c.day+1))return false;
 return true;
}
// V47 — targeted ordinary loot. Scope is one mission, frozen at departure.
function operationLabel47(id){return ({weapon:'Broń',armor:'Odzież i pancerze',accessory:'Akcesoria'})[id]||'';}
function operationGroup47(d){const slot=d?.slot;return ['hand1','hand2','weapon'].includes(slot)?'weapon':['extra','extra2','extra3','accessory'].includes(slot)?'accessory':['armor','outer','head','shirt','pants','boots','hands'].includes(slot)?'armor':null;}
function validOperationTarget47(t){return !!t&&typeof t==='object'&&!Array.isArray(t)&&Object.keys(t).length===2&&['weapon','armor','accessory'].includes(t.group)&&[1,2].includes(t.tier);}
function operationPool47(pool,t,lookup){return validOperationTarget47(t)?pool.map(x=>({...x,w:x.w*(operationGroup47(lookup(x.id))===t.group?t.tier+1:1)})):pool;}
function operationChance47(pool,t,lookup){const weighted=operationPool47(pool,t,lookup),total=weighted.reduce((n,x)=>n+x.w,0);return total?100*weighted.filter(x=>operationGroup47(lookup(x.id))===t.group).reduce((n,x)=>n+x.w,0)/total:0;}
function operationDuration47(seconds){return Math.ceil(seconds*1.5)*1000;}
function validMissionOperation47(m){return validOperationTarget47(m?.operation47)&&m.route411===undefined&&['ruins','hospital','outpost'].includes(m.id)&&Number.isSafeInteger(m.started)&&m.started>0&&Number.isSafeInteger(m.durationMs)&&m.durationMs>=3000&&m.durationMs<=86400000&&m.durationMs%1000===0&&Number.isSafeInteger(m.ends)&&m.ends===m.started+m.durationMs;}
function validRouteIds411(ids){return Array.isArray(ids)&&ids.length>=2&&ids.length<=25&&ids.every(id=>['ruins','hospital','outpost'].includes(id));}
function validMissionRoute411(m){
 const r=m?.route411;
 return Array.isArray(r)&&validRouteIds411(r.map(x=>x?.id))&&r.every(x=>Number.isSafeInteger(x.durationMs)&&x.durationMs>=2000&&x.durationMs<=86400000)&&Number.isSafeInteger(m.started)&&m.started>0&&m.durationMs===r.reduce((n,x)=>n+x.durationMs,0)&&m.ends===m.started+m.durationMs&&Number.isSafeInteger(m.ends)&&m.id===r[0].id;
}
function validSavedRoutes411(c){return c.routes===undefined||c.level===5&&Array.isArray(c.routes)&&c.routes.length<=3&&c.routes.every(r=>r&&typeof r.name==='string'&&r.name.trim().length>0&&r.name.length<=32&&validRouteIds411(r.ids));}
const ARMORY_COST42=[
 {level:0,credits:1700,scrap:600,czesci:60,elektronika:70},
 {level:30,credits:3800,scrap:1300,czesci:140,elektronika:160},
 {level:40,credits:7600,scrap:2500,czesci:250,elektronika:270,schematics:2},
 {level:50,credits:13000,scrap:4200,czesci:420,elektronika:450,schematics:5},
 {level:60,credits:22000,scrap:6500,czesci:620,elektronika:680,schematics:10}
];
const ARMORY_STAGE42=['Jedna propozycja zmiany prefiksu','Możliwość zmiany prefiksu albo sufiksu','Dwie różne propozycje','Trzy różne propozycje','Trzy propozycje · 20% zniżki na adaptację (oprócz schematów)'];
function armoryPending42(inst){return !!inst?.armory42&&typeof inst.armory42==='object';}
function armoryDefs42(part){return part==='prefix'?prefixDefs:part==='suffix'?suffixDefs:[];}
function armoryPool42(inst,part){
 const d=def(inst),q=ashenV71QualityIndex(inst);
 if(!d||!COMMON_EXPEDITION_DROPS.some(x=>x.id===inst.id)||!Number.isInteger(q)||!armoryDefs42(part).some(m=>m.id===inst[part]))return [];
 return armoryDefs42(part).filter(m=>m.id!==inst[part]&&suitable(m,d,q)).map(m=>m.id);
}
// Stable per UID and original affix; refreshing or reopening cannot reroll a paid attempt.
function armoryOptions42(inst,part,lv){
 let h=2166136261;
 for(const c of 'ashen-armory-v42:'+inst.uid+':'+part+':'+inst[part])h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const rand=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 const pool=armoryPool42(inst,part),out=[],count=lv>=4?3:lv===3?2:1;
 let empty=true;
 while(out.length<count&&(pool.length||empty)){
  if(empty&&(!pool.length||rand()<.2)){out.push(null);empty=false;}
  else out.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
 }
 return out;
}
function armoryCommon42(inst,part){
 const d=def(inst),q=ashenV71QualityIndex(inst);
 return !!d&&!d.artifact&&d.slot!=='material'&&COMMON_EXPEDITION_DROPS.some(x=>x.id===inst.id)&&Number.isInteger(q)&&q>=0&&q<=4&&armoryDefs42(part).some(m=>m.id===inst[part]&&suitable(m,d,q));
}
function validArmoryMark42(inst){
 const m=inst.armory42;
 if(m===undefined||m===true)return true;
 return !!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length===4&&['prefix','suffix'].includes(m.part)&&Number.isInteger(m.level)&&m.level>=(m.part==='suffix'?2:1)&&m.level<=5&&m.old===inst[m.part]&&inst.locked===true&&armoryCommon42(inst,m.part)&&Array.isArray(m.options)&&JSON.stringify(m.options)===JSON.stringify(armoryOptions42(inst,m.part,m.level));
}

function validBunkerII38(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(k=>!['power','hydroponics','anomalyLab','communications','command','armory'].includes(k))||!Number.isInteger(b.power)||b.power<0||b.power>5)return false;
 const l=b.anomalyLab;
 if(l!==undefined){
  if(!l||typeof l!=='object'||Array.isArray(l)||Object.keys(l).some(k=>!['level','essence','tuning'].includes(k))||!Number.isInteger(l.level)||l.level<1||l.level>5)return false;
  if(l.essence!==undefined&&(!Number.isSafeInteger(l.essence)||l.essence<0||l.essence>1000000000||l.level<3&&l.essence!==0))return false;
  const t=l.tuning;
  if(t!==undefined&&t!==null&&(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==3||typeof t.id!=='string'||!/^lab39:[0-9]+:[a-z0-9]*$/.test(t.id)||t.id.length>100||l.level<3||![2,3].includes(t.options)||![2,3].includes(t.cost)||t.options===3&&(l.level!==5||t.cost!==2)||t.cost===2&&l.level<4))return false;
 }
 const c=b.command;if(c!==undefined&&(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!["level","routes"].includes(k))||!Number.isInteger(c.level)||c.level<1||c.level>5||!validSavedRoutes411(c)))return false;
 const ar=b.armory;if(ar!==undefined&&(!ar||typeof ar!=='object'||Array.isArray(ar)||Object.keys(ar).length!==1||!Number.isInteger(ar.level)||ar.level<1||ar.level>5))return false;
 const h=b.hydroponics;if(!validRadio40(b.communications)||(l?.level||0)+(h?.level||0)+(b.communications?.level||0)+(c?.level||0)+(ar?.level||0)>b.power*5)return false;
 if(h===undefined)return true;
 return !!h&&typeof h==='object'&&!Array.isArray(h)&&Object.keys(h).every(k=>['level','at','buffer'].includes(k))&&Number.isInteger(h.level)&&h.level>=1&&h.level<=5&&h.level<=b.power*5&&Number.isSafeInteger(h.at)&&h.at>=0&&!!h.buffer&&typeof h.buffer==='object'&&!Array.isArray(h.buffer)&&Object.keys(h.buffer).length===3&&HYDRO_KEYS38.every((k,i)=>Number.isSafeInteger(h.buffer[k])&&h.buffer[k]>=0&&h.buffer[k]<=3*HYDRO_DAY38*HYDRO_RATES38[h.level][i]);
}
function validLabDiscoveries39(r){
 return !!r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).length<=48&&Object.entries(r).every(([k,v])=>k.length>0&&k.length<=100&&!['__proto__','constructor','prototype'].includes(k)&&!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&Number.isInteger(v.power)&&v.power>=1&&v.power<=6&&(v.firstAt===null||Number.isSafeInteger(v.firstAt)&&v.firstAt>0&&v.firstAt<=8640000000000000));
}
function bunkerHydroLevel38(){return validBunkerII38(state.bunkerII)?state.bunkerII.hydroponics?.level||0:0;}
function bunkerHydroAt38(now=Date.now()){
 const h=state.bunkerII?.hydroponics;if(!h||!validBunkerII38(state.bunkerII))return null;
 const at=Math.max(h.at,now),elapsed=Math.min(3*HYDRO_DAY38,at-h.at),rates=HYDRO_RATES38[h.level];
 return {level:h.level,at,buffer:Object.fromEntries(HYDRO_KEYS38.map((k,i)=>[k,Math.min(3*HYDRO_DAY38*rates[i],h.buffer[k]+elapsed*rates[i])]))};
}
function bunkerHydroCounts38(h){return Object.fromEntries(HYDRO_KEYS38.map(k=>[k,Math.floor((h?.buffer[k]||0)/HYDRO_DAY38)]));}
function bunkerHydroStockOK38(counts){return HYDRO_KEYS38.every(k=>{const v=state.materials?.[k]??0;return Number.isFinite(v)&&v>=0&&v+counts[k]<=1e12;});}
function bunkerHydroContext38(){return page==='bunker'&&activeBunkerFloor===2&&!bunkerTestActive30()&&bunkerIIStatus37().open&&validBunkerII38(state.bunkerII)&&state.bunkerII.power>=1;}
function bunkerHydroCost38(target){return Object.entries(HYDRO_COST38[target-1]||{}).filter(([k])=>k!=='level');}
function bunkerHydroAllowed38(target){
 const b=bunkerIIStatus37(),cfg=HYDRO_COST38[target-1];
 return bunkerHydroContext38()&&Number.isInteger(target)&&target===b.hydroponics+1&&!!cfg&&b.free>=1&&Number.isFinite(state.level)&&state.level>=cfg.level&&bunkerHydroCost38(target).every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);
}
function bunkerHydroSave38(next,cost,counts,label){
 const old=state.bunkerII,materials=state.materials,stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 state.materials={...materials};
 for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 for(const k of HYDRO_KEYS38)if(counts[k])state.materials[k]=(state.materials[k]??0)+counts[k];
 state.bunkerII={...old,hydroponics:next};
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){state.bunkerII=old;state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];message='Nie udało się zapisać Hydroponiki. Cofnięto zmianę i wszystkie koszty/nagrody.';render();return false;}
 message=label;render();return true;
}
function bunkerHydroUpgrade38(target){
 if(!bunkerHydroAllowed38(target))return false;
 const owner=state,cost=bunkerHydroCost38(target);
 if(!confirm((target===1?'Zbudować Hydroponikę?':'Rozbudować Hydroponikę do poziomu '+target+'?')+'\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')+'\nZapotrzebowanie na moc: '+target))return false;
 if(owner!==state||!bunkerHydroAllowed38(target))return false;
 const current=bunkerHydroAt38()||{at:Date.now(),buffer:{food:0,water:0,medical:0}};
 return bunkerHydroSave38({...current,level:target},cost,{food:0,water:0,medical:0},'Hydroponika · poziom '+target+'/5.');
}
function bunkerHydroCollect38(){
 if(!bunkerHydroContext38())return false;
 const h=bunkerHydroAt38(),counts=bunkerHydroCounts38(h);if(!h||!HYDRO_KEYS38.some(k=>counts[k]>0)||!bunkerHydroStockOK38(counts))return false;
 const next={...h,buffer:Object.fromEntries(HYDRO_KEYS38.map(k=>[k,h.buffer[k]-counts[k]*HYDRO_DAY38]))};
 return bunkerHydroSave38(next,[],counts,'Zebrano produkcję: '+HYDRO_KEYS38.filter(k=>counts[k]).map(k=>materialLabels[k]+' +'+counts[k]).join(' · ')+'.');
}
function hydroDuration45(ms){
 const sec=Math.max(0,Math.ceil(ms/1000));
 if(sec<60)return sec+' s';
 const min=Math.ceil(sec/60),hours=Math.floor(min/60);
 return hours?hours+' godz. '+(min%60)+' min':min+' min';
}
function hydroProduction45(h,now){
 return HYDRO_KEYS38.map((k,i)=>{
  const rate=HYDRO_RATES38[h.level][i],capacity=rate*3,buffer=h.buffer[k],count=Math.floor(buffer/HYDRO_DAY38);
  const full=rate>0&&count===capacity;
  const wait=rate&&!full?Math.max(0,h.at-now)+Math.ceil((HYDRO_DAY38-buffer%HYDRO_DAY38)/rate):0;
  return {k,rate,capacity,count,full,progress:rate?buffer/HYDRO_DAY38:0,status:!rate?'Produkcja nieaktywna':full?'Pełny bufor · zbierz produkcję':'Następna jednostka za '+hydroDuration45(wait)};
 });
}
function hydroCollectStatus45(counts){
 if(!HYDRO_KEYS38.some(k=>counts[k]>0))return 'Oczekiwanie na pełną jednostkę.';
 return bunkerHydroStockOK38(counts)?'Zasoby gotowe do przeniesienia do Magazynu.':'Brak miejsca na zebranie produkcji.';
}
function bunkerHydroPanel38(b){
 if(!b.open||!b.power)return '<p class="notice">Najpierw odblokuj poziom II i zbuduj Elektrownię.</p>';
 if(!validBunkerII38(state.bunkerII))return '<p class="notice">Nieprawidłowy stan Hydroponiki. Sprawdź zapis postaci.</p>';
 const level=b.hydroponics,now=Date.now(),h=bunkerHydroAt38(now),counts=bunkerHydroCounts38(h),rates=HYDRO_RATES38[level];
 const production=level?'<section class="b38-production b45-hydro"><header class="b45-hydro-head"><div><h3>Produkcja</h3><span class="muted">Działa również poza grą · bufor do 72 godzin</span></div><details class="b45-hydro-help"><summary aria-label="Jak działa produkcja">i</summary><div>Produkcja gromadzi się automatycznie, również po zamknięciu gry. Każdy zasób ma własny bufor odpowiadający trzem dobom produkcji. Po jego zapełnieniu dalsza produkcja tego zasobu zatrzymuje się do zebrania. Zbierasz pełne jednostki bezpośrednio do Magazynu; niepełna porcja pozostaje w buforze.</div></details></header><div class="b38-stock-grid">'+hydroProduction45(h,now).map(x=>{
  return '<div class="b45-hydro-resource'+(!x.rate?' is-locked':x.full?' is-full':'')+'" data-hydro-card45="'+x.k+'"><div class="b451-hydro-art"><img src="./assets/storage-v3/'+x.k+'.webp" data-storage-fallback="./assets/ui/resources/'+x.k+'.webp" alt="" loading="lazy" decoding="async"></div><div class="b451-hydro-copy"><div class="b45-resource-head"><strong>'+materialLabels[x.k]+'</strong></div>'+(x.rate?'<div class="b45-hydro-amount"><strong data-hydro-stock38="'+x.k+'">'+x.count+' / '+x.capacity+'</strong><span>+'+x.rate+' / dobę</span></div><progress data-hydro-progress45="'+x.k+'" value="'+x.progress+'" max="'+x.capacity+'" aria-label="Zapełnienie bufora: '+materialLabels[x.k]+'"></progress><small data-hydro-status45="'+x.k+'">'+x.status+'</small>':'<div class="b45-hydro-locked">Zablokowane</div><small>Produkcja nieaktywna</small>')+'</div></div>';
 }).join('')+'</div><footer class="b45-hydro-footer"><span data-hydro-collect-status45>'+hydroCollectStatus45(counts)+'</span><button type="button" class="b37-build" data-hydro-collect38 '+(HYDRO_KEYS38.some(k=>counts[k]>0)&&bunkerHydroStockOK38(counts)?'':'disabled')+'>Zbierz produkcję</button></footer></section>':'';
 if(level===5)return production+'<p class="notice">Maksymalny poziom · 5 jednostek mocy.</p>';
 const next=level+1,cfg=HYDRO_COST38[level],cost=bunkerHydroCost38(next),powerOK=b.free>=1,levelOK=state.level>=cfg.level;
 return production+`<div class="b37-upgrade b45-hydro-upgrade"><h4>${level?'Następny poziom':'Budowa Hydroponiki'} · ${next}/5</h4><div class="b45-hydro-requirements"><span class="${powerOK?'good':'b37-short'}">${powerOK?'✓':'✕'} Moc: ${level} → ${next} · wolne: ${b.free}</span>${cfg.level?`<span class="${levelOK?'good':'b37-short'}">${levelOK?'✓':'✕'} Poziom postaci: ${state.level} / ${cfg.level}</span>`:''}</div><h4 class="b45-hydro-next-title">Produkcja po rozbudowie</h4><div class="b38-next">${HYDRO_KEYS38.map((k,i)=>HYDRO_RATES38[next][i]===rates[i]?'':`<span><small>${materialLabels[k]}</small><strong>${rates[i]?`${rates[i]} → `:'Odblokowanie · '}${HYDRO_RATES38[next][i]} / dobę</strong></span>`).join('')}</div><div class="b37-cost-label">Potrzeba / posiadasz</div>${cost.map(([k,v])=>`<div class="b37-cost-row"><span>${BUNKER_POWER_LABEL37[k]}</span><strong class="${bunkerPowerStock37(k)>=v?'good':'b37-short'}">${v.toLocaleString('pl-PL')} / ${(Number(bunkerPowerStock37(k))||0).toLocaleString('pl-PL')}</strong></div>`).join('')}<button type="button" class="b37-build" data-hydro-upgrade38="${next}" ${bunkerHydroAllowed38(next)?'':'disabled'}>${level?'Rozbuduj do poziomu '+next:'Zbuduj Hydroponikę'}</button></div>`;
}
function bunkerHydroRefresh38(){
 if(page!=='bunker'||activeBunkerFloor!==2||bunkerTestActive30())return;
 const button=document.querySelector('[data-hydro-collect38]');if(!button)return;
 const now=Date.now(),h=bunkerHydroAt38(now),counts=bunkerHydroCounts38(h);if(!h){button.disabled=true;return;}
 for(const x of hydroProduction45(h,now)){
  const card=document.querySelector('[data-hydro-card45="'+x.k+'"]');if(!card||!x.rate)continue;
  card.classList.toggle('is-full',x.full);
  const amount=card.querySelector('[data-hydro-stock38]'),p=card.querySelector('[data-hydro-progress45]'),status=card.querySelector('[data-hydro-status45]');
  if(amount)amount.textContent=x.count+' / '+x.capacity;if(p)p.value=x.progress;if(status)status.textContent=x.status;
 }
 const status=document.querySelector('[data-hydro-collect-status45]');if(status)status.textContent=hydroCollectStatus45(counts);
 button.disabled=!bunkerHydroContext38()||!HYDRO_KEYS38.some(k=>counts[k]>0)||!bunkerHydroStockOK38(counts);
}
// Laboratory: discovered catalogue and read-only simulation of real owned tokens.
const LAB_COST39=[
 {level:0,credits:1500,scrap:500,czesci:75,elektronika:80},
 {level:30,credits:3500,scrap:1200,czesci:150,elektronika:160},
 {level:40,credits:7500,scrap:2400,czesci:260,elektronika:280,schematics:2},
 {level:50,credits:13000,scrap:4200,czesci:420,elektronika:450,schematics:3},
 {level:60,credits:22000,scrap:6500,czesci:620,elektronika:680,schematics:5}
];
let labView39='catalog',labOwner39=null,labPlan39=null;
const labOpenFamilies39=new Set();
function labCatalog39(){
 return [...new Map((window.Ashen060Catalog?.artifact_effects||[]).map(e=>[e.artifact,e.family])).entries()];
}
function labPower39(x){return Number.isInteger(x)&&x>=1&&x<=6?x:1;}
function labRemember39(records,name,power,at=null){
 const canonical=artifactCatalogName(name);if(!canonical)return records;
 const old=Object.hasOwn(records,canonical)?records[canonical]:null;
 const date=Number.isSafeInteger(at)&&at>0?at:null;
 const firstAt=old?old.firstAt===null?null:date===null?old.firstAt:Math.min(old.firstAt,date):date;
 return {...records,[canonical]:{power:Math.max(old?.power||0,labPower39(power)),firstAt}};
}
function labDiscoveries39(){
 let r=Object.fromEntries(Object.entries(state.artifactDiscoveries39||{}).filter(([k,v])=>artifactCatalogName(k)===k&&v&&Number.isInteger(v.power)&&v.power>=1&&v.power<=6));
 for(const a of state.artifactStock||[])if(a&&!a.archived&&artifactCatalogName(a.name)){
  const name=artifactCatalogName(a.name);
  // A known date in the ledger survives later observations of the same stock.
  const at=Number.isSafeInteger(a.discoveredAt)?a.discoveredAt:(r[name]?.firstAt??null);
  r=labRemember39(r,name,a.powerTier,at);
 }
 for(const s of Object.values(state.zoneStoryReports||{}))if(s?.rewardClaimed&&!s.testMode&&!s.labRewardTest39&&s.reward?.artifactName)r=labRemember39(r,s.reward.artifactName,s.reward.powerTier,s.finishedAt);
 return r;
}
function labContext39(){return bunkerHydroContext38();}
function labCost39(n){return Object.entries(LAB_COST39[n-1]||{}).filter(([k])=>k!=='level');}
function labAllowed39(n){
 const b=bunkerIIStatus37(),cfg=LAB_COST39[n-1];
 return labContext39()&&Number.isInteger(n)&&n===b.anomalyLab+1&&!!cfg&&b.free>=1&&state.level>=cfg.level&&labCost39(n).every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);
}
function labUpgrade39(n){
 if(!labAllowed39(n))return false;
 const owner=state,cost=labCost39(n);
 if(!confirm((n===1?'Zbudować Laboratorium Anomalii?':'Rozbudować Laboratorium do poziomu '+n+'?')+'\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')+'\nMoc: '+n))return false;
 if(owner!==state||!labAllowed39(n))return false;
 const old=state.bunkerII,materials=state.materials,records=state.artifactDiscoveries39,stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 const discoveries=labDiscoveries39();
 state.materials={...materials};
 for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 state.bunkerII={...old,anomalyLab:{...old?.anomalyLab,level:n,...(n>=3?{essence:old?.anomalyLab?.essence||0}:{})}};
 state.artifactDiscoveries39=discoveries;
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){state.bunkerII=old;state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];if(records===undefined)delete state.artifactDiscoveries39;else state.artifactDiscoveries39=records;message='Nie udało się zapisać Laboratorium. Cofnięto rozbudowę i koszty.';render();return false;}
 message='Laboratorium Anomalii · poziom '+n+'/5.';render();return true;
}
function labCatalogueHtml39(){
 const entries=labCatalog39(),r=labDiscoveries39(),families=[...new Set(entries.map(x=>x[1]))],stock=state.artifactStock||[],total=entries.length,found=entries.filter(([n])=>r[n]).length;
 return '<section class="b44-catalogue"><header class="b44-catalog-head"><div><h3>Katalog odkryć</h3><span class="muted">Odkrywaj artefakty w Strefie Anomalii.</span></div><div class="b44-catalog-total"><strong>'+found+' / '+total+'</strong><span>odkrytych</span></div><details class="b44-catalog-help"><summary aria-label="Jak działa katalog odkryć">i</summary><div>Nieodkryte artefakty pozostają anonimowe. Rekord mocy to najwyższa odnotowana moc danego typu, także po utracie egzemplarza. Kliknij odkryty artefakt, aby zobaczyć jego opis przy rekordowej mocy.</div></details></header><progress class="b44-discovery-progress" value="'+found+'" max="'+Math.max(1,total)+'" aria-label="Postęp odkrywania artefaktów"></progress>'+families.map(f=>{
  const list=entries.filter(x=>x[1]===f),known=list.filter(([n])=>r[n]),unknown=list.length-known.length;
  return '<details class="b39-family b44-family" data-lab-family39="'+escape(f)+'" '+(labOpenFamilies39.has(f)?'open':'')+'><summary><span class="b44-family-name">'+escape(f)+'</span><span class="b44-family-meter" aria-hidden="true">'+list.map((_,i)=>'<i'+(i<known.length?' class="is-found"':'')+'></i>').join('')+'</span><b>'+known.length+'/'+list.length+'</b></summary><div class="b39-catalog">'+known.map(([n])=>{
   const d=r[n],qty=stock.filter(a=>!a.archived&&artifactCatalogName(a.name)===n).length;
   return '<button type="button" class="b39-discovered" data-lab-catalog39="'+escape(n)+'"><span class="b44-art">'+artifactArtMarkup(n,'small')+'</span><span class="b44-artifact-copy"><strong>'+escape(n)+'</strong><small>Rekord mocy <b>'+d.power+'/6</b> · posiadane <b>'+qty+'</b></small><small>'+ (d.firstAt?new Date(d.firstAt).toLocaleDateString('pl-PL'):'Data odkrycia nieznana')+'</small></span></button>';
  }).join('')+Array.from({length:unknown},()=>'<div class="b39-unknown"><span aria-hidden="true" class="b44-art">?</span><span>Nieodkryty artefakt</span></div>').join('')+'</div></details>';
 }).join('')+'</section>';
}
function labPlanData39(){
 const sources=equippedArtifactSources(),real=new Set(sources.map(x=>x.uid)),slots=[],seen=new Set();
 const stock=(state.artifactStock||[]).filter(a=>a&&typeof a.uid==='string'&&!a.archived&&artifactCatalogName(a.name));
 const backlinks=new Set((state.inventory||[]).flatMap(a=>Array.isArray(a?.socketArtifactUids)?a.socketArtifactUids:[]));
 const tokens=stock.filter(a=>real.has(a.uid)||(!a.socketItemUid&&!backlinks.has(a.uid)));
 const counts=new Map();for(const t of stock)counts.set(t.uid,(counts.get(t.uid)||0)+1);
 const unique=tokens.filter(a=>counts.get(a.uid)===1);
 for(const [slot,uid] of Object.entries(state.equip||{})){
  if(!uid||seen.has(uid))continue;seen.add(uid);
  const a=instance(uid);if(!a||!Number.isInteger(a.socketCapacity)||a.socketCapacity<1||a.socketCapacity>3)continue;
  const choices=window.Ashen060EquipmentPreview?.artifactChoices(window.Ashen060Catalog,slot,window.Ashen060Bonuses)||[];
  for(let i=0;i<a.socketCapacity;i++)slots.push({slot,item:statsOf(a)?.name||a.id,index:i,initial:real.has(a.socketArtifactUids?.[i])?a.socketArtifactUids[i]:'',allowed:choices.map(x=>x.name)});
 }
 const signature=JSON.stringify([state.equip,slots,unique.map(a=>[a.uid,a.name,a.powerTier,a.socketItemUid])]);
 if(labOwner39!==state||labPlan39?.signature!==signature){labOwner39=state;labPlan39={signature,assign:slots.map(s=>s.initial)};}
 return {slots,tokens:unique,sources,assign:labPlan39.assign};
}
function labAssign39(index,uid){
 if(!labContext39()||bunkerIIStatus37().anomalyLab<2)return false;
 const p=labPlanData39(),slot=p.slots[index],token=p.tokens.find(x=>x.uid===uid);
 if(!Number.isInteger(index)||!slot||uid&&(!token||!slot.allowed.includes(artifactCatalogName(token.name))||p.assign.some((x,i)=>i!==index&&x===uid)))return false;
 p.assign[index]=uid;return true;
}
function labSimHtml39(){
 const p=labPlanData39(),before=artifactResonanceOfEquipped(p.sources),after=artifactResonanceOfEquipped(p.assign.flatMap((uid,i)=>{const a=p.tokens.find(t=>t.uid===uid);return a?[{uid,name:artifactCatalogName(a.name),powerTier:labPower39(a.powerTier),slot:p.slots[i].slot}]:[]}));
 const groups=[...new Set([...before,...after].map(g=>g.family))];
 const display=g=>!g?'0/6 · nieaktywny':g.count+'/6 · '+(g.active?'aktywny '+g.active+'/6':'nieaktywny')+' · średnia moc '+g.averagePower.toLocaleString('pl-PL',{maximumFractionDigits:2})+'/6'+(g.active?'<div class="ashen-281-v5-effect-chips">'+artifactResonanceBonusChips(g.active===6?g.cfg?.at6:g.cfg?.at3,'active',g.averagePower)+'</div>':'');
 return '<h4>Symulacja rezonansu</h4><p class="small muted">Tylko posiadane egzemplarze i gniazda aktualnie założonych przedmiotów. Usuń artefakt z wirtualnego gniazda, aby umieścić go w innym. Zapis, zasoby i wyposażenie nie zmienią się.</p><button data-lab-reset39>Przywróć rzeczywiste osadzenie</button><div class="b39-sim">'+p.slots.map((s,i)=>'<label><span>'+escape(slotName(s.slot))+' · '+escape(s.item)+' · gniazdo '+(s.index+1)+'</span><select data-lab-sim39="'+i+'"><option value="">Puste</option>'+p.tokens.filter(a=>s.allowed.includes(artifactCatalogName(a.name))&& !p.assign.some((x,j)=>j!==i&&x===a.uid)).map(a=>'<option value="'+escape(a.uid)+'" '+(p.assign[i]===a.uid?'selected':'')+'>'+escape(a.name)+' · moc '+labPower39(a.powerTier)+'/6 · '+escape(a.uid.slice(-8))+'</option>').join('')+'</select></label>').join('')+'</div>'+(p.slots.length?'':'<p class="notice">Brak gniazd w aktualnie założonym wyposażeniu.</p>')+'<h4>Porównanie rezonansu</h4><p class="small muted">Liczy się sześć najmocniejszych egzemplarzy z rodziny, również identycznych. Próg 6/6 zastępuje 3/6. Pokazane premie dotyczą lokalnego PvE.</p>'+groups.map(f=>'<div class="b39-family"><strong>'+escape(f)+'</strong><div class="b39-compare"><div><small>Obecnie</small><div>'+display(before.find(g=>g.family===f))+'</div></div><div><small>Symulacja</small><div>'+display(after.find(g=>g.family===f))+'</div></div></div></div>').join('')+(groups.length?'':'<p class="muted">Brak artefaktów w porównaniu.</p>');
}
// V39.1: only real, free, canonical specimens may be dismantled.
function labAction39(){return labContext39()&&bunkerIIStatus37().anomalyLab>=3&&!zone255EquipmentLocked()&&!labPendingChoice39(zone239Read());}
function labFreeToken39(uid){
 const stock=state.artifactStock||[],found=stock.filter(a=>a?.uid===uid);
 if(typeof uid!=='string'||found.length!==1)return null;
 const a=found[0];
 if(!artifactCatalogName(a.name)||a.socketItemUid||a.archived||a.legacyItem||a.migratedFrom236||a.test||/^(legacy-artifact:|socket237:|socket215:|artifact237:)/.test(uid))return null;
 if((state.inventory||[]).some(i=>Array.isArray(i?.socketArtifactUids)&&i.socketArtifactUids.includes(uid)))return null;
 return a;
}
function labEssence39(){return state.bunkerII?.anomalyLab?.essence||0;}
function labTuneSpec39(level){return level>=3&&level<=5?{cost:level===3?3:2,options:level===5?3:2}:null;}
function labChance39(){return Math.max(0,Math.min(25,Math.floor(Number(attrs().int)||0)-5));}
function labSaveAction39(lab,stock,discoveries,label){
 const old=state.bunkerII,oldStock=state.artifactStock,oldRecords=state.artifactDiscoveries39;
 state.bunkerII={...old,anomalyLab:lab};
 if(stock!==undefined)state.artifactStock=stock;
 if(discoveries!==undefined)state.artifactDiscoveries39=discoveries;
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){state.bunkerII=old;if(oldStock===undefined)delete state.artifactStock;else state.artifactStock=oldStock;if(oldRecords===undefined)delete state.artifactDiscoveries39;else state.artifactDiscoveries39=oldRecords;message='Nie udało się zapisać zmiany w Laboratorium. Operacja cofnięta.';render();return false;}
 message=label;render();return true;
}
function labProtect39(uid){
 if(!labAction39())return false;
 const a=labFreeToken39(uid);if(!a||a.protected)return false;
 return labSaveAction39({...state.bunkerII.anomalyLab},state.artifactStock.map(x=>x===a?{...x,locked:!a.locked}:x),undefined,a.locked?'Zniesiono zabezpieczenie.':'Zabezpieczono artefakt przed rozłożeniem.');
}
function labDismantle39(uid,random=Math.random){
 if(!labAction39())return false;
 const a=labFreeToken39(uid);if(!a||a.locked||a.protected)return false;
 const name=artifactCatalogName(a.name),power=labPower39(a.powerTier),chance=labChance39(),owner=state;
 const last=(state.artifactStock||[]).filter(x=>!x.archived&&artifactCatalogName(x.name)===name).length===1;
 if(labEssence39()+power+1>1000000000)return false;
 if(!confirm('Nieodwracalnie rozłożyć: '+name+' · moc '+power+'/6?\nOdzysk: '+power+' esencji'+(chance?' · '+chance+'% szansy na dodatkową esencję':'')+'.'+(last?'\nUWAGA: to ostatni posiadany egzemplarz tego rodzaju.':'')+'\nRekord odkrycia pozostanie w katalogu.'))return false;
 if(owner!==state||!labAction39()||labFreeToken39(uid)!==a||a.locked||a.protected||labPower39(a.powerTier)!==power||labEssence39()+power+1>1000000000)return false;
 const received=power+(labChance39()>0&&random()<labChance39()/100?1:0);
 return labSaveAction39({...state.bunkerII.anomalyLab,essence:labEssence39()+received},state.artifactStock.filter(x=>x!==a),labDiscoveries39(),'Rozłożono '+name+' · Esencja Anomalii +'+received+'.');
}
function labTune39(){
 if(!labAction39())return false;
 const lab=state.bunkerII.anomalyLab,spec=labTuneSpec39(lab.level),owner=state;
 if(lab.tuning||!spec||labEssence39()<spec.cost)return false;
 if(!confirm('Nastroić Rezonator za '+spec.cost+' esencji?\nPo następnym udanym odkryciu wybierzesz jeden z '+spec.options+' artefaktów. Jeśli nie odnajdziesz artefaktu, strojenie pozostanie aktywne.'))return false;
 if(owner!==state||!labAction39()||state.bunkerII.anomalyLab!==lab||labEssence39()<spec.cost||lab.tuning)return false;
 const id='lab39:'+Date.now()+':'+Math.random().toString(36).slice(2);
 return labSaveAction39({...lab,essence:labEssence39()-spec.cost,tuning:{id,...spec}},undefined,undefined,'Rezonator nastrojony. Strojenie pozostanie do pierwszego znaleziska.');
}
function labEssenceHtml39(){
 const lab=state.bunkerII.anomalyLab,spec=labTuneSpec39(lab.level),t=lab.tuning,can=labAction39();
 const rows=(state.artifactStock||[]).filter(a=>a&&labFreeToken39(a.uid)===a);
 const excluded=(state.artifactStock||[]).length-rows.length;
 return '<div class="b39-essence"><h4>Esencja Anomalii <strong>'+labEssence39().toLocaleString('pl-PL')+'</strong></h4><p>Odzysk: 1–6 esencji według mocy. Inteligencja: '+labChance39()+'% szansy na dodatkową esencję.</p><div class="b39-tuning"><strong>'+(t?'Rezonator nastrojony':'Strojenie Rezonatora')+'</strong><p>'+(t?'Wybór 1 z '+t.options+' przy następnym udanym odkryciu.':'Koszt '+spec.cost+' esencji · wybór 1 z '+spec.options+' przy udanym odkryciu.')+'</p><p class="small muted">Nie zmienia szansy znalezienia ani mocy. Brak znaleziska nie zużywa strojenia.</p><button class="b37-build" data-lab-tune39 '+(!t&&can&&labEssence39()>=spec.cost?'':'disabled')+'>'+(t?'Strojenie aktywne':'Nastrój Rezonator')+'</button></div><h4>Odzysk z artefaktów</h4><p class="small muted">Rozłożenie jest nieodwracalne. Osadzone, archiwalne, testowe i inne nieuprawnione egzemplarze są wyłączone ('+excluded+'). '+(!can?'Operacje czasowo zablokowane.':'')+'</p><div class="b39-salvage">'+rows.map(a=>'<article><button data-lab-stock-preview39="'+escape(a.uid)+'">'+artifactArtMarkup(a.name,'small')+'<span><strong>'+escape(a.name)+'</strong><small>Moc '+labPower39(a.powerTier)+'/6 · odzysk '+labPower39(a.powerTier)+'</small></span></button><div><button data-lab-protect39="'+escape(a.uid)+'" '+(can&&!a.protected?'':'disabled')+'>'+(a.locked||a.protected?'Zabezpieczony'+(a.protected?'':' · odblokuj'):'Zabezpiecz')+'</button><button data-lab-dismantle39="'+escape(a.uid)+'" '+(can&&!a.locked&&!a.protected?'':'disabled')+'>Rozłóż</button></div></article>').join('')+'</div>'+(rows.length?'':'<p class="muted">Brak wolnych artefaktów nadających się do odzysku.</p>')+'</div>';
}
// Frozen choice contains the original roll and distinct alternate names, never additional power rolls.
function labPendingChoice39(s){return !!(s?.reward?.labChoice39&&!s.rewardClaimed);}
function labAttachTuning39(session){
 const lab=state.bunkerII?.anomalyLab;
 if(session?.status==='playing'&&!session.testMode&&!session.labRewardTest39&&validBunkerII38(state.bunkerII)&&lab?.tuning)session.labTuning39={...lab.tuning};
}
function labPrepareChoice39(session,names,random=Math.random){
 const r=session?.reward,t=session?.labTuning39,l=state.bunkerII?.anomalyLab?.tuning;
 if(session?.status!=='finished'||!r?.artifactName||r.labChoice39||session.testMode||session.labRewardTest39||!t||!l||t.id!==l.id||t.options!==l.options||t.cost!==l.cost)return false;
 const name=artifactCatalogName(r.artifactName);
 const pool=[...new Set(names.map(artifactCatalogName).filter(n=>n&&n!==name))];
 if(!name||pool.length<t.options-1)return false;
 const options=[name];while(options.length<t.options){options.push(pool.splice(Math.floor(random()*pool.length),1)[0]);}
 // Shuffle positions so the first entry does not disclose which was the original.
 for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
 r.labChoice39={tuningId:t.id,options,selected:null};r.artifactName=null;return true;
}
function labChoiceValid39(s,requireSelected=false){
 const r=s?.reward,c=r?.labChoice39,t=state.bunkerII?.anomalyLab?.tuning,attached=s?.labTuning39;
 return !!(s?.status==='finished'&&!s.testMode&&!s.labRewardTest39&&validBunkerII38(state.bunkerII)&&t&&attached&&c&&c.tuningId===t.id&&attached.id===t.id&&attached.cost===t.cost&&attached.options===t.options&&Array.isArray(c.options)&&c.options.length===t.options&&new Set(c.options).size===c.options.length&&c.options.every(n=>typeof n==='string'&&artifactCatalogName(n)===n)&&Number.isInteger(r.powerTier)&&r.powerTier>=1&&r.powerTier<=6&&(c.selected===null?!requireSelected&&r.artifactName===null:Number.isInteger(c.selected)&&c.selected>=0&&c.selected<c.options.length&&r.artifactName===c.options[c.selected]));
}
function labChoiceHtml39(s){
 if(!labChoiceValid39(s))return '<p class="notice">Nie można potwierdzić strojenia w zapisie. Nie przyznano nagród. Sprawdź zapis postaci.</p>';
 const c=s.reward.labChoice39,p=s.reward.powerTier;
 if(c.selected!==null)return '<p class="notice">Wybrano '+escape(c.options[c.selected])+'. Oczekiwanie na zapis nagrody.</p>';
 return '<div class="b39-choice"><strong class="good">Rezonator wykrył '+c.options.length+' sygnatury</strong><p>Wybierz dokładnie jeden artefakt · wspólna moc '+p+'/6. Pozostałe sygnatury zanikną. Nagrody zostaną zapisane po wyborze.</p>'+c.options.map((n,i)=>'<article><button class="b39-choice-preview" data-lab-zone-preview39="'+i+'">'+artifactArtMarkup(n,'small')+'<strong>'+escape(n)+'</strong><span>Parametry · moc '+p+'/6</span></button><button class="b37-build" data-lab-zone-choice39="'+i+'">Wybierz</button></article>').join('')+'</div>';
}
function labChoose39(index){
 if(page!=='zone')return false;
 const session=zone239Read(),owner=state,c=session?.reward?.labChoice39;
 if(!labPendingChoice39(session)||!labChoiceValid39(session)||c.selected!==null||!Number.isInteger(index)||index<0||index>=c.options.length)return false;
 if(!confirm('Zabezpieczyć '+c.options[index]+' · moc '+session.reward.powerTier+'/6? Pozostałe sygnatury zanikną.'))return false;
 const live=zone239Read();
 if(owner!==state||live?.reward?.id!==session.reward.id||!labChoiceValid39(live)||live.reward.labChoice39.selected!==null||JSON.stringify(live.reward.labChoice39.options)!==JSON.stringify(c.options))return false;
 live.reward.labChoice39.selected=index;live.reward.artifactName=c.options[index];
 zone239Write(live); // durable choice before awarding anything
 zone244Claim(live);return true;
}
function labBeforeNewZone39(s){
 if(s?.reward&&!s.rewardClaimed){zone244Claim(s);if(!s.rewardClaimed)throw Error('Najpierw wybierz artefakt z nastrojonego Rezonatora i zakończ rozliczenie poprzedniej historii.');}
}

function labPanel39(b){
 if(!b.open||!b.power)return '<p class="notice">Najpierw odblokuj poziom II i zbuduj Elektrownię.</p>';
 if(!validBunkerII38(state.bunkerII))return '<p class="notice">Nieprawidłowy zapis poziomu II.</p>';
 const lv=b.anomalyLab;
 if(labOwner39!==state){labOwner39=state;labView39='catalog';labPlan39=null;labOpenFamilies39.clear();}
 if(lv<2||lv<3&&labView39==='essence')labView39='catalog';
 const tabs=lv>=2?'<div class="b39-tabs"><button data-lab-view39="catalog" aria-pressed="'+(labView39==='catalog')+'">Katalog odkryć</button><button data-lab-view39="sim" aria-pressed="'+(labView39==='sim')+'">Symulacja rezonansu</button>'+(lv>=3?'<button data-lab-view39="essence" aria-pressed="'+(labView39==='essence')+'">Esencja i strojenie</button>':'')+'</div>':'';
 const content=lv?'<div class="b44-lab">'+tabs+(labView39==='sim'?labSimHtml39():labView39==='essence'?labEssenceHtml39():labCatalogueHtml39())+'</div>':'';
 if(lv>=5)return content+'<p class="notice">Maksymalny poziom · 5 jednostek mocy.</p>';
 const next=lv+1,cfg=LAB_COST39[lv],cost=labCost39(next),powerOK=b.free>=1,levelOK=state.level>=cfg.level;
 return content+'<div class="b37-upgrade b44-lab-upgrade"><h4>'+(lv?'Następny poziom':'Budowa Laboratorium')+' · '+next+'/5</h4><p class="b44-lab-next">'+ (['Katalog odkryć artefaktów','Bezpłatna symulacja rezonansu','Odzysk Esencji Anomalii · strojenie: 3 esencje, wybór 1 z 2','Strojenie: 2 esencje, wybór 1 z 2','Strojenie: 2 esencje, wybór 1 z 3'][next-1])+'</p><div class="b44-lab-requirements"><span class="'+(powerOK?'good':'b37-short')+'">'+(powerOK?'✓':'✕')+' Moc: '+lv+' → '+next+' · wolne: '+b.free+'</span>'+(cfg.level?'<span class="'+(levelOK?'good':'b37-short')+'">'+(levelOK?'✓':'✕')+' Poziom postaci: '+state.level+' / '+cfg.level+'</span>':'')+'</div><div class="b37-cost-label">Potrzeba / posiadasz</div>'+cost.map(([k,v])=>'<div class="b37-cost-row"><span>'+BUNKER_POWER_LABEL37[k]+'</span><strong class="'+(bunkerPowerStock37(k)>=v?'good':'b37-short')+'">'+v.toLocaleString('pl-PL')+' / '+(Number(bunkerPowerStock37(k))||0).toLocaleString('pl-PL')+'</strong></div>').join('')+'<button class="b37-build" data-lab-upgrade39="'+next+'" '+(labAllowed39(next)?'':'disabled')+'>'+(lv?'Rozbuduj do poziomu '+next:'Zbuduj Laboratorium')+'</button></div>';
}

function radioLevel40(){return validBunkerII38(state.bunkerII)?state.bunkerII.communications?.level||0:0;}
function radioDay40(at=Date.now()){return Math.floor(at/86400000);}
function radioBonus40(lv,cha){return lv>=3?Math.min(20,Math.max(0,Math.floor(Number(cha)||0)-5)):0;}
function radioOffers40(c,day){
 if(!c||day<(c.day??0)||c.day===day&&(c.active||c.done))return [];
 const count=c.level>=4?3:c.level>=2?2:1,ids=Array.from({length:count},(_,i)=>(day*5+i)%6);
 if(c.carry?.day===day&&!ids.includes(c.carry.id))ids[ids.length-1]=c.carry.id;
 return ids.filter(id=>!(c.carry?.day===day+1&&c.carry.id===id));
}
function radioOffer40(id){
 return [{name:'Odzysk nadajnika',loc:'ruins',wins:1,credits:80},{name:'Sygnał ze szpitala',loc:'hospital',wins:2,credits:220},{name:'Dziennik łączności',loc:'outpost',wins:2,credits:360},{name:'Przerwany meldunek',loc:'ruins',wins:2,credits:140},{name:'Zaginiony patrol medyczny',loc:'hospital',wins:3,credits:300},{name:'Zakłócona transmisja',loc:'outpost',wins:3,credits:480}][id];
}
function radioUpgradeAllowed40(n){const b=bunkerIIStatus37(),cfg=RADIO_COST40[n-1];return bunkerHydroContext38()&&Number.isInteger(n)&&n===b.communications+1&&!!cfg&&b.free>=1&&state.level>=cfg.level&&radioCost40(n).every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);}
function radioCost40(n){return Object.entries(RADIO_COST40[n-1]||{}).filter(([k])=>k!=='level');}
function radioSave40(next,cost,label){
 const old=state.bunkerII,materials=state.materials,stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 state.materials={...materials};for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 state.bunkerII={...old,communications:next};
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){state.bunkerII=old;state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];message='Nie udało się zapisać zmiany Centrum łączności. Cofnięto operację.';render();return false;}
 message=label;render();return true;
}
function radioUpgrade40(n){
 if(!radioUpgradeAllowed40(n))return false;
 const owner=state,cost=radioCost40(n);if(!confirm('Centrum łączności · poziom '+n+'/5\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')))return false;
 if(owner!==state||!radioUpgradeAllowed40(n))return false;
 return radioSave40({...state.bunkerII.communications,level:n},cost,'Centrum łączności · poziom '+n+'/5.');
}
function radioAccept40(id,carry=false,now=Date.now()){
 if(!bunkerHydroContext38()||!radioLevel40()||state.mission||zone255EquipmentLocked())return false;
 const c=state.bunkerII.communications,day=radioDay40(now);
 if(!radioOffers40(c,day).includes(id)||carry&&(c.level<5||c.carry?.day===day+1))return false;
 const offer=radioOffer40(id),bonus=radioBonus40(c.level,attrs().cha);
 const next={...c,day,active:null,done:false};
 if(carry){next.carry={day:day+1,id};}else{
  next.active={id,accepted:now,progress:0,bonus};
  if(next.carry?.day<=day)delete next.carry;
 }
 return radioSave40(next,[],carry?'Zachowano zlecenie na jutro.':'Przyjęto zlecenie: '+offer.name+'.');
}
function radioResolve40(m,won){
 const c=radioLevel40()?state.bunkerII.communications:null,a=c?.active,o=a&&radioOffer40(a.id);
 if(!o||!won||c.done||m.id!==o.loc||m.started<a.accepted||radioDay40(m.ends)!==c.day)return null;
 const progress=a.progress+1,done=progress>=o.wins,credits=done?Math.floor(o.credits*(100+a.bonus)/100):0;
 if(done&&(!Number.isFinite(state.credits)||state.credits+credits>1e12))return null;
 state.bunkerII={...state.bunkerII,communications:{...c,active:done?null:{...a,progress},done}};
 state.credits+=credits;
 return {id:a.id,progress,total:o.wins,credits};
}
function radioReport40(r){
 const x=r.radio40,o=x&&Number.isInteger(x.id)&&radioOffer40(x.id);if(!o||!Number.isInteger(x.progress)||x.progress<1||x.progress>o.wins||x.total!==o.wins||!Number.isInteger(x.credits)||x.credits<0||x.credits>Math.floor(o.credits*1.2))return '';
 return '<div class="b40-radio"><strong>Zlecenie radiowe · '+o.name+'</strong><p>'+x.progress+'/'+o.wins+' zwycięstw'+(x.credits?' · ukończone · +'+x.credits+' kredytów':'')+'</p></div>';
}
function radioNumber43(n){return Number(n).toLocaleString('pl-PL');}
function radioWins43(n){return n===1?'1 zwycięstwo':n+' zwycięstwa';}
function radioReward43(o,bonus){return '<div class="b43-radio-reward"><span>Nagroda</span><strong class="good">'+radioNumber43(Math.floor(o.credits*(100+bonus)/100))+' kr.</strong>'+(bonus?'<small>Charyzma +'+bonus+'%</small>':'')+'</div>';}
function radioCard43(o,body,bonus,actions='',status=''){
 return '<article class="b40-radio b43-radio-card"><img class="b43-radio-location" src="'+missionImage(o.loc)+'" alt="" loading="lazy"><div class="b43-radio-card-body">'+(status?'<small class="b43-radio-status">'+status+'</small>':'')+'<h4>'+o.name+'</h4><p class="muted">'+escape(locations.find(l=>l.id===o.loc)?.name||o.loc)+'</p>'+body+'</div>'+radioReward43(o,bonus)+(actions?'<div class="b43-radio-actions">'+actions+'</div>':'')+'</article>';
}
function radioActiveHtml40(c,day){
 const a=c?.day===day?c.active:null,o=a&&radioOffer40(a.id);
 if(!o)return '';
 return radioCard43(o,'<div class="b43-radio-progress-label"><span>Postęp zlecenia</span><strong>'+a.progress+' / '+o.wins+'</strong></div><progress class="b43-radio-progress" value="'+a.progress+'" max="'+o.wins+'" aria-label="Postęp zlecenia"></progress>',a.bonus,'','W trakcie');
}
function radioMissionHtml40(now=Date.now()){
 const c=radioLevel40()?state.bunkerII.communications:null;
 const html=radioActiveHtml40(c,radioDay40(now));
 return html?'<div class="b40-mission">'+html+'</div>':'';
}
function radioPanel40(b,now=Date.now()){
 if(!validBunkerII38(state.bunkerII))return '<p class="notice">Najpierw uruchom Elektrownię.</p>';
 const c=state.bunkerII.communications,lv=b.communications,day=radioDay40(now),bonus=radioBonus40(lv,lv?attrs().cha:0);
 let html='';
 if(lv){
  const done=c.day===day&&c.done,active=c.day===day&&c.active,offers=radioOffers40(c,day),locked=state.mission||zone255EquipmentLocked(),disabled=locked?'disabled':'';
  const reset=new Date((day+1)*86400000).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
  html='<section class="b43-radio"><header class="b43-radio-head"><div><h3>Zlecenia radiowe</h3><span class="muted">Ukończone dzisiaj: '+(done?1:0)+' / 1 · Nowa doba: '+reset+' (czas lokalny)</span></div><details class="b43-radio-help"><summary aria-label="Jak działają zlecenia radiowe">i</summary><div>Możesz ukończyć jedno zlecenie na dobę. Liczą się wyłącznie zwycięstwa w odpowiednich zwykłych wyprawach rozpoczętych po przyjęciu zlecenia. Nie pobieramy dodatkowej energii. Zlecenie wygasa z końcem doby (00:00 UTC).'+(lv>=3?' Premia z Charyzmy (maks. 20%) jest ustalana przy przyjęciu zlecenia.':'')+(lv===5?' Jedną ofertę możesz zachować na jutro zamiast przyjmować ją dzisiaj.':'')+'</div></details></header>';
  if(lv>=3)html+='<p class="b43-radio-note">Negocjacje · aktualna premia z Charyzmy: <strong class="good">+'+bonus+'%</strong></p>';
  if(c.carry?.day===day+1)html+='<p class="b43-radio-note">Zachowano na jutro: <strong>'+radioOffer40(c.carry.id).name+'</strong></p>';
  if(done)html+='<div class="b43-radio-done good">✓ Dzisiejsze zlecenie ukończone. Kolejna oferta po resecie doby.</div>';
  else if(active)html+=radioActiveHtml40(c,day)+'<div class="b43-radio-footer"><button data-radio-missions43 class="ashen-graphic-inventory-button">Przejdź do wypraw</button></div>';
  else {
   html+='<div class="b43-radio-list-title">Dostępne oferty <strong>'+offers.length+'</strong></div>';
   if(!offers.length)html+='<p class="notice">Brak dostępnych ofert w tej dobie.</p>';
   if(locked&&offers.length)html+='<p class="b43-radio-note">Zakończ trwającą wyprawę lub aktywność w Strefie Anomalii, aby przyjąć zlecenie.</p>';
   html+=offers.map(id=>{const o=radioOffer40(id);return radioCard43(o,'<p class="b43-radio-objective">Cel: '+radioWins43(o.wins)+'</p>',bonus,'<button class="ashen-graphic-inventory-button" data-radio-accept40="'+id+'" '+disabled+'>Przyjmij</button>'+(lv===5&&c.carry?.day!==day+1?'<button data-radio-carry40="'+id+'" '+disabled+'>Zachowaj na jutro</button>':''),c.carry?.day===day&&c.carry.id===id?'Zachowane z poprzedniej doby':'');}).join('');
  }
  html+='</section>';
 }
 if(lv===5)return html+'<p class="notice">Maksymalny poziom · 5 jednostek mocy.</p>';
 const n=lv+1,cfg=RADIO_COST40[lv],cost=radioCost40(n),levelOK=state.level>=cfg.level,powerOK=b.free>=1;
 return html+'<div class="b37-upgrade b43-radio-upgrade"><h4>'+(lv?'Następny poziom':'Budowa Centrum łączności')+' · '+n+'/5</h4><p class="b43-radio-next">'+['Jedna oferta dziennie','Wybór z dwóch ofert','Negocjacje: premia z Charyzmy','Wybór z trzech ofert','Zachowanie jednej oferty na jutro'][lv]+'</p><div class="b43-radio-requirements"><span class="'+(powerOK?'good':'b37-short')+'">'+(powerOK?'✓':'✕')+' Moc: '+lv+' → '+n+' · wolne: '+b.free+'</span>'+(cfg.level?'<span class="'+(levelOK?'good':'b37-short')+'">'+(levelOK?'✓':'✕')+' Poziom postaci: '+state.level+' / '+cfg.level+'</span>':'')+'</div><div class="b37-cost-label">Potrzeba / posiadasz</div>'+cost.map(([k,v])=>'<div class="b37-cost-row"><span>'+BUNKER_POWER_LABEL37[k]+'</span><strong class="'+(bunkerPowerStock37(k)>=v?'good':'b37-short')+'">'+radioNumber43(v)+' / '+radioNumber43(Number(bunkerPowerStock37(k))||0)+'</strong></div>').join('')+'<button class="b37-build" data-radio-upgrade40="'+n+'" '+(radioUpgradeAllowed40(n)?'':'disabled')+'>'+(lv?'Rozbuduj do poziomu '+n:'Zbuduj Centrum łączności')+'</button></div>';
}

const COMMAND_COST41=[
 {level:0,credits:1600,scrap:550,czesci:75,elektronika:70},
 {level:30,credits:3800,scrap:1250,czesci:150,elektronika:150},
 {level:40,credits:7600,scrap:2450,czesci:260,elektronika:280,schematics:2},
 {level:45,credits:13000,scrap:4200,czesci:420,elektronika:450,schematics:5},
 {level:50,credits:22000,scrap:6500,czesci:620,elektronika:680,schematics:10}
];
function commandLevel41(){return validBunkerII38(state.bunkerII)?state.bunkerII.command?.level||0:0;}
function commandCost41(n){return Object.entries(COMMAND_COST41[n-1]||{}).filter(([k])=>k!=='level');}
function commandAllowed41(n){
 const b=bunkerIIStatus37(),cfg=COMMAND_COST41[n-1];
 return bunkerHydroContext38()&&Number.isInteger(n)&&n===b.command+1&&!!cfg&&b.free>=1&&state.level>=cfg.level&&commandCost41(n).every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);
}
function commandUpgrade41(n){
 if(!commandAllowed41(n))return false;
 const owner=state,cost=commandCost41(n);
 if(!confirm((n===1?'Zbudować Centrum dowodzenia?':'Rozbudować Centrum dowodzenia do poziomu '+n+'?')+'\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')+'\nMoc: '+n))return false;
 if(owner!==state||!commandAllowed41(n))return false;
 const old=state.bunkerII,materials=state.materials,stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 state.materials={...materials};
 for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 state.bunkerII={...old,command:{...old.command,level:n}};
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){state.bunkerII=old;state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];message='Nie udało się zapisać Centrum dowodzenia. Cofnięto rozbudowę i koszt.';render();return false;}
 message='Centrum dowodzenia · poziom '+n+'/5.';render();return true;
}
let commandOwner41=null,commandLoc41='ruins',commandView41='operations',commandChosen41=[],commandGroup47='weapon';
function commandUiSync41(){
 if(commandOwner41!==state){commandOwner41=state;commandLoc41='ruins';commandView41='operations';commandChosen41=[];commandGroup47='weapon';}
 if(commandLevel41()<3||commandView41==='routes'&&commandLevel41()<4)commandView41='operations';
 if(!locations.some(l=>l.id===commandLoc41))commandLoc41=locations[0]?.id||'ruins';
}
function commandLimit41(int){return int>=20?4:int>=10?3:2;}
function commandPreset41(i){
 const p=Array.isArray(state.equipmentPresets)&&Number.isInteger(i)&&i>=0&&i<10?state.equipmentPresets[i]:null;
 if(!p||!p.equip||typeof p.equip!=='object'||Array.isArray(p.equip))return null;
 const config=equipmentPresetSupport50(p);if(config.error)return {name:p.name||'Zestaw '+(i+1),invalid:true};
 const next=emptyEquipment(),used=new Set();
 for(const slot of Object.keys(next)){
  const uid=p.equip[slot];if(uid===null||uid===undefined||uid==='')continue;
  const inst=instance(uid);
  if(!inst||armoryPending42(inst)||used.has(uid)||!itemEquipSlots(inst).includes(slot))return {name:p.name||'Zestaw '+(i+1),invalid:true};
  used.add(uid);next[slot]=uid;
 }
 if(next.left&&next.right&&def(instance(next.right))?.slot==='hand2')return {name:p.name||'Zestaw '+(i+1),invalid:true};
 return {name:p.name||'Zestaw '+(i+1),equip:next,config};
}
function commandSelection41(){
 commandUiSync41();
 const limit=commandLimit41(attrs().int);
 commandChosen41=commandChosen41.filter(i=>{const p=commandPreset41(i);return p&&!p.invalid;}).slice(0,limit);
 return {limit,chosen:commandChosen41};
}
function commandSelect41(i){
 if(!bunkerHydroContext38()||commandLevel41()<3)return false;
 const {limit,chosen}=commandSelection41(),p=commandPreset41(i);
 if(!p||p.invalid)return false;
 if(chosen.includes(i))commandChosen41=chosen.filter(x=>x!==i);
 else if(chosen.length<limit)commandChosen41=[...chosen,i];else return false;
 render();return true;
}
function commandLocationCard46(l,action,selected=false,disabled=false){
 const name=l.name.split(' — ').pop(),distance=l.name.split(' — ')[0];
 return '<button type="button" class="b46-location-card" '+action+(selected?' aria-pressed="true"':action.startsWith('data-command-loc41')?' aria-pressed="false"':'')+(disabled?' disabled':'')+'><img src="'+missionImage(l.id)+'" alt="" loading="lazy"><span class="b46-location-copy"><small>'+escape(distance)+'</small><strong>'+escape(name)+'</strong>'+(action.startsWith('data-route-add411')?'<span>+ Dodaj wyprawę</span>':'')+'</span></button>';
}
function commandOperations47(lv){
 const loc=locations.find(l=>l.id===commandLoc41)||locations[0],tier=Math.min(2,lv);
 const pool=COMMON_EXPEDITION_DROPS.filter(x=>item(x.id)),percent=n=>n.toLocaleString('pl-PL',{maximumFractionDigits:1})+'%';
 const blocked=zone255EquipmentLocked()||tutorialActive();
 return '<section class="b41-content b46-recon"><header class="b46-recon-head"><div><h3>Operacje poszukiwawcze</h3><span class="muted">Ukierunkuj poszukiwanie wyposażenia</span></div><details class="b46-recon-help"><summary aria-label="Zasady operacji poszukiwawczych">i</summary><div>Operacja trwa o 50% dłużej (czas zaokrąglony w górę). Wybrana grupa ma większą wagę w losowaniu każdego przedmiotu: ×2 na poziomie 1, ×3 od poziomu 2. Pozostałe przedmioty nadal mogą wypaść. Jakość, afiksy, liczba łupów i zasady walk pozostają takie jak na zwykłej wyprawie. Bez dodatkowych opłat; docelowo standardowy koszt energii. Wybór obowiązuje do końca operacji.</div></details></header><div class="b46-location-grid">'+locations.map(l=>commandLocationCard46(l,'data-command-loc41="'+l.id+'"',l.id===loc.id)).join('')+'</div><div class="b46-recon-detail"><h4>Poszukiwane wyposażenie</h4><p class="small muted">Szansa na grupę przy każdym łupie: zwykła wyprawa → operacja</p><div class="b47-targets">'+['weapon','armor','accessory'].map(group=>{const t={group,tier};return '<button type="button" class="b47-target" data-operation-group47="'+group+'" aria-pressed="'+(group===commandGroup47)+'"><strong>'+operationLabel47(group)+'</strong><span>'+percent(operationChance47(pool,{...t,tier:0},item))+' → '+percent(operationChance47(pool,t,item))+'</span></button>';}).join('')+'</div><div class="b46-recon-title"><h4>'+escape(loc.name.split(' — ').pop())+'</h4><div class="b46-recon-metrics"><span>Czas zwykły <strong>'+travelSeconds(loc)+' s</strong></span><span>Czas operacji <strong>'+operationDuration47(travelSeconds(loc))/1000+' s</strong></span></div></div><p class="small muted">Czas +50% (zaokrąglony w górę) · zwykłe szanse jakości · brak gwarancji konkretnego łupu.</p><div class="b46-recon-footer">'+(blocked?'<span class="muted small">Zakończ bieżącą aktywność lub samouczek.</span>':'')+'<button class="ashen-graphic-inventory-button" data-operation-start47 '+(blocked?'disabled':'')+'>Rozpocznij operację</button></div></div></section>';
}
// V52: projekcja zwykłej wyprawy dla tymczasowej konfiguracji; nie czyta trwającej migawki.
function commandExpeditionMetrics52(){
 const spec=vehicleSpecialization51(),stats=explorationStats(true),factors=missionRewardFactors52(spec,true);
 return {specialization:spec?spec.scope+' · '+spec.label:'—',luck:stats.luck,explore:stats.chance,
  timeReduction:(1-vehicleTimeFactor())*100,times:locations.map(l=>travelSeconds(l)),
  scrapBonus:(factors.scrap.reduce((v,k)=>v*k,1)-1)*100,xpBonus:(factors.xp.reduce((v,k)=>v*k,1)-1)*100,
  expeditionArmor:activeVehicleModule('armor')*2};
}
function commandMetrics41(equip,config=equipmentPresetSupport50(null)){
 // Podgląd w jednym zakresie tymczasowych wyborów, przywracanych także przy wyjątku.
 const x=equipmentPresetWithSupport50(config,()=>itemCompareSnapshot(equip,{arena51:true,expedition52:true})),c=x.combat;
 return {companion:presetSupportLabel50(config,'companion'),vehicle:presetSupportLabel50(config,'vehicle'),hp:c.hp,armor:c.armor,dodge:c.dodge,accuracy:c.accuracy,crit:c.crit,attacks:c.attacks,low:c.range.low,high:c.range.high,int:x.attributes.int,sets:x.sets.active.map(s=>s.name),...x.expedition};
}
function commandCompare41(){
 const {limit,chosen}=commandSelection41();
 const options=Array.from({length:10},(_,i)=>{const p=commandPreset41(i),selected=chosen.includes(i);return p?'<button data-command-preset41="'+i+'" aria-pressed="'+selected+'" '+(p.invalid||!selected&&chosen.length>=limit?'disabled':'')+'><span>'+String(i+1).padStart(2,'0')+' · '+escape(p.name)+'</span>'+(p.invalid?'<small>Niedostępny element zestawu</small>':'')+'</button>':'';}).join('');
 const rows=[{name:'Aktualna konfiguracja',equip:state.equip},...chosen.map(i=>commandPreset41(i))];
 let table='';
 try{
  const columns=rows.map(r=>({...r,m:commandMetrics41(r.equip,r.config)}));
  const groups=[
   ['Konfiguracja',[['Towarzysz','companion'],['Transport','vehicle'],['Specjalizacja transportu','specialization'],['Inteligencja','int'],['Aktywne zestawy','sets']]],
   ['Wyprawy Pustkowi',[['Szczęście','luck'],['Szansa eksploracji','explore'],['Skrócenie czasu','timeReduction'],['Czas wypraw (bliska / średnia / daleka)','times'],['Premia do złomu','scrapBonus'],['Premia do PD','xpBonus'],['Pancerz z modułu pojazdu','expeditionArmor']]],
   ['Starcia',[['PŻ','hp'],['Pancerz','armor'],['Unik','dodge'],['Celność głównej broni','accuracy'],['Szansa krytyka głównej broni','crit'],['Ataki na rundę','attacks'],['Obrażenia na rundę (przed pancerzem)','range']]]];
  const pct=['crit','explore','timeReduction','scrapBonus','xpBonus'];
  const f=(m,k)=>['companion','vehicle','specialization'].includes(k)?m[k]:k==='range'?m.low+'–'+m.high:k==='sets'?m.sets.join(', ')||'—':k==='times'?m.times.map(t=>t>=60?Math.floor(t/60)+' min '+t%60+' s':t+' s').join(' / '):(['scrapBonus','xpBonus','expeditionArmor'].includes(k)&&m[k]>0?'+':'')+itemCompareNum(m[k])+(pct.includes(k)?'%':'');
  table='<div class="b41-table-wrap"><table class="b41-table"><thead><tr><th scope="col">Parametr</th>'+columns.map(c=>'<th scope="col">'+escape(c.name)+'</th>').join('')+'</tr></thead>'+groups.map(([group,labels])=>'<tbody><tr class="b52-compare-group"><th scope="rowgroup" colspan="'+(columns.length+1)+'">'+escape(group)+'</th></tr>'+labels.map(([label,k])=>'<tr><th scope="row">'+escape(label)+'</th>'+columns.map(c=>'<td>'+escape(f(c.m,k))+'</td>').join('')+'</tr>').join('')+'</tbody>').join('')+'</table></div>';
 }catch{table='<p class="notice">Nie udało się obliczyć zestawów. Sprawdź ich wyposażenie.</p>';}
 return '<div class="b41-content"><h4>Porównanie zapisanych zestawów</h4><p>Inteligencja: '+itemCompareNum(attrs().int)+' · wybrane '+chosen.length+'/'+limit+' dodatkowych zestawów.</p><div class="b41-presets">'+(options||'<p class="muted">Nie masz jeszcze zapisanych zestawów.</p>')+'</div>'+table+'<p class="small muted">Wyprawy: szansa przed zjawiskiem Rezonansu, premie do bazowych nagród po zwycięstwie przed zaokrągleniem (uwzględniają towarzysza, specjalizację i ładowność oraz Sypialnię dla PD). Starcia: stałe parametry, bez warunkowych efektów walki. Nieodblokowane lub niezapisane wybory pozostają aktualne. Podgląd nie zakłada wyposażenia i nie uruchamia walki.</p></div>';
}
function commandRoutes411(lv){
 routeUiSync411();const enabled=routeCanRepeat411()&&lv>=4,ids=routeDraft411,max=routeLimit48();
 const saved=state.bunkerII.command.routes||[],runs=routeRuns48(ids);
 return '<div class="b41-content"><div class="b48-route-plan-head"><h4>Planowanie trasy</h4><strong>'+ids.length+' / '+max+' wypraw</strong></div>'+(!enabled?'<p class="notice">Wymagany poziom 4 Centrum dowodzenia i zakończony lub pominięty samouczek.</p>':'')+'<div class="b46-location-grid">'+locations.map(l=>commandLocationCard46(l,'data-route-add411="'+l.id+'"',false,ids.length>=max||!enabled)).join('')+'</div>'+(!ids.length?'<p class="muted small">Wybierz lokacje w kolejności przejazdu.</p>':'<ol class="b48-route-runs">'+runs.map(r=>'<li><span>'+escape(locations.find(l=>l.id===r.id).name)+' <strong>× '+r.count+'</strong> · '+(travelSeconds(locations.find(l=>l.id===r.id))*r.count)+' s</span><button type="button" class="ashen-graphic-inventory-button" data-route-remove411="'+r.end+'" aria-label="Usuń jedną wyprawę">−</button></li>').join('')+'</ol>')+routeSummary411(ids)+'<button class="ashen-graphic-inventory-button" data-route-start411 '+(!enabled||ids.length<2||ids.length>max||zone255EquipmentLocked()?'disabled':'')+'>Wyrusz w trasę</button>'+(lv>=5?'<h4>Zapisane trasy ('+saved.length+'/3)</h4>'+saved.map((r,i)=>'<div class="b411-saved"><strong>'+escape(r.name)+'</strong> · '+r.ids.length+' wypraw <button data-route-load411="'+i+'">Wczytaj</button> <button data-route-delete411="'+i+'">Usuń</button></div>').join('')+'<button data-route-save411 '+(saved.length>=3||ids.length<2||ids.length>max?'disabled':'')+'>Zapisz trasę</button>':'')+'</div>';
}
function commandSaveRoutes411(routes){
 const old=state.bunkerII,owner=state;
 if(!bunkerHydroContext38()||commandLevel41()!==5||!validSavedRoutes411({level:5,routes}))return false;
 state.bunkerII={...old,command:{...old.command,routes}};
 let ok=false;try{ok=save()===true;}catch{}if(!ok){owner.bunkerII=old;message='Nie zapisano tras.';}render();return ok;
}
function commandPanel41(b){
 if(!validBunkerII38(state.bunkerII))return '<p class="notice">Najpierw uruchom Elektrownię.</p>';
 const lv=b.command;commandUiSync41();
 const tabs=lv>=3?'<div class="b41-tabs"><button data-command-view41="operations" aria-pressed="'+(commandView41==='operations')+'">Operacje</button><button data-command-view41="compare" aria-pressed="'+(commandView41==='compare')+'">Porównaj zestawy</button>'+(lv>=4?'<button data-command-view41="routes" aria-pressed="'+(commandView41==='routes')+'">Trasy</button>':'')+'</div>':'';
 const html=lv?'<div class="b46-command"><div class="b48-command-limit"><span>Maks. liczba wypraw podczas jednego wyjazdu</span><strong>'+(lv*5)+'</strong></div>'+tabs+(commandView41==='routes'?commandRoutes411(lv):commandView41==='compare'?commandCompare41():commandOperations47(lv))+'</div>':'';
 if(lv>=5)return html;
 const n=lv+1,cfg=COMMAND_COST41[lv],cost=commandCost41(n),powerOK=b.free>=1,levelOK=state.level>=cfg.level;
 return html+'<div class="b37-upgrade b46-command-upgrade"><h4>'+(lv?'Następny poziom':'Budowa Centrum dowodzenia')+' · '+n+'/5</h4><p class="b46-command-next">'+('Do '+(n*5)+' wypraw · '+['Operacje poszukiwawcze · zwiększona szansa wybranej grupy','Silniejsze ukierunkowanie łupów (waga ×3)','Porównanie zapisanych zestawów · limit zależny od Inteligencji','Planowanie tras między lokacjami','Zapisywanie do 3 tras'][lv])+'</p><div class="b46-command-requirements"><span class="'+(powerOK?'good':'b37-short')+'">'+(powerOK?'✓':'✕')+' Moc: '+lv+' → '+n+' · wolne: '+b.free+'</span>'+(cfg.level?'<span class="'+(levelOK?'good':'b37-short')+'">'+(levelOK?'✓':'✕')+' Poziom postaci: '+state.level+' / '+cfg.level+'</span>':'')+'</div><div class="b37-cost-label">Potrzeba / posiadasz</div>'+cost.map(([k,v])=>'<div class="b37-cost-row"><span>'+BUNKER_POWER_LABEL37[k]+'</span><strong class="'+(bunkerPowerStock37(k)>=v?'good':'b37-short')+'">'+v.toLocaleString('pl-PL')+' / '+(Number(bunkerPowerStock37(k))||0).toLocaleString('pl-PL')+'</strong></div>').join('')+'<button class="b37-build" data-command-build41="'+n+'" '+(commandAllowed41(n)?'':'disabled')+'>'+(lv?'Rozbuduj do poziomu '+n:'Zbuduj Centrum dowodzenia')+'</button></div>';
}

function armoryLevel42(){return validBunkerII38(state.bunkerII)?state.bunkerII.armory?.level||0:0;}
function armoryBuildCost42(n){return Object.entries(ARMORY_COST42[n-1]||{}).filter(([k])=>k!=='level');}
function armoryAfford42(cost){return cost.every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);}
function armoryTransact42(cost,change,undo){
 const materials=state.materials,stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 state.materials={...materials};
 for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 let ok=false;try{change();ok=save()===true;}catch{}
 if(!ok){undo();state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];message='Nie udało się zapisać. Cofnięto zmianę i koszt.';render();return false;}
 return true;
}
function armoryBuildAllowed42(n){
 const b=bunkerIIStatus37(),cfg=ARMORY_COST42[n-1];
 return bunkerHydroContext38()&&Number.isInteger(n)&&n===b.armory+1&&!!cfg&&b.free>=1&&state.level>=cfg.level&&armoryAfford42(armoryBuildCost42(n));
}
function armoryBuild42(n){
 if(!armoryBuildAllowed42(n))return false;
 const owner=state,cost=armoryBuildCost42(n),old=state.bunkerII;
 if(!confirm('Zbrojownia · poziom '+n+'/5\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')))return false;
 if(owner!==state||!armoryBuildAllowed42(n))return false;
 if(!armoryTransact42(cost,()=>state.bunkerII={...old,armory:{level:n}},()=>state.bunkerII=old))return false;
 message='Zbrojownia · poziom '+n+'/5.';render();return true;
}
function armoryCost42(inst,lv){
 const q=ashenV71QualityIndex(inst)+1,discount=lv===5?.8:1;
 return Object.entries({credits:Math.floor(600*q*discount),scrap:Math.floor(120*q*discount),czesci:Math.floor(20*q*discount),elektronika:Math.floor(10*q*discount),schematics:q});
}
function armoryFindPending42(){return (state.inventory||[]).find(armoryPending42);}
function armoryEligible42(inst,part,lv){
 return !!inst&&!inst.armory42&&!inst.locked&&!Object.values(state.equip||{}).includes(inst.uid)&&state.inventory.filter(x=>x.uid===inst.uid).length===1&&lv>=(part==='suffix'?2:1)&&armoryCommon42(inst,part);
}
function armoryCanStart42(inst,part){
 const lv=armoryLevel42();
 return bunkerHydroContext38()&&!state.mission&&!zone255EquipmentLocked()&&!armoryFindPending42()&&armoryEligible42(inst,part,lv)&&armoryAfford42(armoryCost42(inst,lv));
}
const ARMORY_RISK42='Jedna próba na egzemplarz, łącznie dla prefiksu i sufiksu. Każda propozycja może oznaczać brak afiksu (20% przy każdym losowaniu, póki brak nie został wylosowany; jeśli skończą się inne możliwości, pozostaje brak). Nie ma gwarancji lepszego wyniku. Możesz zachować stary afiks, ale koszt i jedyna próba przepadają. Usunięcie afiksu następuje wyłącznie po świadomym wyborze.';
function armoryStart42(uid,part){
 const inst=instance(uid),lv=armoryLevel42();
 if(!armoryCanStart42(inst,part))return false;
 const owner=state,cost=armoryCost42(inst,lv);
 if(!confirm('Adaptacja: '+(statsOf(inst)?.name||def(inst).name)+'\n'+ARMORY_RISK42+'\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')+'\nRozpocząć jedyną próbę?'))return false;
 if(owner!==state||instance(uid)!==inst||lv!==armoryLevel42()||!armoryCanStart42(inst,part))return false;
 const oldLock=inst.locked,marker={part,level:lv,old:inst[part],options:armoryOptions42(inst,part,lv)};
 if(!armoryTransact42(cost,()=>{inst.armory42=marker;inst.locked=true;},()=>{delete inst.armory42;if(oldLock===undefined)delete inst.locked;else inst.locked=oldLock;}))return false;
 message='Wynik adaptacji zapisany. Wybierz propozycję lub zachowaj dotychczasowy afiks.';render();return true;
}
function armoryChoiceName42(part,id){return id===null?'Brak '+(part==='prefix'?'prefiksu':'sufiksu'):armoryDefs42(part).find(m=>m.id===id)?.name||id;}
function armoryChoose42(i){
 const inst=armoryFindPending42(),m=inst?.armory42;
 if(!inst||!bunkerHydroContext38()||state.mission||zone255EquipmentLocked()||!validArmoryMark42(inst)||armoryLevel42()<m.level||Object.values(state.equip||{}).includes(inst.uid)||!Number.isInteger(i)||i< -1||i>=m.options.length)return false;
 const owner=state,newId=i===-1?m.old:m.options[i],label=armoryChoiceName42(m.part,newId);
 if(!confirm((i===-1?'Zachować dotychczasowy afiks?':'Zatwierdzić: '+label+'?')+'\nDecyzja jest ostateczna. Nie można ponownie adaptować tego egzemplarza.'))return false;
 if(owner!==state||armoryFindPending42()!==inst||inst.armory42!==m||!bunkerHydroContext38()||state.mission||zone255EquipmentLocked()||!validArmoryMark42(inst))return false;
 if(!armoryTransact42([],()=>{inst[m.part]=newId;inst.armory42=true;inst.locked=false;},()=>{inst[m.part]=m.old;inst.armory42=m;inst.locked=true;}))return false;
 message='Adaptacja zakończona: '+label+'.';render();return true;
}
const ARMORY_QUALITY423=['Zwykły','Rzadki','Epicki','Legendarny','Mityczny'];
function armoryDefaultFilters423(){return {query:'',scope:'equipped',type:'all',quality:'all',prefix:'all',suffix:'all'};}
let armoryFilters423=armoryDefaultFilters423();
function armoryEquipped423(x){return Object.values(state.equip||{}).includes(x.uid);}
function armoryParts423(x,lv){return ['prefix','suffix'].filter(p=>lv>=(p==='suffix'?2:1)&&armoryCommon42(x,p));}
function armoryItems423(lv=armoryLevel42()){
 const inventory=state.inventory||[],uids=new Map();
 for(const x of inventory)if(x?.uid)uids.set(x.uid,(uids.get(x.uid)||0)+1);
 return inventory.filter(x=>{
  const d=def(x);
  return !!d&&d.slot!=='material'&&!d.artifact&&!x.armory42&&uids.get(x.uid)===1&&armoryParts423(x,lv).length>0;
 });
}
function armoryType423(x){return def(x)?.slot||'';}
function armoryTypeLabel423(type){return ['extra','extra2','extra3'].includes(type)?'Akcesoria':slotName(type)||type;}
function armoryNorm423(v){return String(v??'').toLocaleLowerCase('pl-PL').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');}
function armoryReason423(x,lv){
 if(x.armory42)return 'Próba adaptacji wykorzystana';
 if(!armoryParts423(x,lv).length)return lv===1&&armoryCommon42(x,'suffix')?'Sufiks dostępny od poziomu 2':'Brak afiksu możliwego do zmiany';
 if(armoryEquipped423(x))return x.locked?'Założony i zabezpieczony · zdejmij i odbezpiecz':'Założony · zdejmij przed adaptacją';
 if(x.locked)return 'Zabezpieczony · odbezpiecz przed adaptacją';
 if(!armoryParts423(x,lv).some(p=>armoryEligible42(x,p,lv)))return 'Przedmiot niedostępny do adaptacji';
 return '';
}
function armoryMatches423(x,lv,f=armoryFilters423){
 if(f.scope==='equipped'&&!armoryEquipped423(x)||f.scope==='available'&&!['prefix','suffix'].some(p=>armoryEligible42(x,p,lv)))return false;
 if(f.type!=='all'&&armoryType423(x)!==f.type)return false;
 if(f.quality!=='all'&&String(ashenV71QualityIndex(x))!==f.quality)return false;
 for(const part of ['prefix','suffix']){
  if(f[part]==='none'&&x[part]||!['all','none'].includes(f[part])&&x[part]!==f[part])return false;
 }
 const words=armoryNorm423(f.query).trim().split(/\s+/).filter(Boolean);
 if(!words.length)return true;
 const d=def(x),p=armoryDefs42('prefix').find(m=>m.id===x.prefix),s=armoryDefs42('suffix').find(m=>m.id===x.suffix);
 const searchable=armoryNorm423([statsOf(x)?.name,d?.name,armoryTypeLabel423(armoryType423(x)),ARMORY_QUALITY423[ashenV71QualityIndex(x)],p?.name,s?.name].filter(Boolean).join(' '));
 return words.every(w=>searchable.includes(w));
}
function armoryFilterHtml423(items){
 const f=armoryFilters423;
 const sel=(key,title,choices)=>'<label>'+title+'<select data-armory-filter423="'+key+'">'+choices.map(([v,label])=>'<option value="'+escape(v)+'" '+(f[key]===v?'selected':'')+'>'+escape(label)+'</option>').join('')+'</select></label>';
 const types=[...new Set(items.map(armoryType423).filter(Boolean))].map(t=>[t,armoryTypeLabel423(t)]).sort((a,b)=>a[1].localeCompare(b[1],'pl'));
 const affix=p=>[['all','Dowolny'],['none','Brak'],...armoryDefs42(p).filter(m=>items.some(x=>x[p]===m.id)||f[p]===m.id).map(m=>[m.id,m.name]).sort((a,b)=>a[1].localeCompare(b[1],'pl'))];
 return '<div class="b423-filters"><label class="b423-search">Szukaj przedmiotu<input type="search" id="ashen-armory-query423" autocomplete="off" placeholder="Nazwa, rodzaj lub afiks…" value="'+escape(f.query)+'"></label><div class="b423-filter-grid">'+sel('scope','Ekwipunek',[['equipped','Założone'],['all','Wszystkie kwalifikujące się'],['available','Gotowe do adaptacji']])+sel('type','Rodzaj',[['all','Wszystkie rodzaje'],...types])+sel('quality','Jakość',[['all','Każda jakość'],...ARMORY_QUALITY423.map((q,i)=>[String(i),q])])+sel('prefix','Prefiks',affix('prefix'))+sel('suffix','Sufiks',affix('suffix'))+'</div><button type="button" class="b423-reset" data-armory-reset423>Resetuj filtry</button></div>';
}
function armoryView423(lv,all=armoryItems423(lv)){
 const items=all.filter(x=>armoryMatches423(x,lv)).sort((a,b)=>Number(armoryEquipped423(b))-Number(armoryEquipped423(a)));
 const pageSize=6,pages=Math.max(1,Math.ceil(items.length/pageSize));armoryPage42=Math.max(0,Math.min(pages-1,armoryPage42));
 const visible=items.slice(armoryPage42*pageSize,(armoryPage42+1)*pageSize);
 const selected=visible.find(x=>x.uid===armorySelected42)||visible[0]||null;
 armorySelected42=selected?.uid||null;
 const label=p=>p==='prefix'?'Prefiks':'Sufiks';
 const parts=x=>armoryParts423(x,lv);
 const count=items.length+' / '+all.length+' kwalifikujących się';
 const list='<div class="b42-list">'+visible.map(x=>{
  const reason=armoryReason423(x,lv),status=reason||'Można zmienić: '+parts(x).map(p=>label(p).toLowerCase()).join(' lub ');
  return '<div class="b421-item '+(x===selected?'is-selected':'')+'"><button type="button" class="item-view-icon" data-item-open="'+escape(x.uid)+'" aria-label="Szczegóły: '+escape(statsOf(x)?.name||def(x).name)+'">'+itemIcon(x,'sm')+'</button><button type="button" class="b421-select" data-armory-select42="'+escape(x.uid)+'" aria-pressed="'+(x===selected)+'"><strong>'+ashenV74RichItemName(x)+'</strong><small>'+escape(status)+'</small></button></div>';
 }).join('')+'</div>'+(pages>1?'<div class="b421-pages"><button data-armory-page42="-1" aria-label="Poprzednia strona" '+(armoryPage42===0?'disabled':'')+'>‹</button><span>'+(armoryPage42+1)+' / '+pages+'</span><button data-armory-page42="1" aria-label="Następna strona" '+(armoryPage42+1===pages?'disabled':'')+'>›</button></div>':'')+(!items.length?'<p class="muted">Brak przedmiotów spełniających filtry na tym poziomie Zbrojowni. Zmień zakres lub zresetuj filtry.</p>':'');
 let station='<h4>Stanowisko adaptacji</h4>';
 if(selected){
  const reason=armoryReason423(selected,lv);
  station+='<div class="b421-selected"><button type="button" class="item-view-icon" data-item-open="'+escape(selected.uid)+'" aria-label="Otwórz opis przedmiotu">'+itemIcon(selected)+'</button><div><button type="button" class="item-view-name" data-item-open="'+escape(selected.uid)+'">'+ashenV74RichItemName(selected)+'</button>'+(armoryEquipped423(selected)?'<small class="b423-worn">Założony</small>':'')+'</div></div>';
  if(parts(selected).length&&!selected.armory42){
   station+='<div class="b421-affixes">'+parts(selected).map(p=>{const mod=armoryDefs42(p).find(m=>m.id===selected[p]);return '<div><small>'+label(p)+' do zmiany</small><strong>'+escape(armoryChoiceName42(p,selected[p]))+'</strong><span>'+escape(mod?modifierText(mod,selected):'')+'</span></div>';}).join('')+'</div><div class="b421-cost"><h4>Koszt jednorazowej próby</h4>'+armoryCostHtml42(armoryCost42(selected,lv))+'</div>';
   if(reason)station+='<p class="notice">'+escape(reason)+'</p>';
   station+=parts(selected).map(p=>'<button class="b37-build" data-armory-start42="'+p+'" '+(armoryCanStart42(selected,p)?'':'disabled')+'>Losuj '+(p==='prefix'?'prefiks':'sufiks')+'</button>').join('');
  }else if(reason)station+='<p class="notice">'+escape(reason)+'</p>';
 }else station+='<p class="muted">Wybierz przedmiot z listy.</p>';
 return {count,list,station};
}
function armoryRefresh423(){
 const root=document.querySelector('.b42-armory');if(!root)return;
 const list=root.querySelector('[data-armory-list423]'),station=root.querySelector('[data-armory-station423]'),count=root.querySelector('[data-armory-count423]');
 if(!list||!station||!count)return;
 const view=armoryView423(armoryLevel42());
 list.innerHTML=view.list;station.innerHTML=view.station;count.textContent=view.count;
}

let armoryUiOwner42=null,armorySelected42=null,armoryPage42=0,armoryHelp42=false;
function armoryUiSync42(){if(armoryUiOwner42!==state){armoryUiOwner42=state;armorySelected42=null;armoryPage42=0;armoryHelp42=false;armoryFilters423=armoryDefaultFilters423();}}
function armoryCostHtml42(cost){return '<div class="b37-cost-label">Potrzeba / posiadasz</div>'+cost.map(([k,v])=>'<div class="b37-cost-row"><span>'+BUNKER_POWER_LABEL37[k]+'</span><strong class="'+(bunkerPowerStock37(k)>=v?'good':'b37-short')+'">'+v+' / '+(Number(bunkerPowerStock37(k))||0)+'</strong></div>').join('');}
function armoryPanel42(b){
 armoryUiSync42();
 if(!b.open||!b.power)return '<p class="notice">Zbuduj Elektrownię, aby uruchomić Zbrojownię.</p>';
 const lv=b.armory;let html='';
 if(lv){
  html='<section class="b42-armory"><div class="b42-head"><h3>Adaptacja wyposażenia</h3><button data-armory-help42 aria-label="Zasady adaptacji" aria-expanded="'+armoryHelp42+'">i</button></div><p>'+ARMORY_STAGE42[lv-1]+'</p><p class="b42-warning">Jednorazowa próba · możliwy brak afiksu · bez zwrotu kosztu.</p>'+(armoryHelp42?'<p class="notice">'+ARMORY_RISK42+' Zmieniasz tylko już istniejący afiks zwykłego egzemplarza katalogowego. Jakość, ulepszenie, gniazda, artefakty i drugi afiks pozostają bez zmian. Lista zawiera tylko egzemplarze z niewykorzystaną próbą i afiksem do zmiany na aktualnym poziomie. Unikaty nie podlegają adaptacji; założone lub zabezpieczone przedmioty trzeba przed próbą zdjąć lub odbezpieczyć.</p>':'');
  const pending=armoryFindPending42();
  if(pending){
   const m=pending.armory42;
   if(!validArmoryMark42(pending))html+='<p class="notice">Nieprawidłowy zapis adaptacji. Nie wykonano kolejnego losowania.</p>';
   else{
    const disabled=state.mission||zone255EquipmentLocked()?'disabled':'';
    html+='<div class="b421-selected"><button type="button" class="item-view-icon" data-item-open="'+escape(pending.uid)+'" aria-label="Otwórz opis przedmiotu">'+itemIcon(pending)+'</button><h4>'+ashenV74RichItemName(pending)+'</h4></div><p>Dotychczas: '+escape(armoryChoiceName42(m.part,m.old))+'</p><div class="b42-options">'+m.options.map((id,i)=>{const mod=armoryDefs42(m.part).find(x=>x.id===id);return '<button data-armory-choose42="'+i+'" '+disabled+'><strong>'+escape(armoryChoiceName42(m.part,id))+'</strong><span>'+escape(mod?modifierText(mod,pending):'Usuwa wybrany afiks')+'</span></button>';}).join('')+'</div><button data-armory-choose42="-1" '+disabled+'>Zachowaj dotychczasowy afiks (bez zwrotu)</button>';
   }
  }else{
   const all=armoryItems423(lv),view=armoryView423(lv,all);
   html+='<div class="b421-layout"><div class="b421-catalog"><h4>Wybierz przedmiot <small data-armory-count423 aria-live="polite">'+view.count+'</small></h4>'+armoryFilterHtml423(all)+'<div data-armory-list423>'+view.list+'</div></div><div class="b421-station" data-armory-station423>'+view.station+'</div></div>';
  }
  html+='</section>';
 }
 if(lv===5)return html;
 const n=lv+1,cfg=ARMORY_COST42[lv];
 return html+'<div class="b37-upgrade"><h4>'+(lv?'Następny poziom':'Budowa Zbrojowni')+' · '+n+'/5</h4><p>Moc: '+lv+' → '+n+' · wolne: '+b.free+'</p><p>'+ARMORY_STAGE42[lv]+'</p>'+(cfg.level?'<p>Poziom postaci: '+state.level+' / '+cfg.level+'</p>':'')+armoryCostHtml42(armoryBuildCost42(n))+'<button class="b37-build" data-armory-build42="'+n+'" '+(armoryBuildAllowed42(n)?'':'disabled')+'>'+(lv?'Rozbuduj do poziomu '+n:'Zbuduj Zbrojownię')+'</button></div>';
}

function bunkerIIStatus37(){
 const n=state.bunkerII?.power,power=Number.isInteger(n)&&n>=0&&n<=5?n:0;
 const ready=Object.keys(BUNKER_ROOMS).filter(id=>roomLevel(id)>=3).length;
 const hydroponics=bunkerHydroLevel38(),anomalyLab=validBunkerII38(state.bunkerII)?state.bunkerII.anomalyLab?.level||0:0,communications=radioLevel40(),command=commandLevel41(),armory=armoryLevel42(),used=hydroponics+anomalyLab+communications+command+armory;
 return {ready,open:!!state.created&&(ready===6||power>0),power,hydroponics,anomalyLab,communications,command,armory,capacity:power*5,used,free:power*5-used};
}
function bunkerPowerStock37(k){return ['czesci','elektronika'].includes(k)?state.materials?.[k]:state[k];}
function bunkerPowerCost37(target){return Object.entries(BUNKER_POWER_COST37[target-1]||{}).filter(([k])=>k!=='level');}
function bunkerPowerAllowed37(target){
 const b=bunkerIIStatus37(),cfg=BUNKER_POWER_COST37[target-1];
 return page==='bunker'&&activeBunkerFloor===2&&!bunkerTestActive30()&&b.open&&(state.bunkerII===undefined||validBunkerII38(state.bunkerII))&&Number.isInteger(target)&&target===b.power+1&&!!cfg&&Number.isFinite(state.level)&&state.level>=cfg.level&&bunkerPowerCost37(target).every(([k,v])=>Number.isFinite(bunkerPowerStock37(k))&&bunkerPowerStock37(k)>=v);
}
function bunkerPowerUpgrade37(target){
 if(!bunkerPowerAllowed37(target))return false;
 const owner=state,cost=bunkerPowerCost37(target);
 if(!confirm((target===1?'Zbudować Elektrownię?':'Rozbudować Elektrownię do poziomu '+target+'?')+'\nKoszt: '+cost.map(([k,v])=>BUNKER_POWER_LABEL37[k]+' '+v).join(' · ')+'\nMoc po rozbudowie: '+target*5))return false;
 if(owner!==state||!bunkerPowerAllowed37(target))return false;
 const previous=state.bunkerII,had=Object.prototype.hasOwnProperty.call(state,'bunkerII'),materials=state.materials;
 const stocks=Object.fromEntries(cost.map(([k])=>[k,bunkerPowerStock37(k)]));
 state.materials={...materials};
 for(const [k,v] of cost){if(['czesci','elektronika'].includes(k))state.materials[k]-=v;else state[k]-=v;}
 state.bunkerII={...previous,power:target};
 let ok=false;try{ok=save()===true;}catch{}
 if(!ok){
  state.materials=materials;for(const [k] of cost)if(!['czesci','elektronika'].includes(k))state[k]=stocks[k];
  if(had)state.bunkerII=previous;else delete state.bunkerII;
  message='Nie udało się zapisać Elektrowni. Cofnięto koszt i rozbudowę; wyeksportuj zapis i sprawdź pamięć przeglądarki.';render();return false;
 }
 message='Elektrownia · poziom '+target+'/5 · dostępna moc '+target*5+'.';render();return true;
}
function bunkerPowerBalance49(b){
 if(!b.power)return '';
 const rooms=[['communications','Centrum łączności'],['armory','Zbrojownia'],['anomalyLab','Laboratorium Anomalii'],['hydroponics','Hydroponika'],['command','Centrum dowodzenia']];
 const cells=Array.from({length:b.capacity},(_,i)=>'<span class="'+(i<b.used?'is-used':'is-free')+'"></span>').join('');
 const rows=rooms.map(([id,name])=>{
  const n=b[id]||0;
  return '<div class="b49-consumer"><span>'+name+'</span><div class="b49-consumer-meter" aria-hidden="true">'+Array.from({length:5},(_,i)=>'<span class="'+(i<n?'is-used':'')+'"></span>').join('')+'</div><strong>'+n+'</strong></div>';
 }).join('');
 return '<section class="b37-upgrade b49-balance"><div class="b49-head"><h3>Bilans mocy</h3><details class="b49-help"><summary aria-label="Zasady zasilania">i</summary><div>Każdy poziom pomieszczenia na II poziomie Kryjówki rezerwuje 1 jednostkę stałej mocy. Rozbudowa Elektrowni zwiększa pojemność o 5. Moc nie jest wydawana w czasie, nie wymaga paliwa ani opłat za utrzymanie i nie jest energią postaci.</div></details></div><div class="b49-metrics"><div><small>Moc całkowita</small><strong>'+b.capacity+'</strong></div><div><small>Wykorzystana</small><strong>'+b.used+'</strong></div><div><small>Wolna</small><strong class="'+(b.free>0?'good':'b37-short')+'">'+b.free+'</strong></div></div><div class="b49-power-meter" role="img" aria-label="Wykorzystana moc '+b.used+' z '+b.capacity+'" style="--b49-capacity:'+b.capacity+'">'+cells+'</div><div class="b49-meter-key"><span>Wykorzystana</span><span>Wolna</span></div><div class="b49-consumers">'+rows+'</div>'+(b.free===0?'<p class="b49-full">'+(b.power===5?'Wszystkie pomieszczenia wykorzystują pełną moc Elektrowni.':'Brak wolnej mocy — rozbuduj Elektrownię, aby rozwijać pozostałe pomieszczenia.')+'</p>':'')+'</section>';
}
function bunkerPowerPanel37(b){
 if(!b.open)return '<p class="notice">Budowa dostępna po rozbudowie wszystkich 6 pomieszczeń poziomu I do co najmniej 3/5.</p>';
 const balance=bunkerPowerBalance49(b);
 if(b.power===5)return balance;
 const next=b.power+1,cfg=BUNKER_POWER_COST37[b.power],cost=bunkerPowerCost37(next),levelOK=state.level>=cfg.level;
 return balance+`<div class="b37-upgrade b49-upgrade"><h4>${b.power?'Następny poziom':'Budowa Elektrowni'} · ${next}/5</h4><div class="b49-next"><div><small>Moc całkowita</small><strong>${b.capacity} → ${next*5} <span class="good">(+5)</span></strong></div><div><small>Wolna moc po rozbudowie</small><strong>${b.free} → ${next*5-b.used}</strong></div></div>${cfg.level?`<p class="${levelOK?'good':'b37-short'}">${levelOK?'✓':'✕'} Poziom postaci: ${state.level} / ${cfg.level}</p>`:''}<div class="b37-cost-label">Potrzeba / posiadasz</div>${cost.map(([k,v])=>`<div class="b37-cost-row"><span>${BUNKER_POWER_LABEL37[k]}</span><strong class="${bunkerPowerStock37(k)>=v?'good':'b37-short'}">${v.toLocaleString('pl-PL')} / ${(Number(bunkerPowerStock37(k))||0).toLocaleString('pl-PL')}</strong></div>`).join('')}<button type="button" class="b37-build" data-bunker-power37="${next}" ${bunkerPowerAllowed37(next)?'':'disabled'}>${b.power?'Rozbuduj do poziomu '+next:'Zbuduj Elektrownię'}</button></div>`;
}
function bunkerActualII37(){
 const b=bunkerIIStatus37(),rooms=BUNKER_UPCOMING_ROOMS,selected=rooms.find(r=>r.id===bunkerUpcomingSelected282);
 const cards=rooms.map(room=>{const lv=room.id==='power'?b.power:room.id==='hydroponics'?b.hydroponics:room.id==='anomalyLab'?b.anomalyLab:room.id==='communications'?b.communications:room.id==='command'?b.command:room.id==='armory'?b.armory:0,built=lv>0;return `<button type="button" class="bunker-module ashen-v145-plain ${built?'':'b30-locked-room'} ${selected?.id===room.id?'is-selected':''}" data-bunker-upcoming-select="${room.id}" aria-pressed="${selected?.id===room.id}">${bunkerUpcomingImage282(room,built?lv:1)}<span class="b28-room-caption"><strong>${room.name}</strong><span>${built?'Poziom '+lv+'/5':(room.id==='power'&&b.open||['hydroponics','anomalyLab','communications','command','armory'].includes(room.id)&&b.power>0)?'Do zbudowania':'Nieodblokowane'}</span></span></button>`}).join('');
 const detailLevel=selected?.id==='power'?b.power:selected?.id==='hydroponics'?b.hydroponics:selected?.id==='anomalyLab'?b.anomalyLab:selected?.id==='communications'?b.communications:selected?.id==='command'?b.command:selected?.id==='armory'?b.armory:0;
 const details=selected? `<div class="bunker-focused b28-focused ${detailLevel?'':'b37-locked-detail'}" id="b282-room-detail"><div class="bunker-focused-head"><h3>${selected.name}</h3><button data-bunker-grid30>Wróć do pomieszczeń</button></div>${bunkerUpcomingImage282(selected,Math.max(1,detailLevel))}<p class="bunker-room-description">${selected.detail}</p>${selected.id==='power'?bunkerPowerPanel37(b):selected.id==='hydroponics'?bunkerHydroPanel38(b):selected.id==='anomalyLab'?labPanel39(b):selected.id==='communications'?radioPanel40(b):selected.id==='command'?commandPanel41(b):selected.id==='armory'?armoryPanel42(b):'<p class="notice">Moduł w przygotowaniu. Nie można go jeszcze budować.</p>'}</div>`:'';
 return `<div class="bunker-overview bunker-level-two" id="b30-room-grid"><div class="hideout-title"><h3>Pomieszczenia poziomu II</h3><span class="b28-count">${b.open?'Odblokowany':'Zablokowany'}</span></div>${b.open?`<div class="b37-power-grid"><div><small>Moc Elektrowni</small><strong>${b.capacity}</strong></div><div><small>Wykorzystana moc</small><strong>${b.used}</strong></div><div><small>Wolna moc</small><strong>${b.free}</strong></div></div><p class="small muted">Każdy poziom działającego modułu zajmuje 1 jednostkę mocy. Elektrownia nie zużywa paliwa ani zasobów na utrzymanie.</p>`:`<div class="notice">Odblokowanie poziomu II: wszystkie pomieszczenia poziomu I na co najmniej 3/5 · ${b.ready}/6</div><div class="b37-requirements">${Object.entries(BUNKER_ROOMS).map(([id,r])=>`<div class="${roomLevel(id)>=3?'good':'muted'}">${roomLevel(id)>=3?'✓':'✕'} ${r.name} · ${roomLevel(id)}/5</div>`).join('')}</div>`}<div class="bunker-cutaway">${cards}</div></div>${details}`;
}
function bunkerUpcomingOverview(){
 bunkerUpcomingSync282();
 if(!bunkerTestActive30())return bunkerActualII37();
 const rooms=BUNKER_UPCOMING_ROOMS,selected=rooms.find(r=>r.art&&r.id===bunkerUpcomingSelected282),available=rooms.filter(r=>r.art).length;
 const cards=rooms.map(room=>room.art?`<button type="button" class="bunker-module ashen-v145-plain b282-preview-card ${selected?.id===room.id?'is-selected':''}" data-bunker-upcoming-select="${room.id}" aria-pressed="${selected?.id===room.id}">${bunkerUpcomingImage282(room,bunkerUpcomingLevel282(room.id))}<span class="b28-room-caption"><strong>${room.name}</strong><span class="bunker-state b28-sim-label">Podgląd: ${bunkerUpcomingLevel282(room.id)}/5</span></span></button>`:`<div class="bunker-module bunker-soon" aria-label="${room.name}, dostępne wkrótce"><div class="bunker-soon-preview"><span class="bunker-soon-lock" aria-hidden="true">⌁</span><span class="bunker-soon-label">DOSTĘPNE WKRÓTCE</span></div><strong>${room.name}</strong><span class="bunker-state">${room.detail}</span></div>`).join('');
 const level=selected?bunkerUpcomingLevel282(selected.id):1;
 const detail=selected?`<div class="bunker-focused b28-focused b282-focused" id="b282-room-detail"><div class="bunker-focused-head"><h3>${selected.name}</h3><span class="b28-sim-label">Podgląd: ${level}/5 · Bez zmian zapisu</span></div><div class="b282-levels" role="group" aria-label="Poziom podglądu">${[1,2,3,4,5].map(n=>`<button type="button" data-bunker-upcoming-level="${selected.id}:${n}" aria-pressed="${n===level}">Poziom ${n}</button>`).join('')}</div>${bunkerUpcomingImage282(selected,level)}<p class="bunker-room-description"><strong>Planowana funkcja na tym poziomie:</strong> ${selected.stages[level-1]}. ${selected.id==='power'?'Moc w podglądzie: '+level*5+' jednostek.':selected.id==='hydroponics'?'Produkcja w podglądzie: '+HYDRO_RATES38[level].join(' / ')+' (żywność, woda, medyczne na dobę).':'Mechanika nie jest jeszcze dostępna.'}</p></div>`:'';
 return `<div class="bunker-overview bunker-level-two"><div class="hideout-title"><h3>Pomieszczenia poziomu II</h3><span class="b28-count">${available}/6 gotowych podglądów</span></div><div class="notice">Podgląd grafik poziomu II — nie zmienia zapisu ani rzeczywistej mocy.</div><div class="bunker-cutaway">${cards}</div></div>${detail}`;
}

function bunkerRoomSvg(type,h,compact=false,level=roomLevel(type)){
 if(type==='bedroom'){
  // Zachowujemy istniejący widok umeblowanej sypialni, w przekroju pomniejszony przez CSS.
  return hideoutScene(h,level);
 }
 const storage=type==='storage';
 // Grafiki pomieszczeń są pełnymi ilustracjami 16:9, nie wyciętymi fragmentami planszy.
 // Ten sam asset działa w miniaturze przekroju bazy i dużym widoku pomieszczenia.
 const imageVersion=type==='storage'?'magazyn-nowa-seria-20261210':type==='workshop'?'warsztat-nowa-seria-20261210':type==='sanctuary'?'legowisko-nowa-seria-20261210':type==='garage'?'garaz-nowa-seria-20261210':type==='infirmary'?'ambulatorium-nowa-seria-20261210':APP_VERSION;
 const background=`./assets/bunker/rooms/${type}-level${Math.max(1,Math.min(5,level))}.webp?v=${imageVersion}`;
 const label=BUNKER_ROOMS[type]?.name||'MODUŁ';
 return `<svg viewBox="0 0 960 540" role="img" aria-label="${label} w Schronie 17, poziom ${level}" xmlns="http://www.w3.org/2000/svg"><rect width="960" height="540" fill="#151b20"/><image href="${background}" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid meet"/></svg>`;
}
function bunkerRoomsOverview(h){return `<div class="bunker-overview" id="b30-room-grid"><div class="hideout-title"><h3>Pomieszczenia Schronu 17</h3><span class="b28-count">6 pomieszczeń</span></div><div class="bunker-cutaway">${Object.entries(BUNKER_ROOMS).map(([id,r])=>`<button type="button" class="bunker-module ashen-v145-plain ${activeBunkerRoom===id?'is-selected':''}" data-bunker-room="${id}" aria-pressed="${activeBunkerRoom===id}">${bunkerRoomSvg(id,h,true,bunkerViewLevel28(id))}<span class="b28-room-caption"><strong>${r.name}</strong><span class="bunker-state ${bunkerPreviewActive28()?'b28-sim-label':''}">${bunkerPreviewActive28()?'Symulacja:':'Poziom'} ${bunkerViewLevel28(id)}/5</span></span></button>`).join('')}</div></div>`;}

const BACKUP_KEY=KEY+'-backup-before-import';
function exportSave(data=state,label='ashen-zapis'){
 const stamp=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=label+'-'+stamp+'.json';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
// Zachowaj nieaktywne egzemplarze z dawnych zapisów bez przywracania ich do katalogu łupów.
const legacyImportOnlyIds288=new Set(['baton']);
function knownImportItem288(id){return typeof id==='string'&&(!!item(id)||retired215.has(id)||legacyImportOnlyIds288.has(id));}
function validImport(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Plik nie zawiera poprawnego zapisu ASHEN.');
 if(raw.version!==1)throw Error('Nieobsługiwana wersja zapisu.');
 if(typeof raw.name!=='string'||raw.name.trim().length<2||raw.name.length>24)throw Error('Nieprawidłowe imię postaci.');
 if(typeof raw.created!=='boolean')throw Error('Brak informacji o utworzeniu postaci.');
 if(!Number.isInteger(raw.level)||raw.level<1||raw.level>100000)throw Error('Nieprawidłowy poziom postaci.');
 if(!raw.attrs||typeof raw.attrs!=='object'||Array.isArray(raw.attrs))throw Error('Brak atrybutów postaci.');
 for(const k of Object.keys(attrNames)){if(!Number.isFinite(raw.attrs[k])||raw.attrs[k]<0||raw.attrs[k]>1000000)throw Error('Nieprawidłowe atrybuty postaci.');}
 if(!Array.isArray(raw.inventory)||raw.inventory.length>20000)throw Error('Nieprawidłowy lub zbyt duży ekwipunek.');
 if(!raw.equip||typeof raw.equip!=='object'||Array.isArray(raw.equip))throw Error('Brak informacji o wyposażeniu.');
 if(!Array.isArray(raw.reports)||raw.reports.length>2000)throw Error('Nieprawidłowe raporty.');
 const uidSet=new Set();let pending42=0;
 for(const x of raw.inventory){
  if(typeof x==='string'){if(!knownImportItem288(x))throw Error('Nieznany przedmiot w starszym zapisie.');continue;}
  if(!x||typeof x!=='object'||Array.isArray(x)||typeof x.uid!=='string'||x.uid.length>200||!knownImportItem288(x.id)||!Number.isInteger(x.rarity)||x.rarity<0||x.rarity>4)throw Error('Nieprawidłowy przedmiot w pliku zapisu.');
  if(uidSet.has(x.uid))throw Error('W pliku są zduplikowane identyfikatory przedmiotów.');uidSet.add(x.uid);
  if(!validArmoryMark42(x)||armoryPending42(x)&&(++pending42>1||Object.values(raw.equip).includes(x.uid)||!(raw.bunkerII?.armory?.level>=x.armory42.level)))throw Error('Nieprawidłowy zapis adaptacji Zbrojowni.');
  if(x.upgrade!==undefined&&(!Number.isInteger(x.upgrade)||x.upgrade<0||x.upgrade>5))throw Error('Nieprawidłowe ulepszenie przedmiotu.');
 }
 for(const key of ['xp','points','scrap','credits','cores','schematics','battles','wins']){
  if(raw[key]!==undefined&&(!Number.isFinite(raw[key])||raw[key]<0||raw[key]>1e12))throw Error('Nieprawidłowa wartość: '+key);
 }
 if(raw.materials!==undefined){if(!raw.materials||typeof raw.materials!=='object'||Array.isArray(raw.materials))throw Error('Nieprawidłowe materiały.');for(const v of Object.values(raw.materials)){if(!Number.isFinite(v)||v<0||v>1e12)throw Error('Nieprawidłowe ilości materiałów.');}}
 if(raw.hideout!==undefined&&(!raw.hideout||typeof raw.hideout!=='object'||Array.isArray(raw.hideout)))throw Error('Nieprawidłowe dane kryjówki.');
 if(raw.mission?.operation47!==undefined&&(!validMissionOperation47(raw.mission)||!(raw.bunkerII?.command?.level>=raw.mission.operation47.tier)))throw Error('Nieprawidłowa operacja poszukiwawcza.');
 if(raw.mission?.route411!==undefined&&!validMissionRoute411(raw.mission))throw Error('Nieprawidłowa trasa wyprawy.');
 if(raw.bunkerII!==undefined&&!validBunkerII38(raw.bunkerII))throw Error('Nieprawidłowe dane poziomu II kryjówki.');
 if(raw.artifactDiscoveries39!==undefined&&!validLabDiscoveries39(raw.artifactDiscoveries39))throw Error('Nieprawidłowy katalog odkryć.');
 const json=JSON.stringify(raw);if(json.length>5*1024*1024)throw Error('Plik zapisu jest zbyt duży.');
 return raw;
}
function backupCurrentAndReplace(next){
 // Najpierw zapis do localStorage, potem weryfikacja. Nie zmieniamy aktywnej postaci,
 // dopóki nie mamy pewności, że nowy zapis faktycznie przetrwa odświeżenie.
 const current=localStorage.getItem(KEY);
 const serialized=JSON.stringify(next);
 try{
  if(current!==null)localStorage.setItem(BACKUP_KEY,current);
  localStorage.setItem(KEY,serialized);
  const stored=localStorage.getItem(KEY);
  if(stored!==serialized)throw Error('Zapis nie został utrwalony.');
 }catch(err){
  try{if(current!==null)localStorage.setItem(KEY,current)}catch{}
  throw Error('Przeglądarka nie zapisała nowej postaci. Sprawdź, czy zapis danych strony jest dozwolony.');
 }
}
function activateImportedSave(data,source){
 // Nie polegamy na location.reload(): od razu zastępujemy aktywny stan gry.
 state=data;
 if(!['left','right'].includes(state.dominantHand))state.dominantHand='right';
 if(!Number.isFinite(state.credits)||state.credits<0)state.credits=0;
 if(!Number.isFinite(state.cores)||state.cores<0)state.cores=0;
 if(!Number.isFinite(state.schematics)||state.schematics<0)state.schematics=0;
 if(typeof state.workshopTestGranted!=='boolean')state.workshopTestGranted=false;
if(typeof state.factionTestPackGranted!=='boolean')state.factionTestPackGranted=false;
 if(!state.materials||typeof state.materials!=='object')state.materials={};
 for(const k of materialKeys.slice(1))if(!Number.isFinite(state.materials[k])||state.materials[k]<0)state.materials[k]=0;
 if(state.inventory.some(x=>typeof x==='string')){
  const legacy=state.inventory;
  const previous=state.equip||{};
  state.inventory=legacy.map((id,i)=>({uid:'legacy-'+i,id,rarity:0}));
  const used=new Set(),eq={};
  for(const [slot,id] of Object.entries(previous)){
   const found=state.inventory.find(x=>x.id===id&&!used.has(x.uid));
   if(found){eq[slot]=found.uid;used.add(found.uid)}
  }
  state.equip=eq;
 }
 for(const inst of state.inventory){
  if(!Number.isInteger(inst.upgrade)||inst.upgrade<0||inst.upgrade>5)inst.upgrade=0;
  if(typeof inst.locked!=='boolean')inst.locked=Number(inst.rarity)>=3;
 }
 convertGear185(state);
 normalizeEquip();
 reconcileArtifactStock();
 bulkSelected.clear();selectedUid=null;workshopUid=null;workshopFilter={query:'',category:'all',rarity:'all',upgrade:'all',equipped:'all',afford:'all'};workshopPlanTarget29=5;
 setPage(state.created?'home':'bunker');
 message=`${source}: „${state.name}”, poziom ${state.level}. Postać jest już aktywna.`;
 render();
}
// v0.2.4.1: cloud downloads must update both localStorage and the LIVE game state.
// A reload alone can be defeated by in-memory state and periodic sync/save.
// Wpłata frakcyjna zatwierdzona przez serwer: pomniejsz wyłącznie aktywny,
// powiązany z kontem profil; nie nadpisuj innych zasobów ani ekwipunku.
window.ASHEN_FACTION_WALLET=()=>Object.fromEntries(['scrap','czesci','food','water','medical'].map(k=>[k,Math.floor(Math.max(0,Number(k==='scrap'?state.scrap:state.materials?.[k])||0))]));
window.ASHEN_FACTION_APPLY_PAYMENT=(kind,amount)=>{
 const n=Number(amount);
 if(!['scrap','czesci','food','water','medical'].includes(kind)||!Number.isSafeInteger(n)||n<1)throw Error('Nieprawidłowa wpłata');
 const cloud=window.ASHEN_CLOUD;
 if(!cloud?.getSession()?.user?.id||cloud.getBoundSlot()!==cloud.currentSlot())throw Error('Profil nie jest powiązany z kontem online.');
 if(kind==='scrap')state.scrap=Math.max(0,(Number(state.scrap)||0)-n);
 else {state.materials=state.materials||{};state.materials[kind]=Math.max(0,(Number(state.materials[kind])||0)-n)}
 save();render();return window.ASHEN_FACTION_WALLET();
};
// ASHEN v0.4.3.2: mirror only server-confirmed private expedition expenditures/refunds.
window.ASHEN_FACTION_SETTLE_EXPEDITION=(cost,direction= -1)=>{
 const cloud=window.ASHEN_CLOUD;
 if(!cloud?.getSession()?.user?.id||cloud.getBoundSlot()!==cloud.currentSlot())throw Error('Bieżąca postać nie jest przypisana do konta online. Pobierz zapis z chmury.');
 const keys=['scrap','czesci','food','water','medical'];
 const change=Object.fromEntries(keys.map(k=>[k,Math.floor(Number(cost?.[k]||0))]));
 if(keys.some(k=>!Number.isSafeInteger(change[k])||change[k]<0))throw Error('Niepoprawne rozliczenie serwera.');
 if(direction!==1&&direction!==-1)throw Error('Niepoprawny kierunek rozliczenia.');
 for(const k of keys){const old=Number(k==='scrap'?state.scrap:state.materials?.[k])||0;
  if(direction<0&&old<change[k])throw Error('Stan lokalny jest starszy niż serwerowy. Pobierz zapis z chmury, aby zobaczyć aktualne zasoby.');}
 state.materials=state.materials||{};
 for(const k of keys){if(k==='scrap')state.scrap=(Number(state.scrap)||0)+direction*change[k];
  else state.materials[k]=(Number(state.materials[k])||0)+direction*change[k];}
 save();render();return window.ASHEN_FACTION_WALLET();
};
window.ASHEN_APPLY_CLOUD_SAVE=function(raw){
 const data=validImport(raw);
 backupCurrentAndReplace(data);
 // Bez dodatkowej kopii glownej postaci: LEGACY_KEY jest juz zapisany.
 activateImportedSave(data,'Pobrano zapis z chmury');
 const persisted=JSON.parse(localStorage.getItem(KEY)||'null');
 if(!persisted||persisted.scrap!==data.scrap)throw Error('Nie udało się potwierdzić zapisu w aktywnym profilu.');
 return {name:state.name,level:state.level,scrap:state.scrap};
};
async function importSaveFile(file){
 try{
  if(!file)return;
  if(file.size>5*1024*1024)throw Error('Plik przekracza limit 5 MB.');
  const data=validImport(JSON.parse(await file.text()));
  if(!confirm(`Importować zapis postaci „${data.name}” (poziom ${data.level})?\n\nZastąpi to aktualny zapis „${state.name}” (poziom ${state.level}). Obecny zapis zostanie zabezpieczony jako lokalna kopia.`))return;
  backupCurrentAndReplace(data);
  activateImportedSave(data,'Zaimportowano zapis');
 }catch(err){message='Nie udało się zaimportować: '+(err instanceof SyntaxError?'plik nie jest prawidłowym JSON.':err.message);render();}
}
function restoreSaveBackup(){
 const b=localStorage.getItem(BACKUP_KEY);
 if(!b){message='Brak poprzedniego zapisu do przywrócenia.';render();return}
 try{
  const restored=validImport(JSON.parse(b));
  if(!confirm(`Przywrócić kopię postaci „${restored.name}” (poziom ${restored.level})?\nBieżący zapis zostanie nadpisany.`))return;
  backupCurrentAndReplace(restored);
  // Zachowaj dotychczasowy zapis jako nową kopię, co umożliwia cofnięcie tej operacji.
  activateImportedSave(restored,'Przywrócono kopię zapisu');
 }catch(err){message='Nie udało się przywrócić kopii: '+err.message;render();}
}
function bunker(){
 if(!bunkerTestActive30()&&(bunkerPreview28||bunkerTestOwner30))bunkerTestExit30();
 if(bunkerPreview28&&!bunkerPreviewActive28()){bunkerPreviewReset28();bunkerPreviewOpen28=false;}
 const h=null,r=BUNKER_ROOMS[activeBunkerRoom]||BUNKER_ROOMS.bedroom,active=bunkerPreviewActive28(),actual=roomLevel(activeBunkerRoom),view=bunkerViewLevel28(activeBunkerRoom);
 const links={storage:['storage','Otwórz magazyn surowców'],workshop:['workshop','Przejdź do warsztatu'],sanctuary:['companion','Zobacz towarzyszy'],garage:['transport','Zobacz pojazdy'],infirmary:['character','Zobacz postać']};
 const link=links[activeBunkerRoom];
 return `<section class="section b281-page"><header class="b281-hero"><div><h2>Kryjówka</h2><p>Schron 17 · Twoja baza</p></div></header><div class="hideout-screen b28-screen"><div class="bunker-floor-tabs" role="group" aria-label="Wybór poziomu schronu"><button type="button" class="${activeBunkerFloor===1?'is-active':''}" data-bunker-floor="1" aria-pressed="${activeBunkerFloor===1}">Poziom I <small>6 pomieszczeń</small></button><button type="button" class="${activeBunkerFloor===2?'is-active':''}" data-bunker-floor="2" aria-pressed="${activeBunkerFloor===2}">Poziom II <small>${bunkerTestActive30()?'Podgląd testowy':bunkerIIStatus37().open?'Odblokowany':'Zablokowany'}</small></button></div>${bunkerTestActive30()?'<div class="notice b28-sim-notice">Tryb testowy · grafiki i premie podglądu nie zmieniają zapisu. <button data-bunker-test-exit30>Wyłącz podgląd testowy</button></div>':''}${bunkerBonuses30()}${active&&activeBunkerFloor===1?' <div class="notice b28-sim-notice" role="status">Podgląd testowy · rzeczywiste poziomy i premie nie zmieniają się. <button type="button" data-bunker-preview-reset="1">Wróć do stanu bazy</button></div>':''}${activeBunkerFloor===1?`${bunkerRoomsOverview(h)}<div class="bunker-focused b28-focused" id="b28-room-detail"><div class="bunker-focused-head"><h3>${r.name}</h3><button data-bunker-grid30>Wróć do pomieszczeń</button><span class="${active?'b28-sim-label':'b28-count'}">${active?`Symulacja: ${view}/5 · Rzeczywisty: ${actual}/5`:`Poziom ${actual}/5`}</span></div>${bunkerRoomSvg(activeBunkerRoom,h,false,view)}<p class="bunker-room-description">${activeBunkerRoom==='bedroom'?'Osobiste pomieszczenie Wędrowca. Rozbudowa zwiększa doświadczenie zdobywane podczas wypraw.':r.desc}</p>${bunkerTestActive30()?bunkerSimDetails28(activeBunkerRoom):roomUpgradePanel(activeBunkerRoom)}${!bunkerTestActive30()&&link?`<div class="bunker-links"><button type="button" data-page="${link[0]}">${link[1]}</button></div>`:''}</div>${bunkerTestActive30()?bunkerPreviewPanel28():''}`:bunkerUpcomingOverview()}</div></section>`;
}

// Skrzynka lokalna zachowana wyłącznie dla zgodności zapisów; PvP odbywa się na serwerze.
function mailbox(s){
 if(!s.mailbox||typeof s.mailbox!=='object'||Array.isArray(s.mailbox))s.mailbox={};
 if(!Array.isArray(s.mailbox.inbox))s.mailbox.inbox=[];
 if(!Array.isArray(s.mailbox.sent))s.mailbox.sent=[];
 return s.mailbox;
}
function mailboxUnread(s){return mailbox(s).inbox.filter(m=>!m.read).length}
function mailAdd(s,folder,msg){const box=mailbox(s);box[folder].unshift(msg);box[folder]=box[folder].slice(0,150)}
let mailFolder='inbox',mailOpenedId=null,mailComposeTo=null;
function mailSend(targetId,body){
 const selfId=devActiveId(),target=devProfileList().find(p=>p.id===targetId);
 if(!target||targetId===selfId)throw Error('Wybierz innego odbiorcę.');
 const text=String(body||'').trim();
 if(text.length<1||text.length>1500)throw Error('Wiadomość powinna mieć od 1 do 1500 znaków.');
 const targetKey=targetId==='main'?LEGACY_KEY:devProfileSaveKey(targetId),raw=localStorage.getItem(targetKey);
 if(!raw)throw Error('Brak zapisu odbiorcy.');
 const targetSave=JSON.parse(raw);
 if(!targetSave.created)throw Error('Odbiorca nie utworzył jeszcze postaci.');
 const id='mail-'+Date.now()+'-'+Math.random().toString(36).slice(2,10),at=new Date().toLocaleString('pl-PL');
 const entry={id,kind:'personal',fromId:selfId,from:state.name,toId:targetId,to:targetSave.name,subject:'Wiadomość od '+state.name,body:text,at,read:false};
 mailAdd(targetSave,'inbox',{...entry});
 mailAdd(state,'sent',{...entry,read:true});
 localStorage.setItem(targetKey,JSON.stringify(targetSave));
 if(targetId==='main')localStorage.setItem(devProfileSaveKey('main'),JSON.stringify(targetSave));
 save();mailComposeTo=null;mailFolder='sent';message='Wiadomość została wysłana.';render();
}
function mailOpen(id){
 const entries=mailbox(state)[mailFolder],found=entries.find(m=>m.id===id);
 if(!found)return;
 if(mailFolder==='inbox'&&!found.read){found.read=true;save()}
 mailOpenedId=id;render();
}
function messages(){
 const box=mailbox(state),entries=box[mailFolder],unread=mailboxUnread(state);
 const opened=entries.find(m=>m.id===mailOpenedId);
 const others=pvpOtherProfiles();
 const recipient=mailComposeTo===null?'':mailComposeTo;
 return section('Wiadomości',`<div class="mail-intro"><span class="tag">ASHEN 0.2.4 · SKRZYNKA LOKALNA</span><h3>Korespondencja ocalałych</h3><p>Raporty z ataków PvP trafiają automatycznie do obrońcy. Możesz też pisać prywatne wiadomości do innych profili testowych.</p><p class="small muted">Wersja offline — wiadomości działają między postaciami w tej samej przeglądarce. Prawdziwa dostawa online wymaga serwera.</p></div><div class="mail-toolbar"><button type="button" data-mail-folder="inbox" class="${mailFolder==='inbox'?'primary':''}">Odebrane (${unread} nowych)</button><button type="button" data-mail-folder="sent" class="${mailFolder==='sent'?'primary':''}">Wysłane</button><button type="button" data-mail-compose="1" class="primary">+ Napisz wiadomość</button></div>${mailComposeTo!==null?`<div class="mail-compose"><h3>Nowa wiadomość</h3><label for="mail-target">Odbiorca</label><select class="input" id="mail-target">${others.map(p=>`<option value="${escape(p.id)}" ${recipient===p.id?'selected':''}>${escape(p.save.name)} (${escape(p.label)})</option>`).join('')}</select><label for="mail-body">Treść</label><textarea id="mail-body" class="input" rows="6" maxlength="1500" placeholder="Napisz wiadomość..."></textarea><div class="actions"><button type="button" class="primary" data-mail-send="1" ${others.length?'':'disabled'}>Wyślij</button><button type="button" data-mail-cancel="1">Anuluj</button></div></div>`:opened?`<article class="mail-detail"><span class="tag">${opened.kind==='battle'?'AUTOMATYCZNY RAPORT PvP':'PRYWATNA WIADOMOŚĆ'}</span><h3>${escape(opened.subject)}</h3><p class="small muted">Od: ${escape(opened.from)} · Do: ${escape(opened.to)} · ${escape(opened.at)}</p><p class="mail-text">${escape(opened.body)}</p><div class="actions">${opened.kind==='battle'?`<button type="button" data-mail-report="${escape(opened.reportId||'')}">Zobacz szczegółowy raport walki</button>`:''}${opened.kind==='personal'&&opened.fromId!==devActiveId()?`<button type="button" data-mail-reply="${escape(opened.fromId)}">Odpowiedz</button>`:''}<button type="button" data-mail-back="1">Wróć do listy</button></div></article>`:`<div class="mail-list">${entries.length?entries.map(m=>`<button type="button" class="mail-row ${m.read?'':'unread'}" data-mail-open="${escape(m.id)}"><span>${m.read?'✉':'●'} ${escape(m.kind==='battle'?'Raport PvP':m.from)}</span><strong>${escape(m.subject)}</strong><small>${escape(m.at)}</small></button>`).join(''):'<p class="muted">Brak wiadomości w tej skrzynce.</p>'}</div>`}`);
}
function pvpOtherProfiles(){return devProfileList().filter(p=>p.id!==devActiveId()).map(p=>({...p,save:devProfileState(p.id)})).filter(p=>p.save.created&&p.save.version===1)}
function pvpSnapshot(profileSave){
 // 0.6.0: No new-quality gear may be translated into legacy PvP numbers by accident.
 window.Ashen060PvpContract.auditSave(profileSave,window.Ashen060Quality);

 // Reuse the exact current player-equipment functions for BOTH fighters.
 // No mutations of player saves or equipment; the temporary state is always restored.
 const previous=state;
 try{
  state={...profileSave};convertGear185(state);
  const a=attrs(), attacks=heroAttacks().map(x=>({hand:x.hand,power:x.power,weapon:{...x.weapon}}));
  const d=heroDefense();
  // Synchronizacja v0.4.8.3: sam opis aktywnych rodzin i efektów X/Y/Z.
  // Serwer nadal musi osobno implementować logikę rundową Z; nie wolno
  // traktować przesłanych flag jako zweryfikowanych uprawnień gracza.
  const currentSets=setEngineEffects();
  const setEffects={...currentSets.effects};
  const activeSets=currentSets.active.map(x=>({id:x.id,category:x.category,count:x.count,
   qualityPoints:x.qualityPoints,level:x.level}));
  return {name:profileSave.name,origin:normalizeOrigin(profileSave.origin),gender:normalizeGender(profileSave.gender),level:profileSave.level,attrs:{...a},attacks,
   hp:d.hp,armor:d.armor,dodge:d.dodge,acc:d.acc,
   setEngineVersion:SET_ENGINE_VERSION,setEffects,activeSets,
   equipmentManifest:window.Ashen060PvpContract.equipmentManifest(profileSave,window.Ashen060Quality)};
 }finally{state=previous}
}
// ASHEN 0.3.5: indywidualne nagrody klanowe. Idempotencja w zapisie postaci,
// niezależnie od potwierdzenia odbioru po stronie Supabase.
window.ASHEN_APPLY_EXPEDITION_REWARD=function(reward){
 const cloud=window.ASHEN_CLOUD;
 if(!cloud?.getSession()?.user?.id || cloud.getBoundSlot()!==cloud.currentSlot())
  throw Error('Najpierw przypisz aktywną postać do zalogowanego konta w panelu Konto online.');
 if(!state.created)throw Error('Aktywna postać nie jest utworzona.');
 const id=Number(reward?.id);
 if(!Number.isSafeInteger(id)||id<1)throw Error('Błędny identyfikator nagrody.');
 const key=String(id),history=Array.isArray(state.expeditionRewardIds)?state.expeditionRewardIds:[];
 if(history.includes(key))return {alreadyApplied:true,name:state.name,levels:0};
 const xp=Number(reward.xp),credits=Number(reward.credits),scrap=Number(reward.scrap);
 if(![xp,credits,scrap].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100000))throw Error('Nieprawidłowe wartości nagrody.');
 const itemId=reward.item_id==null?null:String(reward.item_id),rar=Number(reward.item_rarity);
 if(itemId&&(!items.some(x=>x.id===itemId&&x.slot!=='material')||!Number.isInteger(rar)||rar<0||rar>4))
  throw Error('Nieznany przedmiot w nagrodzie — nie można bezpiecznie odebrać łupu.');
 const previous=JSON.stringify(state),prevMessage=message;
 try{
  state.expeditionRewardIds=[...history,key];
  state.xp+=xp; state.credits+=credits; state.scrap+=scrap;
  if(itemId)state.inventory.push(prepare060Award({uid:'raid-'+key,id:itemId,rarity:rar,prefix:null,suffix:null,locked:rar>=3}));
  const levels=levelUp();
  const data=JSON.stringify(state);
  localStorage.setItem(KEY,data);
  if(localStorage.getItem(KEY)!==data)throw Error('Przeglądarka nie potwierdziła zapisu nagrody.');
  // Nie duplikuj zapisu glownej postaci po odbiorze nagrody.
  window.ASHEN_ONLINE?.localChanged?.();
  message='Odebrano nagrodę za ekspedycję: '+xp+' EXP, '+credits+' kredytów, '+scrap+' złomu'+(itemId?' oraz przedmiot':'')+'.';
  render();
  return {alreadyApplied:false,name:state.name,levels};
 }catch(err){
  state=JSON.parse(previous);message=prevMessage;
  try{localStorage.setItem(KEY,previous)}catch{}
  throw err;
 }
};
window.ASHEN_GET_ONLINE_SNAPSHOT=()=>state.labSetBackup?null:pvpSnapshot(state);
// V154: odrębna migawka ekspedycyjna, bez zmieniania kontraktu PvP.
window.ASHEN_GET_EXPEDITION_SNAPSHOT=()=>state.labSetBackup?null:pvpSnapshot(state);
// Robocze premie specjalizacji. Balans dopiero po ukończeniu mechanik; zmieniamy je swobodnie w kolejnych buildach.
const origins={scout:{desc:'Specjalista od tropienia, celności i unikania niebezpieczeństw.',bonus:{per:2,dex:1}},fighter:{desc:'Wytrzymały wojownik, który najlepiej radzi sobie w bezpośrednim starciu.',bonus:{end:2,str:1}},tech:{desc:'Ekspert od urządzeń, technologii i wykorzystania sprzętu.',bonus:{int:2,dex:1}}};
// Pochodzenie wpływa na fabułę i dialogi, bez premii bojowej.
const storyOrigins={roads:{name:'Wychowanek Szlaków',desc:'Dorastanie wśród karawan, przewoźników i zwiadowców.'},bastion:{name:'Dziecko Bastionu',desc:'Wychowanie za murami osady, wśród wartowników.'},scrapper:{name:'Uczeń Złomiarza',desc:'Dzieciństwo w warsztacie i przy odzysku części.'}};
function creation(){return `<div class="hero"><div class="sub">SCHRON 17 · POCZĄTEK HISTORII</div><h1>Stwórz Wędrowca</h1><p class="muted">Wybierz bohatera, jego przeszłość i specjalizację. Pochodzenie określa twoją przeszłość, a specjalizacja — sposób radzenia sobie na Pustkowiach.</p></div><div class="panel creation-panel"><label for="hero-name">Imię Wędrowca</label><input class="input" id="hero-name" maxlength="24" value="${escape(state.name)}" placeholder="Wpisz imię" style="margin:9px 0 18px"><h3 style="color:var(--gold)">Płeć postaci</h3><div class="creation-gender-grid"><label class="gender-card ${state.gender==='male'?'selected':''}"><input type="radio" name="gender" value="male" ${state.gender==='male'?'checked':''}><img class="ashen-hero-choice-portrait" src="./assets/characters/ashen-hero-m.webp" alt="Zatwierdzony portret bohatera" loading="eager" onerror="this.hidden=true"><span class="tag">WARIANT A</span><strong>Mężczyzna</strong><small>Stały wygląd bohatera</small></label><label class="gender-card ${state.gender==='female'?'selected':''}"><input type="radio" name="gender" value="female" ${state.gender==='female'?'checked':''}><img class="ashen-hero-choice-portrait" src="./assets/characters/ashen-hero-f.webp?v=clean-female-20261213-v2" alt="Zatwierdzony portret bohaterki" loading="eager" onerror="this.hidden=true"><span class="tag">WARIANT B</span><strong>Kobieta</strong><small>Stały wygląd bohaterki</small></label></div><h3 style="color:var(--gold);margin-top:18px">Pochodzenie</h3><div class="creation-origin-grid creation-story-origin-grid">${Object.entries(storyOrigins).map(([id,o])=>`<label class="origin-card ${state.storyOrigin===id?'selected':''}"><input type="radio" name="storyOrigin" value="${id}" ${state.storyOrigin===id?'checked':''}><div class="origin-card-body"><span class="tag">HISTORIA</span><h3>${o.name}</h3><p class="small muted">${o.desc}</p></div></label>`).join('')}</div><h3 style="color:var(--gold);margin-top:18px">Specjalizacja</h3><div class="creation-origin-grid creation-specialization-grid">${Object.entries(origins).map(([id,o])=>`<label class="origin-card ${state.origin===id?'selected':''}"><input type="radio" name="origin" value="${id}" ${state.origin===id?'checked':''}><div class="origin-card-body"><span class="tag">STYL ROZGRYWKI</span><h3>${originTitle(id,state.gender)}</h3><p class="small muted">${o.desc}</p></div></label>`).join('')}</div><h3 style="color:var(--gold)">Ręka dominująca</h3><p class="small muted">Wybór nie zmienia siły postaci. Dominująca ręka atakuje z mocą 100%, druga z mocą 80%.</p><div class="actions"><label class="tile"><input type="radio" name="dominantHand" value="right" ${state.dominantHand==='right'?'checked':''}> Prawa</label><label class="tile"><input type="radio" name="dominantHand" value="left" ${state.dominantHand==='left'?'checked':''}> Lewa</label></div><p class="small muted">Po rozpoczęciu otrzymasz 5 dodatkowych punktów do rozdania i podstawowy ekwipunek.</p><div class="actions" style="margin-top:10px"><button class="primary" data-action="create">Rozpocznij przygodę →</button><button data-action="import">Wczytaj istniejącą postać (JSON)</button><button data-action="restore-backup">Przywróć kopię zapasową</button></div></div>`}
// Build 281 V134 — czytelnia odkrytych historii, bez losowania, nagród i zapisu.
// Jest to katalog kanonicznych scen: stare sesje nie zapisywały dokładnego przebiegu wyborów.
let zone134ReturnFocus=null;
function zone134CloseArchive(){
 const overlay=document.getElementById('ashen-zone-v134-archive');
 if(!overlay)return;
 overlay.remove();
 if(zone134ReturnFocus?.isConnected)zone134ReturnFocus.focus({preventScroll:true});
 zone134ReturnFocus=null;
}
function zone134OpenArchive(storyId,trigger){
 const catalog=window.AshenZone239?.fullStories||[];
 const story=catalog.find(row=>row.id===storyId);
 if(!story||!zone103StoryCompleted(story))return;
 zone134CloseArchive();
 zone134ReturnFocus=trigger;
 const overlay=document.createElement('div');overlay.id='ashen-zone-v134-archive';overlay.className='ashen-zone-v134-overlay';
 const dialog=document.createElement('section');dialog.className='ashen-zone-v134-dialog';
 dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','ashen-zone-v134-title');
 const heading=document.createElement('header');heading.className='ashen-zone-v134-head';
 const titleWrap=document.createElement('div');
 const kicker=document.createElement('span');kicker.className='ashen-zone-v134-kicker';kicker.textContent='KRONIKA OCALAŁEGO · '+story.region.toLocaleUpperCase('pl');
 const title=document.createElement('h2');title.id='ashen-zone-v134-title';title.textContent=story.title;
 titleWrap.append(kicker,title);
 const close=document.createElement('button');close.type='button';close.className='ashen-zone-v134-close';close.dataset.zoneJournalClose='1';close.textContent='Zamknij ×';
 heading.append(titleWrap,close);dialog.appendChild(heading);
 const saved=state.zoneStoryReports?.[story.id];
 const hasReport=saved?.status==='finished'&&saved.story===story.id&&!saved.testMode&&saved.rewardClaimed&&Array.isArray(saved.history)&&saved.history.length===5;
 const nav=document.createElement('nav');nav.className='zone-reader-nav';nav.setAttribute('aria-label','Sceny historii');
 const body=document.createElement('div');body.className='zone-reader-page';body.id='zone-reader-page';
 const footer=document.createElement('div');footer.className='zone-reader-footer';
 const makeButton=(label,run)=>{
  const button=document.createElement('button');button.type='button';button.className='ashen-graphic-inventory-button';
  button.textContent=label;button.setAttribute('aria-controls',body.id);
  button.addEventListener('click',e=>{e.stopPropagation();run()});return button;
 };
 const last=story.scenes.length;
 let current=0;
 const buttons=Array.from({length:last+1},(_,i)=>makeButton(i===last?'Podsumowanie':'Scena '+(i+1),()=>showPage(i)));
 const back=makeButton('Poprzednia scena',()=>showPage(current-1));
 const next=makeButton('Następna scena',()=>showPage(current+1));
 nav.append(...buttons);footer.append(back,next);dialog.append(nav,body,footer);
 function showPage(index){
  if(index<0||index>last)return;
  current=index;
  buttons.forEach((button,i)=>{if(i===index)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')});
  back.disabled=index===0;next.disabled=index===last;
  next.textContent=index===last-1?'Podsumowanie':'Następna scena';
  if(index===last){
   body.innerHTML=hasReport?window.AshenZone239.archiveReport(saved,{combatHtml:saved.combat?damageReportPanel({damageSummary:saved.combat.report,lines:saved.combat.lines}):''}):'<p class="ashen-zone-v134-note">Historia odkryta. W tym zapisie brakuje szczegółów decyzji, walki i nagród.</p>';
  }else{
   const scene=story.scenes[index],row=hasReport?saved.history[index]:null;
   const choice=row?.choiceText;
   const options=(scene.choices||[]).filter(opt=>!choice||opt[0]!==choice);
   body.innerHTML=`<article class="ashen-zone-v134-scene"><h3>${escape(scene.name)}</h3>
    ${window.AshenZone239.storyArt(story,'zone-story-archive-art')}
    ${scene.text.map(t=>`<p>${escape(t)}</p>`).join('')}
    ${row?`<aside class="zone-decision-trace"><strong>${choice?'Twój wybór':'Treść wyboru nie została zapisana'}</strong>${choice?`<em>${escape(choice)}</em>`:''}<span>${escape(row.text||'')}</span></aside>`:'<p class="small muted">Zapis archiwalny bez decyzji gracza.</p>'}
    <details class="ashen-zone-v134-options"><summary>${choice&&options.length<scene.choices.length?'Pozostałe możliwości':'Możliwe decyzje'}</summary><ul>${options.map(opt=>`<li>${escape(opt[0])}</li>`).join('')}</ul></details></article>`;
  }
  dialog.scrollTop=0;
  if(dialog.isConnected)buttons[index].focus({preventScroll:true});
 }
 showPage(0);
 overlay.appendChild(dialog);
 overlay.addEventListener('click',event=>{if(event.target===overlay)zone134CloseArchive()});
 document.body.appendChild(overlay);close.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const opener=event.target.closest?.('[data-zone-journal-open]');
 if(opener){event.preventDefault();zone134OpenArchive(opener.dataset.zoneJournalOpen,opener);return;}
 if(event.target.closest?.('[data-zone-journal-close]')){event.preventDefault();zone134CloseArchive();}
});
document.addEventListener('keydown',event=>{
 const dialog=document.getElementById('ashen-zone-v134-archive');if(!dialog)return;
 if(event.key==='Escape'){event.preventDefault();zone134CloseArchive();return;}
 if(event.key==='Tab'){
  const controls=[...dialog.querySelectorAll('button:not(:disabled),summary,[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
  if(!controls.length)return;
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 }
});

function render(){
if(page==='bunker'&&document.querySelector('[data-lab-family39]')){labOpenFamilies39.clear();document.querySelectorAll('[data-lab-family39][open]').forEach(x=>labOpenFamilies39.add(x.dataset.labFamily39));}
const workshopScroll29=page==='workshop'?document.querySelector('[data-workshop-list]')?.scrollTop:null;
const zonePrevious=document.querySelector('.zone-v23-screen');
if(page!=='zone'&&zonePrevious?.querySelector('.v10-zone-result')){try{zoneDismissReport()}catch(err){console.warn('ASHEN: nie udało się zamknąć raportu Strefy.',err)}}
const zoneViewKey=page==='zone'&&zonePrevious?zonePrevious.dataset.viewKey:null;
const zoneOpen=zoneViewKey?[...zonePrevious.querySelectorAll('[data-zone-v23-detail]')].filter(d=>d.open).map(d=>d.dataset.zoneV23Detail):[];

// Zachowujemy pozycję przewijania modalu przy odświeżaniu, ale nie przy zmianie wyboru gniazda.
const preview060Dialog=document.querySelector('.ashen-item-modal');
const preview060Scroll=socketPickerResetScroll?0:preview060Dialog?.scrollTop||0;
socketPickerResetScroll=false;
// Raport PvP pozostaje w tym samym miejscu podczas automatycznej synchronizacji i odswiezania UI.
const onlineReportScroll=document.querySelector('.ashen-online-arena-report')?.closest('.arena-report-dialog-scroll');
const onlineReportPosition=onlineReportScroll?{inside:onlineReportScroll.scrollTop,page:window.scrollY,expanded:[...onlineReportScroll.querySelectorAll('details')].map(d=>d.open)}:null;
// Zachowujemy tez pozycje i otwarte rundy raportu Starc PvE przy przebudowie ekranu.
const arenaReportScroll=(page==='arena'&&arenaReportOpen!==null)?document.querySelector('.arena-report-overlay .arena-report-dialog-scroll'):null;
const arenaReportPosition=arenaReportScroll?{report:arenaReportOpen,inside:arenaReportScroll.scrollTop,page:window.scrollY,expanded:[...arenaReportScroll.querySelectorAll('.arena-round-card')].map(d=>d.open)}:null;
// Raport nowej Wyprawy: gdy dopiero się pojawił, pokaż jego górę z łupami,
// nie zachowaną pozycję przewijania przy przycisku rozpoczęcia wyprawy.
const showNewMissionReport=page==='missions'&&!!state.missionOutcomePending&&!document.getElementById('mission-result-now');
sync();if(state.created&&state.storyOrigin&&!state.storyIntroSeen)page='character';if(state.created&&state.storyIntroSeen&&!tutorialPageAllowed(page))page='character';let views={character,chronicle,companion,transport,missions,arena,laboratory,zone:()=>window.AshenZone239?.html(zone244Reconcile(),zoneV23Context())||'<section class="section"><h2>Strefa Anomalii</h2><p>Moduł nie został wczytany.</p></section>',pvp:()=>window.ASHEN_ONLINE?.pvpHtml()||'<section class="section"><h2>PvP online</h2><p>Wczytywanie modułu PvP…</p></section>',messages:()=>window.ASHEN_ONLINE?.mailHtml()||section('Wiadomości',`<div class="panel"><h3>Skrzynka ocalałego</h3><p>Wiadomości graczy, powiadomienia PvP i raporty ekspedycji frakcyjnych pojawią się po połączeniu z kontem online.</p><p class="small muted">To lokalny podgląd samouczka. Raporty zwykłych wypraw znajdziesz w zakładce Wyprawy — tutaj nie są wysyłane.</p></div>`),clans:()=>window.ASHEN_CLANS?.html()||'<p>Wczytywanie klanów…</p>',players:()=>window.ASHEN_PLAYERS?.html()||'<p>Wczytywanie graczy…</p>',expeditions:()=>window.ASHEN_EXPEDITIONS?.html()||'<p>Wczytywanie ekspedycji…</p>',inventory,workshop,storage,merchants:ashenMerchantView,reports,bunker};$('app').innerHTML=`<div class="shell ashen-wide-shell ${page==='missions'?'ashen-missions-shell':''} ${page==='character'?'ashen-character-shell':''} ${page==='laboratory'?'ashen-laboratory-shell':''} ashen-premium-shell"><header class="header"><div><div class="brand">ASHEN</div><div class="sub">KRONIKI UPADKU <span class="ashen-build-tag">BUILD ${APP_BUILD_NUMBER}</span> <span class="ashen-engine-version">Silnik v${APP_VERSION} · ${escape(APP_BUILD_LABEL)}</span></div></div><div class="dev-profile-header"><small>TRYB LOKALNY + OPCJONALNY ZAPIS ONLINE</small><div class="ashen-cloud-header-actions">${window.ASHEN_ONLINE?.reportResumeButton?.()||''}<button type="button" data-cloud-open="1">☁ Konto online</button><button type="button" data-dev-panel="1">☷ Profil: ${escape(devCurrentLabel())}</button></div></div></header>${devPanelOpen?devPanel():''}<div class="layout"><aside class="sidebar ashen-main-sidebar"><div class="ashen-sidebar-profile"><div class="ashen-sidebar-kicker">SCHRON OCALAŁEGO</div><strong class="ashen-sidebar-name">${escape(state.name)}</strong><p class="muted ashen-sidebar-origin">Poziom ${state.level} · ${originTitle(state.origin,state.gender)}</p><div class="ashen-sidebar-strip"><span class="ashen-sidebar-pill energy">Energia: ∞</span></div></div><div class="ashen-sidebar-nav-head"><span class="ashen-sidebar-nav-label">NAWIGACJA</span><span class="ashen-sidebar-nav-line" aria-hidden="true"></span></div><nav class="nav">${state.created?nav():''}</nav></aside><main class="main">${state.created?resourceBar():''}${message&&!(page==='arena'&&arenaReportOpen!==null)&&!(page==='expeditions'&&window.ASHEN_EXPEDITIONS?.isReportOpen?.())?`<div class="notice" style="margin-bottom:12px">${escape(message)}</div>`:''}${state.created?views[page]():creation()}${itemDetailContent()}<div class="footer">ASHEN · Build ${APP_BUILD_NUMBER} · Silnik v${APP_VERSION} · ${escape(APP_BUILD_LABEL)} · 5 profili lokalnych · Opcjonalna chmura</div><input id="ashen-import-file" type="file" accept=".json,application/json" hidden aria-label="Plik zapisu gry JSON"></main></div></div>${window.ASHEN_PLAYERS?.dialog?.()||''}${window.ASHEN_ONLINE?.reportDialog?.()||''}${storyPrologueIntro()}`;
if(workshopScroll29!=null){const list=document.querySelector('[data-workshop-list]');if(list)list.scrollTop=workshopScroll29;}
requestAnimationFrame(()=>{
 if(ashenPresetOpenIndex!==null)positionPresetPreview();
 // Nie przewijaj podczas ponownego renderu już otwartego raportu.
 if(showNewMissionReport){
  const report=document.getElementById('mission-result-now');
  if(report){
   report.scrollIntoView({block:'start',behavior:'instant'});
   report.scrollTop=0;
  }
 }
 // Pierwszy trop po powrocie z wyprawy: scena przed raportem i krokiem 7/7.
 // Nie wymagaj kliknięcia „Zamknij raport”.
 if(!state.mission&&(page!=='missions'||!state.missionOutcomePending||storySceneData().pending[0]==='mission_first'))showStoryPending();
 showTutorialOverlay();
});
const cinema=document.querySelector('[data-ashen-cinema]');if(cinema){cinema.addEventListener('cancel',event=>event.preventDefault());try{cinema.showModal()}catch(error){cinema.setAttribute('open','');console.warn('ASHEN: modal prologu fallback',error)}
 // Bez sztucznej blokady przycisku „Następna plansza”.
}
// Wspólny podgląd przedmiotu ma ten sam skin V121 w każdej zakładce.
const graphicActionSelectors=['.ashen-item-modal button','.ashen-zone-239 button'];
if(page==='inventory')graphicActionSelectors.push(
 '.ashen-v95-preset-frame button',
 '.inventory-controls-panel button',
 '.inventory-premium-item .inventory-premium-actions button',
 '.inventory-bulk-panel button',
 '.inventory-summary-stack button',
 '.inventory-premium-stage .paperdoll-title button'
);
for(const button of document.querySelectorAll(graphicActionSelectors.join(','))){
 if(button.matches('.item-view-icon,.item-view-name,.inventory-premium-name,.inventory-premium-icon,.zone-v23-help'))continue;
 button.classList.add('ashen-graphic-inventory-button');
 if(button.matches('[data-sale],[data-salvage],[data-action="bulk-sell"],[data-action="bulk-salvage"]'))button.classList.add('ashen-graphic-inventory-danger');
 if(button.matches('.primary,.chosen'))button.classList.add('ashen-graphic-inventory-selected');
}

// V10.1: modal scroll-lock is determined by the ACTUAL overlay in the DOM,
// not by a stale report flag restored from session storage.
// This must run after innerHTML is replaced on every render, including initial load.
document.body.classList.toggle('arena-report-modal-open',!!document.querySelector('.arena-report-overlay'));
if(onlineReportPosition){
 const newScroll=document.querySelector('.ashen-online-arena-report')?.closest('.arena-report-dialog-scroll');
 if(newScroll){[...newScroll.querySelectorAll('details')].forEach((d,i)=>{if(i<onlineReportPosition.expanded.length)d.open=onlineReportPosition.expanded[i]});newScroll.scrollTop=onlineReportPosition.inside;}
 if(window.scrollY!==onlineReportPosition.page)window.scrollTo(0,onlineReportPosition.page);
}
if(arenaReportPosition&&page==='arena'&&arenaReportOpen===arenaReportPosition.report){
 const restored=document.querySelector('.arena-report-overlay .arena-report-dialog-scroll');
 if(restored){
  [...restored.querySelectorAll('.arena-round-card')].forEach((d,i)=>{if(i<arenaReportPosition.expanded.length)d.open=arenaReportPosition.expanded[i]});
  restored.scrollTop=arenaReportPosition.inside;
 }
 if(window.scrollY!==arenaReportPosition.page)window.scrollTo(0,arenaReportPosition.page);
}
// Build 253 — dziennik historii oparty na istniejącym zapisie pierwszych ukończeń.
// Nie tworzymy nowych walut ani nowych zapisów osiągnięć.
function zone253JournalAndTest(){
 if(page!=='zone'||!window.AshenZone239||!state.created)return;
 const host=document.querySelector('.ashen-zone-239');if(!host)return;
 const session=zone239Read();
 if(session&&session.status!=='finished'&&!session.equipmentSnapshot)zone239Write(session);
 const storyKey=story=>zone103StoryCompleted(story);
 const all=window.AshenZone239.fullStories;
 const cleared=all.filter(story=>storyKey(story));
 if(session&&session.status!=='finished'){const status=document.createElement('div');status.innerHTML=zone254EquipmentStatus();host.insertBefore(status,host.firstChild.nextSibling)}
 const journal=document.createElement('details');journal.className='panel ashen-zone-253-journal';journal.dataset.zoneV23Detail='journal';
 const heading=document.createElement('summary');heading.textContent='Dziennik odkryć · Odkryte historie '+cleared.length+'/'+all.length;journal.appendChild(heading);
 for(const region of window.AshenZone239.regions){
  const entries=all.filter(story=>story.region===region),count=entries.filter(story=>storyKey(story)).length;
  const group=document.createElement('details');group.open=false;group.dataset.zoneV23Detail='journal-'+region;
  const groupTitle=document.createElement('summary');groupTitle.textContent=region+' · Odkryte historie '+count+'/'+entries.length;group.appendChild(groupTitle);
  const list=document.createElement('ul');list.className='ashen-zone-253-journal-list';
  for(const story of entries){
   const li=document.createElement('li');const done=storyKey(story);
   if(done){
    const opener=document.createElement('button');opener.type='button';
    opener.className='ashen-zone-v134-entry';opener.dataset.zoneJournalOpen=story.id;
    opener.setAttribute('aria-label','Przeczytaj ukończoną historię: '+story.title);
    opener.innerHTML=(window.AshenZone239.storyArt?.(story,'zone-story-journal-art')||'')+'<span>'+escape(story.title)+'</span><small>Przeczytaj historię ›</small>';li.appendChild(opener);
   }else continue;
   list.appendChild(li);
  }
  if(entries.length>count){const li=document.createElement('li');li.className='ashen-zone-v134-undiscovered';li.textContent='Do odkrycia · '+(entries.length-count);list.appendChild(li)}  group.appendChild(list);journal.appendChild(group);
 }
 host.appendChild(journal);

}


zone253JournalAndTest();
const zoneCurrent=document.querySelector('.zone-v23-screen');
if(zoneCurrent){
 const session=zone239Read();
 zoneCurrent.dataset.viewKey=(session?.runId||'none')+':'+(session?.status||'idle')+':'+(session?.scene||0)+':'+zoneTrialEnabled();
 if(zoneCurrent.dataset.viewKey===zoneViewKey)for(const d of zoneCurrent.querySelectorAll('[data-zone-v23-detail]'))d.open=zoneOpen.includes(d.dataset.zoneV23Detail);
}
const preview060RestoredDialog=document.querySelector('.ashen-item-modal');
if(preview060RestoredDialog&&preview060Scroll)preview060RestoredDialog.scrollTop=preview060Scroll;
let c=$('countdown');if(c)c.textContent=Math.max(0,Math.ceil((state.mission?.ends-Date.now())/1000))+' s'}
// Testowa opowieść przechowywana osobno, wyłącznie lokalnie — bez synchronizacji chmury.
// Build 254 — blokada wyposażenia i migawka sprzętu aktywnej historii.
// Działa również dla powtórek BEZ nagród. Kończy się dopiero po ukończeniu 5. sceny.
// Build 255: wspolna blokada aktywnosci lokalnych; nie obejmuje osobnych serwerowych ekspedycji klanowych.
function zone255EquipmentLocked(){return !!state.mission||zone254EquipLocked()||!!window.ASHEN_EXPEDITIONS?.equipmentLock?.().locked;}
function zone255MissionSnapshot(){return zone254Snapshot();}
function zone254EquipLocked(){
 const session=zone239Read();
 return !!session&&(session.status==='playing'||session.status==='combat_pending');
}
function zone254Snapshot(){
 const slots={};
 for(const slot of Object.keys(slotLabels).sort()){
  const uid=state.equip[slot]||null,inst=uid?instance(uid):null;
  slots[slot]={uid,upgrade:inst?Number(inst.upgrade)||0:null,
   sockets:inst?Array.isArray(inst.socketedArtifacts)?inst.socketedArtifacts.slice():[]:[]};
 }
 return {version:1,slots,dominantHand:state.dominantHand||'right'};
}
function zone254RequireUnlocked(){
 if(zone255EquipmentLocked())throw Error('Wyposażenie jest zablokowane w czasie aktywnej wyprawy, historii Strefy lub ostatnich 5 minut przed rozstrzygnięciem ekspedycji klanowej.');
}
function zone254VerifySnapshot(session){
 if(!session?.equipmentSnapshot)return;
 if(JSON.stringify(zone254Snapshot())!==JSON.stringify(session.equipmentSnapshot))
  throw Error('Wyposażenie różni się od zestawu zapisanego przy wejściu do Strefy. Przywróć zapisane przedmioty przed kontynuacją; gra nie naliczy walki na zmienionym zestawie.');
}
function zone254EquipmentStatus(){
 if(state.mission){const count=Object.values(state.mission.equipmentSnapshot?.slots||{}).filter(x=>x.uid).length;
 return `<section class="panel section ashen-zone-254-lock" role="status"><strong>🔒 Ekwipunek zablokowany — trwa zwykła wyprawa</strong><p class="small muted">Zapisano ${count} założonych egzemplarzy oraz ich artefakty. Zmiany wyposażenia są dostępne po automatycznym zakończeniu wyprawy.</p></section>`;}
 const clanLock=window.ASHEN_EXPEDITIONS?.equipmentLock?.();
 if(clanLock?.locked)return `<section class="panel section ashen-zone-254-lock" role="status"><strong>🔒 Ekwipunek zablokowany — ostatnie 5 minut przed ekspedycją</strong><p class="small muted">Ekspedycja #${clanLock.ids.map(escape).join(', #')}. Blokada dotyczy ostatnich 5 minut przed rozstrzygnięciem zgodnie z czasem podanym przez serwer.${clanLock.stale?' Nie udało się odświeżyć stanu — sprawdź Ekspedycje.':''} Serwerowe utrwalenie migawki wyposażenia wymaga osobnego potwierdzenia.</p></section>`;
 if(clanLock?.nextLockAt)return `<section class="panel section ashen-zone-254-lock" role="status"><strong>⏳ Ekspedycja klanowa — ekwipunek dostępny</strong><p class="small muted">Możesz zmieniać przedmioty, presety i artefakty do ${escape(new Date(clanLock.nextLockAt).toLocaleString('pl-PL'))}. Blokada nastąpi na 5 minut przed rozstrzygnięciem.</p></section>`;
 const session=zone239Read();
 if(!session||session.status==='finished')return '';
 const snap=session.equipmentSnapshot;
 const names=snap?Object.values(snap.slots).filter(x=>x.uid).length:0;
 return `<section class="panel section ashen-zone-254-lock" role="status">🔒 Ekwipunek, zestawy i artefakty pozostają zablokowane do końca historii.</section>`;
}
// Build 281 V103: rozdziały Strefy + odrębne liczniki, bez zmian ekonomii.
function zone103StoryCompleted(story){
 const ids=new Set(Array.isArray(state.zoneStoryFirstCompletionIds)?state.zoneStoryFirstCompletionIds:[]);
 const oldKey=story.legacyRegion==='Serce Anomalii'?'serce-anomalii':story.region==='Martwy Las'?'martwy-las':'zlamany-wiadukt';
 const newKey=({'Martwy Las':'martwy-las','Złamany Wiadukt':'zlamany-wiadukt','Kordon Skażenia':'kordon-skazenia','Pęknięte Archiwum':'pekniete-archiwum','Serce Anomalii':'serce-anomalii'})[story.region];
 return ids.has(oldKey+':'+story.id)||ids.has(newKey+':'+story.id);
}
function zone103RegionUnlocked(i){
 if(i===0)return true;
 const previous=window.AshenZone239.regions[i-1];
 return arenaData().highest>=i*10&&window.AshenZone239.fullStories.some(s=>s.region===previous&&zone103StoryCompleted(s));
}
// V105: jedna aktywna historia, lecz osobne czasy regeneracji dla każdego regionu.
// Migracja V104: nie rozlewamy dawnego wspólnego terminu na pozostałe regiony.
// Termin ostatniej zwykłej historii przypisujemy tylko jej regionowi;
// wcześniejsze terminy V103 pozostają zachowane.
function zone105Cooldowns(){
 if(!state.zoneRegionCooldowns||typeof state.zoneRegionCooldowns!=='object')state.zoneRegionCooldowns={};
 const cooldowns=state.zoneRegionCooldowns;
 if(!state.zone105Migrated){
  const session=zone239Read();
  if(session?.status==='finished'&&!session.testMode&&Number.isFinite(session.finishedAt)){
   const region=window.AshenZone239.regionOfStory(session.story);
   const until=session.finishedAt+window.AshenZone239.regionCooldownMs(region);
   cooldowns[region]=Math.max(Number(cooldowns[region])||0,until);
   if(!session.zone103Recorded){session.zone103Recorded=true;localStorage.setItem(zone239StorageKey(),JSON.stringify(session));}
  }
  state.zone105Migrated=true;
  save();
 }
 return cooldowns;
}
// V9: próby regionów mają osobny zapis na profilu. Zwykła historia ma pierwszeństwo.
function zoneTrialKey(){return zone239StorageKey()+':region-trial-v9'}
function zoneTrialEnabled(){return localStorage.getItem(zoneTrialKey())!==null}
function zoneRefreshView(){
 render();
 document.querySelector('.ashen-zone-239')?.scrollIntoView({block:'start'});
}
function zone103Context(){
 const session=zone239Read();
 const cooldowns=zone105Cooldowns();
 if(session?.status==='finished'&&!session.testMode&&Number.isFinite(session.finishedAt)&&!session.zone103Recorded){
  const region=window.AshenZone239.regionOfStory(session.story);
  cooldowns[region]=Math.max(Number(cooldowns[region])||0,session.finishedAt+window.AshenZone239.regionCooldownMs(region));
  session.zone103Recorded=true;localStorage.setItem(zone239StorageKey(),JSON.stringify(session));save();
 }
 const active=!!session&&session.status!=='finished';
 const trial=labPendingChoice39(session)?false:active?session.regionTrial===true:zoneTrialEnabled();
 const completed=window.AshenZone239.regions.map(region=>window.AshenZone239.fullStories.filter(s=>s.region===region&&zone103StoryCompleted(s)).length);
 if(trial)return {showRegions:true,completed,highest:arenaData().highest,trial:true,active,unlocked:window.AshenZone239.regions.map(()=>true),cooldowns:{}};
 return {showRegions:true,completed,highest:arenaData().highest,active:!!session&&session.status!=='finished',unlocked:window.AshenZone239.regions.map((_,i)=>zone103RegionUnlocked(i)),cooldowns};
}
// V23: dane widoku wyłącznie z zapisanego wyniku; brak zmian w przyznawaniu nagrody.
function zoneV23ArtifactSnapshot(session){
 const r=session?.reward;
 if(!session||session.status!=='finished'||session.testMode||!session.rewardClaimed||!r?.artifactName)return null;
 return {uid:'zone244-reward:'+r.id,name:artifactCatalogName(r.artifactName)||r.artifactName,powerTier:window.AshenZone106Power?.tier(r.powerTier)||1};
}
function zoneV23Context(){
 const context=zone103Context(),session=zone239Read(),snap=zoneV23ArtifactSnapshot(session);
 context.missionBusy=!!state.mission;context.pendingChoice=labPendingChoice39(session);
 if(!context.trial&&state.bunkerII?.anomalyLab?.tuning){const t=state.bunkerII.anomalyLab.tuning;context.labTuningHtml='<p class="notice b39-tune-status">Rezonator nastrojony · wybór 1 z '+t.options+' przy następnym udanym odkryciu.</p>';}
 if(session?.combat)context.combatHtml=damageReportPanel({damageSummary:session.combat.report,lines:session.combat.lines});
 if(labPendingChoice39(session))context.artifactHtml=labChoiceHtml39(session);
 else if(snap){
  const family=window.Ashen060Catalog?.artifact_effects?.find(x=>x.artifact===snap.name)?.family;
  const owned=(state.artifactStock||[]).some(a=>a.uid===snap.uid);
  context.artifactHtml=`<article class="zone-v23-artifact"><button type="button" class="item-view-icon zone-v23-artifact-image" data-zone-artifact-report aria-label="Podgląd: ${escape(snap.name)}">${artifactArtMarkup(snap.name,'large')}</button><div><strong class="good">Zdobyto artefakt</strong><h3>${escape(snap.name)}</h3><span>${family?escape(family)+' · ':''}Moc ${snap.powerTier}/6</span>${owned?'':'<p class="small muted">Zapis archiwalny · brak w magazynie</p>'}<button type="button" class="ashen-graphic-inventory-button" data-zone-artifact-report>Parametry artefaktu</button></div></article>`;
 }
 return context;
}
function zone103Cooldowns(){return zone105Cooldowns();}
function zone239StorageKey(){return KEY+':zone239:'+devActiveId()}
function zone239Read(){
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const normal=read(zone239StorageKey());
 if(normal?.reward&&!normal.rewardClaimed&&(state.zoneRewardClaimIds||[]).includes(normal.reward.id)){
  // The primary profile is authoritative if only the secondary session marker failed.
  normal.rewardClaimed=true;return normal;
 }
 if(normal&&(normal.status!=='finished'||(normal.reward&&!normal.rewardClaimed)))return normal;
 const trial=read(zoneTrialKey());
 return trial?.regionTrial===true&&trial.testMode===true?trial:normal;
}
// Build 245: jednorazowe wejscie testowe Z NAGRODAMI po wprowadzeniu Build 244.
// Oddzielne od zwyklego cooldownu i testowych powtorek bez nagrod.
function zone245UnlockKey(){return zone239StorageKey()+':reward-test-unlock-245'}
function zone245CanRewardTest(){
 const run=zone239Read();
 return !!run&&run.status==='finished'&&!window.AshenZone239.resonator(run).ready&&!localStorage.getItem(zone245UnlockKey());
}
function zone245StartRewardTest(){
 if(!zone245CanRewardTest())throw Error('Jednorazowy test nagrod jest juz wykorzystany albo niedostepny.');
 if(state.mission)throw Error('Nie mozna wejsc do Strefy podczas wyprawy.');
 const previous=zone239Read();
 labBeforeNewZone39(previous);
 const key=zone245UnlockKey(), value='used';
 // Najpierw zapisujemy prawo do jednorazowej proby, potem sesje.
 localStorage.setItem(key,value);
 if(localStorage.getItem(key)!==value)throw Error('Nie mozna zapisac zuzycia testowego wejscia.');
 try {zone239Write({...window.AshenZone239.initial({luck:Math.min(15,explorationStats().luck)}),labRewardTest39:true});}
 catch(err){localStorage.removeItem(key);throw err;}
}

// Build 246: jednorazowa przygoda z nagrodami do testu nowego rozliczenia.
function zone246UnlockKey(){return zone239StorageKey()+':reward-test-unlock-246'}
function zone246CanRewardTest(){
 const run=zone239Read();
 return !!run&&run.status==='finished'&&!window.AshenZone239.resonator(run).ready&&!localStorage.getItem(zone246UnlockKey());
}
function zone246StartRewardTest(){
 if(!zone246CanRewardTest())throw Error('Jednorazowy test nagrod Build 246 jest juz wykorzystany albo niedostepny.');
 if(state.mission)throw Error('Nie mozna wejsc do Strefy podczas wyprawy.');
 const previous=zone239Read();
 labBeforeNewZone39(previous);
 const key=zone246UnlockKey();localStorage.setItem(key,'used');
 if(localStorage.getItem(key)!=='used')throw Error('Nie mozna zapisac zuzycia testowego wejscia 246.');
 try{zone239Write({...window.AshenZone239.initial({luck:Math.min(15,explorationStats().luck)}),labRewardTest39:true});}
 catch(err){localStorage.removeItem(key);throw err;}
}
// Build 251: jednorazowe wejście do nowej opowieści z realnym losowaniem, również przy cooldownie.
function zone252TestKey(){return zone239StorageKey()+':bulk-story-unlock-252'}
function zone252CanTest(){
 const run=zone239Read();return !!run&&run.status==='finished'&&!window.AshenZone239.resonator(run).ready&&!localStorage.getItem(zone252TestKey());
}
function zone252StartTest(story){
 if(!zone252CanTest())throw Error('Jednorazowy test Build 252 jest już wykorzystany lub niedostępny.');
 if(!window.AshenZone239.fullStories.some(s=>s.id===story))throw Error('Nieznana historia Strefy.');
 if(state.mission)throw Error('Nie można wejść do Strefy podczas wyprawy.');
 const previous=zone239Read();labBeforeNewZone39(previous);
 localStorage.setItem(zone252TestKey(),'used');
 try{zone239Write({...window.AshenZone239.initial({story,luck:Math.min(15,explorationStats().luck)}),labRewardTest39:true});}
 catch(err){localStorage.removeItem(zone252TestKey());throw err;}
}
function zone251UnlockKey(){return zone239StorageKey()+':new-story-unlock-251'}
function zone251CanTest(){
 const run=zone239Read();return !!run&&run.status==='finished'&&!window.AshenZone239.resonator(run).ready&&!localStorage.getItem(zone251UnlockKey());
}
function zone251StartTest(){
 if(!zone251CanTest())throw Error('Jednorazowy test nowej historii jest już wykorzystany lub niedostępny.');
 if(state.mission)throw Error('Nie można wejść do Strefy podczas wyprawy.');
 const previous=zone239Read();labBeforeNewZone39(previous);
 const key=zone251UnlockKey();localStorage.setItem(key,'used');
 if(localStorage.getItem(key)!=='used')throw Error('Nie udało się potwierdzić wejścia testowego.');
 try{zone239Write({...window.AshenZone239.initial({story:'dom-pod-korzeniami',luck:Math.min(15,explorationStats().luck)}),labRewardTest39:true});}
 catch(err){localStorage.removeItem(key);throw err;}
}
function zone239Write(x){if(x&&x.status==='finished'&&!x.testMode&&Number.isFinite(x.finishedAt)){const region=window.AshenZone239.regionOfStory(x.story);if(!x.zone103Recorded){const cooldowns=zone105Cooldowns();cooldowns[region]=Math.max(Number(cooldowns[region])||0,x.finishedAt+window.AshenZone239.regionCooldownMs(region));x.zone103Recorded=true;save();}}if(x&&(x.status==='playing'||x.status==='combat_pending')&&!x.equipmentSnapshot)x.equipmentSnapshot=zone254Snapshot();if(x&&x.equipmentSnapshot&&!x.startAttributes)x.startAttributes=attrs();const key=x?.regionTrial&&x.testMode?zoneTrialKey():zone239StorageKey();const str=JSON.stringify(x);localStorage.setItem(key,str);if(localStorage.getItem(key)!==str)throw Error('Nie udało się potwierdzić zapisu sceny Strefy.')}
// Build 244: rozliczenie tylko raz. Idempotencja w tym samym zapisie co magazyn i zlom.
// Po awarii pomiedzy zapisem wyniku a nadaniem nagrody mozna bezpiecznie wznowic.
function zone244Claim(session){
 if(!session?.reward||session.testMode||session.status!=='finished'||session.rewardSystemVersion!==244)return false;
 if(session.rewardClaimed)return true;
 const reward=session.reward,id=reward.id;
 if(typeof id!=='string'||!id.startsWith('zone244:'))throw Error('Nieprawidlowy identyfikator nagrody.');
 const claimed=Array.isArray(state.zoneRewardClaimIds)?state.zoneRewardClaimIds:[];
 if(claimed.includes(id)){if(!session.rewardClaimed){session.rewardClaimed=true;zone239Write(session)}return true;}
 if(reward.labChoice39){if(!labChoiceValid39(session))throw Error('Nieprawidłowy zapis strojenia Rezonatora.');if(reward.labChoice39.selected===null)return false;if(!labChoiceValid39(session,true))throw Error('Nieprawidłowy wybór artefaktu.');}
 const previous=JSON.stringify(state);let committed=false;
 try{
  if(reward.labChoice39)state.bunkerII={...state.bunkerII,anomalyLab:{...state.bunkerII.anomalyLab,tuning:null}};
  const stock=state.artifactStock||(state.artifactStock=[]);
  if(reward.artifactName){
   const canonical=artifactCatalogName(reward.artifactName);
   if(!canonical)throw Error('Nieznany artefakt z nagrody Strefy.');
   const uid='zone244-reward:'+id;
   if(!stock.some(x=>x.uid===uid))stock.push({uid,name:canonical,powerTier:window.AshenZone106Power?.tier(reward.powerTier)||1,socketItemUid:null,zoneRewardId:id,...(session.labRewardTest39?{test:true}:{}),...(Number.isSafeInteger(session.finishedAt)&&session.finishedAt>0?{discoveredAt:session.finishedAt}:{})});
   if(!session.labRewardTest39)state.artifactDiscoveries39=labRemember39(labDiscoveries39(),canonical,reward.powerTier,session.finishedAt);
  }
  state.scrap=Math.max(0,Number(state.scrap)||0)+Math.max(0,Math.floor(Number(reward.scrap)||0));
  if(reward.lootVersion===246){
   if(!Array.isArray(reward.sceneFinds)||reward.sceneFinds.length!==5)throw Error('Niepełny zapis nagród etapowych.');
   const allowed=['czesci','elektronika','medical'];
   state.materials=state.materials||{};
   for(const [key,qty] of Object.entries(reward.materials||{})){
    if(!allowed.includes(key)||!Number.isSafeInteger(qty)||qty<0||qty>40)throw Error('Nieprawidłowa nagroda materiałowa.');
    state.materials[key]=Math.max(0,Number(state.materials[key])||0)+qty;
   }
   const stageScrap=reward.stageScrap,xp=reward.xp;
   if(!Number.isSafeInteger(stageScrap)||stageScrap<0||stageScrap>100||!Number.isSafeInteger(xp)||xp<0||xp>500)throw Error('Nieprawidłowy rozmiar nagrody Strefy.');
   state.scrap+=stageScrap;state.xp=Math.max(0,Number(state.xp)||0)+xp;
   const regionKey=({'Martwy Las':'martwy-las','Złamany Wiadukt':'zlamany-wiadukt','Kordon Skażenia':'kordon-skazenia','Pęknięte Archiwum':'pekniete-archiwum','Serce Anomalii':'serce-anomalii'})[window.AshenZone239.regionOfStory(session.story)]||'martwy-las';
   const storyId=regionKey+':'+session.story;
   const first=Array.isArray(state.zoneStoryFirstCompletionIds)?state.zoneStoryFirstCompletionIds:[];
   if(!first.includes(storyId)){
    state.zoneStoryFirstCompletionIds=[...first,storyId];
    state.scrap+=15;state.materials.czesci=(Number(state.materials.czesci)||0)+6;state.xp+=80;
    reward.firstCompletion=true;
   }else reward.firstCompletion=false;
   levelUp();
  }

  state.zoneRewardClaimIds=[...claimed,id].slice(-256);
  zoneArchiveReport({...session,rewardClaimed:true},false);
  const encoded=JSON.stringify(state);
  localStorage.setItem(KEY,encoded);
  if(localStorage.getItem(KEY)!==encoded)throw Error('Nie mozna potwierdzic zapisu nagrody.');
  committed=true;
  try{window.ASHEN_ONLINE?.localChanged?.();}catch(err){console.warn('Synchronizacja nagrody odroczona.',err);}
  session.rewardClaimed=true;zone239Write(session);return true;
 }catch(err){if(!committed)state=JSON.parse(previous);throw err;}
}
// V23.9 — last genuine result per discovered story, separate from the transient result panel.
function zoneArchiveReport(session,persist=true){
 if(!session||session.status!=='finished'||session.testMode||!session.rewardClaimed||!session.reward||!Number.isFinite(session.finishedAt)||!Array.isArray(session.history)||session.history.length!==5)return false;
 const story=window.AshenZone239?.fullStories.find(row=>row.id===session.story);
 if(!story||!zone103StoryCompleted(story)||!(state.zoneRewardClaimIds||[]).includes(session.reward.id))return false;
 const old=state.zoneStoryReports?.[story.id];
 if(old&&old.finishedAt>=session.finishedAt)return false;
 const snapshot=JSON.parse(JSON.stringify({story:session.story,status:'finished',testMode:false,labRewardTest39:session.labRewardTest39===true,finishedAt:session.finishedAt,history:session.history,combat:session.combat,reward:session.reward,rewardClaimed:true}));
 state.zoneStoryReports={...(state.zoneStoryReports||{}),[story.id]:snapshot};
 if(persist)save();
 return true;
}
function zoneDismissReport(){
 const session=zone239Read();
 if(!session||session.status!=='finished'||session.zoneReportDismissed||session.reward&&!session.rewardClaimed)return false;
 zoneArchiveReport(session);
 session.zoneReportDismissed=true;
 zone239Write(session);
 return true;
}
function zone244Reconcile(){
 const session=zone239Read();
 if(session?.reward&&!session.rewardClaimed){try{zone244Claim(session);}catch(err){message=err.message;}}
 // Recover the existing real result even if a test run currently owns the visible screen.
 let normal=null;try{normal=JSON.parse(localStorage.getItem(zone239StorageKey()))}catch{}
 if(normal?.reward&&!normal.rewardClaimed&&(state.zoneRewardClaimIds||[]).includes(normal.reward.id)){
  normal.rewardClaimed=true;try{zone239Write(normal);}catch(err){console.warn('Znacznik raportu wymaga ponownego zapisu.',err);}
 }
 zoneArchiveReport(normal);
 return session;
}

// Build 243 — licznik Rezonatora aktualizuje sie bez przeladowania widoku.
// Po uplywie 72 h pokazujemy stan GOTOWY automatycznie, nie zaczynamy kolejnego odliczania.
function updateZoneResonator(){
 if(page!=='zone'||!window.AshenZone239)return;
 const panel=document.querySelector('[data-resonator-regenerating="1"]');
 if(!panel){
  let expired=false;
  for(const card of document.querySelectorAll('[data-zone-v23-until]')){
   const left=Number(card.dataset.zoneV23Until)-Date.now();
   if(left<=0){expired=true;continue;}
   const b=card.querySelector('[data-zone-region]');if(b)b.textContent='Regeneracja · '+window.AshenZone239.cooldownLabel(left);
  }
  if(expired&&!document.querySelector('.ashen-item-modal,.ashen-zone-v134-overlay'))render();
  return;
 }
 const session=zone239Read(),r=window.AshenZone239.resonator(session);
 if(r.ready){render();return}
 if(r.active)return;
 const remaining=panel.querySelector('.ashen-zone-remaining');
 if(remaining)remaining.textContent='Pozostało: '+window.AshenZone239.cooldownLabel(r.remaining);
 const pct=Math.max(0,Math.min(100,Math.floor((1-r.remaining/r.duration)*100)));
 const bar=panel.querySelector('.ashen-zone-recharge');
 if(bar)bar.setAttribute('aria-valuenow',String(pct));
 const fill=bar?.querySelector('span');if(fill)fill.style.width=pct+'%';
}

function act(e){if(ashenCinemaTransitioning)return;if(state.created&&state.storyOrigin&&!state.storyIntroSeen&&!e.target?.closest?.('[data-ashen-cinema]'))return;if(e.target?.matches?.('[data-transport-overlay]')||e.target?.closest?.('[data-transport-close]')){transportClose34();return}if(e.target?.closest?.('[data-transport-garage34]')){bunkerTestExit30();activeBunkerFloor=1;activeBunkerRoom='garage';bunkerViewRemember431();setPage('bunker');render();document.getElementById('b28-room-detail')?.scrollIntoView({block:'start'});return}const tf34=e.target?.closest?.('[data-transport-filter34]');if(tf34){transportSetFilter34(tf34.dataset.transportFilter34);return}const tv34=e.target?.closest?.('[data-vehicle-preview]');if(tv34){const id=tv34.dataset.vehiclePreview;if(VEHICLES.some(v=>v.id===id)){transportDetail34=id;render();document.querySelector('[data-transport-close]')?.focus({preventScroll:true})}return}if(e.target?.matches?.('[data-companion-gallery-overlay]')||e.target?.closest?.('[data-companion-gallery-close]')){const id=companionGalleryOpen;companionGalleryOpen=null;render();document.querySelector('[data-companion-preview=+id+]')?.focus({preventScroll:true});return;}const cf33=e.target?.closest?.('[data-companion-filter33]');if(cf33){companionSetFilter33(cf33.dataset.companionFilter33);return;}const gallery=e.target?.closest?.('[data-companion-preview]');if(gallery){const id=gallery.dataset.companionPreview;if(COMPANIONS[id]){companionGalleryOpen=id;render();document.querySelector('[data-companion-gallery-close]')?.focus({preventScroll:true});}return;}const mb=e.target.closest?.('[data-merchant-view],[data-merchant-buy],[data-merchant-select],[data-merchant-upgrade],[data-merchant-refresh]');if(mb){if(mb.disabled)return;if(mb.hasAttribute('data-merchant-refresh')){openItemDetail=null;render();return;}if(mb.dataset.merchantView){const [id,key]=mb.dataset.merchantView.split(':');if(merchantOfferForAction32(id,key,mb.dataset.merchantStamp)&&ashenMerchantPreviewInstance(id,key)){openItemDetail={kind:'merchant',shop:id,key,stamp:mb.dataset.merchantStamp};itemCompareSlot=null;render();}else{message='Oferta już nieaktualna. Sprawdź aktualną dostawę.';render();}return;}if(mb.dataset.merchantSelect){if(Object.hasOwn(ASHEN_MERCHANTS,mb.dataset.merchantSelect))ashenMerchantSelected=mb.dataset.merchantSelect;render();return;}if(mb.dataset.merchantUpgrade){ashenMerchantUpgrade(mb.dataset.merchantUpgrade);return;}if(mb.dataset.merchantBuy){const [id,key]=mb.dataset.merchantBuy.split(':');ashenMerchantBuy(id,key,mb.dataset.merchantStamp);return;}}
if(zone255EquipmentLocked()&&e.target?.closest?.('[data-equip],[data-unequip],[data-socket-install],[data-socket-remove],[data-preset-load],[data-preset-rename],[data-preset-save],[data-preset-clear],[data-lock],[data-sale],[data-salvage],[data-action="bulk-sell"],[data-action="bulk-salvage"],[data-workshop-upgrade],[data-zlab-generate],[data-zlab-restore],[data-attr],[data-dominant],[data-companion],[data-companion-upgrade],[data-vehicle],[data-vehicle-upgrade],[data-vehicle-module],[data-room-upgrade],[data-room-downgrade],[data-mission],[data-action="heal"],[data-action="import"],[data-action="restore-backup"],[data-action="reset"]')){message='🔒 Wyposażenie jest zablokowane podczas aktywnej wyprawy, historii Strefy lub po potwierdzonym przyjęciu do ekspedycji klanowej.';render();return}if(e.target?.matches?.('[data-workshop-help-close-overlay]')){workshopHelpOpen=false;render();return}if(e.target?.matches?.('.ashen-item-overlay')){openItemDetail=null;itemCompareSlot=null;render();return}if(e.target.closest?.('[data-zlab-other-test]')){try{zLabOtherMasteryTest(e.target.closest('[data-zlab-other-test]').dataset.zlabOtherTest)}catch(err){message=err.message;render()}return}if(e.target.closest?.('[data-zlab-warden-test]')){try{zLabWardenTest()}catch(err){message=err.message;render()}return}if(e.target.closest?.('[data-zlab-generate]')){try{const family=$('zlab-family')?.value;const qualities=[0,1,2].map(i=>Number($('zlab-quality-'+i)?.value));zLabGenerate(family,qualities)}catch(err){message=err.message;render()}return}if(e.target.closest?.('[data-zlab-restore]')){try{zLabRestore()}catch(err){message=err.message;render()}return}if(e.target?.matches?.('[data-arena-overlay]')){arenaReportOpen=null;render();showStoryPending();return}let b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-zone-test-253')){try{const selected=document.getElementById('zone-253-story')?.value;if(!window.AshenZone239.fullStories.some(story=>story.id===selected))throw Error('Nieznana historia do testowania.');if(state.mission)throw Error('Nie możesz rozpocząć testu podczas zwykłej wyprawy.');const previous=zone239Read();if(previous&&previous.status!=='finished')throw Error('Najpierw ukończ aktywną historię.');labBeforeNewZone39(previous);const cooldownUntil=previous?.testMode&&Number.isFinite(previous.testCooldownUntil)?previous.testCooldownUntil:previous?.finishedAt?previous.finishedAt+window.AshenZone239.regionCooldownMs(window.AshenZone239.regionOfStory(previous.story)):null;zone239Write(window.AshenZone239.initial({testMode:true,cooldownUntil,story:selected,luck:Math.min(15,explorationStats().luck)}));page='zone';render()}catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-zone-result-close')){try{if(labPendingChoice39(zone239Read()))throw Error('Najpierw wybierz artefakt.');zoneDismissReport();zoneRefreshView()}catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-lab-zone-choice39')){try{labChoose39(Number(b.dataset.labZoneChoice39));}catch(err){message=err.message;}render();return}
if(b.hasAttribute('data-lab-zone-preview39')){const s=zone239Read(),i=Number(b.dataset.labZonePreview39);if(page==='zone'&&labPendingChoice39(s)&&labChoiceValid39(s)&&Number.isInteger(i)&&s.reward.labChoice39.options[i]){openItemDetail={kind:'lab-catalog',snapshot:{name:s.reward.labChoice39.options[i],powerTier:s.reward.powerTier,labSignal:true}};render();}return}
if(b.hasAttribute('data-zone-artifact-report')){
 const snap=zoneV23ArtifactSnapshot(zone239Read());if(!snap)return;
 openItemDetail={kind:'zone-artifact-report',snapshot:snap};itemCompareSlot=null;render();return;
}
if(b.hasAttribute('data-zone-trial')){
 try{
  const current=zone239Read();
  if(labPendingChoice39(current))throw Error('Najpierw wybierz artefakt.');
  if(current&&current.status!=='finished'){
   if(!current.regionTrial||!current.testMode)return;
   if(!confirm('Przerwać próbę i wrócić do wyboru regionu?'))return;
   localStorage.setItem(zoneTrialKey(),'true');
  }else if(zoneTrialEnabled())localStorage.removeItem(zoneTrialKey());
  else localStorage.setItem(zoneTrialKey(),'true');
  message='';zoneRefreshView();
 }catch(err){message=err.message;render()}
 return
}
if(b.hasAttribute('data-zone-region')){try{
 const trial=zoneTrialEnabled();
 const i=Number(b.dataset.zoneRegion),regions=window.AshenZone239.regions;
 if(b.hasAttribute('data-zone-repeat')){
  const last=zone239Read();
  if(!trial||!last?.testMode||!last.regionTrial||last.status!=='finished'||last.zoneReportDismissed||regions[i]!==window.AshenZone239.regionOfStory(last.story))return;
 }
 if(!Number.isInteger(i)||i<0||i>=regions.length||(!trial&&!zone103RegionUnlocked(i)))throw Error('Ten region jest zablokowany.');
 if(state.mission)throw Error('Nie można wejść do Strefy podczas wyprawy.');
 const current=zone239Read();if(current&&current.status!=='finished')throw Error('Dokończ rozpoczętą historię.');
 const region=regions[i];if(!trial&&(Number(zone105Cooldowns()[region])||0)>Date.now())throw Error('Wybrany region nadal się regeneruje. Możesz wybrać inny gotowy region.');
 labBeforeNewZone39(current);
 const story=window.AshenZone239.randomStory(region);
 const session=window.AshenZone239.initial({story,testMode:trial,luck:Math.min(15,explorationStats().luck)});
 if(trial)session.regionTrial=true;else labAttachTuning39(session);
 zone239Write(session);message='';zoneRefreshView();
 }catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-zone-start')){message='W Strefie wybierz region, a Rezonator wylosuje historię. Ręczny wybór historii jest w Laboratorium.';render();return}
if(b.hasAttribute('data-zone-test-252')){try{zone252StartTest(document.getElementById('zone-252-test-story')?.value);page='zone';render()}catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-zone-test-251')){try{zone251StartTest();page='zone';render()}catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-zone-choice')){try{if(state.mission)throw Error('Nie można testować Strefy podczas wyprawy.');const session=zone239Read();zone254VerifySnapshot(session);window.AshenZone239.pick(session,Number(b.dataset.zoneChoice),session.startAttributes||attrs());if(session.status==='finished'&&session.rewardSystemVersion===244&&!session.testMode){const catalog=window.Ashen060Catalog?.artifact_effects||[];const names=[...new Set(catalog.map(x=>x.artifact).filter(Boolean))];window.AshenZone244Rewards.roll(session,{names});window.AshenZone244Rewards.enrich(session);labPrepareChoice39(session,names);}zone239Write(session);if(session.reward)zone244Claim(session);render();
 if(session.status==='finished'){
  const result=document.querySelector('.v10-zone-result');
  result?.focus({preventScroll:true});
  result?.scrollIntoView({block:'start'});
 }
}catch(err){message=err.message;render()}return}
if(b.hasAttribute('data-zone-fight')){try{
 if(state.mission)throw Error('Nie można walczyć w Strefie podczas wyprawy.');
 const session=zone239Read();if(session?.status!=='combat_pending')throw Error('Walka już została rozstrzygnięta.');zone254VerifySnapshot(session);
 const event=window.AshenZone239.encounter(session);
 const l=Math.max(1,Number(state.level)||1),bonus=Math.min(3,Math.floor(l/12));
 // Decyzje zmieniają trudność istniejącej walki, nie tworzymy nowego silnika.
 const scale=event.dangerScale;
 const enemy={name:event.name,hp:Math.round((65+l*12)*scale),atk:[Math.max(1,Math.round((4+2*l+bonus)*scale)),Math.max(2,Math.round((8+3*l+bonus)*scale))],acc:(7+l*1.1)*scale,dodge:(4+l*.8)*scale,armor:(3+l*1.4)*scale};
 const report=fight(enemy,{combat060:true,recordRounds:true});
 window.AshenZone239.setCombat(session,{...report,enemy:enemy.name,advantage:event.advantage});zone239Write(session);render();
 }catch(err){message=err.message;render()}return}

if(b.dataset.mailFolder){mailFolder=b.dataset.mailFolder;mailOpenedId=null;mailComposeTo=null;render();return}if(b.dataset.mailCompose){mailComposeTo='';mailOpenedId=null;render();return}if(b.dataset.mailCancel){mailComposeTo=null;render();return}if(b.dataset.mailOpen){mailOpen(b.dataset.mailOpen);return}if(b.dataset.mailBack){mailOpenedId=null;render();return}if(b.dataset.mailReply){mailComposeTo=b.dataset.mailReply;mailOpenedId=null;render();return}if(b.dataset.mailSend){try{mailSend($('mail-target')?.value,$('mail-body')?.value)}catch(err){message=err.message;render()}return}if(b.dataset.mailReport){setPage('pvp');message='Historyczne raporty offline nie są już obsługiwane. Nowe raporty znajdziesz w PvP online.';render();return}if(b.dataset.devPanel){devPanelOpen=!devPanelOpen;if(!devPanelOpen)devPendingResetId=null;render();return}if(b.dataset.devCreate){try{devCreateProfile()}catch(err){message=err.message;render()}return}if(b.dataset.devSwitch){try{devSwitch(b.dataset.devSwitch)}catch(err){message=err.message;render()}return}if(b.dataset.devDelete){try{devDeleteProfile(b.dataset.devDelete)}catch(err){message=err.message;render()}return}if(b.dataset.devResetCancel){devPendingResetId=null;render();return}if(b.dataset.devResetConfirm){try{devResetTestProfile(b.dataset.devResetConfirm)}catch(err){message=err.message;render()}return}if(b.dataset.devReset){try{devAskResetTestProfile(b.dataset.devReset)}catch(err){message=err.message;render()}return}if(b.hasAttribute('data-artifact-test-pack')){try{grantArtifactTestPack()}catch(err){message=err.message}render();return}if(b.hasAttribute('data-socket-install')||b.hasAttribute('data-socket-remove')){
 try{
  const installing=b.hasAttribute('data-socket-install'),picker=openItemDetail?.kind?.startsWith('socket-picker-');
  changeSocketArtifact(installing?b.dataset.socketInstall:b.dataset.socketRemove,installing?b.dataset.socketName:b.dataset.socketIndex,installing?'install':'remove');
  if(picker){openItemDetail={kind:openItemDetail.kind==='socket-picker-item'?'owned':'artifact-stock',id:openItemDetail.id};socketPickerResetScroll=true;}
  socketPickerError='';
 }catch(err){message=err.message;socketPickerError=err.message;}
 render();return;
}if(b.dataset.artifactPickerItem||b.dataset.artifactPickerArtifact){
 socketPickerError='';socketPickerResetScroll=true;
 openItemDetail=b.dataset.artifactPickerItem?{kind:'socket-picker-item',id:b.dataset.artifactPickerItem}:{kind:'socket-picker-artifact',id:b.dataset.artifactPickerArtifact};
 render();return;
}if(b.hasAttribute('data-artifact-picker-back')){
 if(openItemDetail?.kind?.startsWith('socket-picker-'))openItemDetail={kind:openItemDetail.kind==='socket-picker-item'?'owned':'artifact-stock',id:openItemDetail.id};
 socketPickerError='';socketPickerResetScroll=true;render();return;
}if(b.hasAttribute('data-item-close')){closeOwnedPreview();return}if(b.hasAttribute('data-jump-compare')){
 const modal=b.closest('.item215'),panel=modal?.querySelector('.ashen-item-compare');
 if(panel){
  modal.scrollTop+=panel.getBoundingClientRect().top-modal.getBoundingClientRect().top-modal.querySelector('.heading215').offsetHeight-10;
  panel.focus({preventScroll:true});
 }
 return;
}if(b.dataset.itemCompareSlot){if(openItemDetail?.kind==='owned'){const inst=instance(openItemDetail.id);if(inst&&itemEquipSlots(inst).includes(b.dataset.itemCompareSlot)){const modal=b.closest('.ashen-item-modal'),y=modal.scrollTop;
 const expanded=Array.from(modal.querySelectorAll('.ashen-v46-compare-details'),d=>d.open);
 itemCompareSlot=b.dataset.itemCompareSlot;render();
 const next=document.querySelector('.ashen-item-modal');
 if(next){
  next.querySelectorAll('.ashen-v46-compare-details').forEach((d,i)=>d.open=!!expanded[i]);
  next.scrollTop=y;
  next.querySelector('[data-item-compare-slot][aria-pressed="true"]')?.focus({preventScroll:true});
 }}}return}if(b.dataset.artifactStockOpen){if((state.artifactStock||[]).some(x=>x.uid===b.dataset.artifactStockOpen)){openItemDetail={kind:'artifact-stock',id:b.dataset.artifactStockOpen};itemCompareSlot=null;render()}return}if(b.dataset.itemOpen){openItemDetail={kind:'owned',id:b.dataset.itemOpen};itemCompareSlot=null;render();return}if(b.dataset.itemCatalog){openItemDetail={kind:'catalog',id:b.dataset.itemCatalog};itemCompareSlot=null;render();return}if(b.dataset.wlabStress){weaponStressRun();return}if(b.dataset.wlabStressCopy){weaponStressCopy();return}if(b.dataset.wlabCandidate){weaponCandidateRun();return}if(b.dataset.wlabCandidateCopy){weaponCandidateCopy();return}if(b.dataset.wlabNormal){weaponNormalRun();return}if(b.dataset.wlabNormalCopy){weaponNormalCopy();return}if(b.dataset.wlabKits){weaponKitRun();return}if(b.dataset.wlabKitsCopy){weaponKitCopy();return}if(b.dataset.wlabBalance){weaponBalanceRun();return}if(b.dataset.wlabBalanceCopy){weaponBalanceCopy();return}if(b.dataset.wlabPreset){weaponLabPreset(b.dataset.wlabPreset);return}if(b.dataset.weaponLabRun){weaponLabReadControls();weaponLabRun();return;}if(b.dataset.combatLabRun){const selected=$('combat-lab-enemy')?.value;const count=Number($('combat-lab-count')?.value);const rounds=Number($('combat-lab-rounds')?.value);if([10,15,20].includes(rounds))combatLabRounds=rounds;if(COMBAT_LAB_FOES[selected])combatLabEnemy=selected;if([10,100,1000].includes(count))combatLabCount=count;combatLabRun();return;}if(b.dataset.arenaTestToggle){arenaTestMode=!arenaTestMode;arenaReportOpen=null;arenaTestReport=null;message='';render();return;}if(b.dataset.arenaToggle){
 if(b.dataset.arenaToggle==='help')arenaHelpOpen=!arenaHelpOpen;else arenaArchiveOpen=!arenaArchiveOpen;
 render();return;
}
if(b.dataset.arenaFilter||b.dataset.arenaPage!==undefined){
 if(b.dataset.arenaFilter){arenaArchiveFilter=b.dataset.arenaFilter;arenaArchivePage=0;}
 else arenaArchivePage=Number(b.dataset.arenaPage)||0;
 render();document.getElementById('arena24-archive')?.scrollIntoView({block:'start'});return;
}
if(b.dataset.arenaChapter){arenaChapter=Number(b.dataset.arenaChapter);const next=arenaData().highest+1;arenaSelected=Math.ceil(next/10)===arenaChapter?next:(arenaChapter-1)*10+1;message='';render();return;}if(b.dataset.arenaSelect){arenaSelected=Number(b.dataset.arenaSelect);arenaChapter=Math.ceil(arenaSelected/10);message='';render();return;}if(b.dataset.arenaFight){
 const firstNumber=Number(b.dataset.arenaFight);
 if(firstNumber===1&&state.tutorial&&state.tutorial.step!=='done'){
  if(!state.tutorial.guides||typeof state.tutorial.guides!=='object')state.tutorial.guides={};
  state.tutorial.guides.arena=true;
  ashenTourDeferred=null;removeTutorialOverlay();save();
 }
 startArenaFight(firstNumber);return;
}if(b.dataset.arenaReport){arenaReportOpen=Number(b.dataset.arenaReport);message='';render();return;}if(b.dataset.arenaReportClose!==undefined){arenaReportOpen=null;render();showStoryPending();return;}if(b.hasAttribute('data-mission-retry471')){if(!state.mission||Date.now()<state.mission.ends)return;finish();render();return;}if(b.hasAttribute('data-mission-archive-toggle')){missionArchiveVisible=!missionArchiveVisible;if(!missionArchiveVisible){missionArchiveItem=-1;missionArchivePage=0;}render();return;}
if(b.hasAttribute('data-mission-archive-page')){const n=Number(b.dataset.missionArchivePage),pages=Math.max(1,Math.ceil(state.reports.length/MISSION_ARCHIVE_PAGE_SIZE22));if(Number.isInteger(n)&&n>=0&&n<pages){missionArchivePage=n;missionArchiveItem=-1;render();document.querySelector('.ashen-mission-archive-toggle')?.scrollIntoView({block:'start'});}return;}
if(b.hasAttribute('data-mission-archive-item')){const i=Number(b.dataset.missionArchiveItem);if(Number.isInteger(i)&&i>=0&&i<state.reports.length){missionArchiveItem=missionArchiveItem===i?-1:i;render();}return;}
if(b.dataset.missionDetail){const key=b.dataset.missionDetail;if(key==='report'){missionExpand.report=!missionExpand.report;render()}return;}if(b.dataset.action==='mission-dismiss-result'){
 // Nie pozwól, aby zamknięcie raportu przypadkowo ukryło finałowy krok 7/7.
 if(state.tutorial?.step==='loot'&&!state.tutorial.basicFinished){
  ashenTourDeferred=null;save();render();return;
 }
 state.missionOutcomePending=false;save();render();return;
}if(b.dataset.companionTestSelect){companionTestSelect(b.dataset.companionTestSelect);return}if(b.dataset.vehicleTestSelect){vehicleTestSelect(b.dataset.vehicleTestSelect);return}if(b.dataset.vehicleTestUnlock){testUnlockVehicle(b.dataset.vehicleTestUnlock);return}if(b.dataset.vehicleModule){upgradeVehicleModule(b.dataset.vehicleModule);return}if(b.dataset.companion){chooseCompanion(b.dataset.companion);return}if(b.hasAttribute('data-companion-upgrade')){upgradeCompanion();return}if(b.dataset.vehicle){acquireVehicle(b.dataset.vehicle);return}if(b.hasAttribute('data-vehicle-upgrade')){upgradeVehicle();return}if(b.hasAttribute('data-bunker-preview-toggle')){if(page==='bunker'){bunkerPreviewOpen28=!bunkerPreviewOpen28;render()}return}
 if(b.hasAttribute('data-bunker-test30')){if(page!=='laboratory')return;bunkerTestOwner30=state;bunkerPreviewOpen28=true;activeBunkerFloor=1;setPage('bunker');render();return}
 if(b.hasAttribute('data-bunker-test-exit30')){bunkerTestExit30();render();return}
 if(b.hasAttribute('data-bunker-grid30')){document.getElementById('b30-room-grid')?.scrollIntoView({block:'start'});return}
 if(b.hasAttribute('data-bunker-preview-all')){if(page==='bunker'&&activeBunkerFloor===1){bunkerPreviewAll28(Number(b.dataset.bunkerPreviewAll));render()}return}
 if(b.hasAttribute('data-bunker-preview-step')){if(page==='bunker'&&activeBunkerFloor===1){const [id,delta]=b.dataset.bunkerPreviewStep.split(':');bunkerPreviewStep28(id,Number(delta));render()}return}
 if(b.hasAttribute('data-bunker-preview-reset')){bunkerPreviewReset28();render();return}
 if(b.hasAttribute('data-bunker-upcoming-select')){if(page==='bunker'&&activeBunkerFloor===2&&bunkerUpcomingSelect282(b.dataset.bunkerUpcomingSelect)){bunkerViewRemember431();render();document.getElementById('b282-room-detail')?.scrollIntoView({block:'start'});}return}
 if(b.hasAttribute('data-hydro-upgrade38')){bunkerHydroUpgrade38(Number(b.getAttribute('data-hydro-upgrade38')));return}
 if(b.hasAttribute('data-hydro-collect38')){bunkerHydroCollect38();return}
 if(b.hasAttribute('data-route-count411')){routeUiSync411();const [id,n]=b.dataset.routeCount411.split(':');if(routeCanRepeat411()&&!state.mission&&locations.some(l=>l.id===id)&&Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=routeLimit48()){routeCounts411[id]=Number(n);render()}return}
 if(b.hasAttribute('data-route-add411')||b.hasAttribute('data-route-remove411')||b.hasAttribute('data-route-start411')||b.hasAttribute('data-route-save411')||b.hasAttribute('data-route-load411')||b.hasAttribute('data-route-delete411')){
  if(!bunkerHydroContext38()||commandLevel41()<4)return;routeUiSync411();
  if(b.hasAttribute('data-route-add411')&&routeCanRepeat411()&&routeDraft411.length<routeLimit48()&&locations.some(l=>l.id===b.dataset.routeAdd411))routeDraft411.push(b.dataset.routeAdd411);
  else if(b.hasAttribute('data-route-remove411')){const i=Number(b.dataset.routeRemove411);if(Number.isInteger(i)&&i>=0&&i<routeDraft411.length)routeDraft411.splice(i,1);}
  else if(b.hasAttribute('data-route-start411')){missionStart411(routeDraft411);return;}
  else if(commandLevel41()===5){const r=state.bunkerII.command.routes||[];
   if(b.hasAttribute('data-route-save411')&&r.length<3&&validRouteIds411(routeDraft411)){const name=prompt('Nazwa trasy (maks. 32 znaki)');if(name?.trim()&&name.trim().length<=32)commandSaveRoutes411([...r,{name:name.trim(),ids:[...routeDraft411]}]);return;}
   if(b.hasAttribute('data-route-load411')&&r[Number(b.dataset.routeLoad411)])routeDraft411=[...r[Number(b.dataset.routeLoad411)].ids];
   if(b.hasAttribute('data-route-delete411')&&r[Number(b.dataset.routeDelete411)]&&confirm('Usunąć zapisaną trasę?')){commandSaveRoutes411(r.filter((_,i)=>i!==Number(b.dataset.routeDelete411)));return;}
  }render();return;
 }
 if(b.hasAttribute('data-armory-build42')){armoryBuild42(Number(b.dataset.armoryBuild42));return}
 if(b.hasAttribute('data-armory-reset423')||b.hasAttribute('data-armory-help42')||b.hasAttribute('data-armory-select42')||b.hasAttribute('data-armory-page42')||b.hasAttribute('data-armory-start42')||b.hasAttribute('data-armory-choose42')){
  if(!bunkerHydroContext38()||!armoryLevel42())return;armoryUiSync42();
  if(b.hasAttribute('data-armory-reset423')){armoryFilters423=armoryDefaultFilters423();armoryPage42=0;armorySelected42=null;}
  else if(b.hasAttribute('data-armory-help42'))armoryHelp42=!armoryHelp42;
  else if(b.hasAttribute('data-armory-select42'))armorySelected42=b.dataset.armorySelect42;
  else if(b.hasAttribute('data-armory-page42'))armoryPage42+=Number(b.dataset.armoryPage42)>0?1:-1;
  else if(b.hasAttribute('data-armory-start42')){armoryStart42(armorySelected42,b.dataset.armoryStart42);return;}
  else if(b.hasAttribute('data-armory-choose42')){armoryChoose42(Number(b.dataset.armoryChoose42));return;}
  render();return;
 }
 if(b.hasAttribute('data-command-build41')){commandUpgrade41(Number(b.dataset.commandBuild41));return}
 if(b.hasAttribute('data-command-open41')){if(!commandLevel41())return;bunkerTestExit30();activeBunkerFloor=2;bunkerUpcomingSelect282('command');bunkerViewRemember431();commandUiSync41();commandView41='operations';setPage('bunker');render();document.getElementById('b282-room-detail')?.scrollIntoView({block:'start'});return}
 if(b.hasAttribute('data-command-view41')){if(!bunkerHydroContext38()||!commandLevel41())return;commandUiSync41();const v=b.dataset.commandView41;if(v==='operations'||v==='compare'&&commandLevel41()>=3||v==='routes'&&commandLevel41()>=4){commandView41=v;render()}return}
 if(b.hasAttribute('data-operation-group47')){if(!bunkerHydroContext38()||!commandLevel41())return;commandUiSync41();const group=b.dataset.operationGroup47;if(['weapon','armor','accessory'].includes(group)){commandGroup47=group;render()}return}
 if(b.hasAttribute('data-operation-start47')){if(!bunkerHydroContext38()||!commandLevel41())return;commandUiSync41();missionStart411([commandLoc41],commandGroup47);return}
 if(b.hasAttribute('data-command-loc41')){if(!bunkerHydroContext38()||!commandLevel41())return;commandUiSync41();const id=b.dataset.commandLoc41;if(locations.some(l=>l.id===id)){commandLoc41=id;render()}return}
 if(b.hasAttribute('data-command-preset41')){commandSelect41(Number(b.dataset.commandPreset41));return}
 if(b.hasAttribute('data-radio-missions43')){if(!radioLevel40())return;setPage('missions');render();return}
 if(b.hasAttribute('data-radio-upgrade40')){radioUpgrade40(Number(b.dataset.radioUpgrade40));return}
 if(b.hasAttribute('data-radio-accept40')){radioAccept40(Number(b.dataset.radioAccept40));return}
 if(b.hasAttribute('data-radio-carry40')){radioAccept40(Number(b.dataset.radioCarry40),true);return}
 if(b.hasAttribute('data-lab-upgrade39')){labUpgrade39(Number(b.dataset.labUpgrade39));return}
 if(b.hasAttribute('data-lab-view39')&&labContext39()&&bunkerIIStatus37().anomalyLab){labOwner39=state;labView39=b.dataset.labView39==='sim'&&bunkerIIStatus37().anomalyLab>=2?'sim':b.dataset.labView39==='essence'&&bunkerIIStatus37().anomalyLab>=3?'essence':'catalog';render();return}
 if(b.hasAttribute('data-lab-tune39')){labTune39();return}
 if(b.hasAttribute('data-lab-dismantle39')){labDismantle39(b.dataset.labDismantle39);return}
 if(b.hasAttribute('data-lab-protect39')){labProtect39(b.dataset.labProtect39);return}
 if(b.hasAttribute('data-lab-stock-preview39')&&labContext39()&&bunkerIIStatus37().anomalyLab>=3){const a=labFreeToken39(b.dataset.labStockPreview39);if(a){openItemDetail={kind:'artifact-stock',id:a.uid};render();}return}
 if(b.hasAttribute('data-lab-reset39')&&labContext39()){labPlan39=null;render();return}
 if(b.hasAttribute('data-lab-catalog39')&&labContext39()&&bunkerIIStatus37().anomalyLab){const name=artifactCatalogName(b.dataset.labCatalog39),d=labDiscoveries39()[name];if(name&&d){openItemDetail={kind:'lab-catalog',snapshot:{name,powerTier:d.power,catalogRecord:true}};render();}return}
 if(b.hasAttribute('data-bunker-power37')){bunkerPowerUpgrade37(Number(b.getAttribute('data-bunker-power37')));return}
 if(b.hasAttribute('data-bunker-upcoming-level')){if(page==='bunker'&&activeBunkerFloor===2){const [id,level]=b.dataset.bunkerUpcomingLevel.split(':');if(bunkerUpcomingSet282(id,Number(level)))render();}return}
 if(b.hasAttribute('data-bunker-floor')){const floor=Number(b.dataset.bunkerFloor);if(floor===1||floor===2){activeBunkerFloor=floor;bunkerViewRemember431();message='';render()}return}if(b.dataset.bunkerRoom&&BUNKER_ROOMS[b.dataset.bunkerRoom]){activeBunkerRoom=b.dataset.bunkerRoom;bunkerViewRemember431();message='';render();document.getElementById('b28-room-detail')?.scrollIntoView({block:'start'});return;}if(b.dataset.roomTestLevel){if(!b.closest('.ashen-281-v8-bunker-lab'))return;const [id,level]=b.dataset.roomTestLevel.split(':');if(!BUNKER_ROOMS[id]||![1,2,3,4,5].includes(Number(level)))return;roomTestSet(id,Number(level));return}if(b.dataset.roomUpgrade){roomUpgrade(b.dataset.roomUpgrade);return}if(b.dataset.roomDowngrade){return}if(b.dataset.action==='hideout-reset'){if(confirm('Przywrócić początkowe wyposażenie i oświetlenie kryjówki?')){state.hideout=hideoutDefault();message='Przywrócono podstawowy wygląd schronu.';save();render()}return}if(b.dataset.page){if(!state.created||state.storyOrigin&&!state.storyIntroSeen||!tutorialPageAllowed(b.dataset.page))return;arenaReportOpen=null;ashenTourDeferred=null;setPage(b.dataset.page);if(b.dataset.workshopSelect)workshopUid=b.dataset.workshopSelect;message='';render();
 if(page==='expeditions')void window.ASHEN_EXPEDITIONS?.refresh?.();
 if(page==='clans')void window.ASHEN_CLANS?.refresh?.();
 if(page==='messages'||page==='pvp')void window.ASHEN_ONLINE?.refresh?.();
 if(page==='players')void window.ASHEN_PLAYERS?.refresh?.();
 return}if(b.dataset.action==='story-archive-open'){if(!state.storyIntroSeen)return;ashenComicFirstShownAt=0;ashenChronicleComicStep=0;render();return}if(b.dataset.action==='story-archive-next'){if(ashenChronicleComicStep!==null&&ashenComicFirstShownAt&&Date.now()-ashenComicFirstShownAt>=ASHEN_COMIC_MIN_READ_MS){ashenChronicleComicStep=1;render()}return}if(b.dataset.action==='story-archive-close'){ashenChronicleComicStep=null;render();return}if(b.dataset.action==='story-intro-prev'){if(!state.created||state.storyIntroSeen&&ashenChronicleComicStep===null)return;if(ashenChronicleComicStep!==null)ashenChronicleComicStep=0;else{state.storyIntroStep=0;save()}render();return}if(b.dataset.action==='story-intro-next'){if(!state.created||state.storyIntroSeen||!state.storyOrigin||Number(state.storyIntroStep)!==0||!ashenComicFirstShownAt||Date.now()-ashenComicFirstShownAt<ASHEN_COMIC_MIN_READ_MS)return;state.storyIntroStep=1;save();render();return}if(b.dataset.action==='story-intro-dismiss'){if(!state.created||Number(state.storyIntroStep)!==1)return;state.storyIntroSeen=true;state.storyIntroStep=0;ashenTourDeferred=null;setPage('character');save();render();return}if(b.dataset.action==='create'){let n=$('hero-name')?.value.trim();if(!n||n.length<2||n.length>24){message='Podaj imię od 2 do 24 znaków.';render();return}state.name=n;state.gender=normalizeGender(state.gender);state.origin=normalizeOrigin(state.origin);state.storyOrigin=normalizeStoryOrigin(state.storyOrigin);if(!state.storyOrigin){message='Wybierz pochodzenie postaci.';render();return}state.created=true;state.storyIntroSeen=false;state.storyIntroStep=0;state.tutorial={step:'character',basicFinished:false,fullUnlocked:false,openCombat:false,guides:{}};let bonus=origins[state.origin]?.bonus||{};for(const [k,v] of Object.entries(bonus))state.attrs[k]+=v;message='Witaj na Pustkowiach, '+n+'!';setPage('character');save();render();return}if(b.hasAttribute('data-workshop-help-open')){workshopHelpOpen=true;render();return}if(b.hasAttribute('data-workshop-help-close')){workshopHelpOpen=false;render();return}if(b.hasAttribute('data-workshop-bunker')){bunkerTestExit30();activeBunkerFloor=1;activeBunkerRoom='workshop';bunkerViewRemember431();setPage('bunker');render();return}if(b.dataset.workshopSelect){workshopUid=b.dataset.workshopSelect;if(page==='workshop'){workshopApplyFilters();}else{workshopFilter={query:'',category:'all',rarity:'all',upgrade:'all',equipped:'all',afford:'all'};setPage('workshop');render();}return}if(b.dataset.workshopUpgrade){applyUpgrade(b.dataset.workshopUpgrade,b.dataset.workshopTarget??null);return}if(b.dataset.action==='workshop-test'){grantWorkshopTest();return}if(b.dataset.action==='faction-test-pack'){grantFactionTestPack();return}if(b.dataset.attr){showAttributeConfirm(b.dataset.attr);return}if(b.dataset.mission){routeUiSync411();const n=b.hasAttribute('data-mission-repeat')||!routeCanRepeat411()?1:routeCount48(b.dataset.mission);if(missionStart411(Array(n).fill(b.dataset.mission))&&b.hasAttribute('data-mission-repeat'))document.querySelector('.mission-active-strip')?.scrollIntoView({block:'center'});return}if(b.dataset.lock){const inst=instance(b.dataset.lock);if(inst){if(armoryPending42(inst)){message='Najpierw zakończ adaptację w Zbrojowni.';render();return;}inst.locked=!inst.locked;message=inst.locked?'Przedmiot zabezpieczony.':'Zdjęto zabezpieczenie.';save();render()}return}



if(b.dataset.action==='bulk-rarity-select'){selectBulkByRarity(document.getElementById('ashen-v41-rarity')?.value);return}
if(b.dataset.action==='bulk-show-selected'){inventoryShowSelected();return}
if(b.dataset.invPage){
 inventoryPage+=Number(b.dataset.invPage);render();
 const top=document.querySelector('.v8-inv-pages');
 top?.scrollIntoView({block:'start'});
 top?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});return
}
if(b.dataset.action==='bulk-visible'){const arr=bulkEligibleVisible(invFilter);if(arr.length&&arr.every(x=>bulkSelected.has(x.uid)))arr.forEach(x=>bulkSelected.delete(x.uid));else arr.forEach(x=>bulkSelected.add(x.uid));finishSelection219();return}
if(b.dataset.action==='bulk-filtered'){
 for(const x of state.inventory)if(eligibleForBulk(x)&&inventoryMatchesFilter(x,invFilter)&&inventoryMatchesStatus(x)&&matchesInventoryCriteria(x))bulkSelected.add(x.uid);
 render();return
}
if(b.dataset.action==='bulk-all'){state.inventory.filter(eligibleForBulk).forEach(x=>bulkSelected.add(x.uid));render();return}
if(b.dataset.action==='bulk-clear'){bulkSelected.clear();finishSelection219();return}
if(b.dataset.action==='bulk-sell'){disposeBulk('sell');return}
if(b.dataset.action==='bulk-salvage'){disposeBulk('salvage');return}
if(b.dataset.sale){disposeItem(b.dataset.sale,'sell');return}
if(b.dataset.salvage){disposeItem(b.dataset.salvage,'salvage');return}
if(b.hasAttribute('data-preset-rename')||b.hasAttribute('data-preset-save')||b.hasAttribute('data-preset-load')||b.hasAttribute('data-preset-clear')){
 try{
  const action=b.hasAttribute('data-preset-rename')?'rename':b.hasAttribute('data-preset-save')?'save':b.hasAttribute('data-preset-load')?'load':'clear';
  const i=Number(b.getAttribute('data-preset-'+action));
  if(!Number.isInteger(i)||i<0||i>=EQUIPMENT_PRESET_COUNT)throw Error('Nieprawidłowy numer zestawu.');
  if(action==='rename')equipmentPresetRename(i);else if(action==='save')equipmentPresetSave(i);else if(action==='load')equipmentPresetLoad(i);else equipmentPresetClear(i);
 }catch(err){message=err.message;render()}return;
}
if(b.hasAttribute('data-storage-artifacts31')){storageOpenArtifacts31();return}
if(b.dataset.inventoryStatusReset!==undefined){invGroup=invFilter=inventoryQuality=inventoryFamily='all';inventorySearchQuery='';inventoryStatusFilter='all';inventoryPreSelectionView=null;render();return}if(b.dataset.invGroup){const groups={all:'all',sockets:'socketed',weapons:'weapons-all',clothing:'clothing-all',accessories:'accessories-all',artifacts:'artifacts-all'};if(Object.prototype.hasOwnProperty.call(groups,b.dataset.invGroup)){invGroup=b.dataset.invGroup;invFilter=groups[invGroup];inventoryFamily='all';
 if(invGroup==='artifacts'){
  inventoryQuality='all';
  if(!['all','equipped','unequipped'].includes(inventoryStatusFilter)){inventoryStatusFilter='all';inventoryPreSelectionView=null;}
 }
 render()}return}if(b.dataset.filter){invFilter=b.dataset.filter;render();return}if(b.dataset.inspect){selectedUid=b.dataset.inspect;render();return}if(b.dataset.action==='close-inspect'){selectedUid=null;render();return}if(b.dataset.unequip){if(zone255EquipmentLocked()){message='Nie możesz zmieniać ekwipunku podczas wyprawy lub historii Strefy Anomalii.';render();return}let slot=b.dataset.unequip;if(slot in state.equip){state.equip[slot]=null;openItemDetail=null;message='Zdjęto przedmiot.';save();render()}return}
if(b.dataset.equip!==undefined){
 if(zone255EquipmentLocked()){message='Nie możesz zmieniać ekwipunku podczas wyprawy lub historii Strefy Anomalii.';render();return}
 // W razie niezgodnego przedmiotu nie kończymy bez wyjaśnienia.
 const inst=instance(b.dataset.equip),obj=def(inst);
 if(!inst||!obj||obj.slot==='material'){
  message='Nie można założyć tego przedmiotu: nie znaleziono go w ekwipunku lub jego typ nie ma slotu. Odśwież widok ekwipunku.';
  render();return;
 }
 const slot=obj.slot==='hand1'?(b.dataset.hand==='left'?'left':'right'):obj.slot==='hand2'?'right':obj.slot==='extra'?(['extra','extra2','extra3'].includes(b.dataset.extraSlot)?b.dataset.extraSlot:['extra','extra2','extra3'].find(s=>!state.equip[s])||'extra'):obj.slot;
 const next=itemEquipAfter(inst,slot);
 if(!next){message='Nie można założyć przedmiotu w slocie: '+slotName(slot)+'.';render();return;}
 const previous={...state.equip};
 try{
  state.equip=next;
  const equippedName=statsOf(inst)?.name||obj.name;
  // Natychmiast sprawdzamy obliczenia, żeby błąd nie uszkodził interfejsu.
  pveCombatSummary();
  openItemDetail=null;message='Założono: '+equippedName;
  save();render();
 }catch(err){
  state.equip=previous;
  console.error('[ASHEN] Błąd zakładania przedmiotu',err);
  message='Nie udało się założyć przedmiotu: '+(err?.message||'nieznany błąd')+'. Zmiany wyposażenia cofnięto.';
  try{render()}catch(renderErr){console.error('[ASHEN] Błąd odświeżania ekwipunku',renderErr);alert(message)}
 }
 return;
}if(b.dataset.action==='heal'){if(state.scrap>=20&&state.hp<maxHp()){state.scrap-=20;message='Zdrowie przywrócone.';save();render()}return}if(b.dataset.action==='import'){$('ashen-import-file')?.click();return}if(b.dataset.action==='restore-backup'){restoreSaveBackup();return}if(b.dataset.action==='reset'){if(confirm('Rozpocząć nową grę? Bieżący postęp zostanie zastąpiony, ale zapiszemy jego kopię w tej przeglądarce.')){try{backupCurrentAndReplace(fresh());location.reload()}catch(err){message=err.message;render()}}return}if(b.dataset.action==='export'){exportSave();return}if(b.dataset.action==='export-storage-audit'){exportStorageAudit();return}}
document.addEventListener('toggle',e=>{
 const t=e.target;
 // Ignore toggle events from discarded nodes during innerHTML replacement.
 if(!t?.isConnected)return;
 if(t.id==='ashen-set-planner')setPlannerOpen=t.open;
 if(t.id==='ashen-set-v05-design'){setDesignOpen=t.open;saveSetDesignOpen()}
 if(t.id==='ashen-set-v05-catalog'){setDesignCatalogOpen=t.open;saveSetDesignOpen()}
},true);
document.addEventListener('change',e=>{
 const t=e.target;if(!t?.dataset?.setPlanner)return;
 const typ=t.dataset.setPlanner;
 if(typ==='quality')setPlanner.quality=Math.max(0,Math.min(4,Number(t.value)||0));
 else if(['clothing','accessories'].includes(typ)){
  const idx=Number(t.dataset.setSlot);if(Number.isInteger(idx)&&idx>=0&&idx<setPlanner[typ].length)setPlanner[typ][idx]=t.value;
 }
 saveSetPlan();updateSetPlannerDisplay();
});
document.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-set-preset]');if(!button)return;
 const preset=button.dataset.setPreset;const d=defaultSetPlan();
 if(preset==='full')setPlanner.clothing=Array(6).fill('armor_warden');
 else if(preset==='mixed')setPlanner.clothing=d.clothing.slice();
 else if(preset==='partial')setPlanner.clothing=['armor_warden','armor_warden','armor_warden','armor_warden','armor_nomad','armor_nomad'];
 else if(preset==='clear'){setPlanner.clothing=Array(6).fill('none');setPlanner.accessories=Array(3).fill('none')}
 saveSetPlan();setPlannerOpen=true;render();
});
document.addEventListener('input',e=>{
 if(e.target?.id!=='ashen-armory-query423'||page!=='bunker')return;
 armoryUiSync42();armoryFilters423.query=e.target.value;armoryPage42=0;armorySelected42=null;armoryRefresh423();
});
document.addEventListener('change',e=>{
 const k=e.target?.dataset?.armoryFilter423;
 if(page!=='bunker'||!['scope','type','quality','prefix','suffix'].includes(k))return;
 armoryUiSync42();armoryFilters423[k]=e.target.value;armoryPage42=0;armorySelected42=null;armoryRefresh423();
});
document.addEventListener('change',e=>{if(e.target?.hasAttribute('data-lab-sim39')){labAssign39(Number(e.target.dataset.labSim39),e.target.value);render();return}if(e.target?.id==='ashen-v41-rarity'){if(['0','1','2','3'].includes(e.target.value))bulkRarityThreshold=e.target.value;return}if(e.target.closest?.('.weapon-lab-config')){weaponLabReadControls();return}if(['kind216','family216','quality216'].includes(e.target.id)){
 const {id,value}=e.target;
 if(id==='kind216')invFilter=value;
 if(id==='family216')inventoryFamily=value;
 if(id==='quality216')inventoryQuality=value;
 render();document.getElementById(id)?.focus({preventScroll:true});return;
}if(e.target.dataset.inventoryStatus!==undefined){const valid=['all','available','equipped','unequipped','locked','presets','selected'];if(valid.includes(e.target.value)){if(e.target.value==='selected'){if(inventoryStatusFilter!=='selected')inventoryShowSelected();}else{inventoryStatusFilter=e.target.value;inventoryPreSelectionView=null;render();}}return}if(e.target.dataset.inventorySort!==undefined){if(INVENTORY_SORTS.some(([id])=>id===e.target.value)){state.inventorySort=e.target.value;save();render()}return}if(e.target.id==='ashen-import-file'){const file=e.target.files?.[0];if(file)importSaveFile(file);return}if(e.target.dataset.bulkUid){
 const uid=e.target.dataset.bulkUid,inst=instance(uid);
 const before=e.target.getBoundingClientRect().top,first=!bulkSelected.size;
 if(e.target.checked&&eligibleForBulk(inst))bulkSelected.add(uid);else bulkSelected.delete(uid);
 finishSelection219();
 const panel=document.querySelector('.bulk219');
 if(panel&&first&&bulkSelected.size)panel.open=true;
 const input=document.querySelector('[data-bulk-uid="'+CSS.escape(uid)+'"]');
 if(input){
  input.focus({preventScroll:true});
  window.scrollBy({top:input.getBoundingClientRect().top-before,behavior:'instant'});
 }
 return
}if(e.target.name==='dominantHand'){state.dominantHand=e.target.value;return}if(e.target.name==='gender'&&['male','female'].includes(e.target.value)){let n=$('hero-name')?.value;state.gender=e.target.value;render();if(n)$('hero-name').value=n;return}if(e.target.name==='storyOrigin'&&storyOrigins[e.target.value]){let n=$('hero-name')?.value;state.storyOrigin=e.target.value;render();if(n)$('hero-name').value=n;return}if(e.target.name==='origin'&&origins[e.target.value]){let n=$('hero-name')?.value;state.origin=e.target.value;render();if(n)$('hero-name').value=n}});window.ASHEN_FORCE_RENDER=render;
// Background cloud-save completion must not rebuild inventory or an open item dialog.
// Local actions and actual mission completion still use the normal render path.
window.ASHEN_RENDER_AFTER_AUTOSAVE=()=>{
 if(page==='inventory'||openItemDetail)return;
 render();
};
window.ASHEN_OPEN_PLAYER=id=>{if(!state.created)return;void window.ASHEN_PLAYERS?.open?.(id)};
window.ASHEN_OPEN_EXPEDITION_REPORT=id=>{if(!state.created)return;setPage('expeditions');render();void window.ASHEN_EXPEDITIONS?.openReport?.(id)};
document.addEventListener('click',e=>{const summary=e.target.closest?.('.weapon-lab > summary');if(summary){weaponLabOpen=!summary.parentElement.open;weaponLabSave()}},true);
// V28: click-based preset previews, including touch and keyboard. Do not change equipment on preview.
document.addEventListener('click',event=>{
 if(openItemDetail||event.target.closest?.('.preset212-info'))return;
 clearPresetPeek();
 const opener=event.target.closest?.('[data-preset-preview]');
 const closer=event.target.closest?.('[data-preset-preview-close]');
 const tile=event.target.closest?.('.ashen-preset-tile');
 if(!opener&&!closer&&!tile&&ashenPresetOpenIndex===null)return;
 if(opener){
  const i=Number(opener.dataset.presetPreview);
  ashenPresetOpenIndex=ashenPresetOpenIndex===i?null:i;
 }else if(closer||!tile){ashenPresetOpenIndex=null;}
 document.querySelectorAll('.ashen-preset-tile').forEach((el,i)=>{
  const opened=ashenPresetOpenIndex===i;
  el.classList.toggle('is-open',opened);
  el.querySelector('.ashen-preset-trigger')?.setAttribute('aria-expanded',String(opened));
  if(opened&&opener){const panel=el.querySelector('.ashen-preset-popover');if(panel)panel.scrollTop=0;}
 });
 if(opener&&ashenPresetOpenIndex!==null)positionPresetPreview();
 if(closer)tile?.querySelector('.ashen-preset-trigger')?.focus({preventScroll:true});
},true);
let presetPeekTimer;
function clearPresetPeek(){
 clearTimeout(presetPeekTimer);
 const peek=document.querySelector('.ashen-preset-tile.is-peeking');
 if(!peek)return;
 peek.classList.remove('is-peeking');
 peek.querySelector('.ashen-preset-popover').removeAttribute('inert');
}
function positionPresetPreview(){
 const panel=document.querySelector('.ashen-preset-tile:is(.is-open,.is-peeking)>.ashen-preset-popover');
 if(!panel)return;
 const grid=panel.closest('.ashen-presets-grid').getBoundingClientRect();
 const edge=10,view=document.documentElement.clientWidth,height=window.innerHeight;
 const width=Math.min(grid.width,view-2*edge);
 const left=Math.max(edge,Math.min(grid.left,view-width-edge));
 panel.style.setProperty('--peek-width',width+'px');
 panel.style.setProperty('--peek-x',left+'px');
 const h=panel.offsetHeight;
 const top=grid.bottom+8+h<=height-edge?grid.bottom+8:
  grid.top-8-h>=edge?grid.top-8-h:(height-h)/2;
 panel.style.setProperty('--peek-y',Math.max(edge,top)+'px');
}
document.addEventListener('pointerover',event=>{
 const btn=event.target.closest?.('[data-preset-preview]');
 if(!btn||btn.contains(event.relatedTarget)||event.pointerType!=='mouse'||openItemDetail||ashenPresetOpenIndex!==null)return;
 clearPresetPeek();
 presetPeekTimer=setTimeout(()=>{
  if(!btn.isConnected||!btn.matches(':hover')||openItemDetail||ashenPresetOpenIndex!==null)return;
  const tile=btn.closest('.ashen-preset-tile'),panel=tile.querySelector('.ashen-preset-popover');
  panel.setAttribute('inert','');
  tile.classList.add('is-peeking');
  panel.scrollTop=0;
  positionPresetPreview();
 },140);
});
document.addEventListener('pointerout',event=>{
 const btn=event.target.closest?.('[data-preset-preview]');
 if(btn&&!btn.contains(event.relatedTarget))clearPresetPeek();
});
window.addEventListener('blur',clearPresetPeek);
window.addEventListener('resize',positionPresetPreview);
window.addEventListener('scroll',()=>{
 if(ashenPresetOpenIndex===null)clearPresetPeek();
},{passive:true});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||openItemDetail)return;
 clearPresetPeek();
 if(ashenPresetOpenIndex===null)return;
 const index=ashenPresetOpenIndex;ashenPresetOpenIndex=null;
 document.querySelectorAll('.ashen-preset-tile').forEach(el=>{el.classList.remove('is-open');el.querySelector('.ashen-preset-trigger')?.setAttribute('aria-expanded','false')});
 document.querySelectorAll('.ashen-preset-trigger')[index]?.focus({preventScroll:true});
});
document.addEventListener('click',act);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&arenaReportOpen!==null){arenaReportOpen=null;render();showStoryPending()} });if(!state.created)setPage('character');render();setInterval(()=>{bunkerHydroRefresh38();updateZoneResonator();let prev=state.mission?.id;sync();if(prev&&!state.mission){if(page!=='missions')message='Wyprawa zakończona. Raport i znaleziska czekają w zakładce Wyprawy.';render();}else{let c=$('countdown');if(c&&state.mission)c.textContent=Math.max(0,Math.ceil((state.mission.ends-Date.now())/1000))+' s';let stage=$('mission-stage411');if(stage&&state.mission)stage.textContent=missionStageLabel411(state.mission);let label=$('mission-status471');if(label&&state.mission)label.textContent=missionFailure471(state.mission)?'ROZLICZENIE WSTRZYMANE':Date.now()>=state.mission.ends?'ROZLICZANIE WYPRAWY':'⌛ TRWA WYPRAWA';let status=$('mission-failure471-live');if(status){const html=state.mission?missionFailureHtml471(state.mission):'';if(status.dataset.status471!==html){status.innerHTML=html;status.dataset.status471=html;}}let f=$('mission-progress-fill');if(f&&state.mission){const loc=locations.find(l=>l.id===state.mission.id)||locations[0];const duration=state.mission.durationMs||travelSeconds(loc)*1000;f.style.width=Math.max(0,Math.min(100,100*(1-(state.mission.ends-Date.now())/duration)))+'%'}}},1000);
// Build 281 V60: actual tooltip dimensions, viewport-aware vertical placement,
// and touch/focus parity. Only presentation changes; no state/save mutations.
function positionPremiumTooltip(target){
 const icon=target?.closest?.('.ashen-mod-icon, .ashen-socket-symbol.filled');if(!icon)return;
 const tip=icon.querySelector('.ashen-mod-tooltip');if(!tip)return;
 const rect=icon.getBoundingClientRect();
 const box=tip.getBoundingClientRect();
 const gap=10,edge=12;
 const width=Math.min(box.width||320,Math.max(100,window.innerWidth-edge*2));
 const height=Math.min(box.height||120,Math.max(100,window.innerHeight-edge*2));
 const x=Math.max(edge+width/2,Math.min(window.innerWidth-edge-width/2,rect.left+rect.width/2));
 const spaceAbove=rect.top-gap-edge,spaceBelow=window.innerHeight-rect.bottom-gap-edge;
 const above=spaceAbove>=height||(spaceAbove>=spaceBelow&&spaceBelow<height);
 const top=above?Math.max(edge+height,Math.min(window.innerHeight-edge,rect.top-gap)):Math.min(window.innerHeight-edge-height,Math.max(edge,rect.bottom+gap));
 tip.style.setProperty('--ashen-tip-x',`${Math.round(x)}px`);
 tip.style.setProperty('--ashen-tip-y',`${Math.round(top)}px`);
 tip.style.setProperty('--ashen-tip-side',above?'translate(-50%,-100%)':'translate(-50%,0)');
}
document.addEventListener('mouseover',e=>positionPremiumTooltip(e.target));
document.addEventListener('focusin',e=>positionPremiumTooltip(e.target));
// A tap on a modifier shows its description; another tap outside dismisses it.
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 const icon=e.target.closest?.('.ashen-mod-icon, .ashen-socket-symbol.filled');
 if(icon){icon.focus({preventScroll:true});positionPremiumTooltip(icon)}
 else if(document.activeElement?.matches?.('.ashen-mod-icon, .ashen-socket-symbol.filled'))document.activeElement.blur();
},true);
// Keep visible tooltips anchored after scrolling/resizing (including inside modals).
function repositionActiveModifierTooltip(){
 const focused=document.activeElement?.matches?.('.ashen-mod-icon, .ashen-socket-symbol.filled')?document.activeElement:null;
 const hovered=window.matchMedia('(hover:hover) and (pointer:fine)').matches?document.querySelector('.ashen-mod-icon:hover, .ashen-socket-symbol.filled:hover'):null;
 const active=focused||hovered;
 if(active)positionPremiumTooltip(active);
}
document.addEventListener('scroll',repositionActiveModifierTooltip,true);
window.addEventListener('resize',repositionActiveModifierTooltip);

function closeOwnedPreview(){
 const uid=openItemDetail?.id;
 openItemDetail=null;itemCompareSlot=null;render();
 if(ashenPresetOpenIndex!==null&&uid)document.querySelector(`#ashen-preset-preview-${ashenPresetOpenIndex} [data-item-open="${CSS.escape(String(uid))}"]`)?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openItemDetail)closeOwnedPreview()});

// 281 V2: One accessible description at a time; position in viewport, not under
// the clipped ornate panels. Pure UI: never modifies character save data.
let attrHelpPopup=null;
let attrHelpTrigger=null;
function close281Help(){
 if(attrHelpTrigger?.isConnected){
  attrHelpTrigger.setAttribute('aria-expanded','false');
  attrHelpTrigger.removeAttribute('aria-describedby');
 }
 attrHelpPopup?.remove();attrHelpPopup=null;attrHelpTrigger=null;
}
function position281Help(){
 if(!attrHelpPopup||!attrHelpTrigger?.isConnected){close281Help();return;}
 const r=attrHelpTrigger.getBoundingClientRect();
 const viewport=document.documentElement.clientWidth;
 const margin=viewport>=768?36:14;
 const width=Math.min(560,viewport-2*margin);
 const left=Math.max(margin,Math.min(viewport-width-margin,r.left+r.width/2-width/2));
 attrHelpPopup.style.boxSizing='border-box';
 attrHelpPopup.style.width=width+'px';attrHelpPopup.style.left=left+'px';
 attrHelpPopup.style.top='12px';
 const height=attrHelpPopup.getBoundingClientRect().height;
 let top=r.bottom+12;
 if(top+height>window.innerHeight-12)top=Math.max(12,r.top-height-12);
 attrHelpPopup.style.top=top+'px';
}
function show281Help(trigger){
 if(attrHelpTrigger===trigger)return;
 close281Help();
 const key=trigger?.dataset?.attrHelp;
 const missionHelp=Object.prototype.hasOwnProperty.call(MISSION_HELP22,key)?MISSION_HELP22[key]:null;
 if(!missionHelp&&!Object.prototype.hasOwnProperty.call(ATTRIBUTE_HELP,key))return;
 const popup=document.createElement('div');
 popup.className='ashen-281-help-popover ashen-281-v12-help';
 popup.setAttribute('role','tooltip');popup.id='ashen-281-help-popover';
 const artwork=document.createElement('div');artwork.className='ashen-281-v12-help-art';
 const pic=document.createElement('img');
 pic.src=missionHelp?missionHelp.icon:'./assets/ui-281/icons/'+key+'.webp';
 pic.alt='';pic.setAttribute('aria-hidden','true');pic.decoding='async';
 artwork.appendChild(pic);
 const content=document.createElement('div');content.className='ashen-281-v12-help-copy';
 const kicker=document.createElement('small');kicker.textContent=missionHelp?'WYPRAWY':key==='luck'?'PREMIA WYPRAWOWA':'KARTOTEKA ATRYBUTU';
 const head=document.createElement('strong');head.textContent=missionHelp?missionHelp.title:key==='luck'?'Szczęście':attrNames[key];
 const body=document.createElement('p');body.textContent=missionHelp?missionHelp.text:ATTRIBUTE_HELP[key];
 content.append(kicker,head,body);popup.append(artwork,content);
 document.body.appendChild(popup);
 attrHelpPopup=popup;attrHelpTrigger=trigger;
 trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-describedby',popup.id);
 position281Help();
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest?.('[data-attr-help]');
 if(trigger){e.preventDefault();e.stopPropagation();show281Help(trigger);return;}
 if(attrHelpPopup&&!e.target.closest?.('.ashen-281-help-popover'))close281Help();
},true);
// Hover tylko dla wskaźnika. Dotyk i klawiatura zachowują przyciski.
function attributeHoverTarget(node){
 return node?.closest?.('[data-attr-help]');
}
document.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 const target=attributeHoverTarget(e.target);
 if(!target||target.contains(e.relatedTarget))return;
 show281Help(target);
},true);
document.addEventListener('pointerout',e=>{
 if(e.pointerType==='touch')return;
 const target=attributeHoverTarget(e.target);
 if(target&&target.contains(attrHelpTrigger)&&!target.contains(e.relatedTarget))close281Help();
},true);
document.addEventListener('focusin',e=>{
 if(e.target.matches?.('[data-attr-help]:focus-visible'))show281Help(e.target);
},true);
document.addEventListener('focusout',e=>{
 if(e.target===attrHelpTrigger)close281Help();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close281Help();},true);
window.addEventListener('resize',()=>{if(attrHelpPopup)position281Help()});
window.addEventListener('scroll',()=>{if(attrHelpPopup)close281Help();},{passive:true,capture:true});
// Recompute SVG endpoints using real card geometry. This deliberately does not
// hardcode a canvas image or percentage-positioned ornamental lines.
let branches281Pending=false;
function update281Branches(){
 const map=document.querySelector('.ashen-281-attribute-map');
 if(!map)return;
 const svg=map.querySelector('.ashen-281-branches'),hub=map.querySelector('.ashen-281-hub');
 if(!svg||!hub)return;
 const container=map.getBoundingClientRect(),mid=hub.getBoundingClientRect();
 if(!container.width||!container.height)return;
 const x0=mid.left-container.left+mid.width/2,y0=mid.top-container.top+mid.height/2;
 svg.setAttribute('viewBox',`0 0 ${container.width} ${container.height}`);
 for(let i=1;i<=6;i++){
  const card=map.querySelector('.ashen-281-node-'+i);
  if(!card)continue;
  const pathParts=['shadow','tube','rail','halo','core'];
  const paths=pathParts.map(t=>svg.querySelector(`[data-branch-${t}="${i}"]`));
  const bolt=svg.querySelector(`[data-branch-bolt="${i}"]`),rivet=svg.querySelector(`[data-branch-rivet="${i}"]`);
  if(paths.some(p=>!p)||!bolt||!rivet)continue;
  const rect=card.getBoundingClientRect();
  const cy=rect.top-container.top+rect.height/2;
  const left=i%2===1,side=left?-1:1;
  // The actual card edge is always the terminal anchor. No guessed percentages.
  const ex=left?rect.right-container.left:rect.left-container.left;
  const ey=cy;
  const r=mid.width*.46;
  const deltaY=ey-y0;
  const hubY=y0+Math.max(-r*.64,Math.min(r*.64,deltaY*.38));
  const startx=x0+side*Math.sqrt(Math.max(0,r*r-(hubY-y0)*(hubY-y0)));
  // Mechanical elbows: leave the central medallion radially, then bend into
  // the exact midpoint of the panel. Stable even if columns resize.
  const available=Math.abs(ex-startx);
  const bendA=startx+side*Math.min(available*.44,38);
  const bendB=ex-side*Math.min(available*.32,24);
  const d=available<35
   ?`M ${startx.toFixed(1)} ${hubY.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`
   :`M ${startx.toFixed(1)} ${hubY.toFixed(1)} L ${bendA.toFixed(1)} ${hubY.toFixed(1)} L ${bendB.toFixed(1)} ${ey.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  paths.forEach(p=>p.setAttribute('d',d));
  bolt.setAttribute('cx',ex.toFixed(1));bolt.setAttribute('cy',ey.toFixed(1));
  rivet.setAttribute('cx',ex.toFixed(1));rivet.setAttribute('cy',ey.toFixed(1));
 }
}
function schedule281Branches(){
 if(branches281Pending)return;branches281Pending=true;
 requestAnimationFrame(()=>{branches281Pending=false;update281Branches();});
}
// DOM app is rerendered as a unit during navigation and character updates.
const attr281Observer=new MutationObserver(records=>{
 if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.ashen-281-attribute-map')||n.querySelector?.('.ashen-281-attribute-map'))))){close281Help();schedule281Branches();}
});
attr281Observer.observe(document.body,{childList:true,subtree:true});
window.addEventListener('resize',()=>{close281Help();schedule281Branches();},{passive:true});
schedule281Branches();
setTimeout(showStoryPending,0);

})();
