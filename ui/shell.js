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
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(!rail.classList.toggle('compact')));
 
   toggle.setAttribute('aria-expanded','true');links[1].textContent='＋ 开始排盘';
   links[1].insertAdjacentHTML('afterend','<small class="railLabel">记录</small>');
 links[2].insertAdjacentHTML('afterend',pending('名人库','M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8')+'<small class="railLabel">更多</small>');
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
 root.insertAdjacentHTML('beforeend','<div class="contactAction">'+pending('客服','M3 14v-3a9 9 0 1 1 18 0v6q0 4-6 4M3 11h4v7H3zM17 11h4v7h-4z')+'</div>');
 
})();