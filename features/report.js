function buildProfileReport(x,includeYears,hideIdentity,current){
 const p=x.profile,rows=detailsFor(x),e=escChart
 const title=hideIdentity?'紫微命盘':(p.nickname||'命主')+' · 紫微命盘'
 const name=i=>P[mod(i-x.life)]
 const bureau=['','','水二','木三','金四','土五','火六'][x.bureau]+'局'
 const transformations=g=>G[g]+'干 → '+H[g].map((s,i)=>{
 const z=x.at[s]
 return s+'化'+'禄权科忌'[i]+'入'+name(z)+(z===x.life?'':'宫')+'（'+gs(x.pg(z),z)+'）'
 }).join('　')
 function table(headers,data){
 return '<div class="scroll"><table><thead><tr>'+headers.map(k=>'<th>'+e(k)+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+e(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 const item=(label,value)=>'<div><small>'+label+'</small><strong>'+e(value)+'</strong></div>'
 const header='<header><small>紫微斗数　/　出生盘</small><h1>'+e(title)+'</h1><p>'+e([p.sex,bureau,'命宫 '+Z[x.life],'身宫 '+Z[x.body],hideIdentity?'':p.place].filter(Boolean).join('　'))+'</p></header>'
 const info='<div class="facts">'+item('北京时间',timestamp(x.input))+item(+p.correction?correctionLabel(p.correction):'排盘时间',timestamp(x.clock))+item('排盘农历',gs(x.l.y-4)+'年 '+x.l.name+x.l.d+'日 '+x.hourLabel)+item('节气四柱',x.pillars.join(' '))+item('换日规则',(p.ziRule==='23'?'23 点':'零点')+'换日'+(x.roll?' · 按次日排盘':''))+item('紫微大限',x.bureau+' 虚岁起 · '+(x.dir===1?'顺行':'逆行'))+'</div>'
 const marks=(s,z)=>{
 const grade=grades[z][s]||''
 const shifts=[x.yg,x.pg(z),x.pg(mod(z+6))].map((g,n)=>{
 const idx=H[g].indexOf(s)
 return idx<0?'':['生年','↓','↑'][n]+'禄权科忌'[idx]
 }).filter(Boolean)
 return s+([grade,...shifts].filter(Boolean).length?'〔'+[grade,...shifts].filter(Boolean).join('·')+'〕':'')
 }
 const houses=range(12,j=>{
 const z=mod(x.life+j),r=rows[z],main=Object.keys(x.at).slice(0,14)
 return [name(z)+(z===x.body?' · 身':''),gs(x.pg(z),z),r.stars.filter(s=>main.includes(s)).map(s=>marks(s,z)).join('、')||'空宫',r.stars.filter(s=>!main.includes(s)).map(s=>marks(s,z)).join('、'),r.age+'–'+(r.age+9)]
 })
 const periods=range(12,i=>{
 const yr=x.start+i*10,d=phase(x,yr)
 return [yr+'–'+(yr+9),d.a+'–'+(d.a+9),name(d.p)+' '+d.limit,transformations(x.pg(d.p))]
 })
 const luck=x.luck.slice(0,12).map((r,j)=>[iso(r.t),r.name,iso(x.luck[j+1].t)])
 let selection=''
 if(current){
 const u=timeSlice(x,current.t,current.k)
 selection='<h2>当前查盘位置</h2><p>'+timestamp(u.t)+' 北京时间　'+u.a+' 虚岁　小限在'+name(u.minor)+'</p>'+table(['层级','干支','命宫落位','四化'],levels.slice(0,u.k+1).map((v,k)=>[v,u.pillars[k],name(u.pos[k])+' · '+Z[u.pos[k]],transformations(G.indexOf(u.pillars[k][0]))]))
 }
 let annual=''
 if(includeYears)for(let i=0;i<12;i++){
 const y=x.start+i*10
 annual+='<section class="years"><h2>第 '+(i+1)+' 大限　'+y+'–'+(y+9)+' 年</h2>'+table(['年份','虚岁','流年','命宫','小限','流年四化'],range(10,j=>{
 const t=y+j,d=phase(x,t)
 return [t,d.a,d.annual,name(d.yearPalace)+' '+Z[d.yearPalace],name(d.minor),transformations(mod(t-4,10))]
 }))+'</section>'
 }
 const css='*{box-sizing:border-box}body{max-width:1040px;margin:auto;padding:24px;color:#213730;font:14px/1.55 "Microsoft YaHei",sans-serif}header{border-bottom:2px solid #1a6356;padding-bottom:9px}h1{font-size:25px;margin:5px 0;overflow-wrap:anywhere}h2{font-size:18px;color:#145748;margin:20px 0 8px;break-after:avoid}p{margin:6px 0}small{display:block;color:#55726a}button{float:right;border:none;padding:10px 15px;background:#155d51;color:white;border-radius:6px;cursor:pointer}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;padding:14px 0}.facts div{background:#eff6f3;padding:9px;border-radius:5px}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;min-width:620px;font-size:13px}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #d3e0dc}th{background:#e0eee8;color:#155346}td:first-child,td:last-child{white-space:nowrap}tr{break-inside:avoid}tbody tr:nth-child(even){background:#f7faf9}.years{break-inside:avoid}.years:nth-child(odd){break-before:page}.note{font-size:12px;color:#48615a;margin:12px 0}footer{border-top:1px solid #ccdcd6;margin-top:16px;padding-top:8px;color:#48615a}@page{size:A4 portrait;margin:13mm 12mm 15mm;@bottom-left{content:"紫微命盘";font:9pt sans-serif;color:#54706b}@bottom-right{content:counter(page) " / " counter(pages);font:9pt sans-serif;color:#54706b}}@media print{button{display:none}body{padding:0;font-size:10pt;print-color-adjust:exact}.facts{grid-template-columns:repeat(3,1fr)}.scroll{overflow:visible}table{min-width:0;font-size:8.5pt}th,td{padding:4px}td:last-child{white-space:normal}.page{break-before:page}thead{display:table-header-group}.years h2{margin:0 0 2.5mm;padding:2.5mm;background:#e6f2ed;border-left:3px solid #1a6356}.years{padding-top:4mm}.years table{font-size:9pt}.years th,.years td{padding:1.42mm 1mm}.years td:last-child{white-space:nowrap}.page th,.page td{padding:1.18mm 1mm}footer{font-size:8pt}h2{margin:4mm 0 2mm}body>div.scroll:first-of-type td{padding:4px}body>div.scroll td:first-child{min-width:16mm}body>div.scroll td:nth-child(2){min-width:12mm}body>div.scroll td:nth-child(3){min-width:34mm}body>div.scroll td:last-child{min-width:21mm}}'
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+'</title><style>'+css+'</style></head><body><button onclick="window.print()">打印 / 另存 PDF</button>'+header+info+'<p><b>生年四化　</b>'+transformations(x.yg)+'</p><h2>本命十二宫</h2>'+table(['宫位','干支','主星','辅星及小星','大限虚岁'],houses)+'<p class="note">↓ 离心自化　↑ 向心自化。未列庙旺的星曜表示当前表中没有标注。</p><section class="page"><h2>紫微大限</h2>'+table(['农历年份','虚岁','大限命宫','大限四化'],periods)+'<h2>八字大运 · '+(x.bd>0?'顺排':'逆排')+'</h2>'+table(['交运日期（约）','大运','下次交运（约）'],luck)+'<p class="note">八字按立春和十二节分年、月，交运日期为估算。紫微按农历正月初一换年，闰月沿用同名月。</p></section>'+(selection?'<section class="page">'+selection+'</section>':'')+'<main>'+annual+'</main><footer>本报告按保存时的排盘规则生成。'+(includeYears?'流年按农历年份列示，2100 年以后的干支与四化按周期推排。':'')+'仅供传统文化研究与娱乐参考。</footer></body></html>'
}
