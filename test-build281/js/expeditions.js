/* ASHEN v0.3.6.2 — odznaki bossów i unikatowe łupy.
 * Wymaga 005_clans.sql i 006_clan_expeditions.sql.
 * Dla aktualizacji z v0.2.9.x uruchom także 007_expedition_tactics_and_boss_art.sql.
 */
(()=>{'use strict';
let state=null,loading=false,busy=false,error='',info='',lastIdentity='',requests=0;
let openedReportId=null,openedReport=null,reportLoading=false,rewards=[],badges=[],baseState=null;
// V157: rozstrzygniecie wyprawy o pelnej godzinie; blokada ekwipunku
// tylko przez ostatnie 5 minut. Zegar liczony na nowo przy kazdym odczycie,
// bez zamrazania wyposazenia na etapie zaproszenia czy organizowania.
let equipmentLockCache={identity:'',expeditions:[],checkedAt:0,stale:false};
function rememberEquipmentLock(fresh){
 const id=identity(),uid=user();
 const expeditions=(Array.isArray(fresh?.active_expeditions)?fresh.active_expeditions:[])
  .filter(ex=>Array.isArray(ex.participants)&&ex.participants.some(p=>String(p.user_id)===String(uid)))
  .map(ex=>({id:Number(ex.id),startsAt:Date.parse(ex.starts_at),organizer:String(ex.created_by)===String(uid)}))
  .filter(ex=>Number.isSafeInteger(ex.id)&&ex.id>0&&Number.isFinite(ex.startsAt));
 equipmentLockCache={identity:id,expeditions,checkedAt:Date.now(),stale:false};
}
function equipmentLock(){
 if(!active()||equipmentLockCache.identity!==identity())return {locked:false,ids:[],pending:[],checkedAt:null,stale:false};
 const now=Date.now(),pending=equipmentLockCache.expeditions,
  locked=pending.filter(ex=>now>=ex.startsAt-5*60*1000),
  next=pending.filter(ex=>now<ex.startsAt-5*60*1000).sort((a,b)=>a.startsAt-b.startsAt)[0];
 return {locked:locked.length>0,ids:locked.map(ex=>ex.id),pending,
  nextLockAt:next?next.startsAt-5*60*1000:null,
  checkedAt:equipmentLockCache.checkedAt,stale:equipmentLockCache.stale};
}

const cloud=()=>window.ASHEN_CLOUD;
const client=()=>cloud()?.getClient();
const user=()=>cloud()?.getSession()?.user?.id;
const active=()=>Boolean(client()&&user());
const identity=()=>[cloud()?.getProjectUrl(),user()].join('|');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const redraw=()=>window.ASHEN_FORCE_RENDER?.();
const setError=e=>{error=String(e?.message||e||'Nieznany błąd').slice(0,250);info=''};
const roleName=r=>({leader:'Lider',officer:'Oficer',member:'Członek'})[r]||r;
const fmt=v=>v?new Date(v).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'}):'—';
let act12=1,selectedBoss27=null,bossFilter30="all";
let history271=null,historyLoading271=false,historyOpen271=false,historyRequest271=0;
const historyDefaults271=()=>({act:0,boss:0,outcome:'all',scope:'all',page:0});
let historyFilter271=historyDefaults271();
function resetHistory271(){historyRequest271++;history271=null;historyLoading271=false;historyOpen271=false;historyFilter271=historyDefaults271()}
async function fetchHistory271(render=true){
 const seq=++historyRequest271,account=identity(),clan=state?.clan?.id;
 if(!state?.clan){history271=null;historyLoading271=false;return}
 historyLoading271=true;if(render)redraw();
 const f={...historyFilter271};
 try{
  const result=await rpc('ashen_expedition_history_v271',{p_act:f.act,p_boss:f.boss,p_outcome:f.outcome,p_scope:f.scope,p_page:f.page});
  if(!result||!Array.isArray(result.rows)||!Number.isFinite(Number(result.total)))throw Error('Brak archiwum');
  if(seq===historyRequest271&&account===identity()&&clan===state?.clan?.id){history271=result;historyFilter271.page=Number(result.page)||0}
 }catch(e){if(seq===historyRequest271&&account===identity()){history271=null;historyFilter271=historyDefaults271()}}
 finally{if(seq===historyRequest271&&account===identity()){historyLoading271=false;if(render)redraw()}}
}
function outcome271(r){return ['victory','defeat','draw'].includes(r.outcome)?r.outcome:r.victory===true?'victory':'unknown'}
const outcomeLabels271={victory:'Zwycięstwo',defeat:'Porażka',draw:'Remis',unknown:'Wynik nieustalony'};
function bossRecord271(id){
 if(!history271)return '';
 const b=history271.by_boss?.[id]||{};
 return `<div class="ex271-record"><strong>Bilans frakcji · ${Number(b.attempts)||0} ekspedycji</strong><span class="good">Wygrane ${Number(b.wins)||0}</span><span class="bad">Porażki ${Number(b.defeats)||0}</span><span>Remisy ${Number(b.draws)||0}</span>${Number(b.unknown)?`<span>Nieustalone ${Number(b.unknown)}</span>`:''}</div>`;
}
// V30: verified against ashen_expedition_award_victory, 2026-12-30; presentation only.
function bossLoot30(id){
 const data={
  1:[45,45,12,['Tasak z pustkowi','Kamizelka z płytami','Pistolet M-9'],['Tasak Rzeźnika','Hak Rozpruwacza','Płyta ze Złomowiska']],
  2:[80,90,22,['Strzelba pustkowi','Kombinezon skażeniowy','Maska filtracyjna'],['Zatruty Kieł Pożeracza','Skóra Skażonego Łowcy','Oko z Głębin']],
  3:[125,140,36,['Młot złomiarza','Karabin szabrownika','Pancerz oddziałów porządkowych'],['Gwoździarka Mechanika','Pancerz Braci Rdzy','Karabin Ostatniego Brata']]
 };
 const [xp,credits,scrap,normal,unique]=data[id]||[150,160,40,['Młot złomiarza','Karabin szabrownika','Pancerz oddziałów porządkowych'],[]];
 return `<details class="ex30-loot"><summary>Możliwe nagrody</summary><p>Podstawowa pula drużyny: ${xp} PD · ${credits} kredytów · ${scrap} złomu. Dzielona między uczestników; dodatkowa premia za pierwsze zwycięstwo.</p><p>Losowany przedmiot otrzymuje wyłącznie organizator: ${normal.map(esc).join(' · ')}.</p>${unique.length?`<p>Możliwe unikaty: ${unique.map(esc).join(' · ')}.</p>`:''}</details>`;
}
function historyMarkup271(reports,bosses,wins,progress){
 const f=historyFilter271,ready=!!history271,rows=ready?history271.rows:reports.slice(f.page*10,f.page*10+10),count=ready?Number(history271.filtered):reports.length;
 const page=ready?Number(history271.page):f.page,pages=Math.max(1,Math.ceil(count/10));
 const opt=(value,label,current)=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(label)}</option>`;
 const available=bosses.filter(b=>Number(b.id)<=Number(progress.highest_unlocked||3)&&Math.ceil(Number(b.id)/6)<=2);
 return `<details class="panel expedition-panel expedition-reports-collapsible ex271-history" ${historyOpen271?'open':''}><summary class="expedition-reports-toggle"><strong>Raporty ekspedycji</strong><span class="tag">${ready?`Wszystkie: ${history271.total}`:`Ostatnie: ${reports.length}`} · Pokonane bossy: ${wins.size}</span></summary><div class="expedition-reports-body">
 ${ready?`<div class="ex271-filters"><label>Akt<select data-history271="act">${opt(0,'Wszystkie akty',f.act)}${[1,2].filter(a=>available.some(b=>Math.ceil(Number(b.id)/6)===a)).map(a=>opt(a,'Akt '+roman27(a),f.act)).join('')}</select></label><label>Boss<select data-history271="boss">${opt(0,'Wszyscy bossowie',f.boss)}${available.filter(b=>!f.act||Math.ceil(Number(b.id)/6)===f.act).map(b=>opt(b.id,b.name,f.boss)).join('')}</select></label><label>Wynik<select data-history271="outcome">${opt('all','Wszystkie wyniki',f.outcome)}${Object.entries(outcomeLabels271).map(([v,l])=>opt(v,l,f.outcome)).join('')}</select></label><label>Udział<select data-history271="scope">${opt('all','Cała frakcja',f.scope)}${opt('mine','Mój udział',f.scope)}${opt('other','Bez mojego udziału',f.scope)}</select></label><button data-history-reset30>Wyczyść filtry</button></div><p class="small muted">Wyniki: ${count} / ${history271.total} · Pełny raport dostępny uczestnikom danej ekspedycji.</p>`:`<p class="small muted">${historyLoading271?'Pobieranie pełnej historii…':'Pełna historia niedostępna. Poniżej ostatnie raporty; odśwież, aby ponowić próbę.'}</p>`}
 ${historyLoading271?'<p role="status" class="muted">Wczytywanie…</p>':rows.length?`<div class="ex271-history-list">${rows.map(r=>{
 const o=outcome271(r),mine=r.mine===true,b=bosses.find(b=>Number(b.id)===Number(r.boss_id)||b.name===r.boss_name);
 return `<article class="ex271-history-row">${bossImage(bossCardPortraitFile(b,r.boss_id),r.boss_name,'ex271-history-art')}<div class="ex271-history-name"><strong>${esc(r.boss_name||'Boss')}</strong><small>${esc(r.location||'')}</small></div><div class="ex271-history-result"><strong class="${o==='victory'?'good':o==='defeat'?'bad':''}">${outcomeLabels271[o]}</strong><small>${ready?(mine?'Twój udział':'Bez Twojego udziału')+(Number.isInteger(Number(r.participants))?' · '+Number(r.participants)+' os.':''):''}</small></div><small class="ex271-history-date">${fmt(r.created_at)}</small>${mine||!ready?`<button data-expedition-open-report="${Number(r.id)}">Zobacz raport</button>`:'<span class="small muted">Dostępny uczestnikom</span>'}</article>`;
 }).join('')}</div>`:'<p class="muted">Brak ekspedycji spełniających filtry.</p>'}
 ${pages>1&&!historyLoading271?`<div class="actions ex271-pages"><button data-history271-page="-1" ${page===0?'disabled':''}>Poprzednia</button><span>${page+1} / ${pages}</span><button data-history271-page="1" ${page>=pages-1?'disabled':''}>Następna</button></div>`:''}</div></details>`;
}
document.addEventListener('toggle',e=>{if(e.target?.matches?.('.ex271-history')&&e.target.isConnected)historyOpen271=e.target.open},true);

const ACT27_NAMES=['Prawo Popiołu','Żelazne Prawo','Nieodkryty akt','Nieodkryty akt','Nieodkryty akt'];
const roman27=n=>['I','II','III','IV','V'][n-1];
const actImage27=n=>`./assets/ui-281/starcia-v242/rozdzial-${n}.webp`;
const wait27=id=>({1:'1 godz.',2:'1 godz. 30 min',3:'2 godz.',4:'2 godz. 30 min',5:'3 godz.',6:'4 godz.'})[id]||(Math.min(480,60+(Number(id)-1)*22)+' min');
const cap27=id=>({1:20,2:35,3:50,4:65,5:80,6:100,7:125,8:145,9:165,10:185,11:210,12:240})[id]||0;
const wins27=progress=>new Set((Array.isArray(progress?.boss_wins)?progress.boss_wins:[]).map(Number).filter(x=>Number.isInteger(x)&&x>=1&&x<=30));

function nonzero(s){return s.split(' · ').filter(x=>!x.startsWith('+0')).join(' · ')||'Brak premii'}
function mini(p){return p.origin?portrait(p):'<span class="v12-initial">'+esc(String(p.name||'?')[0])+'</span>'}
function bonuses(l,ids,paid=[]){
 const v=(key,id)=>Number(l[key]||0)*(key==='clinic'?1:key==='kitchen'?2:1)+(ids.includes(id)?Number(paid.find(x=>x.support===id)?.level??l[key]??0)*(id==='rations'?4:2):0);
 return nonzero(`+${v('kitchen','rations')}% PŻ · +${v('clinic','medical')} pancerza · +${v('workshop','technical')}% obrażeń`)
}
function startAt(id){const minutes=[0,60,90,120,150,180,240][id]||Math.min(480,60+(id-1)*22);return (Math.floor((Date.now()+minutes*60000)/3600000)+1)*3600000}
function updatePrep(d){
 const ids=[...d.querySelectorAll('input:checked')].map(x=>x.value),cost=supportCost(ids),start=startAt(+d.dataset.boss);
 d.dataset.start=start;
 d.querySelector('[data-start27]').textContent=fmt(start);
 d.querySelector('[data-freeze27]').textContent=fmt(start-300000);
 const levels=baseState?.levels||{};
 const paid=ids.map(id=>({support:id,level:Number(levels[SUPPORT_OPTIONS.find(o=>o.id===id)?.building]||0)}));
 d.querySelector('[data-passive27]').textContent=bonuses(levels,[]);
 d.querySelector('[data-paid27]').textContent=bonuses({},ids,paid);
 d.querySelector('[data-combined27]').textContent=bonuses(levels,ids);
 d.querySelector('[data-cost27]').innerHTML=costMarkup27(cost);
 d.querySelector('[data-funds27]').textContent=hasFunds(cost)?'':'Brakuje prywatnych zasobów organizatora.';

 d.querySelector('[data-expedition-create]').disabled=!hasFunds(cost);
}
document.addEventListener('change',e=>{
 const filter=e.target.dataset?.history271;if(filter&&Object.hasOwn(historyFilter271,filter)&&filter!=='page'){
  historyFilter271[filter]=['act','boss'].includes(filter)?Number(e.target.value):e.target.value;
  if(filter==='act')historyFilter271.boss=0;
  historyFilter271.page=0;historyOpen271=true;void fetchHistory271();return;
 }
 const d=e.target.closest('dialog.v12-prep');if(d)updatePrep(d);
 const box=e.target.closest('.expedition-invite');
 if(box){
  const o=box.querySelector('output'),checks=[...box.querySelectorAll('input:checked')];
  const count=Number(o.dataset.count)+checks.length,total=checks.reduce((n,x)=>n+Number(x.dataset.level),Number(o.dataset.levels));
  const exceeds=count>Number(o.dataset.seats)||total>Number(o.dataset.cap);
  o.textContent=checks.length?`Po przyjęciu wszystkich zaproszeń · ${count}/${o.dataset.seats} osób · ${total}/${o.dataset.cap} poziomów${exceeds?' · Nie wszyscy zmieszczą się w drużynie.':''}`:'';
  const send=box.querySelector('[data-expedition-invite-many]');
  if(send)send.disabled=busy||!checks.length;
 }
});
const SUPPORT_OPTIONS=[
 {id:'rations',name:'🥫 Prowiant',building:'kitchen',text:'+4% PŻ za poziom Kuchni',cost:{food:20,water:12}},
 {id:'medical',name:'✚ Zabezpieczenie medyczne',building:'clinic',text:'+2 pancerza za poziom Lecznicy',cost:{medical:15,water:6}},
 {id:'technical',name:'🔧 Wyposażenie techniczne',building:'workshop',text:'+2% obrażeń za poziom Warsztatu',cost:{scrap:40,czesci:14}}
];
const RESOURCE_NAME={scrap:'złomu',czesci:'części',food:'żywności',water:'wody',medical:'medykamentów'};
const costList=cost=>Object.entries(cost).map(([k,n])=>`${n} ${RESOURCE_NAME[k]||k}`).join(' + ');
const costMarkup27=cost=>Object.entries(cost).map(([k,n])=>`<span class="ex27-cost-item"><img src="./assets/ui/resources/${k==='czesci'?'parts':k}.webp" alt="">${n} ${RESOURCE_NAME[k]||k}</span>`).join('')||'Bez kosztu';
const wallet=()=>window.ASHEN_FACTION_WALLET?.()||{};
const hasFunds=cost=>Object.entries(cost).every(([k,n])=>Number(wallet()[k]||0)>=n);
const supportCost=ids=>ids.reduce((acc,id)=>{const row=SUPPORT_OPTIONS.find(s=>s.id===id);if(row)for(const [k,n] of Object.entries(row.cost))acc[k]=(acc[k]||0)+n;return acc},{});
const TACTICS=[
 {id:'focus_weakest',label:'Dobić najsłabszych',desc:'Drużyna skupia ataki na przeciwniku z najniższym aktualnym PŻ.'},
 {id:'focus_strongest',label:'Na największe zagrożenie',desc:'Priorytetem jest wróg o najwyższym zagrożeniu bojowym.'},
 {id:'spread',label:'Rozproszyć ogień',desc:'Cele wybierane są bardziej losowo, bez pełnej koncentracji.'}
];
const TACTIC_MAP=Object.fromEntries(TACTICS.map(t=>[t.id,t]));
const FALLBACK_BOSS_ART={
 '1':'boss-01-rzeznik.webp',
 '2':'boss-02-pozeracz.webp',
 '3':'boss-03-tarczownik.webp',
 'Rzeźnik ze Złomowiska':'boss-01-rzeznik.webp',
 'Kanałowy Pożeracz':'boss-02-pozeracz.webp',
 'Brat Tarczownik':'boss-03-tarczownik.webp',
 'Brat Mechanik':'boss-03-mechanik.webp',
 'Brat Strzelec':'boss-03-strzelec.webp'
};
// Zatwierdzone osobne ilustracje Aktu I: nie nadpisuj nazwami z metadanych Supabase.
const GROUP_BOSS_ART={
 '3':'boss-03-bracia-v151.webp',
 '5':'boss-05-doktor-zarazy-v151.webp',
 '6':'boss-06-straznik-bunkra-v151.webp',
 'Trzej Bracia Rdzy':'boss-03-bracia-v151.webp',
 'Doktor Zarazy':'boss-05-doktor-zarazy-v151.webp',
 'Strażnik Bunkra':'boss-06-straznik-bunkra-v151.webp'
};
const DEFAULT_BOSSES=[
 {id:1,name:'Rzeźnik ze Złomowiska',location:'Złomowisko Alfa',difficulty:'Łatwy',kind:'Humanoidalny boss',summary:'Samotny watażka szabrowników. Możesz zmierzyć się z nim nawet sam.',min_players:1,max_players:5,portrait:'boss-01-rzeznik.webp'},
 {id:2,name:'Kanałowy Pożeracz',location:'Kanały pod Strefą 9',difficulty:'Średni',kind:'Pojedynczy mutant',summary:'Wielki zmutowany drapieżnik o wysokim PŻ i ciężkich obrażeniach.',min_players:1,max_players:5,portrait:'boss-02-pozeracz.webp'},
 {id:3,name:'Trzej Bracia Rdzy',location:'Opuszczona Fabryka',difficulty:'Średni+',kind:'Grupa elit',summary:'Trzech przeciwników o różnych rolach. To jeszcze nie endgame, ale już trzeba dobrze dobrać drużynę.',min_players:1,max_players:5,portrait:'boss-03-tarczownik.webp'},
 {id:4,name:'Pies Theta',location:'Ruiny osiedla',difficulty:'Średni+',kind:'Zmutowana bestia',summary:'Uciekł z placówki badawczej. Łańcuchy na uprzęży zdradzają, że wcześniej ktoś próbował go kontrolować.',min_players:1,max_players:5,portrait:'boss-04-pies-theta.webp'},
 {id:5,name:'Doktor Zarazy',location:'Stary szpital',difficulty:'Trudny',kind:'Dawny lekarz i eksperymentator',summary:'Przeprowadzał eksperymenty jeszcze przed Upadkiem. Jego zapiski prowadzą do bunkra oznaczonego B-9.',min_players:1,max_players:5,portrait:'boss-05-doktor-zarazy-v151.webp'},
 {id:6,name:'Strażnik Bunkra',location:'Posterunek B-9',difficulty:'Trudny+',kind:'Opancerzony strażnik',summary:'Ostatni obrońca bunkra przechowującego dokumentację o skażeniu. Finał Aktu I: Prawo Popiołu.',min_players:1,max_players:5,portrait:'boss-06-straznik-bunkra-v151.webp'}
];
async function rpc(name,args={}){if(!active())throw Error('Zaloguj się w panelu ☁ Konto online.');const {data,error}=await client().rpc(name,args);if(error)throw error;return data}
async function refresh(){const id=identity(),n=++requests;if(equipmentLockCache.identity!==id)resetHistory271();if(equipmentLockCache.identity!==id)equipmentLockCache={identity:id,expeditions:[],checkedAt:0,stale:false};lastIdentity=id;state=null;history271=null;error='';loading=true;redraw();try{if(!active())return;const [freshState,freshRewards,freshBadges,factionBase]=await Promise.all([rpc('ashen_expedition_state'),rpc('ashen_expedition_my_rewards'),rpc('ashen_player_boss_badges',{p_user_id:user()}),rpc('ashen_faction_base_state').catch(()=>null)]);if(n===requests&&id===identity()){state=freshState;rememberEquipmentLock(freshState);baseState=factionBase;rewards=Array.isArray(freshRewards)?freshRewards:[];badges=Array.isArray(freshBadges)?freshBadges:[];await fetchHistory271(false)}}catch(e){if(n===requests){equipmentLockCache.stale=true;setError(e)}}finally{if(n===requests){loading=false;redraw();void autoGrantRewards()}}}
async function loadReport(id){if(!id)return;const archive=document.querySelector('.ex271-history');if(archive)historyOpen271=archive.open;reportLoading=true;openedReportId=id;openedReport=null;error='';redraw();try{openedReport=await rpc('ashen_expedition_report',{p_id:id})}catch(e){setError(e);openedReportId=null;openedReport=null}finally{reportLoading=false;redraw()}}
function ensure(){const id=identity();if(id!==lastIdentity){equipmentLockCache={identity:id,expeditions:[],checkedAt:0,stale:false};lastIdentity=id;act12=1;selectedBoss27=null;bossFilter30="all";resetHistory271();state=null;baseState=null;rewards=[];badges=[];info='';error='';openedReportId=null;openedReport=null;void refresh()}}
function hp(v,m){if(v==null||m==null)return "";const value=Math.max(0,Number(v)||0),max=Math.max(1,Number(m)||1);return `<div class="arena-health-track" role="progressbar" aria-valuemin="0" aria-valuemax="${Math.round(max)}" aria-valuenow="${Math.round(Math.min(value,max))}"><span class="is-hero" style="width:${Math.max(0,Math.min(100,value/max*100))}%"></span></div>`}
function hpEnemy(v,m){if(v==null||m==null)return "";const value=Math.max(0,Number(v)||0),max=Math.max(1,Number(m)||1);return `<div class="arena-health-track" role="progressbar" aria-valuemin="0" aria-valuemax="${Math.round(max)}" aria-valuenow="${Math.round(Math.min(value,max))}"><span class="is-enemy" style="width:${Math.max(0,Math.min(100,value/max*100))}%"></span></div>`}
function hpLabel(v,m){if(v==null||m==null)return "—";return `${Math.max(0,Math.round(Number(v)||0))} / ${Math.max(1,Math.round(Number(m)||1))}`}
function portrait(profile){const origin=['scout','fighter','tech'].includes(profile?.origin)?profile.origin:'scout';const gender=profile?.gender==='female'?'f':'m';return `<img src="./assets/characters/${origin}-${gender}.webp" alt="${esc(profile?.name||'Postać')}" loading="lazy">`}
function bossPortraitFile(entity,bossId){const id=String(entity?.id||bossId||'');if((id==='5'||id==='6')&&GROUP_BOSS_ART[id])return GROUP_BOSS_ART[id];return entity?.portrait||FALLBACK_BOSS_ART[String(entity?.name||'')]||FALLBACK_BOSS_ART[id]||''}
// ASHEN_ACT_II_BOSS_ART_V1 â€” zatwierdzone ilustracje kart i aktywnych ekspedycji.
const ASHEN_ACT_II_ART = Object.freeze({
  '7':'boss-07-komendant-polnocnej-bramy.webp',
  '8':'boss-08-wilki-czarnej-linii.webp',
  '9':'boss-09-zelazny-piec.webp',
  '10':'boss-10-straznicy-zelaznego-konwoju.webp',
  '11':'boss-11-sad-czerwonego-placu.webp',
  '12':'boss-12-marszalek-bezprawia.webp'
});
// ASHEN_ACT_III_BOSS_ART_V1 — zatwierdzone ilustracje kart; definicje walk w Supabase osobno.
const ASHEN_ACT_III_ART = Object.freeze({
  '13':'boss-13-nadzorca-czarnego-kordonu.webp',
  '14':'boss-14-siostry-izolatorium.webp',
  '15':'boss-15-pozeracz-zbiornikow.webp',
  '16':'boss-16-straz-laboratorium-h13.webp',
  '17':'boss-17-nosiciel-pierwszego-wzoru.webp',
  '18':'boss-18-architekt-izolacji.webp'
});
// ASHEN_ACT_IV_BOSS_ART_V1 — osobne grafiki wybrane przez testera; balans niezmieniony.
const ASHEN_ACT_IV_ART = Object.freeze({
  '19':'boss-19-naczelnik-sluz.webp',
  '20':'boss-20-patrol-czerwonego-sygnalu.webp',
  '21':'boss-21-zelazny-cerber.webp',
  '22':'boss-22-oddzial-protokol-nocny.webp',
  '23':'boss-23-widmowy-operator.webp',
  '24':'boss-24-marszalek-gluchej-sieci.webp'
});
// ASHEN_ACT_V_BOSS_ART_V1 — zatwierdzone osobne ilustracje 25–30.
const ASHEN_ACT_V_ART = Object.freeze({
  '25':'boss-25-zniwiarz-szybow.webp',
  '26':'boss-26-straznik-reaktora.webp',
  '27':'boss-27-eksperyment-omega.webp',
  '28':'boss-28-kaplan-otchlani.webp',
  '29':'boss-29-awatar-skazenia.webp',
  '30':'boss-30-herold-otchlani.webp'
});
function bossCardPortraitFile(entity,bossId){const act5=ASHEN_ACT_V_ART[String(entity?.id||bossId||'')];if(act5)return act5;const act4=ASHEN_ACT_IV_ART[String(entity?.id||bossId||'')];if(act4)return act4;const act3=ASHEN_ACT_III_ART[String(entity?.id||bossId||'')];if(act3)return act3;const act2=ASHEN_ACT_II_ART[String(entity?.id||bossId||'')];if(act2)return act2;return GROUP_BOSS_ART[String(entity?.id||bossId||'')]||GROUP_BOSS_ART[String(entity?.name||'')]||entity?.portraitGroup||bossPortraitFile(entity,bossId)}
function bossImage(file,alt,cls=''){return file?`<div class="${cls||'expedition-boss-art'}"><img src="./assets/bosses/${esc(file)}" alt="${esc(alt||'Boss')}" loading="lazy"></div>`:''}
function enemyPortrait(enemy,index,bossId){const file=bossPortraitFile(enemy,bossId);return file?`<div class="expedition-enemy-portrait"><img src="./assets/bosses/${esc(file)}" alt="${esc(enemy?.name||'Wróg')}" loading="lazy"></div>`:`<div class="expedition-enemy-avatar">☠<span>${index+1}</span></div>`}
function totalsRows(totals=[],team=[]){return Array.from({length:Math.max(totals.length,team.length)},(_,i)=>totals[i]||{}).map((t,i)=>`<tr><td>${esc(team[i]?.name||String(i+1))}</td><td data-stat="Ataki">${esc(t.attempts??'—')}</td><td data-stat="Trafienia">${esc(t.hits??'—')}</td><td data-stat="Pudła">${esc(t.misses??'—')}</td><td data-stat="Krytyczne">${esc(t.critical??'—')}</td><td data-stat="Obrażenia">${esc(t.damage??'—')}</td></tr>`).join('')}
function hpLost(before,after){if(!Array.isArray(before)||!Array.isArray(after))return '—';return Math.max(0,(Array.isArray(before)?before:[]).reduce((sum,x)=>sum+(Number(x)||0),0)-(Array.isArray(after)?after:[]).reduce((sum,x)=>sum+(Number(x)||0),0))}
function tacticMeta(id){return TACTIC_MAP[id]||TACTICS[0]}
function rewardItem(r,ownId){
 if(!r.item_id)return '—';
 const art=window.ASHEN_REPORT_ART?.(r.item_id),quality=window.Ashen060Quality.legacyIndex06[r.item_rarity];
 const name=(UNIQUE_LOOT.has(r.item_id)?'✦ ':'')+(r.item_name||r.item_id);
 const rarity=['Zwykła','Rzadka','Epicka','Legendarna','Mityczna'][quality];
 const saved=r.item_stats;
 const stats=saved&&typeof saved==='object'?Object.entries({armor:'Pancerz',min:'Min. obrażenia',max:'Maks. obrażenia',str:'Siła',dex:'Zręczność',end:'Wytrzymałość',per:'Percepcja',int:'Inteligencja',cha:'Charyzma',luck:'Szczęście'})
  .map(([key,title])=>[title,saved[key]??saved.bonus?.[key]]).filter(([,n])=>Number.isFinite(n)&&n!==0).map(([title,n])=>title+' '+n).join(' · '):'';
 const missing=window.ASHEN_MISSING_REWARD210?.(ownId,r.item_id)||'';
 const key=window.ASHEN_REPORT_ITEM_ATTR?.(r.item_id,name,rarity,saved,'',[],Boolean(missing))||'';
 const hint=name+(rarity?' · '+rarity+' jakość':'');
 return `<span class="r20-item ${art||stats?'r204-tip':''}" data-quality="${Number(quality)}" ${key} ${art||stats||key?`role="button" tabindex="0" data-stats="${esc(stats)}" aria-label="${esc([hint,stats].filter(Boolean).join(' · '))}"  data-hint="${esc(hint)}"`:''}>${art?`<img src="${esc(art)}" alt="">`:''}${missing?`<span>${esc(art?name:hint)}${missing}</span>`:esc(art?name:hint)}</span>`;
}
function rewardTile(label,value,icon){
 return `<span class="r204-tile"><img src="./assets/${icon}.webp" alt=""><span>${label}<b>${esc(value??'—')}</b></span></span>`;
}

function reportRewardsHtml(report,mine){
 if(!report.victory)return '';
 const rows=Array.isArray(report.rewards)?report.rewards:[];
 const ownId=mine?.id||(lastIdentity===identity()&&report.id&&Array.isArray(rewards)&&rewards.find(r=>String(r.expedition_id)===String(report.id)&&r.item_id===mine?.item_id)?.id);
 const own=mine?`<div class="r20-own"><strong>Twoje nagrody</strong>${rewardTile('PD',mine.xp,'emblems-v26/character')}${rewardTile('Kredyty',mine.credits,'ui/resources/credits')}${rewardTile('Złom',mine.scrap,'ui/resources/scrap')}${mine.item_id?rewardItem(mine,ownId):''}</div>`:'';
 if(!rows.length)return own||'<p class="muted">Brak szczegółów nagród w tym raporcie.</p>';
 const body=rows.map(r=>`<tr><td><strong>${esc(r.name||'Ocalały')}</strong>${r.organizer?' <small class="tag">Organizator</small>':''}${r.first_clear?'<small class="expedition-first-clear">Premia za pierwszy triumf</small>':''}</td><td data-stat="PD">${esc(r.xp??'—')}</td><td data-stat="Kredyty">${esc(r.credits??'—')}</td><td data-stat="Złom">${esc(r.scrap??'—')}</td><td data-stat="Przedmiot">${rewardItem(r,r===mine||(user()&&r.user_id===user())?ownId:null)}</td></tr>`).join('');
 return own+`<details class="r20-fold" ${own?'':'open'}><summary>Nagrody drużyny</summary><div class="arena-combat-table-wrap"><table class="arena-combat-table"><thead><tr><th>Gracz</th><th>PD</th><th>Kredyty</th><th>Złom</th><th>Przedmiot</th></tr></thead><tbody>${body}</tbody></table></div></details>`;
}

document.addEventListener('click',e=>{
 const button=e.target.closest('.r204-rest');
 if(!button)return;
 const expanded=button.parentElement.classList.toggle('expanded');
 button.setAttribute('aria-expanded',String(expanded));
 if(!expanded)button.parentElement.scrollIntoView({block:'nearest'});
});
function reportHtml(report,personalReward){if(!report)return '<p class="muted">Nie znaleziono raportu.</p>';
 const heroes=Array.isArray(report.heroes)?report.heroes:[],enemies=Array.isArray(report.enemies)?report.enemies:[];
 const maxHero=Array.isArray(report.max_hero_hp)?report.max_hero_hp:heroes.map(h=>h.hp||1),maxEnemy=Array.isArray(report.max_enemy_hp)?report.max_enemy_hp:enemies.map(h=>h.hp||1);
 const hpHero=Array.isArray(report.hero_hp)?report.hero_hp:maxHero,hpEnemyArr=Array.isArray(report.enemy_hp)?report.enemy_hp:maxEnemy;
 const rounds=Array.isArray(report.rounds)?report.rounds:[];
 const outcome=report.victory?'ZWYCIĘSTWO':report.outcome==='draw'?'REMIS':report.victory===false?'PORAŻKA':'RAPORT';
 const outcomeReason=report.victory?(enemies.length>1?'Pokonano wszystkich przeciwników.':'Pokonano bossa.') : report.outcome==='draw' ? 'Po limicie rund żadna ze stron nie została wybita.' : (report.reason||'Ekspedycja została odparta.');
 const tactic=tacticMeta(report.tactic||'focus_weakest');
 const support=report.faction_support||{};
 const passive=report.faction_passive||{},bonus=report.faction_bonuses||{};
 const supportLabel=Object.entries({rations:'🥫 Prowiant',medical:'✚ Lecznica',technical:'🔧 Warsztat'}).filter(([key])=>Number(support[key])>0).map(([key,name])=>`${name} (poziom ${Number(support[key])})`).join(' · ');
 const passiveLabel=`+${Number(bonus.hp_percent_passive||0)}% PŻ · +${Number(bonus.armor_passive||0)} pancerza · +${Number(bonus.damage_percent_passive||0)}% obrażeń`;
 const paidLabel=`+${Number(bonus.hp_percent_prepared||0)}% PŻ · +${Number(bonus.armor_prepared||0)} pancerza · +${Number(bonus.damage_percent_prepared||0)}% obrażeń`;

 const mine=personalReward||report.rewards?.find?.(r=>user()&&r.user_id===user())||
  (lastIdentity===identity()&&report.id&&Array.isArray(rewards)?rewards.find(r=>String(r.expedition_id)===String(report.id)):null);
 const heroCards=heroes.map((h,i)=>{
  const organizer=report.rewards?.some?.(r=>r.organizer&&r.name===h.name);
  const role=organizer?'Organizator':h.role_label||'Uczestnik';
  const after=report.hero_hp?.[i]??rounds.at(-1)?.hero_hp?.[i];
  const value=after??rounds[0]?.hero_hp_before?.[i]??maxHero[i];
  return `<article class="r204-member"><span class="r204-photo">${portrait(h)}</span><div><strong>${esc(h.name)}</strong><small>${esc(role)} · Poz. ${Number(h.level)||'—'}</small><span>${after==null?'Start · ':''}${hpLabel(value,maxHero[i])} PŻ</span>${hp(value,maxHero[i])}</div></article>`;
 });
 const enemyCards=enemies.map((e,i)=>{
  const after=report.enemy_hp?.[i]??rounds.at(-1)?.enemy_hp?.[i];
  const value=after??rounds[0]?.enemy_hp_before?.[i]??maxEnemy[i];
  return `<article class="arena-fighter-portrait is-enemy">${enemyPortrait(e,i,report.boss_id)}<strong>${esc(e.name)}</strong><small>${esc(e.role||'Wróg')}</small><div class="r206-enemy-hp">${after==null?'Start · ':''}${hpLabel(value,maxEnemy[i])} PŻ${hpEnemy(value,maxEnemy[i])}</div></article>`;
 });
 const roster=`<div class="r204-roster" data-count="${heroes.length}"><h4>Drużyna frakcji · ${heroes.length}</h4>
 <div class="r204-grid">${heroCards.join('')}</div>
 ${heroCards.length>3?`<button type="button" class="ashen-mail-button r204-rest ${heroCards.length>9?'has-more':''}" aria-expanded="false"><span>Cała drużyna (${heroCards.length})</span><span>Zwiń skład</span></button>`:''}</div>`;
 const before=(title,team,initial,maximum)=>`<div><h5>${title}</h5>
 ${team.map((member,i)=>{
  const value=initial?.[i]??maximum[i],base=member.hp;
  const armor=member.armor==null?'—':Math.round(Number(member.armor));
  return `<div class="r205-start"><b>${esc(member.name)}</b><span>${hpLabel(value,maximum[i])} PŻ${Number(base)<maximum[i]?` <small>(baza ${Number(base)})</small>`:''}</span><span>Pancerz ${armor}</span></div>`;
 }).join('')}</div>`;
 const startStats=`<div class="r205-compare">${before('Drużyna',heroes,rounds[0]?.hero_hp_before,maxHero)}${before('Przeciwnicy',enemies,rounds[0]?.enemy_hp_before,maxEnemy)}</div>`;
 const summary=(title,totals,team)=>`<div class="arena-combat-table-wrap"><table class="arena-combat-table"><thead><tr><th colspan="6">${title}</th></tr><tr><th>Nazwa</th><th>Ataki</th><th>Trafienia</th><th>Pudła</th><th>Krytyczne</th><th>Obrażenia</th></tr></thead><tbody>${totalsRows(totals||[],team)}</tbody></table></div>`;
 const results=report.hero_totals?.length||report.enemy_totals?.length?`<h4>Wyniki walki</h4><div class="expedition-summary-tables">${summary('Drużyna',report.hero_totals,heroes)}${summary('Przeciwnicy',report.enemy_totals,enemies)}</div>`:'';

 const {reportHeader,reportEvents}=window.ASHEN_ONLINE;
 const damage=heroes.map((h,i)=>({name:h.name,n:report.hero_totals?.[i]?.damage})),damageKnown=damage.length>0&&damage.every(d=>Number.isFinite(d.n)&&d.n>=0),damageSum=damageKnown?damage.reduce((sum,d)=>sum+d.n,0):0;
 const contribution=damageSum>0?`<section class="ex30-contribution"><h4>Wkład w obrażenia drużyny</h4>${damage.slice().sort((a,b)=>b.n-a.n).map(d=>`<div><strong>${esc(d.name)}${d.n===Math.max(...damage.map(x=>x.n))?' · Najwięcej obrażeń':''}</strong><span>${d.n} · ${(100*d.n/damageSum).toFixed(1).replace('.',',')}%</span><progress max="${damageSum}" value="${d.n}"></progress></div>`).join('')}</section>`:'';
 const act=Math.ceil(Number(report.boss_id)/6);
 const art=act>=1&&act<=5?act:1;
 return `<div class="arena-report ashen-online-arena-report expedition-report r20">
 ${reportHeader(['Ekspedycja frakcyjna',report.location].filter(Boolean).join(' · '),outcome[0]+outcome.slice(1).toLowerCase(),report.boss_name||'Ekspedycja',report.at,rounds.length,art)}
 ${report.victory||outcome==='RAPORT'?'':`<p>${esc(outcomeReason)}</p>`}
 ${reportRewardsHtml(report,mine)}${contribution}
 <div class="expedition-versus-grid" data-size="${heroes.length<=3?'small':heroes.length<=6?'medium':'large'}">${roster}<div class="r206-foes">${window.ASHEN_ONLINE?.versusBadge||''}<h4>${enemies.length===1?'Przeciwnik':'Przeciwnicy'}</h4><div class="expedition-team-grid is-enemies">${enemyCards.join('')}</div></div></div>
 ${Array.isArray(report.hero_hp)&&Array.isArray(report.enemy_hp)?`<div class="arena-final-hp"><div><span>Drużyna · PŻ po walce</span><strong>${(hpHero||[]).reduce((a,b)=>a+(Number(b)||0),0)} / ${(maxHero||[]).reduce((a,b)=>a+(Number(b)||0),0)}</strong>${hp((hpHero||[]).reduce((a,b)=>a+(Number(b)||0),0),(maxHero||[]).reduce((a,b)=>a+(Number(b)||0),0))}</div><div><span>Przeciwnicy · PŻ po walce</span><strong>${(hpEnemyArr||[]).reduce((a,b)=>a+(Number(b)||0),0)} / ${(maxEnemy||[]).reduce((a,b)=>a+(Number(b)||0),0)}</strong>${hpEnemy((hpEnemyArr||[]).reduce((a,b)=>a+(Number(b)||0),0),(maxEnemy||[]).reduce((a,b)=>a+(Number(b)||0),0))}</div></div>`:''}
 <details class="r20-fold"><summary>Taktyka i wsparcie frakcji</summary><p class="small muted">Taktyka drużyny: <strong>${esc(report.tactic_label||tactic.label)}</strong></p>${report.faction_passive?`<p class="small good">Stałe bonusy frakcji: ${esc(nonzero(passiveLabel))}</p>`:''}${supportLabel?`<p class="small good">Wsparcie organizatora: ${esc(supportLabel)} — ${esc(nonzero(paidLabel))}</p>`:''}</details>
 <details class="r20-fold r204-stats"><summary>Statystyki uczestników i przeciwników</summary><h4>Przed walką</h4>${startStats}${results}</details><section class="arena-round-review"><div class="arena-battle-section-title"><h4>Przebieg walki</h4></div><div class="arena-rounds-list">${rounds.map(r=>`<details class="arena-round-card"><summary><span class="arena-round-number">RUNDA ${esc(r.number)}</span><span class="arena-round-damage"><span>Zadane obrażenia <b class="r206-dealt">${hpLost(r.enemy_hp_before,r.enemy_hp)}</b></span> · <span>Otrzymane obrażenia <b class="r206-taken">${hpLost(r.hero_hp_before,r.hero_hp)}</b></span></span><span class="arena-round-expand">Szczegóły</span></summary><div class="arena-round-card-body">${heroes.length>4?'<details class="r204-health"><summary>PŻ po rundzie</summary>':''}<div class="expedition-round-health"><div><h5>Drużyna${heroes.length>4?'':' · PŻ po rundzie'}</h5>${heroes.map((h,i)=>`<div class="expedition-round-bar"><span>${esc(h.name)}</span><strong>${hpLabel((r.hero_hp||[])[i],maxHero[i])}</strong>${hp((r.hero_hp||[])[i],maxHero[i])}</div>`).join('')}</div><div><h5>Przeciwnicy${heroes.length>4?'':' · PŻ po rundzie'}</h5>${enemies.map((en,i)=>`<div class="expedition-round-bar"><span>${esc(en.name)}</span><strong>${hpLabel((r.enemy_hp||[])[i],maxEnemy[i])}</strong>${hpEnemy((r.enemy_hp||[])[i],maxEnemy[i])}</div>`).join('')}</div></div>${heroes.length>4?'</details>':''}<div class="arena-round-events">${reportEvents(r.events,heroes,enemies)}</div></div></details>`).join('')||'<p class="muted">Brak zapisanych rund.</p>'}</div></section><button type="button" data-report-top30>Wróć na górę raportu</button></div>`;
}
const RARITY_NAMES=window.Ashen060Quality.legacyIndex06.map(i=>window.Ashen060Quality.NEW[i]);
const BOSS_BADGE_NAMES={1:'Pogromca Złomowiska',2:'Łowca Kanałowego Pożeracza',3:'Zwycięzca Trzech Braci Rdzy',4:'Pogromca Bestii Theta',5:'Łowca Doktora Zarazy',6:'Strażnik Tajemnic B-9'};
const BOSS_BADGE_IMAGES={1:'boss-01-scrapyard.webp',2:'boss-02-sewer.webp',3:'boss-03-rust-brothers.webp',4:'boss-04-theta.webp',5:'boss-05-plague.webp',6:'boss-06-bunker.webp'};
window.ASHEN_BOSS_BADGES={names:BOSS_BADGE_NAMES,images:BOSS_BADGE_IMAGES};
const UNIQUE_LOOT=new Set(['boss1_cleaver','boss1_hook','boss1_plate','boss2_fang','boss2_hide','boss2_eye','boss3_nailgun','boss3_plate','boss3_rifle']);
function badgeHtml(b){const id=Number(b.boss_id);return `<div class="ashen-boss-badge"><span class="ashen-boss-badge-icon">${BOSS_BADGE_IMAGES[id]?`<img src="./assets/badges/${BOSS_BADGE_IMAGES[id]}" alt="Odznaka bossa" loading="lazy">`:'🏅'}</span><div><strong>${esc(BOSS_BADGE_NAMES[id]||b.boss_name||'Pogromca bossa')}</strong><small>${esc(b.boss_name||'Boss')} · ${fmt(b.earned_at)}</small></div></div>`}
function badgesHtml(){return `<div class="panel expedition-panel ashen-boss-badges-panel"><div class="expedition-history-head"><h3>🏅 Odznaki pogromcy</h3><span class="tag">${badges.length} zdobyte</span></div><div class="ashen-boss-badge-grid">${badges.map(badgeHtml).join('')||'<p class="small muted">Nie masz jeszcze odznak. Pokonaj pierwszego bossa!</p>'}</div></div>`}

function rewardSummary(r){return `+${Number(r.xp)||0} PD · +${Number(r.credits)||0} kredytów · +${Number(r.scrap)||0} złomu${r.item_id?` · ${UNIQUE_LOOT.has(r.item_id)?'✦ UNIKAT: ':''}${esc(r.item_name||r.item_id)} (${esc(RARITY_NAMES[r.item_rarity]||'Przedmiot')})`:''}`}

function nextReport30(){if(!history271||!openedReportId)return null;const rows=history271.rows||[],i=rows.findIndex(r=>Number(r.id)===Number(openedReportId));return i>=0?rows.slice(i+1).find(r=>r.mine===true)?.id:null;}
function dialog(){if(!openedReportId)return '';return `<div class="arena-report-overlay" data-expedition-overlay="1"><div class="arena-report-dialog" role="dialog" aria-modal="true" aria-label="Raport ekspedycji"><div class="arena-report-dialog-toolbar"><span>Raport ekspedycji frakcyjnej</span>${nextReport30()?'<button type="button" data-next-report30>Następny raport</button>':''}<button type="button" data-expedition-close-report="1">✕ Wróć</button></div><div class="arena-report-dialog-scroll">${reportLoading?'<p class="muted">Pobieranie raportu…</p>':reportHtml(openedReport)}</div></div></div>`}
function tacticsHtml(expedition,isOrganizer){const current=tacticMeta(expedition?.tactic||'focus_weakest');return `<div class="expedition-tactics"><div class="expedition-tactics-head"><div><h4>Taktyka wyprawy</h4><p class="small muted">Obecnie: <strong>${esc(expedition?.tactic_label||current.label)}</strong></p></div></div><div class="expedition-tactics-grid">${TACTICS.map(t=>`<button type="button" class="expedition-tactic-btn ${current.id===t.id?'is-active':''}" data-expedition-tactic="${expedition.id}" data-value="${t.id}" ${!isOrganizer||busy?'disabled':''}><strong>${esc(t.label)}</strong><small>${esc(t.desc)}</small></button>`).join('')}</div><p class="small muted">Taktykę wybiera organizator przed rozstrzygnięciem ekspedycji.</p></div>`}
function eventActions(ex,role,members){
 const organizer=ex.created_by===user(),accepted=(ex.participants||[]).some(p=>p.user_id===user());
 const applications=ex.applications||[],myApplication=applications.find(x=>x.user_id===user());
 const count=(ex.participants||[]).length,levelSum=Number(ex.level_sum)||0,cap=Number(ex.max_levels)||20;
 const seats=Number(ex.boss?.max_players)||5;
 function reason(person){
  if(count>=seats)return 'Brak wolnych miejsc w drużynie.';
  const total=levelSum+Number(person?.level||0);
  return total>cap?`Suma poziomów ${total}/${cap} · Limit przekroczony o ${total-cap}.`:'';
 }
 const warning=person=>reason(person)?`<small class="bad" style="display:block">${reason(person)}</small>`:'';
 const me=members.find(m=>m.user_id===user())||myApplication;
 const pending=applications.filter(a=>a.kind==='application'),invited=applications.filter(a=>a.kind==='invitation');
 if(accepted&&!organizer)return '';
 if(Date.now()>=Date.parse(ex.starts_at)-300000||ex.early_ready)return '';
 let html='<div class="expedition-admission"><h4>'+(organizer?'Rekrutacja do składu':myApplication?.kind==='invitation'?'Zaproszenie od '+esc(ex.created_by_name):'Dołącz do drużyny')+'</h4>';
 if(!organizer){
  const level=Number(me?.level);
  html+='<p>Po przyjęciu do składu pozostajesz w drużynie do rozstrzygnięcia ekspedycji.</p>';
  if(reason(me))html+=warning(me);else if(level)html+='<p>Po dołączeniu · '+(count+1)+'/'+(ex.boss?.max_players||5)+' osób · '+(levelSum+level)+'/'+cap+' poziomów</p>';
 }
 if(organizer){
  
  const excluded=new Set([...(ex.participants||[]).map(p=>p.user_id),...applications.map(a=>a.user_id)]);
  const available=members.filter(m=>m.user_id!==user()&&!excluded.has(m.user_id));
  if(!available.length&&!invited.length&&!pending.length)return '<div class="ex272-recruit-empty"><strong>Rekrutacja · brak zgłoszeń</strong><small>Nie ma kolejnych graczy do zaproszenia.</small></div>';
  html+=`<div class="expedition-recruit-list"><h5>Oczekujące kandydatury (${pending.length})</h5>${pending.length?pending.map(a=>`<div class="clan-member"><div><strong>${esc(a.name)}</strong><p class="small muted">Poziom ${Number(a.level)||1} · Chce dołączyć</p>${warning(a)}</div><div class="actions"><button class="primary" data-expedition-decide="${ex.id}" data-user="${esc(a.user_id)}" data-action="accept" ${busy||reason(a)?'disabled':''}>Przyjmij</button><button data-expedition-decide="${ex.id}" data-user="${esc(a.user_id)}" data-action="reject" ${busy?'disabled':''}>Odrzuć</button></div></div>`).join(''):'<p class="small muted">Brak zgłoszeń.</p>'}</div>`;
  if(available.length)html+=`<div class="expedition-invite"><strong>Zaproś członków frakcji</strong>
  <div class="expedition-invite-checklist">${available.map(m=>`<label class="expedition-invite-choice">
   <input type="checkbox" data-level="${Number(m.level)||0}" data-expedition-invite-check="${ex.id}" value="${esc(m.user_id)}" ${busy||reason(m)?'disabled':''}>
   <span><strong ${reason(m)?'class="muted"':''}>${esc(m.name)}</strong><small> · poziom ${Number(m.level)||1}</small>${warning(m)}</span>
  </label>`).join('')}</div>
  <output aria-live="polite" data-count="${count}" data-levels="${levelSum}" data-cap="${cap}" data-seats="${seats}"></output>
  ${available.some(m=>!reason(m))?`<button data-expedition-invite-many="${ex.id}" disabled>Wyślij zaznaczone zaproszenia</button>`:''}</div>`;
  else if(!invited.length&&!pending.length)html+='<p class="small muted">Nie ma kolejnych graczy do zaproszenia.</p>';
  if(invited.length)html+=`<h5>Oczekujące zaproszenia</h5>${invited.map(a=>`<p>${esc(a.name)} · poziom ${Number(a.level)||1}${warning(a)}</p>`).join('')}`;


 }else if(myApplication){
   if(myApplication.kind==='invitation'){
    html+=`<div class="actions"><button class="primary" data-expedition-decide="${ex.id}" data-user="${esc(user())}" data-action="accept" ${busy||reason(me)?'disabled':''}>Przyjmij zaproszenie</button><button data-expedition-decide="${ex.id}" data-user="${esc(user())}" data-action="reject" ${busy?'disabled':''}>Odrzuć</button></div>`;
   }else{
    html+=`<p class="small muted">Twoja kandydatura oczekuje na decyzję organizatora.</p><button data-expedition-decide="${ex.id}" data-user="${esc(user())}" data-action="withdraw" ${busy?'disabled':''}>Wycofaj zgłoszenie</button>`;
   }
 }else{
   html+=`<p class="small muted">Wyślij kandydaturę i poczekaj na akceptację organizatora.</p><button class="primary" data-expedition-apply="${ex.id}" ${busy||reason(me)?'disabled':''}>Zgłoś kandydaturę</button>`;
 }
 return html+'</div>';
}
// V27.2: presentation only; server remains authoritative for recruitment and combat.
function testShortening272(ex){return Number(ex.id)===19||(Number(ex.boss_id)>=7&&Number(ex.boss_id)<=12)}
function phase272(deadline,closed,now=Date.now()){
 if(!Number.isFinite(deadline)||deadline<=0)return 'unknown';
 return now>=deadline?'resolution':now>=deadline-300000?'freeze':closed?'closed':'recruitment';
}
function countdown272(deadline,now=Date.now()){
 if(!Number.isFinite(deadline)||deadline<=0)return '—';
 if(now>=deadline)return 'Oczekiwanie na wynik';
 const seconds=Math.ceil((deadline-now)/1000);
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function progress272(label,value,max){
 return `<div class="ex272-meter"><div><span>${label}</span><strong>${value} / ${max}</strong></div><div class="ex27-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(max,Math.max(0,value))}"><span style="width:${Math.min(100,Math.max(0,value/max*100))}%"></span></div></div>`;
}
function expeditionBlock(ex,role,members){
 const boss=ex.boss||DEFAULT_BOSSES.find(x=>Number(x.id)===Number(ex.boss_id));
 const pic=boss?bossImage(bossCardPortraitFile(boss,boss.id),boss.name,'expedition-active-art'):'';
 const isOrganizer=ex.created_by===user(),participants=ex.participants||[],accepted=participants.some(p=>p.user_id===user());
 const count=participants.length,seats=Math.max(1,Number(boss?.max_players)||5),cap=Math.max(1,Number(ex.max_levels)||20);
 const prepared=(baseState?.preparations||[]).filter(x=>Number(x.expedition_id)===Number(ex.id));
 const passiveLevels=baseState?.levels||{};
 const deadline=ex.starts_at?Date.parse(ex.starts_at):0,timeToFreeze=deadline-300000;
 const phase=phase272(deadline,ex.early_ready),freezeStatus=ex.freeze_status||null;
 const phaseLabel={unknown:'Termin nieustalony',recruitment:'Rekrutacja otwarta',closed:'Rekrutacja zakończona',freeze:'Blokada wyposażenia',resolution:'Oczekiwanie na wynik'}[phase];
 const syncButton=accepted?`<button type="button" class="ashen-btn" data-expedition-sync-profile="${Number(ex.id)}" ${busy?'disabled':''}>↻ Zsynchronizuj profil bojowy</button>`:'';
 const freezeInfo=freezeStatus==='ready'
  ?`<div class="notice" role="status">Serwer utrwalił skład i wyposażenie ${fmt(ex.freeze_at)}. Walka użyje tej migawki, również gdy uczestnicy są offline.</div>`
  :freezeStatus==='blocked'
   ?`<div class="notice" role="alert">⚠ Migawka serwera nie jest gotowa: ${esc(ex.freeze_error||'Brak aktualnych profili bojowych')}. ${phase==='resolution'?'Serwer anuluje ekspedycję technicznie i zwróci koszt wsparcia. Odśwież stan ekspedycji.':'Bez poprawnej migawki walka nie zostanie rozstrzygnięta. '+syncButton}</div>`
   :phase==='resolution'?'<p class="small muted">Oczekiwanie na rozstrzygnięcie przez serwer. Odśwież ekspedycje.</p>'
   :phase==='freeze'?'<div class="notice" role="status">Ekwipunek jest zablokowany; serwer przygotowuje migawkę bojową. Odśwież stan ekspedycji.</div>'
   :accepted?`<div class="ex272-profile"><div><strong>Twój profil bojowy</strong><small>Możesz zmieniać wyposażenie do ${fmt(timeToFreeze)}. Nie musisz być online przy starcie, jeśli serwer ma aktualną migawkę.</small></div>${syncButton}</div>`:'';
 const steps=[['Rekrutacja',phase==='recruitment'?'Otwarta':phase==='unknown'?'—':'Zakończona',phase==='recruitment'?'current':phase==='unknown'?'':'done'],
 ['Blokada sprzętu',fmt(timeToFreeze>0?timeToFreeze:0),phase==='freeze'?'current':phase==='resolution'?'done':''],
 ['Rozstrzygnięcie',fmt(deadline),phase==='resolution'?'current':'']];
 const roster=participants.map(p=>`<article class="ex272-member ${p.user_id===user()?'is-me':''}">${mini(p.origin?p:members.find(m=>m.user_id===p.user_id)||p)}<strong>${esc(p.name)}${p.user_id===user()?' · Ty':''}</strong><small>Poziom ${Number(p.level)||1}</small><small>${p.user_id===ex.created_by?'Organizator':'Uczestnik'}</small></article>`).join('')+Array.from({length:Math.max(0,seats-count)},()=>`<article class="ex272-member is-empty"><span aria-hidden="true">+</span><small>${phase==='recruitment'?'Wolne miejsce':'Nieobsadzone'}</small></article>`).join('');
 const admission=eventActions(ex,role,members);
 return `<div class="panel expedition-panel active-expedition ex272-active" data-ex272-start="${deadline}" data-ex272-closed="${ex.early_ready?'1':'0'}" data-ex272-phase="${phase}"><div class="expedition-active-layout"><aside class="ex272-side">${pic}
 <div class="ex272-bonuses"><h4>Premie ekspedycji</h4><div><span>Premie bazy</span><strong>${esc(bonuses(passiveLevels,[]))}</strong></div>
 ${prepared.map(x=>{const o=SUPPORT_OPTIONS.find(o=>o.id===x.support);const icon=({rations:'food',medical:'medical',technical:'parts'})[x.support];return `<div><span>${icon?`<img src="./assets/ui/resources/${icon}.webp" alt="">`:''}${esc(o?o.name.slice(o.name.indexOf(' ')+1):x.support)} · poz. ${Number(x.level)||0}</span><strong>${esc(bonuses({},[x.support],[x]))}</strong></div>`}).join('')||'<div><span>Dodatkowe wsparcie</span><strong>Brak</strong></div>'}
 <div class="ex272-total"><span>Łącznie</span><strong>${esc(bonuses(passiveLevels,prepared.map(x=>x.support),prepared))}</strong></div></div></aside>
 <div class="expedition-active-main"><div class="expedition-active-top"><div><span class="tag">EKSPEDYCJA #${esc(ex.id)}</span><h3>${esc(boss?.name||'Boss')}</h3><p class="small muted">${esc(boss?.location||'')} · Organizator: ${esc(ex.created_by_name||'—')}</p></div><span class="ex272-phase ${phase==='closed'?'good':''}">${phaseLabel}</span></div>
 <div class="ex272-timer"><span>Automatyczny start · ${fmt(deadline)}</span><strong data-ex272-countdown>${countdown272(deadline)}</strong>${ex.early_ready&&testShortening272(ex)?'<small>Tryb testowy · skrócona zbiórka</small>':''}</div>
 <div class="ex272-steps">${steps.map(([title,detail,status])=>`<div class="${status}"><strong>${title}</strong><small>${detail}</small></div>`).join('')}</div>
 ${freezeInfo}
 <div class="ex272-meters">${progress272('Skład drużyny',count,seats)}${progress272('Suma poziomów',Number(ex.level_sum)||0,cap)}</div>
 <div class="ex272-roster" style="--seats:${seats}">${roster}</div>
 ${admission}
 ${(boss?.enemies?.length||0)>1?tacticsHtml(ex,isOrganizer):''}
 ${isOrganizer&&phase==='recruitment'?`<div class="actions"><button class="primary" data-expedition-finish="${ex.id}" ${busy||count<1?'disabled':''}>${testShortening272(ex)?'⚔ Skróć test do 7 minut':'Zakończ rekrutację'}</button></div><p class="small muted">Zakończenie rekrutacji ${testShortening272(ex)?'w tym teście skraca zbiórkę.':'nie zmienia godziny startu ani momentu blokady sprzętu.'}</p>`:''}</div></div></div>`;
}
// Update just the clock; redraw once at a phase boundary, never every second.
if(typeof window.setInterval==='function')window.setInterval(()=>{
 for(const card of document.querySelectorAll('.ex272-active')){
  const deadline=Number(card.dataset.ex272Start),phase=phase272(deadline,card.dataset.ex272Closed==='1');
  const clock=card.querySelector('[data-ex272-countdown]');
  if(clock)clock.textContent=countdown272(deadline);
  if(phase!==card.dataset.ex272Phase&&!busy){redraw();break}
 }
},1000);
function html(){ensure();if(!active())return `<section class="section"><h2>☠ Ekspedycje</h2><div class="notice">Zaloguj się w ☁ Konto online, aby brać udział w ekspedycjach.</div></section>`;
 const c=state?.clan,role=state?.my_role,members=state?.members||[],bosses=[...DEFAULT_BOSSES.map(b=>({...b,...(state?.bosses||[]).find(x=>Number(x.id)===Number(b.id))})),...(state?.bosses||[]).filter(b=>Number(b.id)>6)].sort((a,b)=>Number(a.id)-Number(b.id)),activeExps=state?.active_expeditions||[],reports=state?.reports||[],progress=state?.progress||{highest_unlocked:3,boss_wins:[]},supplies=state?.supplies||{balance:0,max:12};
 const unlockedAct=n=>n<=2&&bosses.some(b=>Math.ceil(Number(b.id)/6)===n);
 if(state&&!unlockedAct(act12))act12=1;
 const wins=wins27(progress);
 const header=`<section class="section expedition-page ashen-v147-expeditions ex27"><div class="expedition-header ex27-header"><img class="ex27-landscape" src="${actImage27(act12)}" alt=""><div class="ex27-heading"><h2>Ekspedycje <button class="ashen-v145-plain ex27-help" data-expedition-help="1" aria-label="Zasady ekspedycji">ⓘ</button></h2><strong>AKT ${roman27(act12)} · ${ACT27_NAMES[act12-1]}</strong></div><div class="ex27-header-side"><div class="ex27-progress"><strong>${state?wins.size:'—'}<small>/30</small></strong><span>Pokonanych bossów</span><div class="ex27-track"><span style="width:${wins.size/30*100}%"></span></div></div><button data-expedition-refresh="1" ${loading||busy?'disabled':''}>↻ Odśwież</button></div></div>
 <dialog id="ex27-rules" class="v12-prep ex27-rules" aria-label="Zasady ekspedycji"><button data-prep-close>Zamknij</button><h2>Zasady ekspedycji</h2><p>Pięć aktów, po sześciu bossów. Ekspedycje są dodatkowym wątkiem frakcyjnym. Możesz prowadzić jedną ekspedycję na raz i uczestniczyć w wielu ekspedycjach innych graczy.</p><p>Walka rozpoczyna się automatycznie o zaplanowanej pełnej godzinie. Rekrutacja i zmiany wyposażenia kończą się 5 minut przed startem. Po przyjęciu do składu pozostajesz w nim do zakończenia ekspedycji.</p><p>Utworzenie jest bezpłatne. Organizator może kupić dodatkowe wsparcie ze swoich materiałów; stałe premie wynikają z poziomów budynków frakcji.</p></dialog>
 ${error?`<div class="notice">⚠ ${esc(error)} ${/profil|chmur|postać|zapis/i.test(error)?'<button data-exp-account>Konto online</button>':''}</div>`:''}${info?`<div class="notice">✓ ${esc(info)}</div>`:''}${loading?'<p class="muted">Wczytywanie ekspedycji…</p>':''}`;
 if(!state)return header+(!loading?'<p class="muted">Brak danych. Spróbuj odświeżyć.</p>':'')+'</section>';
 if(!c)return header+'<div class="notice">Najpierw dołącz do frakcji w zakładce Frakcje.</div></section>'+dialog();
 const openCount=activeExps.length;
 const organized=activeExps.find(ex=>ex.created_by===user());
 const joined=activeExps.filter(ex=>ex.created_by!==user()&&(ex.participants||[]).some(p=>p.user_id===user()));
 const bossIdOf=ex=>Number(ex.boss_id??ex.boss?.id);
 const participation=b=>joined.filter(ex=>bossIdOf(ex)===Number(b.id)).map(ex=>`<span class="good">Uczestniczysz w ekspedycji #${esc(ex.id)}</span>`).join('');
 const activeHtml=openCount?activeExps.map(ex=>expeditionBlock(ex,role,members)).join(''):'<div class="ex27-empty"><strong>Aktywne ekspedycje frakcji</strong><span>0 · Brak aktywnych ekspedycji</span></div>';
 const lock=equipmentLock();
 const lockHtml=lock.locked
  ?`<div class="notice" role="status">🔒 Okres blokady wyposażenia ekspedycji #${lock.ids.map(esc).join(', #')}. Ekwipunek jest zablokowany do czasu potwierdzenia zakończenia ekspedycji przez serwer. Ostatni odczyt serwera: ${fmt(lock.checkedAt)}.${lock.stale?' Uwaga: nie udało się odświeżyć statusu.':''}</div>`


   :'';
 const supportChoices=bossId=>`<div class="expedition-personal-support ex27-support"><h3>Opcjonalne wsparcie organizatora</h3>${SUPPORT_OPTIONS.map(o=>{
  const lvl=Number(baseState?.levels?.[o.building]||0),name={rations:'Prowiant',medical:'Zabezpieczenie medyczne',technical:'Wyposażenie techniczne'}[o.id],building={kitchen:'Kuchnia',clinic:'Lecznica',workshop:'Warsztat'}[o.building];
  return `<label class="expedition-support-choice"><input type="checkbox" data-expedition-support="${bossId}" value="${o.id}" ${lvl<1?'disabled':''}><span><strong>${name}</strong><small>${o.text} · ${building} ${lvl}/5${lvl<1?' · wymaga poziomu 1':''}</small><span class="ex27-cost">${costMarkup27(o.cost)}</span></span></label>`
 }).join('')}</div>`;
 const availableBosses=bosses.filter(b=>Math.ceil(Number(b.id)/6)===act12);
 const unlocked=b=>Number(b.id)<=Number(progress.highest_unlocked||3);
 const filteredBosses=availableBosses.filter(b=>bossFilter30==='all'||(bossFilter30==='won'?wins.has(Number(b.id)):!wins.has(Number(b.id))));
 const selected=filteredBosses.find(b=>Number(b.id)===selectedBoss27&&unlocked(b))||filteredBosses.find(b=>unlocked(b));
 selectedBoss27=selected?Number(selected.id):null;
 const status27=b=>!unlocked(b)?'<span class="ex27-locked-text">🔒 Zablokowany</span>':wins.has(Number(b.id))?'<span class="good">✓ Pokonany</span>':'<span class="muted">Niepokonany</span>';
 const actCards=`<nav class="ex27-acts" aria-label="Akty ekspedycji">${[1,2,3,4,5].map(n=>{
   const available=unlockedAct(n),count=[...wins].filter(id=>Math.ceil(id/6)===n).length;
   return `<button class="ashen-v145-plain ex27-act" data-act="${n}" aria-pressed="${n===act12}" ${available?'':'disabled'}><img class="ex27-landscape" src="${actImage27(n)}" alt=""><span class="ex27-act-copy"><small>AKT ${roman27(n)}</small><strong>${ACT27_NAMES[n-1]}</strong><span>${available?count+'/6 pokonanych':'🔒 Zablokowany'}</span></span></button>`
 }).join('')}</nav>`;
 const bossCards=`<div class="ex27-boss-grid">${filteredBosses.map(b=>`<button class="ashen-v145-plain ex27-boss" data-expedition-boss27="${Number(b.id)}" aria-pressed="${Number(b.id)===selectedBoss27}" ${unlocked(b)?'':'disabled'}>${bossImage(bossCardPortraitFile(b,b.id),b.name,'ex27-thumb')}<span class="ex27-boss-copy"><small>BOSS ${String(b.id).padStart(2,'0')}</small><strong>${esc(b.name)}</strong>${status27(b)}</span></button>`).join('')}</div>`;
 const selectedCard=selected?(()=>{
   const b=selected,id=Number(b.id),serverReady=Array.isArray(state?.bosses)&&state.bosses.some(x=>Number(x.id)===id),canCreate=Boolean(c)&&serverReady&&unlocked(b)&&!busy&&!organized;
   const facts=`<div class="ex27-facts"><div><small>Drużyna</small><strong>1–${Number(b.max_players||5)} graczy</strong></div><div><small>Suma poziomów</small><strong>maks. ${cap27(id)}</strong></div><div><small>Zbiórka</small><strong>od ${wait27(id)}</strong></div><div><small>Utworzenie</small><strong>Bezpłatne</strong></div></div>`;
   return `<article class="ex27-selected">${bossImage(bossCardPortraitFile(b,id),b.name,'ex27-portrait')}<div class="ex27-details"><div class="ex27-detail-top"><span>BOSS ${String(id).padStart(2,'0')}</span>${status27(b)}</div><h3>${esc(b.name)}</h3><p class="ex27-kind">${esc(b.kind||'Boss')} · ${esc(b.location||'')}</p><span class="expedition-difficulty">${esc(b.difficulty||'—')}</span><p>${esc(b.summary||'').replace('To jeszcze nie endgame, ale już trzeba dobrze dobrać drużynę.','Dobrze dobierz drużynę.')}</p>${facts}${Number(b.min_players)>1?`<p class="small muted">Zalecany skład: ${Number(b.min_players)} lub więcej graczy. Możesz wyruszyć samotnie.</p>`:''}${bossRecord271(id)}${serverReady?bossLoot30(id):''}${participation(b)}<button class="primary" data-prepare="${id}" ${canCreate?'':'disabled'}>${organized&&bossIdOf(organized)===id?'Organizujesz #'+esc(organized.id):organized?'Prowadzisz już ekspedycję':!serverReady?'Niedostępny':'Przygotuj ekspedycję'}</button>
   ${canCreate?`<dialog class="v12-prep ex27-prep" aria-label="Przygotowanie ekspedycji" data-boss="${id}"><button data-prep-close>Zamknij</button><h2>${esc(b.name)}</h2><div class="ex27-prep-layout"><div class="ex27-prep-aside">${bossImage(bossCardPortraitFile(b,id),b.name,'ex27-prep-art')}${facts}<div class="ex27-dates" data-dates><div><small>Automatyczny start</small><strong data-start27></strong></div><div><small>Koniec rekrutacji i blokada wyposażenia</small><strong data-freeze27></strong></div></div></div><div class="ex27-prep-main"><p class="small">Po utworzeniu pozostajesz w składzie do końca ekspedycji. Wsparcie opłacasz z własnych zasobów.</p>${supportChoices(id)}<div class="ex27-summary" data-total aria-live="polite"><div><span>Stałe premie frakcji</span><strong data-passive27></strong></div><div><span>Dodatkowe wsparcie</span><strong data-paid27></strong></div><div><span>Premie łącznie</span><strong data-combined27></strong></div><div><span>Prywatny koszt</span><strong class="ex27-cost" data-cost27></strong></div><p class="bad" data-funds27></p></div><button class="primary" data-expedition-create="${id}">Utwórz ekspedycję</button></div></div></dialog>`:''}</div></article>`
 })():'<p class="muted">Brak dostępnych bossów w tym akcie.</p>';
 const reportsBox=historyMarkup271(reports,bosses,wins,progress);
 return header+`${cloud()?.getBoundSlot?.()===cloud()?.currentSlot?.()?'':'<div class="notice">Tryb podglądu · przed dołączeniem lub utworzeniem ekspedycji sprawdź powiązanie aktywnej postaci. <button data-exp-account>Konto online</button></div>'}${lockHtml}${activeHtml}${organized?`<p class="small muted">Organizujesz ekspedycję #${esc(organized.id)}. Kolejną możesz założyć po jej zakończeniu.</p>`:''}${actCards}<div class="panel expedition-panel ex27-catalog"><div class="expedition-boss-section-head"><h3>Wybierz bossa</h3><span class="expedition-progress-pill">${[...wins].filter(id=>Math.ceil(id/6)===act12).length}/6 pokonanych</span></div><div class="ex30-boss-filters" role="group" aria-label="Filtr bossów">${[['all','Wszyscy'],['won','Pokonani'],['not-won','Niepokonani']].map(([value,label])=>`<button data-boss-filter30="${value}" aria-pressed="${bossFilter30===value}">${label}</button>`).join('')}</div>${bossCards}${selectedCard}</div>${reportsBox}${badgesHtml()}</section>${dialog()}`;

}
async function mutate(fn){if(busy||loading)return;busy=true;error='';info='';redraw();try{info=await fn()||'Zapisano zmiany.';const id=identity(),n=++requests;const [nextState,nextRewards,nextBadges,nextBase]=await Promise.all([rpc('ashen_expedition_state'),rpc('ashen_expedition_my_rewards'),rpc('ashen_player_boss_badges',{p_user_id:user()}),rpc('ashen_faction_base_state').catch(()=>null)]);if(id===identity()&&n===requests){state=nextState;rememberEquipmentLock(nextState);baseState=nextBase;rewards=Array.isArray(nextRewards)?nextRewards:[];badges=Array.isArray(nextBadges)?nextBadges:[];await fetchHistory271(false)}}catch(e){setError(e)}finally{busy=false;redraw()}}
let awarding=false;
async function autoGrantRewards(){
 if(awarding||!active()||!cloud()?.getSession()?.user?.id)return;
 if(cloud()?.getBoundSlot()!==cloud()?.currentSlot())return;
 const account=identity(),slot=cloud()?.currentSlot();
 const apply=window.ASHEN_APPLY_EXPEDITION_REWARD;
 if(typeof apply!=='function')return;
 awarding=true;
 try{
  const all=await rpc('ashen_expedition_my_rewards');
  for(const r of (all||[]).filter(x=>!x.claimed_at).sort((a,b)=>Number(a.id)-Number(b.id))){
   if(account!==identity()||slot!==cloud()?.currentSlot()||cloud()?.getBoundSlot()!==slot)break;
   // Local save records each award ID, preventing duplicate inventory and XP.
   apply(r);
   // The cloud save must be durably uploaded BEFORE acknowledgement.
   const synced=await window.ASHEN_ONLINE?.flushSync?.();
   if(!synced)throw Error('Nagroda czeka na synchronizację zapisu w chmurze. Gra spróbuje ponownie automatycznie.');
   if(account!==identity()||slot!==cloud()?.currentSlot())break;
   const ok=await rpc('ashen_expedition_reward_ack',{p_id:Number(r.id)});
   if(!ok)throw Error('Nie udało się potwierdzić automatycznej nagrody. Gra ponowi próbę.');
  }
  rewards=await rpc('ashen_expedition_my_rewards')||[];
 }catch(e){console.warn('ASHEN: automatyczne nagrody ekspedycji:',e);}
 finally{awarding=false;redraw()}
}

document.addEventListener('click',e=>{if(e.target?.matches?.('[data-expedition-overlay]')){openedReportId=null;openedReport=null;redraw();return}const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-exp-account')){cloud()?.openPanel();return}
 if(b.hasAttribute('data-history-reset30')){historyFilter271=historyDefaults271();historyOpen271=true;void fetchHistory271();return}
 if(b.hasAttribute('data-boss-filter30')){const value=b.dataset.bossFilter30;if(['all','won','not-won'].includes(value)){bossFilter30=value;selectedBoss27=null;redraw()}return}
 if(b.hasAttribute('data-report-top30')){b.closest('.expedition-report')?.scrollIntoView({block:'start'});return}
 if(b.hasAttribute('data-next-report30')){const id=nextReport30();if(id)void loadReport(Number(id));return}
 if(b.dataset.history271Page){historyOpen271=true;historyFilter271.page=Math.max(0,Number(historyFilter271.page)+Number(b.dataset.history271Page));if(history271)void fetchHistory271();else redraw();return}
 if(b.hasAttribute('data-expedition-help')){document.getElementById('ex27-rules')?.showModal();return}
 if(b.dataset.act){const n=Number(b.dataset.act);if(![1,2].includes(n)||n===act12)return;if(n===2&&!(state?.bosses||[]).some(x=>Math.ceil(Number(x.id)/6)===n))return;act12=n;selectedBoss27=null;redraw();return}
 if(b.dataset.expeditionBoss27){const id=Number(b.dataset.expeditionBoss27);if(Math.ceil(id/6)!==act12||id>Number(state?.progress?.highest_unlocked||3)||id<1)return;selectedBoss27=id;redraw();document.querySelector('.ex27-selected')?.scrollIntoView({block:'nearest'});return}
 if(b.dataset.prepare){const d=document.querySelector('dialog[data-boss="'+Number(b.dataset.prepare)+'"]');if(d){updatePrep(d);d.showModal()}return}
 if(b.hasAttribute('data-prep-close')){b.closest('dialog').close();return}
 if(b.hasAttribute('data-expedition-refresh')){void refresh();return}
 if(b.hasAttribute('data-expedition-open-report')){void loadReport(Number(b.dataset.expeditionOpenReport));return}
 if(b.hasAttribute('data-expedition-close-report')){openedReportId=null;openedReport=null;redraw();return}
 if(b.hasAttribute('data-expedition-create')){
  const bossId=Number(b.dataset.expeditionCreate),boss=(state?.bosses||DEFAULT_BOSSES).find(x=>Number(x.id)===bossId);
  const ids=[...document.querySelectorAll(`[data-expedition-support="${bossId}"]:checked`)].map(x=>x.value);
  const cost=supportCost(ids),account=identity();
  // V155: synchronizacja i kontrola tożsamości następują w ensureExpeditionProfile.
  // Nie odrzucaj poprawnej postaci wyłącznie dlatego, że karta utraciła sessionStorage.
  if(!hasFunds(cost)){setError('Za mało prywatnych surowców na wybrane wsparcie. Zmniejsz zakres przygotowania albo zsynchronizuj zapis.');redraw();return;}
  const modal=b.closest('dialog');
  if(modal&&modal.dataset.start!==String(startAt(bossId))){updatePrep(modal);alert('Termin uległ zmianie. Sprawdź godzinę startu.');return}
  if(!confirm(`Utworzyć ekspedycję: ${boss?.name||'Boss'}? ${ids.length?`Prywatny koszt organizatora: ${costList(cost)}.`:'Bez dodatkowego wsparcia i bez kosztu.'} Po utworzeniu nie można samodzielnie anulować ekspedycji. Zwrot kosztu wsparcia nastąpi tylko przy technicznym anulowaniu przez serwer.`))return;
  modal?.close();
  void mutate(async()=>{
   const online=window.ASHEN_ONLINE;
   if(!online?.ensureExpeditionProfile||!online?.pauseSync||!online?.resumeSync)throw Error('Synchronizacja profilu bojowego jest niedostępna.');
   await online.ensureExpeditionProfile();
   const slot=cloud()?.currentSlot();
   const correct=()=>account===identity()&&slot===cloud()?.currentSlot()&&slot===cloud()?.getBoundSlot();
   if(!correct()||(ids.length&&!window.ASHEN_FACTION_SETTLE_EXPEDITION))throw Error('Nie można bezpiecznie przygotować płatności.');
   await online.pauseSync();
   try{
    if(!correct())throw Error('Zmieniono aktywne konto lub postać.');
    const result=await rpc('ashen_expedition_create_prepared',{p_boss:bossId,p_supports:ids});
    if(!correct())throw Error('Ekspedycja powstała, ale zmieniło się aktywne konto. Porównaj zapisy przed dalszą grą.');
    if(ids.length){
     try{
      window.ASHEN_FACTION_SETTLE_EXPEDITION(result.cost,-1);
      await cloud().restoreIdenticalBinding(true);
     }catch(e){throw Error('Ekspedycja #'+result.expedition_id+' powstała i wsparcie opłacono na serwerze. Nie twórz jej ponownie. Porównaj zapisy w Koncie online. '+String(e?.message||e));}
    }
    return `Utworzono ekspedycję #${result.expedition_id}. ${ids.length?'Wsparcie opłacone z prywatnych zasobów.':'Bez dodatkowego wsparcia.'}`;
   }finally{online.resumeSync();}
  });return;
 }
 if(b.hasAttribute('data-expedition-apply')){void mutate(async()=>{await window.ASHEN_ONLINE?.ensureExpeditionProfile?.();await rpc('ashen_expedition_apply',{p_expedition:Number(b.dataset.expeditionApply)});return 'Kandydatura wysłana do organizatora.'});return}
 if(b.hasAttribute('data-expedition-invite-many')){const exp=Number(b.dataset.expeditionInviteMany);const ids=[...document.querySelectorAll(`[data-expedition-invite-check="${exp}"]:checked`)].map(x=>x.value);if(!ids.length){alert('Zaznacz co najmniej jednego gracza.');return}void mutate(async()=>{const count=await rpc('ashen_expedition_invite_many',{p_expedition:exp,p_users:ids});return `Wysłano ${count} ${count===1?'zaproszenie':count%10>=2&&count%10<=4&&!(count%100>=12&&count%100<=14)?'zaproszenia':'zaproszeń'}.`});return}
 if(b.hasAttribute('data-expedition-decide')){const exp=Number(b.dataset.expeditionDecide),target=b.dataset.user,action=b.dataset.action;void mutate(async()=>{if(action==='accept'&&target===user()){
   if(!window.ASHEN_ONLINE?.ensureExpeditionProfile)throw Error('Profil bojowy jest niedostępny.');
   await window.ASHEN_ONLINE.ensureExpeditionProfile();
   if(target!==user())throw Error('Zmieniono konto. Odśwież ekspedycje.');
  }
  await rpc('ashen_expedition_decide',{p_expedition:exp,p_user:target,p_action:action});return ({accept:'Przyjęto do składu.',reject:'Odrzucono.',withdraw:'Wycofano zgłoszenie.'})[action]||'Zmieniono status.'});return}

 if(b.hasAttribute('data-expedition-tactic')){const tactic=b.dataset.value;if(!tactic)return;void mutate(async()=>{await rpc('ashen_expedition_set_tactic',{p_expedition:Number(b.dataset.expeditionTactic),p_tactic:tactic});return `Zmieniono taktykę wyprawy na: ${tacticMeta(tactic).label}.`});return}
 if(b.hasAttribute('data-expedition-sync-profile')){void mutate(async()=>{if(!window.ASHEN_ONLINE?.ensureExpeditionProfile)throw Error('Brak modułu synchronizacji profilu bojowego.');await window.ASHEN_ONLINE.ensureExpeditionProfile();return 'Profil bojowy zsynchronizowany z bieżącą rewizją chmury. Możesz kontynuować test.'});return}
 if(b.hasAttribute('data-expedition-finish')){if(!confirm((Number(b.dataset.expeditionFinish)===19||((state?.active_expeditions||[]).some(ex=>Number(ex.id)===Number(b.dataset.expeditionFinish)&&Number(ex.boss_id)>=7&&Number(ex.boss_id)<=12)))?'Skrócić testową ekspedycję #19 do 7 minut od teraz? Blokada ekwipunku rozpocznie się po 2 minutach i potrwa kolejne 5 minut. Zmiana jest jednorazowa i nie dotyczy innych ekspedycji.':'Zakończyć rekrutację? Nie zmieni to godziny startu ani blokady wyposażenia.'))return;void mutate(async()=>{await rpc('ashen_expedition_finish_recruitment',{p_expedition:Number(b.dataset.expeditionFinish)});return (Number(b.dataset.expeditionFinish)===19||((state?.active_expeditions||[]).some(ex=>Number(ex.id)===Number(b.dataset.expeditionFinish)&&Number(ex.boss_id)>=7&&Number(ex.boss_id)<=12)))?'Ekspedycja #19 skrócona. Za 2 minuty rozpocznie się blokada wyposażenia, po kolejnych 5 minutach nastąpi rozstrzygnięcie.':'Rekrutacja zakończona. Rozstrzygnięcie o wyznaczonej pełnej godzinie.'});return}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openedReportId){openedReportId=null;openedReport=null;redraw()}});
// V148: bez cyklicznego przebudowywania ekranu co minute (powodowalo skoki przewijania).
// Dane odswiezane przy wejsciu w ekran, po akcjach i przyciskiem Odswiez.
window.ASHEN_EXPEDITIONS={html,refresh,equipmentLock,openReport:loadReport,reportMarkup:reportHtml,autoGrantRewards,isReportOpen:()=>Boolean(openedReportId)};
})();
