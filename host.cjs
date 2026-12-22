// Optional private LAN helper. No dependencies. Run with node host.cjs in this folder.
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),crypto=require('node:crypto')
const files=new Map(['index.html','game.js','score.js','players.js','portrait.js','three.min.js','peer.min.js','lan.js','mobile.js','mobile.css','apple-touch-icon.png','icon-192.png','icon-512.png','icon-mask.png','manifest.webmanifest'].map(name=>['/'+name,fs.readFileSync(__dirname+'/'+name)]))
files.set('/index.html',Buffer.from(files.get('/index.html').toString().replace('<html lang=en>','<html lang=en data-local="yes">')))
const rooms=new Map(),token=()=>crypto.randomBytes(16).toString('hex')
function drop(room,id){
 if(!id){rooms.delete(room.code);return}
 room.members.delete(id);room.members.get(0).queue.push({leave:id})
}
function session(data){
 const {code,op}=data
 if(typeof code!=='string'||!/^[1234][A-Z2-9]{6}$/.test(code))throw Error('Invalid code')
 if(op==='host'){
  if(rooms.size>=8||rooms.has(code))throw Error('Room unavailable')
  rooms.set(code,{code,members:new Map()})
 }
 let room=rooms.get(code)
 if(!room)throw Error('Room closed or code incorrect')
 let members=room.members
 if(op==='host'||op==='join'){
  const id=op==='host'?0:[1,2,3].find(i=>!members.has(i))
  if(id===undefined)throw Error('Room full')
  const key=token()
  members.set(id,{key,last:Date.now(),queue:[]})
  if(id)members.get(0).queue.push({join:id})
  return {id,key}
 }
 const me=members.get(data.id)
 if(!me||me.key!==data.key)throw Error('Session ended')
 if(op==='leave'){drop(room,data.id);return {}}
 me.last=Date.now()
 for(const {to,msg} of data.out.slice(-36)){
  if((data.id===0)===(to===0)||!members.has(to)||!msg||typeof msg!=='object')continue
  const dest=members.get(to).queue
  if(dest.length>128)dest.shift()
  dest.push({from:data.id,msg})
 }
 return {events:me.queue.splice(0)}
}
setInterval(()=>{for(let room of rooms.values())for(let [id,m] of room.members)if(Date.now()-m.last>18000)drop(room,id)},2000).unref()
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0],file=files.get(path==='/'?'/index.html':path)
 if(file&&req.method==='GET'){
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.png')?'image/png':path.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8')
  return res.end(file)
 }
 if(req.method!=='POST'||path!=='/crew'||req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+req.headers.host){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','application/json')
 try{
  let s=''
  for await(let part of req){s+=part;if(s.length>64000)throw Error('Message too large')}
  res.end(JSON.stringify(session(JSON.parse(s))))
 }catch(e){res.end(JSON.stringify({error:e.message.slice(0,80)}))}
})
if(require.main===module){
 let addrs=[]
 try{addrs=Object.values(os.networkInterfaces()).flat().map(n=>n.address).filter(x=>/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x))}catch{}
 let ip=process.argv[2]||addrs[0]||'127.0.0.1'
 if(![...addrs,'127.0.0.1'].includes(ip))throw Error('Select the private IPv4 address of this computer.')
 server.listen(8080,ip,()=>{
  console.log('After Hours • Open this URL on each device on your Wi-Fi\nhttp://'+ip+':8080/\nKeep this window open. Ctrl+C stops the game server.')
  if(ip==='127.0.0.1')console.log('No private IPv4 address selected. This address works only on this computer.')
  if(addrs.length>1)console.log('To use another adapter run node host.cjs followed by its address. Available addresses',addrs)
 })
}
module.exports=server
