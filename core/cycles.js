function phase(x,y){
 const index=Math.floor((y-x.start)/10),p=mod(x.life+index*x.dir),a=y-x.l.y+1
 return {index,p,a,limit:gs(x.pg(p),p),annual:gs(y-4),yearPalace:mod(y-4),minor:mod(-3*(x.l.y-4)+10+(a-1)*(x.profile.sex==='男'?1:-1))}
}
const clockEdges=[0,1,3,5,7,9,11,13,15,17,19,21,23,24]
function slotOf(t){return Math.floor((new Date(t).getUTCHours()+1)/2)}
function slotStart(t,i){return t+clockEdges[i]*3600000}
function slotText(i){return i===0?'早子':i===12?'晚子':Z[i]}
function timeSlice(x,t,k){
 const l=lunar(t),y=l.y,r=phase(x,y),d=Math.floor(t/D)+17,h=mod(Math.floor((new Date(t).getUTCHours()+1)/2))
 const month=mod(r.yearPalace+x.duo+l.n-1),day=mod(month+l.d-1)
 const base=x.start+r.index*10
 const names=[base+'–'+Math.min(base+9,2100),y+'年',l.name,l.d+'日',hourLabel(t)]
 const pillars=[r.limit,r.annual,gs((y-4)*2+l.n+1,l.n+1),gs(d),gs(d*2+h,h)]
 const pos=[r.p,r.yearPalace,month,day,mod(day+h)]
 return {...r,t,k,names,pillars,pos,target:pos[k],g:G.indexOf(pillars[k][0])}
}
function moveTime(x,t,k,step){
 if(!step)return t
 const l=lunar(t)
 if(k===4){
 const slot=slotOf(t)+step
 const start=Math.floor(t/D)*D+Math.floor(slot/13)*D
 const idx=mod(slot,13),elapsed=t-slotStart(Math.floor(t/D)*D,slotOf(t))
 return slotStart(start,idx)+(idx===0||idx===12?mod(elapsed,3600000):elapsed)
 }
 if(k===3)return t+step*D
 if(k===2){
 const m=monthList[monthList.findIndex(a=>a.t===l.t)+step]
 return m?m.t+(Math.min(l.d,m.len)-1)*D+mod(t,D):NaN
 }
 const y=l.y+step*(k===0?10:1)
 if(y<x.start||y>x.start+119)return NaN
 if(k===0&&y>2100&&x.start+10*Math.floor((y-x.start)/10)<=2100)return years[199][0].t
 const ms=years[y-1901],m=ms?.find(a=>a.name===l.name)||ms?.find(a=>a.n===l.n)
 return m?m.t+(Math.min(l.d,m.len)-1)*D+mod(t,D):NaN
}
