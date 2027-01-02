const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const now=Date.parse('2026-12-29T10:11:00Z'),start=Date.parse('2026-12-29T15:00:00Z');
let clock=now,who='me',redraws=0,tick;
class FakeDate extends Date{static now(){return clock}}
const members=[{user_id:'me',name:'Mitrudil',level:19,origin:'fighter'},{user_id:'other',name:'Kowal',level:5,origin:'tech'}];
const ex={id:51,boss_id:6,created_by:'me',created_by_name:'Mitrudil',created_at:new Date(now).toISOString(),starts_at:new Date(start).toISOString(),participants:members,applications:[],max_levels:100,level_sum:24,boss:{id:6,name:'Strażnik Bunkra',location:'Posterunek B-9',max_players:5,enemies:[{}]}};
const data={clan:{id:1,name:'Test'},members,bosses:[],active_expeditions:[ex],progress:{highest_unlocked:6,boss_wins:[1]},reports:[]};
let cards=[];
const calls=[];
const ctx={Date:FakeDate,window:{setInterval:f=>{tick=f},ASHEN_FORCE_RENDER:()=>{redraws++},Ashen060Quality:{legacyIndex06:[0],NEW:['Zwykły']},ASHEN_CLOUD:{getClient:()=>({rpc:async(name,args)=>{calls.push(name);return {data:({ashen_expedition_state:data,ashen_expedition_my_rewards:[],ashen_player_boss_badges:[],ashen_faction_base_state:{levels:{kitchen:1},preparations:[{expedition_id:51,support:'rations',level:1}]}})[name]}}}),getProjectUrl:()=>'',getSession:()=>({user:{id:who}}),currentSlot:()=>1,getBoundSlot:()=>1}},document:{addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>cards}};
vm.runInNewContext(fs.readFileSync('test-build281/js/expeditions.js','utf8'),ctx);
const api=ctx.window.ASHEN_EXPEDITIONS,html=()=>api.html(),section=()=>html().split('data-ex272-start=')[1].split('Organizujesz ekspedycję')[0];
(async()=>{
 await api.refresh();
 let t=section();
 assert.match(t,/Rekrutacja otwarta/);assert.match(t,/04:49:00/);assert.match(t,/24 \/ 100/);assert.match(t,/2 \/ 5/);assert.match(t,/\+6% PŻ/);assert.match(t,/Zakończ rekrutację/);assert.match(t,/Rekrutacja · brak zgłoszeń/);
 assert.equal((t.match(/class="ex272-member /g)||[]).length,5);
 assert.equal((t.match(/is-empty/g)||[]).length,3);assert(!t.includes('Pojedynczy przeciwnik'));
 ex.early_ready=true;t=section();assert.match(t,/Rekrutacja zakończona/);assert(!t.includes('data-expedition-finish'));assert.match(t,/Nieobsadzone/);assert.equal(api.equipmentLock().locked,false);
 who='other';await api.refresh();t=section();assert.match(t,/Kowal · Ty/);assert(!t.includes('data-expedition-finish'));assert.match(t,/Twój profil bojowy/);
 clock=start-300000;t=section();assert.match(t,/Blokada wyposażenia/);assert.match(t,/00:05:00/);assert.match(t,/serwer przygotowuje migawkę/);assert.equal(api.equipmentLock().locked,true);
 ex.freeze_status='ready';ex.freeze_at=new Date(clock).toISOString();assert.match(section(),/Serwer utrwalił skład/);
 ex.freeze_status='blocked';assert.match(section(),/Migawka serwera nie jest gotowa/);assert.match(section(),/data-expedition-sync-profile/);
 clock=start;assert.match(section(),/Oczekiwanie na wynik/);assert.match(section(),/anuluje ekspedycję technicznie/);assert(!section().includes('data-expedition-sync-profile'));
 const counter={};cards=[{dataset:{ex272Start:String(start),ex272Closed:'1',ex272Phase:'freeze'},querySelector:()=>counter}];const before=redraws;tick();assert.equal(counter.textContent,'Oczekiwanie na wynik');assert.equal(redraws,before+1);
 who='guest';clock=now;ex.early_ready=false;ex.freeze_status=null;ex.applications=[{user_id:'guest',name:'Gość',level:1,kind:'invitation'}];await api.refresh();t=section();assert.match(t,/Przyjmij zaproszenie/);assert(!t.includes('data-expedition-sync-profile'));assert(!t.includes('data-expedition-finish'));
 assert(calls.every(n=>['ashen_expedition_state','ashen_expedition_my_rewards','ashen_player_boss_badges','ashen_faction_base_state','ashen_expedition_history_v271'].includes(n)));
 console.log('V27.2: organizer, participant, invitation, close, countdown, freeze, ready/blocked, limits, bonuses, no mutation: OK');
})().catch(e=>{console.error(e);process.exitCode=1});
