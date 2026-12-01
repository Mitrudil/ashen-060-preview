/* ASHEN 263 — ilustrowane budynki bazy frakcji; tryb testowy bez zmian serwerowych. */
(function(root){'use strict';
const ids=['command','warehouse','radio','kitchen','clinic','workshop'];
const names={'command':'Centrum dowodzenia','warehouse':'Magazyn frakcji','radio':'Stacja łączności','kitchen':'Kuchnia polowa','clinic':'Lecznica','workshop':'Warsztat frakcji'};
const clamp=n=>Math.max(0,Math.min(5,Math.trunc(Number(n)||0)));
const clean=levels=>Object.fromEntries(ids.map(id=>[id,clamp(levels?.[id])]));
const src=(id,level)=>{const n=clamp(level);return `./assets/faction/base/${id}-${n}.${n===0?'svg':'webp'}`;};
root.ASHEN_FACTION_VISUAL=Object.freeze({ids,names,clamp,clean,src});
})(typeof window==='undefined'?globalThis:window);
