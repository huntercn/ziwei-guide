const form=$('form')
const compactScreen=window.matchMedia('(max-width:1319px)')
const deskWide=window.matchMedia('(min-width:800px)')
const deskPanel=$('advanced')
function updateDeskSize(){
 deskPanel.querySelector('summary').textContent=deskPanel.open?'岁运与交互看板':'展开岁运看板'
 $('toggleDesk').textContent=deskPanel.open?'收起看板':'展开岁运看板'
 $('toggleDesk').setAttribute('aria-expanded',String(deskPanel.open))
 sizePlate()
}
$('toggleDesk').onclick=()=>{
 deskPanel.open=!deskPanel.open
 if(deskPanel.open&&!deskWide.matches)requestAnimationFrame(()=>deskPanel.scrollIntoView({block:'start'}))
}
deskWide.addEventListener('change',()=>{if(!deskPanel.hidden&&c)deskPanel.open=deskWide.matches})
let chosenSize=''
function sizePlate(){
 const mode=chosenSize||((window.innerWidth<791||compactScreen.matches&&deskPanel.open)?'short':'full')
 $('lite').dataset.size=mode
 $('plateChoice').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.size)))
}
$('plateChoice').onclick=e=>{const btn=e.target.closest('button');if(btn){chosenSize=btn.dataset.size;sizePlate()}}
compactScreen.addEventListener('change',sizePlate)
sizePlate()
function setZiRule(early){
 form.elements.ziRule.value=early?'23':'0'
 $('ziDisplay').textContent=early?'23 点换日':'零点换日'
 $('ziNote').textContent=early?'　晚子时按次日排盘':'　晚子时按当日排盘'
 $('changeZi').setAttribute('aria-pressed',String(early))
 $('changeZi').title=early?'改为零点换日':'改为 23 点换日'
}
$('changeZi').onclick=()=>{
 setZiRule(form.elements.ziRule.value!=='23')
 if(mode.value==='pillars'){showPillarMode(true);return}
 if(!$('result').hidden)form.requestSubmit()
}
setZiRule(false)
function previewHour(){
 const out=$('birthHour'),f=form.elements
 out.textContent=''
 if(!f.time.value)return
 if(!+f.correction.value){
 out.textContent='北京时间 · '+hourLabel(Date.parse('2000-01-01T'+f.time.value+'Z'))
 }else{
 if(!f.birth.value||!f.lon.value){out.textContent='请补全日期和经度以判定校时后的时段';return}
 try{
 const a=generate({birth:f.birth.value,time:f.time.value,sex:f.sex.value,correction:1,lon:f.lon.value})
 out.textContent='北京时间 '+hourLabel(a.input)+' → 真太阳时约 '+timestamp(a.clock)+' · '+a.hourLabel
 }catch(e){out.textContent=e.message}
 }
}
const birth=form.elements.birth,mode=$('inputMode'),ly=$('ly'),lm=$('lm'),ld=$('ld')
const option=(v,s)=>'<option value="'+v+'">'+s+'</option>'
ly.innerHTML=range(199,i=>option(i+1901,(i+1901)+' '+gs(i+1897))).join('')
const birthMoment=$('birthMoment')
birthMoment.addEventListener('input',()=>{
 const [day='',clock='']=birthMoment.value.split('T')
 birth.value=day
 form.elements.time.value=clock.slice(0,5)
 refreshBirth(birthMoment)
 previewHour()
})
const pillarQuery=$('pillarQuery'),pillarResults=$('pillarResults')
function showPillarMode(active){
 $('pillarLabel').hidden=pillarResults.hidden=pillarQuery.disabled=!active
 birthMoment.disabled=active||mode.value==='lunar'
 $('solarLabel').hidden=birthMoment.disabled
 form.querySelector('button.primary').textContent=active?'反查生辰':'生成命盘'
 if(active)pillarResults.textContent='输入节气四柱，如 甲辰 丙寅 甲子 甲子，再点击反查生辰。'
}
function findBirthWindows(){
 const key=pillarQuery.value.replace(/[\s，,、]+/g,''),v=Object.fromEntries(new FormData(form))
 $('err').textContent=''
 try{
  const matches=pillarWindows(key,v)
  pillarResults.textContent=matches.length?'找到 '+matches.length+' 个北京时间段。选择后回填时段中点，请核实分钟再生成命盘。':'1902–2099 年内没有匹配时段，请核对四柱和换日规则。'
  for(const [a,b] of matches){
   const btn=document.createElement('button'),mid=a+Math.floor((b-a+60000)/120000)*60000
   btn.type='button';btn.textContent=timestamp(a)+'–'+timestamp(b).slice(-5)
   btn.onclick=()=>{
    mode.value='solar';birth.value=iso(mid);form.elements.time.value=timestamp(mid).slice(-5)
    refreshBirth(null);previewHour();$('err').textContent='';birthMoment.focus()
   }
   pillarResults.append(btn)
  }
 }catch(e){pillarResults.textContent=e.message}
}
function refreshBirth(source){
 const four=mode.value==='pillars'
 showPillarMode(four)
 if(four){
  $('lunarFields').hidden=true;form.elements.time.required=false;birth.disabled=true
  $('birthHour').textContent=$('dates').textContent=''
  if(source===mode&&birth.value&&form.elements.time.value){
   try{pillarQuery.value=generate({...Object.fromEntries(new FormData(form)),birth:birth.value}).pillars.join(' ')}catch{}
  }
  return
 }
 const isL=mode.value==='lunar'
 $('solarLabel').hidden=isL;birthMoment.disabled=isL;form.elements.time.required=isL;$('lunarFields').hidden=!isL
 if(isL){
 if(source===mode||source===ly){
 const l=source===mode&&birth.value&&birth.validity.valid?lunar(Date.parse(birth.value)):null
 if(source===mode)ly.value=l?.y||1992
 const ms=years[+ly.value-1901]
 lm.innerHTML=ms.map((m,i)=>option(i,m.name+' · '+m.len+'天')).join('')
 lm.value=l?ms.findIndex(m=>m.t===l.t):0
 ld.innerHTML=range(ms[+lm.value].len,i=>option(i+1,(i+1)+'日')).join('')
 ld.value=l?.d||1
 }else if(source===lm){
 const d=+ld.value,len=years[+ly.value-1901][+lm.value].len
 ld.innerHTML=range(len,i=>option(i+1,(i+1)+'日')).join('')
 ld.value=Math.min(d,len)
 }
 birth.value=solarFrom(+ly.value,+lm.value,+ld.value);birth.disabled=true
 }
 birth.disabled=isL;birth.setCustomValidity('')
 if(!isL&&source!==birthMoment){
  const time=form.elements.time.value
  birthMoment.value=birth.value&&time?birth.value+'T'+time:''
 }
 if(!birth.value||!birth.validity.valid){$('dates').textContent=birth.value?'转换后公历须在 1902–2099 年内':'';return}
 const l=lunar(Date.parse(birth.value))
 $('dates').textContent='公历 '+birth.value+'　⇄　农历 '+l.y+' 年 '+gs(l.y-4)+'年 '+l.name+l.d+'日（北京时间，校时前）'
 $('dates').insertAdjacentHTML('beforeend',monthEvidence(l,Date.parse(birth.value)))
}
;[mode,ly,lm,ld,birth].forEach(el=>el.addEventListener('input',()=>refreshBirth(el)))

function showEntryPage(){
 $('result').hidden=true
 $('intro').hidden=false
 $('err').textContent=''
 window.scrollTo(0,0)
 form.elements.nickname.focus({preventScroll:true})
}
// Only the active chart summary is shared with same-origin zodiac tabs.
const chartChannel=(()=>{try{return new BroadcastChannel('ziwei.chart.zodiac.v2')}catch{return null}})()
function shareYear(){
 if(!chartChannel||!c||$('result').hidden)return
 chartChannel.postMessage({type:'year',name:c.profile.nickname||'命主',year:gs(c.l.y-4),solar:c.profile.birth+'T'+c.profile.time,pillars:c.pillars,palaces:Array.from({length:12},(_,i)=>P[mod(i-c.life)]),at:activeChartTime})
}
let activeChartTime=0
if(chartChannel)chartChannel.onmessage=e=>{if(e.data?.type==='request')shareYear()}
function showChartPage(){
 activeChartTime=Date.now()
 shareYear()
 $('chartNotice').textContent=$('err').textContent
 if(location.hash!=='#chart'){
  try{history.pushState({chart:true},'','#chart')}catch{}
 }
 window.scrollTo(0,0)
 $('editBirth').focus({preventScroll:true})
}
$('editBirth').onclick=()=>{
 if(history.state?.chart&&location.hash==='#chart')history.back()
 else showEntryPage()
}
window.addEventListener('popstate',()=>{
 if(location.hash==='#chart'&&c&&$('err').textContent===''){
  $('result').hidden=false
  $('intro').hidden=true
  showChartPage()
 }else showEntryPage()
})
if(location.hash==='#chart')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
for(const [id,action] of [['saveChartCase',()=>saveCurrentChart()],['exportChartCase',()=>exportCurrentChart()]]){
 $(id).onclick=()=>{
  action()
  const msg=$('caseShelf').querySelector('[role=status],[aria-live=polite],#caseMsg,#caseFeedback')
  $('chartNotice').textContent=msg?.textContent||''
 }
}
function run(v){
 $('reportFeedback').textContent=''
 refreshBirth(null);previewHour()
 c=generate(v);transit=null;selected=c.life;topic=0;level=1
 $('banner').textContent=[v.nickname||'命主',v.sex,v.place,v.ziRule==='23'?'23 点换日':'零点换日',c.roll?'按次日 '+iso(c.chartDate)+' 排盘':'',v.birth+' '+v.time,'排盘 '+new Date(c.clock).toISOString().slice(0,16).replace('T',' '),'农历 '+gs(c.l.y-4)+'年'+c.l.name+c.l.d+'日 '+c.hourLabel].filter(Boolean).join('　')
 $('err').textContent=c.near?'出生临近交节，请复核交节时刻。':''
 $('intro').hidden=true;$('result').hidden=false
 if(dispose){dispose();dispose=null}
 $('dashboard').innerHTML=''
 $('toggleDesk').hidden=c.start>2100
 $('advanced').open=deskWide.matches&&c.start<=2100
 updateDeskSize()
 $('advanced').hidden=c.start>2100;$('toCharts').parentElement.hidden=c.start>2100
 $('luck').textContent=c.start>2100?'岁运超出历表范围，已显示出生盘。':''
 html('termInfo',jiePanel(c));drawZiComparison();html('gradeMatrix',gradeMatrix());showProof();natal();switchChart('三合')
 if($('compareInput').value.trim())renderCompare()
 showChartPage()
 const refreshDesk=()=>{
 updateDeskSize()
 if(!$('advanced').open||!c)return
 if(dispose){if(transit)dispose.sync(transit.t,transit.k);return}
 $('dashboard').innerHTML=layout
 try{dispose=dashboard(c,v)}catch(error){$('dashboard').textContent='岁运视图加载失败 · '+error.message}
 }
 deskPanel.ontoggle=refreshDesk
 if(deskPanel.open)refreshDesk()
}
function switchChart(name){
 view=name
 const opts=['飞星','三合','四化']
 tabs('views',opts,opts.indexOf(name),i=>switchChart(opts[i]))
 tabs('moves',['−日','−时辰','＋时辰','＋日'],-1,i=>{
 const next=c.input+[ -24,-2,2,24 ][i]*3600000
 if(iso(next)<'1902-01-01'||iso(next)>'2099-12-31')return
 mode.value='solar';birth.value=iso(next);form.elements.time.value=timestamp(next).slice(-5);refreshBirth(null);form.requestSubmit()
 })
 plate()
}
function checkExample(){
 return []
}

$('compareStart').onclick=renderCompare
$('showEqual').onchange=renderCompare
$('compareScope').onchange=renderCompare
$('compareInput').oninput=()=>{$('compareResult').replaceChildren()}
$('compareFile').onchange=async e=>{
 const f=e.target.files[0]
 if(!f)return
 $('compareResult').replaceChildren()
 try{
 const raw=await f.text()
 if($('compareFile').files[0]!==f)return
 $('compareInput').value=raw
 renderCompare()
 }catch(err){$('compareResult').textContent='文件读取失败，请粘贴 UTF-8 文本。'}
}
$('compareClear').onclick=()=>{$('compareInput').value='';$('compareFile').value='';$('compareResult').replaceChildren()}
$('toCharts').onclick=()=>{
 const panel=$('advanced')
 if(panel.hidden)return
 if(!panel.open)panel.open=true
 if(dispose?.sync&&transit)dispose.sync(transit.t,transit.k)
 panel.scrollTop=0
 panel.scrollIntoView({block:deskWide.matches?'nearest':'start'})
}
$('backToPlate').onclick=()=>{
 if(!dispose?.read)return
 const {t,k}=dispose.read()
 transit=timeSlice(c,t,k)
 selected=transit.target
 switchChart(view)
 $('lite').scrollIntoView({block:'start'})
}
