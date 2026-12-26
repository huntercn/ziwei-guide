function mountRegions(input,coords){
 const tree=window.birthRegions, paths=new Map(), provinces=Object.keys(tree)
 for(const [p,cities] of Object.entries(tree))for(const [c,rows] of Object.entries(cities))rows.forEach(([d,y,x],i)=>{
   const name=p==='未知地'?input.defaultValue:[...new Set([p,c,d])].filter(v=>!v.endsWith('直辖')).join(' ')
   paths.set(name,[p,c,i]);if(x&&y)coords.set(name,[y,x])
 })
 const field=input.parentElement,box=document.createElement('div')
 field.replaceWith(box);box.className='regionBox';box.append(input)
 box.insertAdjacentHTML('beforeend','<button type="button" aria-label="选择出生地点" aria-expanded="false" aria-controls="regionMenu"></button><div id="regionMenu" hidden><div aria-label="省份"></div><div aria-label="城市"></div><div aria-label="区县"></div></div>')
 const toggle=box.querySelector('button'),menu=box.lastElementChild,cols=[...menu.children]
 menu.insertAdjacentHTML('afterbegin','<input id="regionSearch" type="search" aria-label="搜索出生地点" placeholder="搜索省、市、区县" autocomplete="off">')
 const search=menu.firstElementChild,results=document.createElement('section')
 results.id='regionResults';results.hidden=true;menu.append(results)
 const normalize=value=>value.replace(/[\s·、，,／/]+/g,'').replace(/特别行政区|自治区|[省市]/g,'')
 const index=Array.from(paths.keys(),name=>({name,key:normalize(name),leaf:normalize(name.split(' ').at(-1))}))
 let p,c,i,choosing=false
 function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
 function choose(name){
   choosing=true;input.value=name;close();input.focus()
   for(const type of ['input','change'])input.dispatchEvent(new Event(type,{bubbles:true}))
   choosing=false
 }
 function filter(value){
   const key=normalize(value.trim()),terms=value.trim().split(/\s+/).map(normalize).filter(Boolean)
   for(const col of cols)col.hidden=!!key
   results.hidden=!key;results.replaceChildren()
   if(!key)return
   const matches=index.filter(r=>r.key.includes(key)||terms.every(t=>r.key.includes(t)))
   const rank=r=>r.leaf===key||r.leaf===key+'县'||r.leaf===key+'区'?0:r.leaf.startsWith(key)?1:2
   matches.sort((a,b)=>rank(a)-rank(b))
   if(!matches.length)results.textContent='未找到匹配地点，请换个关键词'
   for(const {name} of matches){
     const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.onclick=()=>choose(name);results.append(btn)
   }
   results.scrollTop=0
 }
 search.oninput=e=>{e.stopPropagation();filter(search.value)}
 search.onchange=e=>e.stopPropagation()
 function column(n,list,current,select){
   const el=cols[n];el.replaceChildren()
   list.forEach((text,k)=>{
     const btn=document.createElement('button');btn.type='button';btn.textContent=text
     btn.setAttribute('aria-pressed',String(k===current));btn.onclick=()=>{
       el.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');btn.setAttribute('aria-pressed','true');select(k)
     };el.append(btn)
   });el.scrollTop=Math.max(0,el.children[current].offsetTop-el.offsetTop-40)
 }
 function districts(){
   const rows=tree[p][c]
   column(2,rows.map(r=>r[0]),i,k=>choose(p==='未知地'?input.defaultValue:[...new Set([p,c,rows[k][0]])].filter(v=>!v.endsWith('直辖')).join(' ')))
 }
 function cities(){const list=Object.keys(tree[p]);column(1,list,list.indexOf(c),k=>{c=list[k];i=0;districts()});districts()}
 function open(){
   search.value='';filter('');
   [p,c,i]=paths.get(input.value)||paths.get(input.defaultValue);menu.hidden=false;toggle.setAttribute('aria-expanded','true')
   column(0,provinces,provinces.indexOf(p),k=>{p=provinces[k];c=Object.keys(tree[p])[0];i=0;cities()});cities()
 }
 input.addEventListener('focus',()=>{if(input.value===input.defaultValue)input.select()})
 toggle.onclick=()=>menu.hidden?open():close();input.onclick=()=>{open();input.select()}
 input.addEventListener('input',()=>{
   if(choosing)return
   if(menu.hidden)open()
   search.value='';filter(input.value)
 })
 input.form.addEventListener('reset',close)
 box.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='Escape'){e.preventDefault();close();input.focus();return}
   if(e.target===input&&menu.hidden&&e.key==='ArrowDown'){e.preventDefault();open();search.focus();return}
   if(menu.hidden)return
   if(e.target===search||e.target===input){
     if(e.key==='Enter'){e.preventDefault();if(!results.hidden)results.firstElementChild?.click()}
     if(e.key==='ArrowDown'){e.preventDefault();(results.hidden?cols[0].querySelector('[aria-pressed=true]'):results.firstElementChild)?.focus()}
   }else if(results.contains(e.target)&&['ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||search)?.focus()
   }
 }
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()})
 document.addEventListener('focusin',e=>{if(!box.contains(e.target))close()})
}
