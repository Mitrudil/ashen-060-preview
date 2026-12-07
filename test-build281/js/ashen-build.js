/* Jedno zrodlo informacji o wersji gry i etapie przebudowy. */
(function(root){
'use strict';
const info=Object.freeze({gameVersion:'0.5.4.1',targetVersion:'0.6.0',modernDropsEnabled:false,stage:154,build:281,release:'281-EXPEDITION-PROFILE-V154',label:'Ekspedycje: Akt I Prawo Popiołu — osobne dane bojowe ekspedycji V154' });
root.ASHEN_BUILD=info;
document.title=`ASHEN — Kroniki Upadku | Build ${info.build} · silnik v${info.gameVersion}`;
})(window);
