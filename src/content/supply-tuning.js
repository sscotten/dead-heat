const supplyTune={
 slow:setting('drop.fog.slow','drops','Fog Bank','Threat speed reduction (%)',25,1,95),
 turns:setting('drop.fog.turns','drops','Fog Bank','Threat moves affected',2,1,20),
 power:setting('drop.feast','drops','Trail Feast','Power per animal',2,1,99),
 frenzy:setting('drop.rhythm','drops','Wild Rhythm','Frenzy per Echo',1,1,20)
};
const fogBank=place('Fog Bank',2,17,'Slow the threat by '+supplyTune.slow+'% for '+supplyTune.turns+(supplyTune.turns===1?' turn':' turns')+', starting with its next move.',()=>{
 const r=sides[1];r.fog=(r.fog||0)+supplyTune.turns
});
const trailFeast=place('Trail Feast',0,48,'Every animal you play next hand gets +'+supplyTune.power+' Power.',()=>{
 const s=sides[0];s.feast=(s.feast||0)+supplyTune.power
});
const wildRhythm=place('Wild Rhythm',1,-67,'Next hand, gain +'+supplyTune.frenzy+' Frenzy for each Echo.',()=>{
 const s=sides[0];s.rhythm=tenth((s.rhythm||0)+supplyTune.frenzy)
});
// Fog begins at the approaching surge. Repeats extend it, never slow the same move twice.
function fogStep(step){return step>0?Math.max(1,Math.round(step*(100-supplyTune.slow)/100)):step}
const howlAmount=setting('drop.howl','drops','Howling Pass','Frenzy',2);
const howlPass=place('Howling Pass',2,-75,'Your next hand gets +'+howlAmount+' Frenzy.',()=>{sides[0].passFrenzy=tenth((sides[0].passFrenzy||0)+howlAmount)});
