/* Jedno zrodlo informacji o wersji gry i etapie przebudowy. */
(function(root){
'use strict';
const info=Object.freeze({gameVersion:'0.5.4.1',targetVersion:'0.6.0',modernDropsEnabled:false,stage:152,build:281,release:'281-CLOUD-RECONNECT-SAFE-V152',label:'Ekspedycje: Akt I Prawo Popiołu — bezpieczne powiązanie profilu V152' });
root.ASHEN_BUILD=info;
document.title=`ASHEN — Kroniki Upadku | Build ${info.build} · silnik v${info.gameVersion}`;
})(window);
