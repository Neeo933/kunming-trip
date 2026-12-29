// Each print is measured before painting. The original files stay on the device.
let paperFont
function loadInk(){
 return paperFont ||= new Promise(resolve=>{
  const l=document.createElement('link')
  l.rel='stylesheet';l.href='ink/hand.css'
  l.onload=l.onerror=resolve
  document.head.append(l)
 })
}
async function scrapbook(day,rows,canvas,active,foodMode=false){
 const ctx=canvas.getContext('2d'),date=days[day][1]
 const titles=['落地的时候，已经是晚上','今年的最后一页，留在昆明','把新年的第一天，浪费在湖边','去抚仙湖，收集一点蓝','今天的春城，有花香','把昆明装进行李箱']
 const place=foodMode?'昆明 · 美食':['昆明','昆明 · 翠湖','昆明 · 滇池','澄江 · 抚仙湖','昆明','昆明'][day]
 const title=foodMode?'两个人的春城食谱':titles[day],ink='#202e45',red='#a64136'
 let seed=78+day,missing=0
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const items=[],notes=[],marks=[]
 for(const [j,r] of rows.entries()){
  const text=foodMode?r.text:saved[key(day,j)]?.trim()||r.gift||''
  if(!r.files.length){if(text)notes.push({title:r.title,text});else if(r.checked)marks.push(r.title);continue}
  for(const [n,file] of r.files.entries()){
   const url=URL.createObjectURL(file)
   try{
    const image=await loadImg(url)
    items.push({file,ratio:image.width/image.height,title:r.title,text:n===0?text:''})
   }catch{missing++;if(!n&&text)notes.push({title:r.title,text})}
   finally{URL.revokeObjectURL(url)}
   if(!active())return
  }
 }
 await loadInk()
 const letters=[title,place,...marks,...items.flatMap(x=>[x.title,x.text]),...notes.flatMap(x=>[x.title,x.text]),'昆明风里旅行记'].join('')
 await document.fonts.load('40px "Long Cang"',letters).catch(()=>{})
 if(!active())return
 const ops=[]
 function font(size){ctx.font=size+'px "Long Cang","Kaiti SC",KaiTi,STKaiti,serif'}
 function lines(text,size,width){
  if(!text)return []
  font(size)
  return text.split('\n').flatMap(p=>{
   const out=[];let line='',w=0
   for(const a of p){
    const len=ctx.measureText(a).width+1
    if(line&&w+len>width&&!/[，。！？、；：”）]/.test(a)){out.push(line);line='';w=0}
    line+=a;w+=len
   }
   return out.concat(line)
  })
 }
 function hand(text,x,y,size,angle=0,color=ink,max=980){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);font(size);ctx.fillStyle=color
  let width=0
  for(const a of text)width+=ctx.measureText(a).width+1
  if(width>max)ctx.scale(max/width,max/width)
  for(const a of text){
   ctx.save();ctx.translate(0,(rand()-.5)*size*.055);ctx.rotate((rand()-.5)*.062);ctx.fillText(a,0,0);ctx.restore()
   ctx.translate(ctx.measureText(a).width+1,0)
  }
  ctx.restore()
 }
 function line(path,color=ink,size=2.5){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(new Path2D(path))
 }
 function sketch(x,y,n){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.08)
  const paths=['M0 13 Q22 1 45 25 Q59 2 87 4 M75 42 Q89 35 104 47 Q120 32 134 35','M0 24 Q54 33 112 15 L86 44 Q57 52 23 45 Z M36 56 L92 0 M31 60 L38 47 L45 54 Z M-12 68 q22 -8 39 0 M70 63 q27 8 52 -4','M0 5 Q56 43 123 2 M100 0 L126 0 L118 23','M1 10 Q23 -3 46 8 T90 5 M23 30 Q45 19 64 29 T120 26']
  line(paths[n%4]);ctx.restore()
 }
 function blossom(x,y,scale){
  ctx.save();ctx.translate(x,y);ctx.rotate(.33);ctx.scale(scale,scale)
  ctx.shadowColor='#95503233';ctx.shadowBlur=6;ctx.shadowOffsetY=5
  for(let n=0;n<5;n++){
   ctx.rotate(Math.PI*.4)
   ctx.fillStyle=['#dfa49eba','#efc1adb8','#dea199af'][n%3]
   ctx.fill(new Path2D('M0 0 C-50 -30 -26 -78 0 -66 C28 -82 45 -21 0 0'))
   for(let j=-2;j<3;j++)line('M0 0 Q'+j*9+' -32 '+j*8+' -55','#9f65553b',1)
  }
  ctx.shadowColor='transparent'
  for(let n=0;n<24;n++){
   ctx.rotate(2.4);const len=7+rand()*15;line('M0 0 L0 '+len,'#987138',1)
   ctx.fillStyle='#bb862e';ctx.beginPath();ctx.arc(0,len,2,0,7);ctx.fill()
  }
  ctx.restore()
 }
 function tape(x,y,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  ctx.fillStyle='#e6d7bb98';ctx.fillRect(-72,-19,144,38)
  for(let n=0;n<38;n++){ctx.fillStyle='rgba(255,255,244,'+rand()*.19+')';ctx.fillRect(-72-rand()*3,n-19,144+rand()*6,1)}
  ctx.restore()
 }
 function print(item,x,y,w,h,angle,caption='',taped=true){
  ops.push(async()=>{
   const url=URL.createObjectURL(item.file)
   ctx.save()
   try{
    const img=await loadImg(url)
    ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.translate(-w/2,-h/2)
    ctx.shadowColor='#67472845';ctx.shadowBlur=10;ctx.shadowOffsetY=8
    ctx.fillStyle='#fffdf8';ctx.fillRect(-12,-12,w+24,h+(caption?80:24))
    ctx.shadowColor='transparent'
    ctx.drawImage(img,0,0,w,h)
    if(caption)hand(caption,9,h+50,39,-.014,ink,w-12)
    if(taped)tape(w*.28,-8,-.15)
   }finally{ctx.restore();URL.revokeObjectURL(url)}
  })
 }
 function memo(item,x,y,w,index,allowSketch=true){
  const body=lines(item.text,39,w),height=76+body.length*51
  ops.push(()=>{
   ctx.save();ctx.translate(x,y);ctx.rotate((index%2?.021:-.028)*Math.min(1,700/height))
   hand(item.title,0,36,40,0,ink,w)
   const len=Math.min(w,item.title.length*39)
   line('M0 48 Q'+len/2+' 53 '+len+' 44',ink,2)
   body.forEach((t,n)=>hand(t,0,108+n*51,39,0,ink,w))
   if(allowSketch)sketch(22,height+12,index)
   ctx.restore()
  })
  return height+(allowSketch?92:0)
 }
 let y=227
 // A landscape print, a tilted instant photo, and a small opposite print.
 function cluster(a,b,c){
  const top=y,ah=Math.min(447,646/a.ratio),aw=ah*a.ratio
  print(a,42,top,aw,ah,-.058)
  const info=memo(a,aw+101,top+24,915-aw,2)
  const by=top+Math.max(ah-56,info+42)
  const bh=Math.min(440,338/b.ratio),bw=bh*b.ratio
  const short=b.text&&lines(b.text,36,bw-10).length===1
  print(b,1010-bw,by,bw,bh,.106,short?b.text:b.title,false)
  if(!short&&b.text)notes.push(b)
  const cy=top+ah+88,ch=Math.min(364,314/c.ratio),cw=ch*c.ratio
  print(c,73,cy,cw,ch,-.055)
  const cHeight=memo(c,435,cy+20,201,1)
  ops.push(()=>blossom(1006,by+bh-52,.86))
  y=Math.max(cy+ch,cy+20+cHeight,by+bh+85)+105
 }
 let idx=0
 while(idx<items.length){
  const a=items[idx],b=items[idx+1],c=items[idx+2],top=y
  if(!foodMode&&c&&a.ratio>1.12&&b.ratio>.47&&c.ratio>.5&&c.text.length<=16&&a.text.length<=32){
   cluster(a,b,c);idx+=3;continue
  }
  if(!foodMode&&!b&&a.ratio>1.16){
   const height=Math.min(680,951/a.ratio),width=height*a.ratio
   print(a,(1080-width)/2,top,width,height,-.032)
   const text=lines(a.text||a.title,44,855)
   ops.push(()=>text.forEach((t,n)=>hand(t,85,top+height+95+n*58,44,-.012,ink,855)))
   y=top+height+110+text.length*58
  }else{
   const reverse=idx%2===1,h=Math.min(620,620/a.ratio),w=h*a.ratio
   const x=reverse?1022-w:54
   print(a,x,top,w,h,reverse?.061:-.047)
   const mh=memo(a,reverse?67:w+119,top+32,891-w,idx)
   if(idx===0||idx%3===2)ops.push(()=>blossom(reverse?x:x+w,top+h-12,.74))
   y+=Math.max(h,mh+48)+116
  }
  idx++
 }
 if(!items.length){
  const art=await loadImg('art.webp')
  ops.push(()=>{ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(art,day%2*627,Math.floor(day/2)*418,627,418,202,202,676,451);ctx.restore()})
  y=692
 }
 for(const [n,item] of notes.entries()){
  const top=y
  y+=memo(item,n%2?196:88,top,792,n,false)+46
  if(!n)ops.push(()=>blossom(964,top+29,.56))
 }
 const foot=lines(marks.join('  ·  '),34,838)
 const H=Math.ceil(y+foot.length*50+106)
 const scale=Math.min(1.4,15600/H,Math.sqrt(14700000/(1080*H)))
 canvas.width=Math.floor(1080*scale);canvas.height=Math.ceil(H*scale)
 ctx.scale(scale,scale)
 const grain=document.createElement('canvas');grain.width=grain.height=256
 const g=grain.getContext('2d'),paper=g.createImageData(256,256)
 for(let n=0;n<paper.data.length;n+=4){
  const v=(rand()+rand()-1)*12
  paper.data.set([249+v,242+v,231+v,255],n)
 }
 g.putImageData(paper,0,0);ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,1081,H+1)
 const headline=title.includes('，')?title.replace('，','，|').split('|'):[title]
 headline.forEach((s,n)=>hand(s,52+(n?66:0),headline.length===1?135:86+n*76,72,-.027,ink,677))
 if(day===2)sketch(528,130,3)
 ctx.save();ctx.translate(825,64);ctx.rotate(.037)
 ctx.strokeStyle=red;ctx.lineWidth=2.8;ctx.beginPath();ctx.roundRect(-22,-38,239,57,9);ctx.stroke()
 ctx.fillStyle=red;ctx.font='bold 34px monospace';ctx.fillText(foodMode?'12.30–01.04':(day<2?'2026.':'2027.')+date,-5,2)
 hand(place,-21,77,40,-.045,ink,232);ctx.restore()
 for(const op of ops){if(!active())return;await op()}
 foot.forEach((s,n)=>hand(s,62,y+n*50+30,34,-.008,'#806047',855))
 ctx.save();ctx.translate(963,H-85);line('M0 8 C-48 -47 -24 -57 -4 -22 C20 -68 50 -38 0 8',red,4);ctx.restore()
 return missing
}
