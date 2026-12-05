/* ASHEN 0.6.0 etap 10 — gniazda losowane WYŁĄCZNIE przy przyznaniu nowego przedmiotu.
 * Legacy rarity 0..4: Zwykły / Ulepszony / Rzadki / Epicki / Legendarny.
 * Mapowanie tymczasowe na rozkład gniazd; NIE jest migracją jakości 0.6.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Ashen060Loot=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const LEGACY_SOCKET_TIER=Object.freeze(['zwykly','zwykly','rzadki','epicki','legendarny']);
function prepareNewLoot(item, engine, rng=Math.random){
 if(!item||typeof item!=='object'||!engine||typeof engine.createLootItem!=='function')throw Error('Brak generatora łupów 0.6');
 if('socketCapacity' in item||'sockets' in item||'socketedArtifacts' in item)throw Error('Nie wolno ponownie losować gniazd');
 const tier=LEGACY_SOCKET_TIER[item.rarity];
 if(!tier)throw Error('Nieprawidłowa stara rzadkość');
 const result=engine.createLootItem(item,tier,rng);
 return {...result,qualitySchema:'legacy-v05'};
}
// Etap 14: w pelni rozdzielona sciezka przedmiotu 0.6. Nie jest aktywna bez bramki zgodnosci PvP.
function prepareModernLoot(base, poolName, qualityApi, engine, rngQuality=Math.random, rngSockets=Math.random){
 if(!base||typeof base!=='object')throw Error('Brak nowej nagrody');
 if('rarity' in base||'quality' in base||'qualitySchema' in base||'socketCapacity' in base||'socketedArtifacts' in base)throw Error('Nagroda 0.6 nie moze zawierac starej jakosci ani gniazd');
 if(!qualityApi||typeof qualityApi.createNewDrop!=='function')throw Error('Brak modulu jakosci 0.6');
 return qualityApi.createNewDrop(base,poolName,engine,rngQuality,rngSockets);
}
// V73: malejace korzysci bez sztywnego limitu statystyki.
// Dodatkowe punkty procentowe przesuwane z jakosci zwyklej do pozostalych
// proporcjonalnie do bazowych wag (w tym 0,1% mitycznej na dalekich).
function luckQualityShift(luck){
 const score=Math.max(0,Number(luck)||0);
 if(!Number.isFinite(score))return 15;
 return 15*(1-Math.exp(-score/80));
}
function modernWeights(poolName,qualityApi,luck=0){
 const src=qualityApi?.DROP_POOLS?.[poolName];if(!src)throw Error('Nieznana pula 0.6: '+poolName);
 const w=[...src];const totalHigh=w.slice(1).reduce((a,b)=>a+b,0);
 if(!totalHigh)return w;
 const shift=Math.min(w[0],luckQualityShift(luck));
 if(shift<=0)return w;
 // Calkowite jednostki = 0,0001 punktu procentowego; suma wynosi 100%.
 const precision=10000,shiftUnits=Math.round(shift*precision);
 const shareUnits=w.map((value,i)=>i===0?0:Math.floor(shiftUnits*value/totalHigh));
 let remainder=shiftUnits-shareUnits.reduce((a,b)=>a+b,0);
 const order=w.map((value,i)=>({i,frac:i===0||value<=0?-1:shiftUnits*value/totalHigh-shareUnits[i]}))
  .filter(x=>x.frac>=0).sort((a,b)=>b.frac-a.frac||a.i-b.i);
 for(let j=0;j<remainder;j++)shareUnits[order[j%order.length].i]++;
 for(let i=1;i<w.length;i++)w[i]=Math.round(w[i]*precision+shareUnits[i])/precision;
 w[0]=Math.round((100-w.slice(1).reduce((a,b)=>a+b,0))*precision)/precision;
 return w;
}
function rollWeightedQuality(weights,rng=Math.random){
 if(!Array.isArray(weights)||weights.length!==5||weights.some(x=>!Number.isFinite(x)||x<0)||Math.abs(weights.reduce((a,b)=>a+b,0)-100)>1e-7)throw Error('Nieprawidlowe wagi jakosci 0.6');
 const roll=Number(rng());if(!Number.isFinite(roll)||roll<0||roll>=1)throw Error('Nieprawidlowy los');
 let r=roll*100;for(let i=0;i<5;i++){r-=weights[i];if(r<0)return i;}
 return 4;
}
return Object.freeze({LEGACY_SOCKET_TIER,prepareNewLoot,prepareModernLoot,modernWeights,luckQualityShift,rollWeightedQuality});
});
