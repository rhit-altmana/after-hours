const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.04,105),r=new T.WebGLRenderer({antialias:true});
document.body.prepend(r.domElement);scene.background=new T.Color(0x100c12);scene.fog=new T.FogExp2(0x070910,.048);cam.rotation.order='YXZ';
const rand=Math.random,pi=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),P=(x,z)=>({x,z});
function texture(draw,w=256,h=256){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function surface(color,type){
 return new T.MeshLambertMaterial({map:texture(c=>{
 c.fillStyle=color;c.fillRect(0,0,256,256);
 for(let i=0;i<12000;i++){c.fillStyle=rand()<.5?'#ffffff10':'#00000018';c.fillRect(rand()*256,rand()*256,type==1?rand()*65:2,1+rand()*2)}
 if(type){c.fillStyle='#13070764';for(let i=0;i<256;i+=type==1?32:64){c.fillRect(0,i,256,2);c.fillRect(type==1?rand()*256:i,type==1?i:0,2,type==1?32:256)}}
 })})
}
const wood=surface('#814127',1),wall=surface('#e2d2b6'),rug=surface('#802031'),tile=surface('#d4c6b7',2),oak=surface('#bc8650',1),dark=surface('#401f18',1),mats={},blocks=[],batch=new Map(),cube=new T.BoxGeometry();
function mat(m){return typeof m=='object'?m:mats[m]??=m[0]=='!'?new T.MeshBasicMaterial({color:m.slice(1)}):new T.MeshLambertMaterial({color:m})}
function box(x,y,z,w,h,d,m,solid=false){
 if(solid)blocks.push([x-w/2,z-d/2,x+w/2,z+d/2]);
 m=mat(m);if(!batch.has(m))batch.set(m,{position:[],normal:[],uv:[],idx:[]});
 let b=batch.get(m),n=b.position.length/3,a=cube.attributes;
 for(let i=0;i<24;i++){
 b.position.push(x+w*a.position.getX(i),y+h*a.position.getY(i),z+d*a.position.getZ(i));
 b.normal.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
 b.uv.push(a.uv.getX(i)*(m.map&&!m.isMeshBasicMaterial?(i<8?d:w)/5:1),a.uv.getY(i)*(m.map&&!m.isMeshBasicMaterial?(i>=8&&i<16?d:h)/5:1))}
 for(let i of cube.index.array)b.idx.push(i+n)
}
const stage=[0,1,2][Number(new URLSearchParams(location.search).get('level'))]||0
$('stage').selectedIndex=stage
document.title='After Hours • '+document.getElementById('stage').selectedOptions[0].text
$('stage').onchange=()=>{location.search='?level='+$('stage').selectedIndex}
const spawn=()=>stage?P(5,64):P(32,45),hunter=()=>stage?P(85,4):P(22.5,4)
let bus
function volume(){
 let v=Number($('volume').value)
 $('loud').textContent=v+'%'
 if(bus)bus.gain.setTargetAtTime(v/100,ctx.currentTime,.015)
 try{localStorage.setItem('afterhours.volume',v)}catch{}
}
try{$('volume').value=localStorage.getItem('afterhours.volume')??75}catch{}
$('volume').oninput=volume;volume()
const drop=4/3,level=(x,z)=>stage?0:x>42&&z>=31?(z<32?-drop/2:0):x<20&&z>=23?0:x>25&&z<31?-drop:z<26?-drop:z<27?-drop/2:0;
function sign(txt,bg='#441818',fg='#ffeaca'){
return new T.MeshBasicMaterial({map:texture(c=>{c.fillStyle=bg;c.fillRect(0,0,256,80);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(5,5,246,70);c.fillStyle=fg;c.textAlign='center';c.font='bold 47px Arial';c.fillText(txt,128,57,232)},256,80)})}
function glow(color){
return new T.SpriteMaterial({map:texture(c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.18,'#ffffff78');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)}),color,transparent:true,blending:T.AdditiveBlending,depthWrite:false})}
function halo(x,y,z,m,size){let s=new T.Sprite(m);s.position.set(x,y,z);s.scale.setScalar(size);scene.add(s);return s}
let bulbs=['#ff3526','#f9b444','#68baff','#ffc473'],glows=bulbs.map(glow);
// wall axis, fixed coordinate, limits, optional door
function partition(v,k,a,b,g,label){
 const piece=(l,u,y,h,m,width=.24,s=false)=>{let j=(l+u)/2;box(v?k:j,y,v?j:k,v?width:u-l,h,v?u-l:width,m,s)}
 let f=level(0,g??(v?(a+b)/2:k));
 if(g!=null){
 partition(v,k,a,g-1.25);partition(v,k,g+1.25,b);
 piece(g-1.25,g+1.25,(15.5+f)/2,1.5-f,wall);
 for(let j of [g-1.36,g+1.36])piece(j-.11,j+.11,f+3.55,7.1,dark,.41);
 piece(g-1.47,g+1.47,f+7.11,.24,dark,.42);
 piece(g-.86,g+.86,f+7.62,.54,sign(label),.3);return}
 piece(a,b,3.5,10,wall,.24,true);piece(a,b,8.32,.31,dark,.36);
 piece(a,b,f+.24,.48,dark,.33);piece(a,b,f+.51,.08,wood,.36)
}
const V=(...a)=>partition(true,...a),H=(...a)=>partition(false,...a);
let spots=[],exits=[],rooms=[];if(!stage){
box(22,8.6,34,50,.2,72,wall);
box(22,-drop-.11,13,50,.22,26,rug);box(22.5,-drop/2-.11,26.5,5,.22,1,rug);box(22.5,-.11,29,5,.22,4,rug);box(22,-.11,50,50,.22,38,rug);
for(let i=0;i<2;i++)box(22.5,-.35-i*drop/2,27-i,5,.7,.08,oak)
rooms=[
['2.9',3.5,0,16.5,7],['2.7',27.5,0,42,7],['2.6',3.5,7,20,23],['2.5',3.5,23,20,38],['2.8A',25,7,42,16],['2.8B',25,16,42,31],['Bath',25,31,35,38],['Bath',35,31,42,38],['Kitchen',25,38,45,49],['2.4',0,38,20,49],['Bath',34,49,45,55.5],['2.1',0,55.5,16.5,69],['2.2',16.5,55.5,30,69],['2.3',30,55.5,45,69]];
H(0,3.5,42);V(3.5,0,38);V(42,0,38,3.5,"EAST");H(7,3.5,20);H(7,25,42);V(16.5,0,7,5.3,'2.9');V(27.5,0,7,4,'2.7');
V(20,7,23,13,'2.6');V(20,23,38,30,'2.5');H(23,3.5,20);
V(25,7,16,13.8,'2.8');V(25,16,31,20,'2.8');H(16,25,42);H(31,25,42);V(25,31,38,33.6,'BATH');V(35,31,38,34,'BATH');
H(38,0,20);H(38,25,45);V(20,38,49);V(25,38,49,45,'KITCHEN');V(0,38,69);V(45,38,69,45,"EAST");
H(49,0,20,16,'2.4');H(49,25,45);V(34,49,55.5,52,'BATH');
H(55.5,0,16.5,13,'2.1');H(55.5,16.5,30,22,'2.2');H(55.5,30,45,32,'2.3');H(69,0,45);V(16.5,55.5,69);V(30,55.5,69);
exits=[P(21,2),P(8,52)];
for(let {x,z} of exits){
 let y=level(x,z);
 for(let i=0;i<6;i++)box(x-i*.8,y+.16+i*.32,z,.81,.32+i*.64,3,wood);
 box(x,y+7,z,.12,.83,2.5,sign('EXIT','#e31914','#ffffff'));
 for(let i=0;i<7;i++)box(x-i*.65,y+1.6+i*.28,z+1.48,.12,3.2,.12,dark)
}

for(let [i,[name,a,b,c,d]] of rooms.entries()){
 let x=(a+c)/2,z=(b+d)/2,y=level(x,z),bath=name=='Bath';
 let B=(X,Y,Z,w,h,l,m,s=false)=>box(X,y+Y,Z,w,h,l,m,s);
 B(x,0,z,c-a,.06,d-b,bath||i==8?tile:oak);
 // opaque skirt closes the drop beneath rooms spanning both levels
 if(i==3||i==5)B(x,-.71,z,c-a,1.4,d-b,wood)
 B(x,8.35-y,z,2,.23,1,'!#ffdc99');
 if(i!=8)spots.push(P(x,z));
 if(bath){
 B(c-.98,1.45,d-1.1,1.6,2.9,1.8,'ivory',true);B(c-1,4.95,d-.22,1.9,2.4,.1,'#7f999e');
 B(a+1.3,1,b+1,1.6,2,1.55,'white',true);continue}
 let side=i==8?1:-1,Z=side==1?d-.2:b+.2;
 B(x,4.7,Z,5,4,.14,dark);B(x,4.7,Z-side*.09,4.6,3.6,.08,'!#223957');
 for(let j=-1;j<=1;j++)B(x+j*1.2,4.7,Z-side*.16,.09,3.7,.08,'ivory');
 B(x,4.7,Z-side*.16,4.6,.11,.08,'ivory');
 if(i==8){
 for(let j=0;j<6;j++){
 let X=28+j*2.5;
 B(X,1.45,39.35,2.46,2.9,2.33,dark,true);B(X,3,39.35,2.5,.19,2.5,'#cdbca4');B(X,6.72,38.9,2.46,2.9,1.45,wood);B(X+.9,6,39.68,.085,.7,.1,'silver');B(X,3.34,39.2,.48,.56,.48,['brown','teal','ivory'][j%3])}
 B(43.1,3.3,40,3.2,6.6,3.3,'white',true);B(43,4.7,41.68,3.2,.08,.1,'black');B(42,3,41.75,.14,2,.15,'gray');
 B(38,1.4,46,6,2.8,3,wood,true);B(38,2.89,46,6.2,.18,3.2,oak);continue}
 let X=[1,4,5,13].includes(i)?c-2:a+2;
 for(let j of [-1,1])for(let l of [-1,1])B(X+j*1.46,3,z+l*3,.17,6,.17,dark);
 for(let h of [1,5]){
 B(X,h,z,3.1,.4,6.3,wood,true);B(X,h+.42,z,3,.48,6,['#354461','#427065','#923238','#bb985e'][i%4]);B(X,h+.77,z-2,2.4,.36,1.3,'ivory')}
 let u=i==13?a+1.6:[0,1,4,5].includes(i)?c-5.35:c-1.6;
 if(i==0||i==1)continue;B(u,1.4,d-1.5,2.6,2.8,2.45,wood,true);B(u,3.6,d-1.4,2,.99,.2,'#191820');B(u,3.6,d-1.27,1.8,.85,.06,'!#557590')
}
for(let side of [20.3,24.7])for(let i=0;i<168;i++){
 let z=7+i*.25,y=8.17-.49*Math.abs(Math.sin(z*.53));box(side,y,z,.055,.065,.27,'black');
 if(i%4==0){let j=(i/4|0)%4;box(side,y-.11,z,.11,.19,.11,'!'+bulbs[j]);halo(side,y-.12,z,glows[j],.95)}
}
for(let z of [10,17,24,31,38,45,52]){
 box(22.5,8.32,z,1.43,.32,1.43,dark);box(22.5,8.12,z,1.14,.18,1.14,'!#ffde98');halo(22.5,7.99,z,glows[1],3);
}
for(let z of [10,17,24,35,42,47]){
 let x=z==35?20.2:24.8;
 box(x,4.9,z,.13,2.8,2.1,dark);box(x,4.9,z,.15,2.58,1.88,wall);
 for(let j=0;j<4;j++)for(let k=0;k<4;k++)box(x,4.18+j*.51,z-.59+k*.39,.17,.39,.29,j%2?wood:dark)
}
}
// The east annex ties back into the house through 2.7 and the kitchen.
function barrier(x,z,w,d,m){box(x,4,z,w,9.5,d,m,true)}
function gate(x,z){
 exits.push(P(x,z));box(x,3.4,z,4,7,.45,dark);box(x,6,z-.27,3,.95,.1,sign('EXIT','#05674c'));box(x,6,z+.27,3,.95,.1,sign('EXIT','#05674c'))
}
function strip(x,z,tint){
 box(x,8.18,z,3,.14,.45,'!'+tint)
 halo(x,8,z,glow(tint),4)
}
if(!stage){
 let stone=surface('#73898a',2)
 box(68,8.6,34.5,48,.2,69,stone)
 box(66,-drop-.11,15.5,48,.22,31,tile)
 box(67.5,-.11,50,45,.22,38,tile)
 box(43.5,-.11,34.5,3,.22,7,tile)
 for(let i=0;i<2;i++)box(66,-1+i*.67,31+i,48,.67,1,wood)
 H(0,42,90);H(69,45,90);V(90,0,69);H(38,42,45)
 for(let [a,b,name] of [[0,17,'Records'],[17,34,'Infirmary'],[34,51,'Laundry'],[51,69,'Chapel']]){
  H(a,54,70,62,'EAST');H(a,70,84,78,'EAST')
  V(54,a,b,a+6,name);V(84,a,b,b-6,name)
  rooms.push([name,54,a,84,b])
  for(let x of [58,68,80]){
   let z=a+9,y=level(x,z),h=a===0?6:2.6
   box(x,y+h/2,z,3,h,6,stone,true);box(x,y+h,z,3.2,.21,6.2,dark)
   if(a===17)box(x,y+h+.3,z,3,.5,6,'ivory')
   if(a===51)box(x,5,z,.5,6,.5,dark)
  }
  strip(74,a+8,'#64ffd6');strip(49,a+5,'#69bfca')
  spots.push(P(62,a+5),P(74,a+12))
 }
 gate(87,68)
}else{
 const floor=surface(stage===1?'#596678':'#5c342a',2),metal=surface(stage===1?'#456065':'#846447',1)
 box(45,8.6,34.5,90,.2,69,metal);box(45,-.1,34.5,90,.2,69,floor)
 for(let x of [0,90])barrier(x,34.5,.4,69,metal)
 for(let z of [0,69])barrier(45,z,90,.4,metal)
 gate(5,1);gate(85,68)
 if(stage===1){
  // Alternating freezer aisles with mid-row cross passages.
  for(let i=0;i<7;i++){
   let x=10+i*11.5
   for(let j=0;j<3;j++){
    let z=11+j*22+(i%2?3:0)
    box(x,3.45,z,4,6.9,14,metal,true)
    for(let y of [1,3,5]){
     box(x,y,z,4.4,.22,14.4,'#222830')
     for(let k=-1;k<=1;k++)box(x,y+.87,z+k*4.5,4.15,1.45,4,((i+j+k)%3)?'#81909b':dark)
    }
    box(x,6.3,z,4.2,.87,2,sign('F-'+(i+1),'#09364f'))
    strip(x+5.5,z,'#70ecff');spots.push(P(x+5.5,z))
   }
  }
 }else{
  // Staggered partitions create a looping labyrinth.
  for(let j=1;j<7;j++){
   let z=j*9.85
   for(let i=0;i<5;i++){
    let x=i*18+((j+i)%2?4:1)
    barrier(x+6.5,z,13,.42,metal)
    if((i+j)%3)barrier(x+6.5,z+(i%2?2.6:-2.6),.42,5.2,wood)
    box(x+3,5,z,2.2,.84,.6,sign('0'+j))
    if(i%2===0){strip(x+2,z-4,'#ff7642');spots.push(P(x+2,z-4))}
   }
  }
 }
}
for(let [m,b] of batch){
 let g=new T.BufferGeometry();for(let k of ['position','normal','uv'])g.setAttribute(k,new T.Float32BufferAttribute(b[k],k=='uv'?2:3));g.setIndex(b.idx);scene.add(new T.Mesh(g,m))
}
const ambient=new T.HemisphereLight(0xa5bddf,0x9086aa,.26), lamps=[];scene.add(ambient);
function light(x,y,z,color,power,d){let l=new T.PointLight(color,power,d,1.65);l.position.set(x,y,z);scene.add(l);lamps.push([l,power]);return l}
let flick=light(22,7,37,0xe4ecff,46,12);
light(22,6,23,0xfe4628,34,12);light(22,6,11,0x71a2ff,41,13);light(23,6,51,0xffb96c,58,15);light(33,6,43,0xffd695,56,15);
if(!stage){light(50,6,40,0x51ffc4,58,26);light(74,6,22,0x59b6ff,76,28)}else{lamps.forEach(([l],i)=>{l.position.set(7+18*i,6,i%2?16:54);l.color.set(stage===1?0x58dfff:0xff5522);l.distance=21})}
let torch=new T.SpotLight(0xffebca,125,32,.47,.72,1.55);cam.add(torch,torch.target);torch.target.position.z=-1;scene.add(cam);
// Draw the original portrait into a transparent game sprite at its natural aspect ratio.
let scoreTick
const portrait=new Image(),face=texture(()=>{},512,512)
portrait.onload=()=>{
 const c=face.image.getContext('2d')
 c.drawImage(portrait,0,0);face.needsUpdate=true
 if(mask.material.map===face)$('jump').src=face.image.toDataURL()
}
portrait.src=portraitURL
let mask=new T.Sprite(new T.SpriteMaterial({map:face,transparent:true,depthWrite:false}));scene.add(mask);mask.scale.setScalar(4.4);
let red=light(22,4,31,0xff1609,32,9);
$('jump').src=face.image.toDataURL();
$('file').onchange=e=>{
 let file=e.target.files[0];if(!file)return;
 let img=new Image();img.onload=()=>{
 let t=texture(c=>{if(file.type!='image/png'){c.beginPath();c.ellipse(128,128,108,127,0,0,7);c.clip()}
 let s=Math.max(256/img.width,256/img.height);c.drawImage(img,(256-img.width*s)/2,(256-img.height*s)/2,img.width*s,img.height*s)});
 mask.material.map=t;$('jump').src=t.image.toDataURL();$('photo').textContent='✓ Change face';URL.revokeObjectURL(img.src)};
 img.onerror=()=>alert('Try a PNG or JPG.');img.src=URL.createObjectURL(file)
};
const gold=mat('!#ffcf51'),keys=Array.from({length:5},()=>{
 let group=new T.Group();scene.add(group);
 for(let [g,x,y] of [[new T.TorusGeometry(.33,.081,8,20),0,.46],[new T.BoxGeometry(.15,1,.15),0,-.32],[new T.BoxGeometry(.37,.16,.15),.13,-.74],[new T.BoxGeometry(.31,.13,.15),.1,-.45]]){
 let o=new T.Mesh(g,gold);o.position.set(x,y,0);group.add(o)}
 let aura=halo(0,0,0,glows[1],3);group.add(aura);group.rotation.z=-.49;return group
});
const clear=(x,z,R=.58)=>!blocks.some(([a,b,c,d])=>x>a-R&&x<c+R&&z>b-R&&z<d+R);
function move(p,x,z){if(clear(p.x+x,p.z))p.x+=x;if(clear(p.x,p.z+z))p.z+=z}
const W=182,N=W*140,grid=Array.from({length:N},(_,i)=>P(i%W/2,Math.floor(i/W)/2)),walk=grid.map(p=>clear(p.x,p.z,.54)),neighbors=grid.map((p,i)=>[-W,W,1,-1,W+1,W-1,-W+1,-W-1].filter(j=>walk[i+j]&&(Math.abs(j)==1||Math.abs(j)==W||walk[i+Math.sign(j)*W]&&walk[i+j-Math.sign(j)*W])).map(j=>i+j));
function cell(p){
 let i=Math.round(p.z*2)*W+Math.round(p.x*2);return walk[i]?i:neighbors[i][0]??i
}
function route(from,to){
 let a=cell(from),b=cell(to),prev=new Int32Array(N),q=[a];prev[a]=-1;
 for(let k=0;k<q.length;k++){let i=q[k];if(i==b)break;for(let j of neighbors[i])if(!prev[j]){prev[j]=i;q.push(j)}}
 let path=[];if(prev[b])for(let i=b;i!=a;i=prev[i])path.push(grid[i]);return path.reverse()
}
let stun=0,cool=0;let state='home',player=spawn(),enemy=hunter(),yaw=stage?0:pi/2,pitch=0,held={},time=0,count=0,energy=1,exhausted=false,flash=true,diff=1,path=[],repath=0,clock=0,bob=0,eye=5.35,near=null,ctx,beat=0,step=0;
function tone(hz,end,duration,gain,type='sine',pan=0){
 if(!ctx)return;let o=ctx.createOscillator(),v=ctx.createGain(),a=ctx.currentTime,l=ctx.createStereoPanner();l.pan.value=pan;o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,a+duration);v.gain.setValueAtTime(.001,a);v.gain.exponentialRampToValueAtTime(gain,a+.012);v.gain.exponentialRampToValueAtTime(.0001,a+duration);o.connect(v).connect(l).connect(bus);o.start();o.stop(a+duration)
}
let stats={};try{stats=JSON.parse(localStorage.afterhours||'{}')}catch{}
function record(){
 $('record').textContent='Deaths '+(stats.deaths||0)+' · Best '+(stats[stage+':'+$('mode').value]||'—');
 try{localStorage.afterhours=JSON.stringify(stats)}catch{}
}
$('mode').onchange=record;record();
function screen(s){
 state=s;scoreTick?.();held={};let active=s=='play';$('menu').hidden=active||s=='shock';$('hud').hidden=$('touch').hidden=!active;$('map').hidden=true;$('jump').hidden=s!='shock';
 if(active)return;
 if(document.pointerLockElement)document.exitPointerLock();
 $('levels').hidden=$('options').hidden=s=='pause';$('reset').hidden=s!='pause';
 $('title').innerHTML=({home:'AFTER<br><span>HOURS</span>',pause:'RUN<br><span>PAUSED</span>',dead:'CAUGHT',win:'YOU<br><span>ESCAPED</span>'})[s]||'';
 $('go').innerHTML=(s=='pause'?'RESUME':s=='home'?'START RUN':'PLAY AGAIN')+' <span>⟶</span>';
 $('desc').innerHTML=s=='home'?'Find five gold keys. Reach a marked exit.<br>Whatever you hear, keep moving.':(count+' / 5 keys &nbsp; · &nbsp; '+time.toFixed(1)+' seconds<br>'+(s=='pause'?'Press M to check the floor plan during play.':s=='win'?'You made it out. Try another level.':'Use M to locate keys. Save your sprint for the hall.'));record()
}
$('reset').onclick=()=>screen('home');
$('go').onclick=()=>{
 if(!ctx&&window.AudioContext)ctx=new AudioContext();ctx?.resume();if(ctx&&!bus){bus=ctx.createGain();bus.connect(ctx.destination);volume()}if(ctx&&!scoreTick)scoreTick=startScore(ctx,bus);
 if(state!='pause'){
 nextOutage=9+rand()*7;outage=-5;nextHiss=6;diff=$('mode').selectedIndex;player=spawn();enemy=hunter();yaw=stage?0:pi/2;pitch=-.065;eye=5.35;stun=cool=time=count=beat=step=bob=repath=0;energy=1;exhausted=false;flash=true;path=[];
 let pool=spots.slice();keys.forEach((k,i)=>{let group=pool.filter(p=>i>1||((p.x>45)===(i===0))),p=group[Math.floor(rand()*group.length)];pool.splice(pool.indexOf(p),1);k.position.set(p.x,level(p.x,p.z)+3,p.z);k.visible=true});
 }
 screen('play');if(!matchMedia('(pointer:coarse)').matches)r.domElement.requestPointerLock?.()?.catch(()=>{});
}
function action(k){
 if(state!='play')return;
 if(k=='KeyB'){$('music').checked=!$('music').checked;scoreTick?.()}
 if(k=='Escape')screen('pause');
 if(k=='Space'&&diff!=3&&cool<=0){
 if(dist(player,enemy)<12){stun=2.6;cool=13;tone(1240,60,.51,.13,'triangle')}else tone(130,90,.14,.06)
 }
 if(k=='KeyM')$('map').hidden=!$('map').hidden;
 if(k=='KeyF'){flash=!flash;tone(170,60,.08,.08)}
 if(k=='KeyE'&&near?.visible){near.visible=false;near=null;count++;tone(650,1350,.33,.14);tone(990,1950,.49,.07)}
}
onkeydown=e=>{if(state!='play')return;e.preventDefault();held[e.code]=true;if(!e.repeat)action(e.code)};
onkeyup=e=>delete held[e.code];onblur=()=>{if(state=='play')screen('pause')};
document.onpointerlockchange=()=>{if(state=='play'&&!document.pointerLockElement)screen('pause')};
const slider=$('sens')
let sensitivity=1
function adjust(){
 sensitivity=Number(slider.value)/100
 $('amount').textContent=slider.value+'%'
 slider.setAttribute('aria-valuetext',slider.value+' percent')
 try{localStorage.setItem('afterhours.look',slider.value)}catch{}
}
try{slider.value=localStorage.getItem('afterhours.look')||100}catch{}
slider.oninput=adjust
$('standard').onclick=()=>{slider.value=100;adjust()}
adjust()
function look(x,y,scale=sensitivity){yaw-=x*.0026*scale;pitch=Math.min(1.34,Math.max(-1.34,pitch-y*.0026*scale))}
let nextHiss=6,nextOutage=12,outage=-5
function whisper(pan,power){
 if(!ctx)return
 let a=ctx.currentTime,buf=ctx.createBuffer(1,ctx.sampleRate*1.5,ctx.sampleRate),samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=rand()*2-1
 let source=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner()
 source.buffer=buf;f.type='bandpass';f.frequency.setValueAtTime(2150,a);f.frequency.exponentialRampToValueAtTime(460,a+1.4);f.Q.value=3
 p.pan.setValueAtTime(pan,a);p.pan.linearRampToValueAtTime(pan*.35,a+1.4)
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(power,a+.27);g.gain.exponentialRampToValueAtTime(.001,a+1.46)
 source.connect(f).connect(g).connect(p).connect(bus);source.start()
}
function atmosphere(home){
 let hunting=state=='play'&&diff!=3, d=dist(enemy,player)
 let fear=hunting&&stun<=0?Math.max(0,1-d/24):0
 if(hunting&&time>nextOutage){
  outage=time;nextOutage=time+10+rand()*12
  tone(154,31,.48,.09,'triangle')
 }
 if(fear>.2&&time>nextHiss){
  let side=((enemy.x-player.x)*Math.cos(yaw)-(enemy.z-player.z)*Math.sin(yaw))/(d||1)
  whisper(Math.max(-1,Math.min(1,side)),.11+fear*.24);nextHiss=time+3+rand()*4
 }
 let t=time-outage,loss=hunting&&t<2.5?Math.min(1,t*5,(2.5-t)*1.3):0
 let pulse=.5+.5*Math.sin(clock*8)
 let power=(home?.54:diff===3?.85:.39)*(1-.9*loss)*(1-.45*fear)
 for(let [lamp,base] of lamps)if(lamp!==red)lamp.intensity=base*power
 flick.intensity*=.82+.12*Math.sin(clock*3.2)+.06*Math.sin(clock*8)
 ambient.intensity=home?.26:diff===3?.85:.26-.12*loss
 scene.fog.density=home?.048:diff===3?.032:.052+.019*fear
 red.intensity=32+fear*36+pulse*10
 $('dread').style.opacity=fear*(.46+pulse*.48)
 if(hunting&&flash&&stun<=0)torch.intensity*=1-.22*fear*pulse
}
onmousemove=e=>{if(state=='play'&&(document.pointerLockElement||e.buttons))look(e.movementX,e.movementY)};
r.domElement.onclick=()=>{if(state=='play'&&!document.pointerLockElement&&!matchMedia('(pointer:coarse)').matches)r.domElement.requestPointerLock?.()?.catch(()=>{})}
let finger;
r.domElement.ontouchstart=e=>finger=e.changedTouches[0];r.domElement.ontouchmove=e=>{let t=e.changedTouches[0];if(finger)look(2*(t.clientX-finger.clientX),2*(t.clientY-finger.clientY),1);finger=t};
document.querySelectorAll('[data-k]').forEach(b=>{let k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[k]=true;action(k)};b.onpointerup=b.onpointercancel=()=>delete held[k]});
function drawMap(){
 let c=$('map').getContext('2d');c.setTransform(10,0,0,10,5,5);c.fillStyle='#120e11f5';c.fillRect(-1,-1,93,72);c.fillStyle='#b49c81';for(let [a,b,x,z]of blocks)c.fillRect(a,b,x-a,z-b);
 c.letterSpacing='0px';c.font='1.26px monospace';c.textAlign='center';for(let [n,a,b,x,z]of rooms)c.fillText(n,(a+x)/2,(b+z)/2-1.3);
 c.fillStyle='#72ffb8';for(let p of exits)c.fillText('EXIT',p.x,p.z);
 function dot(p,color){c.fillStyle=color;c.beginPath();c.arc(p.x,p.z,.81,0,7);c.fill()}
 keys.filter(k=>k.visible).forEach(k=>dot(k.position,'#ffd445'));if(diff!=3)dot(enemy,'#ff2b26');dot(player,'white');c.translate(player.x,player.z);c.rotate(-yaw);c.fillStyle='white';c.fillRect(-.21,-2,.42,2)
}
function play(dt){
 time+=dt;stun-=dt;cool-=dt;let down=k=>+!!held[k],f=down('KeyW')-down('KeyS'),u=down('KeyD')-down('KeyA'),h=Math.hypot(f,u),crouch=held.ControlLeft||held.KeyC,run=h&&!crouch&&(held.ShiftLeft||held.ShiftRight)&&!exhausted;
 yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2.4;
 let s=Math.sin(yaw),c=Math.cos(yaw),v=dt*(run?14:crouch?4:8)/(h||1);
 move(player,(u*c-f*s)*v,(-f*c-u*s)*v);
 energy=Math.max(0,Math.min(1,energy+dt*(run?-.24:.145)));if(!energy)exhausted=true;if(energy>.29)exhausted=false;
 $('bar').style.width=energy*100+'%';$('bar').style.background=exhausted?'red':'#ffe3a8';
 if(h){bob+=dt*(run?15:10);if(time>step){tone(100,32,.115,crouch?.014:.056);step=time+(run?.26:.43)}}
 eye+=(level(player.x,player.z)+(crouch?3.3:5.35)-eye)*Math.min(1,dt*13);
 cam.position.set(player.x,eye+.055*Math.sin(bob),player.z);cam.rotation.set(pitch,yaw,0);torch.intensity=stun>2.32?650:flash?125:0;
 near=keys.find(k=>k.visible&&dist(player,k.position)<3.85&&[.2,.4,.6,.8].every(t=>clear(player.x+(k.position.x-player.x)*t,player.z+(k.position.z-player.z)*t,.13)));let exit=exits.some(p=>dist(player,p)<2.75);
 $('prompt').textContent=near?'[ E ] Take key':exit&&count<5?'Locked • Find all keys':time<5?'M • Floor plan':'';
 $('goal').innerHTML=count==5?'Reach an exit':'◆ Keys &nbsp; '+count+' / 5';
 $('stats').innerHTML=time.toFixed(1)+' s<br>'+(['Easy','Normal','Hard','Explore'][diff]);
 if(count==5&&exit){let m=stage+':'+$('mode').value;if(!stats[m]||time<parseFloat(stats[m]))stats[m]=time.toFixed(1)+'s';tone(390,1560,.83,.12);screen('win');return}
 let d=dist(player,enemy);
 if(diff!=3)$('stats').innerHTML+='<br>'+(stun>0?'Stunned • Run!':cool>0?'Pulse '+Math.ceil(cool)+' s':d<12?'[Space] Stun':'Pulse ready');
 if(diff!=3&&stun<=0&&time>[12,8,4][diff]){
 if((repath-=dt)<=0){path=route(enemy,player);repath=.25}
 let speed=([4,5.6,7.1][diff]+count*.32)*dt;
 while(speed>0&&path.length){let t=path[0],l=dist(t,enemy);if(l<=speed){enemy=P(t.x,t.z);speed-=l;path.shift()}else{enemy.x+=(t.x-enemy.x)*speed/l;enemy.z+=(t.z-enemy.z)*speed/l;break}}
 if(d<23&&time>beat){let pan=((enemy.x-player.x)*c-(enemy.z-player.z)*s)/(d||1);tone(90,30,.23,.28*(1-d/23),'sine',Math.max(-1,Math.min(1,pan)));beat=time+.24+d*.032}
 if(d<1.85&&clear((player.x+enemy.x)/2,(player.z+enemy.z)/2,.13)){
 stats.deaths=(stats.deaths||0)+1;screen('shock');tone(630,38,.69,.2,'sawtooth');tone(149,30,.76,.15,'square');setTimeout(()=>screen('dead'),750);return}
 }
 if(!$('map').hidden)drawMap()
}
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.35));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize();
let prev=performance.now();
function frame(now){
 let dt=Math.min(.05,(now-prev)/1000);prev=now;clock+=dt;
 let home=state!='play'&&state!='pause';
 if(state=='play')play(dt);
 if(home){
 cam.position.set(stage?5:22.45,4.85,stage?65:46.5);cam.rotation.set(.025,.018*Math.sin(clock*.37),0);torch.intensity=33;
 cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.189,0,innerWidth,innerHeight)
 }else if(cam.view?.enabled)cam.clearViewOffset();
 let p=home?(stage?P(5,stage===2?57:53):P(22.55,34.7)):enemy;
 mask.position.set(p.x,level(p.x,p.z)+4.43+.21*Math.sin(clock*2),p.z);mask.material.color.set(!home&&stun>0?0x71caff:0xffffff);mask.material.rotation=.08*Math.sin(clock*1.76);red.position.copy(mask.position);mask.visible=red.visible=home||diff!=3;
 keys.forEach((k,i)=>{if(home)k.visible=false;k.rotation.y=clock*1.8+i;k.position.y=level(k.position.x,k.position.z)+3.3+.2*Math.sin(clock*3+i)});
 atmosphere(home);
 r.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if(location.protocol=='file:')document.getElementById('download').hidden=true
