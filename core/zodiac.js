const zodiacGuide=(()=>{
 const branches='子丑寅卯辰巳午未申酉戌亥',animals='鼠牛虎兔龙蛇马羊猴鸡狗猪'
 const label=z=>z+animals[branches.indexOf(z)]
 const rules=[
 ['三合','申子辰 寅午戌 巳酉丑 亥卯未','每组三支，传统取象为汇聚。两支只标同组，不能直接说三合齐全。'],
 ['六合','子丑 寅亥 卯戌 辰酉 巳申 午未','两支成对，传统上象征牵引、协作，也可能表示牵绊。'],
 ['六冲','子午 丑未 寅申 卯酉 辰戌 巳亥','在十二支圆图上正相对，传统上象征变动或节奏差异。'],
 ['六害','子未 丑午 寅巳 卯辰 申亥 酉戌','一支与另一支的六合对象相冲，民俗常借此比喻隐性摩擦。'],
 ['六破','子酉 丑辰 寅亥 卯午 巳申 未戌','传统上象征约定或计划受到扰动。各家取法有别，本页列常用六对。'],
 ['三刑','寅巳申 丑戌未 子卯 辰辰 午午 酉酉 亥亥','前两组按箭头循环，子卯互刑。另列四种自刑，需在同一命局或岁运中核对重复地支。']
 ].map(([name,text,note])=>({name,groups:text.split(' '),note}))
 function analyze(year,pillars){
  const anchor=year[1]
  return rules.map(({name,groups,note})=>{
   const i=groups.findIndex(g=>g.includes(anchor)),group=groups[i]
   const targets=[...group.replace(anchor,'')]
   const hits=targets.map(z=>({z,positions:pillars.flatMap((p,k)=>k&&p[1]===z?['年月日时'[k]+'支']:[])}))
   const missing=hits.filter(h=>!h.positions.length).map(h=>h.z)
   const kind=name==='三刑'?(['无恩之刑','恃势之刑','无礼之刑'][i]||'自刑'):name==='三合'?'水火金木'[i]+'局':''
   const sequence=name!=='三刑'?[...group].map(label).join(' · '):i<2?[...group,group[0]].map(label).join(' → '):i===2?'子鼠 ↔ 卯兔':label(anchor)+' 重见'
   return {name:name==='三刑'?'相刑':name,kind,sequence,group,hits,missing,note}
  })
 }
 return {branches,label,rules,analyze}
})()
if(typeof module!=='undefined')module.exports=zodiacGuide