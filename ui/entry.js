(()=>{
 const root=document.getElementById('entryPage'),find=q=>root.querySelector(q),form=find('#form'),nav=find('.siteNav');
 const links=nav.querySelectorAll('a');links[1].onclick=e=>{e.preventDefault();form.scrollIntoView({block:'start'});form.elements.nickname.focus({preventScroll:true})};
 const shelf=find('#caseShelf');
 const grid=root.querySelector('.entryGrid');
 const homeTitle=document.title;
 const users=document.createElement('section');
 users.className='usersPage';users.hidden=true;
 users.innerHTML=`<h1 tabindex="-1">用户列表</h1>
 <div class="userSearch"><label><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" placeholder="请输入搜索的内容" aria-label="搜索命例"></label>
 <select aria-label="筛选性别"><option value="">筛选</option><option>男</option><option>女</option></select></div>
 <div class="userTools"><button type="button" class="allUsers">全部</button><button type="button" id="addGroup">＋ 添加分组</button><select aria-label="姓名排序"><option value="0">姓名排序</option><option value="1">姓名升序</option><option value="-1">姓名降序</option></select>
 ${['分组管理','批量删除','批量移动','星标置顶'].map(t=>window.pendingButton(t)).join('')}</div>`;
 grid.after(users);users.append(shelf);shelf.open=true;
 const heading=document.createElement('div');
 heading.className='usersHeading';
 users.prepend(heading);
 heading.append(users.querySelector('h1'),shelf.querySelector(':scope > p'));
 const actions=shelf.querySelector('.caseActions');
 const allUsers=users.querySelector('.allUsers');
 allUsers.before(actions);
 actions.prepend(allUsers);
 const rows=find('#caseList'),empty=document.createElement('p');empty.className='userEmpty';empty.textContent='暂无符合条件的案例';rows.after(empty);
 const search=users.querySelector('input[type=search]'),[gender,sort]=users.querySelectorAll('select');
 const collator=new Intl.Collator('zh-CN',{numeric:true});
 const tabs=document.createElement('div');tabs.className='recordGroups';shelf.before(tabs)
 let activeGroup=''
 function refreshList(){
   const groups=JSON.parse(rows.dataset.groups||'[]')
   if(!groups.includes(activeGroup))activeGroup=''
   allUsers.setAttribute('aria-pressed',String(!activeGroup))
   tabs.replaceChildren();tabs.hidden=!groups.length
   groups.forEach(name=>{
    const tab=document.createElement('button');tab.type='button';tab.textContent=name
    tab.setAttribute('aria-pressed',String(name===activeGroup));tab.onclick=()=>{activeGroup=name;refreshList()};tabs.append(tab)
   })
   const key=search.value.trim().toLowerCase();
   const items=Array.from(rows.children).map(el=>({el,text:el.dataset.name||''}));
   if(sort.value!=='0')items.sort((a,b)=>Number(sort.value)*collator.compare(a.text,b.text));
   let count=0;
   items.forEach(({el,text},i)=>{
     el.hidden=!!(activeGroup&&activeGroup!==el.dataset.group||gender.value&&gender.value!==el.dataset.sex||!(el.dataset.search||text).toLowerCase().includes(key))
     el.style.order=i;if(!el.hidden)count++;
   });
   empty.hidden=count>0||(!items.length&&!activeGroup);
 }
 new MutationObserver(refreshList).observe(rows,{childList:true,subtree:true,characterData:true,attributeFilter:['data-groups']});
 search.oninput=gender.onchange=sort.onchange=refreshList;
 users.querySelector('.allUsers').onclick=()=>{activeGroup='';search.value=gender.value='';sort.value='0';refreshList()};
 const userLink=links[2],startLink=links[1];
 function viewUsers(active){
   users.hidden=!active;grid.hidden=active;
   (active?startLink:userLink).removeAttribute('aria-current');
   (active?userLink:startLink).setAttribute('aria-current','page');
   document.title=active?'用户列表 · 云笈万象':homeTitle;
   if(active){shelf.open=true;caseAction(renderCases);refreshList();users.querySelector('h1').focus({preventScroll:true})}
 }
 function routeUsers(){viewUsers(location.hash==='#caseShelf')}
 userLink.onclick=e=>{e.preventDefault();history.pushState(null,'','#caseShelf');viewUsers(true);window.scrollTo(0,0)};
 startLink.onclick=e=>{e.preventDefault();if(!users.hidden)history.pushState(null,'',location.pathname+location.search);viewUsers(false);form.elements.nickname.focus({preventScroll:true});window.scrollTo(0,0)};
 window.addEventListener('hashchange',routeUsers);window.addEventListener('popstate',routeUsers);routeUsers();
 rows.addEventListener('click',e=>{if(e.target.closest('button')&&/修改|编辑|载入|使用|打开|查看|排盘/.test(e.target.closest('button').textContent)){viewUsers(false);if(location.hash==='#caseShelf')history.replaceState(null,'',location.pathname+location.search)}},true);
 const controls=[form.elements.sex,find('#inputMode')];
 for(const select of controls){const group=document.createElement('div');group.className='segments';select.parentElement.after(group);group.append(select.parentElement);const choices=document.createElement('div');group.append(choices);select.hidden=true;
 for(const opt of select.options){const btn=document.createElement('button');btn.type='button';btn.textContent=opt.text;btn.onclick=()=>{select.value=opt.value;select.dispatchEvent(new Event('change',{bubbles:true}));sync()};choices.append(btn)}}
 function sync(){for(const select of controls)Array.from(select.parentElement.nextElementSibling.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)))}
 root.addEventListener('click',()=>setTimeout(sync));form.addEventListener('change',sync);form.addEventListener('reset',()=>setTimeout(sync));sync();
 // Keep unfinished actions outside the calculation and storage flows.
 const pending=window.pendingButton;
 find('#inputMode').parentElement.nextElementSibling.insertAdjacentHTML('afterend','<div class="todayAction">'+pending('今')+'</div>');
 form.elements.place.closest('label').insertAdjacentHTML('beforebegin','<div class="extraRow"><span>出生地点</span><div><span class="regionCurrent">国内</span>'+pending('海外')+'<label class="dstOption" title="仅供勾选，暂不调整排盘时间"><input type="checkbox">自动夏令时<span aria-hidden="true">ⓘ</span></label>'+'</div></div>');
 form.elements.place.closest('label').insertAdjacentHTML('afterend','<div class="extraRow"><span>分类</span><div class="categoryChoice">'+pending('全部')+'</div></div>');
 find('#form .row').insertAdjacentHTML('beforeend','<div class="saveOption">'+'<label><input type="checkbox" id="rememberBirth">保存案例到记录</label>'+'</div>');
 find('.entrySide').insertAdjacentHTML('afterbegin','<div class="caseShortcuts"><div><h2>最近案例</h2><button type="button">用户列表 ›</button></div></div>')
 grid.querySelector('.caseShortcuts button').onclick=()=>userLink.click()
 const recent=document.createElement('section')
 recent.className='recentCases';recent.setAttribute('aria-label','最近保存的命例')
 grid.querySelector('.caseShortcuts').append(recent)
 rows.addEventListener('casesupdated',({detail:items})=>{
   recent.replaceChildren()
   if(!items.length)recent.textContent='暂无已保存的案例'
   for(const entry of items.slice(0,5)){
     const p=entry.profile,btn=document.createElement('button')
     const name=p.nickname||'命主'
     btn.type='button';btn.title='查看命盘 · '+name
     const female=p.sex==='女'
     const portrait=female
       ? 'M7 16H4.5c1-2 1-4 1-6.5C5.5 5 8 2.5 12 2.5S18.5 5 18.5 9.5c0 2.5 0 4.5 1 6.5H17M8 9q3-1 4-3 1 2 4 3v1a4 4 0 0 1-8 0zM5 21q.5-4 5-5l2 3 2-3q4.5 1 5 5'
       : 'M7 9V7q0-4.5 5-4.5h5V9l-2-3q-3 2-8 2v1a5 5 0 0 0 10 0M3.5 21v-1q0-3 6-4l2.5 2 2.5-2q6 1 6 4v1'
     btn.innerHTML=`<span class="casePortrait ${female?'female':'male'}" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${portrait}"/></svg></span>
       <span class="caseIdentity"><strong></strong><small></small></span><span class="caseBasis"></span>
       <time></time><svg class="caseArrow" aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 4 4 4-4 4"/></svg>`
     btn.querySelector('strong').textContent=name
     btn.querySelector('small').textContent=p.sex
     btn.querySelector('.caseBasis').textContent=correctionLabel(p.correction)
     const moment=btn.querySelector('time')
     moment.dateTime=p.birth+'T'+p.time;moment.textContent=p.birth+'  '+p.time
     btn.onclick=()=>caseAction(()=>loadCase(entry))
     recent.append(btn)
   }
 })
 recent.textContent='暂时无法读取案例，请查看用户列表'
 caseAction(renderCases)

 const clock=()=>{const d=new Date(),zone={timeZone:'Asia/Shanghai'},t=d.toLocaleTimeString('zh-CN',{...zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});find('#nowTime').textContent='子丑寅卯辰巳午未申酉戌亥'[Math.floor((Number(t.slice(0,2))+1)/2)%12]+'时  '+t;find('#nowDate').textContent='北京时间 · '+d.toLocaleDateString('zh-CN',{...zone,dateStyle:'long'});find('#nowLunar').textContent='农历 · '+d.toLocaleDateString('zh-CN-u-ca-chinese',{...zone,year:'numeric',month:'long',day:'numeric'})};clock();setInterval(clock,15000);
})();
;(()=>{
 const id=s=>document.getElementById(s),form=id('form'),fields=form.elements,place=fields.place,wrap=place.parentElement
 place.autocomplete='off'
 wrap.insertAdjacentHTML('afterend',`<div class="geoInfo"><div><div><span id="basisLabel">临潼基准校时</span>　<span id="solarPreview">—</span></div><button type="button" id="editGeo" aria-expanded="false">地址经纬　<span id="geoText"></span> </button></div><label title="勾选后按所选方式排盘"><input type="checkbox" id="solarCheck">启用校时</label></div><select id="chartBasis" aria-label="校时方式"><option value="2">临潼基准校时（自定义）</option><option value="1">天文真太阳时</option></select><div id="solarDetail" hidden><strong id="solarBeijing"></strong><div id="solarSteps"></div><strong id="solarResult"></strong><a href="./clock.html" target="_blank" rel="noopener">真太阳时校时 ↗</a></div><div class="geoFields" hidden><label>北纬<input type="number" min="0" max="90" step="any" placeholder="可选"></label><label>东经<input type="number" min="73" max="136" step="any" placeholder="73–136"></label></div>`)
 const coords=new Map([['北京',[39.90,116.40]],['上海',[31.23,121.47]],['广州',[23.13,113.26]],['深圳',[22.54,114.06]],['西安',[34.26,116.40]],['成都',[30.57,104.07]],['重庆',[29.56,106.55]],['杭州',[30.27,120.16]],['武汉',[30.59,114.31]],['南京',[32.06,118.80]],['天津',[39.09,117.20]],['郑州',[34.75,113.62]]]);
 for(const [name,x] of Object.entries(window.cityLongitudes))coords.set(name,[coords.get(name)?.[0],x/1e6])
 mountRegions(place,coords)
 const panel=form.querySelector('.geoFields'),[lat,lon]=panel.querySelectorAll('input'),check=id('solarCheck'),edit=id('editGeo'),save=id('rememberBirth'),submit=form.querySelector('button.primary')
 function expand(on){panel.hidden=!on;edit.setAttribute('aria-expanded',String(on))}
 edit.onclick=()=>expand(panel.hidden)
 function city(){return coords.get(place.value.trim())||coords.get(place.value.trim().replace(/市$/,''))}
 function preview(){
   const x=fields.lon.value, y=lat.value
   id('geoText').textContent=(y?'北纬'+Number(y).toFixed(2)+'° ':'')+(x?'东经'+Number(x).toFixed(2)+'°':'未设置')
   const enabled=check.checked,steps=id('solarSteps'),result=id('solarResult')
   id('solarDetail').hidden=!enabled
   let text='—'
   result.textContent=''
   id('solarBeijing').textContent=''
   steps.textContent=x?'请先选择出生日期和时间':'请选择出生地点或填写东经'
   if(fields.birth.value&&fields.time.value&&id('inputMode').value!=='pillars'){
     const input=Date.parse(fields.birth.value+'T'+fields.time.value+'Z')
     if(Number.isFinite(input))id('solarBeijing').textContent='北京时间 '+new Date(input).toISOString().slice(0,19).replace('T',' ')+' · '+hourLabel(input)
     text='请选择地点或填写经度'
     if(x)try{

       const corr=chartCorrection(input-8*3600000,x,id('chartBasis').value)
       const corrected=input+corr.totalSeconds*1000
       text=new Date(corrected).toISOString().slice(0,19).replace('T',' ')
       steps.textContent='经度修正 '+solarOffset(corr.longitudeSeconds)+(id('chartBasis').value==='2'?' · 临潼 109.214249° · 不加均时差':' · 均时差 '+solarOffset(corr.equationSeconds))
       result.textContent='排盘采用 '+text+' · '+hourLabel(corrected)
     }catch{ text=steps.textContent='请检查日期和经度' }
   }else if(x&&id('inputMode').value==='pillars')steps.textContent='按校正时间反查四柱，请选择匹配的出生时段。'
   id('solarPreview').textContent=enabled?'已启用':text
   if(id('inputMode').value!=='pillars')submit.textContent='确认排盘'
 }
 function apply(){fields.lon.value=lon.validity.valid?lon.value:'';fields.correction.value=check.checked?id('chartBasis').value:'0';lon.required=check.checked;if(check.checked&&!fields.lon.value)expand(true);fields.correction.dispatchEvent(new Event('change',{bubbles:true}));previewHour();preview()}
 place.addEventListener('input',()=>{if(place.value===place.defaultValue)check.checked=false;const pair=city();lat.value=pair?.[0]??'';lon.value=pair?.[1]??'';apply()});lon.oninput=apply;lat.oninput=preview;check.onchange=apply
 id('chartBasis').onchange=()=>{id('basisLabel').textContent=correctionLabel(id('chartBasis').value);check.dispatchEvent(new Event('change',{bubbles:true}))}
 function sync(){check.checked=!!+fields.correction.value;if(check.checked)id('chartBasis').value=fields.correction.value;id('basisLabel').textContent=correctionLabel(id('chartBasis').value);lon.value=fields.lon.value;lon.required=check.checked;const pair=city();if(!lon.value&&pair){lon.value=pair[1];fields.lon.value=lon.value}if(pair&&+lon.value===pair[1])lat.value=pair[0]??'';else if(!lon.value)lat.value='';if(check.checked&&!lon.value)expand(true);preview()}
 document.addEventListener('click',e=>{if(!panel.contains(e.target))setTimeout(sync,0)})
 form.addEventListener('reset',()=>setTimeout(()=>{fields.lon.value=lat.value=lon.value='';fields.correction.value='0';id('chartBasis').value='2';expand(false);sync()},0));form.addEventListener('change',()=>setTimeout(preview,0));form.addEventListener('input',()=>queueMicrotask(preview))
 form.addEventListener('submit',event=>{
   if(event.submitter!==submit||!save.checked||id('inputMode').value==='pillars')return
   setTimeout(()=>{
     if(id('result').hidden)return
     save.checked=false
     id('saveChartCase').click()
   },0)
 },true)
 sync()
})()
