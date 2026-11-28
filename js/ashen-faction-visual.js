/* ASHEN 262 — warstwowa baza frakcji. Podgląd bez zmian serwerowych. */
(function(root){'use strict';
const ids=['command','warehouse','radio','kitchen','clinic','workshop'];
const names={'command':'Centrum dowodzenia','warehouse':'Magazyn frakcji','radio':'Stacja łączności','kitchen':'Kuchnia polowa','clinic':'Lecznica','workshop':'Warsztat frakcji'};
const clamp=n=>Math.max(0,Math.min(5,Math.trunc(Number(n)||0)));
const clean=levels=>Object.fromEntries(ids.map(id=>[id,clamp(levels?.[id])]));
const src=(id,level)=>`./assets/faction/base/${id}-${clamp(level)}.svg`;
root.ASHEN_FACTION_VISUAL=Object.freeze({ids,names,clamp,clean,src});
})(typeof window==='undefined'?globalThis:window);
