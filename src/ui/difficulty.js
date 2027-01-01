// Saved gears start at zero. A ride's clear count is also its next playable gear.
const difficultyLabel=gear=>'Difficulty '+(gear+1);
function difficultyBadge(gear,inline=false){
 return '<span role="img" class="'+(inline?'inlineGear':'difficultyBadge')+'" data-digits="'+String(gear+1).length+'" title="'+difficultyLabel(gear)+'" aria-label="'+difficultyLabel(gear)+'">'+
  svg('0 0 14 14','<path fill="currentColor" d="M0 6L7 0L14 6V10L7 4L0 10ZM0 12L7 6L14 12V14H12L7 10L2 14H0Z"/>','aria-hidden="true"')+
  (gear+1)+'</span>'
}
