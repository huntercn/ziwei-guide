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
 if(!['男','女'].includes(v.sex)||!['0','1'].includes(v.correction)||!['0','23'].includes(v.ziRule)||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v.time)||!/^\d{4}-\d\d-\d\d$/.test(v.birth))throw Error('请核对出生资料和换日规则。')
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
 return {version:1,profile:v,calendar:value.calendar==='lunar'?'lunar':'solar',when,house:Number.isInteger(value.house)&&value.house>=0&&value.house<12?value.house:chart.life,style:['飞星','三合','四化'].includes(value.style)?value.style:'三合'}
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
function mergeProfiles(saved,incoming){
 if(!Array.isArray(incoming)||!incoming.length)throw Error('备份中没有可恢复的命例。')
 const seen=new Set(saved.map(x=>JSON.stringify(cleanCase(x))))
 const added=[]
 for(const [i,row] of incoming.entries()){
 let entry
 try{entry=cleanCase(row)}catch(e){throw Error('第 '+(i+1)+' 份命例无法读取。'+e.message)}
 const key=JSON.stringify(entry)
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
 caseStatus('核对后点击合并。现有命例和当前排盘会保留。')
}
$('backupAll').onclick=()=>caseAction(()=>{
 const items=readCases()
 saveJsonFile(profileBackup(items),'ziwei-profiles-'+iso(Date.now()+8*3600000)+'.json')
 caseStatus('已生成 '+items.length+' 份已保存命例的备份。')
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
$('restoreCancel').onclick=()=>{hideRestore();caseStatus('已取消恢复。')}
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
function renderCases(){
 const items=readCases(),list=$('caseList')
 $('caseCount').textContent=items.length+' 份'
 list.replaceChildren()
 if(!items.length){list.textContent='尚未保存命例。生成命盘后可以在这里保存。';return}
 items.forEach(entry=>{
 const p=entry.profile,el=document.createElement('div')
 const info=document.createElement('span')
 info.textContent=(p.nickname||'命主')+' · '+p.sex+' · '+p.birth+' '+p.time+'　'+(p.correction==='1'?'真太阳时 '+p.lon+'°':'北京时间')+' · '+(p.ziRule==='23'?'23 点':'零点')+'换日'+(entry.when?' · '+levels[entry.when.k]+' '+timestamp(entry.when.t):'')
 el.append(info)
 for(const label of ['载入','删除']){
 const btn=document.createElement('button');btn.type='button';btn.textContent=label
 btn.onclick=()=>caseAction(()=>{
 if(label==='载入'){loadCase(entry);caseStatus('已载入命例。');return}
 if(!confirm('删除本机保存的这份命例？\n'+info.textContent))return
 const latest=readCases(),idx=latest.findIndex(a=>JSON.stringify(a)===JSON.stringify(entry))
 if(idx>=0){latest.splice(idx,1);localStorage.setItem(caseKey,JSON.stringify(latest))}
 renderCases();caseStatus('已从本机删除。')
 })
 el.append(btn)
 }
 list.append(el)
 })
}
$('caseSave').onclick=()=>caseAction(()=>{
 const item=activeCase(),items=readCases()
 if(items.some(a=>JSON.stringify(a)===JSON.stringify(item))){caseStatus('相同命例和查看位置已保存。');return}
 items.unshift(item);localStorage.setItem(caseKey,JSON.stringify(items))
 renderCases();caseStatus('已保存到当前浏览器。')
})
$('caseExport').onclick=()=>caseAction(()=>{
 const item=activeCase()
 saveJsonFile(caseFile(item),'ziwei-profile-'+item.profile.birth+'-'+item.profile.time.replace(':','')+'.json')
 caseStatus('已生成含出生资料和十二宫的 JSON 文件。')
})
$('caseImport').onchange=async e=>{
 const f=e.target.files[0]
 if(!f)return
 try{
 if(f.size>1024*1024)throw Error('命例文件请小于 1 MB。')
 const data=JSON.parse(await f.text())
 if(data?.format==='ziwei-profiles'){hideRestore();previewRestore(backupPlan(JSON.stringify(data)));return}
 loadCase(data)
 caseStatus('已导入并重排，点击保存可加入本机命例。')
 }catch(err){caseStatus(err instanceof SyntaxError?'文件不是有效的 JSON。':err.message,true)}
 e.target.value=''
}
$('caseOpen').onclick=()=>$('caseImport').click()
$('caseShelf').ontoggle=()=>{if($('caseShelf').open)caseAction(renderCases)}
window.addEventListener('storage',e=>{if(e.key===caseKey&&$('caseShelf').open)caseAction(renderCases)})
