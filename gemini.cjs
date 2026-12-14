const {chromium}=require('playwright-core')
const path=require('node:path')
const profile=path.join(process.env.LOCALAPPDATA,'CodeDay','GeminiPersonal')
const home='https://gemini.google.com/app'
const box='rich-textarea [contenteditable=true]:visible,.ql-editor[contenteditable=true]:visible'
const auth='a[href*="accounts.google.com/SignOutOptions"]:visible,[aria-label*="Google Account"]:visible,[aria-label*="Google 帐号"]:visible,[aria-label*="Google 账号"]:visible'
const login='a[href*="ServiceLogin"]:visible,a[href*="accounts.google.com/SignIn"]:visible,a[aria-label="Sign in"]:visible'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function launch(headless){
 return chromium.launchPersistentContext(profile,{channel:'chrome',chromiumSandbox:true,headless,proxy:{server:process.env.GEMINI_PROXY||'http://127.0.0.1:7890'},timeout:20000})
}
async function state(p){
 if(p.url().startsWith('https://accounts.google.com/'))return 'login'
 if(!p.url().startsWith('https://gemini.google.com/'))return ''
 if(await signIn(p).count()||await p.locator(login).count())return 'login'
 if(await p.locator(box).count()&&await p.locator(auth).count())return 'ready'
 return ''
}
module.exports={launch,state,home}
const signIn=p=>p.locator('a:visible,button:visible').filter({hasText:/^\s*(登录|登入|Sign in)\s*$/i}).first()
const message='model-response message-content,model-response .markdown'
async function ready(p,timeout){
 const end=Date.now()+timeout
 while(Date.now()<end){
  if(p.isClosed())throw Error('登录窗口已关闭，请重试。')
  const s=await state(p).catch(()=>'')
  if(s)return s
  await wait(500)
 }
 throw Error('无法识别 Gemini 页面，请检查代理、账号地区或网页变化。')
}
async function authenticate(report){
 report('请在独立 Chrome 中登录 Gemini，看到对话页面后关闭该窗口。')
 const exe=path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe')
 const child=require('node:child_process').spawn(exe,[
  '--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-background-mode',
  '--proxy-server='+(process.env.GEMINI_PROXY||'http://127.0.0.1:7890'),home
 ],{stdio:'ignore'})
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('登录等待超时。登录后关闭独立窗口，再次发起请求。')),300000)
  child.once('error',()=>{clearTimeout(timer);reject(Error('无法打开 Chrome 登录窗口。'))})
  child.once('exit',()=>{clearTimeout(timer);resolve()})
 })
 await wait(1200)
}
async function attempt(job){
 const c=await launch(true)
 try{
  const p=c.pages()[0]
  await p.goto(job.url||home,{waitUntil:'domcontentloaded',timeout:30000})
  if(await ready(p,30000)==='login')return null
  if(!job.sent){
   const editor=p.locator(box).first()
   if((await editor.innerText()).trim()||await p.locator('model-response').count())throw Error('对话不是空白页，已停止发送。')
   await editor.fill(job.text,{timeout:7000})
   const button=p.locator('button.send-button:visible, button[aria-label="Send message"]:visible, button[aria-label="发送消息"]:visible,button[aria-label="发送"]:visible').first()
   await button.waitFor({timeout:8000})
   if((await editor.innerText()).replace(/\s/g,'')!==job.text.replace(/\s/g,''))throw Error('输入不完整，已取消发送。')
   job.sent=true
   await button.click({timeout:6000})
  }else if(!job.url||p.url()!==job.url)throw Error('无法定位原对话。')
  let last='',since=Date.now()
  for(let j=0;j<180;j++){
   await wait(600)
   if(/^https:\/\/gemini.google.com\/app\/[a-z0-9_-]+/i.test(p.url()))job.url=p.url()
   if(await state(p)==='login')return null
   const reply=p.locator(message).first()
   const value=await reply.count()?(await reply.innerText({timeout:2500})).trim():''
   const streaming=await p.locator('button.stop-button:visible,button[aria-label*="Stop" i]:visible,button[aria-label*="停止"]:visible').count()
   if(streaming||!value||value!==last){last=value;since=Date.now();continue}
   if(Date.now()-since>4500){
    if(/只输出[\s\S]*JSON/.test(job.text)&&Date.now()-since<16000){
     try{JSON.parse(value.slice(value.indexOf('{'),value.lastIndexOf('}')+1))}catch{continue}
    }
    return value
   }
  }
  throw Error('等待 Gemini 回复超时。')
 }finally{await c.close().catch(()=>{})}
}
async function run(text,report,send=attempt,loginFlow=authenticate){
 const job={text,sent:false}
 try{
  report('正在连接后台 Chrome…')
  let result=await send(job)
  if(result===null){
   await loginFlow(report)
   report('正在后台验证登录并恢复请求…')
   result=await send(job)
   if(result===null)throw Error('登录状态未保留，请重新登录或使用扩展。')
  }
  return result
 }catch(e){
  const reason=/^[\u4e00-\u9fff]/.test(e.message)?e.message:'后台 Chrome 连接或操作失败，请检查 iKuuu、Chrome 和 Gemini 页面。'
  throw Error(reason+(job.sent?' 请求可能已发送，请核对原对话，未自动重发。':''))
 }
}
module.exports.run=run
module.exports.authenticate=authenticate




