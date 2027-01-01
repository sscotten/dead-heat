const unlockKinds={buses:'Vehicle',parts:'Perk',ultimates:'Nitrous power',charms:'Mod'};
function earnedContent(r,from=0,since=0){
 return [...(r.modRewards||[]).slice(from).map(id=>'charms.'+id),...(r.otherRewards||[]).slice(since)].map(id=>progressByKey.get(id)).filter(Boolean)
}
function unlockArt(e){
 return e.cat==='buses'?rideIcon(stable.indexOf(e.item)):e.cat==='parts'?fieldIcon(e.item[2]):e.cat==='charms'?tileArt(pool.indexOf(e.item)):powerIcon(e.item,3)
}
const clasp='<svg viewBox="0 0 28 32" aria-hidden="true" shape-rendering="crispEdges"><g class="hasp"><path fill="#573445" d="M4 18V5H7V2H10V0H18V2H21V5H24V18H17V7H11V18Z"/><path fill="#fff0ad" d="M6 17V6H9V3H19V6H22V16H19V7H17V6H11V7H9V17Z"/></g><path fill="#6e3744" d="M0 14H28V30H25V32H3V30H0Z"/><path fill="#ffae36" d="M1 14H27V28H25V30H3V28H1Z"/><path fill="#ffdc68" d="M1 14H27V24H22V26H1Z"/><path fill="#fff5bc" d="M1 14H27V16H3V20H1Z"/><path fill="#452538" d="M11 19H17V23H16V27H12V23H11Z"/></svg>';
function unlockEffect({cat,item}){
 if(cat==='charms'){
  const id=pool.indexOf(item),factor=modFactor(id);
  return (factor?odTag(factor)+' ':'')+heatText(tripText(modDescription(id)))
 }
 if(cat==='ultimates')return nitrousText(item);
 return heatText(tripText(cat==='parts'?item[1]:item.desc))
}
function unlockChime(large){
 if(muted||frozen||gameParked||document.hidden)return;
 tone(340,.052,0,'triangle',.065);
 tone(960,.07,.038,'sine',.045);
 tone(large?659:880,.26,.07,'sine',.085);
 tone(large?988:1320,.39,.132,'sine',.057);
 if(large){tone(1318,.52,.192,'sine',.05);tone(1976,.55,.2,'sine',.023)}
}
// Batch simultaneous goals. The saved reward lists, not this temporary alert,
// are the source of truth for the reveal, including after a resume.
let unlockNotice,noticeTimer,noticeItems=[];
function clearUnlockNotice(){
 clearTimeout(noticeTimer);
 unlockNotice?.remove();unlockNotice=null;noticeItems=[]
}
function announceUnlocks(list,owner){
 if(!list.length||!owner||owner!==trip||practice||wikiPanel||caught||stage===bosses.length||owner.sanctuaryReached&&!owner.lap)return;
 list=noticeItems.concat(list);
 clearUnlockNotice();noticeItems=list;
 const label=list.every(e=>e.cat===list[0].cat)?unlockKinds[list[0].cat]:'Item';
 const msg=list.length===1?label+' unlocked!':list.length+' '+label+'s unlocked!';
 const el=unlockNotice=document.createElement('aside');
 el.id='unlockPing';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
 el.innerHTML='<i>'+clasp+'</i><strong>'+msg+'</strong><small>Available next run</small>';
 el.classList.toggle('calm',reduced()||assist.flash);
 if(!modal.open&&phase==='busy'&&innerWidth<720){
  const road=$('#course').getBoundingClientRect();
  if(road.height>155){el.classList.add('byRoad');el.style.top=(road.top+6)+'px'}
 }
 if(el.showPopover){el.popover='manual';document.body.append(el);el.showPopover()}
 else (modal.open?modal:document.body).append(el);
 unlockChime(false);
 noticeTimer=setTimeout(clearUnlockNotice,2480)
}
function unlockShowcase(entries,report,done){
 clearUnlockNotice();
 if(!entries.length)return done();
 let index=0;
 const calm=reduced()||assist.flash;
 const result=report.lap?(report.outcome==='Safe'?'Lap clear':'Endless over'):report.outcome==='Safe'?'All safe!':'Run over';
 function reveal(){
  const e=entries[index],last=index===entries.length-1;
  const tier=e.cat==='charms'?charmTier(pool.indexOf(e.item)):e.cat==='ultimates'?e.item.rarity:null;
  const hue=tier==null?(e.cat==='buses'?'#ffcd63':e.item[3]):tints[tier];
  const kind=unlockKinds[e.cat];
  const sub=tier==null?kind:rarities[tier]+' '+kind;
  const sparks=calm?'':Array.from({length:24},(_,i)=>'<i style="--a:'+i*15+'deg;--r:'+(5+i*7%6)+'em;--delay:'+(i%4)*34+'ms"></i>').join('');
  sheet('<section class="unseal'+(calm?' calm':'')+'" style="--glint:'+hue+'">'+
    '<header><b>'+result+'</b><span>Unlock '+(index+1)+' / '+entries.length+'</span></header>'+
    '<div class="unStage"><div class="unLight"></div><div class="unBurst">'+sparks+'</div><div class="unPedestal"></div>'+
    '<div class="unLock">'+clasp+'</div><div class="unPrize '+e.cat+'">'+unlockArt(e)+'</div></div>'+
    '<div class="unTitle" aria-live="polite"><strong>'+sub+' unlocked</strong><h2>'+tripText(e.name)+'</h2>'+
    '<div class="unEffect">'+unlockEffect(e)+'</div></div>'+
    '<footer><small>Available next run</small><button class="action" id="unlockNext">'+(last?'Run summary':'Next unlock')+' ›</button>'+
    (!last?'<button class="key" id="unlockSkip">Skip all</button>':'')+'</footer></section>',true);
  const panel=$('#sheet .unseal');
  if(!calm)tone(220,.11,0,'triangle',.076);
  const chime=setTimeout(()=>{if(panel.isConnected)unlockChime(true)},calm?0:490);
  $('#unlockNext').onclick=()=>{clearTimeout(chime);if(last)done();else{index++;reveal()}};
  if(!last)$('#unlockSkip').onclick=()=>{clearTimeout(chime);done()};
  $('#unlockNext').focus({preventScroll:true})
 }
 reveal()
}
function modRewardStrip(r){
 const entries=earnedContent(r);
 if(!entries.length)return '';
 const nouns=unlockKinds;
 const label=new Set(entries.map(e=>e.cat)).size===1?entries.length+' '+nouns[entries[0].cat]+(entries.length===1?'':'s')+' unlocked':entries.length+' new unlocks';
 if(r.start!=null&&r.start===(trip||career.active?.info)?.start&&r.outcome!=='Safe')return '<div class="modReward"><b>'+label+'</b> · Revealed at the end of the run</div>';
 return '<div class="modReward"><b>'+label+'</b><div>'+entries.map(e=>{
  const icon=unlockArt(e);
  return '<span class="wonItem '+e.cat+'" style="--tone:'+(e.cat==='parts'?e.item[3]:'#ffdf91')+'">'+icon+'<span>'+(entries.some(x=>x.cat!==e.cat)?'<small>'+nouns[e.cat]+'</small>':'')+tripText(e.name)+'</span></span>'
 }).join('')+'</div></div>'
}

function modBookState(i){
 const id=pool[i].id;
 if(!availableItem(pool[i]))return 'disabled';
 if(modKnown(id))return 'used';
 if(!modUnlocked(id))return 'locked';
 return (trip||career.active?.info)?.modRewards?.includes(id)?'pending':'unused'
}

