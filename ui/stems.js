;(()=>{
 const {stems,label,pair}=stemGuide,get=id=>document.getElementById(id),host=get('stems'),dialog=get('stemDetail')
 const name=p=>label(p.i)+' × '+label(p.j)
 const attr=p=>'type="button" class="'+p.tone+'" data-stems="'+p.i+','+p.j+'" aria-label="'+name(p)+'，'+p.score+' 分，查看解析"'
 const table=host.querySelector('table'),all=stems.flatMap((_,i)=>stems.slice(i).map((_,k)=>pair(i,i+k)))
 table.innerHTML='<thead><tr><th>日主</th>'+stems.map((s,i)=>'<th scope="col">'+s+'<small>'+label(i)[1]+'</small></th>').join('')+'</tr></thead><tbody>'+stems.map((s,i)=>'<tr><th scope="row">'+label(i)+'</th>'+stems.map((_,j)=>{const p=pair(i,j);return '<td><button '+attr(p)+'>'+p.score+'</button></td>'}).join('')+'</tr>').join('')+'</tbody>'
 get('bonds').innerHTML=all.filter(p=>p.bond).map(p=>'<button '+attr(p)+'><strong>'+name(p)+'<b>'+p.score+' 分</b></strong><em>'+p.bond.slice(0,2).join(' · ')+'</em><span>'+p.note+'</span><small>查看解析 →</small></button>').join('')
 get('stemPairs').innerHTML=all.map(p=>'<button '+attr(p)+'>'+name(p)+'<b>'+p.score+'</b></button>').join('')
 function day(s){
  const i=stems.indexOf(s)
  get('dayMatch').innerHTML=i<0?'生成命盘后可自动标出日主。': '<button '+attr(pair(i,(i+5)%10))+'></button>'
  if(i<0)return
  const p=pair(i,(i+5)%10)
  get('dayMatch').firstChild.textContent='命主日干 · '+label(i)+'　五合 '+label(p.j)+'　'+p.score+' 分 →'
  Array.from(table.tBodies[0].rows).forEach((r,k)=>r.classList.toggle('mine',k===i))
 }
 day();window.addEventListener('chart-day',e=>day(e.detail))
 const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function showReport(p){
  const key=stems[Math.min(p.i,p.j)]+stems[Math.max(p.i,p.j)]
  const r=stemReports[key],views=p.i<=p.j?r.gods:[...r.gods].reverse()
  const section=(title,content)=>'<section><h4>'+title+'</h4>'+content+'</section>'
  const para=value=>'<p>'+escapeText(value)+'</p>'
  const list=items=>'<ol>'+items.map(x=>'<li>'+escapeText(x)+'</li>').join('')+'</ol>'
  const fields=['性格契合','沟通顺畅','情感连结','共同成长','长期稳定']
  const bars=r.scores.map((n,i)=>'<div class="scoreLine"><span>'+fields[i]+'</span><b>'+n+'/100</b><meter min="0" max="100" value="'+n+'" aria-label="'+fields[i]+'" class="'+(n>=78?'green':'amber')+'"></meter></div>').join('')
  const sides=views.map(([title,god,body])=>'<div><small>'+escapeText(title)+'</small><strong>'+escapeText(god)+'</strong>'+para(body)+'</div>').join('')
  dialog.querySelector('div').innerHTML='<header><h3 id="pairTitle">'+name(p)+' 配对解析</h3><b>'+r.overall+'%</b></header><strong>'+escapeText(r.tag)+'</strong>'+para(r.lead)+
   section('核心磁场与五行互动',para(r.core))+section('五维契合度评估',bars)+section('双向十神视角','<div class="splitReport">'+sides+'</div>')+
   '<div class="splitReport">'+section('相处亮点与优势',list(r.pros))+section('容易出现矛盾的地方',list(r.cons))+'</div>'+section('关系经营建议',list(r.tips))+
   section('常见问题',[0,2,4].map(i=>'<div class="qa"><b>'+escapeText(r.faq[i])+'</b>'+para(r.faq[i+1])+'</div>').join(''))
 }
 function onBackdrop(event){
  if(event.target!==dialog)return false
  const rect=dialog.getBoundingClientRect()
  return event.clientX<rect.left||event.clientX>=rect.right||event.clientY<rect.top||event.clientY>=rect.bottom
 }
 let pressedOutside=false
 dialog.addEventListener('pointerdown',event=>{pressedOutside=onBackdrop(event)})
 dialog.addEventListener('click',event=>{
  if(pressedOutside&&onBackdrop(event))dialog.close()
  pressedOutside=false
 })
 host.addEventListener('click',e=>{
  const btn=e.target.closest('[data-stems]');if(!btn)return
  const p=pair(...btn.dataset.stems.split(',').map(Number))
  dialog.classList.add('hasReport')
  showReport(p)
  dialog.showModal()
  dialog.scrollTop=0
 })
 function switchPanel(){
  const active=location.hash==='#stems'
  host.hidden=!active;get('branches').hidden=active
  document.querySelectorAll('.stemTabs a').forEach(a=>a.setAttribute('aria-current',String((a.hash==='#stems')===active)))
  if(active)document.querySelector('.stemTabs').scrollIntoView()
  if(location.hash==='#rules')get('rules').scrollIntoView()
 }
 window.addEventListener('hashchange',switchPanel);switchPanel()
})()
