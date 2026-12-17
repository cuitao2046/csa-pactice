let busy=false,busySince=0
const origins=['http://127.0.0.1:3131','https://37pie00gizh7i83dwnj.traesite.cn']
async function bindings(){
 const stored=(await chrome.storage.session.get('practice')).practice
 return stored&&typeof stored==='object'&&!stored.id?stored:{}
}
chrome.runtime.onMessage.addListener(({text},sender,reply)=>{
 const sourceTabId=sender.tab?.id
 if(!origins.includes(sender.origin)||!Number.isInteger(sourceTabId)||typeof text!=='string'||!text.trim())return
 if(busy&&Date.now()-busySince>360000)busy=false
 if(busy){reply({error:'已有任务正在进行'});return}
 busy=true;busySince=Date.now()
 run(text,sourceTabId).then(reply,e=>reply({error:e.message})).finally(()=>{busy=false})
 return true
})
chrome.tabs.onRemoved.addListener(async tabId=>{
 const map=await bindings()
 let changed=false
 for(const [key,value] of Object.entries(map)){
  if(value?.id===tabId||Number(key)===tabId){delete map[key];changed=true}
 }
 if(changed)await chrome.storage.session.set({practice:map})
})
async function run(text,sourceTabId){
 const map=await bindings()
 const mine=map[sourceTabId]
 const tabs=await chrome.tabs.query({url:'https://gemini.google.com/*'})
 const prior=tabs.find(t=>t.id===mine?.id&&t.url===mine.url)
 const claimed=new Set(Object.entries(map).filter(([key])=>key!==String(sourceTabId)).map(([,value])=>value?.id))
 const free=tabs.filter(t=>!claimed.has(t.id))
 const target=prior||(free.length===1?free[0]:free.find(t=>t.active))
 if(!target)throw Error('请打开 Gemini 并保持一个标签页处于激活状态，或只保留一个未被其他练习标签页占用的对话。')
 const tabId=target.id
 await chrome.tabs.update(tabId,{active:true})
 const [frame]=await chrome.scripting.executeScript({target:{tabId},func:interact,args:[text]})
 if(!frame?.result)throw Error('页面已变化，请在 Gemini 查看发送状态。')
 if(frame.result.text){
  const tab=await chrome.tabs.get(tabId)
  const next=await bindings()
  next[sourceTabId]={id:tabId,url:tab.url}
  await chrome.storage.session.set({practice:next})
 }
 return frame.result
}
async function interact(text){
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const visible=s=>Array.from(document.querySelectorAll(s)).find(x=>x.getClientRects().length)
 const stop=()=>visible('button[aria-label*="Stop" i],button[aria-label*="停止"],button.stop-button')
 const last=()=>Array.from(document.querySelectorAll('model-response')).at(-1)
 const read=()=>{const el=last(),node=el?.querySelector('message-content')||el?.querySelector('.markdown');return (node?.textContent||'').replace(/\u00a0/g,' ').trim()}
 const box=visible('rich-textarea [contenteditable=true],.ql-editor[contenteditable=true]')
 if(!box||stop()||box.innerText.trim()||visible('input[type=file] + .attachment-preview,uploaded-file,attachment-preview'))return {error:'请等待 Gemini 空闲，清空输入框及附件后再试。'}
 const prev=last()
 const wantJSON=/只输出[\s\S]*JSON/.test(text)
 const complete=s=>{
  const src=s.replace(/[“”]([A-Za-z_][A-Za-z0-9_]*)[“”]\s*:/g,'"$1":').replace(/:\s*[“]([^”\n]*)[”]/g,':"$1"')
  for(let a=src.indexOf('{');a>=0;a=src.indexOf('{',a+1)){
   for(let b=src.indexOf('}',a+1);b>=0;b=src.indexOf('}',b+1)){
    try{JSON.parse(src.slice(a,b+1));return true}catch{}
   }
  }
  const first=src.indexOf('{'),lastEnd=src.lastIndexOf('}')
  if(first<0||lastEnd<=first)return false
  const repaired=src.slice(first,lastEnd+1).replace(
   /("[a-zA-Z]+"\s*:\s*")((?:\\[\s\S]|[^"\\]|"(?!\s*(?:,\s*"[a-zA-Z]+"\s*:|})))*?)"(?=\s*(?:,\s*"[a-zA-Z]+"\s*:|}))/g,
   (_,key,value)=>key+value.replace(/(\\[\s\S])|["\r\n\t]/g,(char,escaped)=>escaped||JSON.stringify(char).slice(1,-1))+'"'
  )
  try{JSON.parse(repaired);return true}catch{return false}
 }
 function watch(){
  return new Promise(resolve=>{
   let value=read(),since=Date.now(),done=false,timer=null
   const finish=r=>{
    if(done)return
    done=true
    obs.disconnect();clearInterval(tick);clearTimeout(guard);clearTimeout(timer)
    resolve(r)
   }
   const check=()=>{
    if(done)return
    const current=read()
    if(!current||current!==value){value=current;since=Date.now();return}
    if(stop()){since=Date.now();return}
    if(last()===prev)return
    if(wantJSON&&!complete(value)){
     if(Date.now()-since>45000)finish({text:value})
     return
    }
    if(Date.now()-since>4000)finish({text:value})
   }
   const schedule=()=>{if(done)return;clearTimeout(timer);timer=setTimeout(check,250)}
   const obs=new MutationObserver(schedule)
   obs.observe(document.body,{childList:true,subtree:true,characterData:true})
   const tick=setInterval(check,3000)
   const guard=setTimeout(()=>finish({error:'等待超时（5 分钟），请查看 Gemini 并手动导入，避免重复发送。'}),300000)
   check()
  })
 }
 box.focus()
 if(!document.execCommand('insertText',false,text))return {error:'无法输入，请手动粘贴。'}
 for(let i=0;i<25;i++){
  await wait(200)
  const send=visible('button.send-button,button[aria-label="Send message" i],button[aria-label="发送消息"],button[aria-label="发送"]')
  if(!send||send.disabled||send.getAttribute('aria-disabled')==='true')continue
  if(box.innerText.replace(/\s/g,'')!==text.replace(/\s/g,''))return {error:'输入内容有变化，请检查并手动发送。'}
  send.click()
  return await watch()
 }
 return {error:'未找到发送按钮，请在 Gemini 手动发送。'}
}
