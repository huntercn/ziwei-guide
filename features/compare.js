function compareNatal(x,raw){
 const source=raw.replace(/\r/g,'').replaceAll('將','将').replaceAll('，',',').replaceAll('：',':')
 const out=[],rows=detailsFor(x)
 const norm=s=>String(s).replace(/[\s　]/g,'').replaceAll('~','–').replaceAll('～','–')
 function field(src,key){
 const line=src.split('\n').find(l=>l.includes(key)&&l.slice(l.indexOf(key)+key.length).trimStart().startsWith(':'))
 return line?.slice(line.indexOf(':')+1).trim()
 }
 function add(place,label,a,b,z=null){
 const status=b==null||b===''?'缺项':norm(a)===norm(b)?'一致':'差异'
 out.push({place,label,a:String(a),b:b||'未提供',status,z})
 }
 const sections=[...source.matchAll(/(命\s*宫|(?:父母|福德|田宅|官禄|交友|迁移|疾厄|财帛|子女|夫妻|兄弟)宫)\s*\[([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])\]([^\n]*)/g)]
 if(!sections.length)throw Error('未找到十二宫标题。请使用含有“命宫[甲辰]”这类标题的简体中文排盘文本。')
 if(new Set(sections.map(m=>m[3])).size!==sections.length)throw Error('同一地支出现多次，请一次只导入一份本命盘。')
 const head=source.slice(0,sections[0].index)
 add('基本','性别',x.profile.sex,field(head,'性别'))
 add('基本','钟表时间',timestamp(x.input),field(head,'钟表时间'))
 add('基本','节气四柱',x.pillars.join(' '),field(head,'节气四柱'))
 add('基本','五行局',['','','水二','木三','金四','土五','火六'][x.bureau]+'局',field(head,'五行局数'))
 add('基本','身宫',Z[x.body],head.match(/身宫\s*:\s*([子丑寅卯辰巳午未申酉戌亥])/)?.[1])
 for(let i=0;i<12;i++){
 const j=sections.findIndex(m=>m[3]===Z[i]),m=sections[j],r=rows[i]
 const name=P[mod(i-x.life)],place=Z[i]+' · '+name
 const check=(k,a,b)=>add(place,k,a,b,i)
 const block=m?source.slice(m.index,sections[j+1]?.index).split('大限流年信息')[0]:''
 check('宫名及宫干',name+(name==='命宫'?'':'宫')+' '+gs(x.pg(i),i),m&&m[1]+' '+m[2]+m[3])
 const list=['主星','辅星','小星'].map(k=>field(block,k))
 const parse=t=>t==='无'?[]:t.split(',').map(s=>s.trim()).filter(Boolean)
 const sorted=a=>a.slice().sort().join('、')||'无'
 const major=Object.keys(x.at).slice(0,14)
 for(let k=0;k<3;k++){
 const ours=r.stars.filter(s=>(major.includes(s)?0:s in x.at?1:2)===k)
 check(['主星','辅星','小星'][k],sorted(ours),list[k]?sorted(parse(list[k]).map(s=>s.split('[')[0].trim())):null)
 }
 for(const [key,g] of [['生年',x.yg],['↓',x.pg(i)],['↑',x.pg(mod(i+6))]]){
 const own=H[g].flatMap((s,k)=>x.at[s]===i?[s+'禄权科忌'[k]]:[])
 const known=list[0]&&list[1]
 const theirs=known?list.slice(0,2).flatMap(parse).flatMap(s=>[...s.matchAll(/\[(生年|↓|↑)([禄权科忌])\]/g)].filter(a=>a[1]===key).map(a=>s.split('[')[0].trim()+a[2])):[]
 check(key==='生年'?'生年四化':key==='↓'?'离心自化':'向心自化',sorted(own),known?sorted(theirs):null)
 }
 for(const [k,v] of Object.entries({'大限':r.age+'–'+(r.age+9)+'虚岁','流年':r.year+'虚岁','小限':r.minor+'虚岁','十二长生':r.cycle,'岁前星':r.annual,'将前星':r.general,'太岁煞禄':r.doctor}))check(k,v,field(block,k))
 }
 return out
}
function compareGrades(x,raw){
 const rows=detailsFor(x),out=[]
 const sections=[...raw.matchAll(/宫\s*\[([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])\]/g)]
 for(const [j,m] of sections.entries()){
 const z=Z.indexOf(m[2]),place=Z[z]+' · '+P[mod(z-x.life)]
 const block=raw.slice(m.index,sections[j+1]?.index).split(/神煞|大限流年信息/)[0]
 for(const line of block.split(/\r?\n/)){
 const list=line.match(/(?:主星|辅星|小星)\s*[:：]\s*(.*)/)
 if(!list)continue
 for(const item of list[1].split(/[,，]/)){
 const star=item.split('[')[0].trim(),ref=item.match(/\[([庙旺得利平不陷])\]/)?.[1]
 if(!star||star==='无')continue
 const present=rows[z].stars.includes(star),grade=Object.hasOwn(grades[z],star)?grades[z][star]:null
 if(!ref&&(!present||!grade))continue
 const status=!present?'落宫不同':!ref?'缺项':!grade?'待补录':grade===ref?'一致':'差异'
 out.push({place,z,label:star+'庙旺',a:present?(grade||'未收录'):'本宫无此星',b:ref||'未标注',status})
 }
 }
 }
 return out
}
function compareCycles(x,raw){
 const source=raw.replace(/\r/g,'').replaceAll('：',':').replaceAll('，',',').replaceAll('～','~')
 const blocks=[...source.matchAll(/第\s*(\d+)\s*大限\s*\[(..)\]/g)]
 if(!blocks.length)return []
 const rows=[],seen=new Set()
 const list=g=>H[g].map((s,i)=>s+'禄权科忌'[i]).join(',')
 function push(place,label,a,b,y,k){
 const value=String(b??'').trim()
 const strip=t=>t.replace(/[\s、,]/g,'')
 const status=!value?'缺项':strip(String(a))===strip(value)?'一致':'差异'
 rows.push({place,label,a:String(a),b:value||'未提供',status,z:null,y,k})
 }
 for(let j=0;j<blocks.length;j++){
 const m=blocks[j],n=Number(m[1])
 if(n<1||n>12||seen.has(n))throw Error('请检查大限序号，须在 1 至 12 之间且不能重复。')
 seen.add(n)
 const text=source.slice(m.index,blocks[j+1]?.index)
 const y=x.start+10*(n-1),r=phase(x,y),place='第'+n+'大限'
 const dates=text.match(/起止年份:\s*(\d+)年\s*[（(](\d+)虚岁[)）]\s*~\s*(\d+)年\s*[（(](\d+)虚岁[)）]/)
 const range=(a,b,c,d)=>a+'–'+c+' 年 · '+b+'–'+d+' 虚岁'
 push(place,'大限宫干支',r.limit,m[2],y,0)
 push(place,'起止年份与虚岁',range(y,r.a,y+9,r.a+9),dates&&range(...dates.slice(1)),y,0)
 push(place,'大限四化',list(x.pg(r.p)),text.match(/大限四化:\s*([^\n]+)/)?.[1],y,0)
 const marks=[...text.matchAll(/(\d{4})年\s*\[(..)\]\s*[（(](\d+)虚岁[）)]/g)]
 const byYear=new Map()
 for(let i=0;i<marks.length;i++){
 const entry=marks[i],year=+entry[1]
 if(byYear.has(year))throw Error(place+'中 '+year+' 年重复，请检查参考盘。')
 byYear.set(year,{entry,body:text.slice(entry.index,marks[i+1]?.index)})
 if(year<y||year>=y+10)push(place,'流年范围',y+'–'+(y+9),year,y,0)
 }
 for(let year=y;year<y+10;year++){
 const {entry,body=''}=byYear.get(year)||{},p=phase(x,year),title=year+' 年'
 push(title,'流年干支与虚岁',p.annual+' · '+p.a+' 虚岁',entry&&entry[2]+' · '+entry[3]+' 虚岁',year,1)
 push(title,'流年命宫',gs(x.pg(p.yearPalace),p.yearPalace),body.match(/命宫干支:\s*(..)/)?.[1],year,1)
 push(title,'流年四化',list(mod(year-4,10)),body.match(/流年四化:[ \t]*([^\n]*)/)?.[1],year,1)
 }
 }
 return rows
}
function cycleLink(r){
 if(!r.y||r.y>2100)return escChart(r.place)
 return '<button type="button" data-year="'+r.y+'" data-layer="'+r.k+'" title="定位至该年正月初一">'+r.place+'</button>'
}
