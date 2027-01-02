/* ASHEN v0.2.9 — klany online; wyłącznie konto Supabase ASHEN.
 * Role i zaproszenia egzekwuje serwer RPC, nie przeglądarka.
 */
(()=>{'use strict';
let state=null,base=null,expeditions=[],loading=false,busy=false,baseBusy=false,error='',info='',lastIdentity='',requests=0;
let factionPreview=false,factionPreviewLevels={},factionSelected='command';
let tab26='base',pan26=false,filter26='all',page26=0,history26=false,lab26=false;
const tabs26={base:'Osada',members:'Członkowie',stock:'Skarbiec',manage:'Zarządzanie'};
const icon26=k=>`<img class="res26" alt="" src="./assets/ui/resources/${k==='czesci'?'parts':k}.webp">`;
const meter26=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`;
const nav26=(id,title,selected)=>`<button type="button" data-f26="${id}" aria-pressed="${selected}">${title}</button>`;

const cloud=()=>window.ASHEN_CLOUD;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const client=()=>cloud()?.getClient();
const user=()=>cloud()?.getSession()?.user?.id;
const active=()=>Boolean(client()&&user());
const bound26=()=>active()&&cloud()?.getBoundSlot()!=null&&cloud()?.getBoundSlot()===cloud()?.currentSlot();
const identity=()=>[cloud()?.getProjectUrl(),user()].join('|');
const roleName=r=>({leader:'Lider',officer:'Oficer',member:'Członek'})[r]||r;
const setError=e=>{error=String(e?.message||e||'Nieznany błąd').slice(0,250);info=''};
const redraw=()=>window.ASHEN_FORCE_RENDER?.();
async function rpc(name,args={}){if(!active())throw Error('Zaloguj się w panelu ☁ Konto online.');const {data,error}=await client().rpc(name,args);if(error)throw error;return data}
async function refresh(){const id=identity(),n=++requests;lastIdentity=id;state=null;base=null;expeditions=[];error='';loading=true;redraw();try{if(!active())return;const result=await rpc('ashen_clan_state');if(n===requests&&id===identity()){state=result;await loadBase();}}catch(e){if(n===requests)setError(e)}finally{if(n===requests){loading=false;redraw()}}}
function ensure(){const id=identity();if(id!==lastIdentity){tab26='base';pan26=history26=lab26=false;filter26='all';page26=0;lastIdentity=id;state=null;base=null;expeditions=[];info='';error='';factionPreview=false;factionPreviewLevels={};factionSelected='command';void refresh()}}
const buildingSpecs=[
 {id:'command',name:'Centrum dowodzenia',icon:'⌁',desc:'Struktura dowodzenia i organizacja wypraw'},
 {id:'warehouse',name:'Magazyn frakcji',icon:'⚙',desc:'Infrastruktura przechowywania zasobów'},
 {id:'radio',name:'Stacja łączności',icon:'⌁',desc:'Łączność i koordynacja członków'},
 {id:'kitchen',name:'Kuchnia polowa',icon:'🥫',desc:'Stałe +2% PŻ za poziom; dodatkowy prowiant opłaca organizator'},
 {id:'clinic',name:'Lecznica',icon:'✚',desc:'Stałe +1 pancerza za poziom; dodatkowe wsparcie opłaca organizator'},
 {id:'workshop',name:'Warsztat frakcji',icon:'🔧',desc:'Stałe +1% obrażeń za poziom; dodatkowy zestaw opłaca organizator'}
];
const costFor=(l,id)=>id==='kitchen'?{scrap:90*l*l,food:50*l,water:30*l}:id==='clinic'?{scrap:100*l*l,medical:40*l,water:25*l}:id==='workshop'?{scrap:120*l*l,czesci:35*l,food:15*l}:{scrap:150*l*l,czesci:30*l};
const supportSpecs=[{id:'rations',label:'🥫 Prowiant',building:'kitchen',desc:'+6% maks. PŻ za poziom Kuchni',cost:{food:20,water:12}},{id:'medical',label:'✚ Zabezpieczenie medyczne',building:'clinic',desc:'+2 pancerza za poziom Lecznicy',cost:{medical:15,water:6}},{id:'technical',label:'🔧 Zestaw techniczny',building:'workshop',desc:'+3% zadawanych obrażeń za poziom Warsztatu',cost:{scrap:40,czesci:14}}];
const costText=cost=>Object.entries(cost).filter(([,n])=>n>0).map(([k,n])=>`${fmt(n)} ${resourceName(k)}`).join(' + ');

const resourceSpecs=[{key:'scrap',label:'Złom',icon:'⚙'},{key:'czesci',label:'Części mechaniczne',icon:'🔩'},{key:'food',label:'Żywność',icon:'🥫'},{key:'water',label:'Czysta woda',icon:'💧'},{key:'medical',label:'Zaopatrzenie medyczne',icon:'✚'}];
const resourceName=k=>resourceSpecs.find(x=>x.key===k)?.label||k;
const num=v=>Number.isFinite(Number(v))?Number(v):0;
const fmt=v=>Math.max(0,num(v)).toLocaleString('pl-PL');
async function loadBase(){
 if(!state?.clan){base=null;return}
 try{const [b,e]=await Promise.all([rpc('ashen_faction_base_state'),rpc('ashen_expedition_state')]);base=b;expeditions=(e?.active_expeditions||e?.active||e?.expeditions||[]).filter(x=>x.status==='forming')}catch(e){base=null;error='Baza frakcji: '+String(e?.message||e).slice(0,185)+' · Sprawdź SQL 019.'}
}
async function baseAction(fn){
 if(baseBusy||busy||loading)return;
 baseBusy=true;error='';info='';redraw();
 try{await fn();await loadBase()}catch(e){setError(e)}finally{baseBusy=false;redraw()}
}
const buildingEffect=(id,n)=>({kitchen:"+"+2*n+"% PŻ",clinic:"+"+n+" pancerza",workshop:"+"+n+"% obrażeń"})[id];
function factionVisualScene(levels={},onlyDemo=false,buildingDetails=""){
 const visual=window.ASHEN_FACTION_VISUAL;
 if(!visual)return '';
 const real=visual.clean(levels),view=factionPreview?visual.clean(factionPreviewLevels):real;
 const selected=buildingSpecs.find(b=>b.id===factionSelected)||buildingSpecs[0];
 const shown=view[selected.id],actual=real[selected.id];
 const positions=[[20.5,46],[50,46],[79.5,46],[20.5,73.5],[50,73.5],[79.5,73.5]];
 const widths=[[8,13.4,17.5,22,25.5,27.5],[8,14.4,19,23.5,27,29]];
 const warehouseWidths=[8,16,19,23,26,28]; // Build 269: oryginalna skala zachowana
 // Staly dol fundamentu: przednia (dolna) krawedz srodkowej parceli na tle compound.webp.
 // Sprite'y wszystkich poziomow sa niemal ciasno przyciete, wiec bottom CSS pokrywa sie z ich podstawa.
 const warehouseAnchors=Object.fromEntries([1,2,3,4,5].map(level=>[level,[52.35,42.5]]));
 // Build 270 — Stacja lacznosci: wspolna dolna kotwica prawej gornej parceli.
 // Anteny wchodza w niebo, ale fundament zawsze przylega do przedniej linii placu.
 const radioWidths=[8,13,16,19,23,25];
 const radioAnchors=Object.fromEntries([1,2,3,4,5].map(level=>[level,[79.5,42.5]]));
 // Build 272: Centrum dowodzenia -- os pozioma korygowana osobno dla kazdego poziomu; poziomy 3-5 wezszze, podstawa bez zmian.
 const commandWidths=[8,13,16,18,20,21];
 const commandAnchors={1:[26,42.5],2:[26,42.5],3:[26.5,42.5],4:[27,42.5],5:[27,42.5]};
 // Build 274: precyzyjna kotwica podstawy kuchni na przedniej linii dolnej lewej parceli (69.2%); os X na 15.8%.
 const kitchenWidths=[8,13,16,19,23,25];
 const kitchenAnchors={1:[15.8,69.2],2:[15.8,69.2],3:[15.8,69.2],4:[15.8,69.2],5:[15.8,69.2]};
 // Build 275: Lecznica na dolnej linii srodkowego pola, pionowe zakotwiczenie wspolne dla wszystkich 5 wariantow.
 const clinicWidths=[8,13,16,19,23,25];
 const clinicAnchors=Object.fromEntries([1,2,3,4,5].map(level=>[level,[50.6,69.2]]));
 // Build 278: Warsztat dodatkowo przesuniety 4% szerokosci sceny w prawo; pion i skale zachowano.
 const workshopWidths=[8,13,16,19,22,23];
 const workshopAnchors={1:[87.0,69.2],2:[87.0,69.2],3:[86.7,69.2],4:[86.4,69.2],5:[86.0,69.2]};
 const tiles=buildingSpecs.map((b,i)=>{const level=view[b.id];const pos=b.id==='warehouse'?(warehouseAnchors[level]||positions[i]):b.id==='radio'?(radioAnchors[level]||positions[i]):b.id==='command'?(commandAnchors[level]||positions[i]):b.id==='kitchen'?(kitchenAnchors[level]||positions[i]):b.id==='clinic'?(clinicAnchors[level]||positions[i]):b.id==='workshop'?(workshopAnchors[level]||positions[i]):positions[i];const width=b.id==='warehouse'?warehouseWidths[level]:b.id==='radio'?radioWidths[level]:b.id==='command'?commandWidths[level]:b.id==='kitchen'?kitchenWidths[level]:b.id==='clinic'?clinicWidths[level]:b.id==='workshop'?workshopWidths[level]:widths[i<3?0:1][level];return `<button type="button" class="faction-scene-plot faction-plot-level-${level} ${factionSelected===b.id?'selected':''}" style="--caption-shift:${i>=3?73.5-pos[1]:0}cqw;--faction-x:${pos[0]}%;--faction-floor:${pos[1]}%;--faction-width:${width}%" data-faction-plot="${b.id}" aria-label="${esc(b.name)}, poziom ${level} z 5" aria-pressed="${factionSelected===b.id}"><img loading="eager" draggable="false" alt="" src="${visual.src(b.id,level)}?v=279"><span class="faction-plot-caption">${esc(b.name)} <b>${level}/5</b></span></button>`}).join('');
 const previewButtons=buildingSpecs.map(b=>`<div class="faction-preview-mini"><span>${esc(b.name)}</span><div class="faction-preview-steps"><button type="button" data-faction-preview-step="${b.id}:-1" ${view[b.id]<=0?'disabled':''} aria-label="Obniż poziom ${esc(b.name)}">−</button><strong>${view[b.id]}/5</strong><button type="button" data-faction-preview-step="${b.id}:1" ${view[b.id]>=5?'disabled':''} aria-label="Podnieś poziom ${esc(b.name)}">+</button></div></div>`).join('');
 
 const sceneImage=(id,n)=>`<img class="${n?'':'future26'}" src="./assets/faction/v262/${id}-${n||1}.webp" width="960" height="480" alt="">`;
 const sceneLabel=n=>n?'Poziom '+n+'/5':'Plac budowy';
 const sceneStatus=n=>factionPreview?`<span class="sim-label26">Symulacja · ${n}/5${n?'':' · Plac budowy'}</span>`:`<span>${sceneLabel(n)}</span>`;
 const modules=buildingSpecs.map(b=>{
 const n=view[b.id];return `<button type="button" class="ashen-v145-plain module26" data-faction-plot="${b.id}" aria-pressed="${b.id===selected.id}">
 <span class="art26">${sceneImage(b.id,n)}</span><span class="caption26"><strong>${b.name}</strong>${sceneStatus(n)}</span></button>`}).join('');
 return `<section class="board26"><div class="tools26"><h3>Budynki frakcji</h3>${onlyDemo?'': '<button data-page="expeditions">Ekspedycje</button>'}</div>
 ${factionPreview?'<div class="notice">Podgląd testowy · zmiany poziomów są tymczasowe. <button data-faction-preview-reset="1">Wróć do osady</button></div>':onlyDemo?'<p>Podgląd przykładowej osady</p>':''}
 <div class="grid26">${modules}</div>
 <figure class="scene26" aria-live="polite">
  <figcaption class="caption26"><strong>${selected.name}</strong><span class="scene-level26">${sceneStatus(shown)}${factionPreview&&!onlyDemo?`<small>Rzeczywisty poziom ${actual}/5</small>`: ''}</span></figcaption>
  <div class="art26">${sceneImage(selected.id,shown)}</div>
 </figure>
 ${!factionPreview&&!onlyDemo&&buildingDetails?buildingDetails:`<div class="scene-details26"><p>${selected.desc}</p>${buildingEffect(selected.id,shown)?`<strong>${factionPreview?'Premia w symulacji':'Premia ekspedycji'} · ${buildingEffect(selected.id,shown)}</strong>`:''}</div>`}
 <details class="faction-preview-panel" data-lab26 ${lab26?'open':''}><summary>Narzędzia testowe osady</summary>
 <div class="tools26">${nav26('pan',pan26?'Schowaj panoramę':'Pokaż panoramę osady',pan26)}</div>
 ${pan26?`<div class="faction-base-scene"><div class="faction-base-overlay">${tiles}</div></div>`:''}
 <div class="faction-preview-top"><strong>Symulacja poziomów — bez kosztów</strong><div class="actions"><button data-faction-preview-all="0">Wszystko 0</button><button data-faction-preview-all="1">Wszystko 1</button><button data-faction-preview-all="3">Wszystko 3</button><button data-faction-preview-all="5">Wszystko 5</button><button data-faction-preview-reset="1">Wróć do stanu bazy</button></div></div><div class="faction-preview-grid">${previewButtons}</div><p class="small muted">Przyciski + i − służą wyłącznie do oglądania kolejnych poziomów. Nie wydajesz materiałów i nie zmieniasz danych frakcji.</p></details></section>`;
}
function baseHtml(role){
 if(!base)return `<div class="panel clan-panel faction-base">${factionVisualScene({},true)}<p class="small muted">Podgląd bazy jest dostępny bez połączenia. Prawdziwa rozbudowa wymaga frakcji i serwera Supabase.</p></div>`;
 const stock=base.stock||{},levels=base.levels||{},wallet=window.ASHEN_FACTION_WALLET?.()||{};
 const authBound=bound26();
 const depositLocked=baseBusy||!authBound;
 const buildingCard=b=>{
  const level=Math.max(0,Math.min(5,num(levels[b.id]))),next=level+1,cost=costFor(next,b.id),ready=Object.entries(cost).every(([k,n])=>num(stock[k])>=n);
  const effect=n=>buildingEffect(b.id,n);
  const costs=Object.entries(cost).map(([k,n])=>{
   const missing=Math.max(0,n-num(stock[k]));
   return `<tr><td>${icon26(k)} ${resourceName(k)}</td><td>${fmt(stock[k])}</td><td>${fmt(n)}</td><td>${missing?`<span class="bad">${fmt(missing)}</span> <button data-fill26="${k}" title="Przygotuj wpłatę w skarbcu">Uzupełnij</button>`:'✓'}</td></tr>`}).join('');
  return `<div class="inspect26"><div><p>${b.desc}</p>${effect(level)?`<strong>Premia ekspedycji · ${effect(level)}${level<5?' → '+effect(next):''}</strong>`:''}</div>
  ${level>=5?'<strong class="good">Maksymalny poziom</strong>':`<div><div class="faction-ranking-scroll"><table class="faction-ranking-table"><thead><tr><th>Materiał</th><th>Zapasy</th><th>Koszt</th><th>Brakuje</th></tr></thead><tbody>${costs}</tbody></table></div>
  ${['leader','officer'].includes(role)?`<button data-base-build="${b.id}" ${baseBusy||!ready?'disabled':''}>Rozbuduj do poziomu ${next}</button>`:'<small>Rozbudowę zatwierdza lider lub oficer.</small>'}</div>`}</div>`;
 };const selected=buildingCard(buildingSpecs.find(b=>b.id===factionSelected)||buildingSpecs[0]);
 const ranks=(base.ranking||[]).map((r,i)=>`<tr><td><strong>${i+1}. ${esc(r.name||'Nieznany gracz')}</strong></td>${resourceSpecs.map(x=>`<td class="faction-num">${fmt(r[x.key])}</td>`).join('')}</tr>`).join('');
 const ranksHtml=`<div class="faction-ranking-scroll"><table class="faction-ranking-table"><thead><tr><th>Postać</th>${resourceSpecs.map(x=>`<th scope="col">${icon26(x.key)} <span>${x.label}</span></th>`).join('')}</tr></thead><tbody>${ranks||`<tr><td colspan="6" class="muted">Brak wpłat. Pierwszy wkład pojawi się tutaj.</td></tr>`}</tbody></table></div>`;
 const history=(base.history||[]).slice(0,30).filter(h=>filter26==='all'||(filter26==='build')===(h.action==='build')),pages=Math.max(1,Math.ceil(history.length/10));
 page26=Math.min(page26,pages-1);
 const logs=history.slice(page26*10,page26*10+10).map(h=>`<div class="faction-base-log"><span><strong>${esc(h.name||'Nieznany gracz')}</strong><br>${h.action==='build'?'Rozbudowa · '+esc(buildingSpecs.find(x=>x.id===h.building)?.name||'budynku'):'Wpłata · '+esc(resourceName(h.kind))}</span><strong>${h.action==='build'?'poziom '+fmt(h.level):'+'+fmt(h.amount)}</strong><small>${new Date(h.at).toLocaleString('pl-PL')}</small></div>`).join('');

 if(tab26==='base'){
 const previewLevels=factionPreview?window.ASHEN_FACTION_VISUAL.clean(factionPreviewLevels):null;
 const metrics=[['Punkty życia','kitchen',n=>'+'+2*num(n)+'%'],['Pancerz','clinic',n=>'+'+num(n)],['Obrażenia','workshop',n=>'+'+num(n)+'%']];
 const bonuses=metrics.map(([label,id,value])=>previewLevels?`<div class="compare26"><small>${label}</small><span class="actual26">Rzeczywista <strong>${value(levels[id])}</strong></span><span class="sim-label26">Symulowana <strong>${value(previewLevels[id])}</strong></span></div>`:meter26(label,value(levels[id]))).join('');
 return `<div class="panel clan-panel faction-base">${factionVisualScene(levels,false,selected)}<h4>${factionPreview?'Premie ekspedycji · rzeczywiste i symulowane':'Aktywne premie ekspedycji'}</h4><div class="meters26">${bonuses}</div><small>${factionPreview?'W drużynie działają wyłącznie premie rzeczywiste.':'Premie z rzeczywistych poziomów budynków.'} Dodatkowe wsparcie opłaca organizator ekspedycji.</small></div>`;
 }
 const walletHtml=resourceSpecs.map(x=>`${icon26(x.key)} ${x.label}: <strong>${fmt(wallet[x.key])}</strong>`).join(' · ');
 const stockHtml=resourceSpecs.map(x=>meter26(icon26(x.key)+x.label,fmt(stock[x.key]))).join('');
 return `<div class="panel clan-panel faction-base"><h3>Zapasy frakcji</h3><p class="small muted">Dostępne saldo po wydatkach na rozbudowę.</p><div class="meters26">${stockHtml}</div><details class="faction-contribute" open><summary>Wpłać materiały do frakcji</summary><p class="small muted">Twoje zapasy: ${walletHtml}</p><p class="small muted">Wpłata jest dobrowolna i nieodwracalna. Wymaga powiązania postaci z kontem online oraz synchronizacji zapisu.</p>${!authBound?'<div class="notice deposit-notice26">Połącz aktywną postać z kontem online, aby móc wpłacać materiały. <button data-cloud-open>Konto online</button></div>':''}<div class="faction-contribute-form${!authBound?' form-locked26':''}"><select class="input" id="base-kind" aria-label="Materiał do wpłaty" ${depositLocked?'disabled':''}>${resourceSpecs.map(x=>`<option value="${x.key}">${x.label}</option>`).join('')}</select><input id="base-amount" class="input" type="number" min="1" max="5000" step="1" value="10" aria-label="Ilość materiałów" ${depositLocked?'disabled':''}><button type="button" data-wallet-max ${depositLocked?'disabled':''}>Maks.</button><button class="primary" data-base-deposit="1" ${depositLocked?'disabled':''}>Wpłać</button></div></details><div class="faction-ranking"><h3>Wkład członków frakcji</h3><p class="small muted">Łączne wpłaty odnotowane w historii frakcji, również materiały zużyte na rozbudowę.</p>${ranksHtml}</div><details class="faction-details" data-log26 ${history26?'open':''}><summary>Historia wpłat i rozbudowy · ostatnie 30 działań</summary>
 <div class="tools26"><div>${['Wszystkie','Wpłaty','Rozbudowa'].map((l,i)=>nav26(['all','deposit','build'][i],l,filter26===['all','deposit','build'][i])).join('')}</div></div>
 ${logs||'<p>Brak działań dla wybranego filtra.</p>'}${pages>1?`<div class="tools26"><button data-f26="prev" ${page26?'':'disabled'}>Poprzednia</button>Strona ${page26+1} z ${pages}<button data-f26="next" ${page26+1>=pages?'disabled':''}>Następna</button></div>`:''}</details></div>`;
}
function clanHtml(){
 ensure();
 const intro='<h2>Frakcje <button class="ashen-v145-plain help26" data-help26 aria-label="Zasady frakcji">ⓘ</button></h2>';
 if(!active())return `<section class="section ashen-clan-page"><div class="clan-header"><div>${intro}</div></div><div class="notice">Połącz konto online, aby założyć frakcję lub przyjąć zaproszenie.</div>${factionVisualScene({},true)}</section>`;
 const c=state?.clan,role=state?.my_role,members=state?.members||[],invites=state?.invitations||[],pending=state?.pending_sent||[],candidates=state?.candidates||[];
 const header=`<section class="section ashen-clan-page"><div class="clan-header"><div>${intro}${c?`<h3>[${esc(c.tag)}] ${esc(c.name)}</h3>${c.description?'<p>'+esc(c.description)+'</p>':''}`:''}</div>${c?`<div class="meters26">${meter26('Rola',roleName(role))}${meter26('Skład',members.length+'/30')}</div>`:''}<button class="ashen-v145-button" data-clan-refresh="1" ${loading||busy?'disabled':''}>↻ Odśwież</button></div>${error?`<div class="notice">⚠ ${esc(error)}</div>`:''}${info?`<div class="notice">✓ ${esc(info)}</div>`:''}${loading?'<p class="small muted">Pobieranie danych frakcji…</p>':''}`;
 if(!state)return header+(!loading?'<p class="muted">Nie udało się pobrać danych. Kliknij Odśwież.</p>':'')+'</section>';
 const invitations=invites.length?`<div class="panel clan-panel"><h3>Zaproszenia (${invites.length})</h3>${invites.map(i=>`<div class="clan-member"><div><strong>[${esc(i.tag)}] ${esc(i.name)}</strong><p class="small muted">Zaprasza ${esc(i.sender)} · do ${new Date(i.expires_at).toLocaleString('pl-PL')}</p></div><div class="actions"><button class="primary" data-clan-accept="${i.id}">Dołącz</button><button class="ashen-v145-button" data-clan-reject="${i.id}">Odrzuć</button></div></div>`).join('')}</div>`:'';
 if(!c)return header+invitations+factionVisualScene({},true)+`<div class="panel clan-panel"><h3>Załóż własną frakcję</h3><p class="small muted">Maksymalnie 30 członków. Nazwa i skrót muszą być unikalne.</p><div class="faction-create-grid"><div><label for="clan-name">Nazwa frakcji</label><input class="input" id="clan-name" maxlength="40" placeholder="np. Strażnicy Pustkowi"></div><div><label for="clan-tag">Skrót (2–5 znaków)</label><input class="input" id="clan-tag" maxlength="5" placeholder="np. STRAZ"></div></div><label for="clan-description">Opis</label><textarea class="input" id="clan-description" maxlength="400" rows="2" placeholder="Kim jesteście?"></textarea><div class="actions"><button class="primary" data-clan-create="1" ${busy?'disabled':''}>Utwórz frakcję</button></div></div></section>`;
 const memberRows=members.map(m=>`<div class="clan-member"><div><span class="v12-initial">${m.origin?`<img alt="" src="./assets/characters/${['fighter','tech'].includes(m.origin)?m.origin:'scout'}-${m.gender==='female'?'f':'m'}.webp">`:esc(String(m.name||'?')[0])}</span><strong>${esc(m.name)}</strong> <span class="tag">${roleName(m.role)}</span><p class="small muted">Opublikowany poziom ${Number(m.level)||'—'}${m.user_id===user()?' · Ty':''}</p></div><div class="actions"><button class="ashen-v145-button" data-clan-profile="${m.user_id}">Profil</button>${role==='leader'&&m.user_id!==user()?`<details><summary>Zarządzaj</summary><div>${m.role==='member'?`<button class="ashen-v145-button" data-clan-manage="promote" data-clan-target="${m.user_id}">Awansuj</button>`:m.role==='officer'?`<button class="ashen-v145-button" data-clan-manage="demote" data-clan-target="${m.user_id}">Degraduj</button>`:''}<button class="ashen-v145-button" data-clan-manage="kick" data-clan-target="${m.user_id}">Usuń</button></div></details>`:''}</div></div>`).join('');
 const membersPanel=`<div class="panel clan-panel"><h3>Członkowie</h3><div class="faction-member-list">${memberRows||'<p class="muted">Brak członków</p>'}</div></div>`;
 const inviteLocked=!candidates.length||pending.length>=10||busy;
 const invitePanel=['leader','officer'].includes(role)?`<div class="panel clan-panel"><h3>Zaproś gracza</h3><p class="muted small">Zaproszenia ważne 7 dni · oczekujące <strong>${pending.length}/10</strong>.</p>${pending.length>=10?'<p class="small muted">Osiągnięto limit oczekujących zaproszeń.</p>':''}<div class="actions"><select id="clan-target" class="input" aria-label="Gracz do zaproszenia" ${inviteLocked?'disabled':''}>${candidates.length?'':'<option disabled selected>Brak graczy do zaproszenia</option>'}${candidates.map(p=>`<option value="${p.user_id}">${esc(p.name)} · poziom ${Number(p.level)||1}</option>`).join('')}</select><button class="ashen-v145-button" data-clan-invite="1" ${inviteLocked?'disabled':''}>Zaproś</button></div>${pending.length?`<details class="faction-details"><summary>Wysłane zaproszenia (${pending.length})</summary>${pending.map(i=>`<p class="small muted">${esc(i.name)} · do ${new Date(i.expires_at).toLocaleString('pl-PL')}</p>`).join('')}</details>`:''}</div>`:'';

 const leaveLocked=role==='leader'&&members.length>1;
 const managePanel=`<details open class="faction-management panel clan-panel"><summary>Zarządzanie frakcją</summary><p class="small muted">${role==='leader'?(leaveLocked?`Rozwiązanie frakcji niedostępne · pozostali członkowie: ${members.length-1}. Usuń ich w zakładce Członkowie.`:'Jesteś jedynym członkiem. Możesz rozwiązać frakcję.'):'Opuszczenie frakcji nie usuwa postaci ani wyposażenia.'}</p><button class="ashen-v145-button" data-clan-leave="1" ${leaveLocked||busy?'disabled':''}>${role==='leader'?'Rozwiąż pustą frakcję':'Opuść frakcję'}</button></details>`;
 const nav=Object.entries(tabs26).map(([k,l])=>nav26(k,l,k===tab26)).join('');
 return header+invitations+`<div class="nav26">${nav}</div>`+(tab26==='members'?membersPanel+invitePanel:tab26==='manage'?managePanel:baseHtml(role))+'</section>';
}
async function change(fn){if(busy||loading)return;busy=true;error='';info='';redraw();try{const text=await fn();info=text||'Zapisano zmiany.';const id=identity(),n=++requests;const data=await rpc('ashen_clan_state');if(n===requests&&id===identity()){state=data;await loadBase();}}catch(e){setError(e)}finally{busy=false;redraw()}}
document.addEventListener('toggle',e=>{if(!e.target.isConnected)return;if(e.target.hasAttribute('data-log26'))history26=e.target.open;if(e.target.hasAttribute('data-lab26')){lab26=e.target.open;if(!lab26&&pan26){pan26=false;redraw()}}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-help26')){
 const d=document.createElement('dialog');d.className='pvp25-rules';d.innerHTML='<h3>Frakcje</h3><p>Wybierz budynek w Osadzie, aby zobaczyć koszt kolejnego poziomu. Lider i oficerowie mogą rozbudowywać bazę ze wspólnych zapasów.</p><p>W Skarbcu możesz wpłacić materiały. Wpłaty są nieodwracalne. Kuchnia, lecznica i warsztat zapewniają premie podczas ekspedycji.</p><form method="dialog"><button>Zamknij</button></form>';document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return}
 const cmd=b.dataset.f26;
 if(cmd){
 if(Object.hasOwn(tabs26,cmd)){tab26=cmd;factionPreview=false;lab26=pan26=false}
 else if(cmd==='pan'){pan26=!pan26;lab26=true}
 else if(['deposit','build','all'].includes(cmd)){filter26=cmd;page26=0;history26=true}
 else if(['prev','next'].includes(cmd)){page26=Math.max(0,page26+(cmd==='next'?1:-1));history26=true}
 redraw();return}
 if(b.dataset.fill26&&base&&!factionPreview){
 const k=b.dataset.fill26,n=costFor(num(base.levels?.[factionSelected])+1,factionSelected)[k]-num(base.stock?.[k]);
 if(!(n>0))return;tab26='stock';redraw();
 const kind=document.getElementById('base-kind'),amount=document.getElementById('base-amount');
 if(kind&&amount){kind.value=k;amount.value=Math.min(5000,n);amount.focus();amount.scrollIntoView({block:'center'})}return}

 if(b.hasAttribute('data-wallet-max')){if(!bound26()||baseBusy)return;const k=document.getElementById('base-kind').value;document.getElementById('base-amount').value=Math.min(5000,Math.max(0,num(window.ASHEN_FACTION_WALLET?.()?.[k])));return}

 if(b.dataset.factionPlot){if(buildingSpecs.some(x=>x.id===b.dataset.factionPlot)){factionSelected=b.dataset.factionPlot;redraw();document.querySelector('.scene26')?.scrollIntoView({block:'nearest'})}return}
 if(b.hasAttribute('data-faction-preview-reset')){factionPreview=false;factionPreviewLevels=window.ASHEN_FACTION_VISUAL?.clean(base?.levels)||{};redraw();return}
 if(b.dataset.factionPreviewAll!==undefined){lab26=true;if(!factionPreview){factionPreview=true;factionPreviewLevels=window.ASHEN_FACTION_VISUAL?.clean(base?.levels)||{}}const v=window.ASHEN_FACTION_VISUAL?.clamp(b.dataset.factionPreviewAll)||0;factionPreviewLevels=Object.fromEntries(buildingSpecs.map(x=>[x.id,v]));redraw();return}
 if(b.dataset.factionPreviewStep){lab26=true;if(!factionPreview){factionPreview=true;factionPreviewLevels=window.ASHEN_FACTION_VISUAL?.clean(base?.levels)||{}}const [id,delta]=b.dataset.factionPreviewStep.split(':');if(!buildingSpecs.some(x=>x.id===id)||![-1,1].includes(Number(delta)))return;const v=window.ASHEN_FACTION_VISUAL;factionPreviewLevels[id]=v.clamp((factionPreviewLevels[id]||0)+Number(delta));factionSelected=id;redraw();return}
 if(b.hasAttribute('data-base-deposit')){
  if(!bound26()||baseBusy)return;
  const kind=document.getElementById('base-kind')?.value,amount=Number(document.getElementById('base-amount')?.value);
  if(!resourceSpecs.some(x=>x.key===kind)||!Number.isSafeInteger(amount)||amount<1||amount>5000){error='Wpisz liczbę od 1 do 5000.';redraw();return}
  const local=window.ASHEN_FACTION_WALLET?.()||{};
  if(num(local[kind])<amount){error='Nie masz tylu materiałów w aktywnej postaci.';redraw();return}
  if(!confirm(`Wpłacić ${amount} × ${resourceName(kind)} do wspólnej bazy? Nie można cofnąć wpłaty.`))return;
  void baseAction(async()=>{
   if(cloud()?.getBoundSlot()!==cloud()?.currentSlot())throw Error('Połącz aktywny profil z kontem online.');
   // Block concurrent automatic publication while server debits the cloud save.
   await window.ASHEN_ONLINE?.pauseSync?.();
   try{
    await rpc('ashen_faction_base_deposit',{p_kind:kind,p_amount:amount});
    try{window.ASHEN_FACTION_APPLY_PAYMENT?.(kind,amount)}catch(e){
     error='Wpłata zatwierdzona na serwerze. Zapis lokalny wymaga ręcznej synchronizacji; nie wysyłaj starej postaci do chmury.';throw e;
    }
    info=`Wpłacono ${amount} × ${resourceName(kind)}.`;
   }finally{window.ASHEN_ONLINE?.resumeSync?.()}
  });return;
 }

 if(b.dataset.baseBuild){const building=b.dataset.baseBuild;
  if(!buildingSpecs.some(x=>x.id===building))return;
  if(!confirm('Rozbudować budynek za zasoby frakcji?'))return;
  void baseAction(async()=>{await rpc('ashen_faction_base_build',{p_building:building});info='Budynek rozbudowany!'});return;
 }
 if(b.hasAttribute('data-clan-profile')){window.ASHEN_OPEN_PLAYER?.(b.dataset.clanProfile);return}
 if(b.hasAttribute('data-clan-refresh')){void refresh();return}
 if(b.hasAttribute('data-clan-create')){const p_name=document.getElementById('clan-name')?.value?.trim(),p_tag=document.getElementById('clan-tag')?.value?.trim(),p_description=document.getElementById('clan-description')?.value||'';if(!p_name||!p_tag){error='Podaj nazwę i skrót.';redraw();return}if(!confirm(`Utworzyć frakcję „${p_name}” [${p_tag.toUpperCase()}]?`))return;void change(async()=>{await rpc('ashen_clan_create',{p_name,p_tag,p_description});return 'Frakcja utworzona!'})}
 if(b.hasAttribute('data-clan-invite')){if(!['leader','officer'].includes(state?.my_role)||busy||(state?.pending_sent||[]).length>=10)return;const p_recipient=document.getElementById('clan-target')?.value;if(!p_recipient)return;void change(async()=>{await rpc('ashen_clan_invite',{p_recipient});return 'Zaproszenie wysłane.'})}
 if(b.hasAttribute('data-clan-accept')){const p_invite=Number(b.dataset.clanAccept);void change(async()=>{await rpc('ashen_clan_respond',{p_invite,p_accept:true});return 'Dołączono do frakcji.'})}
 if(b.hasAttribute('data-clan-reject')){const p_invite=Number(b.dataset.clanReject);void change(async()=>{await rpc('ashen_clan_respond',{p_invite,p_accept:false});return 'Zaproszenie odrzucone.'})}
 if(b.dataset.clanManage){const action=b.dataset.clanManage,target=b.dataset.clanTarget;if(action==='kick'&&!confirm('Usunąć tego członka z frakcji?'))return;void change(async()=>{await rpc('ashen_clan_manage',{p_target:target,p_action:action});return 'Zmieniono uprawnienia członka.'})}
 if(b.hasAttribute('data-clan-leave')){if(!state?.clan||busy||(state.my_role==='leader'&&(state.members||[]).length>1))return;if(!confirm(state?.my_role==='leader'?'Rozwiązać frakcję? To działanie jest nieodwracalne.':'Opuścić frakcję?'))return;void change(async()=>{await rpc('ashen_clan_leave');return 'Opuszczono frakcję.'})}
});
window.ASHEN_CLANS={html:clanHtml,refresh};
})();