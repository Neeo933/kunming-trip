// Two sprites share a hand position. Legs alternate independently of the coats.
Object.assign(colors,{K:'#211921',H:'#3a2929',J:'#594141',Y:'#81645a',S:'#ffdfcd',P:'#f6acac',F:'#ff8583',B:'#252635',D:'#414250',L:'#a7b9d5',V:'#70819d',W:'#fffff4',R:'#bb3036',O:'#ffac44',U:'#526896',T:'#4ea480'})
const curls=[
'.....KKK.KKK......',
'...KKJHHKHJHKKK...',
'..KHJYJHHHJYJHHK..',
'.KJHHHHJHKHHHJHHK.',
'.KHHKHJHHHHKHHJHK.',
'KHHHHHHKHHHHHKHHHK',
'KHHKHHSKHSHHHSHHHK',
'.KHHSSSSSSSHSSSHK.',
'.KHKKKKKSSKKKKKKK.',
'PSKSWKHSKKSWKHSKSP',
'PSKSSKKSKSSSKKSKSP',
'.PSKKKKKSSKKKKKSP.',
'..KSPPSSFFSSPPSK..',
'...KKSSSSSSSSKK...']
const part=[
'.....KKKKKKKK.....',
'...KKHHJHHJHHKK...',
'..KHJYJHHHHJYJHK..',
'.KHJHHHHKHHHHHJHK.',
'.KHHHHHKHHHHHHHHK.',
'KHHHHHHHSSHHHHHHHK',
'KHHHHHSSSSSSHHHHHK',
'KHHHSSSSSSSSSSHHHK',
'KHHSSHHSSSSHHSSHHK',
'KHSSSWKSSSSWKSSSHK',
'KHPSSKKSSSSKKSSPHK',
'KHKSPPSSSSSSPPSKHK',
'K.KSSSSSFFSSSSSK.K',
'...KKSSSSSSSSKK...']
const coats=[[
'....KRRSSSSRRK....',
'...KBDRRWWRRDBK...',
'..KDBBBKRRKBBBDK..',
'..KBBKBKRRKBBKBBK.',
'.KBBKBBKROKBBBKBBK',
'.KBBKBBKRRKBBBKBBK',
'.KSSKBBKRRKBBBKSSS',
'.KPKKKKKRRKKKKK.PP',
'K.KKVLLLKKLLLVK...'],[
'....KUUOORRUUK....',
'...KBTROUUTORKK...',
'..KBBKUUORRUKBDK..',
'.KBBKBBUORFRRBBK..',
'KBBKBBBUURRRSSSBK.',
'KBBKBBBOUUOSSSDBK.',
'SSSKBBBUTOBBKKKK..',
'PP.KBBBBBBBBBBK...',
'...KKKKKKKKKKKK...']]
function doll(n){
 const body=pixel([...(n?part:curls),...coats[n]].join('/'))
 const leg=pixel(n?'KBUUK/KBUUK/KBBBK/KWWWK/KLLLK':'KVLLK/KVLLK/KVLLK/KWWWK/KLLLK')
 return '<div class="doll">'+body+'<em>'+leg+'</em><em>'+leg+'</em></div>'
}
const actor=document.createElement('div')
actor.className='couple'
actor.innerHTML='<i>'+heart+'</i>'+doll(0)+doll(1)
const keys=new Set(), hints=document.createElement('button')
hints.id='hint';document.body.append(hints)
let pos, near, points=[],prev=0,step=0
function place(){
 actor.style.left=pos[0]+'%'; actor.style.top=pos[1]+'%'
}
function locate(){
 const [a,b]=pos
 let best=100;near=null
 for(const p of points){
  const dist=Math.hypot((a-p[2])*w*z/100,(b-p[3])*h*z/100)
  if(dist<best){best=dist;near=p}
 }
 if(station){
  const dist=Math.hypot((a-station[2])*w*z/100,(b-station[3])*h*z/100)
  if(dist>150){station=null;endDate()}
 }
 let active=station||near
 const label=active?'<kbd>E</kbd> '+active[4]+(station?' · 详情与打卡':' · 探索'):'<kbd>WASD</kbd> 牵手走　靠近景点按 E'
 if(hints.innerHTML!==label)hints.innerHTML=label
 hints.disabled=true
}
function enter(){
 if(modal.open)return
 if(station)detail(station[0],station[1])
 else if(near){stopWalk();celebrate(near)}
}

const controls={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
function stopWalk(){keys.clear();actor.classList.remove('walking')}
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,[contenteditable]'))return
 if(outing&&gameKey(e))return
 if(controls[e.code]){e.preventDefault();if(!keys.has(e.code)){
   const [dx,dy]=controls[e.code]
   pos[0]+=dx*800/(w*z);pos[1]+=dy*800/(h*z)
   constrain();place();follow();locate()
  }
  keys.add(e.code)}
 else if(e.code==='KeyE'&&!e.repeat)enter()
 else if(e.code==='Escape'&&d>=0)show(-1)
})
function follow(){
 let a=pos[0]*w*z/100,b=pos[1]*h*z/100
 const left=!mobile&&d>=0?394:60
 x=Math.min(map.clientWidth-(mobile?50:112)-a,Math.max(left-a,x))
 y=Math.min(map.clientHeight-(mobile&&d>=0?45:200)-b,Math.max(135-b,y))
 view(false)
}
function constrain(){
 const marginX=(mobile?42:62)*100/(w*z)
 const top=100*(mobile?95:104)/(h*z),bottom=100*(mobile?(d>=0?39:121):158)/(h*z)
 pos[0]=Math.max(marginX,Math.min(100-marginX,pos[0]))
 pos[1]=Math.max(top,Math.min(100-bottom,pos[1]))
}
function tick(now){
 const dt=Math.min(.05,(now-prev)/1000);prev=now
 if(!modal.open&&keys.size){
  let dx=0,dy=0
  for(let k of keys){dx+=controls[k][0];dy+=controls[k][1]}
  const len=Math.hypot(dx,dy),speed=235*dt
  if(len){
   pos[0]+=dx/len*speed*100/(w*z)
   pos[1]+=dy/len*speed*100/(h*z)
   constrain()
   step+=speed;actor.classList.toggle('stride',Math.floor(step/32)%2===0)
   place();follow();locate()
  }
  actor.classList.toggle('walking',!!len&&!!keys.size)
 }else actor.classList.remove('walking')
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
const art={
 flower:'...rr.../.rroorr./.roWWor./.rroorr./...rr.../..gk..g./.ggkggg./...kg.../...k....',
 bird:'kk........kk/kWkk....kkWk/.kWWk..kWWk./..kWWkkWWk../...kWWWWWko./....kkkkk...',
 sun:'...ooo.../.ooOOOoo./.oOOOOOo./oOOOWOOOo/oOOOOOOOo/.oOOOOOo./.ooOOOoo./...ooo...',
 cup:'kkkkkkkk../kbbbbbbkkk/kWWWWWWk.k/kWWrrWWkkk/kWWWWWWk../.kWWWWk.../..kkkk....',
 food:'..oktooo../.ototoook./kkkkkkkkkk/kWlWWWWlWk/.kWlWWlWk./..kWWWWk../...kkkk...',
 book:'kk......kk/kWkk..kkWk/kWWWkkWWWk/kWttkktWWk/kWWWkkWWWk/kWttkkttWk/kWWWkkWWWk/kkkkkkkkkk/....rr....',
 bag:'...kkk.../..k...k../.kkkkkkk./.koooook./.kowrwok./.koorook./.koooook./.kkkkkkk.',
 home:'....k..../...krk.../..krrrk../.krrrrrk./kkkkkkkkk/.kWOWOWk./.kWWaWWk./.kWWaWWk./.kkkkkkk.',
 leaf:'.....kk/..kkkgk/.kgmmgk/kgmmggk/kggggk./.kgkk../k......',
 bike:'.......kkk../..kkk..k..../...krrrk..../.kkrr.krkk../k.rk.kk.k.k./k..k...k..k./.kk.....kk..',
 star:'....w..../.r..o..m./..r.o.m../...w.w.../ool.w.loo/...w.w.../..m.o.r../.m..o..r./....w....',
 boat:'....k..../...kwk.../..kwwk.../.kwwwk.../kkkkkkkkk/.ktootak./..kkkkk..'
}
const scenes=Object.fromEntries(Object.entries(art).map(([k,v])=>[k,pixel(v)]))
scenes.plane=tiles[5]
const kind=(i,j)=>({'2-5':'boat','1-8':'bird','3-1':'boat','3-4':'star','4-3':'star','5-0':'food'})[key(i,j)]||stops(i)[j][6]
const symbolFor=(i,j)=>scenes[kind(i,j)]
const badge=done=>done?'<strong class="stamp">✓</strong>':''
let station=null
function celebrate(p){
 endDate();station=p
 const [i,j,a,b]=p,type=kind(i,j)
 const fx=document.createElement('div')
 fx.className='magic '+type
 fx.style.left=a+'%';fx.style.top=b+'%'
 fx.setAttribute('aria-hidden','true')
 world.querySelector('.magic')?.remove()
 world.append(fx)
 const count=({flower:34,bird:9,star:14,leaf:20,food:5,book:4,bag:5,cup:3})[type]||1
 for(let n=0;n<count;n++){
  const angle=n*2.4, radius=64+Math.sqrt(n/count)*(mobile?62:122)
  let px=Math.cos(angle)*radius,py=Math.sin(angle)*radius*.68-12
  let hue=0,size=27+n%4*4
  if(type==='flower'){
   hue=i===2?[-32,-15,0][n%3]:[0,-30,34,-53,17,-100][n%6]
   size=24+n%5*4
  }else if(type==='star'){hue=n*51;size=56}
  else if(type==='leaf'){hue=n*12;size=21}
  else if(count===1){px=0;py=-79;size=67}
  else if(type!=='bird'){px=(n-(count-1)/2)*49;py=-63-Math.sin(n*Math.PI/(count-1))*37}
  const node=document.createElement('i')
  node.style.cssText='--x:'+px+'px;--y:'+py+'px;--sz:'+size+'px;--t:'+n*(count>15?.046:.14)+'s;--h:'+hue+'deg'
  node.innerHTML=scenes[type]
  fx.append(node)
 }
 for(let n=0;n<16;n++){
  let node=document.createElement('b'),angle=n*2.4
  node.style.cssText='--x:'+Math.cos(angle)*(90+n*5)+'px;--y:'+(Math.sin(angle)*86-45)+'px;--t:'+n*.095+'s'
  node.innerHTML=['home','book','bag'].includes(type)?heart:['boat','sun'].includes(type)?'≈':type==='cup'||type==='food'?'♨':'✦'
  fx.append(node)
 }
 // Keep the location and both travellers clear of the itinerary and date bar.
 const left=mobile?0:d<0?0:338
 const W=map.clientWidth-left,H=map.clientHeight-(mobile&&d>=0?0:128)
 x=left+W/2-a*w*z/100;y=(H+85)/2-b*h*z/100
 view(true);locate()
 startDate(p,fx,type); if(type!=='flower')setTimeout(()=>fx.remove(),5400)
}
