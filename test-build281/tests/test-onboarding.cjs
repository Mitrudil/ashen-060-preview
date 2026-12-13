/* ASHEN V4 — fabularne odkrywanie zakładek; uruchom:
   node test-build281/tests/test-onboarding.cjs */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const milestoneCode=fs.readFileSync(path.join(root,'js/ashen-story-milestones.js'),'utf8');
const css=fs.readFileSync(path.join(root,'css/tutorial.css'),'utf8');
const storyCss=fs.readFileSync(path.join(root,'css/story-milestones.css'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const assert=(ok,what)=>{if(!ok)throw Error('ASHEN onboarding V4: '+what)};
new Function(game);new Function(milestoneCode);
assert(html.includes('tutorial.css?v=281-progressive-v7'),'stale tutorial CSS');
assert(html.includes('game.js?v=281-guide-sequence-v4'),'stale game JS');
assert(html.includes('ashen-story-milestones.js?v=281-discovery-v1'),'stale story data');
assert(game.includes("if(['character','inventory','missions'].includes(target))return true"),'known tabs should stay open');
assert(game.includes("if(target==='arena')return tutorialBasicUnlocked();"),'arena should depend on first expedition');
assert(game.includes("if(target==='messages')return !!storySceneData().unlocked.mission_first"),'messages should unlock after first completed mission');
assert(game.includes("t.guides.inventory=true"),'equipment tutorial must be recorded as completed');
assert(game.includes("target:'[data-arena-fight=\"1\"]'"),'first fight needs actual highlighted action');
assert(game.includes("state.tutorial.guides.arena=true"),'first fight must not repeat its tutorial');
assert(game.includes("const showNewMissionReport=page==='missions'"),'new report must trigger scroll to top');
assert(game.includes("(state.missionOutcomePending&&id!=='mission_first')"),'first clue must appear without dismissing report');
assert(game.includes("const ASHEN_COMIC_MIN_READ_MS=0;"),'comic must not force reading delay');
assert(!game.includes("Następna plansza · czytaj spokojnie"),'comic button must not be disabled by timeout');
assert(game.includes("if(id==='mission_first'&&state.tutorial"),'first scene must restore tutorial after its close');
assert(game.includes("state.tutorial.step='waiting';\n   state.tutorial.firstMissionCompleted=true;"),'first scene must return to 6/7, never automatically go to 7/7');
assert(game.includes("if(storySceneData().read.mission_first&&state.missionOutcomePending){\n   t.step='loot';"),'7/7 must require an explicit click after first scene');
assert(game.includes("next:'Dalej do raportu'"),'6/7 needs an explicit manual advance after the first scene');
assert(game.includes("state.missionOutcomePending=true;\n   page='missions';"),'first scene must keep report available until manual step 7');
assert(!game.includes("state.tutorial.step='loot'"),'first mission must not jump to step 7');
assert(game.includes("t.step='loot';"),'step 7 must be reachable only from explicit action');
assert(game.includes("ashenTourWaitAcknowledged=false;"),'step 6 must reappear after story');
assert(game.includes("(step==='mission'&&!state.tutorial.firstMissionStarted)"),'step 5 must not be hidden by old guide flag');
assert(game.includes("t.guides.missions=true;"),'step 7 must complete its guide');
assert(!game.includes("loot:'loot-inventory'"),'step 7 must not be duplicated');
assert(game.includes("report.scrollIntoView({block:'start'"),'mission results top must be visible');
assert(game.includes("if(target==='chronicle')return !!storySceneData().unlocked.arena_1"),'chronicle should depend on first victory');
assert(game.includes("return ostoja.page==='storage'?!!progress.unlocked.arena_1:!!progress.read[ostoja.required]"),'Ostoja must open storage on victory and later rooms after scenes');
assert(game.includes("if(state.tutorial?.fullUnlocked||state.tutorial?.step==='done')return true"),'old test saves should keep access');
assert(game.includes("if(typeof tutorialPageAllowed==='function'&&!tutorialPageAllowed(next))return"),'navigation gate');
assert(game.includes('function storyUnlockOstojaOnVisit()'),'must start stories at first visit');
assert(game.includes("x.unlocked[step.scene]||!window.ASHEN_STORY_MILESTONES"),'must not replay stories');
assert(game.includes('storyUnlockFirstMission();'),'first expedition advances story on any outcome');
assert(game.includes('current.read[id]=true'),'remember story reading');
assert(game.includes("if(action==='skip')"),'allow skipping module instructions');
assert(!game.includes('Wrócę później'),'old postpone button must stay removed');
assert(!game.includes("if(action==='skip'){t.step='done'"),'skipping one tutorial must not skip everything');
assert(css.includes("buttons-v121/normal.webp")&&css.includes("panel-metal.webp"),'approved tutorial assets');
assert(css.includes(".ashen-tour-dialog::before")&&css.includes("background:linear-gradient(155deg,#151b1b"),'solid legible interior must cover decorative metal beams');
assert(game.includes("card.style.width=w+'px'; // Ustal szerokość przed pomiarem wysokości"),'must measure guide height after width is set');
assert(storyCss.includes("buttons-v121/selected.webp")&&storyCss.includes('panel-metal.webp'),'approved story assets');
for(const id of ['ostoja_storage','ostoja_bunker','ostoja_workshop','ostoja_merchants','ostoja_transport','ostoja_companion','odkrycie_anomalii','odkrycie_pvp','odkrycie_frakcji','odkrycie_ekspedycji']){
 assert(milestoneCode.includes("id:'"+id+"'"),'missing '+id);
}
// Execute the exact state functions taken from the current game — no copied alternative rules.
const take=(start,end)=>{
 const i=game.indexOf(start),j=game.indexOf(end,i);
 assert(i>=0&&j>i,'missing code section '+start);
 return game.slice(i,j);
};
const extracted=[
 take('function storySceneData()','const OSTOJA_UNLOCK_SEQUENCE='),
 take('const OSTOJA_UNLOCK_SEQUENCE=','function storyUnlockFirstMission()'),
 take('function storyUnlockFirstMission()','function showStoryPending()'),
 take('function tutorialBasicUnlocked()','function tutorialBanner()')
].join('\n');
const factory=new Function('state','page','window','save',milestoneCode+'\n'+extracted+'\nreturn {storySceneData,storyUnlockOstojaOnVisit,storyUnlockFirstMission,storyUnlockFromArena,tutorialPageAllowed};');
const state={created:true,storyIntroSeen:true,tutorial:{step:'explore',fullUnlocked:false},storyScenes:{unlocked:{},read:{},pending:[]}},window={},saves=[];
const at=page=>factory(state,page,window,()=>saves.push(JSON.stringify(state)));
assert(at('character').tutorialPageAllowed('missions'),'start: missions not available');
assert(!at('character').tutorialPageAllowed('arena'),'start: arena not locked');
assert(!at('character').tutorialPageAllowed('storage'),'start: magazine not locked');
assert(at('missions').storyUnlockFirstMission(),'first mission milestone missing');
assert(!at('missions').storyUnlockFirstMission(),'first mission scene replayed');
assert(at('arena').tutorialPageAllowed('arena'),'arena failed to unlock');
assert(!at('arena').tutorialPageAllowed('chronicle'),'chronicle unlocked too early');
assert(at('arena').storyUnlockFromArena(1),'first arena victory missing');
assert(at('chronicle').tutorialPageAllowed('chronicle'),'chronicle failed to unlock');
assert(at('storage').tutorialPageAllowed('storage'),'magazine must open immediately after first arena victory');
state.storyScenes.read.arena_1=true;
const stages=[['storage','ostoja_storage','bunker'],['bunker','ostoja_bunker','workshop'],['workshop','ostoja_workshop','merchants'],['merchants','ostoja_merchants','transport'],['transport','ostoja_transport','companion'],['companion','ostoja_companion','zone'],['zone','odkrycie_anomalii','pvp'],['pvp','odkrycie_pvp','clans'],['clans','odkrycie_frakcji','expeditions'],['expeditions','odkrycie_ekspedycji',null]];
for(const [page,id,next] of stages){
 assert(at(page).tutorialPageAllowed(page),'page should be visible: '+page);
 assert(at(page).storyUnlockOstojaOnVisit(),'scene failed to start: '+id);
 assert(!at(page).storyUnlockOstojaOnVisit(),'scene replayed: '+id);
 assert(state.storyScenes.pending.includes(id),'scene not queued: '+id);
 if(next)assert(!at(next).tutorialPageAllowed(next),'next page unlocked before reading '+id);
 state.storyScenes.read[id]=true;
 state.storyScenes.pending=state.storyScenes.pending.filter(v=>v!==id);
 if(next)assert(at(next).tutorialPageAllowed(next),'next page failed after reading '+id);
}
assert(saves.length===10,'each scene must create one persistent unlock');
const reloaded=JSON.parse(JSON.stringify(state));
assert(factory(reloaded,'merchants',window,()=>{}).tutorialPageAllowed('merchants'),'lost access after JSON reload');
const old={created:true,storyIntroSeen:true,tutorial:{step:'done'},storyScenes:{unlocked:{},read:{},pending:[]}};
assert(factory(old,'merchants',window,()=>{}).tutorialPageAllowed('merchants'),'older test save lost access');
console.log('OK: ASHEN V4 — staged exploration, 10 sequential scenes, independent skip, save and legacy profiles.');
