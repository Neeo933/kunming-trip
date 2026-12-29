// The trip journal and the playful souvenirs are saved independently.
const tray=document.createElement('section')
tray.id='dateGame'
tray.setAttribute('aria-label','双人小约会')
document.body.append(tray)
const gifts=saved.keepsakes ||= {}
let outing
function endDate(){
 if(!outing)return
 outing.stage.remove()
 outing.fx.classList.remove('pickable');outing.fx.querySelector('.focusFlower')?.classList.remove('focusFlower')
 outing=null
 tray.replaceChildren()
 document.body.classList.remove('dating')
}
function bouquet(hues){
 return '<span class="bouquet">'+hues.map((v,n)=>'<span style="--angle:'+((n-1)*28)+'deg;--tint:'+v+'">'+scenes.flower+'</span>').join('')+'</span>'
}
function carry(){
 actor.querySelector('.bouquet')?.remove()
 if(saved.flowers)actor.querySelectorAll('.doll')[saved.recipient==='him'?0:1].insertAdjacentHTML('beforeend',bouquet(saved.flowers))
}
function album(){
 const ks=Object.keys(gifts).sort()
 if(!ks.length)return ''
 return '<h3>我们的纪念贴纸 · '+ks.length+' / '+days.reduce((n,a)=>n+a[4].length,0)+'</h3><div class="album">'+ks.map(k=>{
 const [i,j]=k.split('-').map(Number)
 return '<button onclick="detail('+i+','+j+')">'+(gifts[k].hues?bouquet(gifts[k].hues):symbolFor(i,j))+'<b>'+stops(i)[j][1]+'</b><small>'+encodeText(gifts[k].text)+'</small></button>'
 }).join('')+'</div>'
}
function encodeText(s){const t=document.createElement('span');t.textContent=s;return t.innerHTML}
function promptDate(msg,choices=[]){
 const {p}=outing
 tray.innerHTML='<div class="cue"><span>'+symbolFor(p[0],p[1])+'</span><b aria-live="polite">'+msg+'</b></div>'
 if(choices.length){
 const line=document.createElement('div');line.className='options'
 for(const [label,action] of choices){
  const btn=document.createElement('button');btn.textContent=label;btn.onclick=action;line.append(btn)
 }
 tray.append(line)
 }
 toolsRow()
}
function finish(text,hues){
 const {stage,p,k}=outing
 if(outing.finished)return
 outing.finished=true
 gifts[k]={text,hues}
 save()
 stage.replaceChildren()
 outing.fx.classList.remove('pickable');outing.fx.querySelector('.focusFlower')?.classList.remove('focusFlower')
 for(let n=0;n<8;n++){
  const h=document.createElement('span')
  h.className='joy';h.style.cssText='left:'+(n*29-100)+'px;animation-delay:'+n*.09+'s'
  h.innerHTML=heart;stage.append(h)
 }
 actor.animate([{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],{duration:420,easing:'ease-out'})
 promptDate(text,[['再玩一次',()=>celebrate(p)],['查看贴纸',()=>$('#collect').click()]])
}
function prop(label,html,offset,up,action){
 const btn=document.createElement('button')
 btn.className='prop'
 btn.setAttribute('aria-label',label)
 btn.style.cssText='left:'+offset+'px;top:'+up+'px'
 btn.innerHTML=html
 btn.onclick=action
 outing.stage.append(btn)
 return btn
}
function flowers(){
 const {fx,p}=outing,colors=[]
 fx.classList.add('pickable')
 function refresh(){
  promptDate((p[0]===4?'← → 选花，空格采摘':'← → 选冬樱，空格采摘')+'　'+colors.length+' / 3')
  const preview=document.createElement('span');preview.className='picked'
  preview.innerHTML=colors.map(c=>'<span style="filter:hue-rotate('+c+')">'+scenes.flower+'</span>').join('')
  tray.querySelector('.cue').append(preview)
 }
 refresh()
 fx.querySelectorAll('i').forEach((fl,n)=>{
  fl.onclick=()=>{
   if(!fx.classList.contains('pickable')||fl.classList.contains('taken')||colors.length>=3)return
   colors.push(fl.style.getPropertyValue('--h'))
   fl.classList.add('taken')
   refresh()
   if(colors.length===3){
    fx.classList.remove('pickable');fl.classList.remove('focusFlower')
    const send=(who)=>{
     saved.flowers=colors;saved.recipient=who;carry()
     finish(who==='him'?'他收到了你挑的花！':'他把花送给了你！',colors)
    }
    promptDate('花束扎好啦，送给谁？',[['送给他',()=>send('him')],['送给我',()=>send('her')]])
    tray.querySelector('.cue span').innerHTML=bouquet(colors)
   }
  }
 })
}
function camera(type){
 const {stage}=outing, bird=type==='bird',sun=type==='sun'
 const name=bird?'海鸥':sun?'夕阳':'飞机'
 const frame=document.createElement('div');frame.className='lens '+type
 frame.innerHTML='<span></span><i>'+scenes[type]+'</i>'
 stage.append(frame)
 const icon=frame.querySelector('i')
 function snap(){
  const a=icon.getBoundingClientRect(),b=frame.getBoundingClientRect()
  const diff=Math.abs(a.left+a.width/2-b.left-b.width/2)/b.width
  frame.animate([{filter:'brightness(5)'},{filter:'none'}],{duration:300})
  if(diff>.155){promptDate('差一点！等'+name+'进白框再拍',[['按快门',snap]]);return}
  finish(bird?'拍到了并肩飞过的海鸥':sun?'把今天的晚霞装进口袋':'拍到了飞往下一站的飞机')
 }
 promptDate('等'+name+'进入白框，按空格',[['按快门',snap]])
}
function paddle(type){
 const boat=type==='boat'
 let n=0
 const lane=document.createElement('div')
 lane.className='lane '+(boat?'lake':'ride')
 lane.innerHTML='<i>'+scenes[type]+'</i>'+flag
 outing.stage.append(lane)
 if(boat)outing.rowBoat=turn
 function turn(side){
  if(n>=4)return
  if(side===n%2){n++;lane.firstChild.style.left=(10+19*n)+'%'}
  else {draw(true);return}
  if(boat){
   lane.firstChild.animate([{rotate:'0deg'},{rotate:side?'10deg':'-10deg'},{rotate:'0deg'}],{duration:330})
   if(n===4)promptDate('到岸啦！　4/4')
  }
  if(n===4){
   const game=outing
   tray.querySelectorAll('.options button').forEach(b=>b.disabled=true)
   setTimeout(()=>{if(outing===game)finish(boat?'一起划到了湖心岛':'一起骑到了湖边')},390)
  }else draw()
 }
 function draw(miss=false){
  if(boat){
   promptDate((miss?'换一边，':'键盘划船 · ')+(n%2?'按 → 右桨':'按 ← 左桨')+'　'+n+'/4')
   const pair=document.createElement('div')
   pair.className='oars'
   pair.innerHTML='<span><kbd>←</kbd> 左桨</span><span>右桨 <kbd>→</kbd></span>'
   pair.children[n%2].className='nextStroke'
   tray.querySelector('.cue').after(pair)
   return
  }
  const word='脚'
  promptDate((miss?'换一边啦！':'左右交替，')+'这次用'+(n%2?'右':'左')+word+'　'+n+'/4',[['左'+word,()=>turn(0)],['右'+word,()=>turn(1)]])
 }
 draw()
}
function fireworks(){
 const {stage}=outing
 let n=0
 promptDate('按空格点燃三枚烟花')
 for(let a=-1;a<=1;a++){
  const b=prop('点燃烟花',scenes.star,a*88,-98+Math.abs(a)*26,()=>{
   b.disabled=true
   for(let m=0;m<12;m++){
    let s=document.createElement('span'),v=m*Math.PI/6
    s.className='rocket';s.innerHTML=scenes.star
    s.style.cssText='left:'+b.style.left+';top:'+b.style.top+';--dx:'+Math.cos(v)*95+'px;--dy:'+(Math.sin(v)*95-32)+'px;filter:hue-rotate('+(a*90+m*7)+'deg)'
    stage.append(s)
   }
   b.style.visibility='hidden'
   if(++n===3){
    const game=outing
    setTimeout(()=>{if(outing===game)finish('三朵烟花，一个共同的愿望')},900)
   }
  })
 }
}
function toolsRow(){
 const {p,k}=outing
 const row=document.createElement('div')
 row.className='quick'
 for(const [icon,name,action] of [['food','美食',()=>kitchen(k)],['check',saved['done'+k]?'已打卡':'打卡',()=>{if(saved['done'+k])enter();else {mark(p[0],p[1])}}],['camera','加照片',()=>detail(p[0],p[1],'photo')],['pen','写手记',()=>detail(p[0],p[1],'note')],['book','详情',enter]]){
  const b=document.createElement('button');b.innerHTML=ico(icon)+name;b.onclick=action;row.append(b)
 }
 tray.append(row)
}
function startDate(p,fx,type){
 endDate()
 const stage=document.createElement('div')
 stage.className='stage'
 stage.style.left=p[2]+'%';stage.style.top=p[3]+'%'
 world.append(stage)
 outing={p,fx,stage,k:key(p[0],p[1])}
 document.body.classList.add('dating')
 if(type==='flower'){flowers();selectFlower(0)}
 else if(['bird','sun','plane'].includes(type))camera(type)
 else if(type==='bike'||type==='boat')paddle(type)
 else if(type==='star')fireworks()
 else{
 const [title,pair]=({
 food:['一起吃点什么？',p[0]===3?['铜锅鱼','洋芋饭']:['豆花米线','烧饵块']],
 cup:['今天碰个杯？',['热咖啡','云南花茶']],
 home:['到啦，先做什么？',['放下行李','一起看夜景']],
 bag:['给对方挑份伴手礼',['手织小包','花朵书签']],
 book:['送给未来的我们',['一封信','一张明信片']],
 leaf:['选一片叶子带回家',['金色银杏','红色枫叶']]
 })[type]
 promptDate(title,pair.map(name=>[name,()=>finish('两个人的约定 · '+name)]))
 }
}
carry()
show(-1)
function selectFlower(step){
 const pool=[...outing.fx.querySelectorAll('i:not(.taken)')]
 if(!pool.length)return
 const old=outing.fx.querySelector('.focusFlower')
 const next=pool[(Math.max(0,pool.indexOf(old))+step+pool.length)%pool.length]
 old?.classList.remove('focusFlower');next.classList.add('focusFlower')
}
function gameKey(e){
 if(!['Space','ArrowLeft','ArrowRight','Digit1','Digit2'].includes(e.code))return false
 if(outing.rowBoat&&e.code!=='Space'){
  e.preventDefault()
  if(!e.repeat&&!outing.finished)outing.rowBoat(Number(e.code==='ArrowRight'||e.code==='Digit2'))
  return true
 }
 const flower=outing.fx.classList.contains('pickable')
 const options=tray.querySelectorAll('.options button')
 const fire=outing.stage.querySelector('.prop:not(:disabled)')
 if(e.code==='Space'&&e.target.closest('button:focus-visible')&&e.target.closest('#dateGame'))return false
 e.preventDefault()
 if(e.repeat)return true
 if(flower){
  if(e.code==='Space'){outing.fx.querySelector('.focusFlower')?.click();if(outing.fx.classList.contains('pickable'))selectFlower(0)}
  else if(e.code.startsWith('Arrow'))selectFlower(e.code==='ArrowLeft'?-1:1)
 }else if(fire&&e.code==='Space')fire.click()
 else if(options.length){
  if(e.code==='Space'&&options.length===1)options[0].click()
  else if(e.code!=='Space')options[Number(['ArrowRight','Digit2'].includes(e.code))]?.click()
 }
 return true
}
