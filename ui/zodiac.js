const {branches,label,rules,match}=zodiacGuide
const el=id=>document.getElementById(id),first=el('first'),second=el('second')
for(const box of [first,second]){
 for(const z of branches)box.add(new Option(label(z),z))
 box.onchange=render
}
function render(){
 const a=first.value,b=second.value,hits=match(a,b)
 el('answer').innerHTML='<h2>'+label(a)+' 与 '+label(b)+'</h2>'+ (hits.map(h=>'<p><b>'+h.title+'</b>'+h.body+'</p>').join('')||'<p>这两个年支没有命中表中的关系。不能由此推断两个人是否合适。</p>')
 const pt=z=>{const t=branches.indexOf(z)*Math.PI/6;return [108*Math.sin(t),-108*Math.cos(t)]}
 el('ring').innerHTML='<circle r="108" fill="none" stroke="#89a99d"/><circle r="76" fill="none" stroke="#78988e" stroke-dasharray="2 6"/><polyline points="'+pt(a)+' 0,0 '+pt(b)+'" fill="none" stroke="#edcc89" stroke-width="2"/>'+[...branches].map(z=>{const on=z===a||z===b;return '<g transform="translate('+pt(z)+')"><circle r="23" fill="'+(on?'#f7dca3':'#285950')+'"/><text y="5" text-anchor="middle" font-size="14" fill="'+(on?'#173a31':'white')+'">'+label(z)+'</text></g>'}).join('')
 document.querySelectorAll('[data-pair]').forEach(btn=>btn.setAttribute('aria-pressed',String([a+b,b+a].includes(btn.dataset.pair))))
}
function button(pair){return '<button data-pair="'+pair+'">'+[...pair].map(label).join(' · ')+'</button>'}
el('rules').innerHTML=rules.map(({name,note,groups})=>'<article><h3>'+name+'</h3><p>'+note+'</p><div class="pairs">'+groups.map((g,i)=>g.length===2?button(g):'<div class="trio"><strong>'+(name==='三合'?g+' · '+'水火金木'[i]+'局':[...g,g[0]].join(' → '))+'</strong>'+[0,1,2].map(j=>button(g[j]+g[(j+1)%3])).join('')+'</div>').join('')+'</div></article>').join('')
el('rules').onclick=e=>{const btn=e.target.closest('button');if(!btn)return;[first.value,second.value]=btn.dataset.pair;render();first.focus({preventScroll:true});window.scrollTo(0,0)}
first.value='巳';second.value='申';render()
