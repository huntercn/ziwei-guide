function birthClock(v,t,y){
 const B=360*((t-Date.UTC(y,0,1))/D-80)/365
 const clock=t+(+v.correction?4*(Number(v.lon)-120)+9.87*sin(2*B)-7.53*sin(90+B)-1.5*sin(B):0)*60000
 const roll=v.ziRule==='23'&&new Date(clock).getUTCHours()===23
 const chartDate=clock+(roll?D:0)
 return {clock,roll,chartDate}
}
function generate(v){
 const t=Date.parse(v.birth+'T'+v.time+'Z'),y=new Date(t).getUTCFullYear()
 if(!Number.isFinite(t)||iso(t)!==v.birth||y<1902||y>2099)throw Error('请检查公历生日和出生时间')
 if(+v.correction&&(!v.lon||!Number.isFinite(+v.lon)||+v.lon<73||+v.lon>136))throw Error('真太阳时模式请填写出生地经度')
 const {clock,roll,chartDate}=birthClock(v,t,y)
 const l=lunar(chartDate),hour=mod(Math.floor((new Date(clock).getUTCHours()+1)/2)),yg=mod(l.y-4,10),life=mod(l.n+1-hour),body=mod(l.n+1+hour),dir=(yg%2===0)===(v.sex==='男')?1:-1
 const pg=z=>mod(yg*2+2+mod(z-2),10),bureau=[4,2,6,5,3][mod(Math.floor(pg(life)/2)+Math.floor(life/2)%3,5)]
 const q=Math.ceil(l.d/bureau),r=q*bureau-l.d,zi=mod(q+1+(r%2?-r:r)),fu=mod(4-zi),stars=range(12,()=>[]),at={}
 function put(s,z){stars[mod(z)].push(s);at[s]=mod(z)}
 '紫微 天机 太阳 武曲 天同 廉贞'.split(' ').forEach((s,i)=>put(s,zi-[0,1,3,4,5,8][i]))
 '天府 太阴 贪狼 巨门 天相 天梁 七杀 破军'.split(' ').forEach((s,i)=>put(s,fu+[0,1,2,3,4,5,6,10][i]))
 put('文昌',10-hour);put('文曲',4+hour);put('左辅',3+l.n);put('右弼',11-l.n)
 const branch=mod(l.y-4),lu=[2,3,5,6,5,6,8,9,11,0][yg]
 put('禄存',lu);put('擎羊',lu+1);put('陀罗',lu-1)
 put('天魁',[1,0,11,11,1,0,1,6,3,3][yg]);put('天钺',[7,8,9,9,7,8,7,2,5,5][yg])
 put('地空',11-hour);put('地劫',11+hour);put('天马',[2,11,8,5][branch%4])
 put('火星',[2,3,1,9][branch%4]+hour);put('铃星',(branch%4===2?3:10)+hour)
 const by=y-(t<jie(y,1)?1:0),bg=mod(by-4,10),bd=(bg%2===0)===(v.sex==='男')?1:-1
 const terms=range(13,i=>jie(by,i+1)),mi=terms.findLastIndex(x=>x<=t),mg=mod(bg*2+2+mi,10),mz=mod(2+mi),di=Math.floor(chartDate/D)+17
 const pillars=[gs(by-4),gs(mg,mz),gs(di),gs(di*2+hour,hour)],age=Math.abs(terms[mi+(bd>0?1:0)]-t)/D/3
 const luck=range(13,i=>({t:t+(age+i*10)*365.2422*D,name:gs(mg+bd*(i+1),mz+bd*(i+1))}))
 const start=l.y+bureau-1,end=Math.min(2100,start+119)
 return {chartDate,roll,hourLabel:hourLabel(clock),profile:{...v},input:t,previous:terms[mi],next:terms[mi+1],mi,l,clock,hour,yg,life,body,dir,pg,bureau,at,stars,bd,pillars,age,luck,start,end,duo:mod(1-l.n+hour),near:Math.min(...terms.map(x=>Math.abs(t-x)))<3600000}
}

// Narrow by solar year and month, then test clock minutes around matching day pillars.
function pillarWindows(key,v){
 const cycle=range(60,i=>gs(i)),parts=key.match(/../g)
 if(key.length!==8||!parts||!parts.every(p=>cycle.includes(p)))throw Error('请按年月日时顺序输入四组有效干支，如 甲辰 丙寅 甲子 甲子')
 if(+v.correction&&(!v.lon||!(+v.lon>=73&&+v.lon<=136)))throw Error('请先填写真太阳时校正所需的东经')
 const [year,month,day,hour]=parts,mi=mod(Z.indexOf(month[1])-2),windows=[]
 for(let y=1901;y<=2099;y++){
  if(gs(y-4)!==year||gs(mod(y-4,10)*2+2+mi,mi+2)!==month)continue
  const start=Math.max(Date.UTC(1902,0,1),jie(y,mi+1)),end=Math.min(Date.UTC(2100,0,1),jie(y,mi+2))
  for(let d=Math.floor(start/D);d*D<end;d++){
   if(![-1,0,1].some(n=>gs(d+17+n)===day))continue
   const cy=new Date(d*D).getUTCFullYear()
   for(let t=Math.ceil(Math.max(start,d*D)/60000)*60000;t<Math.min(end,(d+1)*D);t+=60000){
    const {clock,chartDate}=birthClock(v,t,cy),di=Math.floor(chartDate/D)+17,h=mod(Math.floor((new Date(clock).getUTCHours()+1)/2))
    if(gs(di)!==day||gs(di*2+h,h)!==hour)continue
    const prev=windows.at(-1)
    if(prev&&prev[1]+60000===t&&t%D!==0)prev[1]=t
    else windows.push([t,t])
   }
  }
 }
 return windows
}
