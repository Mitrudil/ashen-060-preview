/* ASHEN v0.2.4 — optional Supabase account + private cloud save.
 * Independent of offline local profiles. No cloud PvP, no automatic sync.
 * Publishable/anon key only. NEVER use service_role/secret key here.
 */
(()=>{'use strict';
const CONFIG_KEY='ashen-cloud-config-v024';
const ACTIVE_KEY='ashen-dev-active-v021';
const SLOT_PREFIX='ashen-dev-slot-v021:';
const MAIN_KEY='ashen-save-v010';
const BACKUP_SUFFIX='-before-cloud-load-v024';
const MAX_SAVE_BYTES=1024*1024;
const STORAGE_READY=()=>typeof window.supabase?.createClient==='function';
const BOUND_KEY='ashen-online-binding-v027';
// Separate per-tab revision. A revision stored in shared localStorage cannot
// authorize a stale browser tab: another tab may have already advanced it.
const TAB_REV_KEY='ashen-cloud-tab-revision-v280';
let client=null,session=null,config=null,open=false,working=false,status='',statusError=false,cloudInfo=null,loading=false,saveInFlight=false;
let comparisonState=null; // Only in memory; no duplicate full character saves in localStorage.
const $=id=>document.getElementById(id);
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Online binding includes project + account, never only a local tester slot.
function binding(){try{const b=JSON.parse(localStorage.getItem(BOUND_KEY)||'null');return b&&b.slot===localId()&&b.userId===session?.user?.id&&b.project===config?.url?b:null}catch{return null}}
function tabBinding(){
 try{
  const b=binding(),t=JSON.parse(sessionStorage.getItem(TAB_REV_KEY)||'null');
  if(!b||!t||t.slot!==b.slot||t.userId!==b.userId||t.project!==b.project||!Number.isSafeInteger(t.revision)||t.revision<0)return null;
  return t;
 }catch{return null}
}
function bindCurrent(revision){
 if(!session||!config)throw Error('Najpierw się zaloguj.');
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Brak zatwierdzonej wersji zapisu serwera.');
 const value=JSON.stringify({slot:localId(),userId:session.user.id,project:config.url,revision});
 localStorage.setItem(BOUND_KEY,value);
 sessionStorage.setItem(TAB_REV_KEY,value);
}
// V155: Restore lost *tab-local* authorization only after exact save comparison.
// V27.3: allow a verified deterministic quality-only migration via CAS. Never overwrite local.
function canonicalSave(value){
 if(Array.isArray(value))return '['+value.map(canonicalSave).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonicalSave(value[k])).join(',')+'}';
 return JSON.stringify(value);
}
// Compare the entire save after applying only the existing deterministic gear migration.
// No sorting, uid remapping, ignored progress, or repair of already-modern items.
function qualityMigration273(current,remote){
 const q=window.Ashen060Quality;
 if(!q||!Array.isArray(current?.inventory)||!Array.isArray(remote?.inventory)||current.inventory.length!==remote.inventory.length)return false;
 const seen=new Set();let changed=false;
 const inventory=remote.inventory.map((item,i)=>{
  const local=current.inventory[i];
  if(!item||!local||!item.uid||seen.has(item.uid)||item.uid!==local.uid||item.id!==local.id)return item;
  seen.add(item.uid);
  if(![undefined,'legacy-v05'].includes(item.qualitySchema)||local.qualitySchema!=='ashen-v06'||!Number.isInteger(item.rarity)||item.rarity<0||item.rarity>=q.legacyIndex06.length)return item;
  const meta=q.gearQuality(q.legacyIndex06[item.rarity]);
  changed=true;return {...item,...meta};
 });
 return changed&&seen.size===remote.inventory.length&&sameOrIdleTick(current,{...remote,inventory});
}
async function restoreIdenticalBinding(recheck=false){
 if(!recheck&&tabBinding())return true;
 if(!client||!session||!config)throw Error('Zaloguj się do Konta online.');
 if(saveInFlight)throw Error('Trwa zapis postaci. Spróbuj ponownie po jego zakończeniu.');
 const user=session.user.id,project=config.url,slot=localId(),before=getRevision();
 const local=getSaveForUpload();
 const {data,error}=await client.from('ashen_cloud_saves').select('save_data,revision').eq('user_id',user).maybeSingle();
 if(error)throw error;
 if(!data)throw Error('Na koncie nie ma jeszcze zapisu postaci w chmurze.');
 if(session?.user?.id!==user||config?.url!==project||localId()!==slot)throw Error('Konto lub profil zmienił się w czasie weryfikacji.');
 if(saveInFlight||getRevision()!==before)throw Error('Powiązanie zmieniło się podczas sprawdzania. Spróbuj ponownie.');
 const current=getSaveForUpload();
 const conflict=()=>Error('Lokalna postać różni się od chmury. Nie nadpisano żadnego zapisu. Otwórz Konto online i porównaj zapisy przed dalszą synchronizacją.');
 if(!sameOrIdleTick(current,local))throw conflict();
 let revision=data.revision==null?NaN:Number(data.revision);
 if(!Number.isSafeInteger(revision)||revision<0||(before!==null&&revision<before))throw Error('Chmura nie zwróciła poprawnej rewizji zapisu.');
 if(!sameOrIdleTick(current,data.save_data)){
  if(!qualityMigration273(current,data.save_data))throw conflict();
  revision=await saveCas(current,revision);
  if(session?.user?.id!==user||config?.url!==project||localId()!==slot||getRevision()!==before||!sameOrIdleTick(getSaveForUpload(),current))
   throw Error('Migracja jakości zapisana, ale zmienił się stan lokalny. Porównaj zapisy przed dalszą synchronizacją.');
 }
 bindCurrent(revision);
 window.ASHEN_ONLINE?.bindingRestored?.();
 if(open)show('Potwierdzono zgodność postaci. Powiązanie tej karty przywrócone.');
 return true;
}
function getRevision(){return tabBinding()?.revision??null}
function acceptRevision(expected,next,slot,account,project){
 const b=tabBinding();
 if(!b||b.slot!==slot||b.userId!==account||b.project!==project||b.revision!==expected)return false;
 if(!Number.isSafeInteger(next)||next<expected)return false;
 bindCurrent(next);return true;
}
function cloudCasFailure(e){const m=String(e?.message||e||'');if(/STALE_SAVE_REVISION|CLOUD_SAVE_BOOTSTRAP_REQUIRED|INVALID_REVISION/.test(m))return new Error('Zapis w chmurze zmienił się w innej karcie lub na serwerze. Automatyczna synchronizacja jest wstrzymana. Porównaj zapisy w Koncie online.');return e}
async function saveCas(save,expected){
 if(!client||!session)throw Error('Najpierw się zaloguj.');
 if(!Number.isSafeInteger(expected)||expected<0)throw Error('Brak rewizji zapisu. Najpierw pobierz postać z chmury.');
 // A manual upload and autosave share a single transaction gate in this tab.
 // Reject overlap instead of sending two competing snapshots with one revision.
 if(saveInFlight)throw Error('SAVE_IN_PROGRESS: inny zapis jest w toku. Spróbuj ponownie po jego zakończeniu.');
 saveInFlight=true;
 try{
 // V158.2: Save + combat snapshot are atomic. If either fails, neither is committed.
 const combatSnapshot=window.ASHEN_GET_EXPEDITION_SNAPSHOT?.();
 if(!combatSnapshot||String(combatSnapshot.name)!==String(save.name)||Number(combatSnapshot.level)!==Number(save.level))
  throw Error('Nie można bezpiecznie przygotować profilu bojowego. Nie zapisano żadnych zmian.');
 window.Ashen060PvpContract?.assertSnapshot?.(combatSnapshot);
 const {data,error}=await client.rpc('ashen_cloud_save_with_expedition_profile',{p_save:save,p_expected_revision:expected,p_snapshot:combatSnapshot});
 if(error){
  const known=cloudCasFailure(error);
  if(known!==error)throw known;
  // The network may have failed AFTER COMMIT. Never automatically replay this save.
  throw new Error('NIEPOTWIERDZONY_ZAPIS: serwer mógł zapisać postać, ale odpowiedź nie dotarła. Wstrzymano autosave. Pobierz postać z chmury przed kolejnym zapisem. Szczegóły: '+formatError(error));
 }
 if(!data||data.ok!==true||!Number.isSafeInteger(Number(data.revision))||Number(data.revision)<expected)
  throw new Error('NIEPOTWIERDZONY_ZAPIS: niepełna odpowiedź serwera. Wstrzymano autosave. Pobierz postać z chmury.');
 return Number(data.revision);
 }finally{saveInFlight=false;}
}
function localId(){return localStorage.getItem(ACTIVE_KEY)||'main'}
function localKey(){return localId()==='main'?MAIN_KEY:SLOT_PREFIX+localId()}
function localData(){try{return JSON.parse(localStorage.getItem(localKey())||'null')}catch{return null}}
function localMeta(){const s=localData();return s&&s.created?`${s.name||'Wędrowiec'} · poziom ${s.level||1}`:'Niewykreowana postać'}
function publicKey(s){return /^(sb_publishable_[a-zA-Z0-9_-]+|eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+)$/.test(s)}
function validUrl(s){try{let u=new URL(s);return u.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/i.test(u.hostname)&&u.pathname==='/'&&u.search===''&&u.hash===''}catch{return false}}
function loadConfig(){try{const c=JSON.parse(localStorage.getItem(CONFIG_KEY)||'null');return c&&validUrl(c.url)&&publicKey(c.key)?c:null}catch{return null}}
function formatError(e){const m=String(e?.message||e||'Nieznany błąd');return m.length>250?m.slice(0,250)+'…':m}
function show(text,error=false){status=text;statusError=error;paint()}
function createClient(){
 if(!config){client=null;session=null;return}
 if(!STORAGE_READY()){client=null;show('Nie udało się wczytać biblioteki Supabase. Sprawdź połączenie z Internetem.',true);return}
 client=window.supabase.createClient(config.url,config.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'ashen-auth-v024-'+new URL(config.url).hostname}});
 client.auth.onAuthStateChange((event,newSession)=>{
  const previousUserId=session?.user?.id||null;
  const nextUserId=newSession?.user?.id||null;
  session=newSession;
  if(open)paint();
  // TOKEN_REFRESHED / INITIAL_SESSION / SIGNED_IN for the same account are NOT a logout.
  // Resetting online UI here discarded the open report when the browser tab regained focus.
  if(previousUserId!==nextUserId)window.ASHEN_ONLINE?.authChanged?.();
 });
}
async function authInit(){if(!client)return;try{const {data,error}=await client.auth.getSession();if(error)throw error;session=data?.session||null;if(session)await readInfo();else cloudInfo=null;paint()}catch(e){show('Nie udało się przywrócić sesji: '+formatError(e),true)}}
async function readInfo(){if(!client||!session){cloudInfo=null;return}
 const {data,error}=await client.from('ashen_cloud_saves').select('character_name,character_level,updated_at,revision').eq('user_id',session.user.id).maybeSingle();
 if(error)throw error;cloudInfo=data||null;
}
function openPanel(){open=true;paint();if(session)refreshInfo()}
function closePanel(){open=false;const el=$('ashen-cloud-dialog');if(el)el.remove()}
function paint(){
 if(!open)return;
 let panel=$('ashen-cloud-dialog');if(!panel){panel=document.createElement('div');panel.id='ashen-cloud-dialog';panel.className='ashen-cloud-overlay';document.body.appendChild(panel)}
 const connected=!!config;
 panel.innerHTML=`<div class="ashen-cloud-dialog" role="dialog" aria-modal="true" aria-label="Konto online i zapis w chmurze"><div class="ashen-cloud-head"><div><span class="tag">ASHEN 0.2.7 · TEST ONLINE</span><h2>Konto i zapis online</h2></div><button type="button" data-cloud-action="close" aria-label="Zamknij">✕</button></div><p class="small muted">Tryb lokalny działa bez konta. PvP online i wiadomości korzystają z oddzielnego projektu Supabase ASHEN. Tylko profil świadomie przypisany do konta synchronizuje się automatycznie.</p>${status?`<p class="ashen-cloud-alert ${statusError?'error':''}" role="status">${html(status)}</p>`:''}
 ${!connected?`<div class="ashen-cloud-section"><h3>1. Połącz prywatny projekt Supabase</h3><p class="small muted">Użyj adresu projektu i klucza <b>publishable</b> albo starszego <b>anon</b>. Nigdy nie wklejaj klucza secret/service_role.</p><label for="cloud-url">Project URL</label><input class="input" id="cloud-url" type="url" placeholder="https://twoj-projekt.supabase.co" autocomplete="off"><label for="cloud-key">Publishable / anon key</label><input class="input" id="cloud-key" type="text" placeholder="sb_publishable_..." autocomplete="off"><div class="actions"><button class="primary" data-cloud-action="configure">Zapisz połączenie w tej przeglądarce</button></div></div>`:
 !session?`<div class="ashen-cloud-section"><h3>Zaloguj się do ASHEN</h3><p class="small muted">Po utworzeniu konta może być wymagane potwierdzenie adresu e-mail.</p><label for="cloud-email">Adres e-mail</label><input class="input" id="cloud-email" type="email" maxlength="254" autocomplete="email" placeholder="twoj@email.pl"><label for="cloud-password">Hasło</label><input class="input" id="cloud-password" type="password" minlength="8" autocomplete="current-password" placeholder="Minimum 8 znaków"><div class="actions"><button class="primary" data-cloud-action="login" ${working?'disabled':''}>Zaloguj</button><button data-cloud-action="signup" ${working?'disabled':''}>Utwórz konto</button><button data-cloud-action="disconnect">Zmień projekt</button></div></div>`:
 `<div class="ashen-cloud-section"><h3>Zalogowano: ${html(session.user.email||'konto')}</h3><p class="small muted">Aktywny profil lokalny: <b>${html(localMeta())}</b> (${html(localId())}).</p><div class="ashen-cloud-save"><div><span class="tag">ZAPIS W CHMURZE</span><p>${cloudInfo?`${html(cloudInfo.character_name)} · poziom ${html(cloudInfo.character_level)}<br><small>Aktualizacja: ${html(new Date(cloudInfo.updated_at).toLocaleString('pl-PL'))}</small>`:'Brak zapisu na tym koncie'}</p></div></div><p class="small muted">${tabBinding()?.slot===localId()?'✓ Aktywny profil jest przypisany do tego konta. Zmiany synchronizują się automatycznie.':'Ten profil nie jest przypisany do zalogowanego konta. Aby włączyć synchronizację, wyślij go ręcznie do chmury.'}</p><p class="small muted">Wysyłanie zastępuje poprzednią kopię w chmurze. Pobieranie zastępuje tylko aktywny profil lokalny, po potwierdzeniu i wykonaniu kopii bezpieczeństwa.</p><div class="actions"><button class="primary" data-cloud-action="upload" ${working?'disabled':''}>↑ Wyślij aktualną postać</button><button data-cloud-action="download" ${!cloudInfo||working?'disabled':''}>↓ Pobierz z chmury</button>${cloudInfo?`<button data-cloud-action="reconnect" ${working?'disabled':''}>⛨ Porównaj zapisy i odzyskaj powiązanie</button>`:''}<button data-cloud-action="refresh" ${working?'disabled':''}>Odśwież dane</button></div><div class="actions" style="margin-top:12px"><button data-cloud-action="logout" ${working?'disabled':''}>Wyloguj</button><button data-cloud-action="disconnect" ${working?'disabled':''}>Zmień projekt</button></div></div>`}
 ${comparisonState?`<div class="ashen-cloud-section" role="region" aria-label="Porównanie zapisów"><h3>Porównanie postaci — bez nadpisywania</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;padding:12px;border:1px solid #676767;border-radius:6px">${html(comparisonState.preview)}</pre><div class="actions">${comparisonState.onlyRegen?`<button type="button" data-cloud-action="compare-regen" ${working?'disabled':''}>Przywróć powiązanie bez nadpisywania (tylko lastRegen)</button>`:''}<button type="button" data-cloud-action="compare-copy" ${working?'disabled':''}>Kopiuj porównanie</button><button type="button" data-cloud-action="compare-backup" ${working?'disabled':''}>Pobierz kopie OBU postaci (.json)</button><button type="button" data-cloud-action="compare-commit" ${working||!comparisonState.backupRequested?'disabled':''}>Zachowaj lokalną i nadpisz chmurę</button></div><p class="small muted">Porównanie pozostanie na ekranie. Nadpisanie wymaga pobrania kopii i dwóch osobnych potwierdzeń.</p></div>`:''}
 <p class="small muted">Po ręcznym wysłaniu aktywnej postaci jej postępy synchronizują się automatycznie, jeśli profil jest przypisany do tego konta. Nie udostępniaj plików JSON z zapisami ani haseł. Dane postaci nie są jeszcze odporne na manipulowanie przez nieuczciwego klienta.</p></div>`;
}
async function refreshInfo(){if(!client||!session)return;try{await readInfo();paint()}catch(e){show('Nie udało się odczytać zapisu. Czy uruchomiono plik SQL 002_cloud_saves.sql? '+formatError(e),true)}}
async function configure(){const url=String($('cloud-url')?.value||'').trim().replace(/\/$/,'')+'/',key=String($('cloud-key')?.value||'').trim();if(!validUrl(url))throw Error('Wprowadź prawidłowy adres https://...supabase.co');if(!publicKey(key))throw Error('Użyj klucza publishable/anon. Nie wklejaj sekretnego klucza.');config={url,key};localStorage.setItem(CONFIG_KEY,JSON.stringify(config));session=null;cloudInfo=null;createClient();await authInit();show('Połączono projekt. Teraz utwórz konto albo zaloguj się.')}
async function signIn(mode){if(!client)throw Error('Projekt nie jest skonfigurowany.');const email=String($('cloud-email')?.value||'').trim(),password=String($('cloud-password')?.value||'');if(!email.includes('@')||password.length<8)throw Error('Podaj adres e-mail i hasło (minimum 8 znaków).');working=true;paint();try{const {data,error}=await (mode==='signup'?client.auth.signUp({email,password}):client.auth.signInWithPassword({email,password}));if(error)throw error;session=data?.session||null;cloudInfo=null;if(session)await readInfo();show(session?'Zalogowano. Możesz wysłać swoją postać do chmury.':'Sprawdź skrzynkę e-mail i potwierdź adres, a następnie się zaloguj.')}finally{working=false;paint()}}
function getSaveForUpload(){const raw=localStorage.getItem(localKey());if(!raw)throw Error('Aktywny profil nie ma jeszcze zapisu.');if(new Blob([raw]).size>MAX_SAVE_BYTES)throw Error('Zapis przekracza limit 1 MB. Wyeksportuj go do JSON.');const s=JSON.parse(raw);if(s?.version!==1||!s?.created||!Array.isArray(s.inventory)||!s.attrs||!s.equip)throw Error('Najpierw utwórz postać w aktywnym profilu.');return s}
async function upload(){
 if(!client||!session)throw Error('Najpierw się zaloguj.');
 const s=getSaveForUpload();
 if(!confirm(`Wysłać postać „${s.name}” (poziom ${s.level}) do chmury?\n\nIstniejąca kopia zostanie zastąpiona wyłącznie wtedy, gdy jej rewizja nie zmieniła się od sprawdzenia. Nie zmieni to pozostałych lokalnych profili.`))return;
 working=true;paint();
 try{
  const user=session.user.id,project=config?.url,slot=localId();
  // Read only metadata here. RPC checks the revision again under FOR UPDATE.
  const {data:before,error:lookupError}=await client.from('ashen_cloud_saves').select('revision').eq('user_id',user).maybeSingle();
  if(lookupError)throw lookupError;
  let response;
  if(before){
   const expected=getRevision();
   if(expected===null||expected!==Number(before.revision))throw Error('Istniejąca postać w chmurze ma inny stan lub nie jest powiązana z tym profilem. Najpierw pobierz ją z chmury; starej kopii nie wolno nadpisywać w ciemno.');
   const next=await saveCas(s,expected);response={revision:next};
  }else{
   const {data,error}=await client.rpc('ashen_cloud_bootstrap_v280',{p_save:s});
   if(error)throw error;
   if(!data?.created)throw Error('Zapis powstał w międzyczasie. Pobierz go i spróbuj ponownie.');
   response=data;
  }
  if(session?.user?.id!==user||config?.url!==project||localId()!==slot)throw Error('Konto lub profil zmienił się podczas zapisu.');
  bindCurrent(Number(response.revision));
  await readInfo();window.ASHEN_ONLINE?.published();show('Postać wysłana z kontrolą rewizji.');
 }finally{working=false;paint()}
}
// Recovery of the SAME character only, after independently preserving BOTH snapshots.
// This does not bypass CAS; the server must still confirm the observed revision.
// V158.4: read-only field level diff. Never show full item/character JSON in comparison UI.
function describeSaveDifferences(a,b){
 const changes=[];
 function add(path){changes.push(path||'(korzeń zapisu)')}
 function walk(x,y,path,depth){
  if(changes.length>=120)return;
  if(canonicalSave(x)===canonicalSave(y))return;
  if(['arena.history','reports'].includes(path)&&Array.isArray(x)&&Array.isArray(y)){add(path+' [raporty różnią się, liczba: '+x.length+' / '+y.length+']');return}
  if(typeof x==='number'&&typeof y==='number'){add(path+' ['+x+' / '+y+']');return}
  if(depth>7){add(path+' [różni się zawartość]');return}
  if(x===null||y===null||typeof x!=='object'||typeof y!=='object'||Array.isArray(x)!==Array.isArray(y)){add(path);return}
  if(Array.isArray(x)){
   if(x.length!==y.length)add(path+' [liczba: '+x.length+' / '+y.length+']');
   // Inventory items are tracked by UID rather than unstable display order.
   if(path==='inventory'&&x.every(q=>q&&typeof q==='object'&&q.uid)&&y.every(q=>q&&typeof q==='object'&&q.uid)){
    const left=new Map(x.map(t=>[String(t.uid),t])),right=new Map(y.map(t=>[String(t.uid),t]));
    for(const uid of new Set([...left.keys(),...right.keys()])){
     if(changes.length>=120)break;
     const l=left.get(uid),r=right.get(uid);
     if(!l||!r)add('inventory [UID różne: '+(l?.id||r?.id||'przedmiot')+']');
     else walk(l,r,'inventory.'+String(l.id||r.id||'przedmiot')+'('+uid.slice(-6)+')',depth+1);
    }
   }else{
    for(let i=0;i<Math.max(x.length,y.length)&&changes.length<120;i++)walk(x[i],y[i],path+'['+i+']',depth+1);
   }
   return;
  }
  for(const key of new Set([...(depth?[]:['level','xp','credits','scrap','materials','equipment','inventory']),...Object.keys(x),...Object.keys(y)])){
   if(changes.length>=120)break;
   walk(x[key],y[key],path?path+'.'+key:key,depth+1);
  }
 }
 walk(a,b,'',0);
 const total=changes.length,more=total>=120;
 return changes.length?'SZCZEGÓŁOWE RÓŻNICE (LOKALNIE / CHMURA):\n'+changes.map((p,i)=>(i+1)+'. '+p).join('\n')+(more?'\n(Pokazano maksymalnie 120 pozycji.)':''):'Brak różnic pól.';
}
// Wąski wyjątek odzyskiwania: wyłącznie znacznik czasu regeneracji.
// NIGDY nie ignoruj zmian w punktach życia, wyposażeniu, zasobach ani postępie.
function differsOnlyByLastRegen(local,remote){
 if(!local||!remote||typeof local!=='object'||typeof remote!=='object')return false;
 if(canonicalSave(local)===canonicalSave(remote))return false;
 const a={...local},b={...remote};
 delete a.lastRegen;delete b.lastRegen;
 return canonicalSave(a)===canonicalSave(b);
}
// Only a full-energy clock may advance without a save. Never discard an energy change.
function sameOrIdleTick(current,base){
 if(!current||!base)return false;
 if(canonicalSave(current)===canonicalSave(base))return true;
 const now=current.lastRegen,prev=base.lastRegen;
 return current.energy===100&&Number.isSafeInteger(prev)&&prev>0&&Number.isSafeInteger(now)&&
  now>prev&&now<=Date.now()&&(now-prev)%45000===0&&differsOnlyByLastRegen(current,base);
}
async function reconnectNewerLocal(){
 if(!client||!session)throw Error('Najpierw zaloguj się do konta online.');
 const s=getSaveForUpload(),user=session.user.id,project=config?.url,slot=localId();
 working=true;comparisonState=null;paint();
 try{
  const {data:before,error}=await client.from('ashen_cloud_saves').select('save_data,character_name,character_level,revision,updated_at').eq('user_id',user).single();
  if(error)throw error;
  const old=before?.save_data,oldLevel=Number(before?.character_level),newLevel=Number(s.level),revision=Number(before?.revision);
  if(!old||old.version!==1||!old.created||!Number.isSafeInteger(revision)||revision<0)
   throw Error('Nie można bezpiecznie zweryfikować kopii w chmurze.');
  if(String(s.name||'').trim()!==String(before.character_name||'').trim()||!String(s.name||'').trim())
   throw Error('Postacie mają różne nazwy — odrzucono łączenie.');
  if(!Number.isFinite(newLevel)||!Number.isFinite(oldLevel)||newLevel<oldLevel)
   throw Error('Lokalna postać ma niższy poziom niż chmurowa. Nie wolno zastępować nowszego postępu bez osobnej procedury odzyskiwania.');
  if(session?.user?.id!==user||config?.url!==project||localId()!==slot)
   throw Error('Konto lub profil zmieniło się podczas porównywania.');
  if(canonicalSave(s)===canonicalSave(old)){
   bindCurrent(revision);window.ASHEN_ONLINE?.bindingRestored?.();
   show('Zapisy identyczne. Przywrócono powiązanie bez nadpisywania.');
   return;
  }
  const equippedCount=save=>Object.values(save.equip||{}).filter(Boolean).length;
  const preview=`LOKALNIE: ${s.name}, poziom ${newLevel}, XP ${Number(s.xp)||0}, przedmioty ${Array.isArray(s.inventory)?s.inventory.length:0}, założone ${equippedCount(s)}\nCHMURA: ${before.character_name}, poziom ${oldLevel}, XP ${Number(old.xp)||0}, przedmioty ${Array.isArray(old.inventory)?old.inventory.length:0}, założone ${equippedCount(old)}\nChmura: ${new Date(before.updated_at).toLocaleString('pl-PL')}, rewizja ${revision}\n\n${describeSaveDifferences(s,old)}\n\nZapisy różnią się. Żadnego nie nadpisano.`;
  comparisonState={user,project,slot,revision,local:s,cloud:old,cloudUpdated:before.updated_at,preview,backupRequested:false,onlyRegen:differsOnlyByLastRegen(s,old)};
  show('Porównano zapisy bez zmian w pamięci gry i na serwerze. Wynik poniżej.');
 }finally{working=false;paint()}
}
function assertComparison(expected=comparisonState){
 const c=comparisonState;
 if(!c||c!==expected||!session||c.user!==session.user.id||c.project!==config?.url||c.slot!==localId())
  throw Error('Porównanie wygasło. Wykonaj je ponownie.');
 const current=getSaveForUpload();
 if(canonicalSave(current)!==canonicalSave(c.local)){
  // regen() advances this clock even at full energy. Never accept other changes.
  const prev=c.local.lastRegen, now=current.lastRegen;
  if(Number.isSafeInteger(prev)&&Number.isSafeInteger(now)&&now>prev&&now<=Date.now()&&
     (now-prev)%45000===0&&differsOnlyByLastRegen(current,c.local)){
   c.local=current;
  }else{
   const fields=[...new Set([...Object.keys(current),...Object.keys(c.local)])]
    .filter(k=>canonicalSave(current[k])!==canonicalSave(c.local[k]));
   throw Error('Od porównania zmienił się lokalny zapis ('+fields.slice(0,6).join(', ')+'). Porównaj zapisy ponownie.');
  }
 }
 return c;
}
async function comparisonAction(action){
 const c=assertComparison();
 if(action==='compare-regen'){
  if(!c.onlyRegen)throw Error('To nie jest różnica wyłącznie w lastRegen. Nie przywrócono powiązania.');
  if(!confirm('Jedyną różnicą jest czas ostatniej regeneracji (lastRegen). Przywrócić powiązanie z istniejącą rewizją chmury BEZ nadpisywania żadnego zapisu, a następnie odświeżyć wyłącznie profil bojowy?'))return;
  working=true;paint();
  try{
   assertComparison(c);
   const {data:latest,error}=await client.from('ashen_cloud_saves').select('save_data,revision').eq('user_id',c.user).single();
   if(error)throw error;
   assertComparison(c);
   if(Number(latest.revision)!==c.revision||!differsOnlyByLastRegen(getSaveForUpload(),latest.save_data))
    throw Error('Stan zapisu zmienił się albo wykryto inną różnicę niż lastRegen. Nie wprowadzono zmian. Porównaj ponownie.');
   if(session?.user?.id!==c.user||config?.url!==c.project||localId()!==c.slot)
    throw Error('Konto lub profil zmieniło się podczas weryfikacji.');
   bindCurrent(c.revision);
   window.ASHEN_ONLINE?.bindingRestored?.();
   comparisonState=null;
   try{
    if(!window.ASHEN_ONLINE?.ensureExpeditionProfile)throw Error('Moduł profilu bojowego jest niedostępny.');
    await window.ASHEN_ONLINE.ensureExpeditionProfile();
    show('Powiązanie odzyskane. Zsynchronizowano profil bojowy z aktualną rewizją chmury bez nadpisywania postaci.');
   }catch(syncError){
    show('Powiązanie przywrócono BEZ nadpisywania postaci. Profil bojowy wymaga jeszcze odświeżenia: '+formatError(syncError),true);
   }
  }finally{working=false;paint()}
  return;
 }
 if(action==='compare-copy'){
  const promptText=c.preview;
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(promptText);show('Skopiowano porównanie. Żadne zapisy nie zostały zmienione.');}
  else window.prompt('Skopiuj porównanie (Ctrl+C):',promptText);
  return;
 }
 if(action==='compare-backup'){
  const backup={format:'ASHEN-V158-SAVE-COMPARISON',created_at:new Date().toISOString(),slot:c.slot,account_id:c.user,cloud_revision:c.revision,local_save:c.local,cloud_save:c.cloud,cloud_updated_at:c.cloudUpdated};
  const blob=new Blob([JSON.stringify(backup)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='ASHEN_kopie_przed_powiazaniem_'+Date.now()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  c.backupRequested=true;
  show('Rozpoczęto pobieranie pliku z OBIEMA postaciami. Sprawdź folder Pobrane i zachowaj JSON przed ewentualnym nadpisaniem.');
  return;
 }
 if(action==='compare-commit'){
  if(!c.backupRequested)throw Error('Najpierw pobierz kopię OBU zapisów.');
  if(!confirm(`Czy plik JSON z OBIEMA postaciami jest już zapisany na dysku i chcesz wybrać LOKALNĄ postać?\n\n${c.preview}`))return;
  if(!confirm('OSTATNIE POTWIERDZENIE: zastąpić chmurę lokalną postacią? Jeśli nie masz pobranego JSON, wybierz Anuluj.'))return;
  working=true;paint();
  try{
   assertComparison(c);
   const {data,error}=await client.from('ashen_cloud_saves').select('revision').eq('user_id',c.user).single();
   if(error)throw error;
   if(Number(data.revision)!==c.revision)throw Error('Zapis chmurowy zmienił się po porównaniu. Niczego nie nadpisano. Porównaj ponownie.');
   assertComparison(c);
   const next=await saveCas(c.local,c.revision);
   if(session?.user?.id!==c.user||config?.url!==c.project||localId()!==c.slot)
    throw Error('Zmieniło się konto lub profil. Odśwież stan bez ponownego wysyłania.');
   bindCurrent(next);comparisonState=null;
   await readInfo();window.ASHEN_ONLINE?.bindingRestored?.();
   show('Zachowano lokalną postać, zapis bojowy opublikowano transakcyjnie. Zachowaj pobrane kopie obu wersji.');
  }finally{working=false;paint()}
 }
}
async function download(){if(!client||!session)throw Error('Najpierw się zaloguj.');const user=session.user.id,project=config?.url,slot=localId();working=true;paint();try{const {data,error}=await client.from('ashen_cloud_saves').select('save_data,revision').eq('user_id',user).single();if(error)throw error;if(session?.user?.id!==user||config?.url!==project||localId()!==slot)throw Error('Konto lub profil zmienił się podczas pobierania. Spróbuj ponownie.');const s=data?.save_data;if(!s||s.version!==1||!s.created||!Array.isArray(s.inventory)||!s.attrs||!s.equip)throw Error('Chmurowy zapis ma nieprawidłowy format.');const key=localKey(),existing=localData();if(!confirm(`Pobrać „${s.name}” (poziom ${s.level}) do aktywnego profilu?\n\nZastąpi to lokalną postać „${existing?.name||'Wędrowiec'}”. Przed zmianą powstanie kopia starego zapisu w tej przeglądarce.`))return;if(session?.user?.id!==user||config?.url!==project||localId()!==slot)throw Error('Konto lub profil zmienił się podczas potwierdzania.');const apply=window.ASHEN_APPLY_CLOUD_SAVE;if(typeof apply!=='function')throw Error('Moduł gry nie jest gotowy do wczytania postaci. Odśwież stronę i spróbuj ponownie.');const result=apply(s);bindCurrent(Number(data.revision));window.ASHEN_ONLINE?.published();status=`Pobrano i wczytano: ${result.name}, poziom ${result.level}, złom: ${result.scrap}.`;statusError=false;paint()}finally{working=false;paint()}}
async function logout(){if(!client)return;const {error}=await client.auth.signOut();if(error)throw error;session=null;cloudInfo=null;show('Wylogowano. Wszystkie lokalne postacie pozostały bez zmian.')}
async function disconnect(){if(!confirm('Rozłączyć projekt Supabase w tej przeglądarce? Zapisy lokalne pozostaną bez zmian.'))return;try{if(client)await client.auth.signOut()}catch{}localStorage.removeItem(CONFIG_KEY);config=null;client=null;session=null;cloudInfo=null;show('Usunięto połączenie z projektem.')}
async function action(a){try{if(a==='close'){closePanel();return}if(a==='configure')return await configure();if(a==='login'||a==='signup')return await signIn(a);if(a==='upload')return await upload();if(a==='reconnect')return await reconnectNewerLocal();if(a.startsWith('compare-'))return await comparisonAction(a);if(a==='download')return await download();if(a==='refresh')return await refreshInfo();if(a==='logout')return await logout();if(a==='disconnect')return await disconnect()}catch(e){working=false;show(formatError(e),true)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cloud-action]');if(b){e.preventDefault();void action(b.dataset.cloudAction)}else if(e.target.closest('[data-cloud-open]')){e.preventDefault();openPanel()}else if(e.target.id==='ashen-cloud-dialog'){closePanel()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)closePanel()});
config=loadConfig();if(config){createClient();void authInit()}
window.ASHEN_CLOUD={openPanel, getClient:()=>client, getSession:()=>session, getBoundSlot:()=>tabBinding()?.slot||null, getProjectUrl:()=>config?.url||null, currentSlot:localId,getRevision,acceptRevision,saveCas,restoreIdenticalBinding,sameOrIdleTick};
})();

