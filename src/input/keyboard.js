// The browser can't open Steam's software keyboard. Offer a complete
// nickname entry path with a D-pad, even on a first launch without a mouse.
function padNameEntry(input){
 const edit=!!input.closest('.editName'),original=input.value;
 let upper=!original,draft=original;
 const keys='1234567890qwertyuiopasdfghjkl_zxcvbnm.-';
 const letters=Array.from(keys,key=>'<button type="button" class="key" data-letter="'+key+'"></button>').join('');
 sheet('<section class="padKeyboard">'+menuHeader('cancelTyping','USERNAME')+
  '<output id="nameDraft" aria-live="polite"></output><div class="typeKeys">'+letters+
  '<button class="key" id="caseKey">Shift</button></div>'+
  '<div class="typeActions"><button class="key" id="addSpace">Space</button><button class="key" id="eraseName">Delete</button><button class="action" id="finishName">Done</button></div></section>',true);
 const draw=()=>{
  $('#nameDraft').textContent=draft||'Enter a name';
  for(const b of all('[data-letter]'))b.textContent=upper?b.dataset.letter.toUpperCase():b.dataset.letter;
  $('#caseKey').setAttribute('aria-pressed',String(upper));
  $('#finishName').disabled=!checkedName(draft)
 };
 const add=key=>{
  if(Array.from(draft).length>=20)return;
  draft+=key;if(/[a-z]/i.test(key))upper=false;
  draw()
 };
 for(const b of all('[data-letter]'))b.onclick=()=>add(upper?b.dataset.letter.toUpperCase():b.dataset.letter);
 $('#caseKey').onclick=()=>{upper=!upper;draw()};
 $('#eraseName').onclick=()=>{draft=Array.from(draft).slice(0,-1).join('');draw()};
 $('#addSpace').onclick=()=>add(' ');
 $('#cancelTyping').onclick=()=>namePrompt(edit,original);
 $('#finishName').onclick=()=>{if(checkedName(draft))namePrompt(edit,checkedName(draft))};
 draw()
}
