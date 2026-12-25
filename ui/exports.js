function exportReport(){
 if(!c||$('result').hidden)return
 const content=buildProfileReport(c,$('reportYears').checked,$('reportPrivate').checked,transit)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}))
 a.download='ziwei-report-'+($('reportPrivate').checked?'chart':c.profile.birth)+'.html'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 $('reportFeedback').textContent='已生成独立网页报告，打开文件可打印或另存 PDF。'
}
$('reportPreview').onclick=()=>{
 if(!c||$('result').hidden)return
 const frame=$('reportFrame'),print=$('reportPrint')
 print.disabled=true
 frame.onload=()=>{print.disabled=false}
 frame.srcdoc=buildProfileReport(c,$('reportYears').checked,$('reportPrivate').checked,transit).replace('<button onclick="window.print()">打印 / 另存 PDF</button>','')
 $('reportDialog').showModal()
}
$('reportClose').onclick=()=>$('reportDialog').close()
$('reportDialog').onclose=()=>{$('reportFrame').removeAttribute('srcdoc')}
$('reportPrint').onclick=()=>$('reportFrame').contentWindow.print()
$('reportSave').onclick=exportReport
$('printChart').onclick=()=>window.print()
form.onsubmit=e=>{e.preventDefault();if(mode.value==='pillars'){findBirthWindows();return}try{run({...Object.fromEntries(new FormData(form)),birth:birth.value})}catch(e){$('err').textContent=e.message;$('result').hidden=true}}
form.oninput=()=>{if(mode.value==='pillars'){showPillarMode(true);$('result').hidden=true;$('err').textContent='';return}previewHour();$('result').hidden=true;$('err').textContent='资料已修改，请重新生成。'}
form.onreset=()=>{mode.value='solar';showPillarMode(false);birthMoment.disabled=false;form.elements.time.required=false;$('solarLabel').hidden=false;$('lunarFields').hidden=true;birth.disabled=false;$('compareClear').click();setZiRule(false);$('birthHour').textContent='';mode.value="solar";birth.disabled=false;birth.required=false;$("lunarFields").hidden=true;$("solarLabel").hidden=false;$("dates").textContent="";$('err').textContent='';$('result').hidden=true;$('intro').hidden=false;c=null}
$('sample').onclick=()=>{
 const now=new Date(Date.now()+8*3600000).toISOString()
 form.reset()
 mode.value='solar'
 birth.value=now.slice(0,10)
 form.elements.time.value=now.slice(11,16)
 form.elements.nickname.value='示例'
 form.elements.correction.value='0'
 refreshBirth(null)
 form.requestSubmit()
}



function openCaseShelf(){
 if(location.hash==='#caseShelf'){
  $('caseShelf').open=true
  $('caseShelf').scrollIntoView({block:'start'})
 }
}
window.addEventListener('hashchange',openCaseShelf)
openCaseShelf()
