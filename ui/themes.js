;(()=>{
 const key='ysqx.theme.v1',root=document.documentElement
 const valid=value=>['ink','navy','night'].includes(value)
 let channel
 function apply(value){
  root.dataset.theme=valid(value)?value:'ink'
  document.querySelectorAll('[data-theme-picker]').forEach(el=>el.value=root.dataset.theme)
 }
 function restore(){try{apply(localStorage.getItem(key))}catch{apply(root.dataset.theme)}}
 restore()
 document.addEventListener('DOMContentLoaded',()=>apply(root.dataset.theme))
 window.addEventListener('pageshow',restore)
 window.addEventListener('storage',event=>{if(event.key===key)apply(event.newValue)})
 try{channel=new BroadcastChannel(key);channel.onmessage=({data})=>{if(valid(data))apply(data)}}catch{}
 document.addEventListener('change',event=>{
  if(!event.target.matches('[data-theme-picker]'))return
  const value=event.target.value
  apply(value)
  try{localStorage.setItem(key,value)}catch{}
  channel?.postMessage(value)
 })
})()
