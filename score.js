// A continuous room tone underneath a sparse, shifting minor score.
// All instruments are created locally. Environmental cues remain on when music is off.
function startScore(ac,bus){
 const gain=(out,value=0)=>{let g=ac.createGain();g.gain.value=value;g.connect(out);return g}
 const roomTone=gain(bus),music=gain(bus),space=ac.createConvolver()
 const impulse=ac.createBuffer(2,Math.floor(ac.sampleRate*1.9),ac.sampleRate)
 for(let c=0;c<2;c++){
  let a=impulse.getChannelData(c)
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4)
 }
 space.buffer=impulse;space.connect(gain(bus,.31))
 roomTone.connect(space);music.connect(space)
 const hiss=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),h=hiss.getChannelData(0)
 for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1
 function wind(out,f,q,pan){
  let n=ac.createBufferSource(),filter=ac.createBiquadFilter(),p=ac.createStereoPanner(),v=gain(p)
  p.pan.value=pan;p.connect(out);filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q
  n.buffer=hiss;n.loop=true;n.connect(filter).connect(v);n.start();return {volume:v.gain,freq:filter.frequency}
 }
 const air=wind(roomTone,[270,560,185,340][stage],1.6,-.38),vent=wind(roomTone,970,6,.53)
 function osc(freq,type,pan,out){
  let o=ac.createOscillator(),p=ac.createStereoPanner(),v=gain(p)
  o.frequency.value=freq;o.type=type;p.pan.value=pan;p.connect(out);o.connect(v)
  return {o,vol:v.gain}
 }
 function strike(out,t,f,end,d,v,pan,type='sine',attack=.01){
  let a=osc(f,type,pan,out)
  a.o.frequency.exponentialRampToValueAtTime(end,t+d)
  a.vol.setValueAtTime(.00001,t);a.vol.linearRampToValueAtTime(v,t+attack);a.vol.exponentialRampToValueAtTime(.00001,t+d)
  a.o.start(t);a.o.stop(t+d+.04)
 }
 const hz=n=>[55,49,61.735,46.25][stage]*2**(n/12)
 const drones=[0,.09,7,13,19.08].map((n,i)=>{let a=osc(hz(n),i===0?'triangle':'sine',(i-2)*.32,music);a.o.start();return a})
 let playing=false,enabled=false,next=0,beat=0,scare=0,pattern=-1
 function haunt(t){
  let p=(Math.random()<.5?1:-1)*(.55+.43*Math.random())
  pattern=(pattern+1+Math.floor(Math.random()*2))%4
  if(pattern===0){
   // Handle rattle and two hollow knocks
   for(let k of [0,.11,.72,1.08]){
    strike(roomTone,t+k,189,62,.22,.12,p,'triangle')
    strike(roomTone,t+k,434,251,.09,.05,p)
   }
  }else if(pattern===1){
   for(let i=0;i<11;i++)strike(roomTone,t+i*.072,380+i*21,336+i*24,.32,.023,p,'triangle',.05)
   strike(roomTone,t,149,87,1.5,.09,p,'triangle',.32)
  }else if(pattern===2){
   for(let f of [688,996,1378])strike(roomTone,t,f,f*.88,2.1,.016,p)
   strike(roomTone,t+.33,69,34,1.55,.15,-p)
  }else{
   for(let i=0;i<3;i++)strike(roomTone,t+i*.51,92,40,.24,.105-i*.019,p,'triangle')
  }
 }
 function tick(){
  const t=ac.currentTime,active=state==='play',on=active&&$('music').checked
  if(active&&!playing){
   air.freq.setTargetAtTime([270,560,185,340][stage],t,.18)
   drones.forEach(({o},i)=>o.frequency.setTargetAtTime(hz([0,.09,7,13,19.08][i]),t,.14))
  }
  if(active!==playing){
   playing=active;roomTone.gain.setTargetAtTime(active?.72:0,t,.11)
   next=t+.03;beat=0;scare=t+3+Math.random()*3
  }
  if(enabled!==on){enabled=on;music.gain.setTargetAtTime(on?.61:0,t,.1)}
  if(!active)return
  let fear=diff===3||stun>0?0:Math.max(0,1-dist(cam.position,enemy)/32)
  if(t>=scare){if(fear<.8)haunt(t+.02);scare=t+5+Math.random()*8}
  if(next<t)next=t+.02
  while(next<t+.14){
   const q=beat%32,bar=Math.floor(beat/8),pan=q%3?.4:-.4
   air.volume.setTargetAtTime(.27+.1*Math.sin(t*.54),next,.4)
   vent.volume.setTargetAtTime(.042+fear*.18,next,.4)
   vent.freq.setTargetAtTime(860+210*Math.cos(t*.38),next,.26)
   drones.forEach(({vol},j)=>vol.setTargetAtTime([.16,.115,.07,.015+fear*.093,.017+fear*.044][j]*(1+.23*Math.cos(t*.6+j)),next,.36))
   if(q%8===0){
    let f=hz([19,18,15,13,19,15,22,18][bar%8])
    strike(music,next,f,f*.994,4,.083,-pan,'triangle',.95)
    strike(music,next,f*1.008,f,4,.066,pan,'sine',1.06)
   }
   let phrase=[[0,12],[3,13],[6,7],[12,3],[15,6],[21,7],[22,13],[28,12]].find(n=>n[0]===q)
   if(phrase&&fear<.72){
    let f=hz(24+phrase[1]-(bar%8>=4?5:0))
    strike(music,next,f,f*.998,3,.051,pan)
    strike(music,next,f*2.012,f*2,.56,.016,-pan)
    strike(music,next+.4,f*.996,f,.98,.015,-pan)
   }
   if(fear>.09){
    strike(music,next,hz(12+([0,0,1,7][q%4])),hz(12),.245,.16*fear,pan,'triangle')
    if(fear>.42&&q%4===0)strike(music,next,445,467,1.25,.04*fear,-pan,'triangle',.28)
   }
   next+=.49-.28*fear;beat++
  }
 }
 setInterval(tick,55);return tick
}
