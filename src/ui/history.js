function showLog(page=0,back=showLobby){
 const log=career.log,wins=log.filter(r=>r.outcome==='Safe').length;
 const rows=log.slice(page*8,page*8+8);
 sheet('<div class="journey historyPanel">'+menuHeader('','RUN HISTORY',back===showLobby,'tripBack')+fieldStats([['Runs',log.length],['Wins',wins,guideInk.play],['Best hand',tripNum(log.reduce((a,r)=>Math.max(a,r.peak),0))+' m']])+
 '<div class="historyBody">'+(rows.map((r,k)=>'<button class="rideRow" data-trip="'+k+'">'+rideIcon(r.ride)+'<span><b>'+stable[r.ride].name+' '+difficultyBadge(r.gear,true)+'</b><small>'+tripDate(r.at)+' · '+endlessTitle(r)+(r.endless?.region?' · ∞ '+endlessProgress(r.endless):r.endless?' · ∞ +'+r.endless.routes:'')+'</small></span><strong class="'+r.outcome+'">'+r.outcome+' ›</strong></button>').join('')||fieldBanner('Your first trip','Finish a run to see your routes, best hand and final build.',stable[1]))+'</div>'+
 (log.length>8?'<div class="tripButtons"><button class="key" id="later" '+(page?'':'disabled')+'>‹ Newer</button><span>'+(page+1)+' / '+Math.ceil(log.length/8)+'</span><button class="key" id="earlier" '+(log.length>(page+1)*8?'':'disabled')+'>Older ›</button></div>':'')+'</div>',true);
 $('.tripBack').onclick=back;
 const open=n=>showLog(n,back);
 if($('#later'))$('#later').onclick=()=>open(page-1);
 if($('#earlier'))$('#earlier').onclick=()=>open(page+1);
 all('[data-trip]').forEach((el,k)=>el.onclick=()=>showReport(rows[k],()=>open(page)))
}
function endlessReport(e,showKit){
 if(!e?.region||!e.hands)return '';
 const stats=[['Hands',tripNum(e.hands)],['Average hand',tripNum(Math.round((e.turns?.length===e.hands?e.turns.reduce((n,h)=>n+h.m,0):e.distance)/e.hands))+' m']];
 if(e.turns?.length)stats.push(['Best hand',tripNum(e.peak)+' m'],['Peak Frenzy','×'+tripNum(e.high)],['Cards played',tripNum(e.count)],['Echoes',tripNum(e.echoes)],['Redraws',tripNum(e.redraws)],['Nitrous uses',tripNum(e.ults)]);
 const final=e.turns?.at(-1)?.advance;
 if(final!=null)stats.push(['Last surge',tripNum(final)+' m']);
 const kit=showKit&&e.trinkets?.map(id=>pool.find(p=>p.id===id)?.[0]).filter(Boolean);
 const era=e.schedule===1?'':e.schedule===0?' · Mixed rules':' · Adaptive';
 return '<section class="infiniteStats"><div class="infiniteHead">'+storm(entropyHazard)+'<div><small>ENDLESS · REGION '+e.region+era+'</small><strong>'+tripNum(e.distance)+' m</strong></div></div>'+
 '<div class="tripMetrics">'+stats.map(([label,v])=>'<div><b>'+v+'</b><small>'+label+'</small></div>').join('')+'</div>'+
 allHands(e,'Endless hands')+
 (showKit&&(kit?.length||e.skill)?'<details class="handsLog"><summary>Endless loadout</summary>'+(kit?.length?'<p>'+kit.map(tripText).join(' · ')+'</p>':'')+(e.skill?'<p>Nitrous · '+tripText(e.skill)+'</p>':'')+'</details>':'')+'</section>'
}
function showReport(r,back){
 if(!r)return;
 const bestHand=r.sanctuaryBest||r;
 const endless=r.endlessRoad?endlessStats(r,career.log.find(q=>q.start===r.start&&q.outcome==='Safe')):r.endless;
 const num=tripNum,metrics=[['Routes won',routeTally(r)],['Hands',r.hands],['Cards played',r.count],['Peak Frenzy','×'+num(r.high)],['Echoes',r.echoes],['Redraws',r.redraws],['Supply Drops',r.drops],['Roadblocks',r.blocks],['Nitrous uses',r.ults],['Cash spent',num(r.spent)],['Rescued',num(r.saved)],['Deck size',r.deck]];
 if(r.roadEdits?.length)metrics.push(['Deck edit drops',r.roadEdits.length]);
 const rides=r.races.map(q=>'<div class="tripLeg"><b class="'+(q.won?'mint':'red')+'">'+(q.won?'✓':'×')+'</b><span>'+(q.boss?'★ ':'')+tripText(q.name)+'</span><small>'+q.turn+' hand'+(q.turn===1?'':'s')+'</small><strong>'+num(q.meters)+' m</strong></div>').join('');
 const medals=r.trinkets.map(id=>pool.findIndex(t=>t.id===id)).filter(i=>i>=0).map(i=>'<span class="tripCharm">'+tile(i).split('<div class="charmCopy">')[0]+tripText(pool[i][0])+'</span>').join('');
 const upgrades=r.upgrades.map((n,i)=>n?streakNames[i]+' +'+n:'').filter(Boolean);
 sheet('<div class="journey report"><div class="tripHead">'+menuReturn('',false,'tripBack')+'<h2>Run stats</h2><b class="'+r.outcome+'">'+r.outcome+'</b></div>'+
 '<div class="rideRow summaryRide">'+rideIcon(r.ride)+'<span><b>'+stable[r.ride].name+' '+difficultyBadge(r.gear,true)+'</b><small>'+tripDate(r.at)+(r.current?' · '+tripText(r.current):'')+'</small></span><strong>'+routeTally(r)+'</strong></div>'+
 endlessReport(endless,!r.endlessRoad)+(endless?.hands?'<h3>'+(r.endlessRoad?'Full run':'Sanctuary run')+'</h3>':'')+
 '<div class="recordHand"><span><small>BEST HAND</small><strong>'+num(bestHand.peak)+' m</strong></span><div>'+bestHand.top.map(([a,name,s])=>'<span title="'+tripText(name)+'" style="--animal:'+colors[s]+'">'+svg('0 0 20 20',portrait(a,1,1,18))+'</span>').join('')+'</div></div>'+
 '<div class="tripMetrics">'+metrics.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>'+
 modRewardStrip(r)+(r.earned?.length?'<p class="gold">★ '+r.earned.map(tripText).join(' · ')+'</p>':'')+allHands(r)+'<h3>Longest streaks</h3><div class="tripStreaks">'+['Color','Family','Animal'].map((k,i)=>'<span>'+k+' <b>'+r.streak[i]+'</b></span>').join('')+'</div>'+
 (r.endless&&!r.endless.region?'<p class="gold">Endless · '+r.endless.routes+' extra routes · '+num(r.endless.peak)+' m best</p>':'')+
 (r.mods?.length?'<p class="mint">'+r.mods.map(k=>rideParts[k]?.[0]||'Retired Perk').join(' · ')+'</p>':'')+
 (medals||r.skill||upgrades.length?'<h3>Loadout'+(r.modCapacity?' · Mods '+r.trinkets.length+'/'+r.modCapacity:'')+'</h3><div class="tripMedals">'+medals+'</div>'+(r.skill?'<p>Nitrous · '+tripText(r.skill==='Overdrive'?'Power Surge':r.skill)+'</p>':'')+(upgrades.length?'<p>'+upgrades.join(' · ')+'</p>':'')+(r.honks?'<p class="gold">Honk! Novelty Horn ×'+r.honks+'</p>':''):'')+
 (r.outcome==='Safe'?'<button class="key" id="reportCard">★ Victory card</button>':'')+(rides?'<h3>Route</h3>'+rides:'')+'</div>',true);
 if($('#reportCard'))$('#reportCard').onclick=()=>victoryCard(r,()=>showReport(r,back));
 $('.tripBack').onclick=back
}
function stableScreen(){showLobby()}

// The sanctuary counts individual passengers and groups color variants by species.
