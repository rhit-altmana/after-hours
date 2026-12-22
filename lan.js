// Each browser owns its motion. Only the host decides pickups, pursuit, stuns and outcomes.
const net={role:'solo',id:0,peers:new Map(),actors:{},live:false,code:'',serial:0}
const room=$('lobby'),report=s=>$('report').textContent=s
const isGuest=()=>net.role==='guest'
const team=()=>net.role!=='solo'
const colors=['#ffa55b','#72eeea','#f891c8','#b7ed70']
const models=[]
function avatar(id,style){
 const group=new T.Group(),coat=mat(colors[id]),ink=mat('#252531')
 scene.add(group)
 mesh(group,new T.CylinderGeometry(.46,.37,1.95,8),coat,0,3.66,0)
 mesh(group,new T.SphereGeometry(.51,12,10),ink,0,5.02,0)
 mesh(group,new T.BoxGeometry(.64,.15,.15),mat('!'+colors[id]),0,5,-.44)
 const cap=mat(['#362b28','#e3b445','#516978','#ccc6aa'][style])
 if(style===0){
  mesh(group,new T.CylinderGeometry(.44,.54,.35,14),coat,0,5.37,0)
  mesh(group,new T.BoxGeometry(.87,.09,.57),ink,0,5.21,-.47)
 }else if(style===1){
  mesh(group,new T.SphereGeometry(.57,12,8),cap,0,5.24,0).scale.y=.63
  mesh(group,new T.CylinderGeometry(.66,.66,.09,16),cap,0,5.19,0)
  for(let x of [-.21,.21])mesh(group,new T.BoxGeometry(.12,1.55,.09),cap,x,3.77,-.38)
 }else if(style===2){
  mesh(group,new T.SphereGeometry(.65,12,10),cap,0,4.98,.22).scale.y=1.18
  mesh(group,new T.BoxGeometry(1.1,1.45,.52),cap,0,3.7,.53)
  mesh(group,new T.CylinderGeometry(.55,.6,.29,12),ink,0,4.56,0)
 }else{
  mesh(group,new T.CylinderGeometry(.39,.52,.55,12),cap,0,5.39,0)
  mesh(group,new T.SphereGeometry(.19,8,8),coat,0,5.77,0)
  mesh(group,new T.CylinderGeometry(.59,.51,.31,12),cap,0,4.59,0)
  mesh(group,new T.BoxGeometry(.22,1.27,.15),cap,.23,3.86,-.39)
 }
 let arms=[],legs=[]
 for(let side of [-1,1]){
  let leg=joint(group,side*.22,2.73,0)
  segment(leg,[0,0,0],[0,-2.65,0],.21,.15,ink);legs.push(leg)
  let arm=joint(group,side*.52,4.38,0);arms.push(arm)
  segment(arm,[0,0,0],[side*.11,-1.55,-.32],.18,.14,coat)
  mesh(arm,new T.SphereGeometry(.17,8,8),ink,side*.11,-1.62,-.32)
 }
 let tag=new T.Sprite(new T.SpriteMaterial({map:sign('P'+(id+1),'#131722',colors[id]).map,transparent:true}))
 group.add(tag);tag.position.y=6.45;tag.scale.set(1.3,.52,1)
 return {group,legs,arms,phase:0,style}
}
function renderCrew(dt){
 for(let i=0;i<4;i++){
  let a=net.actors[i],m=models[i]
  if(!net.live||state!=='play'||!a||i===net.id||dist(cam.position,a)<1.15||time-departures[i]>1.25){if(m)m.group.visible=false;continue}
  let style=a.style||0
  if(!m||m.style!==style){
   if(m){scene.remove(m.group);m.group.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isSprite){o.material.map.dispose();o.material.dispose()}})}
   m=models[i]=avatar(i,style)
  }
  let g=m.group
  if(!g.visible||!m.started){g.position.set(a.x,0,a.z);m.started=true}
  g.visible=true
  let shift=Math.hypot(g.position.x-a.x,g.position.z-a.z)
  g.position.lerp(new T.Vector3(a.x,level(a.x,a.z),a.z),1-Math.exp(-18*dt))
  g.scale.y=a.c?.64:1;g.rotation.y=a.y
  m.phase+=dt*10
  m.legs[0].rotation.x=Math.min(.46,shift)*Math.sin(m.phase)
  let swing=Math.sin(m.phase),bounce=Math.abs(swing)
  g.rotation.z=0
  if(a.dance){
   g.position.y=level(a.x,a.z)+.33*bounce;g.rotation.z=.17*swing;g.rotation.y+=.6*Math.cos(m.phase)
   m.legs[0].rotation.x=.72*swing
  }
  m.arms.forEach((arm,j)=>{arm.rotation.z=a.dance?(j?1:-1)*(1.9+swing*.78):0;arm.rotation.x=a.dance?.56*swing:(j?1:-1)*m.legs[0].rotation.x})
  m.legs[1].rotation.x=-m.legs[0].rotation.x
  if(departures[i]!=null){
   let k=Math.min(1,(time-departures[i])/1.25),exit=nearestExit(a)
   g.position.set(a.x+(exit.x-a.x)*k,level(a.x,a.z)-5.6*k*k,a.z+(exit.z-a.z)*k)
   g.rotation.x=-.33*k
  }else g.rotation.x=0
 }
}
function localPose(){return {style:net.live&&myKit()?myKit().style:$('outfit').selectedIndex,dance:dancing,pitch,x:player.x,z:player.z,y:yaw,c:!!(held.ControlLeft||held.KeyC),run:!!((pad.sprint||(held.ShiftLeft||held.ShiftRight)&&(held.KeyW||held.KeyS||held.KeyA||held.KeyD))&&!exhausted&&!held.KeyC&&!held.ControlLeft)}}
function validPose(p){return p&&[p.x,p.z,p.y].every(Number.isFinite)&&p.x>0&&p.x<90&&p.z>0&&p.z<69&&clear(p.x,p.z,.54)}
function sendAll(data){for(let p of net.peers.values())p.send(data)}
function crewUI(){
 let n=isGuest()?Object.keys(net.actors).length:net.peers.size+1
 $('crew').textContent=team()?('P'+(net.id+1)+'  /  '+n+' of 4'+(net.code?'  •  '+net.code:'  •  Direct LAN')+(isGuest()?'\nWaiting for the host.':'')):''
 if(team())$('crew').textContent+='\n'+Object.entries(net.actors).map(([id,a])=>'P'+(+id+1)+' '+jobs[safeStyle(a.style)].name).join(' · ')
 $('stage').disabled=isGuest();$('mode').disabled=isGuest()
 $('go').disabled=isGuest()&&state!=='pause'||net.role==='host'&&!net.peers.size
 $('go').title=$('go').disabled?'Waiting for the crew':''
 $('multi').textContent=team()?'Crew • '+n+'/4':'LAN co-op'
 $('leave').hidden=!team()&&!broker&&!pending
 $('host').disabled=$('join').disabled=team()||!!broker
 $('invite').disabled=isGuest()||net.peers.size>=3||net.live
 $('accept').disabled=team()
 $('multi').hidden=state==='pause';$('reset').textContent=isGuest()?'Leave room':team()?'Back to lobby':'End run'
}
let broker=null,pending=null
function leaveRoom(msg=''){
 let links=[...net.peers.values()]
 net.serial++;net.role='solo';net.live=false;net.id=0;net.actors={};net.code='';net.peers.clear()
 let old=broker;broker=null;old?.destroy()
 pending?.close();pending=null;links.forEach(link=>link.close())
 $('signal').value='';report(msg);screen('home');crewUI()
 if(msg&&!room.open)room.showModal()
}
function broadcastLobby(){
 net.actors[0]=localPose()
 for(let [i,p] of net.peers)p.send({t:'hello',id:i,stage,actors:net.actors,code:net.code,diff:$('mode').selectedIndex})
 crewUI()
}
function wire(link,hosting){
 let id=hosting?[1,2,3].find(i=>!net.peers.has(i)):0
 if(hosting&&(net.live||!id)){link.send({t:'reject'});setTimeout(()=>link.close(),500);return}
 if(hosting){net.role='host';net.actors[id]={...spawn(),y:0}}
 else net.role='guest'
 net.peers.set(id,link)
 link.data=m=>{
  if(!m||net.peers.get(id)!==link)return
  if(!hosting){receive(m);return}
  if(!net.live){
   if(m.t==='class'){net.actors[id].style=safeStyle(m.style);broadcastLobby()}
   return
  }
  if(m.t==='pause'&&state==='play'){pauseCrew();return}
  if(m.t==='resume'&&state==='pause'){$('controls').close();resumeCrew();return}
  if(state!=='play'||departures[id]!=null||!validPose(m.p))return
  let p=m.p;net.actors[id]={x:p.x,z:p.z,y:p.y,c:!!p.c,run:!!p.run,style:kits[id].style,dance:!!p.dance,pitch:Number.isFinite(p.pitch)?Math.max(-1.34,Math.min(1.34,p.pitch)):0}
  if(m.t==='work'){stationAction(id,p,m.index,m.cmd);return}
  if(busy(id))return
  if(m.t==='take')takeKey(p,m.i)
  if(m.t==='shot')shoot(net.actors[id],id)
  if(m.t==='door')useDoor(p)
  if(m.t==='ability')ability(p,id)
  if(m.t==='load')startReload(id)
 }
 link.lost=()=>{
  if(net.peers.get(id)!==link)return
  net.peers.delete(id);delete net.actors[id];delete departures[id];delete kits[id];if(busy(id))release(busy(id))
  if(!hosting||!net.peers.size&&net.live){leaveRoom('Connection lost. Create or join a new room.');return}
  if(!net.live)broadcastLobby()
  report('P'+(id+1)+' disconnected.')
  crewUI()
 }
 if(hosting){broadcastLobby();report((net.code?'Room '+net.code+' · ':'')+(net.peers.size+1)+'/4 connected. Go back to start or add another guest.')}
 crewUI()
}
function quick(hosting){
 let code=hosting?String(stage+1)+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join(''):$('code').value.trim().toUpperCase()
 if(!/^[1234][A-Z2-9]{6}$/.test(code))return report('Enter the 7-character code from the host.')
 if(document.documentElement?.dataset.local)return localRoom(hosting,code)
 if(!window.Peer||!window.RTCPeerConnection)return report('Use Direct LAN pairing below.')
 report('Contacting the room service…')
 let b=broker=new Peer(hosting?'mh2-v5-'+code:'mh2-guest-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join(''),{secure:true})
 crewUI()
 let expired=setTimeout(()=>{if(b===broker&&!net.code)leaveRoom('Connection timed out. Try Direct LAN pairing below, or use host.cjs from the download.')},28000)
 function attach(conn){
  let l={send:m=>{if(conn.open&&conn.bufferSize<12)conn.send(m)},close:()=>conn.close()}
  conn.on('data',m=>l.data?.(m));conn.on('close',()=>l.lost?.());conn.on('error',()=>l.lost?.())
  conn.on('open',()=>{if(b!==broker)return conn.close();wire(l,hosting)})
 }
 b.on('open',()=>{
  if(b!==broker)return
  if(hosting){clearTimeout(expired);net.role='host';net.code=code;report('Room '+code+' · Share this code with your crew.');crewUI()}
  else attach(b.connect('mh2-v5-'+code,{reliable:true,serialization:'json'}))
 })
 b.on('connection',c=>hosting?attach(c):c.close())
 b.on('error',err=>{if(b!==broker)return
  if(net.peers.size&&net.live)return
  if(net.peers.size)report('Room listing lost. Existing players are connected.')
  else leaveRoom('Room unavailable. Check the code or use Direct LAN pairing below.')
 })
}
function manualPeer(hosting){
 if(!window.RTCPeerConnection)throw Error('This browser needs WebRTC support.')
 pending?.close()
 const pc=pending=new RTCPeerConnection({iceServers:[]})
 function connect(ch){
  const link={send:m=>{if(ch.readyState==='open'&&ch.bufferedAmount<48000)ch.send(JSON.stringify(m))},close:()=>pc.close()}
  ch.onmessage=e=>{try{if(e.data.length<16000)link.data?.(JSON.parse(e.data))}catch{}}
  ch.onclose=()=>link.lost?.()
  pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)){
   if(pc===pending){pending=null;report('Pairing failed. Check Wi-Fi isolation and retry.');crewUI()}
   link.lost?.()
  }}
  ch.onopen=()=>{if(pc!==pending)return pc.close();pending=null;$('signal').value='';wire(link,hosting)}
 }
 if(hosting)connect(pc.createDataChannel('crew'));else pc.ondatachannel=e=>connect(e.channel)
 crewUI();return pc
}
async function pair(kind){
 try{
  let desc
  if(kind!=='offer'){
   let str=$('signal').value.trim()
   if(str.length>32000)throw Error()
   let msg=JSON.parse(atob(str))
   if(msg.type!==(kind==='reply'?'offer':'answer'))throw Error()
   desc={type:msg.type,sdp:msg.sdp}
  }
  if(kind==='finish'){
   if(!pending||pending.signalingState!=='have-local-offer')return report('Make a new invite first.')
   report('Connecting…');await pending.setRemoteDescription(desc);return
  }
  let pc=manualPeer(kind==='offer')
  report('Preparing pairing text…')
  if(desc)await pc.setRemoteDescription(desc)
  await pc.setLocalDescription(await (desc?pc.createAnswer():pc.createOffer()))
  if(pc.iceGatheringState!=='complete')await new Promise(done=>{pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()};setTimeout(done,3500)})
  if(pc!==pending)return
  let {type,sdp}=pc.localDescription
  if(!sdp.includes('a=candidate:')){report('No LAN network found. Enable local network access and try again.');return}
  $('signal').value=btoa(JSON.stringify({level:stage,type,sdp}))
  report(desc?'Copy this reply back to the host. Keep this tab open.':'Send this invite to one guest. Replace the text with their reply and choose Apply reply.')
 }catch(e){report('Pairing text invalid or expired. Start with a fresh invite.')}
}
$('host').onclick=()=>quick(true);$('join').onclick=()=>quick(false)
$('invite').onclick=()=>pair('offer');$('accept').onclick=()=>pair('reply');$('answer').onclick=()=>pair('finish')
$('copy').onclick=async()=>{let field=$('signal');field.select();try{await navigator.clipboard.writeText(field.value);$('copy').textContent='Copied';setTimeout(()=>$('copy').textContent='Copy text',1500)}catch{report('Press Ctrl+C or Command+C to copy the selection.')}}
$('leave').onclick=()=>leaveRoom()
$('multi').onclick=()=>{audioReady();crewUI();room.showModal()}
function packet(){
 net.actors[0]=localPose()
 return {t:'world',stage,kits,stations,huntMode,departures,opened,crawl,lure,shots,actors:net.actors,enemy,time,count,stun,travelYaw,monsterPace,outage,keys:keys.map(k=>k.visible)}
}
function startCrew(){
 if(net.role!=='host')return
 net.live=true
 for(let [id] of net.peers){
  kits[id]=freshKit(net.actors[id].style)
  net.actors[id]={...spawn(),y:yaw,style:kits[id].style}
 }
 sendAll({...packet(),t:'start',diff,locations:keys.map(k=>[k.position.x,k.position.z])})
}
function pauseCrew(){
 if(state!=='play')return
 screen('pause')
 sendAll({t:'pause'})
}
function resumeCrew(){screen('play');sendAll({t:'resume'})}
function endCrew(result,who=0){
 if(net.role==='host')sendAll({...packet(),t:'end',result,who})
 net.live=false
 if(result==='home'){screen('home');return}
 if(result==='win'){
  let m=(team()?'crew:':'')+stage+':'+$('mode').value
  if(!stats[m]||time<parseFloat(stats[m]))stats[m]=time.toFixed(1)+'s'
  tone(390,1560,.83,.12);screen('win')
 }else{
  stats.deaths=(stats.deaths||0)+1
  attackFrom=who===net.id?P(enemy.x,enemy.z):P(player.x-2*Math.sin(yaw),player.z-2*Math.cos(yaw))
  attackCamera=cam.position.clone();attackStart=clock;screen('shock');playDeath()
 }
}
function receive(m){
 if(m.t==='reject')return leaveRoom('Room full or run in progress.')
 if(m.t==='hello'){
  switchMap(m.stage)
  net.id=m.id;net.code=m.code;net.actors=m.actors;$('mode').selectedIndex=m.diff
  if(net.actors[net.id]?.style!==$('outfit').selectedIndex)sendAll({t:'class',style:$('outfit').selectedIndex})
  report('Connected as P'+(net.id+1)+'. Waiting for the host to start.');crewUI();return
 }
 if(m.t==='start'){
  switchMap(m.stage)
  room.close();$('controls').close();$('mode').selectedIndex=m.diff
  net.live=true;beginRun(false)
  keys.forEach((k,i)=>{let [x,z]=m.locations[i];k.position.set(x,level(x,z)+3,z)})
 }
 if(!net.live)return
 if(m.t==='pause'){screen('pause');return}
 if(m.t==='resume'){if($('controls').open)$('controls').close();screen('play');return}
 if(!['world','start','end'].includes(m.t))return
 if(m.count>count)chime()
 if(m.stun>stun+1)tone(1240,60,.51,.13,'triangle')
 kits=m.kits;stations=m.stations;huntMode=m.huntMode;net.actors=m.actors;enemy=m.enemy;time=m.time;count=m.count;stun=m.stun;crawl=m.crawl;lure=m.lure;shots=m.shots;departures=m.departures;setDoors(m.opened);travelYaw=m.travelYaw;monsterPace=m.monsterPace;outage=m.outage
 keys.forEach((k,i)=>k.visible=!!m.keys[i])
 if(m.t==='end')endCrew(m.result,m.who)
}
function chime(){tone(650,1350,.33,.14);tone(990,1950,.49,.07)}
function canTake(p,k){
 return k?.visible&&dist(p,k.position)<3.85&&[.2,.4,.6,.8].every(t=>clear(p.x+(k.position.x-p.x)*t,p.z+(k.position.z-p.z)*t,.13))
}
function takeKey(p,i){
 if(!Number.isInteger(i)||stage===3&&i!==opened||!canTake(p,keys[i]))return
 if(isGuest())return sendAll({t:'take',p:localPose(),i})
 keys[i].visible=false;count++;chime()
}
function runners(){
 let all=net.live?{...net.actors,[net.id]:localPose()}:{0:localPose()}
 return Object.fromEntries(Object.entries(all).filter(([id])=>departures[id]==null))
}
setInterval(()=>{
 if(!net.live||state!=='play')return
 sendAll(isGuest()?{t:'pose',p:localPose()}:packet())
},50)
crewUI()

// Fallback transport for a trusted Wi-Fi network. The same host simulation is used.
async function localRoom(hosting,code){
 const endpoint='/crew',queue=[],links=new Map()
 let auth=null,stop=false,timer
 async function request(op,out=[]){
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code,...auth,out}),signal:AbortSignal.timeout(6500)})
  let data=await response.json()
  if(data.error)throw Error(data.error)
  return data
 }
 function attach(id){
  let link={send:msg=>{if(!stop)queue.push({to:id,msg})},close:()=>links.delete(id)}
  links.set(id,link);wire(link,hosting)
 }
 async function poll(){
  if(stop)return
  try{
   const data=await request('update',queue.splice(0,36))
   if(stop)return
   for(let e of data.events){
    if(e.join)attach(e.join)
    if(e.leave){links.get(e.leave)?.lost?.();links.delete(e.leave)}
    if(e.msg)links.get(e.from)?.data?.(e.msg)
   }
   timer=setTimeout(poll,32)
  }catch{if(!stop)leaveRoom('LAN connection lost. Check that the host is running.')}
 }
 broker={destroy(){stop=true;clearTimeout(timer);if(auth)request('leave').catch(()=>{})}}
 crewUI()
 try{
  auth=await request(hosting?'host':'join')
  if(stop){request('leave').catch(()=>{});return}
  net.code=code
  if(hosting){net.role='host';report('Room '+code+' · Give the code to friends using this Wi-Fi address.')}
  else attach(0)
  crewUI();poll()
 }catch(e){if(!stop)leaveRoom('LAN room unavailable. Check the host and code.')}
}
if(document.documentElement?.dataset.local){
 $('direct').hidden=true;$('lanHint').textContent='Local host active. Use this Wi-Fi address on all devices. Keep the host window open.'
}
