function dashboard(chart,profile){
const r=document.getElementById('ziwucycle'),q=s=>r.querySelector(s),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),split=s=>s.split(' ')

const gan=G,zhi=Z,palace=P,firstYear=chart.start,span=chart.end-firstYear+1,age0=chart.bureau,limit=i=>mod(i*chart.dir),pos=i=>mod(chart.life+i)
const gz=arr(12,i=>gs(chart.pg(pos(i)),pos(i))),hua=H.map(row=>row.map(name=>[name,mod(chart.at[name]-chart.life)]))
const birthPillars=chart.pillars
const mark=(name,i)=>{const symbol=g=>['禄','权','科','忌'][H[g].indexOf(name)]||''
const a=symbol(chart.yg),b=symbol(chart.pg(pos(i))),d=symbol(chart.pg(pos(i+6)))
return name+a+(b?'↓'+b:'')+(d?'↑'+d:'')}
const main=arr(12,i=>chart.stars[pos(i)].filter(x=>!['文昌','文曲','左辅','右弼','天魁','天钺','地空','地劫','火星','铃星','天马','禄存','擎羊','陀罗'].includes(x)).map(x=>mark(x,i)).join(' · ')||'空宫')
const help=arr(12,i=>chart.stars[pos(i)].filter(s=>['天魁','天钺','地空','地劫','火星','铃星','天马','禄存','擎羊','陀罗'].includes(s)))
const sub=arr(12,i=>chart.stars[pos(i)].filter(x=>['文昌','文曲','左辅','右弼'].includes(x)).map(x=>mark(x,i)).concat(help[i]).join(' '))
const gods=arr(10,i=>{let g=gan.indexOf(birthPillars[2][0]);return split('比肩 劫财 食神 伤官 偏财 正财 七杀 正官 偏印 正印')[2*mod(Math.floor(i/2)-Math.floor(g/2),5)+(i%2===g%2?0:1)]})
const labels=split('大限 流年 流月 流日 流时'),monthNames=split('正 二 三 四 五 六 七 八 九 十 十一 腊'),day=86400000
const months=y=>years[y-1901]
let state=[],rows=[]

const topics=split('综合 事业 财富 感情 人际 身心'),targets=[[0,4,8,6],[4,0,6],[8,3,2],[10,2,6],[5,11,6],[7,2,0]]
const actions=['兼顾工作安排、收支与外部变化','确认项目权限与交付期限','核对预算、合同与回款安排','与伴侣讨论共同安排','提前明确分工与责任','安排休息，留意生活节奏']

const luck=chart.luck.map(x=>x.name)
const star=arr(12,i=>65+help[i].reduce((n,a)=>n+(['禄存','天魁','天钺'].includes(a)?4:['天马'].includes(a)?0:-3),0)+hua[chart.yg].reduce((n,[_,p],j)=>n+(p===i?[10,6,4,-10][j]:0),0))
const self=arr(12,i=>[i,mod(i+6)].reduce((n,z)=>n+hua[chart.pg(pos(z))].reduce((a,[_,p],j)=>a+(p===i?[5,3,2,-5][j]:0),0),0))
const elements='水木火土金',elem=c=>'木木火火土土金金水水水土木木土火火土金金土水'[(gan+zhi).indexOf(c)]

const counts=arr(5,i=>[...birthPillars.join('')].filter(v=>elem(v)===elements[i]).length),dayIndex=elements.indexOf(elem(birthPillars[2][0])),boost=mod(dayIndex-1,5)
const strong=counts[dayIndex]+counts[boost]+([dayIndex,boost].includes(elements.indexOf(elem(birthPillars[1][1])))?1:0)>=5
const prefs=arr(5,i=>(strong?[-10,14,9,6,-6]:[14,-6,-9,-10,12])[mod(i-dayIndex,5)])
const value=c=>prefs[elements.indexOf(elem(c))]
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
const weights=[20,20,15,15,15,10,5],factors=split('五行喜忌 运支冲合 本命星情 大限四化 周期四化 三方四正 自化叠化')
let topic=0,active=1,layer=0
const turn=chart.luck.map(x=>Math.floor(x.t/day)*day),periods=(t,u)=>[null,...luck].map((name,i)=>({name,ratio:Math.max(0,Math.min(u,turn[i]??u)-Math.max(t,turn[i-1]??t))/(u-t)})).filter(x=>x.ratio>0)
function evaluate(o){
 const focus=targets[topic],target=focus[0],rel=p=>p===target?1:focus.includes(p)?.5:0
 const fly=g=>hua[g].reduce((sum,[s,p],i)=>sum+rel(p)*[28,18,14,-32][i],0)
 const cycles=o.chain.slice(1),ds=o.chain[0],mix=fn=>o.runs.reduce((sum,l)=>sum+(l.name?fn(l.name):0)*l.ratio,0)
 const pair=s=>(value(s[0])+value(s[1]))/2
 const clash=s=>birthPillars.map(v=>v[1]).reduce((n,z)=>n+(Math.abs(zhi.indexOf(s[1])-zhi.indexOf(z))===6?-9:(zhi.indexOf(s[1])+zhi.indexOf(z))%12===1?5:0),0)
 const moved=(target+o.p)%12
 const terms=[o.level?pair(o.pillar)*.65+mix(pair)*.35:mix(pair),mix(s=>value(s[1])+clash(s))+(o.level?clash(o.pillar):0),mean(focus.map(p=>star[p]))-65,fly(ds),cycles.length?mean(cycles.map(fly)):fly(chart.yg),mean([4,6,8].map(d=>star[(moved+d)%12]))-65,self[target]+fly(chart.yg)*.25+o.chain.slice(1).reduce((s,g,i)=>s+([chart.yg,...o.chain.slice(0,i+1)].includes(g)?fly(g)*.35:0),0)]
 o.delta=terms.map((x,i)=>Math.min(35,Math.max(-65,x))*weights[i]/100)
 o.v=Math.round(65+o.delta.reduce((x,y)=>x+y,0))
 o.moved=moved
 return o
}
function build(state,rows){
 const [a,b,c,d]=state,year=firstYear+a*10+b
 const init=(name,tick,p,pillar,t,u,parent)=>evaluate({name,tick,p,pillar,t,u,g:gan.indexOf(pillar[0]),chain:[...(parent?.chain||[]),gan.indexOf(pillar[0])],level:parent?.chain.length||0,runs:periods(t,u)})
 const first=y=>months(y)[0].t
 const end=y=>{let last=months(y).at(-1);return last.t+last.len*day}

 rows[0]=arr(Math.ceil(span/10),i=>init((age0+i*10)+'–'+Math.min(age0+9+i*10,age0+span-1)+'虚岁 '+gz[limit(i)],age0+10*i,limit(i),gz[limit(i)],first(firstYear+10*i),end(Math.min(chart.end,firstYear+9+10*i))))
 rows[1]=arr(Math.min(10,span-10*a),i=>{let y=firstYear+a*10+i;return init(y+' '+gs(y-4),y,mod(y-4-chart.life),gs(y-4),first(y),end(y),rows[0][a])})
 const ms=months(year),yr=rows[1][b]
 state[2]=Math.min(c,ms.length-1)
 rows[2]=ms.map(m=>init(m.name,m.name.replace('月',''),mod(yr.p+chart.duo+m.n-1),gan[(yr.g*2+m.n+1)%10]+zhi[(m.n+1)%12],m.t,m.t+m.len*day,yr))
 const mo=rows[2][state[2]],m=ms[state[2]]
 state[3]=Math.min(d,m.len-1)
 rows[3]=arr(m.len,i=>{let t=m.t+i*day,n=(t/day+17+60000)%60;return init('农历'+(i+1)+'日 · '+iso(t),i+1,(mo.p+i)%12,gan[n%10]+zhi[n%12],t,t+day,mo)})
 const dt=rows[3][state[3]]
 rows[4]=arr(13,i=>{
 const j=i%12,hm=n=>String(clockEdges[n]).padStart(2,'0')+':00'
 return init(slotText(i)+'时 '+hm(i)+'–'+hm(i+1),slotText(i),(dt.p+j)%12,gan[(dt.g*2+j)%10]+zhi[j],slotStart(dt.t,i),slotStart(dt.t,i+1),dt)
 })
}
function data(){build(state,rows)}
function tabs(id,names,current,cb){
 let box=q(id);box.innerHTML=names.map((s,i)=>'<button type="button" aria-pressed="'+(current===i)+'">'+s+'</button>').join('')
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>cb(i))
}

function wxPlot(id,values,labels){
 const colors=['#226da3','#177960','#bf4937','#906342','#a57a20'],max=Math.max(...values,4)
 const pt=(i,v)=>[95+Math.sin(i*2*Math.PI/5)*v,86-Math.cos(i*2*Math.PI/5)*v]
 const pts=a=>a.map((v,i)=>pt(i,v*57/max).join(',')).join(' ')
 q(id).innerHTML='<div class="wxpair">'+['<svg viewBox="0 0 225 170">'+values.map((v,i)=>'<g transform="translate('+(i*44+22)+' 0)" text-anchor="middle" fill="'+colors[i]+'"><rect y="'+(115-v*88/max)+'" x="-11" width="22" height="'+v*88/max+'" rx="3"/><text y="'+(108-v*88/max)+'" font-size="12">'+Number(v.toFixed(1))+'</text><text y="135">'+elements[i]+'</text><text y="155" font-size="11">'+labels[i]+'</text></g>').join(''),'<svg viewBox="0 0 190 170">'+arr(4,i=>'<polygon points="'+pts(Array(5).fill(max*(i+1)/4))+'" fill="none" stroke="#cddbd7"/>').join('')+'<polygon points="'+pts(values)+'" fill="#22796822" stroke="#147364" stroke-width="2"/>'+values.map((v,i)=>{let [x,y]=pt(i,74);return '<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" fill="'+colors[i]+'">'+elements[i]+'</text>'}).join('')].map(x=>x+'</svg>').join('')+'</div>'
}
function showWx(o){
 tabs('#layers',['原局','叠加大运','再叠流年'],layer,i=>{layer=i;showWx(o)})
 const vals=counts.slice(),year=rows[1][state[1]]
 if(layer)year.runs.forEach(l=>{if(l.name)for(const c of l.name)vals[elements.indexOf(elem(c))]+=l.ratio})
 if(layer===2)for(const c of year.pillar)vals[elements.indexOf(elem(c))]++
 wxPlot('#dynamicwx',vals,vals.map(v=>v?'权重':'未见'))
 wxPlot('#preference',prefs.map(v=>v>10?4:v>0?3:v>-9?2:1),prefs.map(x=>x>10?'偏喜':x>0?'可用':x>-9?'少用':'慎增'))
 q('#dayinfo').textContent=birthPillars[2][0]+'日主 · '+(strong?'扶助较多':'扶助较少')
}
const birthNames=['年柱','月柱','日柱','时柱']
let allLinks=false
function links(run,extra){
 const cols=birthPillars.map((v,i)=>[birthNames[i],v])
 if(run)cols.push(['大运',run])
 extra.forEach((v,i)=>cols.push([labels[i+1],v]))
 const out=[],branches=cols.map(x=>x[1][1]),stems=cols.map(x=>x[1][0])
 const add=(kind,name,idx,note='')=>out.push({kind,name,idx,note,latest:Math.max(...idx)})
 const ids=(s,arr=branches)=>[...s].flatMap(c=>arr.flatMap((v,i)=>v===c?[i]:[]))
 const present=s=>[...s].every(c=>branches.includes(c))
 for(const [label,patterns] of [['三合','申子辰水 寅午戌火 亥卯未木 巳酉丑金'],['三会','亥子丑水 寅卯辰木 巳午未火 申酉戌金'],['三刑','寅巳申 丑未戌']]){
 for(const item of split(patterns)){
 const s=item.slice(0,3),e=item.slice(3)
 if(present(s))add(label,s+(e?' · '+e:''),ids(s))
 else if(label==='三合'&&branches.includes(s[1])){
 const two=[...s].filter(c=>branches.includes(c)).join('')
 if(two.length===2)add('半合',two+' · '+e,ids(two),'缺'+[...s].find(c=>!branches.includes(c)))
 }
 }}
 for(const [tag,seq] of [['天干五合','甲己 乙庚 丙辛 丁壬 戊癸'],['六合','子丑 寅亥 卯戌 辰酉 巳申 午未'],['六冲','子午 丑未 寅申 卯酉 辰戌 巳亥'],['六害','子未 丑午 寅巳 卯辰 申亥 酉戌'],['六破','子酉 丑辰 寅亥 卯午 巳申 未戌'],['相刑','子卯'],['暗合','寅丑 午亥 卯申']]){
 const arr=tag==='天干五合'?stems:branches
 for(const s of split(seq))if([...s].every(c=>arr.includes(c)))add(tag,s,ids(s,arr),tag==='暗合'?({'寅丑':'甲己','午亥':'丁壬','卯申':'乙庚'})[s]+'本气相合':'')
 }
 for(const z of zhi){
 const idx=ids(z),opp=zhi[(zhi.indexOf(z)+6)%12]
 if(idx.length>=2&&'辰午酉亥'.includes(z))add('自刑',z+z,idx)
 if(idx.length>=2&&!branches.includes(opp))add('暗冲候选',z+' → '+opp,idx,'对支未见')
 }
 if(run&&extra[0]===run)add('岁运并临',run,[4,5])
 for(let i=4;i<cols.length;i++)for(let j=0;j<Math.min(4,i);j++)if(cols[i][1]===cols[j][1])add('伏吟',cols[i][1],[j,i])
 return {cols,out:out.sort((a,b)=>b.latest-a.latest)}
}

function diagram(cols,relations){
 if(!relations.length)return ''
 const w=cols.length*57,x=i=>i*57+28.5
 const nodes=cols.map(([name,v],i)=>'<g><rect x="'+(i*57+3)+'" y="3" width="51" height="50" rx="7" fill="'+(i<4?'#eef4f2':'#fff1db')+'"/><text x="'+x(i)+'" y="21" font-size="12">'+name+'</text><text x="'+x(i)+'" y="43" font-weight="bold" font-size="17">'+v+'</text></g>').join('')
 const paths=relations.map((it,j)=>{
 const ids=[...it.idx].sort((a,b)=>a-b),color=/合|会/.test(it.kind)?'#087966':/冲|刑|破|害/.test(it.kind)?'#b44e30':'#6155a6'
 return '<g data-wire="'+j+'" stroke="'+color+'" stroke-width="2" fill="'+color+'" '+(j?'hidden="" style="display:none"':'')+'><path d="M'+x(ids[0])+' 75H'+x(ids.at(-1))+'" '+(it.kind.includes('暗')?'stroke-dasharray="4 3"':'')+'/>'+ids.map(i=>'<path d="M'+x(i)+' 54V75"/><circle cx="'+x(i)+'" cy="75" r="3"/>').join('')+'</g>'
 }).join('')
 return '<div class="wires"><svg width="100%" style="max-height:112px" viewBox="0 0 '+w+' 84" text-anchor="middle" fill="#25433d" aria-label="参与关系的干支连线">'+nodes+paths+'</svg><div class="wiretabs">'+relations.map((it,i)=>'<button aria-pressed="'+(!i)+'" data-wirepick="'+i+'">'+it.kind+' '+it.name+'</button>').join('')+'</div><div class="nums" aria-live="polite">'+relations.map((it,i)=>'<div data-info="'+i+'" '+(i?'hidden':'')+'>'+it.idx.map(k=>cols[k].join(' ')).join(' × ')+(it.note?' · '+it.note:'')+'</div>').join('')+'</div></div>'
}
const tagMemo=new Map()
function yearTags(j){
 if(tagMemo.has(j))return tagMemo.get(j)
 const y=firstYear+j,ms=months(y),runs=periods(ms[0].t,ms.at(-1).t+ms.at(-1).len*day)
 const tags=new Set(runs.length>1?['交运']:[])
 for(const l of runs){
 const {cols,out}=links(l.name,[gan[(y-4)%10]+zhi[(y-4)%12]])
 out.filter(t=>t.latest===cols.length-1&&['岁运并临','三合','三会','三刑','伏吟'].includes(t.kind)).forEach(t=>tags.add(t.kind))
 }
 const result=[...tags].join('、');tagMemo.set(j,result);return result
}
function showLinks(){
 const level=Math.max(1,active),yr=rows[1][state[1]],o=rows[level][state[level]],extra=rows.slice(1,level+1).map((list,i)=>list[state[i+1]].pillar)
 
 const box=q('#sybox')
 const groups=o.runs.map(run=>{
 const {cols,out}=links(run.name,extra)
 const start=run.name?turn[luck.indexOf(run.name)]:o.t,end=turn[luck.indexOf(run.name)+1]??o.u
 const line=it=>'<div class="syrow"><b>'+it.kind+'</b><div>'+it.name+'<small>'+it.idx.map(i=>cols[i].join(' ')).join(' × ')+(it.note?' · '+it.note:'')+'</small></div></div>'
 const fresh=out.filter(t=>t.latest===cols.length-1),old=out.filter(t=>t.latest!==cols.length-1)
 return '<div style="margin-top:10px"><strong>'+(run.name||'起运前')+(run.name?'大运':'')+'</strong>　<span class="nums">'+iso(Math.max(o.t,start))+' 至 '+iso(Math.min(end,o.u)-day)+'</span></div><div class="sygrid">'+cols.map(([name,v],i)=>'<div class="'+(i>=4?'added':'')+'">'+name+'<b>'+v+'</b>'+(i===2?'日主':gods[gan.indexOf(v[0])])+'</div>').join('')+'</div>'+diagram(cols,allLinks?out:fresh)+(fresh.length?'':'<div class="nums">本期未命中所列关系</div>')+(allLinks?'<div class="nums">原局及上层已有关系</div>'+old.length+' 项已加入连线选项':'')
 }).join('')
 box.innerHTML='<div class="rowline"><strong>岁运关系 · '+yr.name+'</strong><button id="linkfilter">'+(allLinks?'只看'+labels[level]+'参与':'展开原局与上层')+'</button></div><div class="nums">紫微 '+rows[0][state[0]].pillar+'大限　·　按'+labels[level]+'查看　·　柱下为天干十神</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:8px">'+rows[1].map((x,i)=>'<button data-sy="'+i+'" aria-pressed="'+(i===state[1])+'">'+x.name+'</button>').join('')+'</div>'+groups+'<details><summary>取法与分数的关系</summary><div class="nums">沿用看板农历年、月和约定交运日。三合、三会须三支齐全，只列组合，不判合化。半合须有子午卯酉中的旺支。暗合限寅丑、午亥、卯申。暗冲候选为同支出现至少两次且对支未见，仅作观察。多柱同支并列显示。新增关系不额外加减分，原评分已简化计入部分六合与六冲。</div></details>'
 box.querySelectorAll('.wires').forEach(group=>{
 group.querySelectorAll('[data-wirepick]').forEach(btn=>btn.onclick=()=>{
 const index=btn.dataset.wirepick
 group.querySelectorAll('[data-wire]').forEach(g=>{g.removeAttribute('hidden');g.style.display=g.dataset.wire===index?'':'none'})
 group.querySelectorAll('[data-info]').forEach(el=>el.hidden=el.dataset.info!==index)
 group.querySelectorAll('[data-wirepick]').forEach(el=>el.setAttribute('aria-pressed',el===btn))
 })
 })
 q('#linkfilter').onclick=()=>{allLinks=!allLinks;showLinks()}
 box.querySelectorAll('[data-sy]').forEach(btn=>btn.onclick=()=>{panels[current].k=1;choose(1,+btn.dataset.sy)})
}
function show(){
 const o=rows[active][state[active]],focus=targets[topic],run=o.runs.map(l=>(l.name||'起运前')+(o.runs.length>1?' '+(100*l.ratio).toFixed(1)+'%':'')).join(' → ')
 const lines=[o.level?o.pillar+'属'+[...o.pillar].map(elem).join('、'):'按大运干支加权',run,focus.map(i=>palace[i]+star[i]).join(' · '),gz[limit(state[0])]+'大限',o.level?o.chain.slice(1).map(i=>gan[i]).join('、')+'干':'生年'+gan[chart.yg]+'干',[4,6,8].map(k=>palace[(o.moved+k)%12]).join('、'),palace[focus[0]]+' · 生年及重复引动']
 const span=iso(o.t)+(o.u-o.t>day?' 至 '+iso(o.u-day):'')
 q('#explain').innerHTML='<div class="rowline"><strong>'+topics[topic]+' · '+labels[active]+' '+o.pillar+'　'+o.v+' 分</strong><span class="nums">'+span+'</span></div><p>八字大运　'+run+'　·　紫微落'+palace[o.p]+'</p>'+factors.map((s,i)=>'<div class="factor"><span>'+s+' '+weights[i]+'%</span><span class="nums">'+lines[i]+'</span><b style="color:'+(o.delta[i]>=0?'#086963':'#a25030')+'">'+(o.delta[i]>0?'+':'')+o.delta[i].toFixed(2)+'</b></div>').join('')+'<p>基准 65 分 · '+actions[topic]+'</p><details open><summary>各层四化 · 本命落宫</summary>'+[chart.yg,...o.chain].map((g,i)=>'<div class="nums">'+(i?labels[i-1]:'生年')+' '+gan[g]+'　'+hua[g].map(([s,p],j)=>s+'禄权科忌'[j]+'入'+palace[p]).join(' · ')+'</div>').join('')+'</details>'
 showWx(o)
}

const panels=[{k:1,type:1}]
let current=0
function activate(i){current=i;active=panels[i].k;paint()}
function addChart(){
 const k=(active+1)%5
 panels.push({k,type:1})
 activate(panels.length-1)
 q('#fig'+current).scrollIntoView({block:'nearest'})
}
function removeChart(i){
 if(panels.length===1)return
 panels.splice(i,1)
 activate(current>i?current-1:Math.min(current,panels.length-1))
}

const calendarIndex=arr(span,i=>months(firstYear+i).map((m,j)=>({...m,y:i,j}))).flat()
const epoch=calendarIndex[0].t,lastMonth=calendarIndex.at(-1),days=(lastMonth.t-epoch)/day+lastMonth.len
const totals=[Math.ceil(span/10),span,calendarIndex.length,days,days*13]
const dayMap=new Uint16Array(days)
calendarIndex.forEach((m,i)=>dayMap.fill(i,(m.t-epoch)/day,(m.t-epoch)/day+m.len))
function locate(k,i){
 const d=k===4?Math.floor(i/13):i,month=k===2?i:dayMap[d],m=calendarIndex[month]
 const y=k===0?i*10:k===1?i:m.y
 return [Math.floor(y/10),y%10,k<2?0:m.j,k<3?0:d-(m.t-epoch)/day,k===4?i%13:6]
}
function absIndex(k){
 const d=(rows[3][state[3]].t-epoch)/day
 return [state[0],state[0]*10+state[1],dayMap[d],d,d*13+state[4]][k]
}
function stamp(k,i){
 if(k===0)return rows[0][i].name
 if(k===1)return String(firstYear+i)
 if(k===2){const m=calendarIndex[i];return (firstYear+m.y)+'年'+m.name}
 return iso(epoch+Math.floor(i/(k===4?13:1))*day)+(k===4?' '+slotText(i%13)+'时':'')
}
let cachedTopic=-1
const cache=totals.map(n=>new Uint8Array(n))
function ensureScores(k,start,end){
 if(cachedTopic!==topic){cache.forEach(a=>a.fill(255));cachedTopic=topic}
 const scores=cache[k]
 if(k<4){
 for(let i=start;i<end;){
 if(scores[i]!==255){i++;continue}
 const c=locate(k,i),s=[];build(c,s)
 const base=i-c[k]
 s[k].forEach((v,j)=>scores[base+j]=v.v)
 i=base+s[k].length
 }
 return scores
 }

 for(let i=start;i<end;){
 if(scores[i]!==255){i++;continue}
 const d=Math.floor(i/13),m=calendarIndex[dayMap[d]],t=epoch+d*day
 const yr=firstYear+m.y,mg=(((yr-4)%10)*2+m.n+1)%10
 const n=(t/day+17+60000)%60,chain=[chart.pg(pos(limit(Math.floor(m.y/10)))),(yr-4)%10,mg,n%10],runs=periods(t,t+day)
 const hourPos=mod(yr-4-chart.life+chart.duo+m.n-1+(t-m.t)/day)
 for(let slot=0;slot<13;slot++){
 const j=slot%12,g=(n*2+j)%10
 scores[d*13+slot]=evaluate({chain:[...chain,g],runs:periods(slotStart(t,slot),slotStart(t,slot+1)),level:4,pillar:gan[g]+zhi[j],p:(hourPos+j)%12}).v
 }
 i=d*13+13
 }
 return scores
}
function childEdge(k,i){
 if(i===totals[k])return totals[k+1]
 if(k===0)return i*10
 if(k===1)return dayMap[(months(firstYear+i)[0].t-epoch)/day]
 if(k===2)return (calendarIndex[i].t-epoch)/day
 return i*13
}
function plot(g){
 const p=panels[g],{k,type}=p,host=q('#chart'+g),total=totals[k],sel=absIndex(k)
 const local=sel-state[k],size=rows[k].length
 if(p.key!==k){p.key=k;p.start=local;p.count=size;p.sel=sel}
 if(p.sel!==sel&&(sel<p.start||sel>=p.start+p.count))p.start=Math.max(0,Math.min(total-p.count,sel-Math.floor(p.count/2)))
 p.sel=sel
 const start=p.start,count=p.count,end=start+count,w=Math.max(210,host.clientWidth||320)
 const n=Math.min(count,Math.floor((w-44)/(type?4:6))),pitch=(w-44)/n,x=i=>33+pitch*(i+.5),body=pitch*.79
 const edge=j=>start+Math.floor(count*j/n),index=sel<start||sel>=end?-2:Math.ceil((sel-start+1)*n/count)-1
 const child=!type&&k<4,at=i=>child?childEdge(k,i):i
 const scores=ensureScores(child?k+1:k,Math.max(0,at(start)-1),at(end))
 const vals=[],bars=[],list=[]
 for(let j=0;j<n;j++){
 const left=edge(j),right=edge(j+1),a=at(left),b=at(right)
 let open=scores[!type&&k===4&&a?a-1:a],high=open,low=open,sum=0
 for(let t=a;t<b;t++){let v=scores[t];sum+=v;high=Math.max(high,v);low=Math.min(low,v)}
 bars.push([open,high,low,scores[b-1]])
 vals.push(type?+(sum/(b-a)).toFixed(1):(high+low)/2)
 const label=stamp(k,left),tick=k===0?age0+left*10:k===2?(count>24?label.slice(0,4):calendarIndex[left].name):k>=3?(count>(k===4?4745:365)?label.slice(0,7):k===4&&count<=13?slotText(left%13):k===4&&count<60?label.slice(8):label.slice(5,10)):label
 list.push({name:label+(right>left+1?' 至 '+stamp(k,right-1):''),tick})
 }
 if(type)bars.length=0
 const domain=type?vals:bars.flat(),lo=Math.max(0,Math.floor((Math.min(60,...domain)-3)/5)*5),hi=Math.min(100,Math.ceil((Math.max(60,...domain)+3)/5)*5)
 const y=v=>16+151*(hi-v)/(hi-lo),step=Math.ceil((k===0?22:k===1?38:55)/pitch)
 const desc=i=>list[i].name+'　'+(type?vals[i]+' 分':bars[i].map((v,b)=>'开高低收'[b]+' '+v).join('　')+'　中点 '+vals[i])
 const events=k===1?arr(n,j=>arr(edge(j+1)-edge(j),t=>edge(j)+t).filter(v=>yearTags(v))):[]
 const pins=events.map((years,j)=>years.length?'<path fill="#8b5412" d="M'+x(j)+' 1l4 5 -4 5 -4 -5Z"/>':'').join('')
 if(k===1){
 const strip=q('#years'+g)

 const nearby=events.flat(),every=arr(span,i=>i).filter(i=>yearTags(i))
 strip.innerHTML='<div class="rowline"><span class="nums" aria-live="polite"></span><button type="button" class="zoomreset" aria-controls="yearlist'+g+'"></button></div><div class="eventstrip" id="yearlist'+g+'"></div>'
 const toggle=strip.querySelector('button'),listBox=strip.querySelector('.eventstrip'),title=strip.querySelector('span')
 function syncYears(){
  const years=p.expanded?every:nearby
  title.textContent='◆ 关键年份 · '+(p.expanded?firstYear+'–'+chart.end:'当前范围')+' · '+years.length+' 个'
  toggle.setAttribute('aria-expanded',String(!!p.expanded))
  toggle.textContent=p.expanded?'收起':'展开全部（'+every.length+'）'
  listBox.style.maxHeight=p.expanded?'none':'105px'
  listBox.style.overflow=p.expanded?'visible':'auto'
  listBox.innerHTML=years.map(j=>'<button type="button" data-jump="'+j+'" aria-pressed="'+(j===sel)+'">'+(firstYear+j)+' '+yearTags(j)+'</button>').join('')||'<span class="nums">当前范围暂无关键年份</span>'
  listBox.scrollTop=0
  listBox.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{
   const j=Number(btn.dataset.jump)
   current=g
   if(j<start||j>=end)p.key=null
   state=locate(1,j)
   choose(1,state[1])
  })
 }
 toggle.onclick=()=>{p.expanded=!p.expanded;syncYears()}
 syncYears()
 }
 const grid=arr(5,i=>{let v=Math.round(lo+(hi-lo)*i/4);if(Math.abs(y(v)-y(60))<14)return '';return '<text y="'+(y(v)+4)+'">'+v+'</text><path stroke="#dfe7e6" d="M29 '+y(v)+'H'+w+'"/>'}).join('')
 const support='<g transform="translate(0 '+y(60)+')" pointer-events="none"><text x="0" y="4" font-size="11" font-weight="bold" fill="#994c08">60分</text><path d="M30 0H'+w+'" stroke="white" stroke-width="3" stroke-dasharray="6 4"/><path d="M30 0H'+w+'" stroke="#b35c0a" stroke-width="1.6" stroke-dasharray="6 4"/></g>'
 const candles=bars.map(([o,h,l,c],j)=>{
 const color=c>o?'#c44743':c<o?'#15846a':'#7c8995'
 return '<path d="M'+x(j)+' '+y(h)+'V'+y(l)+'" stroke="'+color+'" stroke-width="1.6"/><rect x="'+(x(j)-body/2)+'" width="'+body+'" y="'+(y(Math.max(o,c))-(o===c?1:0))+'" height="'+Math.max(2,Math.abs(y(o)-y(c)))+'" fill="'+color+'" rx="1.2"/>'
 }).join('')
 const pts=vals.map((v,j)=>x(j)+','+y(v)).join(' '),color=type?'#126b5f':'#3547ae'
 const line='<polyline points="'+pts+'" fill="none" stroke="white" stroke-opacity=".85" stroke-width="4"/><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linejoin="round"/>'
 host.innerHTML='<svg width="100%" height="196" role="img" aria-label="'+labels[k]+(type?'评分折线':'蜡烛与高低中点')+'" font-size="11" fill="#425954"><rect x="'+(x(index)-pitch/2)+'" width="'+pitch+'" height="194" rx="4" fill="#e2f1ed"/>'+bands(k,start,end,w)+grid+pins+candles+line+support+vals.map((v,j)=>'<circle cx="'+x(j)+'" cy="'+y(v)+'" r="'+(j===index?4.5:2.6)+'" stroke="white" fill="'+color+'"/>'+(j%step===0&&x(j)<w-21?'<text x="'+x(j)+'" y="185" text-anchor="middle">'+list[j].tick+'</text>':'')).join('')+vals.map((_,j)=>'<rect fill="transparent" x="'+(x(j)-pitch/2)+'" width="'+pitch+'" height="196"><title>'+desc(j)+'</title></rect>').join('')+'</svg>'
 const svg=host.querySelector('svg')
 svg.insertAdjacentHTML('beforeend','<path class="cross" pointer-events="none" stroke="#1c4748" stroke-dasharray="4 3" fill="none"/>')
 const cross=svg.querySelector('.cross')
 const pos=e=>Math.max(0,Math.min(n-1,Math.floor((e.clientX-host.getBoundingClientRect().left-33)/pitch)))
 const read=j=>{
 const t=timeEdge(k,edge(j)),u=timeEdge(k,edge(j+1))
 q('#read'+g).textContent=desc(j)+' · '+periods(t,u).map(l=>l.name||'起运前').join(' → ')
 }
 read(index>=0&&index<n?index:Math.floor(n/2))
 p.track=t=>{
 const i=cursorIndex(k,t)
 if(i<start||i>=end){cross.removeAttribute('d');read(index>=0&&index<n?index:Math.floor(n/2));return}
 const j=Math.ceil((i-start+1)*n/count)-1
 cross.setAttribute('d','M'+x(j)+' 10V167M30 '+y(vals[j])+'H'+(w-11));read(j)
 }
 host.onpointermove=e=>{
 const i=Math.max(start,Math.min(end-1,start+Math.floor(count*(e.clientX-host.getBoundingClientRect().left-33)/(w-44))))
 const other=absIndex(4),t=Math.min(timeEdge(k,i+1)-1,Math.max(timeEdge(k,i),timeEdge(4,other)))
 panels.forEach(obj=>obj.track?.(t))
 }

 host.onpointerleave=()=>panels.forEach(obj=>obj.track?.(-Infinity))

 host.onclick=e=>{
 current=g
 const t=Math.min(end-1,Math.max(start,start+Math.floor((e.clientX-host.getBoundingClientRect().left-33)*count/(w-44))))
 const c=locate(k,t)
 state=c;choose(k,c[k])
 }
 q('#nowstatus'+g).textContent=''
 const reset=q('#reset'+g),full=q('#full'+g),slider=q('#slider'+g)
 reset.disabled=count===size&&start===local
 reset.onclick=()=>{p.key=null;plot(g)}
 full.disabled=count===total
 full.onclick=()=>{p.start=0;p.count=total;plot(g)}
 slider.max=total-count;slider.value=start;slider.disabled=count===total
 slider.oninput=()=>{p.start=+slider.value;plot(g)}
 q('#range'+g).textContent=stamp(k,start)+' — '+stamp(k,end-1)+' · '+count+' 期'+(n<count?(type?' · 分段均值':' · 分段开高低收'):'')
 host.onwheel=e=>{
 if(e.ctrlKey||e.metaKey||!e.deltaY)return
 const n=p.count,count=Math.min(total,Math.max(3,Math.round(n*(e.deltaY>0?1.55:.65))))
 if(count===n)return
 e.preventDefault()
 const ratio=Math.max(0,Math.min(.999999,(e.clientX-host.getBoundingClientRect().left-33)/(w-44)))
 p.start=Math.max(0,Math.min(total-count,start+Math.floor(ratio*n)-Math.floor(ratio*count)))
 p.count=count
 plot(g)
 host.onpointermove(e)
 }
}

function returnNow(g,now=Date.now()){
 const bj=new Date(now+8*3600000)
 const d=Math.floor((bj.getTime()-epoch)/day)
 if(d<0||d>=days){alert('当前日期超出命盘范围');return}
 const hour=slotOf(bj)
 state=locate(4,d*13+hour)
 current=g
 active=panels[g].k
 data()
 panels.forEach(p=>{
   const idx=absIndex(p.k)
   p.sel=idx
   p.start=Math.max(0,Math.min(totals[p.k]-p.count,idx-Math.floor(p.count/2)))
 })
 paint()
 const time=iso(epoch+d*day)+' '+bj.toISOString().slice(11,16)+' · '+slotText(hour)+'时'
 panels.forEach((_,i)=>{q('#nowstatus'+i).textContent='已定位至北京时间 '+time})
}
async function exportTrend(g,button){
 const host=q('#chart'+g),svg=host.querySelector('svg'),p=panels[g]
 const status=q('#nowstatus'+g)
 if(!svg){status.textContent='请先展开图表。';return}
 button.disabled=true
 try{
 const copy=svg.cloneNode(true),box=svg.viewBox.baseVal
 const w=box.width||svg.getBoundingClientRect().width,h=box.height||svg.getBoundingClientRect().height
 copy.setAttribute('width',w);copy.setAttribute('height',h)
 const originals=[svg,...svg.querySelectorAll('*')]
 ;[copy,...copy.querySelectorAll('*')].forEach((el,i)=>{
 const rule=getComputedStyle(originals[i])
 for(const key of ['fill','stroke','stroke-width','stroke-dasharray','stroke-linejoin','stroke-linecap','font-family','font-size','font-weight','text-anchor','opacity','visibility','display'])el.style.setProperty(key,rule.getPropertyValue(key))
 })
 const a=stamp(p.k,p.start),b=stamp(p.k,p.start+p.count-1)
 const title=topics[topic]+' · '+labels[p.k]+'走势',kind=p.type?'折线图':'蜡烛图'
 const filename='ziwei-trend-'+['decade','year','month','day','hour'][p.k]+'-'+(g+1)+'.png'
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy))
 await img.decode()
 const canvas=document.createElement('canvas'),width=Math.max(680,Math.ceil(w)+48),height=Math.round(h*(width-48)/w)
 const scale=Math.min(3,Math.max(2,2000/width))
 canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil((height+168)*scale)
 const ctx=canvas.getContext('2d')
 ctx.scale(scale,scale);ctx.fillStyle='white';ctx.fillRect(0,0,width,height+168)
 ctx.fillStyle='#12594d';ctx.fillRect(0,0,width,90)
 ctx.fillStyle='white';ctx.font='bold 23px "Microsoft YaHei", sans-serif'
 ctx.fillText(title,24,36)
 ctx.textAlign='right';ctx.font='16px "Microsoft YaHei", sans-serif';ctx.fillText(kind,width-24,35)
 ctx.textAlign='left';ctx.fillText(a+' 至 '+b+'   ·   '+p.count+' 期',24,68,width-48)
 ctx.drawImage(img,24,105,width-48,height)
 ctx.fillStyle='#edf5f2';ctx.fillRect(0,height+120,width,48)
 ctx.fillStyle='#235548';ctx.font='14px "Microsoft YaHei", sans-serif'
 ctx.fillText('60 分参考虚线'+(kind==='蜡烛图'?'     ·     高低中点连线':'')+'     ·     评分为自定义示意',24,height+150)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('PNG 生成失败')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=filename;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 status.textContent='已生成 '+filename
 }catch(err){status.textContent='图片导出失败 · '+err.message}
 finally{button.disabled=false}
}
function renderCharts(){
 q('#zwgraphs').innerHTML=panels.map(({k,type},g)=>'<section id="fig'+g+'" class="figure '+(g===current?'using':'')+'"><div class="rowline"><strong>图 '+(g+1)+' · '+topics[topic]+'</strong><div class="periods" id="type'+g+'"></div>'+(panels.length>1?'<button class="del" id="del'+g+'">移除</button>':'')+'</div><div class="periods cycles" id="cycle'+g+'"></div><div class="nums">'+(k?rows.slice(0,k).map((s,j)=>s[state[j]].name).join(' / '):'大限起始虚岁')+'</div><div class="rowline"><select aria-label="图 '+(g+1)+' 时段" id="pick'+g+'">'+rows[k].map((o,j)=>'<option value="'+j+'">'+o.name+'</option>').join('')+'</select><span class="points">'+rows[k][state[k]].v+' 分</span></div><div class="nums" id="read'+g+'"></div><div class="rowline nums"><span id="range'+g+'"></span><button class="zoomreset" id="full'+g+'">全部</button><button class="zoomreset" id="reset'+g+'">还原</button><button type="button" class="zoomreset" style="background:#11695f;color:white" id="now'+g+'">回到现在</button><button type="button" class="zoomreset" id="trend'+g+'">保存 PNG</button></div><div class="nums" aria-live="polite" id="nowstatus'+g+'"></div><input aria-label="平移时间轴" style="width:100%;accent-color:#167165" type="range" min="0" id="slider'+g+'"><div class="cursor-interaction" id="chart'+g+'"></div><div class="yearsection" id="years'+g+'"></div><div class="nums">'+(type?'各期独立评分':'<span style="color:#3547ae">● 高低中点线</span>　'+(k===4?'按连续时辰评分连接，首期以自身起算。':'按'+labels[k+1]+'汇总 · 中点 =（最高 + 最低）÷ 2'))+'</div></section>').join('')
 panels.forEach((p,g)=>{
 tabs('#cycle'+g,labels,p.k,v=>{p.k=v;activate(g)})
 tabs('#type'+g,['蜡烛图','折线图'],p.type,v=>{p.type=v;activate(g)})
 q('#trend'+g).onclick=e=>exportTrend(g,e.currentTarget)
 q('#now'+g).onclick=()=>returnNow(g)
 const pick=q('#pick'+g);pick.value=state[p.k];pick.onchange=()=>{current=g;p.key=null;choose(p.k,+pick.value)}
 if(panels.length>1)q('#del'+g).onclick=()=>removeChart(g)
 plot(g)
 })
 q('#addGraph').onclick=addChart
}
function tenView(){
 const names=gods
 const hidden=split('癸 己癸辛 甲丙戊 乙 戊乙癸 丙庚戊 丁己 己丁乙 庚壬戊 辛 戊辛丁 壬甲')
 let v=Array(10).fill(0)
 function add(s,w=1,skip=false){
 if(!s)return
 if(!skip)v[gan.indexOf(s[0])]+=w
 const bag=hidden[zhi.indexOf(s[1])]
 for(const c of bag)v[gan.indexOf(c)]+=w/bag.length
 }
 birthPillars.forEach((s,i)=>add(s,1,i===2))
 const sets=[v.slice()],yr=rows[1][state[1]]
 yr.runs.forEach(l=>add(l.name,l.ratio));sets.push(v.slice());add(yr.pillar);sets.push(v)
 const max=Math.max(3,Math.ceil(Math.max(...v))),colors=['#748685','#c48028','#096f62']
 const pt=(i,f)=>[117+Math.sin(i*Math.PI/5)*f,116-Math.cos(i*Math.PI/5)*f]
 const poly=vs=>vs.map((x,i)=>pt(i,x*78/max).join(',')).join(' ')
 const svg='<svg viewBox="0 0 234 232" role="img" aria-label="原局、叠大运和叠流年十神对照">'+arr(max,i=>'<polygon points="'+poly(Array(10).fill(i+1))+'" stroke="#dbe5e3" fill="none"/>').join('')+names.map((s,i)=>{const [x,y]=pt(i,98);return '<path d="M117 116L'+pt(i,78).join(' ')+'" stroke="#dbe5e3"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13" fill="#324c48">'+s+'</text>'}).join('')+sets.map((vs,i)=>'<polygon points="'+poly(vs)+'" stroke="'+colors[i]+'" stroke-width="'+(i===2?2.3:1.7)+'" fill="'+colors[i]+'0a" stroke-dasharray="'+['3 3','7 3','none'][i]+'"/>').join('')+'</svg>'
 q('#gods').innerHTML='<div class="rowline"><strong>十神分布</strong><span class="nums">'+yr.name+' · '+yr.runs.map(l=>l.name||'起运前').join(' → ')+'</span></div><div class="nums">'+['原局','叠加大运','再叠流年'].map((s,i)=>'<span style="color:'+colors[i]+'">● '+s+'</span>').join('　')+'</div><div class="godgrid">'+svg+'<div>'+names.map((s,i)=>'<div class="godbar"><span>'+s+'</span><i style="width:'+v[i]*100/max+'%"></i><span>'+Number(v[i].toFixed(1))+'</span></div>').join('')+'</div></div><div class="nums">柱条为叠流年值。日干为参照，其他天干各计 1，地支各计 1 并均分至藏干。交运年按天数折算，仅表示分布。</div>'
}
function compareView(){
 const k=active,n=absIndex(k),box=q('#compare'),o=rows[k][state[k]]
 if(!n){box.textContent='当前为首期，暂无上期分数。';return}
 const older=[],prev=locate(k,n-1);build(prev,older)
 const last=older[k][prev[k]],diff=o.delta.map((v,i)=>v-last.delta[i]),max=Math.max(.01,...diff.map(Math.abs))
 const sign=v=>(v>0?'+':'')+Number(v.toFixed(2))
 box.innerHTML='<div class="rowline"><strong>'+topics[topic]+' · 较上期 '+sign(o.v-last.v)+' 分</strong><span>'+last.v+' → '+o.v+'</span></div><div class="nums">'+stamp(k,n-1)+' → '+stamp(k,n)+'</div>'+diff.map((v,i)=>({v,i})).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).map(({v,i})=>{
 const width=Math.abs(v)*50/max
 return '<div class="deltaRow"><span>'+factors[i]+'</span><div><i style="left:'+(v>=0?50:50-width)+'%;width:'+width+'%;background:'+(v<0?'#be623c':'#10796a')+'"></i></div><span>'+sign(v)+'</span></div>'
 }).join('')+'<div class="nums">各项为加权贡献之差，总分取整后比较。</div>'
}
function timeEdge(k,i){
 if(k===4)return slotStart(epoch+Math.floor(i/13)*day,i%13)
 if(k===3)return epoch+i*day
 if(i>=totals[k])return epoch+days*day
 if(k===2)return calendarIndex[i].t
 return months(firstYear+i*(k?1:10))[0].t
}
function cursorIndex(k,t){
 if(t>=epoch+days*day||t<epoch)return -1
 let l=0,h=totals[k]
 while(l+1<h){let m=(l+h)>>1;if(timeEdge(k,m)<=t)l=m;else h=m}
 return l
}
function bands(k,start,end,w){
 const offset=t=>{
 const ix=cursorIndex(k,t)
 if(ix<0)return t<epoch?33:w-11
 const n=ix+(t-timeEdge(k,ix))/(timeEdge(k,ix+1)-timeEdge(k,ix))
 return 33+(w-44)*Math.min(1,Math.max(0,(n-start)/(end-start)))
 }
 return [epoch,...turn].map((t,i)=>{
 const x=offset(t),width=offset(turn[i]||epoch+days*day)-x
 if(width<=0)return ''
 const name=luck[i-1]||'起运前'
 return '<rect x="'+x+'" y="14" width="'+width+'" height="153" fill="'+(i%2?'#e1efeb':'#f8eddc')+'" opacity=".58"/>'+(t>=timeEdge(k,start)?'<path d="M'+x+' 14v153" stroke="#947442" stroke-dasharray="2 4"/>':'')+(width>42?'<text x="'+(x+width/2)+'" y="26" text-anchor="middle" fill="#6d6049">'+name+'</text>':'')
 }).join('')
}

const deskMain=q('main'),deskNav=q('#deskNav'),deskPages=[],deskLabels=['运势总览','五行十神','评分明细']
function mountDesk(){
 const right=q('#rightside'),bar=q('.toolbar'),add=q('#addGraph'),legend=q('.legend')
 const make=(cls)=>{const el=document.createElement('div');el.className=cls;return el}
 const foot=make('deskFoot'),sy=q('#sybox')
 const wx=[q('#wxstrength'),q('#wuxing'),q('#gods')]
 wx.forEach(el=>el.classList.add('surface'))
 deskLabels.forEach((name,i)=>{
 const section=make(i?'deskPage':'deskHome')
 section.id='workspace'+i
 section.hidden=i!==0
 const b=document.createElement('button')
 b.textContent=name;b.type='button';b.setAttribute('aria-controls',section.id)
 b.setAttribute('aria-pressed',String(!i))
 b.onclick=()=>switchDesk(i)
 deskNav.append(b);deskPages.push(section)
 })
 deskPages[1].append(...wx)
 deskPages[2].append(q('#compare'),q('#explain'))
 right.replaceChildren(q('#topics'),bar,q('#zwgraphs'),foot)
 bar.append(add)
 foot.textContent=''
 foot.append(legend)
 deskPages[0].append(right,sy)
 deskMain.replaceChildren(...deskPages)
 deskPages[0].style.gridTemplateColumns='minmax(0,1fr)'
 sy.style.gridColumn='1 / -1'
 sy.style.gridRow='auto'
}
function switchDesk(i){
 deskPages.forEach((el,j)=>{el.hidden=i!==j;deskNav.children[j].setAttribute('aria-pressed',String(i===j))})
 if(!i)panels.forEach((p,g)=>plot(g))
}
function updateDesk(){
 const o=rows[active][state[active]],parts=[[topics[topic]+' · '+labels[active],o.name],['紫微大限',gz[limit(state[0])]+' · '+(age0+state[0]*10)+'–'+(age0+9+state[0]*10)+'岁'],['八字大运',o.runs.map(l=>l.name||'起运前').join(' → ')],['示意评分',o.v+' 分']]
 const strip=q('#deskStrip')
 strip.innerHTML=parts.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'<button type="button">回到现在</button>'
 strip.querySelector('button').onclick=()=>returnNow(current)
}
mountDesk()
function paint(){
 tabs("#topics",topics,topic,i=>{topic=i;paint()})
data()

show();showLinks();tenView();compareView();updateDesk()
renderCharts()
 const instant=timeEdge(4,absIndex(4))
 const focus=timeSlice(chart,instant,active)
 const house=P[mod(focus.target-chart.life)]
 $('backToPlate').nextElementSibling.textContent=labels[active]+' · '+focus.names[active]+'　命宫落本命'+house+(house==='命宫'?'':'宫')+'（'+Z[focus.target]+'）'
}
function choose(k,v){active=k;state[k]=v;for(let j=k+1;j<5;j++)state[j]=j===4?6:0;paint();window.openai?.setWidgetState?.({modelContent:{cycle:[...state],selection:rows.map((x,i)=>x[state[i]].name)},privateContent:null})?.catch(()=>{})}

const today=Date.now()+8*3600000
state=today<epoch||today>=epoch+days*day?[0,0,0,0,6]:locate(4,Math.floor((today-epoch)/day)*13+slotOf(today))
paint()
let lastWidth=r.clientWidth
const observer=new ResizeObserver(()=>{if(lastWidth!==r.clientWidth){lastWidth=r.clientWidth;panels.forEach((_,i)=>plot(i))}});observer.observe(r)
function closeDashboard(){observer.disconnect()}
closeDashboard.sync=(t,k)=>{
 if(t<epoch||t>=epoch+days*day)return
 if(active===k&&panels[current]?.k===k&&absIndex(4)===Math.floor((t-epoch)/day)*13+slotOf(t)&&panels[current].count)return
 state=locate(4,Math.floor((t-epoch)/day)*13+slotOf(t))
 active=k
 if(panels[current]){
 const p=panels[current]
 p.k=k
 p.key=null
 }
 paint()
}
closeDashboard.read=()=>{const i=absIndex(4),t=timeEdge(4,i);return {t:transit&&transit.t>=t&&transit.t<timeEdge(4,i+1)?transit.t:t,k:active}}
if(transit)closeDashboard.sync(transit.t,transit.k)
return closeDashboard
}
