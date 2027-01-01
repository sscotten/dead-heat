const reduced=()=>assist.soft||motionPreference.matches;
usePrefs();
let raceCount,charms,pos,gates,gate,phase,turn,epoch=0,mandatory=false;
let collection,room,sides,selected,historyLog,fast=false,terrain;
try{fast=localStorage.getItem('stampede:speed')==='3'}catch{}
const modal=$('#modal');
// Let a stationary hand or menu go quiet without slowing any gameplay clocks.
