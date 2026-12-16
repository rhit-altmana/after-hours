// A four-bar minor motif over a detuned pedal. The pulse accelerates in pursuit.
function startScore(ac,bus){
 const master=ac.createGain(),delay=ac.createDelay(),echo=ac.createGain(),filter=ac.createBiquadFilter()
 master.gain.value=0;master.connect(bus)
 filter.frequency.value=1850;filter.connect(master);filter.connect(delay)
 delay.delayTime.value=.42;delay.connect(echo);echo.gain.value=.31;echo.connect(delay);echo.connect(master)
 function voice(hz,type,pan){
  const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner()
  o.type=type;o.frequency.value=hz;g.gain.value=0;p.pan.value=pan
  o.connect(g).connect(p).connect(filter);o.start();return {o,g:g.gain}
 }
 const drones=[voice(55,'triangle',-.35),voice(55.4,'sine',.32),voice(82.4,'triangle',.12),voice(116.54,'triangle',-.42)]
 function note(freq,t,len,vol,pan,type='sine',attack=.025){
  let {o,g}=voice(freq,type,pan)
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+attack);g.exponentialRampToValueAtTime(.00001,t+len);o.stop(t+len+.05)
 }
 let next=0,beat=0,on=false
 const melody=[12,null,null,13,7,null,null,null,12,null,15,null,13,null,6,null,7,null,null,12,13,null,19,null,18,null,13,null,12,null,null,null]
 function tick(){
  let t=ac.currentTime,active=state==='play'&&$('music').checked
  if(active!==on){on=active;master.gain.setTargetAtTime(active?.52:0,t,.06);next=t+.03;beat=0}
  if(!active)return
  let fear=diff===3?0:Math.max(0,1-dist(player,enemy)/30)
  if(next<t)next=t+.01
  while(next<t+.14){
   let q=beat%32,m=melody[q],pan=q%3?.38:-.38
   drones.forEach(({g},j)=>g.setTargetAtTime([.17,.12,.08,.014+fear*.083][j]*(1+.21*Math.sin(beat*.45+j)),next,.32))
   if(m!==null){
    let f=220*2**(m/12)
    note(f,next,2.5,.087,pan);note(f*2.006,next,.76,.023,-pan)
   }
   if(q%8===0)note([165,155.56,174.61,116.54][q/8],next,3.4,.085,-pan,'triangle',.79)
   if(fear>.07)note([110,110,116.54,82.41][q%4],next,.23,.18*fear,pan,'triangle')
   if(fear>.45&&q%4===0)note(466.16,next,1.3,.049*fear,-pan,'sawtooth',.23)
   next+=.45-.24*fear;beat++
  }
 }
 setInterval(tick,48);return tick
}
