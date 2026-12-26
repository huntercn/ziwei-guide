const stemGuide=(()=>{
 const stems=[...'甲乙丙丁戊己庚辛壬癸'],elements='木火土金水'
 const scores=[
 [76,77,78,85,68,92,63,76,80,82],
 [74,84,76,76,71,89,66,81,78],
 [77,78,79,81,69,90,64,77],
 [75,85,77,77,67,89,67],
 [73,79,80,82,70,84],
 [76,81,78,78,68],
 [74,80,76,83],
 [77,82,79],[75,81],[73]]
 const bonds=[['甲己合土','中正之合','甲木定方向，己土重落实。可以先商量目标，再分配具体任务。'],['乙庚合金','仁义之合','乙木善调整，庚金重决断。做决定时，先听完不同意见，再约定执行时间。'],['丙辛合水','威制之合','丙火重表达，辛金重细节。一个提出想法，另一个补足细节，反馈时注意语气。'],['丁壬合木','情意之合','丁火关注细节，壬水看重全局。可以把各自的想法放进同一份计划里。'],['戊癸合火','稳静互补之合','戊土求稳，癸水灵活。提前说好哪些安排固定，哪些可以调整。']]
 const element=i=>elements[Math.floor(i/2)],label=i=>stems[i]+element(i)
 function pair(i,j){
  const a=Math.min(i,j),b=Math.max(i,j),score=scores[a][b-a],bond=b-a===5?bonds[a]:null
  const x=element(i),y=element(j),delta=(elements.indexOf(y)-elements.indexOf(x)+5)%5
  const relation=[x+'与'+y+'比和',x+'生'+y,x+'克'+y,y+'克'+x,y+'生'+x][delta]
  const clash=['甲庚','乙辛','丙壬','丁癸'].includes(stems[a]+stems[b])
  const note=bond?bond[2]:delta===0?'同属'+x+'，可以先找共同习惯，再明确各自希望保留的空间。':delta===1||delta===4?'相生有方向。可以聊聊谁更常提供支持，以及对方希望怎样回应。':'相克表示两种力量相互制约。遇到分歧时，先说清各自的边界，再讨论取舍。'
  return {i,j,score,bond,relation,clash,note,tone:bond?'bond':score>=78?'high':score>=70?'mid':'low'}
 }
 return {stems,label,pair}
})()
if(typeof module!=='undefined')module.exports=stemGuide
