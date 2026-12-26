function makeChartPicture(x,chosen,period,privateMode){
 const canvas=document.createElement('canvas')
 canvas.width=2400;canvas.height=2640
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 const ink='#203731',green='#155e51',muted='#516963',red='#b32934',purple='#83259b'
 const huacolors=['#087450','#822599','#215cab','#c52f2f']
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function label(text,x,y,size,color=ink,bold=false,align='left',max=1140){
 ctx.font=(bold?'600 ':'400 ')+size+'px "Microsoft YaHei","PingFang SC",sans-serif'
 ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign=align
 ctx.fillText(String(text),x,y,max)
 }
 const house=z=>P[mod(z-x.life)]
 const profile=x.profile,rows=detailsFor(x)
 const transformation=g=>H[g].map((s,j)=>s+'化'+'禄权科忌'[j]+' · '+house(x.at[s])).join('    ')
 const main=Object.keys(x.at).slice(0,14)
 const cycle=period?timeSlice(x,period.t,period.k):null
 rect(0,0,1200,1320,'#f3f7f5')
 rect(0,0,1200,94,green)
 label('紫微斗数  ·  '+(cycle?levels[cycle.k]+'叠盘':'本命盘'),32,34,29,'white',true)
 label(privateMode?'命宫 '+Z[x.life]+'    身宫 '+Z[x.body]:[profile.nickname,profile.place].filter(Boolean).join('  ')||'命主',32,71,17,'#e1f1eb',false,'left',580)
 label(cycle?timestamp(cycle.t)+'  北京时间':'出生  '+timestamp(x.input),1168,34,20,'white',true,'right')
 label(cycle?cycle.a+' 虚岁  ·  '+levels[cycle.k]+'命宫在'+Z[cycle.target]:'农历 '+gs(x.l.y-4)+'年 '+x.l.name+x.l.d+'日 '+x.hourLabel,1168,69,17,'#e1f1eb',false,'right')
 const originX=28,originY=112,w=286,h=262
 const map=[5,6,7,8,4,null,null,9,3,null,null,10,2,1,0,11]
 rect(originX-1,originY-1,4*w+2,4*h+2,'#b6c8c1')
 map.forEach((z,index)=>{
 if(z===null)return
 const left=originX+index%4*w,top=originY+Math.floor(index/4)*h
 const r=rows[z],delta=mod(z-chosen)
 const mode=delta===0?1:delta===6?2:delta===4||delta===8?3:0
 rect(left,top,w-1,h-1,['#fff','#e3f5ed','#fff1dc','#eaf3ff'][mode])
 if(mode)rect(left,top,w-1,4,['',green,'#bd7425','#4375a8'][mode])
 label(house(z)+(z===x.life?'':'宫'),left+10,top+24,21,green,true)
 label([z===x.body?'身宫':'',mode?['','本宫','对宫','三合'][mode]:'',cycle?levels[cycle.k]+houseLabel(z,cycle.target):''].filter(Boolean).join(' · '),left+88,top+24,14,muted,false,'left',134)
 label(gs(x.pg(z),z),left+w-12,top+24,18,ink,true,'right')
 const pitch=Math.min(31,(w-16)/r.stars.length)
 r.stars.forEach((s,i)=>{
 const cx=left+9+pitch*(i+.5)
 const color=main.includes(s)?red:!(s in x.at)?'#215e9a':/地空|地劫|擎羊|陀罗|火星|铃星/.test(s)?ink:purple
 for(let k=0;k<2;k++)label(s[k],cx,top+56+k*23,Math.min(21,pitch-1),color,true,'center',pitch)
 label(grades[z][s]||'',cx,top+101,14,muted,false,'center',pitch)
 const shifts=[x.yg,x.pg(z),x.pg(mod(z+6))]
 let row=0
 for(const [n,g] of shifts.entries()){
 const k=H[g].indexOf(s)
 if(k<0)continue
 const y=top+122+row++*18
 if(!n)rect(cx-9,y-9,18,18,huacolors[k])
 label(['','↓','↑'][n]+'禄权科忌'[k],cx,y,n?13:14,n?huacolors[k]:'white',true,'center',pitch)
 }
 })
 label('流年  '+r.year,left+11,top+175,15,muted)
 label('小限  '+r.minor,left+11,top+196,15,muted)
 label(r.cycle,left+w-11,top+185,16,green,true,'right')
 rect(left+10,top+210,w-21,1,'#d8e3df')
 label(r.age+'–'+(r.age+9)+' 虚岁',left+11,top+235,17,ink,true)
 label([r.doctor,r.general,r.annual].join(' · '),left+w-11,top+235,14,muted,false,'right',151)
 })
 function houseLabel(z,ref){return P[mod(z-ref)]}
 rect(originX+w,originY+h,2*w-1,2*h-1,'#fbfdfb')
 const y0=originY+h
 const center=(s,offset,size=18,color=ink,bold=false)=>label(s,600,y0+offset,size,color,bold,'center',526)
 center('阳阴'[x.yg%2]+profile.sex+'   ·   '+['','','水二','木三','金四','土五','火六'][x.bureau]+'局   ·   '+(x.dir===1?'顺行':'逆行'),42,26,green,true)
 center('钟表时间   '+timestamp(x.input),84)
 center((+profile.correction?correctionLabel(profile.correction)+' ':'排盘时间   ')+timestamp(x.clock),115)
 center(gs(x.l.y-4)+'年 '+x.l.name+x.l.d+'日 '+x.hourLabel+'   ·   '+(profile.ziRule==='23'?'23 点换日':'零点换日'),146)
 center('命宫 '+Z[x.life]+'     身宫 '+Z[x.body]+'     子年斗君 '+Z[x.duo],178)
 rect(351,y0+201,498,1,'#d0dfd9')
 center('节气四柱',227,16,muted)
 center(x.pillars.join('　'),264,29,green,true)
 center('生年四化',313,16,muted)
 center(transformation(x.yg),345,17,ink,true)
 const o=cycle?cycle.g:x.pg(chosen)
 center(cycle?levels[cycle.k]+'四化 · '+cycle.pillars[cycle.k]:house(chosen)+' · '+G[o]+'干飞化',392,16,muted)
 center(transformation(o),423,17,ink,true)
 center('本宫 '+house(chosen)+'   /   三合 '+house(chosen+4)+'、'+house(chosen+8)+'   /   对宫 '+house(chosen+6),478,18,green,true)
 label('大限与八字大运',30,1196,19,green,true)
 label('色块为生年四化     ↓ 离心自化     ↑ 向心自化',1168,1196,16,muted,false,'right')
 rect(28,1216,1144,1,'#c3d6ce')
 label('紫微首限  '+x.start+'–'+(x.start+9)+' 年  ·  '+x.bureau+' 虚岁起',30,1244,17)
 label('八字首运约 '+iso(x.luck[0].t)+' 起',1168,1244,17,muted,false,'right')
 label(x.luck.slice(0,8).map(r=>iso(r.t).slice(0,4)+' '+r.name).join('     '),30,1283,19,green,true)
 return canvas
}
$('saveChartImage').onclick=()=>{
 if(!c||$('result').hidden)return
 const canvas=makeChartPicture(c,selected,transit,$('reportPrivate').checked)
 const preview=$('imageView')
 preview.replaceChildren(canvas)
 $('imageDialog').showModal()
}
$('closeChartImage').onclick=()=>$('imageDialog').close()
$('imageDialog').onclose=()=>{$('imageView').replaceChildren()}
$('downloadChartImage').onclick=()=>{
 const canvas=$('imageView').querySelector('canvas')
 if(!canvas)return
 canvas.toBlob(blob=>{
 if(!blob){$('imageError').textContent='图片生成失败，请重试。';return}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download='ziwei-chart.png'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 },'image/png')
}
