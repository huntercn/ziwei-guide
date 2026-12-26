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
 let p,c,i
 function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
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
   column(2,rows.map(r=>r[0]),i,k=>{
     input.value=p==='未知地'?input.defaultValue:[...new Set([p,c,rows[k][0]])].filter(v=>!v.endsWith('直辖')).join(' ')
     close();input.focus();for(const type of ['input','change'])input.dispatchEvent(new Event(type,{bubbles:true}))
   })
 }
 function cities(){const list=Object.keys(tree[p]);column(1,list,list.indexOf(c),k=>{c=list[k];i=0;districts()});districts()}
 function open(){
   [p,c,i]=paths.get(input.value)||paths.get(input.defaultValue);menu.hidden=false;toggle.setAttribute('aria-expanded','true')
   column(0,provinces,provinces.indexOf(p),k=>{p=provinces[k];c=Object.keys(tree[p])[0];i=0;cities()});cities()
 }
 input.addEventListener('focus',()=>{if(input.value===input.defaultValue)input.select()})
 toggle.onclick=()=>menu.hidden?open():close();input.onclick=open;input.addEventListener('input',close)
 box.onkeydown=e=>{if(e.key==='Escape'){close();input.focus()}else if(e.target===input&&e.key==='ArrowDown'){e.preventDefault();open();cols[0].querySelector('[aria-pressed=true]').focus()}}
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()})
 document.addEventListener('focusin',e=>{if(!box.contains(e.target))close()})
}
