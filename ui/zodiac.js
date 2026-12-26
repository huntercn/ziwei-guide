const {branches,label,rules,analyze}=zodiacGuide
const el=id=>document.getElementById(id)
let latest=-1
function showNoChart(){
 const owner=document.getElementById('owner')
 owner.textContent='暂无命盘 · 可直接查看关系规则，或'
 const link=document.createElement('a');link.href='./index.html';link.textContent='前往排盘';owner.append(link)
}
const chartTimeout=setTimeout(()=>{if(latest<0)showNoChart()},1500)
function lookup(anchor){
 el('lookup').innerHTML=rules.map(({name,groups,note})=>`<h3>${name==='三刑'?'相刑':name}</h3>${groups.map((g,i)=>{
  const kind=name==='三刑'?(['无恩之刑','恃势之刑','无礼之刑'][i]||'自刑'):''
  return `<span class="${g.includes(anchor)?'active':''}">${kind} ${[...g].map(label).join('·')}</span>`
 }).join('')}<p>${note}</p>`).join('')
}
lookup(' ')
function openRules(){if(location.hash==='#rules')el('rules').open=true}
openRules()
window.addEventListener('hashchange',openRules)
const levels=['相合','有扰','未齐','留意']
function grade(row,rows){
 const seen=row.hits.filter(h=>h.positions.length)
 if(!seen.length||row.missing.length)return 2
 if(!['三合','六合'].includes(row.name))return 3
 const overlap=rows.slice(2).some(r=>r.hits.some(h=>seen.some(v=>v.z===h.z)))
 return overlap?1:0
}
const badge=i=>'<span class="grade g'+i+'">'+levels[i]+'</span>'
function showPriority(rows,palace){
 const choices=rows.slice(0,2).map(row=>{
  const found=row.hits.filter(h=>h.positions.length)
  const overlaps=rows.slice(2).filter(other=>other.hits.some(h=>found.includes(h)||found.some(f=>f.z===h.z)))
  return {row,found,overlaps}
 }).filter(item=>item.found.length)
 const complete=choices.filter(item=>!item.row.missing.length)
 const clear=complete.filter(item=>!item.overlaps.length)
 const best=clear.length?clear:complete.length?complete:choices
 const title=!best.length?'原局未见三合或六合对应支':best.map(({row})=>row.name+' · '+row.sequence+(row.missing.length?'（缺'+label(row.missing[0])+'）':'')).join(' ／ ')
 const text=best.map(({row,found,overlaps})=>{
  const points=found.map(h=>h.positions.join('、')+'见'+label(h.z)+'（'+palace(h.z)+'）').join('，')
  const extra=overlaps.map(r=>r.name+(r.missing.length?'同组，尚缺'+r.missing.map(label).join('、'):'')).join('、')
  return `<p>${points}。${extra?`<b>同时涉及${extra}。</b>`:''}${row.missing.length?'三支尚未齐全。':''}</p>`
 }).join('')
 const rank=best.length?grade(best[0].row,rows):2
 el('priority').className='g'+rank
 el('priority').innerHTML=`${badge(rank)} <strong>${complete.length?'优先看合局':best.length?'三合同组':'合局概览'}</strong><h2>${title}</h2>${text||`<p>三合缺${rows[0].missing.map(label).join('、')}，六合缺${label(rows[1].missing[0])}。</p>`}<small>顶部标签只说明当前合局。下方各类关系单独标注，同一地支可同时涉及多种关系。</small>`
 return best.map(item=>item.row)
}
function render(data){
 const {year,pillars,palaces,name,at}=data
 if(!Number.isFinite(at)||at<=latest||typeof name!=='string'||!Array.isArray(pillars)||pillars.length!==4||![year,...pillars].every(p=>typeof p==='string'&&/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(p))||!Array.isArray(palaces)||palaces.length!==12||!palaces.every(p=>typeof p==='string'&&/^[\u4e00-\u9fff]{1,8}$/.test(p)))return
 latest=at
 clearTimeout(chartTimeout)
 window.dispatchEvent(new CustomEvent('chart-day',{detail:pillars[2][0]}))
 const rows=analyze(year,pillars),z=year[1]
 const palace=b=>palaces[branches.indexOf(b)].replace(/宫?$/,'宫')
 const solar=typeof data.solar==='string'&&/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/.exec(data.solar)
 const birth=el('solarBirth'),time=birth.querySelector('time')
 birth.hidden=!solar
 if(solar){
  time.dateTime=data.solar
  time.textContent=solar[1]+'年'+Number(solar[2])+'月'+Number(solar[3])+'日 '+solar[4]
 }
 el('owner').textContent=`${name} · ${year}年 · ${label(z)}　${palace(z)}`
 const seen=rows.filter(r=>r.hits.some(h=>h.positions.length)).map(r=>r.name)
 el('summary').textContent=(seen.length?'月、日、时支涉及'+seen.join('、')+'，详见下方。':'月、日、时支未见这六类关系的对应支。')+(year!==pillars[0]?` 紫微生年${year}与立春年柱${pillars[0]}不同，本页以${z}为准。`:'')
 el('pillars').innerHTML=pillars.map((p,i)=>`<span>${'年月日时'[i]}柱 <b>${p}</b></span>`).join('')
 const priority=showPriority(rows,palace)
 el('legend').innerHTML=['三合或六合齐全，未见冲、害、破、刑重叠','相合的地支也涉及冲、害、破或刑','未见对应支或组合未齐','冲、害、破或刑所需的地支已齐'].map((text,i)=>'<div>'+badge(i)+text+'</div>').join('')
 el('cards').innerHTML=rows.map(row=>{
  const {name,kind,sequence,hits,missing,note}=row
  const rank=grade(row,rows)
  const status=missing.length===0?(hits.length===2?'三支齐全':kind==='自刑'?'同支重见':'已见'):missing.length===hits.length?'未见':'尚缺'+label(missing[0])
  return `<article class="g${rank} ${priority.includes(row)?'priorityCard':''}"><header><h3>${name} <small>${kind}</small></h3>${badge(rank)}</header><div class="condition">${status}</div><strong>${sequence}</strong>${hits.map(({z,positions})=>`<div class="line"><b>${label(z)}</b> ${palace(z)}<em>${positions.join('、')||'月日时未见'}</em></div>`).join('')}<p>${note}</p></article>`
 }).join('')
 el('analysis').hidden=false
 lookup(z)
}
try{
 const channel=new BroadcastChannel('ziwei.chart.zodiac.v2')
 channel.onmessage=({data})=>{if(data?.type==='year')render(data)}
 const request=()=>channel.postMessage({type:'request'})
 window.addEventListener('focus',request)
 request()
}catch{showNoChart()}