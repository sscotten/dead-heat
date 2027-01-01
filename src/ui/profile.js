const pageOptions=new URLSearchParams(location.search);
const wikiPanel=pageOptions.get('wiki-panel');
 const usernameKey='stampede:username';
 function checkedName(input){
  const s=String(input??'').normalize('NFC').trim();
  return /^[\p{L}\p{Nd} ._-]{1,20}$/u.test(s)&&/[\p{L}\p{Nd}]/u.test(s)?s:''
 }
 function savedName(){try{return checkedName(localStorage.getItem(usernameKey))}catch{return ''}}
 let username=savedName();
 function initialSettings(draft){
 sheet(`<section class="journey portPrefs initialPrefs">${menuHeader('goHome','SETTINGS')}
  <div class="quickMenu"><button class="key" data-menu="music"></button><button class="key" data-menu="sound"></button></div>
  <button class="key" id="titleSpeed">Speed, volume & accessibility ›</button>
  <button class="key" id="titleDevice">Display & controller ›</button>
  ${tipButton()}${playStats.control()}
  </section>`,true);
 refreshMix();
 all('.portPrefs [data-menu]').forEach(b=>b.onclick=()=>toggleChannel(b.dataset.menu));
 $('#titleDevice').onclick=()=>deviceSettings(()=>initialSettings(draft));
 $('#titleSpeed').onclick=()=>accessMenu(()=>initialSettings(draft));
 $('[data-tip-toggle]').onclick=toggleTips;
 $('#goHome').onclick=()=>namePrompt(false,draft)
}
 function namePrompt(edit=false,draft=username){
  const rollIcon='<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M3 1h10v1h1v1h1v10h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1zM4 4v2h2V4zm6 0v2h2V4zM7 7v2h2V7zm-3 3v2h2v-2zm6 0v2h2v-2z"/></svg>';
  sheet(`${edit?'<section class="accessMenu editName">'+menuHeader('goHome','USERNAME'):'<div class="starfall port nameScreen"><section class="wrap lobby">'+lobbyArt()}
   <form id="driverForm" novalidate autocomplete="off">
    <div class="motif" aria-hidden="true"><i></i>${familyMark(0)}<i></i></div>
    <label for="driverName">${edit?'Edit username':'Choose a username'}</label>
    <p class="driverIntro">Use a nickname to protect your privacy.</p>
    <div class="driverField"><input id="driverName" placeholder="Your username" type="text" required enterkeyhint="done" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-describedby="driverHelp">
     <button type="button" id="rollName" aria-label="Suggest a username" title="Suggest a username">${rollIcon}</button>
    </div>
    <p id="driverHelp" role="status"></p>
    <button id="saveUsername" class="start" type="submit">${px(edit?'SAVE':'CONTINUE',true)}${starArrow}</button>
    ${edit?'':'<button type="button" id="nameSettings">'+fieldIcon('settings')+'Settings</button>'}
   </form></section>${edit?'':'</div>'}`,true);
  const form=$('#driverForm'),input=$('#driverName'),help=$('#driverHelp');
  input.value=draft;
  function feedback(submit=false){
   const value=input.value.trim(),valid=checkedName(value);
   const error=!valid&&(submit||value);
   input.setAttribute('aria-invalid',String(!!error));
   help.textContent=error?(!value?'Enter a username to continue.':Array.from(value.normalize('NFC')).length>20?'Use 20 characters or fewer.':!/[\p{L}\p{Nd}]/u.test(value)?'Include a letter or number.':'Use letters, numbers, spaces, . _ or -'):'1–20 characters';
   return valid
  }
  feedback();input.oninput=()=>feedback();
  $('#rollName').onclick=()=>{
   const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
   input.value=pick(['Turbo','Lucky','Cosmic','Mighty','Swift','Sunny','Neon','Speedy','Chilly','Super'])+pick(['Cat','Goose','Monkey','Owl','Wolf','Duck','Bear','Shark','Ant','Gecko'])+Math.floor(10+Math.random()*90);
   feedback()
  };
  if(edit)$('#goHome').onclick=portSettings;else $('#nameSettings').onclick=()=>initialSettings(input.value);
  form.onsubmit=e=>{
   e.preventDefault();
   if(!form.isConnected)return;
   const next=feedback(true);
   if(!next){input.focus();return}
   playStats.saveName(next);
   input.blur();
   if(edit)portSettings();else if(firstLaunch())startPractice();else showLobby()
  };
  if(matchMedia('(pointer:fine)').matches){input.focus({preventScroll:true});input.select()}
 }
 window.addEventListener('storage',e=>{
  if(e.key!==usernameKey&&e.key!==null)return;
  username=savedName();
  const label=$('#editUsername b');if(label)label.textContent=username||'Choose name';
 });
