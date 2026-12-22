const touchMode=matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).get('touch')==='1'||(window.navigator?.maxTouchPoints>0&&matchMedia('(hover:none)').matches)
const pad={x:0,z:0,sprint:false,reset:null,update:null}
const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.04,105),r=new T.WebGLRenderer({antialias:!touchMode});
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
let doors=[],opened=0,scenery=[],stage=[0,1,2,3][Number(new URLSearchParams(location.search).get('level'))]||0
$('stage').selectedIndex=stage
document.title='After Hours • '+document.getElementById('stage').selectedOptions[0].text
$('stage').onchange=()=>{if(!isGuest()){switchMap($('stage').selectedIndex);if(team())broadcastLobby()}}
const spawn=()=>stage?P(5,64):P(32,45),hunter=()=>stage===3?P(69,63):stage?P(85,4):P(22.5,4)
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
let spots=[],exits=[],rooms=[];
function buildMap(){
let start=scene.children.length
if(!stage){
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
 let stone=surface('#d8c8ae',0)
 box(68,8.6,34.5,48,.2,69,stone)
 box(66,-drop-.11,15.5,48,.22,31,rug)
 box(67.5,-.11,50,45,.22,38,rug)
 box(43.5,-.11,34.5,3,.22,7,rug)
 for(let i=0;i<2;i++)box(66,-1+i*.67,31+i,48,.67,1,wood)
 H(0,42,90);H(69,45,90);V(90,0,69);H(38,42,45)
 for(let [a,b,name] of [[0,17,'Study'],[17,34,'Lounge'],[34,51,'Laundry'],[51,69,'Common Room']]){
  H(a,54,70,62,'EAST');H(a,70,84,78,'EAST')
  V(54,a,b,a+6,name);V(84,a,b,b-6,name)
  rooms.push([name,54,a,84,b])
  for(let x of [58,68,80]){
   let z=a+9,y=level(x,z),h=a===0?6:2.6
   if(a===0){box(x,y+1.5,z,3,3,6,wood,true);box(x,y+3.05,z,3.2,.2,6.2,oak);box(x,y+3.7,z,1.8,1.1,.3,'#25252a')}
   else if(a===34){box(x,y+1.8,z,3,3.6,3.2,'#d5d0c5',true);box(x,y+1.8,z+1.63,1.7,1.7,.13,'#30343c');box(x,y+3.3,z+1.64,.8,.3,.1,'#24252b')}
   else{box(x,y+.75,z,3,1.5,6,wood,true);box(x,y+1.65,z,2.9,.4,5.8,'#54434b');box(x-1.25,y+2.25,z,.5,2.1,6,'#54434b')}
   box(x,y+.02,z+4,3,.06,1.8,oak)
  }
  strip(74,a+8,'#ffd39a');strip(49,a+5,'#ffb76c')
  box(86.5,4.8,a+3,3.5,2.5,.13,sign('MH2','#5f1929','#f5e8d3'))
  spots.push(P(62,a+5),P(74,a+12))
 }
 // Warm string lights and dark timber connect the fictional wing to MH2.
 for(let x of [45.2,53.7,84.3,89.6])for(let i=0;i<65;i++){
   let z=2+i,y=8.05-.25*Math.abs(Math.sin(z*.55));box(x,y,z,.06,.06,1.05,'#2b1d1c');box(x,y-.11,z,.12,.16,.12,'!'+bulbs[i%4]);if(i%5===0)halo(x,y-.12,z,glows[i%4],.8)
 }
 for(let z of [10,24,35,45,51]){
   box(20.18,5.8,z,.16,1.75,2.55,sign(z===35?'MH2':'MAIN HOUSE','#54212b'));
 }
 box(25.17,5.9,44,.22,1.25,2.9,sign('MH2 KITCHEN','#432a21'))
 box(22.5,7.8,27,4.5,.5,.15,sign('MAIN HOUSE 2','#55202c'))
 gate(87,68)
}else{
 const floor=surface(stage===1?'#596678':stage===3?'#48504e':'#5c342a',2),metal=surface(stage===1?'#456065':stage===3?'#465459':'#846447',1)
 box(45,8.6,34.5,90,.2,69,metal);box(45,-.1,34.5,90,.2,69,floor)
 for(let x of [0,90])barrier(x,34.5,.4,69,metal)
 for(let z of [0,69])barrier(45,z,90,.4,metal)
 if(stage===3){
  // Each blast door permanently extends the playable floor by one sector.
  const names=['Intake','Boilers','Archive','Surgery','Relay']
  for(let i=0;i<5;i++){
   let z=57-i*12,x=i%2?6:84,tint=['#ffb458','#ea543e','#73d7e2','#a3e7af','#cc9cff'][i]
   rooms.push([names[i],0,z,90,z+12])
   barrier((x-2)/2,z,x-2,.54,metal);barrier((x+92)/2,z,88-x,.54,metal)
   let slide=new T.Group();scene.add(slide);slide.position.set(x,0,z)
   mesh(slide,new T.BoxGeometry(4,8.5,.44),mat('#5b5550'),0,4.25,0)
   for(let h=0;h<8;h++)mesh(slide,new T.BoxGeometry(4,.06,.49),mat('#191c20'),0,h+.15,0)
   mesh(slide,new T.BoxGeometry(3.1,1,.53),sign('GATE 0'+(i+1),'#400d11'),0,5,0)
   for(let side of [-1,1])box(x+side*2,4,z,.17,8,.73,'!'+tint)
   doors.push({x,z,slide,rect:[x-2,z-.29,x+2,z+.29]});blocks.push(doors[i].rect)
   for(let j=0;j<5;j++){
    let a=13+j*16,b=z+6,side=(i+j)%2?1:-1
    let h=[5.7,7.6,6.3,3.2,7][i]
    box(a,h/2,b+side,6,h,3.3,i===3?tile:metal,true)
    for(let k=-2;k<=2;k++)box(a+k*1.1,h/2,b+side,i===1?.78:.08,h+.07,3.46,i===1?wood:'#182329')
    box(a,h-.36,b+side,6.1,.14,3.52,'!'+tint)
    box(a,4.8,b-side*5.66,4,1,.12,sign(names[i].toUpperCase(),'#122023',tint))
    strip(a,b-side*3,tint)
    if(j>0&&j<4)spots.push({...P(a,b-side*3.6),sector:i})
   }
   for(let k=0;k<16;k++)box(x,.012,z+k*.36,.32,.02,.18,'!'+tint)
  }
  gate(84,1);strip(84,4,'#37ffbb')
 }else{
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
}
for(let [m,b] of batch){
 let g=new T.BufferGeometry();for(let k of ['position','normal','uv'])g.setAttribute(k,new T.Float32BufferAttribute(b[k],k=='uv'?2:3));g.setIndex(b.idx);let solid=new T.Mesh(g,m);solid.receiveShadow=solid.castShadow=!m.isMeshBasicMaterial;scene.add(solid)
}
scenery=scene.children.slice(start);batch.clear()
}
buildMap()
function switchMap(n){
 if(![0,1,2,3].includes(n)||n===stage)return
 stage=n;$('stage').selectedIndex=n
 document.title='After Hours • '+$('stage').selectedOptions[0].text
 try{history.replaceState(null,'','?level='+n)}catch{}
 const keep=new Set([wood,wall,rug,tile,oak,dark,...glows,...Object.values(mats)])
 const materials=new Set()
 for(let root of scenery){
  scene.remove(root)
  root.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.material&&!keep.has(o.material))materials.add(o.material)})
 }
 for(let m of materials){m.map?.dispose();m.dispose()}
 blocks.length=0;doors=[];opened=0;spots=[];rooms=[];exits=[]
 buildMap();rebuild();setupLights()
 player=spawn();enemy=hunter();count=0;time=0;departures={}
 screen('home')
}
function setDoors(n){
 if(opened===n)return
 for(let [i,d] of doors.entries()){
  let ix=blocks.indexOf(d.rect)
  if(i<n&&ix>=0)blocks.splice(ix,1)
  if(i>=n&&ix<0){blocks.push(d.rect);d.slide.position.y=0}
 }
 if(n>opened){tone(92,35,.78,.16,'triangle');tone(420,172,.5,.06)}
 opened=n;repath=0;rebuild()
}
function useDoor(p){
 let d=doors[opened]
 if(!d||count<=opened||dist(p,d)>4)return
 if(isGuest())return sendAll({t:'door',p:localPose()})
 setDoors(opened+1)
}
const ambient=new T.HemisphereLight(0xa5bddf,0x9086aa,.26), lamps=[];scene.add(ambient);
function light(x,y,z,color,power,d){let l=new T.PointLight(color,power,d,1.65);l.position.set(x,y,z);scene.add(l);lamps.push([l,power]);return l}
let flick
function setupLights(){
 for(let [l] of lamps.splice(0,lamps.length-(lamps.length?1:0)))scene.remove(l)
 let saved=lamps.pop()
 flick=light(22,7,37,0xe4ecff,46,12);
light(22,6,23,0xfe4628,34,12);light(22,6,11,0x71a2ff,41,13);light(23,6,51,0xffb96c,58,15);light(33,6,43,0xffd695,56,15);
if(!stage){light(50,6,40,0xffba71,58,26);light(74,6,22,0xffcf91,76,28)}else{lamps.forEach(([l],i)=>{l.position.set(7+18*i,6,i%2?16:54);l.color.set(stage===1?0x58dfff:0xff5522);l.distance=21})}
if(saved)lamps.push(saved)
}
setupLights()
let torch=new T.SpotLight(0xffebca,125,32,.47,.72,1.55);cam.add(torch,torch.target);torch.target.position.z=-1;scene.add(cam);
if(r.shadowMap){
 r.shadowMap.enabled=!touchMode;r.shadowMap.type=T.PCFSoftShadowMap
 torch.castShadow=!touchMode;torch.shadow.mapSize.set(512,512)
 torch.shadow.camera.near=.18;torch.shadow.camera.far=32;torch.shadow.bias=-.00032;torch.shadow.normalBias=.024
}
const dustGeo=new T.BufferGeometry()
dustGeo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1050},(_,i)=>(rand()-.5)*(i%3===1?8:17)),3))
const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffe4bf,size:.021,transparent:true,opacity:.28,depthWrite:false}))
scene.add(dust)
// A rigged, stylized three-dimensional hunter. The apron and shorts cover the body.
let scoreTick
const portrait=new Image(),face=texture(()=>{},512,512)
const monster=new T.Group(),rig=new T.Group();monster.add(rig);scene.add(monster)
const skin=new T.MeshLambertMaterial({color:0xb68772}),apron=new T.MeshLambertMaterial({color:0xd4ccb4}),shorts=new T.MeshLambertMaterial({color:0x2c2529}),strap=new T.MeshLambertMaterial({color:0x84796b})
function mesh(parent,geometry,material,x,y,z){let m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
function segment(parent,a,b,r1,r2,material){let A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A),m=mesh(parent,new T.CylinderGeometry(r2,r1,delta.length(),12),material,...A.clone().add(B).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m}
function joint(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
const torso=mesh(rig,new T.SphereGeometry(1,20,14),skin,0,3.98,0);torso.scale.set(.94,1.35,.56)
const pelvis=mesh(rig,new T.SphereGeometry(1,16,12),shorts,0,2.71,0);pelvis.scale.set(.76,.52,.5)
const bib=mesh(rig,new T.BoxGeometry(1.05,1.52,.09),apron,0,4.12,.54)
const skirt=mesh(rig,new T.BoxGeometry(1.53,1.88,.11),apron,0,2.61,.58)
mesh(rig,new T.BoxGeometry(1.56,.15,.13),strap,0,3.5,.65)
for(let i of [-1,1]){segment(rig,[i*.45,4.84,.49],[i*.24,5.12,.21],.06,.06,strap);mesh(rig,new T.BoxGeometry(.53,.38,.075),apron,i*.38,2.63,.67)}
// Tailored apron panels, shoulder seams and rolled cuffs.
const cloth=new T.MeshLambertMaterial({map:texture(c=>{
 c.fillStyle='#b7ac92';c.fillRect(0,0,256,256)
 for(let i=0;i<256;i++){
  c.fillStyle='rgba(35,24,15,'+(.08+.065*Math.cos(i*.18)+rand()*.025)+')'
  c.fillRect(i,0,1,256)
 }
 for(let i=0;i<85;i++){
  c.fillStyle='rgba(68,36,25,.11)';c.beginPath();c.arc(rand()*256,rand()*256,rand()*5,0,7);c.fill()
 }
}),side:T.DoubleSide})
function panel(w,h,y,top,bottom,depth){
 let g=new T.PlaneGeometry(w,h,24,12),v=g.attributes.position
 for(let i=0;i<v.count;i++){
  let x=v.getX(i)/(w/2),u=.5-v.getY(i)/h
  v.setXYZ(i,x*(top*(1-u)+bottom*u),v.getY(i),-.32*x*x+.025*Math.sin(10*x)*u)
 }
 g.computeVertexNormals()
 return mesh(rig,g,cloth,0,y,depth)
}
bib.visible=skirt.visible=false
const hem=panel(2,1.95,2.55,.82,1.02,.675)
panel(2,1.45,4.15,.62,.86,.59)
mesh(rig,new T.BoxGeometry(.62,.14,.05),strap,0,4.29,.639)
mesh(rig,new T.BoxGeometry(.53,.28,.035),mat(sign('MH2','#501617','#e2ccb1')),0,4.29,.68)
for(let side of [-1,1]){
 segment(rig,[side*.46,4.75,0],[side*1.01,4.63,0],.43,.29,skin)
 let cap=mesh(rig,new T.SphereGeometry(1,12,10),shorts,side*.99,4.62,0);cap.scale.set(.37,.36,.35)
 segment(rig,[side*.51,4.74,.53],[side*.32,5.17,.15],.07,.065,strap)
}
const neck=mesh(rig,new T.CylinderGeometry(.3,.34,.5,12),skin,0,5.08,0)
const head=joint(rig,0,5.82,.035)
const skull=mesh(head,new T.SphereGeometry(1,20,14),skin,0,0,0);skull.scale.set(.64,.83,.6)
const mask=mesh(head,new T.PlaneGeometry(1.97,1.97,18,1),new T.MeshBasicMaterial({map:face,transparent:true,alphaTest:.15,side:T.FrontSide}),0,.02,.58)
// Fit the supplied cutout across the front of the head.
const vertices=mask.geometry.attributes.position
for(let i=0;i<vertices.count;i++)vertices.setZ(i,-.52*vertices.getX(i)**2)
vertices.needsUpdate=true;skull.scale.set(.54,.74,.54)
portrait.onload=()=>{let c=face.image.getContext('2d');c.clearRect(0,0,512,512);let a=Math.min(512/portrait.width,512/portrait.height);c.drawImage(portrait,(512-portrait.width*a)/2,(512-portrait.height*a)/2,portrait.width*a,portrait.height*a);face.needsUpdate=true};portrait.src=portraitURL
const arms=[],legs=[]
for(let i of [-1,1]){
 const arm=joint(rig,i*1.04,4.63,0),elbow=joint(arm,0,-.88,0)
 segment(arm,[0,0,0],[0,-.88,0],.27,.21,skin);mesh(arm,new T.SphereGeometry(.27,12,10),skin,0,-.06,0)
 segment(elbow,[0,0,0],[0,-.88,0],.21,.15,skin);mesh(elbow,new T.SphereGeometry(.21,12,10),skin,0,-.91,.02)
 segment(arm,[0,0,0],[0,-.44,0],.31,.3,shorts)
 segment(elbow,[0,-.67,0],[0,-.8,0],.19,.18,strap)
 for(let f=-1;f<=2;f++)segment(elbow,[f*.077-.04,-1,.05],[f*.083-.05,-1.28+.044*Math.abs(f),.115],.053,.039,skin)
 arms.push({limb:arm,bend:elbow,side:i})
 const leg=joint(rig,i*.42,2.7,0),knee=joint(leg,0,-1.12,0)
 segment(leg,[0,0,0],[0,-1.14,0],.3,.23,skin);segment(leg,[0,-.02,0],[0,-.35,0],.32,.29,shorts)
 segment(knee,[0,0,0],[0,-1.13,0],.23,.16,skin)
 const foot=mesh(knee,new T.SphereGeometry(1,12,10),shorts,0,-1.16,.13);foot.scale.set(.24,.19,.43)
 legs.push({limb:leg,bend:knee,side:i})
}
monster.traverse(o=>{if(o.isMesh&&o!==mask)o.castShadow=true})
const shadeTex=texture(c=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#000000ee');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,256,256)})
let shadow=mesh(scene,new T.PlaneGeometry(3.3,2.4),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),0,0,0)
shadow.rotation.x=-pi/2
let red=light(22,4,31,0xff1609,32,9),stride=0,monsterPace=0,monsterStep=0
let attackStart=0,attackFrom=null,attackCamera=null,travelYaw=0
$('file').onchange=e=>{let file=e.target.files[0];if(!file)return;let img=new Image();img.onload=()=>{let t=texture(c=>{if(file.type!='image/png'){c.beginPath();c.ellipse(128,128,108,127,0,0,7);c.clip()}let s=Math.max(256/img.width,256/img.height);c.drawImage(img,(256-img.width*s)/2,(256-img.height*s)/2,img.width*s,img.height*s)});mask.material.map=t;mask.material.needsUpdate=true;$('photo').textContent='✓ Change face';URL.revokeObjectURL(img.src)};img.onerror=()=>alert('Try a PNG or JPG.');img.src=URL.createObjectURL(file)}
function animateHunter(dt,home,attacking){
 let p=home?(stage?P(5,stage===3?59:stage===2?58.8:57.6):P(22.55,39.1)):enemy
 let t=attacking?Math.min(1,(clock-attackStart)/.68):0
 let faceTarget=home?cam.position:player
 if(attacking&&attackFrom&&attackCamera){
  let q=Math.min(1,t*1.25),ease=q*q*(3-2*q)
  p=P(attackFrom.x+(attackCamera.x-attackFrom.x)*ease,attackFrom.z+(attackCamera.z-attackFrom.z)*ease)
  let dx=attackCamera.x-attackFrom.x,dz=attackCamera.z-attackFrom.z,d=Math.hypot(dx,dz)||1
  p.x-=dx/d*1.12*ease;p.z-=dz/d*1.12*ease
  faceTarget=attackCamera
 }
 let pace=home?.06:Math.min(1.65,monsterPace/4.5)
 if(attacking)pace=1.5
 stride+=dt*(home?4:5+pace*4)*(pace>.06?1:0)
 monster.position.set(p.x,level(p.x,p.z)+Math.abs(Math.sin(stride))*.15*pace+(attacking?Math.sin(t*pi)*.85:0),p.z)
 let facing=home||attacking||!monsterPace?Math.atan2(faceTarget.x-p.x,faceTarget.z-p.z):travelYaw;let turn=Math.atan2(Math.sin(facing-monster.rotation.y),Math.cos(facing-monster.rotation.y));monster.rotation.y+=turn*Math.min(1,dt*14)
 rig.rotation.x=attacking?-.32*Math.sin(t*pi/2):pace>.1?-.08*pace:0
 rig.rotation.z=attacking?0:Math.sin(stride)*.025*pace
 head.rotation.y=home?0:Math.max(-.62,Math.min(.62,Math.atan2(Math.sin(Math.atan2(faceTarget.x-p.x,faceTarget.z-p.z)-monster.rotation.y),Math.cos(Math.atan2(faceTarget.x-p.x,faceTarget.z-p.z)-monster.rotation.y))))
 head.rotation.z=.085*Math.sin(clock*.84)+(home?-.12:0)
 head.rotation.x=attacking?.12:Math.sin(stride*.5)*.035
 hem.rotation.x=attacking?-.17:-.06*Math.abs(Math.sin(stride))*pace
 for(let {limb,bend,side} of legs){let wave=Math.sin(stride+ (side===1?pi:0));limb.rotation.x=attacking?-.3:wave*.57*pace;bend.rotation.x=attacking?.45:Math.max(0,-wave)*.52*pace}
 for(let {limb,bend,side} of arms){let wave=Math.sin(stride+(side===1?0:pi));limb.rotation.x=attacking?-1.62*t:wave*.53*pace;limb.rotation.z=side*(attacking?-.48:.13);bend.rotation.x=attacking?-.48:-(.14+.35*Math.max(0,wave))*pace}
 let low=home||attacking?0:crawl
 rig.position.z=-3.84*low
 rig.rotation.x+=low*(1.33-rig.rotation.x);head.rotation.x-=low*1.28
 rig.position.y=low*1.02
 // Keep weight over the planted forearm and draw the opposite knee forward.
 if(low){
  for(let {limb,bend,side} of arms){
   let wave=side*Math.sin(stride)
   limb.rotation.x+=low*(-1.31-.6*wave-limb.rotation.x)
   bend.rotation.x+=low*(-.36-.3*wave-bend.rotation.x)
   limb.rotation.z=side*.18
  }
  for(let {limb,bend,side} of legs){
   limb.rotation.x+=low*(-.68+side*.51*Math.sin(stride)-limb.rotation.x)
   bend.rotation.x+=low*(.94-bend.rotation.x)
  }
 }
 mask.material.color.set(home||attacking?0xffffff:stun>0?0x71caff:flash&&dist(cam.position,p)<14?0xc3b8b3:0x6b6463)
 shadow.visible=home||diff!==3;shadow.position.set(p.x,level(p.x,p.z)+.048,p.z);red.position.set(p.x,monster.position.y+4.4,p.z);monster.visible=red.visible=home||diff!=3||attacking
}
const gold=mat('!#ffcf51'),keys=Array.from({length:5},()=>{
 let group=new T.Group();scene.add(group);
 for(let [g,x,y] of [[new T.TorusGeometry(.33,.081,8,20),0,.46],[new T.BoxGeometry(.15,1,.15),0,-.32],[new T.BoxGeometry(.37,.16,.15),.13,-.74],[new T.BoxGeometry(.31,.13,.15),.1,-.45]]){
 let o=new T.Mesh(g,gold);o.position.set(x,y,0);group.add(o)}
 let aura=halo(0,0,0,glows[1],3);group.add(aura);group.rotation.z=-.49;return group
});
const clear=(x,z,R=.58)=>!blocks.some(([a,b,c,d])=>x>a-R&&x<c+R&&z>b-R&&z<d+R);
function move(p,x,z){if(clear(p.x+x,p.z))p.x+=x;if(clear(p.x,p.z+z))p.z+=z}
const W=182,N=W*140,grid=Array.from({length:N},(_,i)=>P(i%W/2,Math.floor(i/W)/2));let walk,neighbors;function rebuild(){walk=grid.map(p=>clear(p.x,p.z,.54));neighbors=grid.map((p,i)=>[-W,W,1,-1,W+1,W-1,-W+1,-W-1].filter(j=>walk[i+j]&&(Math.abs(j)==1||Math.abs(j)==W||walk[i+Math.sign(j)*W]&&walk[i+j-Math.sign(j)*W])).map(j=>i+j));
}
rebuild()
function cell(p){
 let i=Math.round(p.z*2)*W+Math.round(p.x*2);return walk[i]?i:neighbors[i][0]??i
}
function route(from,to){
 let a=cell(from),b=cell(to),prev=new Int32Array(N),q=[a];prev[a]=-1;
 for(let k=0;k<q.length;k++){let i=q[k];if(i==b)break;for(let j of neighbors[i])if(!prev[j]){prev[j]=i;q.push(j)}}
 let path=[];if(prev[b])for(let i=b;i!=a;i=prev[i])path.push(grid[i]);return path.reverse()
}
let stun=0;let state='home',player=spawn(),enemy=hunter(),yaw=stage?0:pi/2,pitch=0,held={},time=0,count=0,energy=1,exhausted=false,flash=true,diff=1,path=[],repath=0,clock=0,bob=0,eye=5.35,near=null,ctx,beat=0,step=0;
function tone(hz,end,duration,gain,type='sine',pan=0){
 if(!ctx)return;let o=ctx.createOscillator(),v=ctx.createGain(),a=ctx.currentTime,l=ctx.createStereoPanner();l.pan.value=pan;o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,a+duration);v.gain.setValueAtTime(.001,a);v.gain.exponentialRampToValueAtTime(gain,a+.012);v.gain.exponentialRampToValueAtTime(.0001,a+duration);o.connect(v).connect(l).connect(bus);o.start();o.stop(a+duration)
}
// Shared roster from players.js; added recordings remain on this device for the session.
const playerVoices=new Map(),voiceMenu=$('playerVoice')
function addVoice(name,url){let id='voice-'+playerVoices.size;playerVoices.set(id,{name,url});let option=document.createElement('option');option.value=id;option.textContent='Player · '+name;voiceMenu.append(option);return id}
for(let v of (window.MH2_PLAYERS||[]))if(v.name&&v.audio)addVoice(v.name,v.audio)
$('voiceFiles').onchange=e=>{let last='';for(let f of e.target.files){let name=f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');last=addVoice(name,URL.createObjectURL(f))}if(last){voiceMenu.value=last;$('voiceStatus').textContent='Recordings ready on this device (this session).'}e.target.value=''}
let noiseBuffer
function footfall(power,pan,soft=false){
 if(!ctx||power<.002)return
 if(!noiseBuffer){noiseBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.22),ctx.sampleRate);let d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(rand()*2-1)*Math.exp(-i/d.length*7)}
 let t=ctx.currentTime,n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner()
 n.buffer=noiseBuffer;f.type='lowpass';f.frequency.value=soft?290:620;g.gain.value=power;p.pan.value=pan;n.connect(f).connect(g).connect(p).connect(bus);n.start()
 tone(76+rand()*15,34,.13,Math.max(.002,power*.42),'sine',pan)
}
function defaultScream(){
 if(!ctx)return
 let t=ctx.currentTime,n=ctx.createBufferSource(),d=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.9),ctx.sampleRate),arr=d.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=rand()*2-1
 n.buffer=d;let f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='bandpass';f.Q.value=2.1;f.frequency.setValueAtTime(1150,t);f.frequency.exponentialRampToValueAtTime(490,t+.82);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.33,t+.065);g.gain.exponentialRampToValueAtTime(.0001,t+.9);n.connect(f).connect(g).connect(bus);n.start()
 tone(490,190,.77,.14,'triangle');tone(755,226,.55,.075,'triangle')
}
let dyingVoice=null
function playDeath(){let v=playerVoices.get(voiceMenu.value);if(!v||!ctx){defaultScream();return}
 try{let a=new Audio(v.url);dyingVoice=a;let src=ctx.createMediaElementSource(a);src.connect(bus);a.onerror=()=>{if(state==='shock')defaultScream()};a.play().catch(()=>{if(state==='shock')defaultScream()});setTimeout(()=>{if(dyingVoice===a){a.pause();dyingVoice=null}},3000)}catch{defaultScream()}
}
let stats={};try{stats=JSON.parse(localStorage.afterhours||'{}')}catch{}
function record(){
 $('record').textContent='Deaths '+(stats.deaths||0)+' · Best '+(stats[(team()?'crew:':'')+stage+':'+$('mode').value]||'—');
 try{localStorage.afterhours=JSON.stringify(stats)}catch{}
}
$('mode').onchange=()=>{record();if(net.role==='host')broadcastLobby()};
function screen(s){
 pad.reset?.();state=s;wheel=full=false;$('classCard').hidden=s==='pause';$('outfits').hidden=s==='pause';$('hotkeys').hidden=s==='pause';scoreTick?.();held={};let active=s=='play';$('menu').hidden=active||s=='shock';$('hud').hidden=$('touch').hidden=!active;$('map').hidden=true;$('jump').hidden=s!='shock';
 turnLeft=turnUp=pendingX=pendingY=quickTurn=0;crewUI();if(active){if(dyingVoice){dyingVoice.pause();dyingVoice=null}return;}
 if(s==='shock'){if(document.pointerLockElement)document.exitPointerLock();return;}
 if(s!=='dead'&&dyingVoice){dyingVoice.pause();dyingVoice=null}
 if(document.pointerLockElement)document.exitPointerLock();
 $('levels').hidden=$('options').hidden=$('players').hidden=$('voiceStatus').hidden=s=='pause';$('reset').hidden=s!='pause';
 $('title').innerHTML=({home:'AFTER<br><span>HOURS</span>',pause:'RUN<br><span>PAUSED</span>',dead:'CAUGHT',win:'YOU<br><span>ESCAPED</span>'})[s]||'';
 $('go').innerHTML=(s=='pause'?'RESUME':s=='home'?'START RUN':'PLAY AGAIN')+' <span>⟶</span>';
 $('desc').innerHTML=s=='home'?(stage===3?'Unlock five gates. Power the sector 2 relay.<br>Get everyone to the north exit.':'Find five keys and restore power at the relay.<br>Everyone must make it out.'):(count+' / 5 keys &nbsp; · &nbsp; '+time.toFixed(1)+' seconds<br>'+(s=='pause'?(net.live?'Crew paused. Any player can resume.':'Tab opens the floor plan. V opens gear.'):s=='win'?'You made it out. Try another level.':'Listen for breathing. Aim low when he crawls.'));record()
}
$('reset').onclick=()=>{if(isGuest())leaveRoom();else endCrew('home')};
function audioReady(){
 if(!ctx&&window.AudioContext)ctx=new AudioContext();ctx?.resume();if(ctx&&!bus){bus=ctx.createGain();bus.connect(ctx.destination);volume()}if(ctx&&!scoreTick)scoreTick=startScore(ctx,bus);

}
function lockLook(){
 if(!touchMode&&$('inputMode').value!=='keys')r.domElement.requestPointerLock?.()?.catch(()=>{})
}
$('go').onclick=()=>{
 audioReady()
 if(state==='pause'){resumeCrew();lockLook();return}
 if(isGuest()||net.role==='host'&&!net.peers.size)return
 beginRun(true)
}
function beginRun(user){
 nextOutage=9+rand()*7;outage=-5;nextHiss=6;diff=$('mode').selectedIndex;player=spawn();enemy=hunter();yaw=stage===3?-pi/2:stage?0:pi/2;pitch=-.065;eye=5.35;stun=time=count=beat=step=bob=repath=0;energy=1;exhausted=false;flash=true;path=[];monsterPace=monsterStep=stride=0;attackFrom=null;attackCamera=null;
 resetShift();let pool=spots.slice();keys.forEach((k,i)=>{let group=pool.filter(p=>stage===3?p.sector===i:i>1||((p.x>45)===(i===0))),p=group[Math.floor(rand()*group.length)];pool.splice(pool.indexOf(p),1);k.position.set(p.x,level(p.x,p.z)+3,p.z);k.visible=true});

 near=null;screen('play');startCrew()
 if(user)lockLook()
}
function action(k){
 if(state!='play')return;
 if(busy(net.id)&&k!=='KeyB')return taskKey(busy(net.id),k)
 if(k=='KeyB'){$('music').checked=!$('music').checked;scoreTick?.()}

 if(k==='KeyQ')quickTurn=pi
 if(k==='KeyX'){pitch=0;pendingY=turnUp=0}
 if(k==='Escape')pauseCrew()
 if(k==='KeyM'){mini=!mini;full=false}
 if(k==='Tab'){full=!full;wheel=false}
 if(escaped())return
 if(k==='KeyR')return reloadKey()
 if(k==='KeyG')dancing=!dancing
 if(k==='KeyV'){if(wheel)selectGear(highlight);else{wheel=true;highlight=gear;wx=wy=0;full=false;pendingX=pendingY=0}}
 if(/^Digit[1-4]$/.test(k))selectGear(+k[5]-1)
 if(wheel&&k.startsWith('Arrow'))highlight=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k)
 if(k==='Space'||k==='Enter')useGear()
 if(k=='KeyF'){flash=!flash;tone(170,60,.08,.08)}
 if(k==='KeyE'){if(near)takeKey(player,keys.indexOf(near));else if(nearSite)work(nearSite,'open');else useDoor(player)}
}
const inputMode=$('inputMode')
try{inputMode.value=localStorage.getItem('afterhours.input')||'pad'}catch{}
function selectInput(){
 $('tip').textContent=({pad:'Swipe to look. Two-finger scrolling also turns. Arrow keys work while moving. Q turns 180°. X centers your view.',mouse:'Move to look. Click the game to capture the cursor. Q turns around. X levels your view.',keys:'Use WASD to move and all four arrows to look. Tap Q for a half turn or X to level your view.'})[inputMode.value]
 try{localStorage.setItem('afterhours.input',inputMode.value)}catch{}
}
inputMode.onchange=selectInput;selectInput()
$('prefs').onclick=()=>$('controls').showModal()
document.querySelectorAll('.done').forEach(b=>b.onclick=()=>b.closest('dialog').close())
let pendingX=0,pendingY=0,turnLeft=0,turnUp=0,quickTurn=0
function steer(dt,down){
 if(wheel){
  for(let [j,k] of ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].entries())if(down(k))highlight=j
  return
 }
 let ease=1-Math.exp(-17*dt),amount=Math.min(quickTurn,dt*13)
 quickTurn-=amount
 turnLeft+=(down('ArrowLeft')-down('ArrowRight')-turnLeft)*ease
 turnUp+=(down('ArrowUp')-down('ArrowDown')-turnUp)*ease
 let rate=dt*Math.sqrt(sensitivity)
 yaw+=turnLeft*rate*2.65+amount
 pitch=Math.max(-1.28,Math.min(1.28,pitch+turnUp*rate*1.65))
 look(pendingX*ease,pendingY*ease)
 pendingX*=1-ease;pendingY*=1-ease
}
onkeydown=e=>{if(state!='play')return;e.preventDefault();if(!busy(net.id))held[e.code]=true;if(!e.repeat)action(e.code)};
onkeyup=e=>delete held[e.code];onblur=()=>{pad.reset?.();held={};if(state=='play'&&!net.live)pauseCrew()};
document.onpointerlockchange=()=>{if(state=='play'&&!document.pointerLockElement&&document.hasFocus()&&!busy(net.id))pauseCrew()};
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
function audioBearing(d){
 let {x,z}=cam.position,angle=cam.rotation.y
 return ((enemy.x-x)*Math.cos(angle)-(enemy.z-z)*Math.sin(angle))/(d||1)
}
function atmosphere(home){
 let hunting=state=='play'&&diff!=3, d=dist(enemy,cam.position)
 let fear=hunting&&stun<=0?Math.max(0,1-d/24):0
 if(hunting&&!isGuest()&&time>nextOutage){
  outage=time;nextOutage=time+10+rand()*12
  tone(154,31,.48,.09,'triangle')
 }
 if(fear>.2&&time>nextHiss){
  let side=audioBearing(d)
  whisper(Math.max(-1,Math.min(1,side)),.11+fear*.24);nextHiss=time+3+rand()*4
 }
 if(fear>.38&&time>nextVoice){
  let pan=audioBearing(d)
  pant(Math.max(-1,Math.min(1,pan)),fear)
 }
 let t=time-outage,loss=hunting&&t<2.5?Math.min(1,t*5,(2.5-t)*1.3):0
 let pulse=.5+.5*Math.sin(clock*8)
 let power=(home?.54:diff===3?.85:.39)*(1-.9*loss)*(1-.45*fear)
 for(let [lamp,base] of lamps)if(lamp!==red)lamp.intensity=base*power
 flick.intensity*=.82+.12*Math.sin(clock*3.2)+.06*Math.sin(clock*8)
 ambient.intensity=home?.26:diff===3?.85:.26-.12*loss
 scene.fog.density=home?.048:diff===3?.032:.052+.019*fear
 red.intensity=home?18:stun>0?3:.42+fear*.57
 $('dread').style.opacity=fear*(.46+pulse*.48)
 if(hunting&&flash&&stun<=0)torch.intensity*=1-.22*fear*pulse
}
onmousemove=e=>{
 if(touchMode)return
 if(busy(net.id))return
 if(wheel){
  if(document.pointerLockElement)wheelMotion(e.movementX,e.movementY)
  else{wx=wy=0;wheelMotion(e.clientX-innerWidth/2,e.clientY-innerHeight/2)}
  return
 }
 if(state!=='play'||inputMode.value==='keys'||(!document.pointerLockElement&&!e.buttons))return
 if(inputMode.value==='mouse')look(e.movementX,e.movementY)
 else{pendingX+=Math.max(-190,Math.min(190,e.movementX))*1.45;pendingY+=Math.max(-160,Math.min(160,e.movementY))*.95}
}
window.addEventListener('wheel',e=>{
 if(busy(net.id))return
 if(wheel){e.preventDefault();wheelMotion(e.deltaX,e.deltaY);return}
 if(state!=='play'||inputMode.value!=='pad')return
 e.preventDefault()
 let m=e.deltaMode?20:1
 pendingX+=Math.max(-120,Math.min(120,e.deltaX*m))
 pendingY+=Math.max(-100,Math.min(100,e.deltaY*m))*.7
},{passive:false})
r.domElement.onclick=e=>{
 if(touchMode||state!=='play'||busy(net.id)||e.pointerType==='touch')return
 if(!document.pointerLockElement&&inputMode.value!=='keys'&&!wheel){lockLook();return}
 useGear()
}
document.querySelectorAll('[data-k]').forEach(b=>{let k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[k]=true;action(k)};b.onpointerup=b.onpointercancel=()=>delete held[k]});
let mapTime=-1,lastFull=false
function drawMap(){
 if(clock-mapTime<.044&&lastFull===full)return
 lastFull=full;mapTime=clock
 let c=$('map').getContext('2d'),zoom=full?10:19
 let focus=escaped()&&watching>=0?cam.position:player
 let left=full?5:Math.min(6,Math.max(904-90*zoom,455-focus.x*zoom))
 let top=full?5:Math.min(6,Math.max(694-69*zoom,350-focus.z*zoom))
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#0a1014';c.fillRect(0,0,910,700)
 c.setTransform(zoom,0,0,zoom,left,top)
 c.fillStyle='#242426';c.fillRect(0,0,90,69)
 c.fillStyle='#b49c81';for(let [a,b,x,z]of blocks)c.fillRect(a,b,Math.max(.37,x-a),Math.max(.37,z-b))
 c.letterSpacing='0px';c.font='bold 1.32px monospace';c.textAlign='center'
 if(full)for(let [n,a,b,x,z]of rooms){
  if(stage!==3)c.fillText(n,(a+x)/2,(b+z)/2-1.3)
  else{c.fillStyle='#d9d1bc';c.fillText(n.toUpperCase(),37,(b+z)/2+.55)}
 }
 if(stage===3&&opened<5){
  let gate=doors[opened];c.fillStyle='#0d1013';c.fillRect(0,0,90,gate.z-.34)
  c.fillStyle='#192026'
  for(let i=1;i<90;i+=2)c.fillRect(i,0,.047,gate.z-.5)
  for(let z=1;z<gate.z-.5;z+=2)c.fillRect(0,z,90,.047)
  for(let j=opened+1;j<=5;j++){
   let y=63-j*12;c.fillStyle='#353c40';c.fillRect(1,y+5.7,88,.08)
   c.fillStyle='#859293';c.fillText(j===5?'NORTH EXIT    /    SEALED':'0'+(j+1)+'    '+rooms[j][0].toUpperCase()+'    /    SEALED',45,y+.48)
  }
  c.fillStyle='#ff9866';c.fillRect(gate.x-2,gate.z-.4,4,.8);c.fillText('GATE '+(opened+1),gate.x,gate.z-1)
 }else{
  c.fillStyle='#72ffb8';for(let p of exits)c.fillText('EXIT',p.x,Math.max(1.6,p.z))
 }
 function dot(p,color){c.fillStyle=color;c.beginPath();c.arc(p.x,p.z,full?.84:1.04,0,7);c.fill()}
 markSites(c)
 if(diff!=3&&radar())dot(enemy,'#ff3631')
 if(net.live)for(let [i,a] of Object.entries(net.actors))if(+i!==net.id&&departures[i]==null)dot(a,colors[i])
 if(!escaped()){dot(player,'white');c.translate(player.x,player.z);c.rotate(-yaw);c.fillStyle='white';c.fillRect(-.23,-2.3,.46,2.3)}
}
function play(dt){
 time+=dt;if(!isGuest())stun-=dt;let working=busy(net.id);runSystems();let down=k=>+!!held[k] * +!escaped() * +!working,f=down('KeyW')-down('KeyS'),u=down('KeyD')-down('KeyA'),crouch=held.KeyC||held.ControlLeft
 if(touchMode&&!working&&!escaped()&&!full&&!wheel){f+=pad.z;u+=pad.x}
 let h=Math.hypot(f,u),run=h&&!crouch&&(held.ShiftLeft||held.ShiftRight||pad.sprint)&&!exhausted;
 if(h)dancing=false
 if(!escaped()&&!working)steer(dt,down);
 let s=Math.sin(yaw),c=Math.cos(yaw),v=dt*(run?14:crouch?4:8)/Math.max(h,1);
 move(player,(u*c-f*s)*v,(-f*c-u*s)*v);
 energy=Math.max(0,Math.min(1,energy+dt*(run?-.24:.145)));if(!energy)exhausted=true;if(energy>.29)exhausted=false;
 $('bar').style.width=energy*100+'%';$('bar').style.background=exhausted?'red':'#ffe3a8';
 if(h){bob+=dt*(run?15:10);if(time>step){footfall(crouch?.025:run?.17:.09,Math.sin(bob)*.2,!stage&&player.x<44);step=time+(run?.26:.43)}}
 eye+=(level(player.x,player.z)+(crouch?3.3:5.35)-eye)*Math.min(1,dt*13);
 cam.position.set(player.x,eye+.055*Math.sin(bob),player.z);cam.rotation.set(pitch,yaw,0);torch.intensity=stun>2.32?650:flash?125:0;
 if(progressExit())return
 near=keys.find((k,i)=>(stage!==3||i===opened)&&canTake(player,k))
 nearSite=stations.find(s=>s.step<4&&reachable(player,s))
 let exit=dist(player,nearestExit(player))<2.75,door=doors[opened],safe=escaped(),d=dist(player,enemy)
 $('prompt').textContent=safe?(watching>=0?'Safe  /  Watching P'+(watching+1):'Leaving…'):near?'[ E ] Take key':nearSite?(nearSite.owner!=null?'P'+(nearSite.owner+1)+' at work':nearSite.type==='case'?'[ E ] Supply case • +2 rounds':'[ E ] Restore exit power'):door&&dist(player,door)<4?(count>opened?'[ E ] Open gate '+(opened+1):'Find the sector key'):exit&&!unlocked()?(!powered()?'Locked • Repair the relay':'Locked • Find all keys'):touchMode?(time<5?'Drag to look • Push stick to edge to run':''):time<6&&isGuest()&&inputMode.value!=='keys'&&!document.pointerLockElement?'Click for look • Arrows to turn':time<5?'3 + Space   /   Class ability     •     Tab   /   Map':''
 if(touchMode)$('prompt').textContent=$('prompt').textContent.replace('[ E ]','Use ·')
 if(working)$('prompt').textContent=''
 else if(!touchMode&&!safe&&!document.pointerLockElement&&inputMode.value!=='keys'&&!matchMedia('(pointer:coarse)').matches&&!$('prompt').textContent)$('prompt').textContent='Click to resume mouse look'
 let goal=stage===3&&opened<5?'Sector 0'+(opened+1)+'  /  '+(count>opened?'Open gate':'Find key'):'Keys  '+count+' / 5'
 $('goal').textContent=(unlocked()?'Reach an exit':goal+(powered()?'  •  Power on':'  •  Repair relay'))+(net.live?'  ·  P'+(net.id+1)+'  ·  '+outCount()+'/'+rosterSize()+' out':'')
 $('stats').innerHTML=time.toFixed(1)+' s  ·  '+(['Easy','Normal','Hard','Explore'][diff])+(diff===3?'':'  /  '+(stun>0?'Stunned':huntMode))
 $('map').hidden=!full&&!mini;$('map').className=full?'full':'mini'
 if(!$('map').hidden)drawMap()
 if(!isGuest())monsterPace=0;
 if(diff!=3&&stun<=0&&time>[12,8,4][diff]){
 if(!isGuest()){
 let before=P(enemy.x,enemy.z);
 if((repath-=dt)<=0){path=huntPath();repath=.25}
 let speed=huntSpeed(dt)
 while(speed>0&&path.length){let t=path[0],l=dist(t,enemy);if(l<=speed){enemy=P(t.x,t.z);speed-=l;path.shift()}else{enemy.x+=(t.x-enemy.x)*speed/l;enemy.z+=(t.z-enemy.z)*speed/l;break}}
 monsterPace=dist(enemy,before)/Math.max(dt,.001);if(monsterPace>.15)travelYaw=Math.atan2(enemy.x-before.x,enemy.z-before.z);d=dist(player,enemy);
 }
 d=dist(cam.position,enemy)
 if(monsterPace>.15&&time>monsterStep){
  let pan=Math.max(-1,Math.min(1,audioBearing(d))),occluded=![.25,.5,.75].every(t=>clear(player.x+(enemy.x-player.x)*t,player.z+(enemy.z-player.z)*t,.13))
  let power=.34*Math.pow(Math.max(0,1-d/35),2)*(occluded?.4:1)
  footfall(power,pan,occluded);monsterStep=time+Math.max(.21,.57-monsterPace*.042)
 }
 if(d<23&&time>beat){let pan=audioBearing(d);tone(90,30,.23,.28*(1-d/23),'sine',Math.max(-1,Math.min(1,pan)));beat=time+.24+d*.032}
 if(!isGuest())for(let [id,a] of Object.entries(runners())){
  if(dist(a,enemy)<1.85&&unobstructed(a,enemy)){endCrew('dead',+id);return}
 }
 }
}
function resize(){pad.reset?.();r.setPixelRatio(Math.min(devicePixelRatio,touchMode?Math.min(1.5,1280/Math.max(innerWidth,innerHeight)):1.35));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize();
let prev=performance.now();
function frame(now){
 // Substep motion to keep the mission clock accurate on slower displays without tunneling.
 let elapsed=Math.max(0,Math.min(.5,(now-prev)/1000)),dt=Math.min(.05,elapsed);prev=now;clock+=elapsed;
 let attacking=state==='shock',home=state!='play'&&state!='pause'&&!attacking;
 if(state=='play'){
  let n=Math.max(1,Math.ceil(elapsed/.05))
  for(let j=0;j<n&&state==='play';j++)play(elapsed/n)
  for(let i=0;i<opened;i++)doors[i].slide.position.y=Math.min(8.6,doors[i].slide.position.y+elapsed*16)
 }
 if(home){
 cam.position.set(stage?5:22.45,4.7,stage?65:46.5);cam.rotation.set(-.09,.018*Math.sin(clock*.37),0);torch.intensity=33;
 // Put the hunter between the two menu columns on landscape phones.
 const shift=touchMode&&innerWidth>innerHeight?(Math.min(355,innerWidth*.52)-innerWidth*.29)/2:-innerWidth*.189
 cam.setViewOffset(innerWidth,innerHeight,shift,0,innerWidth,innerHeight)
 }else if(cam.view?.enabled)cam.clearViewOffset();
 if(attacking&&attackCamera){
  let t=Math.max(0,clock-attackStart),impact=Math.min(1,t/.24)
  let dx=attackFrom.x-attackCamera.x,dz=attackFrom.z-attackCamera.z,targetYaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw))
  cam.rotation.set(-.06+Math.sin(t*25)*.045,yaw+delta*impact,Math.sin(t*22)*.055*impact)
  torch.intensity=170;$('jump').style.opacity=.25+.65*Math.min(1,t/.68)
  if(t>1.25){screen('dead');requestAnimationFrame(frame);return}
 }
 dust.visible=home||flash;dust.position.set(cam.position.x,cam.position.y+.45*Math.sin(clock*.31),cam.position.z);dust.rotation.y=clock*.017
 stationUI();showGear(dt,dist(player,enemy));if(state==='play')pad.update?.();renderCrew(dt);animateHunter(dt,home,attacking);
 keys.forEach((k,i)=>{if(home)k.visible=false;k.rotation.y=clock*1.8+i;k.position.y=level(k.position.x,k.position.z)+3.3+.2*Math.sin(clock*3+i)});
 atmosphere(home);
 r.render(scene,cam);requestAnimationFrame(frame)
}
window.addEventListener("load",()=>{screen("home");requestAnimationFrame(frame)})
if(location.protocol=='file:'||document.documentElement?.dataset.local)document.getElementById('download').hidden=true



// Equipment, exits and pursuit. The host owns the world clock and decisions.
let departures={},dancing=false,crawl=0,crawlUntil=0,nextCrawl=0,nextVoice=0,roam=null,roamUntil=0,alertUntil=0,lure=null,shots={},gear=0,wheel=false,highlight=0,mini=true,full=false,seenShot=-1,beep=0,watching=-1
const gearNames=['Taser','Torch','Ability']
const nearestExit=a=>exits.reduce((e,p)=>dist(p,a)<dist(e,a)?p:e)
const escaped=()=>departures[net.id]!=null
const unlocked=()=>powered()&&count===5&&(stage!==3||opened===5)
const rosterSize=()=>net.live?Object.keys(net.actors).length:1
const outCount=()=>Object.keys(departures).length
function resetShift(){
 mapTime=-1;setDoors(0);dancing=wheel=full=false;departures={};shots={};lure=roam=null;resetSystems();nextRing=0
 nextCrawl=9+rand()*8;nextVoice=4;alertUntil=roamUntil=crawl=crawlUntil=gear=beep=0;seenShot=watching=-1
 $('veil').style.opacity=0;$('wheel').hidden=true
}
function progressExit(){
 if(!unlocked())return false
 if(!isGuest()){
  for(let [id,p] of Object.entries(runners())){
   if(dist(p,nearestExit(p))<2.75){departures[id]=time;repath=0;path=[]}
  }
  if(outCount()===rosterSize()&&time-Math.max(...Object.values(departures))>1.55){endCrew('win');return true}
 }
 if(!escaped())return false
 dancing=wheel=false
 let elapsed=time-departures[net.id],exit=nearestExit(player),k=Math.min(1,elapsed/1.4)
 if(watching===-1){tone(180,750,1.15,.12);footfall(.26,0);watching=-2}
 let next=Object.entries(runners())[0]
 if(k<1||!next){
  cam.position.lerp(new T.Vector3(exit.x,eye-2.7*k,exit.z),k)
  cam.rotation.x-=.23*k;cam.rotation.z=.05*Math.sin(k*pi)
  $('veil').style.opacity=k*k
 }else{
  let [id,a]=next;watching=+id
  cam.position.set(a.x,level(a.x,a.z)+(a.c?3.3:5.35),a.z)
  cam.rotation.set(a.pitch||0,a.y,0);torch.intensity=125
  $('veil').style.opacity=Math.max(0,1-(elapsed-1.4)*3)
 }
 return false
}
function huntSpeed(dt){
 if(time>nextCrawl){crawlUntil=time+3.3+rand()*3;nextCrawl=crawlUntil+7+rand()*12}
 crawl+=((time<crawlUntil?1:0)-crawl)*Math.min(1,dt*5)
 let d=Math.min(...Object.values(runners()).map(p=>dist(enemy,p)))
 let rush=Math.max(0,1-d/24)
 return dt*([3.9,5.3,6.8][diff]+count*.27+4.4*rush)*(1-.13*crawl)*(time> alertUntil&&d>24?.83:1)
}
function pant(pan,fear){
 if(!ctx)return
 let t=ctx.currentTime,yell=rand()<.28,gain=.1+fear*.23
 for(let i=0;i<2;i++){
  let start=t+i*(yell?.055:.55),len=yell?1.07:i?.86:.48
  let src=ctx.createBufferSource(),buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),data=buf.getChannelData(0)
  let phase=0
  for(let j=0;j<data.length;j++){
   let x=j/ctx.sampleRate
   phase+=2*pi*(104+i*6+59*Math.sin(x*4.6)+6*Math.sin(x*67))/ctx.sampleRate
   data[j]=yell?.43*Math.tanh(Math.sin(phase)*6)+.17*(rand()-.5):rand()*2-1
  }
  src.buffer=buf
  let f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner()
  p.pan.value=pan;f.type='bandpass';f.Q.value=yell?2:.85
  f.frequency.setValueAtTime(yell?610+i*580:i?1030:440,start)
  f.frequency.linearRampToValueAtTime(yell?340+i*430:i?275:1260,start+len)
  g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(gain,start+len*(yell?.09:.36));g.gain.exponentialRampToValueAtTime(.001,start+len)
  src.connect(f).connect(g).connect(p).connect(bus);src.start(start)
 }
 nextVoice=time+(yell?4:2)+rand()*3
}
function shoot(p,id){
 let k=kits[id]
 if(!k||k.reload||busy(id))return
 if(!k.loaded||!k.ammo){if(net.id===id)tell(k.ammo?(touchMode?'Tap reload':'R to reload'):'Empty • Find a supply case');return}
 if(isGuest())return sendAll({t:'shot',p})
 // Test the animated limbs and head against the nearest solid surface on the same ray.
 let start=new T.Vector3(p.x,id===net.id?cam.position.y:level(p.x,p.z)+(p.c?3.3:5.35),p.z)
 let dir=new T.Vector3(0,0,-1).applyEuler(new T.Euler(p.pitch,p.y,0,'YXZ'))
 let ray=new T.Raycaster(start,dir,0,23)
 monster.updateMatrixWorld(true);scenery.forEach(o=>o.updateMatrixWorld(true))
 let hit=diff===3?null:ray.intersectObject(monster,true)[0]
 let walls=ray.intersectObjects(scenery.filter(o=>!o.isSprite),true)[0]
 let success=!!hit&&hit.distance<(walls?.distance??Infinity)
 k.ammo--;k.loaded=false
 shots[id]={at:time,hit:success,length:success?hit.distance:Math.min(23,walls?.distance??23)}
 if(success){stun=k.boost?6:3.1;loseHunter(stun+4.5);tone(1240,60,.51,.13,'triangle')}
 else noiseAt(p,35)
 k.boost=false
}
function useGear(){
 if(wheel){selectGear(highlight);return}
 if(full||escaped()||busy(net.id))return
 if(gear===0)shoot(localPose(),net.id)
 if(gear===1)action('KeyF')
 if(gear===2)ability(localPose(),net.id)
}
let wx=0,wy=0
function selectGear(i){
 wheel=false
 if(i===3)return reloadKey()
 if(myKit()?.reload&&i!==0)return tell('Reloading')
 gear=i;tone(295,155,.08,.05,'triangle')
}
function wheelMotion(dx,dy){
 wx+=dx;wy+=dy
 if(Math.hypot(wx,wy)<6)return
 highlight=(Math.round(Math.atan2(wx,-wy)*2/pi)+4)%4
 let r=Math.max(1,Math.hypot(wx,wy)/60);wx/=r;wy/=r
}
const equipment=gearNames.map(()=>joint(cam,.244,-.195,-.435))
function part(i,x,y,z,w,h,d,color){
 let m=mesh(equipment[i],new T.BoxGeometry(w,h,d),mat('!'+color),x,y,z)
 return m
}
for(let i=0;i<3;i++){
 equipment[i].visible=false;equipment[i].scale.setScalar(touchMode?.58:.76)
 part(i,0,-.088,.035,.073,.18,.095,'#14181e').rotation.x=-.27
 part(i,-.03,-.097,.065,.083,.09,.08,'#322a28')
}
part(0,0,0,0,.085,.094,.23,'#ba8130')
part(0,0,.039,0,.089,.026,.235,'#353438')
part(0,0,0,.122,.077,.074,.02,'#121316')
for(let i=0;i<6;i++){
 part(0,-.043,0,.069-i*.018,.004,.032,.009,'#533624')
 part(0,0,.053,.069-i*.018,.075,.003,.009,'#1a1d22')
}
part(0,0,.055,.105,.046,.011,.015,'#111418')
part(0,0,.061,.109,.009,.003,.012,'#8eecdf')
const spark=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:15},()=>new T.Vector3())),new T.LineBasicMaterial({color:0xa7eaff,transparent:true,depthWrite:false}))
cam.add(spark);spark.frustumCulled=false
let taserLamp=part(0,0,.014,.134,.046,.009,.009,'#64d7f5')
for(let x of [-.03,.03])part(0,x,.045,-.115,.014,.048,.068,'#a09a8b')
part(1,0,0,0,.08,.08,.27,'#3f4140')
part(1,0,0,-.12,.117,.117,.084,'#1a1919')
part(1,0,.04,.066,.045,.013,.047,'#b79b66')
for(let i of [2]){
 part(i,0,0,0,.117,.145,.075,'#3f4240')
 part(i,0,.012,.041,.103,.098,.012,'#121419')
 part(i,-.043,.1,0,.012,.11,.02,'#222528')
}
let lights=Array.from({length:5},(_,j)=>part(2,(j-2)*.018,.012,.05,.012,.053,.01,['#41ebbc','#5ad356','#eacc59','#ff8133','#ff4239'][j]))
const cartridge=part(0,0,-.076,.066,.077,.112,.072,'#946530')
let decoy=mesh(scene,new T.BoxGeometry(.6,.36,.45),mat('!#ffa44a'),0,0,0);decoy.visible=false
let nextRing=0
function showGear(dt,d){
 let k=myKit(),active=state==='play'&&!escaped()&&!busy(net.id),shot=shots[net.id]
 if(!k)return
 gearUI(k,active)
 let recoil=shot?Math.max(0,1-(time-shot.at)*4):0
 if(active&&shot&&seenShot!==shot.at){tone(880,56,.17,.15,'sawtooth');seenShot=shot.at}
 for(let [i,g] of equipment.entries()){
  g.visible=active&&!wheel&&!full&&gear===i
  g.position.x=Math.min(.244,cam.aspect*.18)+Math.sin(bob*.5)*.007
  g.position.y=-.195+.008*Math.sin(bob)+.003*Math.sin(clock*3)
  g.rotation.set(.09+(i?0:.32*recoil),.36,0)
 }
 reloadMotion(equipment[0],k)
 spark.visible=active&&gear===0&&recoil>.25
 if(spark.visible){
  let pos=spark.geometry.attributes.position
  equipment[0].updateMatrix()
  let tip=new T.Vector3(0,.04,-.13).applyMatrix4(equipment[0].matrix)
  let end=new T.Vector3(0,0,-shot.length)
  for(let i=0;i<pos.count;i++){
   let pt=tip.clone().lerp(end,(i/(pos.count-1))**2)
   let jitter=i&&i<pos.count-1?.023:0
   pos.setXYZ(i,pt.x+jitter*(rand()-.5),pt.y+jitter*(rand()-.5),pt.z)
  }
  pos.needsUpdate=true;spark.material.opacity=recoil
 }
 taserLamp.material=mat(k.boost?'!#a96cff':!k.loaded?'!#fe5d38':'!#64d7f5')
 decoy.visible=state==='play'&&!!lure&&time<lure.until
 if(decoy.visible){
  decoy.position.set(lure.x,level(lure.x,lure.z)+.19,lure.z)
  if(time>nextRing){tone(1000,540,.19,.13/(1+dist(lure,player)/8),'triangle');nextRing=time+.55}
 }
 $('wheel').hidden=!wheel||!active
 if(wheel)for(let i=0;i<4;i++)$('slot'+i).className=i===highlight?'chosen':''
 $('dot').hidden=full||wheel||!active
 $('dot').style.boxShadow='0 0 0 '+(5+recoil*27)+'px rgba(152,223,255,'+(.18+recoil*.48)+')'
 $('feedback').textContent=!active?'':shot&&time-shot.at<1.1?shot.hit?'Stunned':'Miss':time<noticeUntil?notice:''
}
for(let i=0;i<4;i++)$('slot'+i).onpointerdown=e=>{if(e.pointerType==='touch')selectGear(i)}
// The host locks each player's kit at round start. Ammo includes the loaded cartridge.
const jobs=[
 {name:'Runner',tool:'Decoy',uses:3,seconds:12,info:'Drop a noisy beacon to draw him away for 12s.'},
 {name:'Miner',tool:'Metal scan',uses:4,seconds:12,info:'Track the closest available key by direction and distance for 12s.'},
 {name:'Scout',tool:'Radar',uses:4,seconds:12,info:'Reveal the hunter on everyone’s map for 12s.'},
 {name:'Alpine',tool:'Overload',uses:2,seconds:0,info:'Charge your next shot for a 6s stun. Misses use the charge.'}
]
const capacity=style=>style===3?5:2
const safeStyle=n=>[1,2,3].includes(n)?n:0
function freshKit(style){
 style=safeStyle(style)
 return {style,ammo:capacity(style),loaded:true,reload:0,uses:jobs[style].uses,until:0,boost:false}
}
let kits={},notice='',noticeUntil=-1,clickStage=-1
const myKit=()=>kits[net.id]
function tell(msg){notice=msg;noticeUntil=time+1.8}
function startReload(id){
 const k=kits[id]
 if(!k||k.reload||k.loaded||!k.ammo||busy(id))return
 if(isGuest())return sendAll({t:'load',p:localPose()})
 k.reload=time+5
}
function reloadKey(){
 let k=myKit()
 if(!k||busy(net.id))return
 selectGear(0)
 if(k.loaded)return tell('Already loaded')
 if(!k.ammo)return tell('Empty • Find a supply case')
 startReload(net.id)
}
function ability(p,id){
 const k=kits[id]
 if(!k||busy(id)||k.reload)return
 const deny=m=>{if(id===net.id)tell(m)}
 if(!k.uses)return deny('No uses left')
 if(k.until>time||k.boost)return deny('Already active')
 if(k.style===2&&radar())return deny('Crew radar already active')
 if(diff===3&&k.style!==1)return deny('No hunter in Explore')
 if(k.style===0&&lure?.until>time)return deny('Beacon already active')
 if(k.style===1&&!scanTarget(p))return deny('No accessible keys')
 if(k.style===3&&!k.loaded)return deny('Load the taser first')
 if(isGuest())return sendAll({t:'ability',p})
 k.uses--;k.until=time+jobs[k.style].seconds
 if(k.style===0){lure={x:p.x,z:p.z,until:k.until};repath=0}
 if(k.style===3){k.boost=true;if(id===net.id)selectGear(0)}
}
function scanTarget(p){
 return keys.filter((k,i)=>k.visible&&(stage!==3||i===opened)).map(k=>k.position).sort((a,b)=>dist(p,a)-dist(p,b))[0]
}
function radar(){return Object.values(kits).some(k=>k.style===2&&k.until>time)}
function bearing(target){
 let angle=Math.atan2(target.x-player.x,player.z-target.z)+yaw
 return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/pi)%8+8)%8]
}
let lastUses=null
function gearUI(k,active){
 let job=jobs[k.style],left=Math.ceil(k.until-time),scan=left>0&&(k.style===1||k.style===2)
 if(lastUses!==k.uses){
  if(lastUses!=null&&k.uses<lastUses){
   tone(380,920,.21,.08)
   if(k.boost)tell('Overload armed')
  }
  lastUses=k.uses
 }
 if(k.boost&&gear===2)selectGear(0)
 let target=scan?(k.style===1?scanTarget(player):enemy):null
 let d=target?dist(player,target):Infinity,signal=target?Math.max(1,5-Math.floor(d/8)):0
 if(active&&signal&&time>beep){tone(410+signal*87,400,.09,.046);beep=time+Math.min(1.32,.16+d*.03)}
 lights.forEach((l,i)=>l.visible=i<signal)
 const ammo=k.ammo+' / '+capacity(k.style)
 let stateText=!k.ammo?'Empty':k.reload?'Loading':k.boost?'Charged':k.loaded?'Ready':touchMode?'Reload':'R reload'
 let tool=job.tool+' ×'+k.uses
 $('readAmmo').textContent=ammo+'  '+stateText
 $('readTool').textContent=tool
 $('slotTool').textContent='3 '+job.tool
 $('kit').textContent=active?(dancing?'G · Dancing   /   ':'')+job.name+'   /   '+['Taser',flash?'Torch on':'Torch off',job.tool][gear]+'    ·    V  Gear':''
 $('strip').hidden=!active
 $('scan').textContent=!active?'':target?(k.style===1?'Key':'Hunter')+'  '+bearing(target)+'  '+Math.round(d)+' ft  /  '+left+'s':radar()?'Hunter on map':lure?.until>time?'Beacon  /  '+Math.ceil(lure.until-time)+'s':''
 $('reload').hidden=!active||!k.reload
 if(k.reload){
  let left=Math.max(0,k.reload-time),t=1-left/5
  $('loadTime').textContent='Reloading  /  '+left.toFixed(1)+'s'
  $('loadFill').style.width=t*100+'%'
  let step=t<.23?0:t<.53?1:t<.83?2:3
  if(clickStage!==step){clickStage=step;tone([172,90,360,630][step],60,.115,.08,'triangle')}
 }else clickStage=-1
}
function reloadMotion(g,k){
 let t=k.reload?1-Math.max(0,k.reload-time)/5:0
 let lift=Math.sin(Math.PI*t),pull=Math.sin(pi*Math.min(1,Math.max(0,(t-.13)/.69)))
 g.rotation.z=lift*1.14;g.rotation.x+=lift*.45
 g.position.x-=lift*.125;g.position.y+=lift*.034
 cartridge.position.y=-.076-.23*pull
 cartridge.position.z=.066+.082*pull
 cartridge.rotation.x=-.23+pull*.68
 cartridge.visible=k.loaded||!!k.reload
}
function runSystems(){
 if(isGuest())return
 for(let k of Object.values(kits))if(k.reload&&time>=k.reload){k.reload=0;k.loaded=k.ammo>0}
 for(let s of stations)if(s.owner!=null){
  let p=runners()[s.owner]
  if(!p||!reachable(p,s)){release(s);continue}
  if(time>=s.end){
   if(solved(s)){
    s.step++
    if(s.step===4){
     if(s.type==='case'){
      let k=kits[s.owner];k.ammo=Math.min(capacity(k.style),k.ammo+2)
     }
     s.winner=s.owner;release(s);continue
    }
    newBeat(s)
   }else{noiseAt(s,18);s.end=time+beatLength;s.fault=time;if(s.type==='case')s.index=0}
  }
 }
}

// Awareness is based on sight and sound. Once contact breaks, only the last known position remains.
let trail=null,lostUntil=0,soundPoint=null,huntMode='Patrol'
function noiseAt(p,range){
 if(dist(enemy,p)<=range){soundPoint={x:p.x,z:p.z,end:time+2};repath=0}
}
function unobstructed(a,b){
 const n=Math.ceil(dist(a,b)/.25)
 for(let i=1;i<n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.025))return false
 return true
}
function loseHunter(duration){
 trail=roam=soundPoint=null;lostUntil=time+duration;alertUntil=0;repath=0;path=[];huntMode='Lost'
}
function huntPath(){
 let targets=Object.values(runners())
 if(!targets.length)return []
 let best=Infinity,target,close=Infinity
 for(let p of targets){
  let d=dist(enemy,p),score=d*(p.run?.56:p.c?1.6:1)
  close=Math.min(close,d)
  let seen=d<(p.c?12:24)+diff*2&&unobstructed(enemy,p)
  let heard=p.run&&d<30+diff*3
  if((seen||heard)&&score<best){best=score;target=p}
 }
 if(lure?.until>time&&close>4){
  huntMode='Distracted';trail=null;alertUntil=0
  return route(enemy,lure)
 }
 if(time>=lostUntil||close<4){
  let goal=target||(soundPoint?.end>time?soundPoint:null)
  if(goal){
   huntMode='Chasing';trail=P(goal.x,goal.z);alertUntil=time+2+diff*.6
   return route(enemy,trail)
  }
  if(trail){
   if(time<alertUntil&&dist(enemy,trail)>1){huntMode='Searching';return route(enemy,trail)}
   loseHunter(3+rand()*3)
  }
 }
 huntMode=time<lostUntil?'Lost':'Patrol'
 if(!roam||time>roamUntil||dist(enemy,roam)<1){
  roamUntil=time+6+rand()*6
  let options=spots.filter(p=>(stage!==3||p.sector<=opened)&&dist(enemy,p)>6)
  roam=options[Math.floor(rand()*options.length)]||spawn()
 }
 return route(enemy,roam)
}

// One shared exit circuit and three single-use supply cases per floor.
const sites=[
 [[27.5,42.5],[22.5,17],[49,47],[76,24]],
 [[38.5,46],[15.5,26],[61.5,18],[73,50]],
 [[34,35],[16,15],[62,25],[54,55]],
 [[69,51],[21,63],[53,39],[21,15]]
]
const beatLength=2.7, directions=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']
let stations=[],nearSite=null,lastPanel='',lastBeat=-1,reported=new Set()
const busy=id=>stations.find(s=>s.owner===id)
const powered=()=>stations[0]?.step===4
const reachable=(p,s)=>dist(p,s)<4.3&&unobstructed(p,s)
function makeStation(i){
 let group=new T.Group();group.visible=false;scene.add(group)
 let tint=i?'#ffa644':'#54ebd4',body=mat(i?'#493024':'#2c3941')
 const piece=(x,y,z,w,h,d,m)=>mesh(group,new T.BoxGeometry(w,h,d),mat(m),x,y,z)
 if(i){
  piece(0,.42,0,2.08,.81,1.27,body)
  piece(0,.82,0,2.13,.14,1.33,'#895026')
  for(let x of [-.76,.76])piece(x,.49,0,.12,.89,1.36,'!'+tint)
  piece(0,.89,0,.64,.06,.34,'#202029')
  piece(0,.5,0,1.1,.43,1.31,sign('AMMO','#3b220d',tint))
 }else{
  piece(0,1.33,0,1.38,2.66,.78,'#222329')
  piece(0,3.7,0,2.25,2.44,1.02,body)
  piece(0,4.38,0,1.9,.63,1.07,sign('POWER','#102328',tint))
  for(let j=-1;j<=1;j++)piece(j*.51,3.38,0,.22,.67,1.13,'!'+tint)
  piece(0,4.99,0,2.25,.09,1.06,'!'+tint)
 }
 let tag=new T.Sprite(new T.SpriteMaterial({map:sign(i?'SUPPLY':'RELAY','#13161b',tint).map,transparent:true,depthWrite:false}))
 group.add(tag);tag.scale.set(2.25,.7,1);tag.position.y=i?2.1:5.9
 return group
}
const siteModels=[0,1,2,3].map(makeStation)
function resetSystems(){
 kits={[net.id]:freshKit($('outfit').selectedIndex)}
 stations=sites[stage].map(([x,z],i)=>({x,z,type:i?'case':'relay',step:0,owner:null}))
 reported.clear();nearSite=null;noticeUntil=-1;lastPanel='';lastBeat=-1;lastUses=null;clickStage=-1
 trail=soundPoint=null;lostUntil=0;huntMode='Patrol'
}
function release(s){s.owner=null;s.end=0}
function newBeat(s){
 s.end=time+beatLength;s.fault=-1
 if(s.type==='relay'){
  s.target=Math.floor(rand()*7)
  s.value=(s.target+1+Math.floor(rand()*6))%7
 }else{
  s.code=Array.from({length:3},()=>Math.floor(rand()*4));s.index=0
 }
}
function solved(s){return s.type==='relay'?s.target===s.value:s.index===3}
function stationAction(id,p,index,cmd){
 let s=stations[index],k=kits[id]
 if(!s||!k||s.step===4||!Number.isInteger(index))return
 if(cmd==='open'){
  if(s.owner!=null||busy(id)||k.reload||!reachable(p,s))return
  if(index&&k.ammo>=capacity(k.style))return
  s.owner=id;newBeat(s);return
 }
 if(s.owner!==id)return
 if(cmd==='stop'){release(s);return}
 if(!Number.isInteger(cmd)||cmd<0||cmd>3||!reachable(p,s))return
 if(s.type==='relay'){
  if(cmd===0||cmd===3)s.value=(s.value+(cmd===0?6:1))%7
 }else if(!solved(s)){
  if(cmd===s.code[s.index])s.index++
  else{s.fault=time;s.index=0;noiseAt(s,18)}
 }
}
function work(s,cmd){
 const index=stations.indexOf(s),p=localPose()
 if(cmd==='open'){
  if(s.owner!=null)return tell('In use by P'+(s.owner+1))
  if(myKit().reload)return tell('Finish reloading first')
  if(index&&myKit().ammo>=capacity(myKit().style))return tell('Ammo full • Leave for a teammate')
  dancing=wheel=full=false;held={};turnLeft=turnUp=quickTurn=pendingX=pendingY=0
 }
 if(isGuest())sendAll({t:'work',p,index,cmd})
 else stationAction(net.id,p,index,cmd)
}
function taskKey(s,k){
 if(k==='KeyE'||k==='Escape')return work(s,'stop')
 let i=directions.indexOf(k);if(i<0)i=['KeyA','KeyW','KeyS','KeyD'].indexOf(k)
 if(i>=0){tone(235+i*80,170,.075,.055);work(s,i)}
}
function markSites(c){
 for(let [i,s] of stations.entries()){
  if(s.step===4||stage===3&&opened<5&&s.z<doors[opened].z)continue
  c.fillStyle=i?'#ffb04f':'#54ebd4';c.fillRect(s.x-.9,s.z-.9,1.8,1.8)
  c.fillStyle='#141619';c.fillText(i?'+':'R',s.x,s.z+.46)
  if(full){c.fillStyle=i?'#ffb04f':'#54ebd4';c.fillText(i?'AMMO':'RELAY',s.x,s.z-1.24)}
 }
}
function stationUI(){
 for(let [i,m] of siteModels.entries()){
  let s=stations[i];m.visible=state==='play'&&s&&s.step!==4
  if(m.visible)m.position.set(s.x,level(s.x,s.z),s.z)
 }
 let working=busy(net.id)
 $('panel').hidden=state!=='play'||!working
 if(!working){
  if(lastPanel){
   held={}
   let done=stations.find(s=>s.winner===net.id&&!reported.has(s.type+':'+s.z+':'+s.x))
   if(done){reported.add(done.type+':'+done.z+':'+done.x);tell(done.type==='relay'?'Power restored':'Ammo recovered');chime()}
  }
  lastPanel='';lastBeat=-1;return
 }
 let s=working,relay=s.type==='relay',ok=solved(s),bad=time-s.fault<.45
 let stamp=JSON.stringify(s)+bad
 if(!lastPanel){
  pad.reset?.();held={};dancing=wheel=full=false;quickTurn=pendingX=pendingY=0
  if(document.pointerLockElement)document.exitPointerLock()
 }
 if(stamp!==lastPanel){
  if(lastBeat!==s.end&&lastBeat>0)tone(ok?650:410,890,.2,.05)
  if(bad)tone(160,76,.18,.065,'triangle')
  lastBeat=s.end;lastPanel=stamp
  $('panel').className=relay?'green':'amber'
  $('unit').textContent=relay?'Exit power  /  Relay':'Supply  /  +2 rounds'
  $('phase').textContent='0'+(s.step+1)+' / 04'
  $('directive').textContent=relay?'Align the signal':'Repeat the sequence'
  $('explain').textContent=relay?'Move the white pin to the lit channel.':'Enter the three arrows from left to right.'
  $('cells').innerHTML=relay?Array.from({length:7},(_,i)=>'<span class="'+(i===s.target?'lit ':'')+(i===s.value?'pin':'')+'">'+(i+1)+'</span>').join(''):s.code.map((a,i)=>'<span class="'+(i<s.index?'lit':i===s.index?'next':'')+'">'+'←↑↓→'[a]+'</span>').join('')
  $('progressText').textContent=ok?'Locked in • Hold position':bad?'Noise detected • Try again':touchMode?'Tap Exit to step away • The hunt continues':'E to step away • The hunt continues'
  $('task1').hidden=$('task2').hidden=relay
 }
 $('sweep').style.width=Math.min(100,Math.max(0,(s.end-time)/beatLength*100))+'%'
}

function chooseOutfit(i){
 if(typeof net!=='undefined'&&net.live)return
 i=safeStyle(i)
 let job=jobs[i]
 $('classHead').textContent=job.tool+' ×'+job.uses+'   /   '+capacity(i)+' shots'
 $('classInfo').textContent=job.info
 

 $('outfit').selectedIndex=i
 if(typeof net!=='undefined'){
  if(isGuest())sendAll({t:'class',style:i})
  if(net.role==='host')broadcastLobby()
 }
 for(let j=0;j<4;j++)$('look'+j).setAttribute('aria-pressed',String(i===j))
 try{localStorage.setItem('afterhours.style',i)}catch{}
}
for(let j=0;j<4;j++)$('look'+j).onclick=()=>chooseOutfit(j)
try{chooseOutfit(Number(localStorage.getItem('afterhours.style'))||0)}catch{chooseOutfit(0)}
