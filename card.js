icons.camera='M3 7H7L9 4H15L17 7H21V20H3Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13'
icons.pen='M4 20L5 15L17 3L21 7L9 19Z M14 6L18 10'
function mark(i,j){
 const k=key(i,j)
 saved['done'+k]=!saved['done'+k]
 if(saved['done'+k])saved.last=k
 else if(saved.last===k)delete saved.last
 save()
 const scroll=panel.scrollTop
 render();panel.scrollTop=scroll
 const idx=points.findIndex(p=>p[0]===i&&p[1]===j)
 if(idx>=0){
  const b=world.querySelectorAll('.pin')[idx].querySelector('b')
  b.innerHTML=(d<0?flag:symbolFor(i,j))+badge(saved['done'+k])
  b.animate([{scale:1},{scale:1.45},{scale:1}],{duration:450})
 }
 if(outing?.k===k){tray.querySelector('.quick')?.remove();toolsRow()}
}
let dbPromise,urls=[],cardVersion=0
function releasePhotos(){cardVersion++;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
modal.addEventListener('close',()=>{if(!modal.open)releasePhotos()})
function photoStore(){
 return dbPromise ||= new Promise((resolve,reject)=>{
  const r=indexedDB.open('kunming-dates',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('photos')
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
}
async function photos(k,files){
 const db=await photoStore()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos',files?'readwrite':'readonly'),s=tx.objectStore('photos')
  const q=files?s.put(files,k):s.get(k)
  tx.oncomplete=()=>resolve(files||q.result||[])
  tx.onabort=()=>reject(tx.error)
 })
}
function detail(i,j,focus){
 const [time,t,desc,q]=stops(i)[j],k=key(i,j),done='done'+k
 const link='https://uri.amap.com/search?keyword='+encodeURIComponent(q)+'&city='+encodeURIComponent(i===3&&q!==hotel?'玉溪':'昆明')+'&callnative=1'
 const artIndex=kind(i,j)==='flower'?4:q===hotel?0:i
 popup(`<article class="post">
 <div class="posthead">
 <div class="stampArt" style="background-position:${artIndex%2*100}% ${Math.floor(artIndex/2)*50}%"></div>
 <div class="serial">DAY 0${i+1}　/　${days[i][1]}</div>
 <h2>${t}</h2><div class="when">${symbolFor(i,j)} ${time} · ${days[i][0]}</div>
 </div>
 ${i===2?`<div class="guideTabs"><button>${j===4?'攻略与午餐':j===5?'攻略与划船':'游玩攻略'}</button><button>照片与手记</button></div>
 <div id="guideBody" class="inside">${newYearGuide.content(j)}</div>`:''}
 <div class="inside" id="memoryBody"><p>${desc}</p>
 <a class="where" href="${link}" target="_blank" rel="noopener">${ico('plane')}<span>${q}</span> ↗</a>
 <button class="tasteHere" onclick="kitchen('${k}')">${scenes.food} 此站美食 · 双人评分</button>
 <div class="photoHeading"><b>我们的照片</b><small id="total"></small></div>
 <div class="film"><button id="upload">${ico('camera')}<span>添加照片</span></button></div>
 <input hidden multiple type="file" accept="image/*" id="picker">
 <div id="photomsg" role="status"></div>
 <label class="notebook"><b>随手记</b><small id="savedMsg">自动保存</small><textarea rows="2" placeholder="今天在这里，最想记住的是…"></textarea></label>
 <small class="privacy">照片和手记仅保存在此浏览器</small>
 </div>
 <div class="postfoot"><button id="route">${ico('map')} 当天路线</button><button id="done"></button></div></article>`)
 modal.classList.add('card')
 if(i===2)newYearGuide.bind(j,focus)
 const version=cardVersion,live=()=>version===cardVersion&&modal.open
 const field=$('textarea'),picker=$('#picker'),upload=$('#upload'),film=$('.film'),msg=$('#photomsg')
 field.value=saved[k]||''
 field.oninput=()=>{saved[k]=field.value;try{save();$('#savedMsg').textContent='✓ 已保存'}catch{$('#savedMsg').textContent='未保存，空间不足'}}
 $('#route').onclick=()=>{show(i)}
 const button=$('#done')
 function update(){button.innerHTML=ico('check')+(saved[done]?'已打卡 · 撤销':'打卡此站');button.classList.toggle('marked',!!saved[done])}
 update()
 button.onclick=()=>{mark(i,j);update();modal.close();}
 let files=[]
 function paint(){
  if(!live())return
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
  film.querySelectorAll('.thumbPic').forEach(el=>el.remove())
  $('#total').textContent=files.length?files.length+' 张':''
  files.forEach((file,index)=>{
   const url=URL.createObjectURL(file);urls.push(url)
   const b=document.createElement('button');b.className='thumbPic';b.innerHTML='<img alt="旅行照片 '+(index+1)+'" src="'+url+'">'
   b.onclick=()=>{
    const view=document.createElement('dialog');view.className='lightbox'
    view.innerHTML='<img alt="照片预览" src="'+url+'"><div><button>返回</button><button>移除此照片</button></div>'
    document.body.append(view);view.onclose=()=>view.remove()
    view.querySelector('button').onclick=()=>view.close()
    const del=view.querySelector('button:last-child')
    del.onclick=()=>{del.textContent='确认移除';del.onclick=()=>{view.close();commit(files.filter((_,n)=>n!==index))}}
    view.showModal()
   }
   film.append(b)
  })
 }
 async function commit(next){
  if(!live())return
  upload.disabled=true;film.inert=true
  try{
   await photos(k,next);files=next;saved['pics'+k]=next.length;save()
   if(live()){paint();msg.textContent=next.length?'已保存在本机':''}
  }catch{if(live())msg.textContent='保存失败，请检查浏览器可用空间'}
  finally{upload.disabled=false;film.inert=false}
 }
 const ready=photos(k).then(a=>{files=a;paint()}).catch(()=>{msg.textContent='无法读取照片，请开启浏览器本地存储';upload.disabled=true})
 upload.onclick=()=>picker.click()
 picker.onchange=async()=>{
  const incoming=Array.from(picker.files);picker.value=''
  if(!incoming.length)return
  msg.textContent='正在读取…';await ready
  const valid=[]
  for(const f of incoming){
   if(!f.type.startsWith('image/'))continue
   const img=new Image(),url=URL.createObjectURL(f);img.src=url
   try{await img.decode();valid.push(f)}catch{}finally{URL.revokeObjectURL(url)}
  }
  if(valid.length)await commit([...files,...valid])
  if(valid.length<incoming.length)msg.textContent='有照片无法读取，请选择 JPG、PNG 或 WebP'
 }
 if(focus==='note')field.focus()
 if(focus==='photo')picker.click()
}
