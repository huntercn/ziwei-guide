;(()=>{
 const el=id=>document.getElementById(id),mode=el('inputMode'),form=el('form'),moment=el('birthMoment'),q=el('pillarQuery'),fields=form.elements
 const box=document.createElement('div');box.id='timePicker';el('solarLabel').before(box)
 box.innerHTML=`<div class="pickBar"><input autocomplete="off" aria-label="出生时间" id="pickText"><button type="button" aria-label="展开选择器"></button></div><div class="pickPanel" hidden><div class="pickBody"></div><div class="pickError" role="alert"></div><div class="pickFoot"><button type="button">清空</button><button type="button">确定</button></div></div>`
 const [text,arrow,panel,body,error,clear,ok]=['input','button','.pickPanel','.pickBody','.pickError','.pickFoot button','.pickFoot button:last-child'].map(s=>box.querySelector(s))
 const pad=n=>String(n).padStart(2,'0'),now=()=>new Date(Date.now()+28800000).toISOString().slice(0,16)
 const names='正 二 三 四 五 六 七 八 九 十 冬 腊'.split(' '),digits='一二三四五六七八九十'
 const dayName=d=>d===10?'初十':d===20?'二十':d===30?'三十':['初','十','廿'][Math.floor(d/10)]+digits[(d-1)%10]
 const monthName=m=>(m.name.startsWith('闰')?'闰':'')+names[m.n-1]+'月'
 const lunarName=t=>{const l=lunar(t);return l.y+'年'+monthName(l)+dayName(l.d)}
 const isFour=()=>mode.value==='pillars',isMoon=()=>mode.value==='lunar'
 let date,time,dirty=false,choice=null
 const stamp=()=>fields.birth.value&&fields.time.value?fields.birth.value+'T'+fields.time.value:''
 function label(s){if(!s)return '';const [d,t]=s.split('T');return (isMoon()?'农历 '+lunarName(Date.parse(d)):'公历 '+d.replace('-','年').replace('-','月')+'日')+' '+t.replace(':','时')+'分'}
 function sync(){if(!panel.hidden)return;text.value=isFour()?q.value:label(stamp());text.placeholder=isFour()?'输入年柱 月柱 日柱 时柱':isMoon()?'选择农历日期和时间':'请输入/选择时间(格式:199303270255)按回车查询';text.inputMode=isFour()?'text':'numeric';text.enterKeyHint=isFour()?'done':'search';arrow.setAttribute('aria-expanded','false')}
 function close(){panel.hidden=true;dirty=false;sync()}
 function commit(s){mode.value='solar';moment.disabled=false;moment.value=s;moment.dispatchEvent(new Event('input',{bubbles:true}));if(dateMode==='lunar'&&s){mode.value='lunar';refreshBirth(mode)}mode.dispatchEvent(new Event('change',{bubbles:true}));close()}
 let dateMode
 const opts=(items,i)=>items.map((v,j)=>`<option value="${j}" ${j===i?'selected':''}>${v}</option>`).join('')
 const rangeN=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 function months(y){return isMoon()?years[y-1901]:rangeN(12,i=>({t:Date.UTC(y,i,1),len:new Date(Date.UTC(y,i+1,0)).getUTCDate(),name:(i+1)+'月'}))}
 function calendar(){
 const l=isMoon()?lunar(date):null,d=new Date(date),y=l?l.y:d.getUTCFullYear(),ms=months(y),i=l?ms.findIndex(m=>m.t===l.t):d.getUTCMonth(),m=ms[i],n=l?l.d:d.getUTCDate(),start=isMoon()?1892:1893
 const offset=(new Date(m.t).getUTCDay()+6)%7
 const cells=rangeN(Math.ceil((offset+m.len)/7)*7,j=>{
   const t=m.t+(j-offset)*D,other=j<offset||j>=offset+m.len
   const caption=l?dayName(lunar(t).d):new Date(t).getUTCDate()
   return '<button type="button" class="'+(other?'adjacent':'')+'" aria-pressed="'+(t===date)+'" '+(valid(t)?'':'disabled')+'>'+caption+'</button>'
 })
 const clocks=['时','分'].map((unit,k)=>{
   const values=['未知',...rangeN(k?60:24,pad)]
   return '<div class="clockList" role="group" aria-label="'+unit+'">'+values.map(v=>'<button type="button" aria-label="'+v+unit+'" aria-pressed="'+(v===time.split(':')[k])+'">'+v+'</button>').join('')+'</div>'
 })
 body.innerHTML=`<div class="calGrid"><div class="monthNav"><button type="button" aria-label="上一年">«</button><button type="button" aria-label="上个月">‹</button><select aria-label="年份">${opts(rangeN(2100-start,j=>j+start+'年'),y-start)}</select><select aria-label="月份">${opts(ms.map(a=>l?monthName(a):a.name),i)}</select><button type="button" aria-label="下个月">›</button><button type="button" aria-label="下一年">»</button></div><div class="clockTitle"></div><div class="days">${[...'一二三四五六日'].map(v=>'<span>'+v+'</span>').join('')}${cells.join('')}</div><div class="clockCols">${clocks.join('')}</div></div>`
 function displayClock(){
   const [h,min]=time.split(':');body.querySelector('.clockTitle').textContent=h+'时'+min+'分'
   error.textContent=time.includes('未知')?'排盘需要完整时间，请选择小时和分钟。':''
 }
 displayClock()
 function go(year,index){if(year<start||year>2099)return;const list=months(year),a=list[Math.min(index,list.length-1)];date=Math.max(Date.UTC(1893,0,1),Math.min(Date.UTC(2099,11,31),a.t+(Math.min(n,a.len)-1)*D));update()}
 function update(){text.value=label(iso(date)+'T'+time);dirty=false;error.textContent='';calendar()}
 const [yy,mm]=body.querySelectorAll('select');yy.onchange=()=>go(start+ +yy.value,l?Math.max(0,months(start+ +yy.value).findIndex(a=>a.name===m.name||a.n===m.n&&!a.name.startsWith('闰'))):i);mm.onchange=()=>go(y,+mm.value)
 const [prevY,prev,next,nextY]=body.querySelectorAll('.monthNav button');prevY.onclick=()=>go(y-1,i);nextY.onclick=()=>go(y+1,i);prev.onclick=()=>i?go(y,i-1):y>start&&go(y-1,13);next.onclick=()=>i+1<ms.length?go(y,i+1):go(y+1,0)
 body.querySelectorAll('.days button').forEach((btn,j)=>btn.onclick=()=>{date=m.t+(j-offset)*D;update()})
 body.querySelectorAll('.clockList').forEach((list,k)=>{
   const active=list.querySelector('[aria-pressed=true]')
   if(active)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight/2+active.offsetHeight/2)
   list.onclick=event=>{
     const btn=event.target.closest('button');if(!btn)return
     list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
     const parts=time.split(':');parts[k]=btn.textContent;time=parts.join(':');dirty=false
     displayClock();text.value=label(iso(date)+'T'+time)
   }
 })
 }
 function valid(t){return t>=Date.UTC(1893,0,1)&&t<Date.UTC(2100,0,1)}
 const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',key=()=>text.value.replace(/[\s，,、]+/g,'')
 function pillars(){choice=null;error.textContent='';const k=key();body.innerHTML='<div class="fourCols">'+[...'年月日时'].map((v,i)=>`<div>${v}柱${[stems,branches].map((chars,j)=>`<select aria-label="${v}柱${j?'地支':'天干'}"><option value="">—</option>${[...chars].map(a=>`<option ${a===k[2*i+j]?'selected':''}>${a}</option>`).join('')}</select>`).join('')}</div>`).join('')+'</div><div class="windowList">查找范围　1893–2099 年</div>'
 const selects=[...body.querySelectorAll('select')];selects.forEach(s=>{s.style.color=['#a37835','#278d67','#c95046','#427bd1','#957345'][['庚辛申酉','甲乙寅卯','丙丁巳午','壬癸子亥','戊己辰戌丑未'].findIndex(a=>s.value&&a.includes(s.value))]||'';s.onchange=()=>{text.value=selects.map(a=>a.value||'—').join('').match(/../g).join(' ');pillars()}})
 if(k.length!==8||k.includes('—'))return
 try{const windows=pillarWindows(k,Object.fromEntries(new FormData(form))),list=body.lastElementChild;if(!windows.length)error.textContent='没有匹配时段，请核对四柱与换日规则。';for(const [a,b] of windows){const btn=document.createElement('button');btn.type='button';btn.textContent=timestamp(a)+' – '+timestamp(b).slice(-5)+' · 农历 '+lunarName(Date.parse(iso(a)));btn.onclick=()=>{list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));const old=Date.parse(stamp()+'Z');choice=old>=a&&old<=b?old:a+Math.floor((b-a+60000)/120000)*60000;error.textContent='回填 '+timestamp(choice)+'，请核实分钟'};list.append(btn)}}catch(e){error.textContent=e.message}}

 // Accept a missing month or day zero only when the date is unambiguous.
 text.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing||isMoon()||isFour())return
  const digits=text.value.trim()
  if(!/^\d{10,11}$/.test(digits))return
  const year=digits.slice(0,4),md=digits.slice(4,-4),clock=digits.slice(-4)
  const dates=new Set()
  for(let split=1;split<=2;split++){
   const month=md.slice(0,split),day=md.slice(split)
   if(!day||day.length>2)continue
   const candidate=year+'-'+month.padStart(2,'0')+'-'+day.padStart(2,'0')
   const stamp=Date.parse(candidate)
   if(valid(stamp)&&new Date(stamp).toISOString().slice(0,10)===candidate)dates.add(candidate)
  }
  if(dates.size===1){text.value=[...dates][0].replaceAll('-','')+clock;return}
  event.preventDefault();event.stopImmediatePropagation();open()
  error.textContent=dates.size?'日期有两种可能，请补零后输入 12 位年月日时分。':'日期无效，请核对年月日，或输入 12 位年月日时分。'
 },true)
 function open(){if(!panel.hidden)return;dateMode=mode.value;panel.hidden=false;arrow.setAttribute('aria-expanded','true');error.textContent='';date=Date.parse(fields.birth.value||(dateMode==='solar'?'1990-01-01':now().slice(0,10)));time=fields.time.value.slice(0,5)||'00:00';if(isFour()){pillars()}else calendar()}
 text.onclick=()=>{if(panel.hidden){open();if(dateMode==='solar'){if(stamp()===moment.defaultValue)text.value='';else text.select()}}}
 arrow.onclick=()=>panel.hidden?open():close()
 text.oninput=()=>{open();dirty=true;error.textContent='';if(isFour())pillars()}
 text.onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing)return
   e.preventDefault()
   if(panel.hidden){open();return}
   const query=dirty&&dateMode==='solar'
   ok.click()
   if(query&&panel.hidden)form.requestSubmit(form.querySelector('button.primary'))
 }
 ok.onclick=()=>{if(isFour()){if(choice===null){error.textContent='请填写有效四柱并选择一个匹配时段';return}q.value=text.value;commit(timestamp(choice).replace(' ','T'));return}
 if(dirty){const v=text.value.trim().replace(/[年月日时分公历\s:/-]/g,'');if(!/^\d{12}$/.test(v)||isMoon()){error.textContent=isMoon()?'请从农历面板选择日期':'请输入年月日时分共 12 位数字';return}const day=v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6,8);const parsed=Date.parse(day);const typedTime=v.slice(8,10)+':'+v.slice(10);if(!valid(parsed)||iso(parsed)!==day||+v.slice(8,10)>23||+v.slice(10)>59){error.textContent='日期或时间无效';return}date=parsed;time=typedTime}
 if(time.includes('未知')){error.textContent='排盘需要完整时间，请选择小时和分钟。';return}
 commit(iso(date)+'T'+time)}
 clear.onclick=()=>{q.value='';if(isFour()){text.value='';pillars();return}commit(moment.defaultValue)}
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});form.addEventListener('reset',()=>setTimeout(()=>{text.readOnly=false;refreshBirth(null);previewHour();close()}));mode.addEventListener('change',()=>{text.readOnly=isMoon();if(isFour()&&stamp()){try{q.value=generate({...Object.fromEntries(new FormData(form)),birth:fields.birth.value,time:fields.time.value}).pillars.join(' ')}catch{q.value=''}}close()});document.addEventListener('click',()=>setTimeout(sync));moment.oninvalid=e=>{e.preventDefault();text.focus();open()};form.addEventListener('submit',e=>{if(isFour()){e.preventDefault();e.stopImmediatePropagation();open()}},true)
 const today=form.querySelector('.todayAction button');today.removeAttribute('data-pending');today.onclick=()=>{dateMode=mode.value;commit(now())};refreshBirth(null);previewHour();sync()
})()
