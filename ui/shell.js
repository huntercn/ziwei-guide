(()=>{
 const notice=document.createElement('div');notice.id='pendingNotice';notice.setAttribute('role','status');notice.hidden=true;document.body.append(notice);
 let dismiss;
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-pending]'))return;
  e.preventDefault();clearTimeout(dismiss);notice.hidden=false;notice.textContent='待开发，暂未开放';dismiss=setTimeout(()=>notice.hidden=true,2500);
 });
 const pending=(text,icon='')=>'<button type="button" data-pending>'+ (icon?'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+icon+'"/></svg>':'')+text+'</button>';
 
 window.pendingButton=pending;
 for(const nav of document.querySelectorAll('.siteNav')){
   const root=nav.closest('#entryPage,#result')||document.body;
   const rail=nav.parentNode.matches('.rail')?nav.parentNode:document.createElement('aside');
   if(rail!==nav.parentNode){rail.className='rail';nav.before(rail);rail.append(nav)}
   rail.classList.add('appRail');root.classList.add('appView');
   const links=nav.querySelectorAll('a');
   const toggle=document.createElement('button');toggle.type='button';toggle.textContent='☰';toggle.setAttribute('aria-label','切换侧栏');nav.prepend(toggle);
   toggle.setAttribute('aria-expanded','true')
   const icons={
    '时钟':'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
    '排盘':'M12 4v16M4 12h16',
    '用户':'M3 4h18v16H3zM7 9h10M7 14h10',
    '生肖':'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 2a5 5 0 0 1 0 10 5 5 0 0 0 0 10M12 7h.1M12 17h.1',
    '天干':'M4 4h16v16H4zM12 4v16M4 12h16',
    '地支':'M12 2l10 6-10 6L2 8zM2 13l10 6 10-6M2 17l10 6 10-6',
    '合盘':'M9 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12M15 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12',
    '对比':'M3 5h7v14H3zM14 5h7v14h-7z',
    '万年历':'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M9 15l2 2 4-4',
    '命盘':'M12 2l10 10-10 10L2 12zM12 8v8M8 12h8'
   }
   queueMicrotask(()=>{
    for(const item of nav.querySelectorAll('a:not(.siteHome),button[data-pending]')){
     const label=item.textContent.trim().replace(/^[^一-龥]+/,'')
     item.title=label;item.setAttribute('aria-label',label)
     const path=icons[Object.keys(icons).find(k=>label.includes(k))]||'M4 4h16v16H4zM8 12h8'
     item.insertAdjacentHTML('afterbegin',`<svg class="railIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`)
    }
   })

 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(!rail.classList.toggle('compact')));
 
   toggle.setAttribute('aria-expanded','true');links[1].textContent='＋ 开始排盘';
   links[1].insertAdjacentHTML('afterend','<small class="railLabel">记录</small>');
 links[2].insertAdjacentHTML('afterend','<small class="railLabel">更多</small>');
 links[3].insertAdjacentHTML('afterend',pending('合盘','M14 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0')+pending('多盘对比','M3 4h7v16H3zM14 4h7v16h-7z')+pending('万年历','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M9 15l2 2 4-4'));
 
   const sectionLinks = [["zodiac.html#stems","十天干匹配"],["zodiac.html#rules","地支关系速查"]]
   const sections = sectionLinks.map(([url,title])=>{
     const a=document.createElement('a');a.href='./'+url;a.textContent=title;
     if(root.id==='result'){a.target='_blank';a.rel='noopener'}
     return a
   })
   links[3].after(...sections)
   if(location.pathname.endsWith('/zodiac.html')){
     const markSection=()=>{
       const current=sections.find(a=>a.hash===location.hash)||links[3]
       for(const a of [links[3],...sections]){
         if(a===current)a.setAttribute('aria-current','page')
         else a.removeAttribute('aria-current')
       }
     }
     markSection();window.addEventListener('hashchange',markSection)
   }
   if(root.id==='result')links[1].onclick=e=>{e.preventDefault();document.getElementById('editBirth').click()};
 }
 const root=document.body;
 
})();