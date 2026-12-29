const $=s=>document.querySelector(s), icons={
plane:'M2 10 22 2 15 22 10 14Z M10 14 22 2',
map:'M3 5 9 3 15 6 21 4V19L15 21 9 18 3 20Z M9 3V18 M15 6V21',
list:'M8 5H21 M8 12H21 M8 19H21 M3 5H4 M3 12H4 M3 19H4',
heart:'M12 21 3 12C-2 4 7 0 12 6C17 0 26 4 21 12Z',
date:'M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20',
next:'M9 6 15 12 9 18',
home:'M2 11 12 3 22 11 M5 9V21H19V9 M10 21V14H14V21',
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
flower:'M12 7C7 -2 1 7 7 10C-3 10 3 21 9 16C6 25 18 25 15 16C22 21 26 10 17 10C23 7 17 -2 12 7Z M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
bird:'M2 5Q9 6 12 12Q17 5 22 7L15 15Q10 20 5 16L2 17 7 12Z',
food:'M3 3V8Q3 12 7 12Q11 12 11 8V3 M7 3V21 M19 21V3Q14 7 15 14H19',
leaf:'M4 20 15 9 M6 17Q0 7 12 6Q17 6 20 3Q22 23 6 17',
sun:'M2 17H22 M6 21H18 M6 17A6 6 0 0 1 18 17 M12 3V6 M4 7 6 9 M20 7 18 9',
cup:'M3 9H17V14Q17 21 10 21Q3 21 3 14Z M17 10Q25 10 19 16H17 M8 3V6 M12 3V6',
reset:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M12 1V5 M12 19V23 M1 12H5 M19 12H23 M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
check:'M4 12 10 18 21 6'}
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const map=$('#map'),world=$('#world'),panel=$('#panel'),modal=$('#modal'),aside=$('aside')
$('#brand').innerHTML=tiles[0]+'<span>昆明跨年旅行<small>2026.12.30 – 2027.01.04</small></span>'
$('#nav').innerHTML='<button onclick="list()" aria-label="行程清单">'+ico('list')+'<span>行程</span></button>'
$('#collect').innerHTML=heart+'<span>手账</span>';$('#collect').ariaLabel='旅行手账'
$('#reset').innerHTML=ico('reset')
let d=-1,x,y,z,w,h,ox,oy,mobile
let saved=JSON.parse(localStorage.getItem('kunming27')||'{}')
const save=()=>localStorage.setItem('kunming27',JSON.stringify(saved))
const stops=i=>days[i][4], key=(i,j)=>i+'-'+j, nDone=()=>Object.keys(saved).filter(k=>k.startsWith('done')&&saved[k]).length
const overview=[[1,1,37,18,'西南联大'],[1,8,56,29,'翠湖公园'],[4,0,23,32,'篆新市场'],[0,0,73,32,'酒店'],[2,1,25,53,'海埂大坝'],[2,5,55,42,'海洪湿地'],[4,4,64,68,'斗南花市'],[3,1,77,60,'月亮湾'],[3,3,88,76,'小湾村'],[5,1,86,19,'长水机场']]
function view(anim=true){
world.classList.toggle('move',anim)
x=Math.max(map.clientWidth-w*z,Math.min(!mobile&&d>=0?342:0,x));y=Math.max(2*oy-h*z,Math.min(0,y))
world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';world.style.setProperty('--inv',1/z)}
function fit(){
mobile=innerWidth<=760
let W=map.clientWidth,H=map.clientHeight,L=mobile||d<0?0:342,A=W-L,B=H
w=mobile?W*1.48:W;h=H
if(!mobile&&W<1150)w=Math.max(w,760)
ox=L+A/2;oy=B/2
world.style.width=w+'px';world.style.height=h+'px'
let cx=mobile?64:50,cy=50;z=1
if(d>=0){
let pts=stops(d)
let axes=[4,5].map(k=>pts.map(s=>s[k])),[a,b]=axes.map(v=>Math.min(...v)),[c,e]=axes.map(v=>Math.max(...v))
cx=(a+c)/2;cy=(b+e)/2;z=Math.max(mobile?1.5:1.3,Math.min(5,(A-115)*100/w/(c-a),(B-215)*100/h/(e-b)))
}
x=ox-w*cx*z/100;y=oy-h*cy*z/100-(d<0?0:mobile?0:14);view()
}
function zoom(f,a=ox,b=oy){let nz=Math.min(10,Math.max(1,z*f));x=a-(a-x)*nz/z;y=b-(b-y)*nz/z;z=nz;view();locate()}
$('#plus').onclick=()=>zoom(1.3);$('#minus').onclick=()=>zoom(.77);$('#reset').onclick=()=>{fit();follow();locate()}
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.87:1.15,e.clientX,e.clientY-map.offsetTop)}
window.onresize=()=>{draw();fit();follow();locate()}
function draw(){
let pts=d<0?overview.map(p=>p.slice()):stops(d).flatMap((s,j)=>j&&s[4]==stops(d)[j-1][4]&&s[5]==stops(d)[j-1][5]?[]:[[d,j,s[4],s[5],s[1]]])
if(innerWidth<=760&&d<0)pts.forEach((p,i)=>p.splice(2,2,...[[41,19],[59,27],[40,32],[74,35],[40,47],[56,43],[64,65],[81,58],[83,73],[85,21]][i]))
const lines=d<0?[[0,1,3,9],[0,2,4],[1,5,6,7,8]]:[pts.map((_,i)=>i)]
let html='<svg class="routes" viewBox="0 0 1000 1000" preserveAspectRatio="none">'
for(let line of lines){let p='';line.forEach((i,j)=>{let [, ,a,b]=pts[i];if(!j)p='M'+a*10+' '+b*10;else{let u=pts[line[j-1]];p+=' Q'+((a+u[2])*5+ (j%2?30:-30))+' '+((u[3]+b)*5+26)+' '+a*10+' '+b*10}})
html+='<path class="route" d="'+p+'" vector-effect="non-scaling-stroke" fill="none" stroke="#53704788" stroke-width="7" stroke-linecap="round"/><path class="route" d="'+p+'" vector-effect="non-scaling-stroke" fill="none" stroke="'+(d<0?'#fffde3':days[d][3])+'" stroke-width="4" stroke-linecap="round"/>'}
html+='</svg>'
if(d<0){html+='<div class="water" style="left:42%;top:70%">滇池</div><div class="water" style="left:76%;top:78%">抚仙湖</div>'
if(!pos){let last=pts.find(p=>saved.last===key(p[0],p[1]))||pts.find(p=>saved.last&&p[0]===Number(saved.last.split('-')[0]))
let ax=last?last[2]+(last[2]>75?-9:9):66,ay=last?last[3]+5:51
pos=[ax,ay]}
for(let i=0;i<10;i++)html+='<div class="spark" style="left:'+(32+i*17%18)+'%;top:'+(48+i*19%32)+'%;animation-delay:-'+i*.4+'s">✦</div>'}
pts.forEach(([i,j,a,b,t],k)=>{
let done=saved['done'+key(i,j)]
html+='<button aria-label="'+t+'" class="pin '+(d<0?'':'small')+'" style="--c:'+days[i][3]+';left:'+a+'%;top:'+b+'%;animation-delay:'+k*.03+'s" disabled><b>'+(d<0?flag:symbolFor(i,j))+badge(done)+'</b><span>'+t+'</span></button>'})
points=pts
world.innerHTML=html
world.append(actor)
if(typeof foodHeaderReady!=="undefined"&&foodHeaderReady)foodPins()
if(!pos)pos=[pts[0][2],pts[0][3]]
place()

}
function show(i){
stopWalk()
station=null;endDate()
pos=null;d=i;modal.close();aside.classList.remove('open');render();draw();fit()
if(i>=0){
 const p=points.find(p=>saved.last===key(i,p[1]))||points[0]
 pos=[p[2]+(p[2]>73?-1:1)*100*(mobile?53:91)/(w*z),p[3]+4]
 place();follow()
}
locate();panel.scrollTop=0}
function render(){
document.body.classList.toggle('day',d>=0)
$('#dates').innerHTML=days.map(([name,date],i)=>'<button aria-pressed="'+(d===i)+'" onclick="show('+(d===i?-1:i)+')">'+tiles[i]+'<span>'+date+'<small>'+name+'</small></span></button>').join('')
panel.innerHTML=d<0?'':'<button class="back" onclick="show(-1)">'+ico('map')+'全部行程</button><h2>'+days[d][0]+'</h2><div class="meta">DAY 0'+(d+1)+'　'+days[d][1]+' 周'+days[d][2]+'</div>'+exportButton(d)+rows(d)+(d>0&&d<5?'<button class="primary" onclick="detail(0,0)">返回酒店 · 导航</button>':'')
}
function rows(i){return stops(i).map(([time,t],j)=>'<button class="stop" style="--c:'+days[i][3]+'" onclick="detail('+i+','+j+')"><b>'+time+'</b><i>'+symbolFor(i,j)+badge(saved['done'+key(i,j)])+'</i><span>'+t+'</span>'+ico('next')+'</button>').join('')}
function popup(s,wide=false){releasePhotos();stopWalk();locate();modal.className=wide?'wide':'';modal.innerHTML='<button class="close" aria-label="关闭" onclick="modal.close()">×</button>'+s;modal.showModal();modal.scrollTop=0}
function list(){popup('<h2>行程清单</h2><div class="meta">昆明住宿 · 5 晚</div>'+days.map(([t,date],i)=>'<h3>'+date+'　'+t+'</h3>'+rows(i)).join(''),true)}
$('#collect').onclick=()=>{
let items=''
days.forEach(([,, , ,ss],i)=>ss.forEach(([time,t],j)=>{let k=key(i,j);if(saved[k]||saved['done'+k]||saved['pics'+k])items+='<button class="item" onclick="detail('+i+','+j+')">'+(saved['done'+k]?ico('check'):ico('book'))+t+(saved['pics'+k]?' · '+saved['pics'+k]+' 张':'')+'<small>'+days[i][1]+'</small>'+ico('next')+'</button>'}))
popup('<h2>旅行手账</h2><p>已打卡 '+nDone()+' 站 · 记录保存在当前浏览器</p>'+'<button class="exportDay" onclick="kitchen()">两个人的春城食谱 · 双人评分</button>'+dayExports()+album()+(items||'<p>靠近景点按 E，打卡或写下随手记，就能在这里回顾。</p>')+'<h3>美食心愿单</h3>'+['上山喝茶','汽锅鸡','云南烧烤','铜锅鱼','铜锅洋芋饭','豆花米线','烧饵块','泡水果','鲜花饼'].map((t,i)=>'<label class="item"><input type="checkbox" '+(saved['food'+i]?'checked':'')+' onchange="saved[\'food'+i+'\']=this.checked;save()">'+t+'</label>').join('')+'<p class="meta">见手青有中毒风险，建议选择可食用的栽培菌料理。</p>')}
$('#grip').onclick=()=>aside.classList.toggle('open')
let start
$('#grip').ontouchstart=e=>start=e.touches[0].clientY
$('#grip').ontouchend=e=>{let dy=e.changedTouches[0].clientY-start;if(Math.abs(dy)>12){e.preventDefault();aside.classList.toggle('open',dy<0)}}
modal.onclick=e=>{if(e.target==modal&&e.clientX<modal.getBoundingClientRect().left||e.target==modal&&e.clientX>modal.getBoundingClientRect().right)modal.close()}
