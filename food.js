const dishes=[
 ['上山喝茶','1-9','cup'],['汽锅鸡','1-10'],['云南烧烤','1-10'],['铜锅鱼','3-2'],['铜锅洋芋饭','3-2'],['豆花米线','4-0'],['烧饵块','4-0'],['泡水果','4-0'],['鲜花饼','1-8','flower'],['鲜花甜品','4-4','flower'],['小锅米线','0-1'],['过桥米线','1-2'],['湖景咖啡','3-3','cup']
].map(([name,loc,icon='food'],id)=>({name,loc,icon,id}))
const meals=saved.meals ||= {}
const extras=saved.customDishes ||= []
const menu=()=>dishes.concat(extras)
const both=m=>!!(m?.me&&m?.him)
const names={me:'我',him:'他'}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n)
const foodLoc=k=>{let [i,j]=k.split('-').map(Number);return days[i][1]+' · '+stops(i)[j][1]}
const foodHeader=document.createElement('button')
foodHeader.id='foodHeader';foodHeader.innerHTML=scenes.food+'<span>美食</span>';foodHeader.ariaLabel='美食图鉴'
foodHeader.onclick=()=>kitchen()
$('#collect').before(foodHeader)
function rankings(){
 const all=menu().filter(x=>both(meals[x.id]))
 const sum=menu().reduce((v,x)=>v+(meals[x.id]?.cents||0),0)
 function top(fn){
  const best=Math.max(...all.map(a=>fn(meals[a.id])))
  return all.filter(a=>fn(meals[a.id])===best).map(a=>a.name).join('、')
 }
 const badges=[]
 if(all.some(a=>meals[a.id].me.score===5&&meals[a.id].him.score===5))badges.push('心有灵犀')
 if(all.some(a=>Math.abs(meals[a.id].me.score-meals[a.id].him.score)>=2))badges.push('口味不合')
 if(new Set(all.filter(a=>a.name.includes('米线')).map(a=>a.name)).size>=3)badges.push('碳水搭子')
 if(all.length>=10)badges.push('春城美食家')
 const picks=all.length?[['我的最爱',top(m=>m.me.score)],['他的最爱',top(m=>m.him.score)],['双人最高分',top(m=>m.me.score+m.him.score)]]:[]
 if(all.some(a=>meals[a.id].me.score!==meals[a.id].him.score))picks.push(['分差最大',top(m=>Math.abs(m.me.score-m.him.score))])
 return {all,sum:(sum/100).toFixed(2),badges,picks}
}
function foodPopup(content){
 popup(content,true);modal.classList.add('kitchen')
}
function kitchen(loc=''){
 const {all,sum,badges,picks}=rankings()
 const selected=menu().filter(a=>!loc||a.loc===loc)
 foodPopup(`<div class="foodTitle">${scenes.food}<div><small>昆明 · 双人美食图鉴</small><h2>${loc?foodLoc(loc):'两个人的春城食谱'}</h2></div></div>
 <div class="foodStats">${loc?'<button id="allFood">全部美食</button>':'已揭晓 '+all.length+' / '+menu().length+' 道　·　已记 ¥'+sum}<button id="newFood">＋ 加一道菜</button></div>
 ${!loc&&picks.length?'<details><summary>我们的口味榜　'+badges.map(encodeText).join(' · ')+'</summary>'+picks.map(([k,v])=>'<p>'+k+'　'+encodeText(v)+'</p>').join('')+'</details><button class="exportDay" id="saveFood">导出美食手账 PNG</button>':''}
 <div class="dishGrid"></div>
 <small>两人轮流在此设备打分，双方提交后揭晓。记录仅保存在当前浏览器。</small>`)
 if(loc)$('#allFood').onclick=()=>kitchen()
 if($('#saveFood'))$('#saveFood').onclick=foodPrint
 $('#newFood').onclick=()=>addDish(loc)
 if(!selected.length)$('.dishGrid').innerHTML='<p>这站吃了什么？记下第一道菜吧。</p>'
 for(const a of selected){
  const m=meals[a.id],btn=document.createElement('button')
  btn.className='dish '+(both(m)?'lit':'')
  btn.innerHTML='<span>'+scenes[a.icon]+'</span><b>'+encodeText(a.name)+'</b><small>'+foodLoc(a.loc)+'</small><em>'+(both(m)?'我 '+m.me.score+' ★　他 '+m.him.score+' ★':m?.me||m?.him?'已封存一份 · 继续':saved['food'+a.id]?'心愿已勾选 · 去评分':'一起评分')+'</em>'
  btn.onclick=()=>receipt(a,loc)
  $('.dishGrid').append(btn)
 }
}
function addDish(loc){
 foodPopup('<h2>今天又发现了什么？</h2><form id="addDish"><label>美食名称<input required maxlength="24" placeholder="比如，路边的烤乳扇"></label><label>在哪一站吃的？<select>'+days.map((day,i)=>day[4].map((s,j)=>'<option value="'+key(i,j)+'">'+foodLoc(key(i,j))+'</option>').join('')).join('')+'</select></label><button class="primary">加入图鉴</button></form>')
 $('#addDish select').value=loc||(d>=0?key(d,0):'0-1')
 $('#addDish').onsubmit=e=>{
  e.preventDefault()
  const name=$('#addDish input').value.trim(),place=$('#addDish select').value
  if(!name)return
  let a=menu().find(v=>v.name===name&&v.loc===place)
  if(!a){a={name,loc:place,id:'c'+extras.length,icon:'food'};extras.push(a);save()}
  receipt(a,loc)
 }
}
function tasteTitle(a){
 return '<button class="foodBack">‹ 美食图鉴</button><div class="ticketHead">'+scenes[a.icon]+'<h2>'+encodeText(a.name)+'</h2><small>'+foodLoc(a.loc)+'</small></div>'
}
function receipt(a,loc){
 const m=meals[a.id]||{},reveal=both(m)
 const result=reveal?'<h3 class="verdict">'+(m.me.score===5&&m.him.score===5?'心有灵犀 · 双五星！':m.me.score===m.him.score?'默契同分！':'相差 '+Math.abs(m.me.score-m.him.score)+' 星')+'</h3>':'<p class="pass">'+(m.me||m.him?'第一份答案已封存，换另一位来打分吧。':'谁先来？两个人都提交后才能看到彼此的评分和短评。')+'</p>'
 foodPopup(tasteTitle(a)+result+'<div class="duo">'+['me','him'].map(w=>'<div><b>'+names[w]+'</b>'+(reveal?'<div class="gold">'+stars(m[w].score)+'</div><p>'+encodeText(m[w].text)+'</p><small>'+m[w].again+'</small>':m[w]?'<p>✓ 已封存</p>':'<button class="primary" data-who="'+w+'">开始评分</button>')+'</div>').join('')+'</div>'+
 '<div class="cost"><label>合计 ¥ <input id="price" type="number" min="0" max="999999" step=".01" placeholder="选填"></label><button id="dishPic">'+ico('camera')+' '+(m.pic?'更换照片':'添加照片')+'</button><input hidden id="dishFile" type="file" accept="image/*"></div><small id="priceMsg">金额按整道菜记录，自动保存</small><div id="mealPhoto"></div>')
 $('.foodBack').onclick=()=>kitchen(loc)
 modal.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>rateFood(a,loc,b.dataset.who))
 const price=$('#price'),msg=$('#priceMsg'),file=$('#dishFile'),pic=$('#mealPhoto'),version=cardVersion
 if(m.cents!=null)price.value=m.cents/100
 price.oninput=()=>{
  if(!price.validity.valid){msg.textContent='请填写有效金额，最多两位小数';return}
  const entry=meals[a.id] ||= {}
  entry.cents=price.value===''?null:Math.round(Number(price.value)*100);save()
  msg.textContent='✓ 金额已保存'
 }
 function display(blob){
  if(!blob||version!==cardVersion)return
  const u=URL.createObjectURL(blob);urls.push(u);pic.innerHTML='<img alt="美食照片" src="'+u+'">'
 }
 if(m.pic)photos('meal:'+a.id).then(v=>display(v[0])).catch(()=>msg.textContent='照片读取失败')
 $('#dishPic').onclick=()=>file.click()
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  const u=URL.createObjectURL(f)
  try{
   await loadImg(u);await photos('meal:'+a.id,[f])
   ;(meals[a.id] ||= {}).pic=true;save();display(f);msg.textContent='✓ 照片已保存'
   if(version===cardVersion)$('#dishPic').innerHTML=ico('camera')+' 更换照片'
  }catch{msg.textContent='无法保存，请检查图片格式或本机空间'}
  finally{URL.revokeObjectURL(u)}
 }
}
function rateFood(a,loc,w){
 let score=0
 foodPopup(tasteTitle(a)+'<form id="rating"><h3>轮到'+names[w]+'啦</h3><div class="starPick">'+[1,2,3,4,5].map(n=>'<button type="button" aria-label="'+n+' 星">★</button>').join('')+'</div><output>选一到五颗星</output><textarea rows="2" maxlength="100" placeholder="写一句自己的感受（选填）"></textarea><label>还会再吃吗？<select><option>下次还吃</option><option>看心情</option><option>一次就好</option></select></label><button class="primary" disabled>'+(meals[a.id]?.[w==='me'?'him':'me']?'提交并揭晓':'提交并封存')+'</button><small>提交后锁定这份评分</small></form>')
 $('.foodBack').onclick=()=>kitchen(loc)
 const buttons=[...modal.querySelectorAll('.starPick button')]
 buttons.forEach((b,i)=>b.onclick=()=>{
  score=i+1;buttons.forEach((v,j)=>v.classList.toggle('gold',j<score))
  $('#rating output').textContent=score+' / 5';$('#rating .primary').disabled=false
 })
 $('#rating').onsubmit=e=>{
  e.preventDefault()
  const m=meals[a.id] ||= {}
  if(!score||m[w])return
  m[w]={score,text:$('#rating textarea').value.trim(),again:$('#rating select').value}
  if(both(m))saved['food'+a.id]=true
  save();receipt(a,loc)
  if(both(m))showTaste(a);if(both(m))$('.duo').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480})
 }
}
async function foodPrint(){
 const {all,picks,sum,badges}=rankings()
 foodPopup('<h2>两个人的春城食谱</h2><div class="printbar">正在排版…</div><div class="proof"></div>')
 const version=cardVersion,active=()=>version===cardVersion&&modal.open
 const bar=$('.printbar')
 try{
  const rows=[]
  for(const a of all){
   const m=meals[a.id]
   const review=w=>names[w]+'  '+m[w].score+' 星 · '+m[w].again+(m[w].text?'\n'+m[w].text:'')
   rows.push({title:a.name,text:review('me')+'\n'+review('him')+(m.cents!=null?'\n¥ '+(m.cents/100).toFixed(2):''),files:m.pic?await photos('meal:'+a.id):[]})
  }
  rows.push({title:'我们的口味榜',text:picks.map(([k,v])=>k+' · '+v).concat(badges.join('  '),'已记餐费 ¥ '+sum).filter(Boolean).join('\n'),files:[]})
  const canvas=document.createElement('canvas')
  const missing=await scrapbook(4,rows,canvas,active,true)
  if(!active())return
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!active())return
  const u=URL.createObjectURL(blob);urls.push(u)
  bar.innerHTML='<button onclick="kitchen()">返回图鉴</button>'+(missing?'有照片未加载':'')+'<a download="两个人的春城食谱.png" href="'+u+'">保存 PNG</a>'
  $('.proof').innerHTML='<img alt="双人美食手账" src="'+u+'">'
 }catch{bar.textContent='生成失败，请重试'}
}
function foodPins(){
 const all=menu()
 world.querySelectorAll('.pin').forEach((pin,n)=>{
  const p=points[n],local=all.filter(a=>a.loc===key(p[0],p[1]))
  if(!local.length)return
  let el=pin.querySelector('.snack')
  if(!el){el=document.createElement('i');pin.append(el)}
  el.className='snack'+(local.some(a=>both(meals[a.id]))?' tasted':'')
  el.innerHTML=scenes[local[0].icon]
 })
}
function showTaste(a){
 foodPins()
 const treat=document.createElement('div')
 treat.className='treat';treat.innerHTML=heart+scenes[a.icon]+heart
 modal.querySelector('.ticketHead').append(treat)
 setTimeout(()=>treat.remove(),2100)
}
const foodHeaderReady=true
foodPins()
