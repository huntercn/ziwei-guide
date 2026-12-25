function compareStats(rows){
 const groups=[["本命","basic"],["庙旺","grades"],["大限","limits"],["流年","years"]]
 return groups.map(([label,key])=>{
 const part=rows.filter(r=>(r.k===0?"limits":r.k===1?"years":r.label.endsWith("庙旺")?"grades":"basic")===key)
 if(!part.length)return ""
 const n=part.filter(r=>r.status==="一致").length
 return '<button type="button" data-scope="'+key+'" class="'+(n===part.length?"matched":"review")+'">'+label+'<strong>'+n+" / "+part.length+"</strong>"+(n===part.length?"全部一致":(part.length-n)+" 项待核对")+"</button>"
 }).join("")
}
function renderCompare(){
 const box=$('compareResult'),input=$('compareInput')
 box.replaceChildren()
 if(!input.value.trim()){box.textContent='请先粘贴或选择一份参考盘。';return}
 let rows
 try{
 const scope=$('compareScope').value
 rows=scope==='cycles'||scope==='years'||scope==='limits'?[]:compareNatal(c,input.value)
 const extra=compareGrades(c,input.value)
 if($('compareScope').value==='grades')rows=extra
 else if(scope==='all')rows.push(...extra)
 if(['all','cycles','years','limits'].includes(scope)){
 const cycles=compareCycles(c,input.value)
 rows.push(...cycles.filter(r=>scope==='years'?r.k===1:scope==='limits'?r.k===0:true))
 }
 }catch(e){box.textContent=e.message;return}
 const count=k=>rows.filter(r=>r.status===k).length
 if(!rows.length){box.textContent='当前范围没有可核对的记录。核对岁运时请保留“第1大限[甲辰]”这类标题。';return}
 const visible=rows.filter(r=>$('showEqual').checked||r.status!=='一致')
 box.innerHTML='<div class="statline">'+compareStats(rows)+'</div><p>一致 '+count('一致')+'　差异 '+count('差异')+'　缺项 '+count('缺项')+'　待补录 '+count('待补录')+'　落宫不同 '+count('落宫不同')+'</p>'+(visible.length?'<div class="diffwrap"><table><thead><tr><th>宫位</th><th>项目</th><th>当前盘</th><th>参考盘</th><th>结果</th></tr></thead><tbody>'+visible.map(r=>'<tr><td>'+(r.z===null?cycleLink(r):'<button type="button" data-house="'+r.z+'">'+r.place+'</button>')+'</td><td>'+r.label+'</td><td>'+escChart(r.a)+'</td><td>'+escChart(r.b)+'</td><td class="'+(r.status==='差异'?'diff':'')+'">'+r.status+'</td></tr>').join('')+'</tbody></table></div>':'<p>已核对的项目全部一致。</p>')
 box.querySelectorAll('button[data-scope]').forEach(b=>b.onclick=()=>{$('compareScope').value=b.dataset.scope;$('showEqual').checked=true;renderCompare()})
 box.querySelectorAll('button[data-year]').forEach(b=>b.onclick=()=>{
 const y=+b.dataset.year
 transit=timeSlice(c,years[y-1901][0].t+D/2,+b.dataset.layer)
 selected=transit.target;switchChart('三合')
 centerHouse()
 })
 box.querySelectorAll('button[data-house]').forEach(b=>b.onclick=()=>{
 selected=+b.dataset.house;transit=null;switchChart('三合')
 centerHouse()
 })
}
