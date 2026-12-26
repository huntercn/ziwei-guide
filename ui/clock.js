(()=>{
 const el=id=>document.getElementById(id), city=el('city'),query=el('query'),order=el('order'),body=document.querySelector('tbody')
 const center='西安·临潼'
 el('origin').textContent=(window.cityLongitudes[center]/1e6).toFixed(6)+'°'
 const catalog={...window.cityIndex,...window.cityLongitudes}
 const featured=new Set('喀什 和田 伊宁 乌鲁木齐 拉萨 格尔木 芒市 西宁 成都 西安 郑州 武汉 北京 杭州 上海 长春 哈尔滨 抚远'.split(' '))
 const scope=el('scope')
 const cities=Object.entries(catalog).map(([name,x])=>({name,lon:x/1e6,relative:lintongCorrection(x/1e6).totalSeconds,delta:solarCorrection(0,x/1e6,0).longitudeSeconds})).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'))
 for(const c of cities)city.add(new Option(c.name,c.name))
 city.value=center
 const station=cities.find(c=>c.name===center)
 const time=s=>new Date(s*1000).toISOString().slice(11,19)
 const offset=s=>(Math.round(s)<0?'−':'+')+time(Math.abs(Math.round(s)))
 const day=s=>s<0?'前一天 ':s>=86400?'次日 ':''
 const clock=s=>day(s)+time(s)
 let rows=[]
 function tick(){
   const ms=Date.now(),bj=Math.floor(ms/1000)+28800,sec=bj%86400,eq=solarEquationSeconds(ms)
   el('date').textContent=new Date(bj*1000).toISOString().slice(0,10)+' · 星期'+'日一二三四五六'[new Date(bj*1000).getUTCDay()]
   el('now').textContent=time(sec);el('equation').textContent=offset(eq)
   const selected=cities[city.selectedIndex]
   const diff=el('basis').value==='solar'?solarCorrection(ms,selected.lon,eq).totalSeconds:selected.relative
   el('relative').textContent=time(sec+diff);el('difference').textContent=day(sec+diff)+(diff===0?'与北京时间同步':'相对北京时间 '+offset(diff))
   for(const {c,cells} of rows){
     const solar=sec+solarCorrection(ms,c.lon,eq).totalSeconds
     cells[3].textContent=clock(sec+c.relative)
     cells[4].textContent=clock(sec+Math.round(c.delta));cells[5].textContent=clock(solar)
     cells[6].textContent='子丑寅卯辰巳午未申酉戌亥'[Math.floor((solar+90000)/7200)%12]+'时'
   }
 }
 function render(){
   const key=query.value.trim().replace(/市$/,'')
   const list=cities.filter(c=>c===station||(key?c.name.includes(key):scope.value==='all'||featured.has(c.name)||c.name===city.value))
   if(order.selectedIndex!==2)list.sort((a,b)=>(a.relative-b.relative||a.lon-b.lon)*(order.selectedIndex?-1:1))
   el('empty').hidden=!!list.length||!key||'西安市临潼区国家授时中心西安·临潼'.includes(key)
   
   body.replaceChildren();el('count').textContent=list.length+' 个地点'
   rows=list.map(c=>{
     const tr=body.insertRow();if(c===station)tr.classList.add("station");tr.innerHTML='<td><button type="button"></button></td><td></td><td></td><td></td><td></td><td></td><td></td>'
     const btn=tr.querySelector('button');btn.textContent=c.name;btn.title='设为对比城市';btn.setAttribute('aria-pressed',String(c.name===city.value));btn.onclick=()=>{city.value=c.name;select()}
     if(c.name===center)btn.insertAdjacentHTML('afterend','<small style="display:block;color:var(--sub)">国家授时中心所在地</small>')
     tr.cells[1].textContent=c.lon.toFixed(4)+'°';tr.cells[2].textContent=offset(c.relative);return {c,cells:tr.cells}
   });tick()
 }
 function select(){for(const btn of body.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.textContent===city.value));tick()}
 query.oninput=render;order.onchange=render;scope.onchange=()=>{query.value='';render()};city.onchange=()=>{query.value='';render()};el('basis').onchange=tick;render()
 function loop(){tick();setTimeout(loop,1010-Date.now()%1000)}loop();document.addEventListener('visibilitychange',tick)
})()
