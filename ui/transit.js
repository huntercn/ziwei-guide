function drawTransit(){
 const root=$('transit');if(typeof dispose==='function'&&dispose.sync&&transit&&!$('advanced').hidden)dispose.sync(transit.t,transit.k);$('jumpBox').hidden=c.start>2100
 if(c.start>2100){root.innerHTML='此命盘起限超出历表范围';return}
 const first=years[c.start-1901][0].t,last=years[Math.min(c.start+119,2100)-1901].at(-1),end=last.t+last.len*D
 const now=Math.floor(Date.now()/60000)*60000+8*3600000,inside=t=>t>=first&&t<end
 const u=transit||timeSlice(c,inside(now)?now:first+12*3600000,1)
 const date=$('jumpDate'),clock=$('jumpClock'),mode=$('jumpMode'),hint=$('jumpHint')
 date.min=iso(first);date.max=iso(end-D)
 if(root.lastChart!==c||root.lastTransit!==transit){
 root.lastChart=c;root.lastTransit=transit
 date.value=iso(u.t);clock.value=timestamp(u.t).slice(-5);mode.selectedIndex=transit?.k??3
 }
 function preview(){
 const t=Date.parse(date.value+'T'+clock.value+'Z')
 const valid=inside(t)
 hint.className=valid?'':'invalid'
 if(!valid){hint.textContent='请选择 '+date.min+' 至 '+date.max+' 之间的日期和时间';return null}
 const a=lunar(t),r=timeSlice(c,t,mode.selectedIndex)
 hint.textContent='农历 '+gs(a.y-4)+'年 '+a.name+a.d+'日 '+r.names[4]+' · '+r.a+' 虚岁 · '+levels[r.k]+'命宫在'+Z[r.target]
 return r
 }
 date.oninput=clock.oninput=mode.onchange=preview
 $('goDate').onclick=()=>{const r=preview();if(!r)return;transit=r;selected=r.target;plate()}
 preview()
 const btn=(label,k,t,title,active=false)=>'<button type="button" title="'+title+'" aria-label="'+title+'" aria-pressed="'+active+'" data-step="'+k+'" data-time="'+t+'" '+(inside(t)?'':'disabled')+'>'+label+'</button>'
 const strip=levels.map((name,k)=>'<div>'+btn('‹',k,moveTime(c,u.t,k,-1),'上一个'+name)+btn(name+'<br>'+u.names[k],k,u.t,'查看'+name+u.names[k],transit?.k===k)+btn('›',k,moveTime(c,u.t,k,1),'下一个'+name)+'</div>').join('')
 root.innerHTML='<div class="phasebar">'+strip+'</div><div class="timeinfo">'+btn('本命',-1,u.t,'返回本命',!transit)+btn('回到现在',transit?.k??1,now,inside(now)?'北京时间':'当前日期不在起限后的历表内')+'<span>'+(transit?timestamp(u.t)+' 北京时间 · '+u.a+' 虚岁 · 小限在'+Z[u.minor]+'（'+palace(u.minor)+'）':'点选上方时段查看叠宫与四化')+'</span></div>'+(transit?'<div class="phasefacts">'+levels.slice(0,u.k+1).map((n,i)=>'<div><strong>'+n+' '+u.pillars[i]+' · '+Z[u.pos[i]]+'</strong> '+fly(G.indexOf(u.pillars[i][0]))+'</div>').join('')+'</div>':'')
 root.onclick=e=>{
 const b=e.target.closest('button[data-step]')
 if(!b||b.disabled)return
 const k=+b.dataset.step
 transit=k<0?null:timeSlice(c,+b.dataset.time,k)
 selected=transit?.target??c.life
 plate()
 }
}
let view='三合'
