if(wikiPanel&&parent!==window){
 // The wiki uses the actual card renderer and rules, without starting a run or syncing the sheet.
 stage=depth=0;charms=[];collection=[];levels=streakNames.map(()=>0);mount=stable[0];phase='route';
 installGuide(prepareGuide(defaults));collection=starterDeck();
 if(wikiPanel==='tutorial'){
  const style=document.createElement('style');
  style.textContent='body{background:#0d1929!important}body> :not(#modal){display:none!important}#modal::backdrop{background:radial-gradient(ellipse at top,#1b344e,#0c1421);backdrop-filter:none}#modal[open]{animation:none}';
  document.head.append(style);
  const script=document.createElement('script');
  script.src='wiki/tutorial.js?v=3';
  script.onload=()=>editTutorial(()=>parent.postMessage('stampede-close-tutorial',location.origin==='null'?'*':location.origin),pageOptions.get('step'));
  document.head.append(script)
 }else if(wikiPanel==='balance'){
  /* library preview goes here */
 }
}else if(pageOptions.has('tutorial-editor')&&location.protocol!=='file:'){
 location.replace('./wiki/?tutorial-editor='+encodeURIComponent(pageOptions.get('tutorial-editor')))
}else{
 applyBatteryMode();startGuide();retirePublishedEdits();enableOfflinePlay();cloudSave.start()
}
