// Home-screen installation uses the same origin and network protocol as desktop.
;(()=>{
 const local=document.documentElement.dataset.local||location.protocol==='file:'
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
 let installPrompt=null
 const install=$('install')
 if(!local&&!installed){
  install.hidden=!touchMode
  window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault();installPrompt=event;install.hidden=false
  })
  window.addEventListener('appinstalled',()=>{install.hidden=true;installPrompt=null})
  install.onclick=async()=>{
   if(installPrompt){
    const request=installPrompt;installPrompt=null
    try{await request.prompt();if((await request.userChoice).outcome==='accepted')install.hidden=true;return}catch{}
   }
   $('installHelp').showModal()
  }
 }
 if(!local&&window.isSecureContext&&'serviceWorker' in navigator){
  const status=$('cacheStatus')
  const note=msg=>{status.textContent=msg;status.hidden=!installed}
  note('Saving solo game…')
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
   .then(()=>navigator.serviceWorker.ready)
   .then(()=>{
    note('Solo ready offline')
    $('offlineNote').textContent='Solo files saved in this browser. Launch from the app icon once online before playing offline. Room codes need a connection.'
   }).catch(()=>{note('Online only');$('offlineNote').textContent='Offline storage unavailable. Keep your connection on to play.'})
 }
 if(!touchMode)return
 document.documentElement.classList.add('phone')
 $('phoneGuide').hidden=$('phoneTasks').hidden=false
 $('desktopLook').hidden=$('desktopGear').hidden=$('tip').hidden=true
 $('hub').innerHTML='Tap<br>gear'
 $('go').addEventListener('click',()=>ctx?.resume())
 const stick=$('stick'),knob=$('knob'),view=r.domElement
 const btn=name=>$('pad-'+name)
 let mover=null,viewer=null,lastX=0,lastY=0
 function stop(){
  mover=null;pad.x=pad.z=0;pad.sprint=false
  knob.style.transform='';stick.classList.remove('running')
 }
 function dropPointers(){stop();viewer=null}
 pad.reset=()=>{dropPointers();delete held.KeyC}
 const blocked=()=>state!=='play'||busy(net.id)||escaped()||full||wheel
 function dragStick(e){
  if(mover!==e.pointerId)return
  let rect=stick.getBoundingClientRect(),max=rect.width*.36
  let x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  let d=Math.hypot(x,y),scale=Math.min(1,max/(d||1))
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
  let amount=Math.max(0,Math.min(1,(d/max-.11)/.72))
  pad.x=x/(d||1)*amount;pad.z=-y/(d||1)*amount
  pad.sprint=d>max*(pad.sprint?.82:.98)&&!held.KeyC
  stick.classList.toggle('running',pad.sprint)
 }
 stick.onpointerdown=e=>{
  if(mover!==null||blocked())return
  e.preventDefault();mover=e.pointerId;stick.setPointerCapture(mover);dragStick(e)
 }
 stick.onpointermove=dragStick
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(mover===e.pointerId)stop()}
 view.onpointerdown=e=>{
  if(state!=='play'||busy(net.id))return
  if(full||wheel){full=wheel=false;return}
  if(viewer!==null||escaped())return
  e.preventDefault();viewer=e.pointerId;view.setPointerCapture(viewer)
  lastX=e.clientX;lastY=e.clientY
 }
 view.onpointermove=e=>{
  if(viewer!==e.pointerId||blocked())return
  let rate=sensitivity*Math.min(3.6,1120/Math.min(innerWidth,innerHeight))
  look(e.clientX-lastX,(e.clientY-lastY)*.81,rate)
  lastX=e.clientX;lastY=e.clientY
 }
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(viewer===e.pointerId)viewer=null}
 const bind=(name,fn)=>{
  let b=btn(name)
  b.onpointerdown=e=>{e.preventDefault();if(state==='play')fn()}
  b.onclick=e=>{if(e.detail===0&&state==='play')fn()}
 }
 bind('pause',()=>pauseCrew())
 bind('atlas',()=>{dropPointers();action('Tab')})
 bind('mini',()=>action('KeyM'))
 bind('dance',()=>action('KeyG'))
 bind('turn',()=>action('KeyQ'))
 bind('crouch',()=>{held.KeyC=!held.KeyC;pad.sprint=false;stick.classList.remove('running')})
 bind('torch',()=>action('KeyF'))
 bind('use',()=>action('KeyE'))
 bind('load',()=>action('KeyR'))
 bind('tool',()=>{if(!blocked()){selectGear(2);if(gear===2)useGear()}})
 bind('gear',()=>{dropPointers();action('KeyV')})
 $('map').onpointerdown=e=>{e.preventDefault();dropPointers();action('Tab')}
 $('hub').onpointerdown=()=>selectGear(highlight)
 for(let i=0;i<4;i++)$('slot'+i).onpointerdown=e=>{e.preventDefault();selectGear(i);if((i===1||i===2)&&gear===i&&!myKit()?.reload)useGear()}
 const setText=(el,val)=>{if(el.textContent!==val)el.textContent=val}
 const toolLabel=btn('tool').querySelector('span'),fireLabel=btn('fire').querySelector('span')
 const mark=(key,lit)=>btn(key).classList.toggle('lit',!!lit)
 pad.update=()=>{
  let working=busy(net.id),safe=escaped(),k=myKit()
  $('padPlay').hidden=!!working||safe||full||wheel
  $('padHead').hidden=!!working
  btn('dance').hidden=safe||full||wheel
  if(!k)return
  mark('dance',dancing);mark('mini',mini);mark('atlas',full)
  mark('torch',flash);mark('crouch',held.KeyC)
  mark('use',near||nearSite||doors[opened]&&dist(player,doors[opened])<4)
  mark('load',!k.loaded&&k.ammo);mark('tool',k.boost||k.until>time)
  setText(toolLabel,['Lure','Scan','Radar','Boost'][k.style])
  setText(fireLabel,k.reload?'Load':k.loaded?'Fire':k.ammo?'Reload':'Empty')
  btn('fire').classList.toggle('spent',!k.loaded)
 }
 // A tap on an empty stun gun can also start a manual reload.
 bind('fire',()=>{
  if(blocked())return
  if(!myKit().loaded)return reloadKey()
  selectGear(0);useGear()
 })
 for(let node of [view,$('touch'),$('hud')])node.oncontextmenu=e=>e.preventDefault()
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   pad.reset();held={}
   if(state==='play'&&(!net.live||!isGuest()))pauseCrew()
  }else if(state==='play')ctx?.resume()
 })
 window.addEventListener('orientationchange',()=>{dropPointers();requestAnimationFrame(resize)})
})()
