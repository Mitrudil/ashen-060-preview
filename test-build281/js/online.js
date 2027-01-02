/* ASHEN v0.2.6.1 online PvP + inbox (separate from existing local test battles).
 * No secret keys. Online match is settled in PostgreSQL via authenticated RPC.
 * This is a private testing build; uploaded equipment/stats are not anti-cheat validated.
 */
(()=>{'use strict';
let opponents=[],reports=[],mail=[],expeditionNotices=[],busy=false,error='',notice='',openedReport=null,openedReportSide='attack',reportContext='pvp',openedMail=null,mailFolder='inbox',loaded=false;
let factionMateIds=new Set(),factionMembershipChecked=false;
let pvpSearch='',pvpFilter='all',pvpPage=0,pvpTotal=0,pvpPagedServer=false,pvpLocalResults=[];
const PVP_PAGE_SIZE=20;
let histSide='all',histResult='all',histName='',histCharacter='current',histPage=0,histOpen=false,histShowTests=false;
function testFight(r){return Boolean(r?.testZMode?.attacker||r?.testZMode?.defender)}
function historyEntry(x){const r=x.report||{},own=x.side==='defense'?1:0,f=[r.attacker||{},r.defender||{}];return {x,r,own:f[own],enemy:f[1-own],result:battleResult(r,own),side:own?'defense':'attack',test:testFight(r)}}
function activeHistoryName(){try{return JSON.parse(activeRaw()||'{}').name||''}catch{return ''}}
function pvpHistory(){
 const all=reports.map(historyEntry),current=activeHistoryName(),chars=[...new Set(all.map(h=>h.own.name).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pl'));
 const scoped=all.filter(h=>histCharacter==='all'||(histCharacter==='current'?(current?h.own.name===current:false):h.own.name===histCharacter.slice(5)));
 const filtered=scoped.filter(h=>(histShowTests||!h.test)&&(histSide==='all'||h.side===histSide)&&(histResult==='all'||h.result===histResult)&&(!histName||String(h.enemy.name||'').toLocaleLowerCase('pl').includes(histName.toLocaleLowerCase('pl'))));
 const pages=Math.max(1,Math.ceil(filtered.length/10));histPage=Math.min(histPage,pages-1);
 const btn=(attr,v,l,sel)=>`<button type="button" class="ashen-pvp139-btn ${sel?'primary':''}" data-pvp-hist-${attr}="${esc(v)}" aria-pressed="${sel}">${l}</button>`;
 const rows=filtered.slice(histPage*10,histPage*10+10).map(h=>`<article class="pvp25-history-row"><div class="pvp25-history-person">${portrait(h.enemy)}<div><strong class="${h.result==='Zwycięstwo'?'good':h.result==='Porażka'?'bad':''}">${esc(h.result||'Wynik nieznany')}</strong> · ${h.side==='attack'?'Atak':'Obrona'} — ${esc(h.enemy.name||'Nieznany gracz')}${h.test?' <span class="pvp25-test">Test Z</span>':''}<small>${histCharacter==='all'?esc(h.own.name||'Postać nieznana')+' · ':''}${esc(fmt(h.x.created_at))}${Array.isArray(h.r.rounds)&&h.r.rounds.length?' · '+roundLabel(h.r.rounds.length):''}</small></div></div><button type="button" class="ashen-pvp139-btn" data-online-report="${esc(h.x.id)}">Zobacz raport</button></article>`).join('');
 const opts=[['current','Aktualna postać'+(current?' — '+current:'')],['all','Całe konto'],...chars.map(n=>['name:'+n,n])];
 const stats=scoped.filter(h=>!h.test),wins=stats.filter(h=>h.result==='Zwycięstwo').length,losses=stats.filter(h=>h.result==='Porażka').length,draws=stats.filter(h=>h.result==='Remis').length,known=wins+losses+draws,unknown=stats.length-known,tests=scoped.length-stats.length;
 const counts=[stats.filter(h=>h.side==='attack').length,stats.filter(h=>h.side==='defense').length,wins,known?Math.round(100*wins/known)+'%':'—'];
 const countLabel=`${filtered.length} z ${scoped.length} raportów zakresu${histCharacter==='all'?'':` · ${all.length} na koncie`}`;
 return `<section class="ashen-pvp139-section ashen-pvp139-metal pvp25-history"><details id="pvp25-history" ${histOpen?'open':''}><summary><strong>Historia pojedynków</strong><small>${loaded?countLabel:'Historia niezaładowana'}</small></summary><div class="pvp25-history-controls"><label>Postać <select data-pvp-hist-character>${opts.map(([v,l])=>`<option value="${esc(v)}" ${histCharacter===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label><div class="pvp25-stat-heading"><strong>Statystyki pojedynków</strong><small>Bez walk Test Z · dostępne raporty wybranej postaci lub konta</small></div><div class="pvp25-stats">${['Ataki','Obrony','Zwycięstwa','Skuteczność'].map((l,i)=>`<div><small>${l}</small><strong ${i===2||i===3?'class="pvp25-win"':''}>${loaded?counts[i]:'—'}</strong></div>`).join('')}</div>${loaded?`<div class="pvp25-balance"><span class="pvp25-win">Zwycięstwa: <b>${wins}</b></span><span class="pvp25-loss">Porażki: <b>${losses}</b></span><span class="pvp25-draw">Remisy: <b>${draws}</b></span>${unknown?`<span>Nieznany wynik: <b>${unknown}</b></span>`:''}</div>`:''}<small class="muted">Skuteczność = zwycięstwa / wszystkie walki o znanym wyniku (łącznie z remisami). Filtry listy nie zmieniają statystyk.</small><div class="pvp25-test-filter">${btn('tests',histShowTests?'hide':'show',`${histShowTests?'Ukryj':'Pokaż'} walki testowe (${tests})`,histShowTests)}<small>${histShowTests?'Lista obejmuje walki Test Z.':'Walki Test Z są ukryte na liście.'}</small></div><div class="ashen-pvp141-filters">${[['all','Wszystkie'],['attack','Ataki'],['defense','Obrony']].map(([v,l])=>btn('side',v,l,histSide===v)).join('')}</div><div class="ashen-pvp141-filters">${[['all','Wszystkie wyniki'],['Zwycięstwo','Zwycięstwa'],['Porażka','Porażki'],['Remis','Remisy']].map(([v,l])=>btn('result',v,l,histResult===v)).join('')}</div><form data-pvp-hist-search><input class="input" type="search" aria-label="Nick przeciwnika w historii" placeholder="Nick przeciwnika" maxlength="60" value="${esc(histName)}"><button type="submit" class="ashen-pvp139-btn">Szukaj</button></form></div><div>${rows||'<p class="muted">Brak raportów dla wybranych kryteriów.</p>'}</div>${pages>1?`<div class="ashen-pvp141-pagination"><button type="button" class="ashen-pvp139-btn" data-pvp-hist-page="prev" ${histPage===0?'disabled':''}>Poprzednia</button><span>Strona ${histPage+1} z ${pages}</span><button type="button" class="ashen-pvp139-btn" data-pvp-hist-page="next" ${histPage===pages-1?'disabled':''}>Następna</button></div>`:''}</details></section>`;
}
let timer=null,lastSynced='',syncing=false,dirty=false,observed='',syncMessage='',syncPaused=0,revisionConflict=false;
let mailSelected=new Set(),replyDraft='',replyBusy=false;
const expeditionRoundCounts=new Map();
let expeditionMailReport=null,expeditionMailLoading=false,expeditionMailError='';
let openedBattleId=null,shareBusy=false,shareFeedback='',shareTokenCache=new Map(),reportMinimized=false;
let pvpZLabFamily='reinforced',pvpZLabReport=null,pvpZLabOpen=false;
let onlineTestZ=null;
const cloud=()=>window.ASHEN_CLOUD;
const auth=()=>!!(cloud()?.getClient()&&cloud()?.getSession());
const bound=()=>auth()&&cloud()?.getBoundSlot()===cloud()?.currentSlot();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>new Date(v).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw'});
const msg=e=>String(e?.message||e||'Błąd połączenia').slice(0,250);
function draw(){window.ASHEN_FORCE_RENDER?.()}
function myPvpLevel(){try{return Math.max(1,Number(JSON.parse(activeRaw()||'{}').level)||1)}catch(_){return 1}}
function filteredLocalOpponents(){
 const query=pvpSearch.trim().toLocaleLowerCase('pl');
 const level=myPvpLevel();
 const recent=new Set(reports.filter(x=>x.side==='attack').map(x=>String(x.report?.defender?.user_id||x.defender_id||'')));
 const recentNames=new Set(reports.filter(x=>x.side==='attack').map(x=>String(x.report?.defender?.name||'').toLocaleLowerCase('pl')));
 return opponents.filter(p=>(!query||String(p.name||'').toLocaleLowerCase('pl').includes(query))&&(pvpFilter!=='similar'||Math.abs((Number(p.level)||1)-level)<=5)&&(pvpFilter!=='recent'||(recent.has(String(p.user_id))||recentNames.has(String(p.name||'').toLocaleLowerCase('pl'))))).sort((a,b)=>pvpFilter==='recent'?new Date(b.updated_at)-new Date(a.updated_at):(Number(b.level)||0)-(Number(a.level)||0));
}
async function loadPvpOpponents(){
 if(!auth()){pvpPagedServer=false;pvpTotal=0;pvpLocalResults=[];return}
 try{
  const data=await rpc('ashen_online_search',{p_query:pvpSearch.trim(),p_filter:pvpFilter,p_level:myPvpLevel(),p_limit:PVP_PAGE_SIZE,p_offset:pvpPage*PVP_PAGE_SIZE});
  if(!Array.isArray(data))throw Error('Nieprawidłowa odpowiedź wyszukiwania');
  pvpPagedServer=true;pvpLocalResults=data;
  pvpTotal=data.length?Number(data[0].total_count)||0:0;
 }catch(e){
  const missing=e?.code==='PGRST202'||e?.code==='42883'||/ashen_online_search|Could not find the function/i.test(msg(e));
  if(!missing)throw e;
  pvpPagedServer=false;
  const all=filteredLocalOpponents();pvpTotal=all.length;pvpLocalResults=all.slice(pvpPage*PVP_PAGE_SIZE,(pvpPage+1)*PVP_PAGE_SIZE);
 }
}
async function updatePvpList(){
 if(busy||!auth())return;
 busy=true;error='';draw();
 try{await loadPvpOpponents()}catch(e){error='Wyszukiwanie PvP: '+msg(e)}finally{busy=false;draw()}
}

// Session-scoped restoration protects an open report when browser tabs are suspended/reloaded.
const REPORT_SESSION_KEY='ashen-online-open-report-v04927';
function rememberOpenReport(){
 try{
  const uid=cloud()?.getSession()?.user?.id;
  if(!uid||!openedReport){sessionStorage.removeItem(REPORT_SESSION_KEY);return}
  sessionStorage.setItem(REPORT_SESSION_KEY,JSON.stringify({uid,report:openedReport,side:openedReportSide,battleId:openedBattleId,minimized:reportMinimized}));
 }catch(_){}
}
function restoreOpenReport(){
 if(openedReport||!auth())return;
 try{
  const saved=JSON.parse(sessionStorage.getItem(REPORT_SESSION_KEY)||'null');
  if(!saved||saved.uid!==cloud()?.getSession()?.user?.id||!saved.report||typeof saved.report!=='object')return;
  openedReport=saved.report;openedReportSide=saved.side==='defense'?'defense':'attack';
  openedBattleId=Number(saved.battleId)||null;reportMinimized=!!saved.minimized;
 }catch(_){}
}
function dismissReport(){openedReport=null;openedBattleId=null;reportMinimized=false;reportContext='pvp';shareFeedback='';rememberOpenReport()}
function onlinePageChanged(next){if(openedReport)rememberOpenReport()}
function reportResumeButton(){return openedReport?`<button type="button" data-online-resume-report="1" class="ashen-report-resume">📄 ${reportMinimized?'Wróć do raportu':'Schowaj raport'}</button>`:''}

async function rpc(name,args={}){const c=cloud()?.getClient();if(!c||!auth())throw Error('Najpierw zaloguj się do Konta online.');const {data,error}=await c.rpc(name,args);if(error)throw error;return data}
async function refresh(){if(!auth()){factionMateIds.clear();factionMembershipChecked=false;opponents=[];reports=[];mail=[];expeditionNotices=[];loaded=false;onlineTestZ=null;pvpLocalResults=[];pvpTotal=0;draw();return}
 if(busy)return;busy=true;error='';draw();try{
  const [a,b,c,d]=await Promise.all([rpc('ashen_online_list'),rpc('ashen_online_reports'),rpc('ashen_online_messages'),rpc('ashen_expedition_inbox')]);
  opponents=a||[];reports=b||[];mail=c||[];expeditionNotices=d||[];loaded=true;restoreOpenReport();
  try { const ownFaction=await rpc('ashen_clan_state');factionMateIds=new Set(ownFaction?.clan?(ownFaction.members||[]).map(m=>String(m.user_id)):[]);factionMembershipChecked=true; } catch (_) { factionMateIds.clear();factionMembershipChecked=false; }
  await loadPvpOpponents();
  try{onlineTestZ=await rpc('ashen_pvp_test_z_status')}catch(_){onlineTestZ=null}
  void window.ASHEN_EXPEDITIONS?.autoGrantRewards?.();
 }catch(e){error='Nie można wczytać PvP online: '+msg(e)+'. Sprawdź, czy uruchomiono 003_online_pvp.sql w projekcie ASHEN.';}finally{busy=false;draw()}}
function missionBusy411(){try{return !!JSON.parse(activeRaw()||"{}").mission}catch{return true}}
function activeRaw(){const slot=cloud()?.currentSlot();if(!slot)return '';return localStorage.getItem(slot==='main'?'ashen-save-v010':'ashen-dev-slot-v021:'+slot)||''}
function syncedOrIdle(raw){
 if(raw===lastSynced)return true;
 if(!raw||!lastSynced)return false;
 try{return cloud()?.sameOrIdleTick?.(JSON.parse(raw),JSON.parse(lastSynced))===true}catch{return false}
}
async function publish(){
 if(!bound()||syncing||syncPaused||revisionConflict)return;
 const account=cloud().getSession().user.id,slot=cloud().currentSlot(),project=cloud().getProjectUrl(),current=activeRaw();
 if(!current||syncedOrIdle(current))return;
 syncing=true;syncMessage='Zapisywanie w chmurze…';
 try{
  const save=JSON.parse(current);if(!save?.created)return;
  // Persist character inventory independently from PvP profile publication.
  // The modern gear contract is fail-closed for PvP until the server is upgraded.
  const audit=window.Ashen060PvpContract.auditSave(save,window.Ashen060Quality);
  const snapshot=audit.equippedModern?null:window.ASHEN_GET_ONLINE_SNAPSHOT?.();
  const expeditionSnapshot=window.ASHEN_GET_EXPEDITION_SNAPSHOT?.();
  if(!expeditionSnapshot)throw Error('Nie można przygotować migawki ekspedycji.');
  window.Ashen060PvpContract.assertSnapshot(expeditionSnapshot);
  if(!audit.equippedModern){
   if(!snapshot)throw Error('Nie udało się przygotować statystyk postaci.');
   window.Ashen060PvpContract.assertReady(save,snapshot,window.Ashen060Quality,window.ASHEN_BUILD);
  }
  // Check identity before sending. Never mix a snapshot from one slot with another account.
  if(!bound()||cloud().currentSlot()!==slot||cloud().getSession()?.user?.id!==account||cloud().getProjectUrl()!==project)return;
  const c=cloud().getClient();
  const expected=cloud().getRevision();
  if(expected===null)throw Error('Brak bazowej rewizji. Pobierz postać z chmury lub wyślij ręcznie przed autosave.');
  const next=await cloud().saveCas(save,expected);
  if(!bound()||cloud().currentSlot()!==slot||cloud().getSession()?.user?.id!==account||cloud().getProjectUrl()!==project)return;
  if(!cloud().acceptRevision(expected,next,slot,account,project))throw Error('Rewizja została zmieniona w innej karcie. Pobierz najnowszy zapis.');
  // V158.2: saveCas atomowo zapisał też profil bojowy dla tej rewizji.
  // Nie wysyłaj drugiego niezależnego zapisu, który mógłby utworzyć konflikt.
  // A profile publication may finish after a new local change; we requeue the latest version.
  let legacyPvpSuspended=false;
  if(snapshot){
   await rpc('ashen_publish_profile',{p_snapshot:snapshot});
  }else{
   // Optional SQL 046 suspends a stale defender snapshot. Until installed,
   // continue saving the character but do not claim that PvP is protected.
   try{legacyPvpSuspended=(await rpc('ashen_060_suspend_legacy_pvp'))===true}
   catch(e){
    const notInstalled=e?.code==='PGRST202'||e?.code==='42883';
    if(!notInstalled)throw e;
   }
  }
  if(bound()&&cloud().currentSlot()===slot&&cloud().getSession()?.user?.id===account&&cloud().getProjectUrl()===project){
   lastSynced=current;syncMessage=snapshot?'Zapis i profil PvP zsynchronizowane':legacyPvpSuspended?'Postać zapisana; stary profil PvP zawieszony':'Postać zapisana; stary profil PvP może być nieaktualny (brak SQL 046)';
   if(error.startsWith('Automatyczny zapis'))error='';
  }
 }catch(e){
  const conflict=/STALE_SAVE_REVISION|NIEPOTWIERDZONY_ZAPIS|Brak bazowej rewizji|Zapis w chmurze zmienił się|Rewizja została zmieniona/.test(String(e?.message||e));
  if(conflict)revisionConflict=true;
  syncMessage=conflict?'Konflikt zapisu — porównaj zapisy w Koncie online':'Błąd synchronizacji';
  error='Automatyczny zapis online: '+msg(e);
 }
 finally{
  syncing=false;
  const queued=dirty;dirty=false;
  if(bound()&&activeRaw()!==lastSynced&&(queued||syncMessage==='Błąd synchronizacji'))scheduleSync(syncMessage==='Błąd synchronizacji'?10000:1800);
  if(typeof window.ASHEN_RENDER_AFTER_AUTOSAVE==='function')window.ASHEN_RENDER_AFTER_AUTOSAVE();else draw();
 }
}
async function flushSync(){
 if(!bound()||syncPaused||revisionConflict)return false;
 const who=cloud().getSession()?.user?.id,slot=cloud().currentSlot();
 for(let i=0;i<4;i++){
  for(let j=0;syncing&&j<200;j++)await new Promise(r=>setTimeout(r,50));
  if(syncing||!bound()||cloud().getSession()?.user?.id!==who||cloud().currentSlot()!==slot)return false;
  if(syncedOrIdle(activeRaw()))return true;
  await publish();
  if(syncedOrIdle(activeRaw())&&bound())return true;
 }
 return false;
}
// V154: publikacja osobnych parametrów Ekspedycji, także bez zmian w zapisie.
// Nigdy nie dopuszczaj do walki na starym profilu PvP.
async function ensureExpeditionProfile(){
 const account=cloud()?.getSession()?.user?.id,slot=cloud()?.currentSlot(),project=cloud()?.getProjectUrl();
 function checkContext(){
  if(!account||!slot||!project||account!==cloud()?.getSession()?.user?.id||slot!==cloud()?.currentSlot()||project!==cloud()?.getProjectUrl())
   throw Error('Zmieniono konto lub postać. Odśwież ekspedycje.');
  if(syncPaused)throw Error('Synchronizacja jest chwilowo wstrzymana przez inną operację. Spróbuj ponownie po jej zakończeniu.');
 }
 async function verify(){
  checkContext();
  await cloud().restoreIdenticalBinding(true);
  checkContext();
  if(!bound()||revisionConflict)throw Error('Otwórz Konto online i porównaj zapisy.');
 }
 checkContext();
 if(!bound()||revisionConflict)await verify();
 const ok=await flushSync();
 checkContext();
 if(revisionConflict)await verify();
 else if(!ok||!bound())throw Error('Nie udało się potwierdzić zapisu postaci przed ekspedycją.');
 for(let attempt=0;attempt<2;attempt++){
 const revision=cloud().getRevision();
 if(!Number.isSafeInteger(Number(revision))||revision===null)throw Error('Brak potwierdzonej rewizji zapisu.');
 const raw=activeRaw();if(!raw)throw Error('Brak lokalnej postaci.');
 const save=JSON.parse(raw),snapshot=window.ASHEN_GET_EXPEDITION_SNAPSHOT?.();
 if(!snapshot||save.name!==snapshot.name||Number(save.level)!==Number(snapshot.level))throw Error('Migawka ekspedycji jest niezgodna z bieżącą postacią.');
 window.Ashen060PvpContract.assertSnapshot(snapshot);
 try{
  await rpc('ashen_expedition_publish_profile',{p_snapshot:snapshot,p_revision:revision});
 }catch(e){
  checkContext();
  if(!String(e?.message||e).includes('NIEAKTUALNA_REWIZJA_EKSPEDYCJI'))throw e;
  revisionConflict=true;
  if(attempt)throw Error('Rewizja ponownie się zmieniła. Otwórz Konto online i porównaj zapisy.');
  await verify();
  continue;
 }
 checkContext();
 if(!bound()||cloud().getRevision()!==revision||!syncedOrIdle(activeRaw()))throw Error('Postać zmieniła się podczas synchronizacji. Spróbuj ponownie.');
 return true;
 }
}
function scheduleSync(delay=1800){if(timer)clearTimeout(timer);if(syncPaused||revisionConflict)return;timer=setTimeout(()=>{timer=null;void publish()},delay)}
async function pauseSync(){
 syncPaused++;
 if(timer){clearTimeout(timer);timer=null}
 // Wait for any in-flight upload before the server reads and debits the save.
 while(syncing)await new Promise(resolve=>setTimeout(resolve,50));
}
function resumeSync(){syncPaused=Math.max(0,syncPaused-1);if(!syncPaused&&bound())scheduleSync(200)}
function localChanged(){if(!bound())return;const raw=activeRaw();if(raw===observed)return;observed=raw;if(syncedOrIdle(raw))return;dirty=true;scheduleSync()}
function bindingRestored(){revisionConflict=false;if(error.startsWith('Automatyczny zapis'))error='';lastSynced=activeRaw();observed=lastSynced;syncMessage='Potwierdzono zapis w chmurze';draw()}
function published(){revisionConflict=false;syncPaused=0;lastSynced=activeRaw();observed=lastSynced;syncMessage='Zapis postaci i profil bojowy zatwierdzone razem';dirty=false;void refresh()}
function authChanged(){expeditionRoundCounts.clear();mailRequest++;mailReward=null;expeditionMailReport=null;mailPage=1;mailCategory="all";revisionConflict=false;syncPaused=0;dismissReport();lastSynced='';observed='';if(timer){clearTimeout(timer);timer=null}dirty=false;syncMessage='';opponents=[];reports=[];mail=[];expeditionNotices=[];openedReport=null;openedBattleId=null;shareFeedback='';openedMail=null;mailSelected.clear();replyDraft='';loaded=false;onlineTestZ=null;pvpPage=0;pvpSearch='';pvpFilter='all';pvpLocalResults=[];pvpTotal=0;histSide='all';histResult='all';histName='';histCharacter='current';histPage=0;histOpen=false;histShowTests=false;void refresh()}
async function action(fn){if(busy)return;busy=true;error='';notice='';draw();try{await fn()}catch(e){error=msg(e)}finally{busy=false;draw()}}
function intro(){if(!auth())return '<p class="muted">Zaloguj się przez ☁ Konto online, aby korzystać z PvP między kontami.</p>';
 if(!bound())return '<p class="muted">W zakładce Konto online wybierz postać i opublikuj ją, aby korzystać z PvP.</p>';
 return `<p class="small muted">Zapis postaci: ${esc(syncMessage||'oczekuje na zmiany')}. Twoja postać może zostać zaatakowana także poza grą.</p>`;
}
function portrait(profile){
 const origin=['scout','fighter','tech'].includes(profile?.origin)?profile.origin:'scout';
 const gender=profile?.gender==='female'?'f':'m';
 const file=`./assets/characters/${origin}-${gender}.webp`;
 return `<img src="${file}" alt="Portret: ${esc(profile?.name||'Postać')}" loading="eager">`;
}
const num=v=>Number.isFinite(Number(v))?Number(v):0;
// Formatowanie danych raportu dotyczy wylacznie warstwy prezentacji.
// Unik i celnosc sa wartosciami statystyk, a nie bezposrednio prawdopodobienstwem %.
const reportNumber=(v,decimals=0)=>{
 if(v===null||v===undefined||v==='')return '—';
 const n=Number(v);
 if(!Number.isFinite(n))return '—';
 const rounded=Number(n.toFixed(decimals));
 return rounded.toLocaleString('pl-PL',{useGrouping:false,maximumFractionDigits:decimals});
};
function health(value,max,enemy=false){
 if(value==null||max==null)return '';
 const hp=Math.max(0,num(value)),limit=Math.max(1,num(max));
 return `<div class="arena-health-track" role="progressbar" aria-valuemin="0" aria-valuemax="${Math.round(limit)}" aria-valuenow="${Math.round(Math.min(hp,limit))}"><span class="${enemy?'is-enemy':'is-hero'}" style="width:${Math.max(0,Math.min(100,hp/limit*100))}%"></span></div>`;
}
function hpLabel(value,max){if(value==null||max==null)return "—";return `${Math.max(0,Math.round(num(value)))} / ${Math.round(num(max))}`}
function outcome(r){return r?.winner===0?'Zwycięstwo atakującego':r?.winner===1?'Zwycięstwo obrońcy':'Remis'}
function roundLabel(count){return count+' '+(count===1?'runda':count%10>=2&&count%10<=4&&!(count%100>=12&&count%100<=14)?'rundy':'rund')}
function reportHeader(kind,result,title,at,count,art){
 const meta=[at,count?roundLabel(count):''].filter(Boolean).join(' · ');
 return `<header class="r20-banner"><img src="./assets/chronicle19/${art}.webp" alt=""><small>${esc(kind)}</small><h3><span data-result="${esc(result)}">${esc(result)}</span>${result?' · ':''}${esc(title)}</h3>${esc(meta)}</header>`;
}
const blades=`<svg class="r204-blades" viewBox="0 0 64 64" aria-hidden="true">${[false,true].map(flip=>`<g transform="${flip?'translate(64 0) scale(-1 1)':''}" stroke="#120e08" stroke-width="2" stroke-linejoin="round"><path fill="#bf792f" d="M37 45L53 29 57 34 50 42 60 51 63 51 56 60 54 56 42 47 37 51 33 48Z"/><path fill="#ffdfa1" d="M44 44L8 16 2 3 17 7 52 36Z"/><path fill="#977656" stroke="none" d="M6 7L48 39 44 43 9 15Z"/><path stroke="#ffe8b5" d="M36 47L54 32M49 44L57 52"/></g>`).join('')}</svg>`;
const versusBadge=`<span class="arena-fighter-versus">${blades}<b>VS</b></span>`;
function mailSymbol(type,kind){
 if(type==='PvP · Atak')return blades;
 if(kind==='expedition')return '<i class="r204-skull" aria-hidden="true"></i>';
 const icon=kind==='battle'?'ui-281/icons/end':'emblems-v26/messages';
 return `<img src="./assets/${icon}.webp" alt="">`;
}
// Public reports do not load the inventory. Only resolve known artwork from saved names.
const reportWeapons=[["karabin dalekiego zasięgu", "sniper"], ["pistolet maszynowy viper", "smg"], ["prototypowa broń szynowa", "rail"], ["dwuręczny tasak hutnika", "base-04-06"], ["samopał improwizowany", "base-01-05"], ["rewolwer wartowniczy", "revolver"], ["karabin maszynowy pk", "lmg"], ["łuk refleksyjny cień", "base-05-06"], ["wyrzutnia harpunów", "harpoon"], ["shuriken z odzysku", "base-05-04"], ["karabin zdobyczny", "rifle"], ["strzelba pustkowi", "shotgun"], ["toporek z odzysku", "hatchet"], ["pistolet pustynny", "deserteagle"], ["młot wyburzeniowy", "sledge"], ["maczeta terenowa", "machete"], ["kusza zwiadowcza", "crossbow"], ["tasak z pustkowi", "cleaver"], ["szabla eskortowa", "saber"], ["zardzewiały nóż", "knife"], ["karabinek warty", "carbine"], ["pistolet iglica", "base-01-06"], ["pistolet cerber", "base-01-07"], ["kastet stalowy", "base-03-05"], ["topór kolejowy", "base-04-04"], ["kosa z odzysku", "base-04-05"], ["młot kowalski", "hammer"], ["łuk bloczkowy", "base-05-05"], ["pistolet m-9", "pistol"], ["żelazna rura", "pipe"], ["miotacz żaru", "flame"], ["łom zbrojony", "crowbar"], ["nóż kukri", "base-03-07"]];
const claw=`<svg viewBox="0 0 40 40" aria-hidden="true" class="r205-claw"><g stroke="#572516" fill="#ffb170" stroke-width="1">${[0,8,16].map(x=>`<path transform="translate(${x} 0)" d="M22 2Q3 14 1 36Q10 19 24 11L23 7Z"/>`).join('')}</g></svg>`;
function reportWeaponId210(label){
 const text=' '+label.toLocaleLowerCase('pl').replace(/[(),.]/g,' ')+' ';
 return reportWeapons.find(([name])=>text.includes(' '+name+' '))?.[1];
}
function weaponKey210(label,fighter){
 if(!window.ASHEN_REPORT_ITEM_ATTR)return '';
 const id=reportWeaponId210(label);
 const clean=s=>String(s).trim().toLocaleLowerCase('pl');
 const hand=/\(lewa ręka\)/i.test(label)?'left':/\(prawa ręka\)/i.test(label)?'right':null;
 const name=clean(label.replace(/\s*\((lewa|prawa) ręka\)$/i,''));
 const matches=(Array.isArray(fighter?.attacks)?fighter.attacks:[]).filter(a=>a?.weapon?.name&&clean(a.weapon.name)===name&&(!hand||a.hand===hand));
 const w=matches[0]?.weapon;
 if(!id&&!w)return '';
 const exact=w&&matches.every(x=>x.hand===matches[0].hand&&x.weapon.min===w.min&&x.weapon.max===w.max);
 return window.ASHEN_REPORT_ITEM_ATTR(w?.id||id,label,w?.rarity,exact?{...w,strikes:matches.length}:null,'',exact?w.effects:[]);
}
function attackGraphic(label,monster){
 const id=reportWeaponId210(label);
 if(id)return `<img loading="lazy" src="./assets/items/weapons/${id}.webp" alt="">`;
 if(monster&&/pazur|szczęk|kłami|ugryzie|ukąsze|rozszarp|mack|żądł|łapą/iu.test(label))return claw;
 return blades;
}

// Keep unrecognized log lines verbatim. Only duels have an implicit target.
function reportEvents(events,heroes,enemies,duel=false){
 if(!Array.isArray(events)||!events.length)return '<p>Brak zapisanych zdarzeń.</p>';
 const head='<div class="r204-hit r204-head"><span>Atakujący</span><span>Cel</span><span>Wynik</span></div>';
 const entries=events.map(line=>{
  const text=String(line??'');
  const hit=text.match(/^(.+?): (.+?)\s+—\s+(?:(\d+) obraże(?:ń|nia|nie)|((?:pudło|unik|chybienie)))(?: w (.+?))?( \(KRYTYCZNE\))?\.?$/iu);
  const actor=hit?.[1],ally=heroes.some(h=>h.name===actor),enemy=enemies.some(h=>h.name===actor);
  const target=hit?.[5]||(duel&&ally!==enemy?(ally?enemies:heroes)[0]?.name:null);
  if(!hit||!target||ally===enemy||!(ally?enemies:heroes).some(h=>h.name===target)){
   const tone=/mistrzostwo|osłona|zdolność/i.test(text)?'skill':/krytycz/i.test(text)?'critical':/unik|pudł|chyb/i.test(text)?'miss':'';
   return `<p class="${tone}">${esc(text)}</p>`;
  }
  const tone=hit[4]?'miss':hit[6]?'critical':ally?'dealt':'received';
  const label=hit[4]?hit[4][0].toUpperCase()+hit[4].slice(1):hit[3]+' obr.'+(hit[6]?' · Krytyczne':'');
  return `<div class="r204-hit ${tone}"><b><span class="r204-tip" tabindex="0" role="button" aria-label="${esc(hit[2])}" data-hint="${esc(hit[2])}" ${weaponKey210(hit[2],(ally?heroes:enemies).find(x=>x.name===actor))}>${attackGraphic(hit[2],enemy&&!duel)}</span>${esc(actor)}</b><span>${esc(target)}</span><strong>${esc(label)}</strong></div>`;
 });
 return (entries.some(x=>x.startsWith('<div'))?head:'')+entries.join('');
}
let hintAnchor=null,hintTop=0;
function closeHint(){
 document.getElementById('r204-preview')?.remove();
 hintAnchor=null;
}
function showHint(el){
 if(!el||hintAnchor===el)return;
 closeHint();
 const box=document.createElement('div');
 box.id='r204-preview';box.textContent=el.dataset.hint;
 if(el.dataset.stats){
  const stats=document.createElement('div');stats.className='r205-reward-values';
  stats.textContent=el.dataset.stats;box.append(stats)
 }
 const art=el.querySelector('img');
 if(art){const img=art.cloneNode();img.loading='eager';box.prepend(img)}
 (el.closest('dialog')||document.body).append(box);
 hintAnchor=el;
 box.classList.toggle("r205-weapon",!!el.closest(".r204-hit"));
 const rect=el.getBoundingClientRect();hintTop=rect.top;const width=box.offsetWidth,height=box.offsetHeight;
 const leftRoom=el.closest('.r204-hit')&&rect.left>=width+22;
 const x=leftRoom?rect.left-width-12:rect.left+(rect.width-width)/2;
 const y=leftRoom?rect.top+(rect.height-height)/2:rect.top>height+14?rect.top-height-8:rect.bottom+8;
 box.style.left=Math.max(10,Math.min(innerWidth-width-10,x))+'px';
 box.style.top=Math.max(10,Math.min(innerHeight-height-10,y))+'px';
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')showHint(e.target.closest('.r204-tip'))});
document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&hintAnchor&&!hintAnchor.contains(e.relatedTarget))closeHint()});
document.addEventListener('focusin',e=>showHint(e.target.closest('.r204-tip')));
document.addEventListener('focusout',closeHint);
document.addEventListener('click',e=>{const el=e.target.closest('.r204-tip');if(el&&!el.hasAttribute('data-report-item'))showHint(el);else closeHint()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeHint();
 if(['Enter',' '].includes(e.key)&&e.target.matches?.('.r204-tip')){e.preventDefault();if(e.target.hasAttribute('data-report-item'))closeHint();else showHint(e.target)}
});
window.addEventListener('scroll',()=>{if(hintAnchor&&Math.abs(hintAnchor.getBoundingClientRect().top-hintTop)>1)closeHint()},true);
window.addEventListener('resize',closeHint);

function renderReport(r,side='attack',isPublic=false){
 if(!r)return '<p>Nie znaleziono raportu.</p>';
 // A report always stores [attacker, defender]; display order depends on the viewer.
 // In defense reports, defender is the player's own character and must be on the left.
 const reverse=side==='defense',order=reverse?[1,0]:[0,1];
 const raw=[r.attacker||{},r.defender||{}],fighters=order.map(i=>raw[i]);
 const names=fighters.map((x,i)=>x.name||(i===0?'Twoja postać':'Przeciwnik'));
 const maxRaw=Array.isArray(r.maxHp)?r.maxHp:[],hpRaw=Array.isArray(r.hp)?r.hp:[],totRaw=Array.isArray(r.totals)?r.totals:[];
 const max=order.map(i=>maxRaw[i]),hp=order.map(i=>hpRaw[i]),tot=order.map(i=>totRaw[i]);
 const rnd=Array.isArray(r.rounds)?r.rounds:[];
 const roles=reverse?['Obrońca','Atakujący']:['Atakujący','Obrońca'];
 const result=battleResult(r,order[0]);
 const testZBanner=testFight(r)?'<details class="pvp25-test-info"><summary>Walka testowa Z ⓘ</summary><p>Premie Z włączone administracyjnie tylko do tego raportu. Nie oznaczają rzeczywistego poziomu zestawów.</p></details>':'';
 const attackCount=f=>Array.isArray(f.attacks)&&f.attacks.length?f.attacks.length:null;
 const potential=f=>Array.isArray(f.attacks)&&f.attacks.length&&f.attacks.every(a=>a.weapon?.min!=null&&a.weapon?.max!=null&&Number.isFinite(Number(a.weapon.min))&&Number.isFinite(Number(a.weapon.max)))?f.attacks.map(a=>[Number(a.weapon.min),Number(a.weapon.max)]).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]).join('–'):'—';
 const reason=hp[0]===0&&hp[1]===0?'Obie postacie straciły wszystkie PŻ.':hp[1]===0?names[1]+' traci wszystkie PŻ.':hp[0]===0?names[0]+' traci wszystkie PŻ.':result==='Remis'?'Pojedynek zakończył się remisem.':'';
 const finish=reason?'<p class="pvp25-finish">'+esc(reason)+'</p>':'';
 const enemyPortrait=!isPublic&&fighters[1].user_id?`<button type="button" class="pvp25-portrait-link" data-online-profile="${esc(fighters[1].user_id)}" aria-label="Profil przeciwnika">${portrait(fighters[1])}</button>`:portrait(fighters[1]);
 const rows=[['PŻ na początku',max[0],max[1]],['Pancerz',fighters[0].armor,fighters[1].armor],['Unik',fighters[0].dodge,fighters[1].dodge],['Celność',fighters[0].acc,fighters[1].acc],['Ataki na rundę',attackCount(fighters[0]),attackCount(fighters[1])],['Potencjalne obrażenia / rundę',potential(fighters[0]),potential(fighters[1])],['Siła',fighters[0].attrs?.str,fighters[1].attrs?.str],['Zręczność',fighters[0].attrs?.dex,fighters[1].attrs?.dex],['Wytrzymałość',fighters[0].attrs?.end,fighters[1].attrs?.end],['Percepcja',fighters[0].attrs?.per,fighters[1].attrs?.per],['Inteligencja',fighters[0].attrs?.int,fighters[1].attrs?.int],['Charyzma',fighters[0].attrs?.cha,fighters[1].attrs?.cha]];
 const table=rows.map(([label,v1,v2],i)=>{
  const n1=Number(v1),n2=Number(v2),both=v1!==undefined&&v1!==null&&v2!==undefined&&v2!==null&&Number.isFinite(n1)&&Number.isFinite(n2);
  const cs=both?(n1===n2?['arena-stat-even','arena-stat-even']:n1>n2?['arena-stat-better','arena-stat-worse']:['arena-stat-worse','arena-stat-better']):['arena-stat-neutral','arena-stat-neutral'];
  const decimals=(label==='Unik'||label==='Celność')?1:0;
  return `<tr class="${i>=6?'arena-attribute-row':''} ${i===6?'arena-attribute-start':''}"><th scope="row">${esc(label)}</th><td class="${cs[0]}">${esc(i===5?v1:reportNumber(v1,decimals))}</td><td class="${cs[1]}">${esc(i===5?v2:reportNumber(v2,decimals))}</td></tr>`;
 }).join('');
 // Audyt rzeczywistych aktywacji: wyłącznie zdarzenia zapisane przez serwer.
 // Brak komunikatu nie jest dowodem braku aktywacji, szczególnie w starszych raportach.
 const zEvents=rnd.flatMap(x=>(Array.isArray(x.events)?x.events:[]).filter(e=>typeof e==='string'&&e.includes('Mistrzostwo Z')).map(e=>({round:x.number,text:e})));
 const zFamilyCounts=new Map();
 for(const ev of zEvents){
  const match=ev.text.match(/Mistrzostwo Z\s*[—–-]\s*([^:]+):/);
  const family=match?match[1].trim():'Inne';
  zFamilyCounts.set(family,(zFamilyCounts.get(family)||0)+1);
 }
 const zAudit=`<section class="panel section" style="margin-top:16px"><h4>🧪 Diagnostyka aktywacji Z — zapis serwera</h4><p class="small muted">Wynik pochodzi z komunikatów w tym konkretnym raporcie PvP, nie z lokalnej symulacji. Brak wpisu może oznaczać brak aktywacji lub starszy format raportu. Nie dowodzi poprawności wszystkich formuł serwera.</p><p><strong>Zarejestrowane aktywacje Z: ${zEvents.length}</strong>${zFamilyCounts.size?' · '+[...zFamilyCounts].map(([name,count])=>`${esc(name)}: ${count}`).join(' · '):''}</p>${zEvents.length?`<details><summary>Zobacz zdarzenia serwerowe</summary>${zEvents.map(e=>`<p class="small">Runda ${esc(e.round)}: ${esc(e.text)}</p>`).join('')}</details>`:'<p class="small muted">W tym raporcie nie ma komunikatów aktywacji Z.</p>'}</section>`;
 const arms=profile=>{
  const groups=new Map();
  for(const x of Array.isArray(profile?.attacks)?profile.attacks:[]){
   const name=String(x.weapon?.name||'Broń').replace(/\bNiszczycielska Karabin\b/g,'Niszczycielski Karabin'),hand=x.hand==='left'?'lewa':'prawa';
   const range=x.weapon?.min!==undefined?`, ${x.weapon.min}–${x.weapon.max} obr.`:'';
   const key=JSON.stringify([name,hand,range]);
   if(groups.has(key))groups.get(key).count++;else groups.set(key,{name,hand,range,count:1});
  }
  return [...groups.values()].map(x=>{
   const key=weaponKey210(x.name+' ('+x.hand+' ręka)',profile);
   const name=key?`<button type="button" class="item-view-name" ${key}>${esc(x.name)}</button>`:esc(x.name);
   return `${name} (${x.hand} ręka${esc(x.range)})${x.count>1?` · ${x.count}× na rundę`:''}`}).join(' · ')||'Brak danych o broni';
 };
 const rounds=rnd.map(x=>{
  const roundRaw=Array.isArray(x.hp)?x.hp:[],damageRaw=Array.isArray(x.damage)?x.damage:[];
  const roundHp=order.map(i=>roundRaw[i]);
  // Server stores damage inflicted ON [attacker, defender], not dealt BY them.
  const dealt=[damageRaw[order[1]],damageRaw[order[0]]];
  return `<details class="arena-round-card"><summary><span class="arena-round-number">RUNDA ${esc(x.number)}</span><span class="arena-round-damage">Zadane: ${esc(names[0])} ${reportNumber(dealt[0])} · ${esc(names[1])} ${reportNumber(dealt[1])} obr.</span><span class="arena-round-expand">Szczegóły</span></summary><div class="arena-round-card-body"><div class="arena-round-hp-grid"><div><span>${esc(names[0])} · PŻ po rundzie</span><strong>${hpLabel(roundHp[0],max[0])}</strong>${health(roundHp[0],max[0])}</div><div><span>${esc(names[1])} · PŻ po rundzie</span><strong>${hpLabel(roundHp[1],max[1])}</strong>${health(roundHp[1],max[1],true)}</div></div><div class="arena-round-events">${reportEvents(x.events,[fighters[0]],[fighters[1]],true)}</div></div></details>`;
 }).join('');
 // Older server reports may omit counters. Damage per round is stored as damage TAKEN,
 // so reverse the side when deriving damage DEALT. Unknown hit counters remain '—'.
 const roundDamage=order.map(i=>rnd.reduce((sum,row)=>sum+Math.max(0,num(Array.isArray(row.damage)?row.damage[1-i]:0)),0));
 const recordedDamage=order.map((i,j)=>{
  const d=tot[j]?.damage;
  if(d==null&&(!rnd.length||rnd.some(row=>row.damage?.[1-i]==null)))return '—';
  return d===undefined||d===null||(num(d)===0&&roundDamage[j]>0)?roundDamage[j]:Math.max(0,num(d));
 });
 const counter=(t,k)=>t&&t[k]!==undefined&&t[k]!==null&&num(t[k])>=0?num(t[k]):null;
 const countsReliable=(t,i)=>counter(t,'attempts')!==null&&!(counter(t,'attempts')===0&&roundDamage[i]>0);
 const hitSummary=(t,i)=>countsReliable(t,i)&&counter(t,'hits')!==null?`${counter(t,'hits')} / ${counter(t,'attempts')}`:'—';
 const criticalSummary=(t,i)=>countsReliable(t,i)&&counter(t,'critical')!==null?counter(t,'critical'):'—';
 const accuracy=(t,i)=>countsReliable(t,i)&&num(t.attempts)>0&&counter(t,'hits')!==null?`${Math.round(num(t.hits)/num(t.attempts)*100)}%`:'—';
 const percent=t=>num(t?.attempts)?`${Math.round(num(t.hits)/num(t.attempts)*100)}%`:'—';
 const strongest=(f,t)=>{const hits=rnd.flatMap(row=>Array.isArray(row.events)?row.events:[]).map(e=>String(e).match(/^(.+?): (.+?)\s+—\s+(\d+) obraże(?:ń|nia|nie)(?: w (.+?))?( \(KRYTYCZNE\))?\.?$/iu)).filter(m=>m&&m[1]===f.name).map(m=>Number(m[3]));return hits.length&&hits.length===counter(t,'hits')?Math.max(...hits):'—'};
 const statrows=[['Zadane obrażenia' ,recordedDamage[0],recordedDamage[1]],['Najmocniejsze trafienie',strongest(fighters[0],tot[0]),strongest(fighters[1],tot[1])],['Trafienia / wykonane ataki',hitSummary(tot[0],0),hitSummary(tot[1],1)],['Odsetek trafień',accuracy(tot[0],0),accuracy(tot[1],1)],['Trafienia krytyczne',criticalSummary(tot[0],0),criticalSummary(tot[1],1)],['Bilans obrażeń',typeof recordedDamage[0]==='number'&&typeof recordedDamage[1]==='number'?recordedDamage[0]-recordedDamage[1]:'—',typeof recordedDamage[0]==='number'&&typeof recordedDamage[1]==='number'?recordedDamage[1]-recordedDamage[0]:'—']].map(([k,l,v])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(l)}</td><td>${esc(v)}</td></tr>`).join('');
 return `<div class="arena-report ashen-online-arena-report r20">
 ${reportHeader(isPublic?'PvP · Perspektywa atakującego':reverse?'PvP · Obrona':'PvP · Atak',result,names.join(' vs '),r.at,rnd.length,1).replace('./assets/chronicle19/1.webp','./assets/ui-281/pvp-v25/duel.webp')}
 ${finish}${testZBanner}<div class="arena-fighter-portraits"><div class="arena-fighter-portrait is-hero">${portrait(fighters[0])}<strong>${esc(names[0])}</strong><small>${roles[0]} · Poziom ${esc(fighters[0].level??'—')}</small></div>${versusBadge}<div class="arena-fighter-portrait is-enemy">${enemyPortrait}<strong>${esc(names[1])}</strong><small>${roles[1]} · Poziom ${esc(fighters[1].level??'—')}</small></div></div><div class="arena-final-hp"><div><span>${esc(names[0])} · PŻ po walce</span><strong>${hpLabel(hp[0],max[0])}</strong>${health(hp[0],max[0])}</div><div><span>${esc(names[1])} · PŻ po walce</span><strong>${hpLabel(hp[1],max[1])}</strong>${health(hp[1],max[1],true)}</div></div><div class="ashen-damage-summary"><div class="ashen-damage-table-wrap"><table class="ashen-damage-table"><thead><tr><th>Parametr</th><th>${esc(names[0])}</th><th>${esc(names[1])}</th></tr></thead><tbody>${statrows}</tbody></table></div></div>
 <details class="r20-fold"><summary>Statystyki przed walką i uzbrojenie</summary><div class="arena-combat-table-wrap"><table class="arena-combat-table arena-comparison-expanded"><thead><tr><th>Parametr</th><th>${esc(names[0])}${isPublic?' (Atakujący)':' (Ty)'}</th><th>${esc(names[1])}</th></tr></thead><tbody>${table}</tbody></table></div><div class="arena-profile-weapons"><p class="small muted">Potencjalne obrażenia to suma zapisanych zakresów broni przed uwzględnieniem wyniku trafień, pancerza i efektów walki.</p><strong>${isPublic?'Uzbrojenie atakującego:':'Twoje uzbrojenie:'}</strong> ${arms(fighters[0])}<div><strong>${isPublic?'Uzbrojenie obrońcy:':'Uzbrojenie przeciwnika:'}</strong> ${arms(fighters[1])}</div></div></details>
 <section class="arena-round-review"><div class="arena-battle-section-title"><h4>Przebieg starcia</h4></div><div class="arena-rounds-list">${rounds||'<p class="muted">W tym raporcie nie zapisano przebiegu rund.</p>'}</div></section></div>`;
}
function reportDialog(){if(!openedReport||reportMinimized)return '';
 const shareControls=openedBattleId?`<button type="button" data-online-share-report="1" ${shareBusy?'disabled':''}>${shareBusy?'Przygotowywanie…':'🔗 Kopiuj link'}</button><button type="button" data-online-native-share="1" ${shareBusy?'disabled':''}>↗ Udostępnij</button>`:'';
 return `<div class="arena-report-overlay ashen-premium-shell" data-online-report-overlay="1"><div class="arena-report-dialog" role="dialog" aria-modal="true" aria-label="Raport PvP online"><div class="arena-report-dialog-toolbar"><span>⚔ RAPORT STARCIA · PvP ONLINE</span>${shareControls}<button type="button" data-online-minimize-report="1">— Minimalizuj</button><button type="button" data-online-close-report="1">✕ Zamknij</button></div>${shareFeedback?`<p class="small muted" style="padding:6px 16px" role="status">${esc(shareFeedback)}</p>`:''}<div class="arena-report-dialog-scroll">${renderReport(openedReport,openedReportSide)}</div></div></div>`;
}
async function shareCurrentReport(native=false,button){
 const inline=button?.closest('.mail20-detail');
 const bid=Number(inline?mailItemsForFolder().find(x=>x.key===openedMail)?.battle_id:openedBattleId);
 if(shareBusy||!bid)return;
 if(!Number.isSafeInteger(bid)||bid<1){shareFeedback='Nie udało się odczytać identyfikatora walki.';draw();return}
 shareBusy=true;shareFeedback='Tworzenie publicznego linku…';draw();
 try{
  let token=shareTokenCache.get(bid);
  if(!token){token=await rpc('ashen_online_share_report',{p_battle_id:bid});shareTokenCache.set(bid,token)}
  const url=new URL('report.html',window.location.href);url.search='';url.hash='';url.searchParams.set('report',String(token));
  if(native&&navigator.share){await navigator.share({title:'ASHEN — raport PvP',url:url.href});shareFeedback='Raport udostępniony.'}
  else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url.href);shareFeedback='Skopiowano link do raportu.'}
  else {shareFeedback='Skopiuj link z okna:';window.prompt('Link do raportu PvP:',url.href)}
 }catch(e){shareFeedback='Nie udało się udostępnić raportu: '+msg(e)}
 finally{shareBusy=false;draw()}
}
const ONLINE_Z_TEST_FAMILIES=[['armor_reinforced','Wzmocniony'],['armor_plated','Pancerny'],['armor_flexible','Elastyczny'],['armor_agile','Zwinny'],['armor_light','Lekki'],['armor_resistant','Odporny'],['armor_tracker','Tropicielski'],['armor_iron','Żelazny'],['armor_warden','Wartowniczy'],['armor_nomad','Nomadyczny'],['accessory_technical','Techniczny'],['accessory_observant','Spostrzegawczy'],['accessory_persuasive','Przekonujący'],['accessory_reflexive','Refleksyjny'],['accessory_versatile','Wszechstronny']];
function onlineTestZPanel(){
 if(!auth()||!bound())return '';
 if(!onlineTestZ?.allowed)return '';
 const current=onlineTestZ.enabled?onlineTestZ.family:null;
 return `<section class="panel section" style="margin-top:12px"><h3>🧪 Serwerowy test Mistrzostw Z (tylko konta testowe)</h3>
 <p class="small muted">Wybór dotyczy wyłącznie rozliczania walk online. Nie zmienia zapisu postaci, jakości przedmiotów ani realnego poziomu X/Y/Z. Raporty oznaczone są jako testowe. Zablokuj tryb przed rozpoczęciem zwykłej rozgrywki.</p>
 <p><strong>Stan:</strong> ${current?'Test Z włączony — '+esc(ONLINE_Z_TEST_FAMILIES.find(x=>x[0]===current)?.[1]||current):'Wyłączony'}</p>
 <div class="actions" style="flex-wrap:wrap"><select class="input" id="ashen-online-test-z-family" aria-label="Rodzina testowego Mistrzostwa Z"><option value="">— Bez testowej premii —</option>${ONLINE_Z_TEST_FAMILIES.map(([id,label])=>`<option value="${id}" ${current===id?'selected':''}>${esc(label)}</option>`).join('')}</select><button type="button" data-online-test-z-save="1">Zastosuj do walk online</button><button type="button" data-online-test-z-off="1" ${!current?'disabled':''}>Wyłącz test Z</button></div>
 </section>`;
}
function onlineSetDiagnostic(){
 if(!bound())return '';
 let snapshot;
 try{snapshot=window.ASHEN_GET_ONLINE_SNAPSHOT?.()}
 catch(e){return `<div class="notice">Nie można sprawdzić setów: ${esc(msg(e))}</div>`}
 if(!snapshot)return '<div class="notice">Brak migawki wyposażenia do synchronizacji.</div>';
 const active=Array.isArray(snapshot.activeSets)?snapshot.activeSets:[];
 const groups=active.reduce((t,s)=>{
  const level=num(s.level);if(level>=1)t.X++;if(level>=2)t.Y++;if(level>=3)t.Z++;
  return t;
 },{X:0,Y:0,Z:0});
 const rows=active.map(s=>`<li>${esc(s.id)} · ${esc(s.category)} · ${Math.max(0,Math.trunc(num(s.count)))} / 3 · jakość ${Math.max(0,Math.trunc(num(s.qualityPoints)))} · poziom ${esc(s.level)}</li>`).join('');
 const syncState=syncing?'Trwa synchronizacja':syncedOrIdle(activeRaw())&&!!lastSynced?'Lokalny zapis przesłany':'Oczekuje na synchronizację';
 return `<details class="panel" style="margin:12px 0"><summary><strong>Diagnostyka setów online</strong> · ${active.length} aktywnych rodzin · ${esc(syncState)}</summary>
 <p class="small muted">Migawka lokalnej postaci: silnik ${esc(snapshot.setEngineVersion||'nieznany')}. Aktywne rodziny z założonych elementów (nie z planera).</p>
 ${rows?`<ul class="small">${rows}</ul>`:'<p class="small muted">Brak aktywnych pełnych setów.</p>'}
 <p class="small">Aktywne poziomy setów w migawce: X ${groups.X}, Y ${groups.Y}, Z ${groups.Z}.</p>
 <p class="small muted">To diagnostyka danych wysyłanych przez przeglądarkę, a nie potwierdzenie działania efektów na serwerze. PvP po wdrożeniu SQL 025 rozlicza część pasywnych premii X/Y. Aktualny SQL 034 rozlicza wszystkie piętnaście Mistrzostw Z. SQL 028 sprawdza spójność setów z zapisem chmurowym, lecz sam zapis może zostać zmodyfikowany przez klienta. Ekspedycje korzystają z odrębnego systemu walki.</p></details>`;
}
// PvP Z lab v0.4.9.15: controlled, client-only mirror of isolated SQL 029 formulas.
// No network, no player snapshots, no storage, no effect on online attack counters.
function pvpZLabRun(family){
 const floor=Math.floor,round=Math.round;
 if(family==='reinforced'){
  const max=200,initial=84,incoming=[30,30,30],threshold=max*0.3,healing=round(max*0.1);
  const run=enabled=>{let hp=initial,used=false,log=[];for(let i=0;i<incoming.length;i++){
    const hit=Math.min(hp,incoming[i]);hp=Math.max(0,hp-hit);
    log.push(`Runda ${i+1}: otrzymano ${hit} obrażeń`);
    if(enabled&&!used&&hp>0&&hp<=threshold){used=true;hp=Math.min(max,hp+healing);log.push(`Mistrzostwo Z — Wzmocniony: drugi oddech (+${healing} PŻ)`)}
    if(!hp)break;
   }return {hp,used,log}};
  const a=run(false),b=run(true);
  return {title:'Wzmocniony — Drugi oddech',baseline:`PŻ bez Z po 1. trafieniu: ${initial-incoming[0]}`,boosted:`PŻ z Z po 1. trafieniu: ${initial-incoming[0]+healing}`,difference:`Leczenie: +${healing} PŻ; aktywacje: ${b.used?1:0}/1`,passed:b.used&&b.hp>a.hp,notes:'200 maks. PŻ, 84 PŻ na starcie, cios 30 PŻ. Test stosuje serwerowy próg ≤30% i zaokrąglenie ROUND.',logs:b.log};
 }
 if(family==='plated'){
  const max=200,initial=180,damage=[40,40,40];
  const run=enabled=>{let hp=initial,used=false,log=[],first=0;for(let i=0;i<damage.length;i++){
    let d=damage[i];if(enabled&&!used&&d>=max*.12){used=true;d=Math.max(1,floor(d*.65));log.push('Mistrzostwo Z — Pancerny: niezłomna płyta (-35% obrażeń)')}
    if(!i)first=d;hp=Math.max(0,hp-d);log.push(`Runda ${i+1}: otrzymano ${d} obrażeń`);
   }return {hp,used,first,log}};
  const a=run(false),b=run(true);
  return {title:'Pancerny — Niezłomna płyta',baseline:`Pierwszy cios bez Z: ${a.first} obrażeń`,boosted:`Pierwszy cios z Z: ${b.first} obrażeń`,difference:`Redukcja: ${a.first-b.first} obrażeń; aktywacje: ${b.used?1:0}/1`,passed:b.used&&b.first===26&&b.hp>a.hp,notes:'200 maks. PŻ, cios 40 PŻ ≥12% maksymalnego PŻ; redukcja FLOOR(40×0,65).',logs:b.log};
 }
 if(family==='technical'){
  const targetArmor=50,baseDamage=100,armorPen=10,attempts=[true,false,true,true],run=enabled=>{
    let procs=0,damage=0,log=[];
    for(let i=0;i<attempts.length;i++){
      if(!attempts[i]){log.push(`Atak ${i+1}: pudło — bez zużycia skanu`);continue}
      const scan=enabled&&procs<2?targetArmor*.08:0;
      if(scan){procs++;log.push(`Mistrzostwo Z — Techniczny: skan pancerza (${procs}/2)`)}
      const armor=Math.max(0,Math.min(.6,(targetArmor-armorPen-scan)/100));
      const hit=Math.max(1,Math.floor(baseDamage*(1-armor)));
      damage+=hit;log.push(`Atak ${i+1}: ${hit} obrażeń`);
    }return {procs,damage,log}};
  const a=run(false),b=run(true);
  return {title:'Techniczny — Skan pancerza',baseline:`Obrażenia bez Z: ${a.damage}`,boosted:`Obrażenia z Z: ${b.damage}`,difference:`Zysk: +${b.damage-a.damage}; aktywacje: ${b.procs}/2`,passed:b.procs===2&&b.damage>a.damage,notes:'Pancerz 50, penetracja bazowa 10. Drugi atak chybia; skan jest zużywany tylko przy trafieniu.',logs:b.log};
 }
 return null;
}
function pvpZLabHtml(){
 const cases=[['reinforced','Wzmocniony'],['plated','Pancerny'],['technical','Techniczny']];
 const r=pvpZLabReport;
 return `<details class="panel section" id="ashen-pvp-z-lab" ${pvpZLabOpen?'open':''}><summary style="cursor:pointer;font-weight:700">🧪 Laboratorium reguł PvP · próby lokalne (bez walk online)</summary>
 <p class="small muted">Izolowany test matematyki trzech zdolności Z według zasad SQL 029. <strong>To lokalne odwzorowanie wybranych reguł serwera, nie prawdziwa walka PvP ani test produkcyjnej funkcji.</strong> Nie wymaga przedmiotów, nie wysyła danych do Supabase, nie zużywa ataków i nie zapisuje wyniku.</p>
 <div class="actions" style="flex-wrap:wrap">${cases.map(([k,name])=>`<button type="button" data-pvp-zlab-select="${k}" class="${pvpZLabFamily===k?'primary':''}">${name}</button>`).join('')}</div>
 <div class="actions"><button class="primary" type="button" data-pvp-zlab-run="1">▶ Uruchom kontrolowaną próbę</button><button type="button" data-pvp-zlab-clear="1">Wyczyść wynik</button></div>
 ${r?`<div class="notice" role="status"><strong>${r.passed?'✓ Próba lokalna zaliczona':'⚠ Próba lokalna niezaliczona'} — ${esc(r.title)}</strong><p>${esc(r.baseline)}<br>${esc(r.boosted)}<br>${esc(r.difference)}</p><p class="small muted">${esc(r.notes)}</p><details><summary>Przebieg próby</summary>${r.logs.map(line=>`<p class="small">${esc(line)}</p>`).join('')}</details></div>`:''}
 </details>`;
}
// Audyt wyłącznie zapisanych wyników RPC ashen_online_reports.
// Brak zdarzeń Z nie oznacza niepowodzenia testu zdolności.
const SERVER_Z_FAMILIES=[
 'Przekonujący','Lekki','Wartowniczy','Wzmocniony','Pancerny','Techniczny',
 'Zwinny','Żelazny','Spostrzegawczy','Elastyczny','Odporny','Refleksyjny',
 'Tropicielski','Nomadyczny','Wszechstronny'
];
const SERVER_Z_ALIASES={'Wartownika':'Wartowniczy','Negocjatora':'Przekonujący','Technika':'Techniczny'};
const SERVER_ENGINE_LABELS={
 'XY-Z6-v0.4.9.14':'SQL 029 · 6 Z',
 'XY-Z9-v0.4.9.19':'SQL 032 · 9 Z',
 'XY-Z12-v0.4.9.20':'SQL 033 · 12 Z',
 'XY-Z15-v0.4.9.21':'SQL 034 · 15 Z'
};
function serverZAuditRows(items){
 const counts=new Map(SERVER_Z_FAMILIES.map(name=>[name,{events:0,battles:new Set()}]));
 const engines=new Map(),flags=[],ids=new Set();
 let reportsCount=0,observed=0,unsupported=0,currentCount=0,legacyCount=0,legacyMissingTotals=0;
 for(const item of (Array.isArray(items)?items:[])){
  if(!item?.report||typeof item.report!=='object')continue;
  const r=item.report,id=String(item.id??'brak-id'),engine=String(r.setCombatMode||'nieoznaczony');
  reportsCount++;engines.set(engine,(engines.get(engine)||0)+1);
  const isCurrent=engine==='XY-Z15-v0.4.9.21';
  if(isCurrent)currentCount++;else legacyCount++;
  if(!SERVER_ENGINE_LABELS[engine])unsupported++;
  if(ids.has(id))flags.push(`Powielony identyfikator raportu ${id}`);ids.add(id);
  const rounds=Array.isArray(r.rounds)?r.rounds:[];
  if(isCurrent&&rounds.length>10)flags.push(`Raport ${id}: ponad 10 rund`);
  if(isCurrent&&(!Array.isArray(r.maxHp)||r.maxHp.length!==2||r.maxHp.some(x=>!Number.isFinite(Number(x))||Number(x)<=0))){
   flags.push(`Raport ${id}: nieprawidłowe maksymalne PŻ`);
  }
  if(isCurrent&&(!Array.isArray(r.hp)||r.hp.length!==2||r.hp.some((x,i)=>!Number.isFinite(Number(x))||Number(x)<0||(Number(r.maxHp?.[i])>0&&Number(x)>Number(r.maxHp[i]))))){
   flags.push(`Raport ${id}: końcowe PŻ poza zakresem`);
  }
  const totals=Array.isArray(r.totals)?r.totals:[];
  if(totals.length!==2){
   if(isCurrent)flags.push(`Raport ${id}: brak statystyk obu stron w raporcie SQL 034`);
   else legacyMissingTotals++;
  }
  for(const t of (isCurrent?totals:[])){
   if(!t||typeof t!=='object')continue;
   const attempts=Number(t.attempts),hits=Number(t.hits),misses=Number(t.misses),critical=Number(t.critical),damage=Number(t.damage);
   if([attempts,hits,misses,critical,damage].some(x=>!Number.isFinite(x)||x<0)||hits>attempts||critical>hits||misses>attempts){
    flags.push(`Raport ${id}: niespójne liczniki prób i trafień`);break;
   }
  }
  const activations=new Map();
  for(let k=0;k<rounds.length;k++){
   const rd=rounds[k];if(isCurrent&&(!rd||Number(rd.number)!==k+1))flags.push(`Raport ${id}: numeracja rund wymaga sprawdzenia`);
   const hp=rd?.hp;
   if(isCurrent&&(!Array.isArray(hp)||hp.length!==2||hp.some((x,i)=>!Number.isFinite(Number(x))||Number(x)<0||(Number(r.maxHp?.[i])>0&&Number(x)>Number(r.maxHp[i])))))flags.push(`Raport ${id}, runda ${k+1}: PŻ poza zakresem`);
   for(const ev of (Array.isArray(rd?.events)?rd.events:[])){
    if(typeof ev!=='string'||!ev.includes('Mistrzostwo Z'))continue;
    const m=ev.match(/^(.{1,40}?): Mistrzostwo Z\s*[—–-]\s*([^:]+):/);
    if(!m)continue;
    const family=SERVER_Z_ALIASES[m[2].trim()]||m[2].trim();
    if(!counts.has(family))continue;
    const cell=counts.get(family);cell.events++;cell.battles.add(id);observed++;
    const key=m[1]+'|'+family,round=Number(rd.number);
    if(!activations.has(key))activations.set(key,[]);
    activations.get(key).push(round);
   }
  }
  if(isCurrent&&rounds.length&&Array.isArray(r.hp)&&Array.isArray(rounds.at(-1)?.hp)){
   if(r.hp.some((x,i)=>Number(x)!==Number(rounds.at(-1).hp[i])))flags.push(`Raport ${id}: końcowe PŻ nie zgadza się z ostatnią rundą`);
  }
  if(isCurrent&&r.winner!==null&&r.winner!==0&&r.winner!==1)flags.push(`Raport ${id}: nieznana wartość zwycięzcy`);
  if(isCurrent)for(const [key,rs] of activations){
   const family=key.split('|').at(-1),cap=family==='Techniczny'?2:['Wzmocniony','Pancerny','Wartowniczy','Odporny','Wszechstronny','Zwinny'].includes(family)?1:null;
   if(cap!==null&&rs.length>cap)flags.push(`Raport ${id}: ${family} — ${rs.length} aktywacji (limit ${cap})`);
   if(['Żelazny','Tropicielski','Nomadyczny','Elastyczny'].includes(family)&&rs.some((r,i)=>i>0&&r-rs[i-1]<3))flags.push(`Raport ${id}: ${family} — zbyt krótki odstęp`);
   if(['Spostrzegawczy','Refleksyjny'].includes(family)&&new Set(rs).size!==rs.length)flags.push(`Raport ${id}: ${family} — powtórna aktywacja w rundzie`);
  }
 }
 return {reportsCount,observed,counts,engines,flags:[...new Set(flags)],unsupported,currentCount,legacyCount,legacyMissingTotals};
}
function serverZAuditText(d){
 return ['ASHEN — audyt zapisanych raportów PvP · v0.4.9.25',
  `Pobrane raporty: ${d.reportsCount}; zdarzenia Z: ${d.observed}; raporty innych/nieznanych silników: ${d.unsupported}`,
  `SQL 034: ${d.currentCount} raportów; starsze/inne: ${d.legacyCount}; starsze bez liczników: ${d.legacyMissingTotals} (pominięte jako nieporównywalne)`,
  'Silniki: '+[...d.engines].map(([k,v])=>`${k}: ${v}`).join(', '),
  ...SERVER_Z_FAMILIES.map(name=>`${name}: ${d.counts.get(name).events} aktywacji / ${d.counts.get(name).battles.size} raportów`),
  `Sygnały do sprawdzenia: ${d.flags.length}`, ...d.flags,
  'Wyniki pochodzą wyłącznie z raportów pobranych na konto; brak zdarzenia nie dowodzi błędu. Audyt nie odtwarza obrażeń cios po ciosie.'].join('\n');
}
function serverZAuditHtml(){
 const d=serverZAuditRows(reports);
 const rows=SERVER_Z_FAMILIES.map(name=>{const v=d.counts.get(name);return `<tr><th scope="row">${esc(name)}</th><td>${v.events}</td><td>${v.battles.size}</td></tr>`}).join('');
 const engineRows=[...d.engines].map(([engine,n])=>`<tr><td>${esc(SERVER_ENGINE_LABELS[engine]||'Inny/starszy silnik')}</td><td>${esc(engine)}</td><td>${n}</td></tr>`).join('');
 return `<section class="panel section" id="ashen-pvp-server-z-audit" style="margin-top:14px"><h3>📋 Audyt PvP · 15 Mistrzostw Z i spójność raportów</h3>
 <p class="small muted">Dane wyłącznie z raportów pobranych dla zalogowanego konta. To nie pełna historia bazy ani ponowna symulacja walk. Brak aktywacji nie oznacza błędu. Aktualny silnik SQL 034: XY-Z15-v0.4.9.21.</p>
 <p><strong>Raporty: ${d.reportsCount}</strong> · SQL 034: <strong>${d.currentCount}</strong> · starsze: <strong>${d.legacyCount}</strong> · zdarzenia Z: <strong>${d.observed}</strong> · sygnały: <strong>${d.flags.length}</strong></p>
 <p class="small muted">Starsze raporty bez liczników: ${d.legacyMissingTotals} — pominięto te braki, ponieważ format wcześniejszych silników nie musi zawierać pola totals. Kontrola spójności liczników i PŻ dotyczy tylko raportów SQL 034.</p>
 ${d.currentCount===0?'<p class="notice"><strong>Brak raportów SQL 034.</strong> Nie można jeszcze ocenić wdrożonych 15 Mistrzostw Z na podstawie rzeczywistych walk. Weryfikacja wymaga nowej walki dwóch prawdziwych kont, z kompletnym zestawem Z jeśli celem jest jego aktywacja.</p>':''}
 <div class="ashen-damage-table-wrap"><table class="ashen-damage-table"><thead><tr><th>Silnik raportu</th><th>Znacznik</th><th>Raporty</th></tr></thead><tbody>${engineRows||'<tr><td colspan="3">Brak raportów</td></tr>'}</tbody></table></div>
 <div class="ashen-damage-table-wrap"><table class="ashen-damage-table"><thead><tr><th>Zdolność</th><th>Aktywacje</th><th>Raporty</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${d.flags.length?`<details><summary>⚠ Sygnały wymagające kontroli (${d.flags.length})</summary>${d.flags.slice(0,30).map(t=>`<p class="small">${esc(t)}</p>`).join('')}${d.flags.length>30?'<p class="small muted">Wyświetlono pierwszych 30. Skopiuj raport, aby zobaczyć wszystkie.</p>':''}</details>`:'<p class="small muted">Nie wykryto oczywistych sprzeczności liczników, PŻ ani podstawowych limitów Z w pobranych raportach. To nie dowodzi pełnej poprawności obliczeń.</p>'}
 <div class="actions"><button type="button" data-online-copy-audit="1">📋 Kopiuj podsumowanie audytu</button></div>
 <p class="small muted">Dla pełnego audytu całej bazy uruchom oddzielny skrypt tylko do odczytu w Supabase. Nie potrzeba wykonywać ataków ani modyfikować danych.</p></section>`;
}
function pvpLaboratoryHtml(){
 return `<div class="ashen-pvp140-lab"><p class="small muted">Diagnostyka serwera PvP i lokalnych reguł. Wyniki audytów pochodzą z pobranych raportów; same testy lokalne nie wykonują ataków online.</p>${onlineTestZPanel()}${pvpZLabHtml()}${serverZAuditHtml()}${onlineSetDiagnostic()}</div>`;
}
function pvpLevelLabel(p){
 const level=Number(p.level);let own;try{own=Number(JSON.parse(activeRaw()||'{}').level)}catch(_){}
 if(!Number.isSafeInteger(level)||level<1)return 'Poziom nieznany';
 const delta=level-own;return `Poziom ${level}${Number.isSafeInteger(own)&&own>0?delta===0?' · ten sam poziom':` · ${Math.abs(delta)} ${Math.abs(delta)===1?'poziom':Math.abs(delta)%10>=2&&Math.abs(delta)%10<=4&&!(Math.abs(delta)%100>=12&&Math.abs(delta)%100<=14)?'poziomy':'poziomów'} ${delta>0?'wyżej':'niżej'}`:''}`;
}
function pvpHtml(){
 const signedIn=auth(),linked=bound();
 const entries=pvpLocalResults.map(p=>{const ally=factionMateIds.has(String(p.user_id));return `<article class="ashen-pvp141-row"><div class="ashen-pvp141-person"><img src="./assets/characters/${['tech','fighter'].includes(p.origin)?p.origin:'scout'}-${p.gender==='female'?'f':'m'}.webp" alt="" loading="lazy" onerror="this.style.display='none'"><div><strong>${esc(p.name)}</strong><small>${pvpLevelLabel(p)}</small>${ally?'<small class="pvp25-ally">Sojusznik · wspólna frakcja · atak niedostępny</small>':!linked?'<small>Atak niedostępny · przypisz postać online</small>':''}</div></div><div class="ashen-pvp141-row-actions"><button type="button" class="ashen-pvp139-btn" data-online-profile="${esc(p.user_id)}">Profil</button>${ally?'':`<button type="button" class="ashen-pvp139-btn primary"  data-online-attack="${esc(p.user_id)}" ${!bound()||busy||ally||missionBusy411()?'disabled':''} ${ally?'title="Nie można atakować członków własnej frakcji"':''}>${missionBusy411()?'Wyprawa w toku':ally?'Sojusznik':'⚔ Atakuj'}</button>`}</div></article>`}).join('');
 const start=pvpPage*PVP_PAGE_SIZE;
 const countLabel=pvpTotal===0?'Brak wyników':pvpTotal===1?'1 gracz':`${start+1}–${Math.min(start+pvpLocalResults.length,pvpTotal)} z ${pvpTotal}`;
 return `<section class="section ashen-pvp139-screen ashen-pvp141-screen"><header class="ashen-pvp139-hero ashen-pvp139-metal"><img class="pvp25-hero-art" src="./assets/ui-281/pvp-v25/duel.webp" alt=""><h2>PvP <button type="button" class="pvp25-info" data-pvp-info aria-label="Zasady PvP">ⓘ</button></h2><p>Pojedynki ocalałych</p></header>
 <div class="pvp25-account-state ${linked?'is-ready':''}" role="status"><div><strong>${!signedIn?'Tryb lokalny':!linked?'Tryb podglądu':'PvP aktywne'}</strong><p>${!signedIn?'Zaloguj się do Konta online, aby przeglądać graczy i korzystać z PvP.':!linked?'Możesz przeglądać graczy i raporty. Przypisz i opublikuj postać, aby atakować.':'Postać jest przypisana do konta online. Gotowość do ataku jest sprawdzana przy rozpoczęciu pojedynku.'}</p></div>${!linked?'<button type="button" class="ashen-pvp139-btn" data-cloud-open>Konto online</button>':''}</div>
 ${error?`<div class="notice">${esc(error)}</div>`:''}${notice?`<div class="notice">${esc(notice)}</div>`:''}
 <section class="ashen-pvp139-section ashen-pvp139-metal"><div class="ashen-pvp139-section-head"><div><h3>Znajdź przeciwnika</h3></div><button type="button" class="ashen-pvp139-btn" data-online-refresh="1" ${busy?'disabled':''}>↻ Odśwież</button></div>
 <form class="ashen-pvp141-search" data-pvp-search-form="1"><div class="ashen-pvp141-search-inline"><input id="ashen-pvp141-query" aria-label="Nazwa gracza" class="input" type="search" maxlength="60" value="${esc(pvpSearch)}" placeholder="Wpisz nick gracza..." autocomplete="off"><button type="submit" class="ashen-pvp139-btn" ${busy?'disabled':''}>Szukaj</button></div></form>
 <div class="ashen-pvp141-filters" aria-label="Filtr przeciwników"><button type="button" class="ashen-pvp139-btn ${pvpFilter==='all'?'primary':''}" data-pvp-filter="all" aria-pressed="${pvpFilter==='all'}">Wszyscy</button><button type="button" class="ashen-pvp139-btn ${pvpFilter==='similar'?'primary':''}" data-pvp-filter="similar" aria-pressed="${pvpFilter==='similar'}">Podobny poziom</button><button type="button" class="ashen-pvp139-btn ${pvpFilter==='recent'?'primary':''}" data-pvp-filter="recent" aria-pressed="${pvpFilter==='recent'}">Ostatnio atakowani</button></div>
 <div class="ashen-pvp141-results-label"><span>${loaded?countLabel:'Lista niezaładowana'}</span>${!pvpPagedServer&&loaded?'<small>Wyszukiwanie awaryjne · ograniczona lista</small>':''}</div>
 <div class="ashen-pvp141-list">${!auth()?'<p class="muted">Zaloguj się, aby zobaczyć listę.</p>':!loaded?'<p class="muted">Odśwież listę przeciwników.</p>':entries||'<p class="muted">Nie znaleziono przeciwników dla wybranych kryteriów.</p>'}</div>
 ${pvpTotal>PVP_PAGE_SIZE?` <div class="ashen-pvp141-pagination"><button type="button" class="ashen-pvp139-btn" data-pvp-page="prev" ${busy||pvpPage===0?'disabled':''}>← Poprzednia</button><span>Strona ${pvpPage+1}${pvpTotal?` / ${Math.ceil(pvpTotal/PVP_PAGE_SIZE)}`:''}</span><button type="button" class="ashen-pvp139-btn" data-pvp-page="next" ${busy||(pvpPage+1)*PVP_PAGE_SIZE>=pvpTotal?'disabled':''}>Następna →</button></div>`:''}</section>
 ${pvpHistory()}</section>`;
}

let mailPage=1, mailCategory='all';
const mailKinds={all:'Wszystkie',personal:'Gracze',battle:'PvP',expedition:'Ekspedycje',faction:'Frakcje',system:'System'};
function mailKind(x){
 if(x.refType==='expedition')return 'expedition';
 if(x.kind==='clan'||x.kind==='faction')return 'faction';
 return ['battle','personal','expedition'].includes(x.kind)?x.kind:'system';
}
function mailWindow(items=mailItemsForFolder()){
 if(!items.some(x=>mailKind(x)===mailCategory))mailCategory='all';
 const matching=mailCategory==='all'?items:items.filter(x=>mailKind(x)===mailCategory);
 const pages=Math.max(1,Math.ceil(matching.length/20));
 mailPage=Math.min(pages,Math.max(1,mailPage));
 const visible=matching.slice((mailPage-1)*20,mailPage*20);
 const keys=new Set(visible.map(x=>x.key));
 for(const key of mailSelected)if(!keys.has(key))mailSelected.delete(key);
 return {visible,pages,total:matching.length};
}
function mailControls(items,pages,total){
 const kinds=new Set(items.map(mailKind));
 const options=Object.entries(mailKinds).filter(([k])=>k==='all'||k===mailCategory||kinds.has(k)).map(([k,label])=>
  `<button type="button" class="ashen-mail-button ashen-mail-button-tab ${k===mailCategory?'primary':''}" aria-pressed="${k===mailCategory}" data-online-mail-kind="${k}">${label}</button>`).join('');
 const pager=pages<=1?'':`<div class="actions v6-pages"><button class="ashen-mail-button" data-online-mail-page="-1" ${mailPage===1?'disabled':''}>‹ Poprzednia</button><span aria-live="polite">${(mailPage-1)*20+1}–${Math.min(total,mailPage*20)} z ${total} wiadomości</span><button class="ashen-mail-button" data-online-mail-page="1" ${mailPage===pages?'disabled':''}>Następna ›</button></div>`;
 return `<div class="v8-mail-tools"><div class="actions v6-categories" role="group" aria-label="Kategorie wiadomości">${options}</div>${pager}</div>`;
}
function mailItemsForFolder(){
 const uid=cloud()?.getSession()?.user?.id;
 const mailItems=mail.filter(x=>mailFolder==='inbox'?(x.kind==='battle'&&(x.sender_id===uid||x.recipient_id===uid))||(x.kind!=='battle'&&x.recipient_id===uid):(x.kind!=='battle'&&x.sender_id===uid)).map(x=>({...x,refType:'mail',key:'mail:'+x.id}));
 const notices=mailFolder==='inbox'?expeditionNotices.map(x=>({...x,refType:'expedition',key:'expedition:'+x.id,from_name:'Ekspedycja frakcyjna',to_name:'Ty'})):[];
 return [...mailItems,...notices].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
}
function unreadCount(){const uid=cloud()?.getSession()?.user?.id;return mail.filter(x=>!x.is_read&&(x.recipient_id===uid||(x.kind==='battle'&&x.sender_id===uid))).length+expeditionNotices.filter(x=>!x.is_read).length}
let mailScroll=0, mailRequest=0, mailReward=null;
const mailDate=v=>new Date(v).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'});
const technicalNotice273=x=>String(x?.subject||'').startsWith('Ekspedycja anulowana technicznie #');
function mailInfo(x,uid){
 const kind=mailKind(x),out=x.sender_id===uid;
 if(kind==='battle'){
  const item=x.battle_id!=null&&reports.find(b=>String(b.id)===String(x.battle_id));
  const r=item?.report;
  const side=['attack','defense'].includes(item?.side)?item.side:out?'attack':'defense';
  const attack=side==='attack';
  const name=attack?r?.defender?.name||x.to_name:r?.attacker?.name||x.from_name;
  return {type:attack?'PvP · Atak':'PvP · Obrona',name:name||'Przeciwnik',r,side,result:battleResult(r,attack?0:1)};
 }
 if(kind==='expedition'){
  if(technicalNotice273(x))return {type:'Ekspedycja',name:x.subject,subject:'Anulowana technicznie'};
  const result=String(x.body||'').trim().match(/^(Zwycięstwo|Porażka|Remis)\b/i)?.[1];
  return {type:'Ekspedycja',name:String(x.subject||'').replace(/^Ekspedycja:\s*/i,'')||'Ekspedycja frakcyjna',result:result?result[0].toUpperCase()+result.slice(1).toLowerCase():''};
 }
 return kind==='personal'?{type:'Prywatna',name:out?x.to_name:x.from_name,subject:x.subject}:{type:kind==='faction'?'Frakcja':'System',name:x.subject,subject:x.from_name};
}
function battleResult(r,own){
 if(r?.winner===null)return 'Remis';
 return [0,1,'0','1'].includes(r?.winner)?Number(r.winner)===own?'Zwycięstwo':'Porażka':'';
}
function mailRow(x,uid){
 const {type,name,result,subject,r}=mailInfo(x,uid),fresh=!x.is_read&&mailFolder==='inbox';
 const kind=mailKind(x);
 const count=kind==='battle'||kind==='expedition'?Number(r?.rounds?.length||x.round_count||x.rounds_count||(Array.isArray(x.rounds)?x.rounds.length:x.rounds)||(kind==='expedition'&&expeditionRoundCounts.get(String(x.expedition_id)))):0;
 const rounds=Number.isSafeInteger(count)&&count>0?roundLabel(count):'';
 return `<div class="ashen-mail-entry ${fresh?'unread':''}">
 <label class="ashen-mail-check"><input type="checkbox" data-online-mail-select="${esc(x.key)}" aria-label="Zaznacz ${esc(type+' '+name)}" ${mailSelected.has(x.key)?'checked':''}></label>
 <button type="button" class="mail-row" data-online-mail-open="${esc(x.key)}">
 <strong data-mail-kind="${mailKind(x)}">${mailSymbol(type,mailKind(x))}${esc(type)}</strong>
 <b>${esc(name)}${fresh?' <em>Nowa</em>':''}${rounds?` <small class="mail-round-count">${rounds}</small>`:''}</b>
 <span data-result="${esc(result)}">${esc(result||subject)}</span><time>${mailDate(x.created_at)}</time></button></div>`;
}
const mailBack='<button class="ashen-mail-button" data-online-mail-back="1">‹ Wróć do listy</button>';
function mailReport(x,uid){
 if(x.refType==='expedition'&&technicalNotice273(x))return `<div class="mail20-detail"><div class="actions">${mailBack}</div><h3>${esc(x.subject)}</h3><p class="muted small">${mailDate(x.created_at)}</p><p style="white-space:pre-wrap">${esc(x.body)}</p></div>`;
 const {r,side,name,type}=mailInfo(x,uid),exp=x.refType==='expedition';
 const share=!exp&&r&&x.battle_id?`<button class="ashen-mail-button" data-online-share-report="1" ${shareBusy?'disabled':''}>Kopiuj link</button><button class="ashen-mail-button" data-online-native-share="1" ${shareBusy?'disabled':''}>Udostępnij</button>`:'';
 let body;
 if(exp&&expeditionMailLoading)body='<p role="status">Wczytywanie raportu…</p>';
 else if(exp&&expeditionMailReport)body=window.ASHEN_EXPEDITIONS?.reportMarkup?.(expeditionMailReport,mailReward);
 else if(!exp&&r)body=renderReport(r,side);
 if(!body)body=`<h3>${esc(type)} · ${esc(name)}</h3><p>${mailDate(x.created_at)}</p><p>${esc(exp?expeditionMailError||'Raport niedostępny.':'Brak raportu na liście pobranych walk. Odśwież skrzynkę.')}</p>${exp?`<button class="ashen-mail-button" data-online-mail-open="${esc(x.key)}">Spróbuj ponownie</button>`:''}`;
 return `<div class="mail20-detail"><div class="actions">${mailBack}${share}</div>${share&&shareFeedback?`<p role="status">${esc(shareFeedback)}</p>`:''}${body}${body.length>800?mailBack:''}</div>`;
}

function mailHtml(){const uid=cloud()?.getSession()?.user?.id;
 const items=mailItemsForFolder(),{visible,pages,total}=mailWindow(items);
 const unread=unreadCount();
 const opened=items.find(x=>x.key===openedMail);
 const allSelected=visible.length>0&&visible.every(x=>mailSelected.has(x.key));
 const selected=visible.filter(x=>mailSelected.has(x.key));
 const selectable=selected.length;
 const who=opened?.refType==='mail'&&opened?.kind==='personal'?(opened.sender_id===uid?opened.recipient_id:opened.sender_id):null;
 return `<section class="section ashen-mail-page" data-online-mail-view="1"><h2>✉ Wiadomości</h2><div class="actions"><button data-online-mail-folder="inbox" class="ashen-mail-button ashen-mail-button-tab ${mailFolder==='inbox'?'primary':''}">Odebrane${unread?' ('+unread+')':''}</button><button data-online-mail-folder="sent" class="ashen-mail-button ashen-mail-button-tab ${mailFolder==='sent'?'primary':''}">Wysłane</button><button class="ashen-mail-button ashen-mail-button-secondary" data-online-refresh="1" ${busy?'disabled':''}>↻ Odśwież</button>${!opened&&mailFolder==='inbox'&&unread?`<button type="button" class="ashen-mail-button" data-online-mail-read-all title="Wszystkie strony i kategorie odebranych" ${busy?'disabled':''}>Oznacz wszystko jako przeczytane</button>`:''}</div>${error?`<div class="notice">⚠ ${esc(error)}</div>`:''}${notice?`<div class="notice">✓ ${esc(notice)}</div>`:''}${opened?(opened.refType==="expedition"||opened.kind==="battle")?mailReport(opened,uid):`<div class="panel ashen-mail-detail"><span class="tag">WIADOMOŚĆ</span><h3>${esc(opened.subject)}</h3><p class="muted small">${esc(opened.from_name)}${opened.to_name?' → '+esc(opened.to_name):''} · ${fmt(opened.created_at)}</p><p style="white-space:pre-wrap">${esc(opened.body)}</p><div class="actions">${who?`<button class="ashen-mail-button ashen-mail-button-secondary" data-online-profile="${esc(who)}">Profil gracza</button>`:''}<button class="ashen-mail-button ashen-mail-button-secondary" data-online-mail-back="1">Wróć do listy</button></div>${opened.refType==='mail'&&opened.kind==='personal'&&opened.sender_id!==uid?`<form id="ashen-mail-reply-form" class="ashen-mail-reply"><h4>↩ Odpowiedz: ${esc(opened.from_name)}</h4><textarea id="ashen-mail-reply-input" class="input" rows="4" maxlength="1500" placeholder="Treść odpowiedzi…" required>${esc(replyDraft)}</textarea><button type="submit" class="ashen-mail-button ashen-mail-button-primary primary" ${replyBusy?'disabled':''}>${replyBusy?'Wysyłanie…':'Wyślij odpowiedź'}</button></form>`:''}</div>`:`${mailControls(items,pages,total)}<div class="ashen-mail-tools"><label><input type="checkbox" data-online-mail-select-all="1" ${allSelected?'checked':''} ${!visible.length?'disabled':''}> Zaznacz wszystkie na stronie</label><div class="mail20-selection" ${selectable?"":"hidden"}><span id="ashen-mail-selected-count">Zaznaczono: ${selectable}</span><div class="actions"><button class="ashen-mail-button ashen-mail-button-secondary" data-online-mail-read-selected="1" ${!selectable||mailFolder!=='inbox'||busy?'disabled':''}>✓ Oznacz jako przeczytane</button><button class="ashen-mail-button ashen-mail-button-danger" data-online-mail-delete-selected="1" ${!selectable||busy?'disabled':''}>🗑 Usuń zaznaczone</button></div></div></div><div class="ashen-mail-list">${visible.map(x=>mailRow(x,uid)).join('')||'<p class="muted">Brak wiadomości.</p>'}</div>`}</section>`;
}
function updateMailSelectionUi(){
 const {visible}=mailWindow(),selected=visible.filter(x=>mailSelected.has(x.key));
 const count=document.getElementById('ashen-mail-selected-count');if(count)count.parentElement.hidden=!selected.length;
 if(count)count.textContent='Zaznaczono: '+selected.length;
 for(const b of document.querySelectorAll('[data-online-mail-read-selected]'))b.disabled=!selected.length||mailFolder!=='inbox'||busy;
 for(const b of document.querySelectorAll('[data-online-mail-delete-selected]'))b.disabled=!selected.length||busy;
 const all=document.querySelector('[data-online-mail-select-all]');if(all)all.indeterminate=selected.length>0&&selected.length<visible.length;
 if(all)all.checked=visible.length>0&&selected.length===visible.length;
}
async function batchMail(action,allUnread=false){
 if(busy||allUnread&&(action!=='read'||mailFolder!=='inbox'||openedMail))return;
 const selected=allUnread?mailItemsForFolder().filter(x=>!x.is_read):mailWindow().visible.filter(x=>mailSelected.has(x.key));
 if(!selected.length)return;
 if(allUnread&&mailCategory!=='all'&&!confirm('Oznaczyć jako przeczytane wszystkie odebrane wiadomości ze wszystkich kategorii i stron?'))return;
 const account=()=>cloud()?.getSession()?.user?.id,owner=account();if(!owner)return;
 if(action==='delete'&&!confirm(`Usunąć ${selected.length} zaznaczonych wiadomości tylko ze swojej skrzynki?`))return;
 busy=true;error='';notice='';draw();
 try{
  for(let i=0;i<selected.length;i+=20){
   const part=selected.slice(i,i+20);
   await rpc('ashen_mail_batch',{p_mail_ids:part.filter(x=>x.refType==='mail').map(x=>Number(x.id)),p_notice_ids:part.filter(x=>x.refType==='expedition').map(x=>Number(x.id)),p_action:action});
   if(owner!==account())return;
   if(action==='read'){
    const keys=new Set(part.map(x=>x.key));
    for(const x of mail)if(keys.has('mail:'+x.id))x.is_read=true;
    for(const x of expeditionNotices)if(keys.has('expedition:'+x.id))x.is_read=true;
   }
  }
  mailSelected.clear();
  const [a,b]=await Promise.all([rpc('ashen_online_messages'),rpc('ashen_expedition_inbox')]);
  if(owner!==account())return;
  mail=a||[];expeditionNotices=b||[];
  notice=action==='delete'?'Usunięto wybrane wiadomości z Twojej skrzynki.':allUnread?'Oznaczono wiadomości jako przeczytane.':'Oznaczono wybrane wiadomości jako przeczytane.';
 }catch(e){if(owner===account())error=msg(e)}finally{busy=false;draw()}
}
document.addEventListener('change',e=>{
 if(e.target.hasAttribute?.('data-pvp-hist-character')){histCharacter=e.target.value;histPage=0;histOpen=true;draw();return}
 if(e.target.hasAttribute?.('data-online-mail-select')){const key=e.target.dataset.onlineMailSelect;if(e.target.checked)mailSelected.add(key);else mailSelected.delete(key);updateMailSelectionUi();return}
 if(e.target.hasAttribute?.('data-online-mail-select-all')){for(const item of mailWindow().visible){if(e.target.checked)mailSelected.add(item.key);else mailSelected.delete(item.key)}for(const el of document.querySelectorAll('[data-online-mail-select]'))el.checked=e.target.checked;updateMailSelectionUi()}
});
document.addEventListener('submit',async e=>{
 if(e.target.matches?.('[data-pvp-hist-search]')){e.preventDefault();histName=e.target.querySelector('input').value.trim().slice(0,60);histPage=0;histOpen=true;draw();return}
 if(e.target.matches?.('[data-pvp-search-form]')){
  e.preventDefault();pvpSearch=e.target.querySelector('input[type="search"]')?.value.trim().slice(0,60)||'';pvpPage=0;await updatePvpList();return;
 }
 if(e.target.id!=='ashen-mail-reply-form')return;e.preventDefault();if(replyBusy)return;
 const uid=cloud()?.getSession()?.user?.id;
 const m=mailItemsForFolder().find(x=>x.key===openedMail);
 if(!m||m.refType!=='mail'||m.kind!=='personal'||m.recipient_id!==uid){error='Możesz odpowiadać tylko na odebrane wiadomości prywatne.';draw();return}
 const body=e.target.querySelector('textarea')?.value.trim();if(!body){error='Wpisz treść odpowiedzi.';draw();return}
 replyBusy=true;error='';notice='';try{await rpc('ashen_online_send',{p_recipient:m.sender_id,p_body:body});replyDraft='';notice='Odpowiedź wysłana.';await refresh()}catch(err){error=msg(err);replyDraft=body}finally{replyBusy=false;draw()}
});

document.addEventListener('toggle',e=>{if(e.target?.id==='pvp25-history'&&e.target.isConnected)histOpen=e.target.open;if(e.target?.id==='ashen-pvp-z-lab')pvpZLabOpen=e.target.open},true);
document.addEventListener('click',async e=>{
 if(e.target?.matches?.('[data-online-report-overlay]')){reportMinimized=true;rememberOpenReport();draw();return}

 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-online-test-z-save')||b.hasAttribute('data-online-test-z-off')){e.preventDefault();
  const fam=b.hasAttribute('data-online-test-z-off')?'':(document.getElementById('ashen-online-test-z-family')?.value||'');
  await action(async()=>{onlineTestZ=await rpc('ashen_pvp_test_z_select',{p_family:fam});notice=fam?'Włączono testowe Mistrzostwo Z na serwerze.':'Wyłączono testowe Mistrzostwo Z.'});return;
 }
 if(b.dataset.pvpZlabSelect){pvpZLabOpen=true;pvpZLabFamily=b.dataset.pvpZlabSelect;pvpZLabReport=null;draw();return}
 if(b.hasAttribute('data-pvp-zlab-run')){pvpZLabOpen=true;pvpZLabReport=pvpZLabRun(pvpZLabFamily);draw();return}
 if(b.hasAttribute('data-pvp-zlab-clear')){pvpZLabOpen=true;pvpZLabReport=null;draw();return}
 if(b.hasAttribute('data-online-copy-audit')){e.preventDefault();const t=serverZAuditText(serverZAuditRows(reports));if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(t);notice='Podsumowanie audytu skopiowane.';draw()}catch{window.prompt('Skopiuj audyt:',t)}}else window.prompt('Skopiuj audyt:',t);return}
 if(b.hasAttribute('data-pvp-info')){const d=document.createElement('dialog');d.className='pvp25-rules';d.innerHTML='<h3>Zasady PvP</h3><p>Walka automatyczna na podstawie opublikowanego wyposażenia. Raport otrzymują obie strony. Członkowie własnej frakcji nie mogą się atakować. W tej wersji testowej limit ataków jest wyłączony.</p><form method="dialog"><button>Zamknij</button></form>';document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return}
 if(b.hasAttribute('data-pvp-hist-side')||b.hasAttribute('data-pvp-hist-result')||b.hasAttribute('data-pvp-hist-page')||b.hasAttribute('data-pvp-hist-tests')){if(b.dataset.pvpHistTests){histShowTests=b.dataset.pvpHistTests==='show';histPage=0}if(b.dataset.pvpHistSide){histSide=b.dataset.pvpHistSide;histPage=0}if(b.dataset.pvpHistResult){histResult=b.dataset.pvpHistResult;histPage=0}if(b.dataset.pvpHistPage)histPage=Math.max(0,histPage+(b.dataset.pvpHistPage==='next'?1:-1));histOpen=true;draw();return}
 if(b.hasAttribute('data-pvp-filter')){e.preventDefault();pvpFilter=b.dataset.pvpFilter;pvpPage=0;await updatePvpList();return}
 if(b.hasAttribute('data-pvp-page')){e.preventDefault();pvpPage=Math.max(0,pvpPage+(b.dataset.pvpPage==='next'?1:-1));await updatePvpList();return}
 if(b.hasAttribute('data-online-refresh')){e.preventDefault();await refresh();return}
 if(b.hasAttribute('data-online-share-report')){e.preventDefault();await shareCurrentReport(false,b);return}
 if(b.hasAttribute('data-online-native-share')){e.preventDefault();await shareCurrentReport(true,b);return}
 if(b.hasAttribute('data-online-close-report')){dismissReport();draw();return}
 if(b.hasAttribute('data-online-minimize-report')){reportMinimized=true;rememberOpenReport();draw();return}
 if(b.hasAttribute('data-online-resume-report')){reportMinimized=!reportMinimized;rememberOpenReport();draw();return}
 if(b.dataset.onlineReport){const item=reports.find(x=>String(x.id)===b.dataset.onlineReport);if(item){openedReport=item.report;openedBattleId=Number(item.id)||null;shareFeedback='';openedReportSide=item.side==='defense'?'defense':'attack';reportContext=b.closest('[data-online-mail-view]')?'mail':'pvp';reportMinimized=false;rememberOpenReport();error='';draw();return}error='Nie znaleziono raportu walki na liście pobranych raportów. Kliknij Odśwież i spróbuj ponownie.';draw();return}
 if(b.dataset.onlineAttack){const id=b.dataset.onlineAttack,p=pvpLocalResults.find(x=>x.user_id===id)||opponents.find(x=>x.user_id===id);if(!p||!bound())return;
  if(factionMateIds.has(String(id))){error='Nie można atakować członków własnej frakcji. Zwiad pozostaje dozwolony.';draw();return;}
  // A server fight uses the published combat snapshot, never the current UI
  // state. With 0.6 gear equipped it would be stale; with unsynced legacy gear
  // it may also be stale. Verify the current profile before allowing an attack.
  try{
   const raw=activeRaw();if(!raw)throw Error('Nie znaleziono zapisu aktywnej postaci.');
   if(missionBusy411())throw Error('Nie można atakować podczas wyprawy.');
   window.Ashen060PvpContract.assertOnlineAttackEligible(JSON.parse(raw),window.Ashen060Quality);
  }catch(err){error=msg(err);draw();return}
  if(!confirm(`Zaatakować gracza ${p.name} (poziom ${p.level})?\nWalka jest rozliczana na serwerze. Limit tymczasowo wyłączony.`))return;
  await action(async()=>{
   const account=cloud()?.getSession()?.user?.id,slot=cloud()?.currentSlot();
   if(!await flushSync())throw Error('Nie udało się zsynchronizować profilu PvP. Spróbuj ponownie po zakończeniu zapisu.');
   if(!bound()||cloud()?.getSession()?.user?.id!==account||cloud()?.currentSlot()!==slot)
    throw Error('Konto lub postać zmieniły się podczas synchronizacji.');
   if(missionBusy411())throw Error('Nie można atakować podczas wyprawy.');
   window.Ashen060PvpContract.assertOnlineAttackEligible(JSON.parse(activeRaw()),window.Ashen060Quality);
   const r=await rpc('ashen_online_attack',{p_defender:id});openedReport=r;openedBattleId=Number(String(r?.id||'').replace(/^online-/,''))||null;shareFeedback='';openedReportSide='attack';reportContext='pvp';reportMinimized=false;rememberOpenReport();notice='Walka zakończona. Raport trafił do obu kont.'
  });await refresh();return;
 }
 if(b.dataset.onlineMailFolder||b.dataset.onlineMailKind||b.dataset.onlineMailPage){
  if(b.dataset.onlineMailFolder){mailFolder=b.dataset.onlineMailFolder;mailCategory='all'}
  if(b.dataset.onlineMailKind)mailCategory=b.dataset.onlineMailKind;
  mailPage=b.dataset.onlineMailPage?mailPage+Number(b.dataset.onlineMailPage):1;
  mailSelected.clear();openedMail=null;replyDraft='';expeditionMailReport=null;draw();return}
 if(b.hasAttribute('data-online-mail-back')){
  const key=openedMail;openedMail=null;replyDraft='';expeditionMailReport=null;shareFeedback='';draw();
  const row=Array.from(document.querySelectorAll('[data-online-mail-open]')).find(el=>el.dataset.onlineMailOpen===key);
  row?.focus({preventScroll:true});window.scrollTo(0,mailScroll);return
 }
 if(b.hasAttribute('data-online-mail-read-all')){void batchMail('read',true);return}
 if(b.hasAttribute('data-online-mail-read-selected')){void batchMail('read');return}
 if(b.hasAttribute('data-online-mail-delete-selected')){void batchMail('delete');return}
 if(b.dataset.onlineMailOpen){
  if(!openedMail)mailScroll=window.scrollY;
  const request=++mailRequest;
  mailReward=null;shareFeedback='';error='';notice='';replyDraft='';openedMail=b.dataset.onlineMailOpen;expeditionMailReport=null;expeditionMailLoading=false;expeditionMailError='';
  const [kind,id]=openedMail.split(':');const m=kind==='expedition'?expeditionNotices.find(x=>String(x.id)===id):mail.find(x=>String(x.id)===id);
  if(kind==='expedition'&&m&&!technicalNotice273(m)){
   const mailKey=openedMail,stillOpen=()=>openedMail===mailKey&&request===mailRequest;
   expeditionMailLoading=true;
   void Promise.all([rpc('ashen_expedition_report',{p_id:m.expedition_id}),rpc('ashen_expedition_my_rewards').catch(()=>[])])
    .then(([result,rows])=>{if(stillOpen()){
     expeditionMailReport=result;
     if(Array.isArray(result?.rounds)&&result.rounds.length)expeditionRoundCounts.set(String(m.expedition_id),result.rounds.length);
     mailReward=Array.isArray(rows)?rows.find(x=>String(x.expedition_id)===String(m.expedition_id)):null;
    }}).catch(err=>{if(stillOpen())expeditionMailError=msg(err)})
    .finally(()=>{if(stillOpen()){expeditionMailLoading=false;draw()}});
  }
  draw();document.querySelector('[data-online-mail-view]')?.scrollIntoView({block:'start'});
  if(m&&!m.is_read&&(kind==='expedition'||m.recipient_id===cloud()?.getSession()?.user?.id||m.kind==='battle')){
   try{await rpc(kind==='expedition'?'ashen_expedition_notice_read':'ashen_online_mark_read',{p_id:m.id});m.is_read=true}catch(e){if(request===mailRequest)error=msg(e)}
   if(request===mailRequest&&openedMail===b.dataset.onlineMailOpen)draw();
  }return}
 if(b.hasAttribute('data-online-profile')){if(b.classList.contains('pvp25-portrait-link')&&openedReport){reportMinimized=true;rememberOpenReport()}window.ASHEN_OPEN_PLAYER?.(b.dataset.onlineProfile);return}
});
window.addEventListener('pagehide',rememberOpenReport);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openedReport&&!reportMinimized&&!window.ASHEN_PLAYERS?.isOpen?.()){reportMinimized=true;rememberOpenReport();draw()}});
window.ASHEN_ONLINE={isFactionMate:id=>factionMembershipChecked&&factionMateIds.has(String(id)),versusBadge,reportHeader,reportEvents,reportDialog,reportResumeButton,isReportOpen:()=>!!openedReport&&!reportMinimized,onPageChanged:onlinePageChanged,renderPublicReport:(r)=>renderReport(r,'attack',true),pvpHtml,pvpLaboratoryHtml,mailHtml,localChanged,published,authChanged,refresh,unreadCount,pauseSync,resumeSync,flushSync,ensureExpeditionProfile,bindingRestored};
window.addEventListener('online',()=>{if(bound())scheduleSync(500);void refresh()});
if(auth())void refresh();
})();
