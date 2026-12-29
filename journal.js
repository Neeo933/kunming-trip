icons.download='M12 3V15 M7 10L12 15L17 10 M4 16V21H20V16'
function exportButton(i){return '<button class="exportDay" onclick="journal('+i+')">'+ico('download')+' 导出当天手记</button>'}
function dayExports(){return '<h3>导出旅行手记</h3><div class="dayExports">'+days.map((a,i)=>'<button onclick="journal('+i+')">'+tiles[i]+a[1]+'</button>').join('')+'</div>'}
async function loadImg(src){
 const img=new Image();img.src=src;await img.decode();return img
}
async function journal(i,classic=false){
 const [name,date,weekday,color,entries]=days[i]
 popup('<h2>'+date+' · '+name+'</h2><div class="printbar"><button id="swapLayout">'+(classic?'换成剪贴簿':'查看时间线')+'</button><span>正在排版…</span></div><div class="proof"></div>',true)
 modal.classList.add('printing')
 const proof=$('.proof'),bar=$('.printbar'),version=cardVersion
 $('#swapLayout').onclick=()=>journal(i,!classic)
 const active=()=>version===cardVersion&&modal.open
 try{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const pine='#214f41',muted='#64776b',paper='#fffaf0'
 const font=(size,bold=400)=>ctx.font=bold+' '+size+'px "PingFang SC","Microsoft Yahei",sans-serif'
 function wrap(text){
  font(31)
  const lines=[]
  for(const para of text.split('\n')){
   let line=''
   for(const c of para){
    if(ctx.measureText(line+c).width>745){lines.push(line);line=''}
    line+=c
   }
   lines.push(line)
  }
  return lines
 }
 const art=await loadImg('art.webp')
 let Y=382,total=0,done=0,missing=0
 const rows=[]
 for(const [j,[time,title]] of entries.entries()){
  const k=key(i,j),checked=!!saved['done'+k],note=saved[k]?.trim(),gift=gifts[k]?.text
  const lines=note?wrap(note):[]
  if(checked)done++
  const files=await photos(k).catch(()=>{if(saved['pics'+k])throw Error('无法读取照片，请检查浏览器存储权限');return []})
  const columns=files.length<2?1:files.length===2||files.length===4?2:3
  const height=[0,440,312,238][columns]
  const row={time,title,checked,lines,files,columns,height,gift,y:Y}
  total+=files.length
  Y+=100+lines.length*48+(gift?52:0)+Math.ceil(files.length/columns)*(height+16)+36
  row.bottom=Y;rows.push(row);Y+=22
 }
 if(!active())return
 if(!classic){missing=await scrapbook(i,rows,canvas,active);if(!active())return}
 else {
 const H=Math.max(900,Y+136),scale=Math.min(1,15800/H,Math.sqrt(15000000/(1080*H)))
 canvas.width=Math.ceil(1080*scale);canvas.height=Math.ceil(H*scale);ctx.scale(scale,scale)
 function box(x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
 function label(text,x,y,size,ink=pine,bold=400,align='left'){
  font(size,bold);ctx.textAlign=align;ctx.fillStyle=ink;ctx.fillText(text,x,y)
 }
 box(0,0,1080,H,0,paper)
 box(0,0,1080,17,0,color)
 ctx.globalCompositeOperation='multiply'
 ctx.drawImage(art,(i%2)*627,Math.floor(i/2)*418,627,418,578,39,450,300)
 ctx.globalCompositeOperation='source-over'
 label('昆明跨年旅行   /   双人手记',66,89,29,muted,600)
 label(name,62,192,76,pine,800)
 label('DAY 0'+(i+1)+'    '+(i<2?'2026.':'2027.')+date+'   周'+weekday,67,256,32,pine,600)
 label('打卡 '+done+' / '+rows.length+' 站     ·     照片 '+total+' 张',67,315,29,muted)
 box(78,401,5,rows.at(-1).y-348,2,'#e5d8bb')
 for(const r of rows){
  if(!active())return
  const {time,title,checked,lines,files,columns,height,gift,y,bottom}=r
  box(120,y,904,bottom-y,26,'#eee4cf');box(120,y-5,904,bottom-y,26,'#ffffff')
  box(61,y+29,39,39,20,checked?pine:color)
  box(71,y+39,19,19,10,checked?'#f7ce67':paper)
  label(time,158,y+62,30,muted,600);label(title,339,y+64,37,pine,700)
  box(825,y+21,161,54,27,checked?'#e0f1df':'#f5f1e9')
  label(checked?'✓ 已打卡':'未打卡',905,y+58,26,checked?pine:muted,600,'center')
  let top=y+95
  if(gift){label('♥  '+gift,160,top+31,27,'#a46341',600);top+=52}
  for(const line of lines){label(line,160,top+32,31);top+=48}
  const width=(824-(columns-1)*14)/columns
  for(let f=0;f<files.length;f++){
   if(!active())return
   const url=URL.createObjectURL(files[f]),a=160+f%columns*(width+14),b=top+Math.floor(f/columns)*(height+16)+6
   box(a,b,width,height,14,'#f5f1e9')
   try{
    const img=await loadImg(url),ratio=Math.min(width/img.width,height/img.height)
    const W=img.width*ratio,B=img.height*ratio
    ctx.save();ctx.clip();ctx.drawImage(img,a+(width-W)/2,b+(height-B)/2,W,B);ctx.restore()
   }catch{missing++;label('照片读取失败',a+width/2,b+height/2,24,muted,400,'center')}
   finally{URL.revokeObjectURL(url)}
  }
 }
 label('风里旅行记    ·    昆明',66,H-62,28,muted,600)
 label('♥     '+String(i+1).padStart(2,'0')+'   /   06',1010,H-62,29,color,700,'right')
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('图片过大，生成失败')
 if(!active())return
 const url=URL.createObjectURL(blob);urls.push(url)
 const image=document.createElement('img');image.src=url;image.alt=name+'旅行手记预览';proof.append(image)
 const dl=document.createElement('a')
 dl.href=url;dl.download='昆明旅行手记_'+date+'_'+name+(classic?'_时间线':'_剪贴簿')+'.png';dl.innerHTML=ico('download')+' 保存 PNG'
 bar.querySelector('span').textContent=missing?missing+' 张照片未能加载':'可长按图片保存'
 bar.append(dl)
 }catch(err){if(active())bar.textContent='手记生成失败，请重试。'+err.message}
}
