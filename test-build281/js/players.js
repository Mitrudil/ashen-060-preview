/* ASHEN v0.3.6.2 — odznaki bossów, ranking, niezależne okno profilu i wiadomości prywatne. */
(()=>{'use strict';
let activeBadge=null,entries=[],loading=false,busy=false,error='',notice='',query='',originFilter='',minLevel='',maxLevel='',pageNumber=1,totalPlayers=0,bioDraft='',opened=null,profile=null,profileBadges=[],profileBio='',bioAvailable=true,bioUnavailableReason='',bioEditing=false,bioSaving=false,profileLoading=false,profileError='',initialized='',request=0,profileRequest=0;
const cloud=()=>window.ASHEN_CLOUD,uid=()=>cloud()?.getSession()?.user?.id;
const logged=()=>Boolean(cloud()?.getClient()&&uid());
const ident=()=>[cloud()?.getProjectUrl(),uid()].join('|');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const redraw=()=>window.ASHEN_FORCE_RENDER?.();
const badgeNames=window.ASHEN_BOSS_BADGES?.names||{};
const badgeImages=window.ASHEN_BOSS_BADGES?.images||{};
const originName=(origin,gender)=>['scout','fighter','tech'].includes(origin)?window.ASHEN_ORIGIN_TITLE(origin,gender):'Ocalały';
const portrait=p=>`./assets/characters/${['scout','fighter','tech'].includes(p?.origin)?p.origin:'scout'}-${p?.gender==='female'?'f':'m'}-full.png`;
async function rpc(name,args={}){if(!logged())throw Error('Zaloguj się do konta online.');const {data,error}=await cloud().getClient().rpc(name,args);if(error)throw error;return data}
const factionTag=p=>p?.faction_tag?'['+String(p.faction_tag).replace(/^\[|\]$/g,'')+']':'';
const factionLabel=p=>[factionTag(p),p?.faction_name].filter(Boolean).join(' ');
const ally=p=>Boolean(p&&p.user_id!==uid()&&(p.same_faction===true||window.ASHEN_ONLINE?.isFactionMate?.(p.user_id)));
async function refresh(){
 const i=ident(),n=++request;initialized=i;loading=true;error='';redraw();
 try{
  const result=logged()?await rpc('ashen_player_directory_v35',{p_query:query,p_origin:originFilter,p_min_level:minLevel===''?null:Number(minLevel),p_max_level:maxLevel===''?null:Number(maxLevel),p_page:pageNumber}):{entries:[],total:0,page:1};
  if(n===request&&i===ident()){entries=Array.isArray(result?.entries)?result.entries:[];totalPlayers=Number(result?.total)||0;pageNumber=Number(result?.page)||1}
 }catch(e){if(n===request&&i===ident()){entries=[];totalPlayers=0;error=String(e?.message||e).slice(0,220)}}
 finally{if(n===request){loading=false;redraw()}}
}
function ensure(){const i=ident();if(initialized!==i){initialized=i;entries=[];totalPlayers=0;pageNumber=1;query='';originFilter='';minLevel='';maxLevel='';opened=null;profile=null;profileBadges=[];profileBio='';bioDraft='';bioEditing=false;notice='';error='';++profileRequest;void refresh()}}
async function open(id){ensure();if(!id)return;const currentId=ident(),n=++profileRequest;if(opened!==String(id)){draft='';composeOpen=false}opened=String(id);activeBadge=null;profileBadges=[];profileBio='';bioAvailable=true;bioUnavailableReason='';bioDraft='';bioEditing=false;profile=entries.find(p=>p.user_id===opened)||null;profileError='';profileLoading=true;notice='';redraw();try{const [data,badges,bioResult]=await Promise.all([rpc('ashen_player_profile',{p_user_id:opened}),rpc('ashen_player_boss_badges',{p_user_id:opened}),rpc('ashen_player_bio_get',{p_user_id:opened}).then(data=>({data})).catch(error=>({error}))]);if(n===profileRequest&&ident()===currentId){profile=data;profileBadges=Array.isArray(badges)?badges:[];bioAvailable=!bioResult.error;bioUnavailableReason=bioResult.error&&['PGRST202','42883'].includes(bioResult.error.code)?'Opisy postaci nie są jeszcze dostępne na serwerze.':'Opis chwilowo niedostępny.';profileBio=bioResult.data?.description||'';profileError=''}}catch(e){if(n===profileRequest)profileError=String(e?.message||e).slice(0,220)}finally{if(n===profileRequest){profileLoading=false;redraw()}}}
function close(){draft='';composeOpen=false;activeBadge=null;++profileRequest;opened=null;profile=null;profileBadges=[];profileBio='';bioDraft='';bioEditing=false;profileError='';notice='';redraw()}
function playerCard(p,rank=false){return `<button type="button" class="ashen-player-row ashen-v142-row ${p.user_id===uid()?'u17-self':''}" data-ashen-player-open="${esc(p.user_id)}" aria-label="Otwórz profil: ${esc(p.name)}">${rank?`<span class="ashen-player-rank">#${Number(p.rank)||'—'}</span>`:''}<img src="${portrait(p)}" alt="" loading="lazy"><span class="ashen-player-data"><strong>${factionTag(p)?'<span class="p35-tag">'+esc(factionTag(p))+'</span> ':''}${esc(p.name)}${p.user_id===uid()?' · Ty':''}</strong><small>${esc(originName(p.origin,p.gender))}${p.faction_name?' · '+esc(p.faction_name):''}</small></span><span class="u17-level">Poz. ${Number(p.level)||1}</span><span class="ashen-player-action">Otwórz profil ›</span></button>`}
let composeOpen=false,draft='';
document.addEventListener('input',e=>{if(e.target.id==='ashen-player-message')draft=e.target.value;if(e.target.id==='ashen-bio-text')bioDraft=e.target.value});
function dialog(){
 if(!opened)return '';
 const p=profile,own=p?.user_id===uid();
 const bio= p?`<section class="ashen-profile-bio"><div class="ashen-profile-bio-heading"><h4>✎ Opowieść ocalałego</h4>${own&&!bioEditing&&bioAvailable&&!profileLoading?'<button type="button" data-ashen-bio-edit="1">✎ Edytuj opis</button>':''}</div>${bioEditing&&own?`<form id="ashen-bio-form"><textarea id="ashen-bio-text" class="input" rows="5" maxlength="500" placeholder="Kim jesteś na Pustkowiach? Twoja historia, motto lub ostrzeżenie dla przeciwników…" aria-label="Opis postaci">${esc(bioDraft)}</textarea><div class="ashen-bio-edit-actions"><small>Maksymalnie 500 znaków. Opis widzą inni zalogowani gracze.</small><button type="button" data-ashen-bio-cancel="1">Anuluj</button><button type="submit" class="primary" ${bioSaving?'disabled':''}>${bioSaving?'Zapisywanie…':'Zapisz opis'}</button></div></form>`:`<p class="ashen-profile-bio-text">${!bioAvailable?`${esc(bioUnavailableReason)} <button data-ashen-player-open="${esc(p.user_id)}">Ponów</button>`:profileBio?esc(profileBio):'<span class="muted">Ten ocalały nie pozostawił jeszcze swojej historii.</span>'}</p>`}</section>`:'';
 return `<div class="ashen-player-modal-overlay" data-ashen-player-overlay="1"><div class="ashen-player-modal ashen-player-modal-v7" role="dialog" aria-modal="true" aria-label="Profil gracza"><div class="ashen-player-modal-bar"><strong>♙ Kartoteka ocalałego</strong><button type="button" class="ashen-v143-close" data-ashen-player-close="1">✕ Zamknij</button></div><div class="ashen-player-modal-content">${profileError?`<div class="notice">⚠ ${esc(profileError)}</div>`:''}${notice?`<div class="notice">✓ ${esc(notice)}</div>`:''}${profileLoading?'<p class="muted">Wczytywanie profilu…</p>':''}${p?`<div class="ashen-player-hero"><img src="${portrait(p)}" alt="${esc(p.name)}"><div><span class="tag">RANKING #${Number(p.rank)||'—'}</span><h3>${esc(p.name)}</h3><p>${esc(originName(p.origin,p.gender))} · Poziom ${Number(p.level)||1}</p>${factionLabel(p)?'<p class="p35-clan">'+esc(factionLabel(p))+'</p>':'<p class="muted">Bez frakcji</p>'}${ally(p)?'<p class="good">Sojusznik · wspólna frakcja</p>':''}</div></div>${bio}<div class="ashen-player-achievements"><h4>Odznaki za pokonanych bossów (${profileBadges.length})</h4><div class="ashen-boss-badge-grid ashen-v143-badges">${profileBadges.map((b,i)=>`<button type="button" class="ashen-v143-badge ${activeBadge===i?'is-open':''}" data-ashen-badge-index="${i}" aria-label="${esc(badgeNames[b.boss_id]||b.boss_name)} — ${esc(b.boss_name)}" aria-expanded="${activeBadge===i}"><span class="ashen-boss-badge-icon">${badgeImages[b.boss_id]?`<img src="./assets/badges/${badgeImages[b.boss_id]}" alt="" loading="lazy">`:'🏅'}</span><span class="ashen-v143-badge-tooltip" role="tooltip"><strong>${esc(badgeNames[b.boss_id]||b.boss_name)}</strong><small>${esc(b.boss_name)}</small></span></button>`).join('')||'<p class="small muted">Gracz nie zdobył jeszcze odznak bossów.</p>'}</div></div>${own?'':`<div class="ashen-profile-pvp-link">${document.querySelector('[data-pvp-search-form]')?'<button type="button" data-ashen-player-close="1">Wróć do listy</button>':ally(p)?'<button type="button" data-ashen-player-pvp="1" disabled title="Wspólna frakcja">PvP niedostępne · sojusznik</button>':'<button type="button" data-ashen-player-pvp="1">Przejdź do PvP</button>'}<button type="button" data-u17-write aria-controls="ashen-player-compose-form" aria-expanded="${composeOpen}">Napisz wiadomość</button></div><form ${composeOpen?'':'hidden'} class="ashen-player-compose" id="ashen-player-compose-form" data-recipient="${esc(p.user_id)}"><h4>✉ Napisz do gracza ${esc(p.name)}</h4><textarea id="ashen-player-message" class="input" rows="4" maxlength="1500" placeholder="Wpisz wiadomość (1–1500 znaków)…" required>${esc(draft)}</textarea><button type="submit" class="primary" ${busy?'disabled':''}>Wyślij wiadomość</button></form>`}`:''}</div></div></div>`;
}
function html(){ensure();
 const header=`<div class="ashen-v142-intro ashen-v142-metal"><h2>Gracze</h2><p>Ranking i kartoteki ocalałych.</p></div>`;
 if(!logged())return `<section class="section ashen-players ashen-v142-screen p35">${header}<div class="ashen-v142-metal ashen-v142-content"><h3>Ranking ocalałych</h3><p class="muted">Zaloguj się do Konta online, aby zobaczyć ranking i profile innych graczy.</p></div></section>`;
 const filters=Boolean(query||originFilter||minLevel||maxLevel);
 const pages=Math.max(1,Math.ceil(totalPlayers/20)),first=totalPlayers?(pageNumber-1)*20+1:0,last=Math.min(pageNumber*20,totalPlayers);
 const choices=[['','Wszystkie'],['scout','Tropiciel'],['fighter','Strażnik'],['tech','Technik']];
 return `<section class="section ashen-players ashen-v142-screen p35">${header}<div class="ashen-v142-metal ashen-v142-content"><div class="ashen-v142-title"><div><h3>Ranking ocalałych</h3><p class="muted small">Ranking według poziomu postaci. Równe poziomy zajmują tę samą pozycję.</p></div><div class="ashen-v142-toolbar"><button type="button" class="ashen-v142-btn" data-ashen-my-profile="1">Mój profil</button><button type="button" class="ashen-v142-btn" data-ashen-players-refresh="1" ${loading?'disabled':''}>Odśwież</button></div></div>${error?`<div class="notice">⚠ ${esc(error)}</div>`:''}
 <form id="ashen-player-search-form" class="ashen-player-search ashen-v142-search p35-search"><label for="ashen-player-query">Wyszukaj ocalałego</label><div class="p35-query"><input id="ashen-player-query" class="input" value="${esc(query)}" maxlength="40" placeholder="Wpisz nick gracza…"><button type="submit" class="ashen-v142-btn">Szukaj</button></div>
 <div class="p35-filter"><label>Archetyp<select id="p35-origin" class="input">${choices.map(([v,name])=>`<option value="${v}" ${originFilter===v?'selected':''}>${name}</option>`).join('')}</select></label><label>Poziom od<input id="p35-min" class="input" type="number" min="1" max="100000" value="${esc(minLevel)}" placeholder="Dowolny"></label><label>Poziom do<input id="p35-max" class="input" type="number" min="1" max="100000" value="${esc(maxLevel)}" placeholder="Dowolny"></label>${filters?'<button type="button" class="ashen-v142-btn" data-ashen-players-clear="1">Wyczyść filtry</button>':''}</div></form>
 <div class="ashen-v142-list-title"><span>POZYCJA / OCALAŁY</span><span>${loading?'':`Znaleziono: ${totalPlayers}`}</span></div>${loading?'<p class="muted">Wczytywanie graczy…</p>':''}<div class="ashen-players-list" aria-busy="${loading}">${entries.map(p=>playerCard(p,true)).join('')||(!loading&&!error?'<p class="muted ashen-v142-empty">Nie znaleziono graczy.</p>':'')}</div>
 ${!loading&&totalPlayers>20?`<nav class="p35-pagination" aria-label="Strony rankingu"><button type="button" data-p35-page="${pageNumber-1}" ${pageNumber<=1?'disabled':''}>‹ Poprzednia</button><span>${first}–${last} z ${totalPlayers} · Strona ${pageNumber}/${pages}</span><button type="button" data-p35-page="${pageNumber+1}" ${pageNumber>=pages?'disabled':''}>Następna ›</button></nav>`:''}</div></section>`;
}
document.addEventListener('submit',async e=>{
 if(e.target.id==='ashen-bio-form'){
  e.preventDefault();if(bioSaving||!profile||profile.user_id!==uid())return;
  const value=e.target.querySelector('textarea')?.value?.trim()||'';
  if(value.length>500){profileError='Opis może mieć maksymalnie 500 znaków.';redraw();return}
  bioSaving=true;profileError='';notice='';
  const identity=ident(),target=opened;
  try{const result=await rpc('ashen_player_bio_set',{p_description:value});if(identity===ident()&&target===opened){profileBio=result?.description??value;bioEditing=false;notice='Opis postaci zapisany.'}}
  catch(err){if(identity===ident()&&target===opened)profileError=String(err?.message||err).slice(0,200)}
  finally{bioSaving=false;redraw()}
  return;
 }
 if(e.target.id==='ashen-player-search-form'){e.preventDefault();const q=document.getElementById('ashen-player-query')?.value.trim()||'',o=document.getElementById('p35-origin')?.value||'',lo=document.getElementById('p35-min')?.value||'',hi=document.getElementById('p35-max')?.value||'';if(lo&&hi&&Number(lo)>Number(hi)){const el=document.getElementById('p35-max');el.setCustomValidity('Maksymalny poziom nie może być niższy od minimalnego.');el.reportValidity();el.setCustomValidity('');return}query=q;originFilter=o;minLevel=lo;maxLevel=hi;pageNumber=1;void refresh();return}
 if(e.target.id==='ashen-player-compose-form'){e.preventDefault();if(busy)return;const target=e.target,recipient=target.dataset.recipient,body=target.querySelector('textarea')?.value.trim();if(!body){profileError='Wpisz treść wiadomości.';redraw();return}busy=true;profileError='';notice='';try{await rpc('ashen_online_send',{p_recipient:recipient,p_body:body});if(recipient!==opened)return;draft='';composeOpen=false;notice='Wiadomość została wysłana.';if(target.querySelector('textarea'))target.querySelector('textarea').value='';window.ASHEN_ONLINE?.refresh?.()}catch(err){profileError=String(err?.message||err).slice(0,220)}finally{busy=false;redraw()}}
});
document.addEventListener('click',e=>{
 if(e.target?.matches?.('[data-ashen-player-overlay]')){close();return}
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-u17-write')){
 const form=document.getElementById('ashen-player-compose-form');
 form.hidden=!form.hidden;composeOpen=!form.hidden;b.setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)form.querySelector('textarea').focus();return;
 }
 if(b.hasAttribute('data-ashen-badge-index')){const i=Number(b.dataset.ashenBadgeIndex);activeBadge=activeBadge===i?null:i;document.querySelectorAll('.ashen-v143-badge').forEach(el=>{const open=Number(el.dataset.ashenBadgeIndex)===activeBadge;el.classList.toggle('is-open',open);el.setAttribute('aria-expanded',String(open))});return}
 if(b.hasAttribute('data-ashen-my-profile')){void open(uid());return}
 if(b.hasAttribute('data-ashen-bio-edit')){if(!profile||profile.user_id!==uid()||!bioAvailable||profileLoading)return;bioDraft=profileBio;bioEditing=true;profileError='';redraw();return}
 if(b.hasAttribute('data-ashen-bio-cancel')){bioEditing=false;profileError='';redraw();return}
 if(b.hasAttribute('data-ashen-player-pvp')){if(b.disabled||ally(profile))return;close();document.querySelector('button[data-page="pvp"]')?.click();return}
 if(b.hasAttribute('data-ashen-players-refresh')){void refresh();return}
 if(b.hasAttribute('data-ashen-players-clear')){query='';originFilter='';minLevel='';maxLevel='';pageNumber=1;void refresh();return}
 if(b.hasAttribute('data-p35-page')){if(b.disabled||loading)return;pageNumber=Math.max(1,Number(b.dataset.p35Page)||1);void refresh();return}
 if(b.hasAttribute('data-ashen-player-open')){void open(b.dataset.ashenPlayerOpen);return}
 if(b.hasAttribute('data-ashen-player-close')){close();return}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened)close()});
window.ASHEN_PLAYERS={html,dialog,refresh,open,close,isOpen:()=>Boolean(opened)};
})();
