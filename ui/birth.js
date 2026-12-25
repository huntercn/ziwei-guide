let c,selected=0,level=1,topic=0,line=false,path=[0,0,0,0,6]
const levels=['大限','流年','流月','流日','流时'],topics=['综合','事业','财富','感情','人际','身心'],offset=[0,4,8,10,5,7]
function palace(z){return P[mod(z-c.life)]}
function fly(g){return G[g]+'干 → '+H[g].map((s,i)=>{
 const z=c.at[s]
 return s+'化'+'禄权科忌'[i]+'入'+palace(z)+(z===c.life?'':'宫')+'（'+gs(c.pg(z),z)+'）'
}).join(' · ')}
function tabs(id,opts,index,fn){html(id,opts.map((v,i)=>'<button class="'+(i===index?'on':'')+'">'+v+'</button>').join(''));[...$(id).children].forEach((b,i)=>b.onclick=()=>fn(i))}

const timestamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')
const hkoDaily=new Set(["1917-03-23","1917-04-20","1917-04-21","1917-05-20","1922-06-25","1922-07-23","1922-07-24","1922-08-22","1954-02-03","1954-03-04","1955-02-22","1955-03-23","1987-07-26","1987-08-23","1987-08-24","1987-09-22","1999-01-17","1999-02-15","2012-08-17","2012-09-15","2018-11-07","2018-11-08","2018-12-06","2027-02-06","2027-03-07","2030-02-02","2030-02-03","2030-03-03","2070-03-12","2070-04-10"])
function monthEvidence(m,t){
 const y=iso(t).slice(0,4)
 const label=(m.name.startsWith('闰')?'闰':'')+'正 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ')[m.n-1]+'月'
 return '<div class="monthEvidence">'+(hkoDaily.has(iso(t))?'<strong>已核对天文台逐日历表</strong>　':'')+label+' · '+(m.len===30?'大月':'小月')+' '+m.len+' 天　'+iso(m.t)+' 至 '+iso(m.t+(m.len-1)*D)+'　<a target="_blank" rel="noopener noreferrer" href="https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T'+y+'c.txt">核对 '+y+' 年香港天文台历表 ↗</a></div>'
}
function ziComparison(v){
 const a=generate({...v,ziRule:'0'}),b=generate({...v,ziRule:'23'})
 if(!b.roll)return null
 const fields=[]
 function add(label,read){fields.push([label,read(a),read(b)])}
 const place=(x,i)=>P[mod(i-x.life)]+' · '+gs(x.pg(i),i)
 add('排盘日期',x=>iso(x.chartDate))
 add('农历',x=>gs(x.l.y-4)+'年'+x.l.name+x.l.d+'日')
 add('节气四柱',x=>x.pillars.join(' '))
 add('命宫',x=>place(x,x.life))
 add('身宫',x=>place(x,x.body))
 add('五行局',x=>['','','水二','木三','金四','土五','火六'][x.bureau]+'局')
 add('首限',x=>x.start+'–'+(x.start+9)+' 年 · '+(x.dir>0?'顺行':'逆行'))
 for(let k=0;k<4;k++)add('生年化'+'禄权科忌'[k],x=>{const star=H[x.yg][k];return star+' · '+place(x,x.at[star])})
 const maps=[a,b].map(x=>{
 const map=new Map()
 detailsFor(x).forEach((row,z)=>row.stars.forEach(star=>map.set(star,z)))
 return map
 })
 const moves=[]
 for(const [star,z] of maps[0]){
 const dest=maps[1].get(star)
 if(dest!=null&&(dest!==z||a.life!==b.life))moves.push([star,place(a,z),place(b,dest)])
 }
 return {fields,moves}
}
function drawZiComparison(){
 const root=$('ziCompare'),data=ziComparison(c.profile)
 root.hidden=!data
 if(!data){root.innerHTML='';return}
 const active=c.profile.ziRule==='23'?2:1
 const table=rows=>'<div class="ziGrid"><table><thead><tr><th>项目</th>'+['零点换日','23 点换日'].map((n,i)=>'<th>'+n+(active===i+1?' · 当前':'')+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,a,b])=>'<tr class="'+(a===b?'':'changed')+'"><th>'+label+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table></div>'
 root.innerHTML='<div class="ziTitle"><strong>晚子时 · 换日对照</strong><button type="button" id="useOtherZi">采用'+(active===1?'23 点':'零点')+'换日</button></div><p>排盘时刻 '+timestamp(c.clock)+'。着色行表示结果不同。</p>'+table(data.fields)+'<details><summary>查看落宫变化的星曜（'+data.moves.length+' 颗）</summary>'+(data.moves.length?table(data.moves):'两种规则的星曜落宫相同。')+'</details>'
 $('useOtherZi').onclick=()=>{$('changeZi').click();if(!root.hidden)root.scrollIntoView({block:'nearest'})}
}
function jiePanel(x){
 const before=x.input-x.previous<=x.next-x.input
 const t=before?x.previous:x.next
 const n=new Date(t).getUTCMonth(),y=new Date(t).getUTCFullYear(),name='小寒 立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬 大雪'.split(' ')[n]
 function columns(side){
 const year=y-4-(n===0||n===1&&side<0?1:0)
 const index=mod(n-1+(side<0?-1:0))
 return [gs(year),gs(year*2+2+index,2+index),...x.pillars.slice(2)]
 }
 const distance=Math.floor(Math.abs(t-x.input)/60000)
 const desc=distance<1?'与交节相差不足 1 分钟':(before?'交节后 ':'交节前 ')+(distance>=1440?Math.floor(distance/1440)+' 天 ':'')+Math.floor(distance%1440/60)+' 小时 '+distance%60+' 分'
 const row=side=>'<div class="'+((side>0)===before?'used':'')+'"><span>'+(side<0?'交节前':'交节后')+'</span>'+columns(side).map(p=>'<b>'+p+'</b>').join('')+'</div>'
 return '<details class="termCard" '+(x.near?'open':'')+'><summary>最近交节 · '+name+'　'+timestamp(t+30000)+' 左右（北京时间）　'+desc+'</summary><p>高亮为当前采用的四柱。'+(n===1?'立春切换年柱和月柱。':'此节切换月柱。')+'日柱和时柱固定为出生值，方便单独比较节气影响。</p><div><span>口径</span><span>年柱</span><span>月柱</span><span>日柱</span><span>时柱</span></div>'+row(-1)+row(1)+'<p>交节按北京时间比较。'+(distance<2?'出生时刻非常接近交节，建议核实原始出生记录和精确历书。':'交节时刻为估算值，按分钟显示。')+'</p></details>'
}
function showProof(){
 const terms='立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬 大雪 小寒 立春'.split(' ')
 const raw=lunar(c.input),d=c.l
 const dayName=a=>a.y+'年'+a.name+a.d+'日'

 const changed=[iso(c.input)!==iso(c.clock)?'跨日':'',hourLabel(c.input)!==c.hourLabel?'跨时段':''].filter(Boolean)
 const info=[['北京时间 · '+hourLabel(c.input),timestamp(c.input)],['出生农历',dayName(raw)],['排盘时间 · '+c.hourLabel,timestamp(c.clock)],['排盘农历',dayName(d)]]
 html('proof',monthEvidence(d,c.chartDate)+'<div class="facts">'+info.map(([label,value])=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</div><p>校时 '+Math.round((c.clock-c.input)/60000)+' 分钟　'+(changed.length?'校时后'+changed.join('、')+'，按修正时刻定日与时辰。':'')+(c.roll?'晚子时按次日 '+iso(c.chartDate)+' 排盘。':'')+'紫微按正月初一换年，八字按立春换年。</p><small>出生所在节月 · '+terms[c.mi]+' '+timestamp(c.previous+30000)+' 至 '+terms[c.mi+1]+' '+timestamp(c.next+30000)+'（约，北京时间）</small>')
}
let transit=null
