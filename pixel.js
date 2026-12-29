const colors={k:'#263d37',a:'#583929',b:'#945339',t:'#d4934f',o:'#ffb539',w:'#fff9df',r:'#fa4f43',d:'#af352d',p:'#ff9ba1',s:'#ffd3a0',m:'#85d8b3',g:'#43946e',l:'#aadff5',c:'#4696cf',n:'#395a82'}
function pixel(rows){
let r=rows.split('/'),out='<svg aria-hidden="true" viewBox="0 0 '+Math.max(...r.map(x=>x.length))+' '+r.length+'" shape-rendering="crispEdges">'
r.forEach((row,y)=>[...row].forEach((v,x)=>{if(colors[v])out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[v]+'"/>'}))
return out+'</svg>'}
const heart=pixel('.kk..kk./krrkkrrk/kwrrrrrk/krrrrrrk/.krrrrk./..kddk../...kk...')
const flag=pixel('.kk........./kook.kkk..../.kkkkrrrkkk./.kwkrrwrrrk./.kwkrrrrrdk./.kwkkrrdddk./.kwk.kkkddk./.kwk....kkk./.kwk......../.kwk......../.kwk......../.kkk........')
const tiles=[
'....kkkk..../...kwwwk..../..kkkkkkkk../.koottoootk./.koottowotk./.kkkttkkkkk./.koottoootk./.koottoootk./.kttttttttk./..kkkkkkkk../...k....k...',
'.....kk...../....krrk..../..kkrrrrkk../kkrddddddrkk/.kkkkkkkkkk./..krwrrwrk../..krwrrwrk../.kkkkkkkkkk./kttttttttttk/kkkkkkkkkkkk',
'......k...../.....kwk..../..kk.kwwkk../.kwwkwwwwkk./kwwwkwwwkwok/.kwwwwwwwkk./..kkwwwkk.../.kwkkkk...../..k........./..ccc..ccc..',
'.....k....../....kkk...../...kwklk..../..kwwkllk.../.kwwwklllk../kwwwwkllllk./.kkkkkkkkkk./.ktttttttk../..kaaaaak.../ccckkkkkcccc',
'..kk...kk.../.kppk.krrk../.kppk.krrk../..kk...kk.../kmkgkkkgkmk./.kgkpppkgk../..kkpppkk.../.kttkkkttk../.kotttttok../..kotttok.../...kkkkk....',
'.........kk./........kwk./....kk.kwwk./..kkwwkwwk../.kwwwwwwk.../..kkwwwk..../.kkwwwwk..../kwwkklwk..../.kk..klk..../......k.....'].map(pixel)
