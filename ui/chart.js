function gradeCell(z,name){
 const grade=grades[z][name]
 if(!grade)return '<small title="该组合暂无标注"></small>'
 const original=!!originalGrades[z][name]
 return '<small class="'+(original?'fromExample':'fromTable')+'" title="'+name+'在'+Z[z]+' · '+(original?'原盘标注':'iztro 对照表')+'">'+grade+'</small>'
}
function gradeMatrix(){
 return '<table><thead><tr><th>星曜</th>'+[...Z].map(b=>'<th>'+b+'</th>').join('')+'</tr></thead><tbody>'+Object.keys(publicGrades).map(name=>'<tr><th>'+name+'</th>'+grades.map((row,z)=>'<td class="'+(c.at[name]===z?'currentGrade':'')+'">'+(row[name]||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
const escChart=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function corePanel(){
 const {profile:v,l,yg,life,bureau,input,hour,age}=c
 const num='一二三四五六七八九十',day=l.d===30?'三十':l.d===20?'二十':['初','十','廿'][Math.floor((l.d-1)/10)]+num[(l.d-1)%10]
 const date=gs(l.y-4)+'年'+(l.name.startsWith('闰')?'闰':'')+'正二三四五六七八九十冬腊'[l.n-1]+'月'+day+'日'+c.hourLabel+(c.roll?'（按次日）':'')
 const solar=v.lon&&+v.lon>=73&&+v.lon<=136?timestamp(generate({...v,correction:+v.correction||2}).clock):'未填经度'
 const ticks=Math.floor(age*360),other=[gs(l.y-4),gs(yg*2+1+l.n,l.n+1),...c.pillars.slice(2)]
 const colored=s=>[...s].map(k=>'<span style="color:'+['#23824d','#d03927','#a05a14','#404452','#135ac6']['0011223344420021123324'[(G+Z).indexOf(k)]]+'">'+k+'</span>').join('')
 const four=(name,arr)=>'<div>'+name+'<div class="four">'+arr.map(s=>'<span>'+colored(s)+'</span>').join('')+'</div></div>'
 const info='<strong>'+escChart(v.nickname||'命主')+'　'+'阳阴'[yg%2]+v.sex+' · '+['','','水二','木三','金四','土五','火六'][bureau]+'局</strong><br>'+correctionLabel(+v.correction||2)+' ≈ '+solar+'<br>钟表时间　'+timestamp(input)+'<br>农历　'+date+'<br>命主 '+('贪狼 巨门 禄存 文曲 廉贞 武曲 破军 武曲 廉贞 文曲 禄存 巨门'.split(' ')[life])+'　身主 '+('火星 天相 天梁 天同 文昌 天机'.split(' ')[mod(l.y-4,6)])+'　子年斗君 '+Z[c.duo]
 const luck=c.luck.slice(0,8).map(o=>'<div><strong>'+colored(o.name)+'</strong><br>'+(+iso(o.t).slice(0,4)-l.y+1)+'岁<br>'+iso(o.t).slice(0,4)+'</div>').join('')
 return '<div class="center"><div class="readout">'+info+'</div><div class="pair">'+four('节气四柱',c.pillars)+four('非节气四柱',other)+'</div><div>约 '+Math.floor(ticks/360)+'年'+Math.floor(ticks%360/30)+'月'+ticks%30+'天起运 · '+(c.bd>0?'顺':'逆')+'排（虚岁）</div><div class="luck8">'+luck+'</div><div>生年 '+[...'禄权科忌'].map((s,i)=>'<strong class="h'+i+'">'+s+'</strong>').join('　')+'　↓ 离心　↑ 向心</div></div>'
}
function renderPocket(){
 const host=$('pocket'),rows=detailsFor(c),z=selected
 const mains=Object.keys(c.at).slice(0,14)
 const title=i=>palace(i)+(i===c.life?'':'宫')
 const renderStars=arr=>arr.map(s=>{
 const h=H[c.yg].indexOf(s)
 return '<span>'+s+'<small>'+(grades[z][s]||'')+'</small>'+(h<0?'':'<b class="h'+h+'">'+'禄权科忌'[h]+'</b>')+'</span>'
 }).join('')||'无'
 const r=rows[z],pri=r.stars.filter(s=>mains.includes(s)),others=r.stars.filter(s=>!mains.includes(s))
 const cells=[5,6,7,8,4,9,3,10,2,1,0,11].map(i=>{
 const delta=mod(i-z),cl=delta===0?'sel':delta===6?'opposite':[4,8].includes(delta)?'related':''
 const stars=rows[i].stars.filter(s=>mains.includes(s))
 return '<button type="button" data-pocket="'+i+'" aria-pressed="'+(i===z)+'" class="'+cl+'"><strong>'+title(i)+'</strong><span>'+(stars.join(' ')||'空宫')+'</span><small>'+gs(c.pg(i),i)+(i===c.body?' · 身':'')+'</small></button>'
 }).join('')
 const mid='<div class="miniCore"><strong>'+['','','水二','木三','金四','土五','火六'][c.bureau]+'局 · '+(c.dir===1?'顺行':'逆行')+'</strong><div>命 '+Z[c.life]+'　身 '+Z[c.body]+'</div><div>'+c.pillars.slice(0,2).join('　')+'<br>'+c.pillars.slice(2).join('　')+'</div><small>'+(transit?levels[transit.k]+'命宫在'+Z[transit.target]:'点选宫位看详情')+'</small></div>'
 const context=view==='三合'?'三合 '+palace(z+4)+'、'+palace(z+8)+'　对宫 '+palace(z+6):view==='飞星'?fly(c.pg(z)):'生年 · '+fly(c.yg)
 const note=transit?'<div>'+levels[transit.k]+'叠宫　'+P[mod(z-transit.target)]+'　'+transit.pillars[transit.k]+'</div>':''
 const arrows=r.stars.flatMap(s=>[z,mod(z+6)].map((idx,n)=>{const h=H[c.pg(idx)].indexOf(s);return h<0?'':s+(n?'↑':'↓')+'禄权科忌'[h]})).filter(Boolean)
 host.innerHTML='<div class="miniGrid">'+mid+cells+'</div><div class="miniDetails" aria-live="polite"><div class="miniTop"><b>'+title(z)+' · '+gs(c.pg(z),z)+'</b><span>'+r.age+'–'+(r.age+9)+' 虚岁</span></div>'+note+'<div class="miniStars">'+(pri.length?renderStars(pri):'空宫')+'</div><div class="miniStars secondary">'+renderStars(others)+'</div><div>'+context+'</div>'+(arrows.length?'<div>自化　'+arrows.join('　')+'</div>':'')+'<div>流年　'+r.year+'<br>小限　'+r.minor+'</div><small>'+[r.cycle,r.doctor,r.general,r.annual].join(' · ')+'</small></div>'
 host.onclick=e=>{const btn=e.target.closest('button[data-pocket]');if(btn){selected=+btn.dataset.pocket;plate();host.querySelector('[data-pocket="'+selected+'"]').focus({preventScroll:true})}}
}
function centerHouse(){
 const el=$('pocket').offsetWidth?$('pocket').querySelector('[aria-pressed=true]'):$('plate').querySelector('[data-z="'+selected+'"]')
 el?.scrollIntoView({block:'center',inline:'center'})
}
let huaFilter=-1
const huaSteps=[]
let huaChart,huaTime,huaHouse
function syncHua(){
 const changed=huaChart!==c||huaTime!==transit
 if(changed||huaHouse!==selected)huaSteps.length=0
 if(changed)huaFilter=-1
 huaChart=c
 huaTime=transit
 huaHouse=selected
}
function huaNavigation(){
 const prev=huaSteps.at(-1)
 if(!prev)return ''
 const title=palace(prev.z)+(prev.z===c.life?'':'宫')
 return '<div class="huaNav"><button type="button" data-hback>← 返回'+title+' · '+['全部','化禄','化权','化科','化忌'][prev.filter+1]+'</button><span>已追踪 '+huaSteps.length+' 步</span><button type="button" data-hstart>回到起点</button></div>'
}
function incomingHua(z){
 const house=i=>palace(i)+(i===c.life?'':'宫')
 const entries=[]
 function collect(source,g,from){
  H[g].forEach((s,k)=>{
   if(c.at[s]!==z)return
   const kind=from===z?'离心自化':from===mod(z+6)?'对宫引动':from===c.life?'命宫飞入':''
   entries.push({source,g,s,k,kind,from})
  })
 }
 collect('生年',c.yg)
 for(let j=0;j<12;j++){
  const i=mod(c.life+j)
  collect(house(i)+'（'+gs(c.pg(i),i)+'）',c.pg(i),i)
 }
 if(transit)transit.pillars.slice(0,transit.k+1).forEach((p,i)=>collect(levels[i]+' '+p,G.indexOf(p[0])))
 const tabs=['全部','化禄','化权','化科','化忌'].map((label,j)=>{
  const n=entries.filter(r=>!j||r.k===j-1).length
  return '<button type="button" data-hfilter="'+(j-1)+'" aria-pressed="'+(huaFilter===j-1)+'">'+label+' '+n+'</button>'
 }).join('')
 const list=entries.filter(r=>huaFilter===-1||r.k===huaFilter).map(r=>{
  const label=r.source+' · '+G[r.g]+'干'
  const src=r.from==null?'<span>'+label+'</span>':'<button type="button" title="查看此宫的飞出与飞入" data-hsource="'+r.from+'">'+label+'</button>'
  return '<div class="huaPath">'+src+'<span>→ <b class="h'+r.k+'">'+r.s+'化'+'禄权科忌'[r.k]+'</b></span><small>'+r.kind+'</small></div>'
 }).join('')
 return '<section class="huaIn"><strong>飞入来源 · '+house(z)+'（'+gs(c.pg(z),z)+'）</strong><div class="huaTabs">'+tabs+'</div>'+
 (list||'<p>当前范围没有这类四化落入本宫。</p>')+
 '<small>点来源宫可追查上一层。按生年、十二宫干和已选时段分别列出，同干重复不代表作用加倍。</small></section>'
}
function bindHua(){
 const root=$('hua')
 root.onclick=e=>{
  const btn=e.target.closest('[data-hfilter],[data-hsource],[data-htarget],[data-hback],[data-hstart]')
  if(!btn)return
  const d=btn.dataset
  if(d.hfilter!=null){
   huaFilter=+d.hfilter
   root.querySelector('.huaIn').outerHTML=incomingHua(selected)
   root.querySelector('[aria-pressed=true][data-hfilter]').focus({preventScroll:true})
   return
  }
  let incoming=d.hsource==null
  if(d.hback!=null||d.hstart!=null){
   const step=d.hstart!=null?huaSteps.splice(0)[0]:huaSteps.pop()
   if(!step)return
   selected=step.z
   huaFilter=step.filter
   incoming=step.incoming
  }else{
   const next=+(d.hsource??d.htarget),filter=d.htarget!=null?+d.hk:-1
   if(next!==selected||filter!==huaFilter)huaSteps.push({z:selected,filter:huaFilter,incoming:!incoming})
   selected=next
   huaFilter=filter
  }
  huaHouse=selected
  plate()
  const el=incoming?root.querySelector('.huaIn'):root.querySelectorAll('.huaGroup')[1]
  el?.querySelector('button[aria-pressed=true],button[data-htarget]')?.focus({preventScroll:true})
  el?.scrollIntoView({block:'start'})
 }
}
function huaPanel(z,age){
 const house=i=>palace(i)+(i===c.life?'':'宫')
 const place=i=>house(i)+'（'+gs(c.pg(i),i)+'）'
 const group=(label,g,from,overlay)=>{
 const cells=H[g].map((star,k)=>{
 const i=c.at[star],same=from===i
 const layer=overlay==null?'':P[mod(i-overlay)]+(i===overlay?'':'宫')
 return '<button type="button" data-htarget="'+i+'" data-hk="'+k+'" title="反查落宫来源"><b class="h'+k+'">'+star+'化'+'禄权科忌'[k]+'</b> → '+place(i)+(same?' · 自化':'')+(layer?'<small>'+levels[transit.k]+'叠宫 · '+layer+'</small>':'')+'</button>'
 }).join('')
 return '<div class="huaGroup"><strong>'+label+' · '+G[g]+'干</strong><div class="huaGrid">'+cells+'</div></div>'
 }
 const power=g=>c.at[H[g][1]]
 const natalPower=power(c.yg),mine=c.pg(c.life),dest=power(mine)
 const child=palace(natalPower)==='子女'
 const reading=child?'家庭里，可观察子女是否更愿意自己作决定。若按带教关系看下属，可观察谁能独立拍板、谁承担结果，再对照官禄宫与交友宫。':'可从'+house(natalPower)+'相关事务入手，观察谁作决定、谁承担责任。'
 const check=dest===natalPower?'命宫飞权与生年权同宫，可进一步核对你是加强管理，还是把决定权交给对方。':'命宫飞权落在另一宫，不能据此认定你主动放权。'
 return group('生年四化',c.yg)+group(place(z)+'飞化',c.pg(z),z)+
 '<small>此宫也对应 '+age+'–'+(age+9)+' 虚岁大限，取同一宫干。括号内为本命落宫干支。</small>'+
 (transit?group(levels[transit.k]+'四化 · '+transit.pillars[transit.k],transit.g,null,transit.target):'')+
 incomingHua(z)+'<div class="huaNote"><strong>谁来拍板？</strong>　生年'+G[c.yg]+'干引动'+H[c.yg][1]+'化权，入'+place(natalPower)+'。'+reading+
 '<br><strong>是否主动放权？</strong>　命宫'+G[mine]+'干使'+H[mine][1]+'化权，入'+place(dest)+'。'+check+'判断是否授权，要看对方能否不经你批准就作决定。</div>'
}
function plate(){
 const z=selected,rows=detailsFor(c),order=[5,6,7,8,4,9,3,10,2,1,0,11],major=Object.keys(c.at).slice(0,14)
 const origin=view==='飞星'?c.pg(z):(transit?.g??c.yg)
 const arrow=(s,g,sign)=>{const k=H[g].indexOf(s);return k<0?'':'<span class="h'+k+'">'+sign+'禄权科忌'[k]+'</span>'}
 function star(s,i){
 const k=H[c.yg].indexOf(s),kind=major.includes(s)?'mainstar':!(s in c.at)?'tiny':/地空|地劫|火星|铃星|擎羊|陀罗/.test(s)?'bad':'good'
 return '<span class="astro '+kind+'"><span>'+s+'</span>'+gradeCell(i,s)+(k<0?'':'<span class="h'+k+'"><em>'+'禄权科忌'[k]+'</em></span>')+arrow(s,c.pg(i),'↓')+arrow(s,c.pg(mod(i+6)),'↑')+(view==='飞星'?arrow(s,origin,'飞'):transit?arrow(s,origin,'限年月日时'[transit.k]):'')+'</span>'
 }
 const points=['75,100','25,100','0,100','0,75','0,25','0,0','25,0','75,0','100,0','100,25','100,75','100,100']
 const lines=view==='三合'?'<svg class="trine" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="'+[0,4,8].map(n=>points[mod(z+n)]).join(' ')+'"/><polyline points="'+points[z]+' '+points[mod(z+6)]+'"/></svg>':''
 html('plate',corePanel()+lines+order.map(i=>{
 const r=rows[i],d=mod(i-z),focus=H[origin].some(s=>c.at[s]===i)
 const cls=!d?'chosen':view==='三合'?(d===6?'opp':d===4||d===8?'tri':''):focus?'tri':''
 const stars=r.stars.filter(s=>view!=='四化'||H[origin].includes(s)||H[c.yg].includes(s)||H[c.pg(i)].includes(s)||H[c.pg(mod(i+6))].includes(s))
 return '<button type="button" data-z="'+i+'" class="'+cls+'" aria-pressed="'+(!d)+'"><span class="cluster" style="--n:'+Math.max(9,stars.length)+'">'+stars.map(s=>star(s,i)).join('')+'</span>'+(transit?'<span class="overlayname">'+levels[transit.k]+' · '+P[mod(i-transit.target)]+'</span>':'')+'<span class="ages">流年 '+r.year+'<br>小限 '+r.minor+'</span><span class="bottom"><span><span class="doctor">'+r.doctor+'</span><br>'+r.general+'<br>'+r.annual+'</span><span class="decade">'+r.age+' ~ '+(r.age+9)+'<strong>'+palace(i)+(i===c.life?'':'宫')+'</strong></span><span class="branch">'+r.cycle+'<strong>'+gs(c.pg(i),i)+'</strong></span></span><span class="sig">'+(i===c.body?'身宫':'')+(i>=2&&c.pg(i)===c.yg?' 来因':'')+'</span></button>'
 }).join(''))
 $('plate').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=+b.dataset.z;plate()})
 renderPocket()
 drawTransit()
 html('rel',view==='三合'?'本宫 '+palace(z)+'　·　三合 '+palace(z+4)+'、'+palace(z+8)+'　·　对宫 '+palace(z+6):view==='飞星'?palace(z)+'飞化 '+fly(origin):'显示生年四化、自化与所选时段四化')
 syncHua()
 html('hua',huaNavigation()+huaPanel(z,rows[z].age))
 bindHua()
}
function natal(){
 const g=G.indexOf(c.pillars[2][0]),god=s=>['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印'][2*mod(Math.floor(G.indexOf(s)/2)-Math.floor(g/2),5)+(G.indexOf(s)%2===g%2?0:1)]
 const elements=[...c.pillars.join('')].map(s=>'木木火火土土金金水水水土木木土火火土金金土水'[(G+Z).indexOf(s)])
 html('bazi','<h2>四柱与五行</h2><div class="pillars">'+c.pillars.map((v,i)=>'<div>'+'年月日时'[i]+'柱<b>'+v+'</b>'+(i===2?'日主':god(v[0]))+'</div>').join('')+'</div>'+[...W].map(s=>'<span class="tag">'+s+' '+elements.filter(x=>x===s).length+'</span>').join('')+'<p class="muted">表层字数，未计藏干、月令强弱。日主 '+c.pillars[2][0]+'。</p><details><summary>八字大运 · '+(c.bd===1?'顺排':'逆排')+'</summary><small>约 '+c.age.toFixed(2)+' 周岁起运，交运日为估算</small><div class="pillars" style="display:grid;grid-template-columns:repeat(5,1fr)">'+c.luck.map(x=>'<div><b>'+x.name+'</b>'+god(x.name[0])+'<small>'+iso(x.t).slice(0,7)+'</small></div>').join('')+'</div></details>')
}

