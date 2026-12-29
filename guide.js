const newYearGuide=(()=>{
const ref=[
 ['划船项目说明','https://i.ifeng.com/c/8wgNz600SqN'],
 ['绿道租车与通行','https://zixun.kunming.cn/c/9487239.shtml'],
 ['湿地实景 · 云南网','https://society.yunnan.cn/system/2026/12/10/034215608.shtml'],
 ['昆明日落时间','https://365.wiki/cn/sun/kunming/'],
 ['建新园点评','https://you.ctrip.com/food/29/15939446.html'],
 ['乡村小榭点评','https://you.ctrip.com/food/29/5199281.html'],
 ['昆明天气','https://www.nmc.cn/publish/forecast/AYN/kunming.html']
]
const infos=[
 ['从酒店出发','打车预留 45 分钟','海埂大坝','前往海埂大坝','出门前，先把两件事问清楚','看一下湖边天气，再联系海洪湿地确认今天能否划船、几点停止售票。若下午停航，就把午饭和湖边散步安排得宽松一些。','晚起了怎么办？','直接去海埂大坝。把红塔西路改成顺路看花，最晚 11:30 收尾上午行程。',[6,0]],
 ['酒店出发','打车预留 45 分钟','海埂大坝','到了先去看海鸥','先看海鸥，再拍合照','把西山和湖面放在身后，一人站定，另一人等海鸥飞进画面时连拍。留一张没看镜头的照片，晚上放进手记。','人太多就换个位置','沿大坝找一段人少的开阔处，不用一直等热门机位。建议 09:40 开始往红塔西路方向走。',[1,6]],
 ['海埂大坝出发','步行衔接，预留 20 分钟','红塔西路','找一树冬樱','给找花留 20 分钟','到红塔西路靠湖一侧，先看沿途有没有开花。这里给的是街道搜索点，花期和具体位置要看现场。','没开花就直接去骑车','10:20 前离开，打开地图看去海埂公园西门的步行时间。如果距离过远，换车过去或缩短骑行。',[6]],
 ['红塔西路出发','步行或打车，预留 20 分钟','海埂公园西门','沿湖骑一小段','先看还车点，再扫码','西门是集合点，到附近绿道按现场指示找普通自行车。先核对计费、还车范围和可骑路段。建议骑 20 分钟后折返，11:30 前还车。','没车也能玩','换成沿湖散步。看到下车推行标志就推行，在指定地点停车。不要让找车占掉午饭时间。',[1]],
 ['还车后出发','预留 30 分钟找店','海埂公园','午饭与湖边散步','先吃饭，还是先散步？','想早点去湿地就吃碗米线。想慢慢坐一会儿就点两道云南菜。餐厅都在民族村一带，出发前查当天营业情况、排队与是否需购票进入。','下午怎么接上湿地？','13:30 看还剩多少时间。建议 13:50 前叫车，给打车、下车找入口和走到乘船点预留 40 分钟。',[4,5]],
 ['海埂公园出发','打车及步行预留 40 分钟','海洪湿地公园','去水杉林里划船','下车后先问排队时间','导航到海洪湿地公园，参考位置为湖滨东路与怡滨路交叉口。进园先找森林船售票点，确认双人同船、停航情况、末班和还船时间。','不划船也值得走一圈','沿开放栈道看水杉倒影，走到能看见湖面的地方。先问清闭园时间，再决定留不留下来看晚霞。',[0,2]],
 ['海洪湿地公园内','步行找开阔湖岸','海洪湿地公园','给日落留一小时','17:30 是就位时间','元旦昆明预计 18:30 日落。若公园开放时间允许，提前找一段朝西、视野开阔的湖岸。拍一张两个人的背影，之后就把手机收起来。','如果要提前闭园','按现场要求离园。时间充足再去海埂大坝，否则直接回酒店。提前在高德确认上车点。',[3,6]]
]
const search=q=>'https://uri.amap.com/search?keyword='+encodeURIComponent(q)+'&city='+encodeURIComponent('昆明')+'&callnative=1'
const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener">'+label+'</a>'

function content(n){
 const [from,via,q,subtitle,title,copy,alt,plan,refs]=infos[n]
 const boat=n===5
 const facts=boat?['森林船营业|09:00–17:30','透明船 1 小时|¥90 / 船','另付押金|¥100 / 船']:n===6?['到湖边|17:30','预计日落|18:30','回程|打车']:null
 return `<div class="travel"><span>${ico('map')} ${from} · ${via}</span>${link(search(q),n===0?'高德搜大坝':'高德定位')}</div>
 ${facts?'<div class="prices">'+facts.map(s=>'<div><small>'+s.split('|')[0]+'</small><strong>'+s.split('|')[1]+'</strong></div>').join('')+'</div>':''}
 ${boat?`<div class="boatBox"><h3>${tiles[3]} 还来得及划一小时吗？</h3>
 <div class="times"><label>到售票点<input type="time" id="arrive" value="14:30"></label><label>预计等船<select id="wait">${[0,15,30,45,60,90,120].map(m=>'<option value="'+m+'" '+(m===30?'selected':'')+'>'+m+' 分钟</option>').join('')}</select></label></div>
 <p id="advice" aria-live="polite"></p></div>
 <div class="boatInfo"><small>超时参考 ¥2 / 分钟。营业时间及价格以现场为准。</small><a href="tel:19988162938">咨询船票</a></div>`:''}
 ${n===4?`<h3>午餐吃什么？</h3><div class="restaurants">${[
 ['建新园过桥米线 · 民族村店','小锅米线、破酥饼','点评人均约 ¥38','建新园过桥米线 民族村店'],
 ['乡村小榭饭店','石屏豆腐、焖豆饭','价格看当日菜单','乡村小榭饭店 民族村']
 ].map(([name,menu,price,place])=>'<div><section><b>'+name+'</b><p>'+menu+'</p><small>'+price+'</small></section>'+link(search(place),'高德定位')+'</div>').join('')}</div>`:''}
 <h3>${title}</h3><p>${copy}</p><h3>${alt}</h3><p>${plan}</p>
 ${n===6?'<div class="sources">'+link(search('海埂大坝'),'备选 · 海埂大坝')+link(search('昆明酒店'),'查找酒店')+'</div>':''}
 <div class="sources">${refs.map(id=>link(ref[id][1],ref[id][0])).join('')}</div>
 <div class="neighbors">${n?'<button onclick="detail(2,'+(n-1)+')">‹ 上一站</button>':'<span></span>'}${n<6?'<button onclick="detail(2,'+(n+1)+')">下一站 · '+stops(2)[n+1][1]+' ›</button>':''}</div>`
}
function bind(n,focus){
 modal.classList.add('newYear')
 const tabs=modal.querySelectorAll('.guideTabs button')
 function pick(j){
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
  $('#guideBody').hidden=j!==0
  $('#memoryBody').hidden=j!==1
  modal.scrollTop=0
 }
 tabs.forEach((b,j)=>b.onclick=()=>pick(j))
 pick(focus==='photo'||focus==='note'?1:0)
 if(n===5){
  function update(){
   const ready=$('#arrive').valueAsNumber/60000+Number($('#wait').value)
   const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
   $('#advice').textContent=!Number.isFinite(ready)?'请填到达时间。':ready<540?'项目参考 09:00 开始营业，请先确认。':ready>975?'建议改走栈道。按 17:30 结束、预留 15 分钟还船倒推，最好在 16:15 前上船。':'约 '+clock(ready)+' 上船，'+clock(ready+60)+' 还船。按 17:30 结束估算，能留出至少 15 分钟余量。先问末班时间再买票。'
  }
  $('#arrive').oninput=$('#wait').onchange=update;update()
 }
}
return {content,bind}
})()
function openGuideLink(){
 const m=location.hash.match(/^#day3-([0-6])$/)
 if(!m)return
 history.replaceState(null,'',location.pathname+location.search)
 show(2);detail(2,Number(m[1]))
}
window.addEventListener('hashchange',openGuideLink)
openGuideLink()
