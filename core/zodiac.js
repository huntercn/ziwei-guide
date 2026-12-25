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
 function match(a,b){
  const hits=[]
  for(const {name,groups,note} of rules)for(const [i,g] of groups.entries()){
   if(!g.includes(a)||!g.includes(b)||(a===b&&g!==a+b))continue
   let title=name,body=note
   if(g.length===3){
    const missing=label([...g].find(z=>z!==a&&z!==b))
    if(name==='三合'){title='三合同组';body=g+'为'+ '水火金木'[i]+'局，尚缺'+missing+'。这里只见两支。'}
    else{title='三刑同组';const [x,y]=(g+g).includes(a+b)?[a,b]:[b,a];body='按传统顺序为'+label(x)+'刑'+label(y)+'，尚缺'+missing+'，三支未齐。'}
   }else if(a===b){title='自刑对照';body='两人同属'+label(a)+'，各自只有一个年支，不能据此认定任何一方自刑。'}
   else if(name==='三刑'){title='子卯互刑';body='子鼠与卯兔按两支互刑查表，不需要再找第三支。'}
   hits.push({title,body,g})
  }
  return hits
 }
 return {branches,label,rules,match}
})()
if(typeof module!=='undefined')module.exports=zodiacGuide
