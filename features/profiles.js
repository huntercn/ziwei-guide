const caseKey='ysqx.saved.v1'
function cleanCase(value){
 if(!value||value.version!==1||!value.profile)throw Error('请选择本页导出的命例 JSON 文件。')
 const p=value.profile
 const v={}
 for(const [key,max] of Object.entries({nickname:20,sex:1,birth:10,time:5,place:40,correction:1,lon:24,ziRule:2})){
 const val=p[key]??''
 if(typeof val!=='string'||val.length>max||/[\r\n]/.test(val))throw Error('命例字段格式有误。')
 v[key]=val
 }
 if(!['男','女'].includes(v.sex)||!['0','1','2'].includes(v.correction)||!['0','23'].includes(v.ziRule)||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v.time)||!/^\d{4}-\d\d-\d\d$/.test(v.birth))throw Error('请核对出生资料和换日规则。')
 if(v.lon!==''&&(!/^\d+(\.\d+)?$/.test(v.lon)||+v.lon<73||+v.lon>136))throw Error('经度须在 73 到 136 之间。')
 const chart=generate(v)
 let when=null
 if(value.when){
 const {t,k}=value.when
 if(!Number.isSafeInteger(t)||!Number.isInteger(k)||k<0||k>4)throw Error('查盘时段格式错误。')
 const y=lunar(t).y
 if(y<chart.start||y>chart.end)throw Error('查询日期超出排盘范围。')
 when={t,k}
 }
 return {...(typeof value.group==='string'&&value.group.trim()&&value.group.length<=20?{group:value.group.trim()}:{}),version:1,profile:v,calendar:value.calendar==='lunar'?'lunar':'solar',when,house:Number.isInteger(value.house)&&value.house>=0&&value.house<12?value.house:chart.life,style:['飞星','三合','四化'].includes(value.style)?value.style:'三合'}
}
function activeCase(){
 if(!c||$('result').hidden)throw Error('请先根据出生资料生成命盘。')
 return cleanCase({version:1,profile:c.profile,calendar:mode.value,when:transit?{t:transit.t,k:transit.k}:null,house:selected,style:view})
}
function loadCase(data){
 const entry=cleanCase(data)
 mode.value='solar';birth.disabled=false
 for(const [key,val] of Object.entries(entry.profile))form.elements[key].value=val
 setZiRule(entry.profile.ziRule==='23')
 mode.value=entry.calendar
 refreshBirth(mode)
 run(entry.profile)
 transit=entry.when?timeSlice(c,entry.when.t,entry.when.k):null
 selected=entry.house
 switchChart(entry.style)
 window.scrollTo(0,0)
}
function caseFile(entry){
 const chart=generate(entry.profile)
 const summary={排盘时间:timestamp(chart.clock),农历:chart.l.y+'年'+chart.l.name+chart.l.d+'日'+chart.hourLabel,四柱:chart.pillars,命宫:Z[chart.life],身宫:Z[chart.body],生年四化:H[chart.yg].map((star,k)=>star+'化'+'禄权科忌'[k]),十二宫:detailsFor(chart).map((r,z)=>({宫名:P[mod(z-chart.life)],干支:gs(chart.pg(z),z),星曜:r.stars,大限:r.age+'–'+(r.age+9)}))}
 return JSON.stringify({...entry,summary},null,2)
}
function sameProfileKey({group,...data}){return JSON.stringify(data)}
function mergeProfiles(saved,incoming){
 if(!Array.isArray(incoming)||!incoming.length)throw Error('备份中没有可恢复的命例。')
 const seen=new Set(saved.map(x=>sameProfileKey(cleanCase(x))))
 const added=[]
 for(const [i,row] of incoming.entries()){
 let entry
 try{entry=cleanCase(row)}catch(e){throw Error('第 '+(i+1)+' 份命例无法读取。'+e.message)}
 const key=sameProfileKey(entry)
 if(!seen.has(key)){seen.add(key);added.push(entry)}
 }
 return {added,duplicate:incoming.length-added.length}
}
function profileBackup(items){
 if(!items.length)throw Error('尚未保存命例，请先保存当前命例。')
 return JSON.stringify({format:'ziwei-profiles',version:1,records:items.map(cleanCase)},null,2)
}
function backupPlan(raw){
 const data=JSON.parse(raw)
 if(data?.format==='ziwei-profiles'&&data.version===1&&Array.isArray(data.records))return data.records
 if(data?.version===1&&data.profile)return [data]
 throw Error('请导入本页导出的命例或备份文件。')
}
function saveJsonFile(raw,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
let pendingCases=null
function hideRestore(){
 pendingCases=null
 $('restorePreview').hidden=true
 $('restoreSummary').textContent=''
 $('restoreList').replaceChildren()
}
function previewRestore(records){
 const {added,duplicate}=mergeProfiles(readCases(),records)
 const list=$('restoreList')
 list.replaceChildren()
 for(const row of added){
 const li=document.createElement('li'),p=row.profile
 li.textContent=(p.nickname||'命主')+' · '+p.sex+' · '+p.birth+' '+p.time+' · '+(p.ziRule==='23'?'23 点换日':'零点换日')+(row.when?' · '+levels[row.when.k]+' '+timestamp(row.when.t):'')
 list.append(li)
 }
 pendingCases=records
 $('restoreSummary').textContent='共 '+records.length+' 份，新增 '+added.length+' 份，跳过重复 '+duplicate+' 份。'
 $('restoreCommit').disabled=!added.length
 $('restorePreview').hidden=false
 caseStatus('核对后点击「合并新增命例」。现有命例和当前排盘会保留。')
}
function caseDescription(entry){
 const p=entry.profile
 return (p.nickname||'命主')+' · '+p.sex+' · '+p.birth+' '+p.time+'　'+(+p.correction?correctionLabel(p.correction)+' '+p.lon+'°':'北京时间')+' · '+(p.ziRule==='23'?'23 点':'零点')+'换日'+(entry.when?' · '+levels[entry.when.k]+' '+timestamp(entry.when.t):'')
}
$('backupOpen').onclick=()=>caseAction(()=>{
 const items=readCases()
 if(!items.length){caseStatus('请先保存命例，再导出备份。');return}
 const dialog=$('backupPicker'),list=$('pickList'),all=$('pickAll'),submit=$('pickExport')
 list.replaceChildren()
 const boxes=items.map(entry=>{
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox'
  label.append(box,caseDescription(entry))
  list.append(label)
  return box
 })
 function update(){
  const n=boxes.filter(box=>box.checked).length
  all.checked=n===items.length
  all.indeterminate=n>0&&!all.checked
  submit.disabled=!n
  $('pickCount').textContent='已选 '+n+' / '+items.length+' 份'
 }
 list.onchange=update
 all.onchange=()=>{for(const box of boxes)box.checked=all.checked;update()}
 $('pickCancel').onclick=()=>dialog.close()
 submit.onclick=()=>caseAction(()=>{
  const selected=items.filter((_,i)=>boxes[i].checked)
  if(!selected.length)return
  dialog.close()
  if(JSON.stringify(items)!==JSON.stringify(readCases())){caseStatus('命例列表已更新，请重新选择备份。',true);return}
  saveJsonFile(profileBackup(selected),'ziwei-profiles-'+iso(Date.now()+8*3600000)+'.json')
  caseStatus('已生成备份，共 '+selected.length+' 份命例。')
 })
 update()
 dialog.showModal()
 list.scrollTop=0
})
$('restoreOpen').onclick=()=>$('restoreFile').click()
$('restoreFile').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 hideRestore()
 try{
 const raw=await file.text()
 if(e.target.files[0]!==file)return
 previewRestore(backupPlan(raw))
 }catch(err){caseStatus(err instanceof SyntaxError?'JSON 文件不完整或格式有误。':err.message,true)}
 finally{if(e.target.files[0]===file)e.target.value=''}
}
$('restoreCancel').onclick=()=>{hideRestore();caseStatus('已取消导入。')}
$('restoreCommit').onclick=()=>caseAction(()=>{
 if(!pendingCases)return
 const saved=readCases(),{added,duplicate}=mergeProfiles(saved,pendingCases)
 if(added.length!==$('restoreList').children.length){previewRestore(pendingCases);caseStatus('本机命例已变化，请重新核对。');return}
 if(added.length)localStorage.setItem(caseKey,JSON.stringify([...added,...saved]))
 hideRestore();renderCases()
 caseStatus('已合并 '+added.length+' 份，跳过重复 '+duplicate+' 份。')
})
function readCases(){
 const data=JSON.parse(localStorage.getItem(caseKey)||'[]')
 if(!Array.isArray(data))throw Error('本地命例格式异常，未写入。')
 return data.map(cleanCase)
}
function caseStatus(s,bad=false){
 $('caseStatus').textContent=s
 $('caseStatus').style.color=bad?'#a03325':'#17564a'
}
function caseAction(fn){
 try{fn()}catch(e){caseStatus(e.name==='SecurityError'||e.name==='QuotaExceededError'?'浏览器无法保存命例，请使用导出功能。':e.message,true)}
}
const groupStorage='ysqx.groups.v1'
function availableGroups(items){
 const names=JSON.parse(localStorage.getItem(groupStorage)||'[]')
 return [...new Set([...names,...items.map(item=>item.group)].filter(Boolean))]
}
function groupDialog(entry=null){
 const dialog=document.createElement('dialog')
 dialog.className='groupDialog'
 dialog.innerHTML='<form><strong></strong><select aria-label="选择分组"><option value="">未分组</option></select><input aria-label="分组名称" maxlength="20" placeholder="输入分组名称" required><small role="alert"></small><footer><button type="button">取消</button><button type="submit">确定</button></footer></form>'
 const field=dialog.querySelector('input'),select=dialog.querySelector('select')
 dialog.querySelector('strong').textContent=entry?'移动到分组':'添加分组'
 select.hidden=!entry;field.hidden=field.disabled=!!entry
 if(entry){for(const name of availableGroups(readCases()))select.add(new Option(name,name));select.value=entry.group||''}
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  try{
   const items=readCases(),names=availableGroups(items)
   if(entry){
    const item=items.find(x=>JSON.stringify(x)===JSON.stringify(entry))
    if(!item)throw Error('命例已更新，请重新打开。')
    if(select.value)item.group=select.value;else delete item.group
    localStorage.setItem(caseKey,JSON.stringify(items))
   }else{
    const name=field.value.trim()
    if(!name||['全部','未分组',...names].includes(name))throw Error('请输入有效且未使用的分组名称。')
    localStorage.setItem(groupStorage,JSON.stringify([...names,name]))
   }
   dialog.close();renderCases()
  }catch(error){dialog.querySelector('small').textContent=error.message}
 }
 document.body.append(dialog);dialog.showModal()
}
document.addEventListener('click',event=>{
 if(event.target.closest('#addGroup'))caseAction(()=>groupDialog())
 const opened=event.target.closest('.recordMenu')
 document.querySelectorAll('.recordMenu[open]').forEach(menu=>{if(menu!==opened)menu.open=false})
})
// Compact two-tone zodiac portraits for saved profiles.
function recordPortrait(animal){
 const ink='var(--z-ink,#342936)',cream='var(--z-light,#fff5dc)',pink='var(--z-pink,#f08f88)'
 const oval=(x,y,a,b,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+color+'"/>'
 const shape=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>'
 const pair=part=>part+'<g transform="translate(48 0) scale(-1 1)">'+part+'</g>'
 const ears=(x,y,r,color)=>pair(oval(x,y,r,r,color)+oval(x,y,r*.57,r*.57,pink))
 const eyes=(x,y)=>pair(oval(x,y,1.85,2.5,ink)+oval(x-.4,y-.9,.55,.65,'white'))
 const muzzle=oval(24,32,8,5.5,cream)+shape('M20 30Q24 28 28 30Q24 37 20 30',ink)
 const snout=oval(24,33,9,5.7,pink)+pair(oval(21,33,1.3,2,'var(--z-dark,#883e4e)'))
 const horns=pair(shape('M16 18Q3 17 5 4Q8 12 18 9Z','var(--z-horn,#ce8e36)'))
 const faces={
 鼠:['#ebeafb','var(--z-cool,#9394b9)',ears(11,13,9,'var(--z-cool,#9394b9)'),oval(24,32,10,7,cream)+oval(24,32,3,2,ink)+pair(shape('M15 31L3 29L14 33M15 34L5 38L16 36',ink))],
 牛:['#f3ead6','var(--z-light,#fffaf0)',horns+pair(oval(8,20,7,4,'var(--z-warm,#985842)')),shape('M10 20Q15 9 24 12Q21 30 10 25Z','#c38454')+snout],
 虎:['#ffedd0','var(--z-gold,#f9a638)',ears(12,13,6,'var(--z-dark,#a55630)'),pair(shape('M14 14L19 12L19 20ZM7 25L14 28L8 30ZM9 33L16 32L12 36Z',ink))+shape('M21 11H27L24 20Z',ink)+muzzle],
 兔:['#f9dfeb','var(--z-light,#fffaf9)',pair(oval(16,14,5.5,13,'var(--z-light,#fffaf9)')+oval(16,12,2.6,8,pink)),oval(24,32,2.5,1.8,pink)+pair(oval(13,30,3,1.7,'var(--z-pink,#ffc4c1)'))],
 龙:['#d9f3ea','var(--z-mid,#40aa89)',pair(shape('M14 17L6 6L11 8L13 2L19 15Z','var(--z-horn,#db9130)')+shape('M13 18L1 14L6 23L2 29L14 35Z','var(--z-deep,#177c70)')),shape('M17 13L24 4L31 13L24 18Z','var(--z-gold,#f8bc46)')+oval(24,33,10,6,'var(--z-milk,#c0ecc4)')+pair(oval(21,32,1.4,1.8,ink)+shape('M16 33Q5 28 2 39Q8 32 16 36Z','var(--z-horn,#d59b33)'))],
 蛇:['#e4f2d4','var(--z-mid,#85bc4a)',shape('M20 38Q43 39 38 21Q49 43 20 44Z','var(--z-deep,#458b43)'),oval(24,32,11,5,'var(--z-milk,#dbed96)')+shape('M22 34H26V40L30 44L24 42L18 44L22 40Z','var(--z-red,#d74251)')+shape('M19 15L24 11L29 15L24 20Z','var(--z-deep,#458b43)')],
 马:['#f6e8d8','var(--z-warm,#bf7149)',pair(shape('M10 19L10 4L20 13Z','var(--z-dark,#904128)')),shape('M10 21Q15 3 35 11L27 14L30 17L20 21L22 16Z','var(--z-dark,#632f2b)')+oval(24,33,10,6,'var(--z-milk,#f4c598)')+pair(oval(20,33,1.4,1.7,ink))],
 羊:['#fbebcf','var(--z-warm,#e2ae72)',pair(oval(11,20,10,11,'var(--z-warm,#a45a36)')+oval(11,20,7,8,'var(--z-horn,#e8a85b)')+oval(11,20,4,5,'var(--z-dark,#995032)')),pair(oval(13,16,6,6,cream)+oval(19,12,7,7,cream))+oval(24,16,6,6,cream)+muzzle],
 猴:['#f7e5cd','var(--z-warm,#9a542e)',ears(8,24,6,'var(--z-warm,#9a542e)'),pair(oval(18,25,8,8,'var(--z-milk,#ffcf96)'))+oval(24,32,10,7,'var(--z-milk,#ffcf96)')+shape('M19 32Q24 35 29 32Q24 40 19 32',ink)],
 鸡:['#ffedcb','var(--z-light,#fffcf2)',oval(20,11,5,7,'var(--z-red,#d93436)')+oval(27,10,5,8,'var(--z-red,#e94537)')+oval(33,13,4,6,'var(--z-red,#d93436)')+oval(24,38,5,6,'var(--z-red,#db3832)'),shape('M16 31L24 26L32 31L24 37Z','var(--z-gold,#fa9b18)')],
 狗:['#f8ead5','var(--z-gold,#edb258)','',pair(shape('M17 13Q4 8 3 29Q9 36 17 13Z','var(--z-dark,#814429)'))+muzzle],
 猪:['#fce4e6','var(--z-rose,#ffaca9)',pair(shape('M9 23Q0 3 18 12L17 19Z','var(--z-pink,#df667e)')),oval(24,33,10,6,'var(--z-milk,#ffe0cc)')+pair(oval(21,33,1.5,2.4,'var(--z-dark,#ae5060)'))]
 }
 const [bg,fur,back,front]=faces[animal]
 return '<svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">'+oval(24,24,24,24,'var(--z-ring,'+bg+')')+oval(24,24,22.6,22.6,'var(--z-bg,'+bg+')')+back+oval(24,26,animal==='马'?14:16.5,animal==='蛇'?12:14.5,fur)+front+eyes(17,25)+'</svg>'
}
function renderCases(){
 const items=readCases(),list=$('caseList')
 $('caseCount').textContent=items.length+' 份'
 list.dispatchEvent(new CustomEvent('casesupdated',{detail:items}))
 list.replaceChildren()
 list.dataset.groups=JSON.stringify(availableGroups(items))
 if(!items.length){list.textContent='尚未保存命例。生成命盘后可以在这里保存。';return}
 items.forEach(entry=>{
 const p=entry.profile,el=document.createElement('div')
 const chart=generate(p),name=p.nickname||'匿名',animal='鼠牛虎兔龙蛇马羊猴鸡狗猪'[(chart.l.y-4)%12]
 el.className='recordCard';el.dataset.sex=p.sex;el.dataset.group=entry.group||'';el.dataset.name=name
 el.dataset.search=[caseDescription(entry),p.place,entry.group,animal,...chart.pillars].join(' ')
 el.innerHTML='<button type="button" class="recordOpen"><span class="recordInfo"><b></b><i></i><small></small><small></small></span><span class="recordPillars"></span><span class="recordAnimal"></span></button><details class="recordMenu"><summary aria-label="更多操作">⋮</summary><div></div></details>'
 const open=el.querySelector('button'),menu=el.querySelector('details')
 open.title='载入 '+caseDescription(entry);open.onclick=()=>caseAction(()=>loadCase(entry))
 open.querySelector('b').textContent=name;const icon=open.querySelector('i')
 icon.dataset.sex=p.sex;icon.title=p.sex;icon.setAttribute('role','img');icon.setAttribute('aria-label',p.sex)
 icon.innerHTML='<svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" aria-hidden="true">'+(p.sex==='男'?'<circle cx="7.5" cy="12.5" r="5.5"/><path d="M12 8L18 2M12 2H18V8"/>':'<circle cx="10" cy="7" r="5.5"/><path d="M10 13V19M6.5 16H13.5"/>')+'</svg>'
 open.querySelector('small').textContent='公历 '+p.birth+' '+p.time
 open.querySelector('small:last-child').textContent=[entry.group,correctionLabel(p.correction),p.ziRule==='23'?'子初换日':'零点换日'].filter(Boolean).join(' · ')
 const badge=open.querySelector('.recordAnimal')
 badge.innerHTML=recordPortrait(animal);badge.title='属'+animal;badge.setAttribute('role','img');badge.setAttribute('aria-label',badge.title)
 const grid=open.querySelector('.recordPillars');grid.title='年柱 · 月柱 · 日柱 · 时柱'
 for(const pillar of chart.pillars)for(const char of pillar){
  const glyph=document.createElement('span');glyph.textContent=char
  glyph.dataset.element=['甲乙寅卯','丙丁巳午','戊己辰戌丑未','庚辛申酉','壬癸子亥'].findIndex(chars=>chars.includes(char));grid.append(glyph)
 }
 for(const label of ['修改','移动分组','删除']){
 const btn=document.createElement('button');btn.type='button';btn.textContent=label
 btn.onclick=()=>caseAction(()=>{
 menu.open=false
 if(label==='移动分组'){groupDialog(entry);return}
 if(label==='修改'){editSavedCase(entry);return}
 if(label==='载入'){loadCase(entry);caseStatus('已载入命例。');return}
 if(!confirm('删除本机保存的这份命例？\n'+caseDescription(entry)))return
 const latest=readCases(),idx=latest.findIndex(a=>JSON.stringify(a)===JSON.stringify(entry))
 if(idx>=0){latest.splice(idx,1);localStorage.setItem(caseKey,JSON.stringify(latest))}
 renderCases();caseStatus('已从本机删除。')
 })
 menu.querySelector('div').append(btn)
 }
 list.append(el)
 })
}
function saveCurrentChart(){
 caseAction(()=>{
 const item=activeCase(),items=readCases()
 if(items.some(a=>sameProfileKey(a)===sameProfileKey(item))){caseStatus('相同命例和查看位置已保存。');return}
 items.unshift(item);localStorage.setItem(caseKey,JSON.stringify(items))
 renderCases();caseStatus('已保存到当前浏览器。')
})
}
function exportCurrentChart(){caseAction(()=>{
 const item=activeCase()
 saveJsonFile(caseFile(item),'ziwei-profile-'+item.profile.birth+'-'+item.profile.time.replace(':','')+'.json')
 caseStatus('已生成含出生资料和十二宫的 JSON 文件。')
})}
$('caseShelf').ontoggle=()=>{if($('caseShelf').open)caseAction(renderCases)}
window.addEventListener('storage',e=>{if(e.key===groupStorage||e.key===caseKey||e.key===null)caseAction(renderCases)})

function editSavedCase(entry){
 const dialog=document.createElement('dialog')
 dialog.id='caseEditor'
 dialog.setAttribute('aria-labelledby','caseEditTitle')
 dialog.innerHTML='<form><strong id="caseEditTitle">修改命例</strong><label>命主<input name="nickname" maxlength="20" placeholder="命主"></label><label>性别<select name="sex"><option>男</option><option>女</option></select></label><label class="wide">公历生辰 · 北京时间<input type="datetime-local" name="moment" required min="1902-01-01T00:00" max="2099-12-31T23:59"></label><label class="wide">出生地<input name="place" maxlength="40"></label><label>校时<select name="correction"><option value="0">北京时间</option><option value="2">临潼基准校时</option><option value="1">天文真太阳时</option></select></label><label>东经<input name="lon" type="number" min="73" max="136" step="any" placeholder="校时必填"></label><label class="wide">换日规则<select name="ziRule"><option value="0">零点换日</option><option value="23">23 点换日</option></select></label><div role="alert"></div><div><button type="button">取消</button> <button class="primary" type="submit">保存修改</button></div></form>'
 const editor=dialog.querySelector('form'),fields=editor.elements,p=entry.profile
 for(const key of ['nickname','sex','place','correction','lon','ziRule'])fields[key].value=p[key]
 fields.moment.value=p.birth+'T'+p.time
 fields.correction.onchange=()=>{fields.lon.required=!!+fields.correction.value}
 fields.correction.onchange()
 dialog.onclose=()=>dialog.remove()
 editor.querySelector('button').onclick=()=>dialog.close()
 editor.onsubmit=e=>{
  e.preventDefault()
  try{
   const {moment,...values}=Object.fromEntries(new FormData(editor))
   const [birth,time]=moment.split('T')
   const updated=cleanCase({...entry,profile:{...values,birth,time}})
   const items=readCases(),index=items.findIndex(item=>JSON.stringify(item)===JSON.stringify(entry))
   if(index<0)throw Error('原命例已被修改或删除，请取消后重新打开。')
   if(items.some((item,i)=>i!==index&&sameProfileKey(item)===sameProfileKey(updated)))throw Error('已有相同命例，请核对资料。')
   items[index]=updated
   localStorage.setItem(caseKey,JSON.stringify(items))
   dialog.close()
   renderCases()
   caseStatus('已保存修改。点击「载入」查看更新后的命盘。')
  }catch(err){editor.querySelector('[role=alert]').textContent=err.message}
 }
 document.body.append(dialog)
 dialog.showModal()
}
