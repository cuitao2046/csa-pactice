const origins=['http://127.0.0.1:3131','https://37pie00gizh7i83dwnj.traesite.cn']
if(origins.includes(location.origin)){
 const ready=()=>{document.documentElement.dataset.gemini='ready';try{document.documentElement.dataset.geminiVer=chrome.runtime.getManifest().version}catch{};window.dispatchEvent(new Event('gem-ready'))}; if(document.documentElement)ready();else document.addEventListener('DOMContentLoaded',ready)
 window.addEventListener('message',async e=>{
  if(e.source!==window||e.origin!==location.origin||e.data?.type!=='csa-request')return
  const {id,text}=e.data
  let result
  try{result=await chrome.runtime.sendMessage({text})}catch{result={error:'扩展连接中断，请刷新页面。'}}
  window.postMessage({type:'csa-response',id,result},location.origin)
 })
}
