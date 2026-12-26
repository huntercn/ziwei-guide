(()=>{
 const el=id=>document.getElementById(id), city=el('city'),query=el('query'),order=el('order'),body=document.querySelector('tbody')
 const center='西安·临潼'
 el('origin').textContent=(window.cityLongitudes[center]/1e6).toFixed(6)+'°'
 const cities=Object.entries(window.cityLongitudes).map(([name,x])=>({name,lon:x/1e6,relative:Math.round((x-window.cityLongitudes[center])*240/1e6),delta:(x/1e6-120)*240})).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'))
 for(const c of cities)city.add(new Option(c.name,c.name))
 city.value=center
 // NOAA solar calculator, equation of time in seconds (apparent minus mean).
 function equation(ms){
   const t=(ms/86400000+2440587.5-2451545)/36525,r=Math.PI/180
   const L=(280.46646+t*(36000.76983+0.0003032*t))*r,M=(357.52911+t*(35999.05029-0.0001537*t))*r
   const e=0.016708634-t*(0.000042037+0.0000001267*t)
   const tilt=23+(26+(21.448-t*(46.815+t*(0.00059-t*0.001813)))/60)/60+0.00256*Math.cos((125.04-1934.136*t)*r)
   const y=Math.tan(tilt*r/2)**2,s=Math.sin
   return 240/r*(y*s(2*L)-2*e*s(M)+4*e*y*s(M)*Math.cos(2*L)-0.5*y*y*s(4*L)-1.25*e*e*s(2*M))
 }
 const time=s=>new Date(s*1000).toISOString().slice(11,19)
 const offset=s=>(Math.round(s)<0?'−':'+')+time(Math.abs(Math.round(s)))
 const day=s=>s<0?'前一天 ':s>=86400?'次日 ':''
 const clock=s=>day(s)+time(s)
 let rows=[]
 function tick(){
   const ms=Date.now(),bj=Math.floor(ms/1000)+28800,sec=bj%86400,eq=equation(ms)
   el('date').textContent=new Date(bj*1000).toISOString().slice(0,10)+' · 星期'+'日一二三四五六'[new Date(bj*1000).getUTCDay()]
   el('now').textContent=time(sec);el('equation').textContent=offset(eq)
   const diff=cities[city.selectedIndex].relative
   el('relative').textContent=time(sec+diff);el('difference').textContent=day(sec+diff)+(diff===0?'与北京时间同步':'相对北京时间 '+offset(diff))
   for(const {c,cells} of rows){
     const solar=sec+Math.round(c.delta+eq)
     cells[3].textContent=clock(sec+c.relative)
     cells[4].textContent=clock(sec+Math.round(c.delta));cells[5].textContent=clock(solar)
     cells[6].textContent='子丑寅卯辰巳午未申酉戌亥'[Math.floor((solar+90000)/7200)%12]+'时'
   }
 }
 function render(){
   const list=cities.filter(c=>(c.name===center?'西安市临潼区 国家授时中心':c.name).includes(query.value.trim().replace(/市$/,''))||c.name.includes(query.value.trim()))
   if(order.selectedIndex!==2)list.sort((a,b)=>(a.lon-b.lon)*(order.selectedIndex?-1:1))
   body.replaceChildren();el('empty').hidden=!!list.length;el('count').textContent=list.length+' 个地点'
   rows=list.map(c=>{
     const tr=body.insertRow();tr.innerHTML='<td><button type="button"></button></td><td></td><td></td><td></td><td></td><td></td><td></td>'
     const btn=tr.querySelector('button');btn.textContent=c.name;btn.title='设为对比城市';btn.setAttribute('aria-pressed',String(c.name===city.value));btn.onclick=()=>{city.value=c.name;select()}
     if(c.name===center)btn.insertAdjacentHTML('afterend','<small style="display:block;color:var(--sub)">国家授时中心所在地</small>')
     tr.cells[1].textContent=c.lon.toFixed(4)+'°';tr.cells[2].textContent=offset(c.relative);return {c,cells:tr.cells}
   });tick()
 }
 function select(){for(const btn of body.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.textContent===city.value));tick()}
 query.oninput=render;order.onchange=render;city.onchange=select;render()
 function loop(){tick();setTimeout(loop,1010-Date.now()%1000)}loop();document.addEventListener('visibilitychange',tick)
})()
