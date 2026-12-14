const fs=require('fs'),assert=require('assert')
let script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]+fs.readFileSync('fixtures.js','utf8')
const localStorage={},document={querySelectorAll:()=>[],getElementById:()=>({value:'逻辑错误'})}
eval(script+`
for(let z=0;z<63;z++)for(let j=0;j<9;j++){
fixtureStart(j,1,z);assert.equal(new Set(opts).size,4);assert.equal(answer,String(bank(seed+z)[j][8][0]))
fixtureStart(j,0,z);done=true;page(0)}
save(false,fixtureStart);assert.equal(log[0].i,8);page(1);page(2)
`)
eval(script+`
let field={}
document.getElementById=()=>field
for(let f of [0,1]){
fixtureStart(1,f)
field.value=JSON.stringify({question:"Sample",tip:"<test>",starter:"stub",answer:"solution",options:["A","B","C","D"],correct:2})
importGem()
assert.equal(answer,f?"C":"solution")
draft="C";feedback="review";done=true
assert(exercise().includes("&lt;test&gt;"))
save(true,fixtureStart);assert.equal(log[0].feedback,"review")
field.value="invalid";importGem();assert(field.textContent.includes("格式"))
}
`)
const vm=require('node:vm')
async function checkGemini(){
 let time=0,sent=false
 const box={innerText:'draft',focus(){},getClientRects:()=>[1]}
 const send={click(){sent=true},getClientRects:()=>[1],getAttribute:()=>null}
 const response={querySelector:()=>({innerText:'review'})}
 const ctx={chrome:{runtime:{onMessage:{addListener(){}}}},setTimeout(f,t){time+=t;f()},Date:{now:()=>time},document:{execCommand(a,b,text){box.innerText=text;return true},querySelectorAll(s){return s.startsWith('rich-')?[box]:s.startsWith('button.send')?[send]:s==='model-response'&&sent?[response]:[]}}}
 vm.runInNewContext(fs.readFileSync('gemini-extension/worker.js','utf8'),ctx)
 assert((await ctx.interact('test')).error)
 assert(!sent)
 box.innerText=''
 assert.equal((await ctx.interact('test')).text,'review')
 assert(sent)
}
checkGemini().catch(e=>{console.error(e);process.exitCode=1})
async function recovery(){
 const {run}=require('./gemini.cjs')
 for(const sent of [false,true]){
  let attempts=0,logins=0,submits=0
  const out=await run('test',()=>{},async job=>{
   attempts++
   if(attempts===1){
    if(sent){job.sent=true;job.url='conversation';submits++}
    return null
   }
   if(!job.sent)submits++
   else assert.equal(job.url,'conversation')
   return 'OK'
  },async()=>{logins++})
  assert.equal(out,'OK')
  assert.deepEqual([attempts,logins,submits],[2,1,1])
 }
 await assert.rejects(run('test',()=>{},async()=>null,async()=>{}),/登录状态未保留/)
 await assert.rejects(run('test',()=>{},async()=>null,async()=>{throw Error('登录已取消')}),/登录已取消/)
}
recovery().catch(e=>{console.error(e);process.exitCode=1})
localStorage.csa='[]'
eval(script+`
fixtureStart(1,0)
draft='original'
const submission=snapshot()
fixtureStart(2,0)
const result=JSON.stringify({score:0,max:3,items:[{name:'签名',score:1,max:1,note:'正确'},{name:'计算',score:0,max:2,note:'<script>'}],reason:'概念不清',analysis:'除法',fix:'return 1.0;'})
storeGrade(submission,result)
assert.equal(log[0].draft,'original')
assert.equal(parseGrade(log[0].feedback).score,1)
assert(!gradeView(result).includes('<script>'))
storeGrade(submission,result+' ')
assert.equal(log.length,1)
assert.equal(log[0].previous.length,1)
storeGrade(snapshot(),'无法解析')
assert.strictEqual(log[0].ok,null)
`)
eval(script+`
assert.equal(log.length,2)
page(1)
assert(document.getElementById('app').innerHTML.includes('此前评分'))
page(2)
assert(!document.getElementById('app').innerHTML.includes('无法解析'))
`)
eval(script+`
const raw='{"score":1,"max":1,"items":[{"name":"输出","score":1,"max":1,"note":"作答为 "4.0 4.25 4.25", 与参考答案一致。"}],"reason":"","analysis":"最终打印 "4.0 4.25 4.25"。","fix":"4.0 4.25 4.25"}'
assert.equal(parseGrade(raw).items[0].note,'作答为 "4.0 4.25 4.25", 与参考答案一致。')
assert(gradeView(raw).includes('class="rubric"'))
assert(gradeView(raw).includes('解题思路'))
const valid=JSON.stringify({items:[{name:'输出',score:1,max:1,note:'正确'}]})
assert.equal(parseGrade(valid+'\\nFollow-up {example}').score,1)
`)


eval(script+`
async function testNext(){
 const fields={}
 document.getElementById=id=>fields[id]??={}
 let reply,body,error
 const button={}
 globalThis.alert=s=>error=s
 const request=async(url,opt)=>{body=opt.body;return {ok:true,text:async()=>reply}}
 const old=globalThis.fetch
 globalThis.fetch=request
 try{
 for(const type of [0,1])for(const topic of [-1,2]){
  fixtureStart(topic,type)
  done=true;feedback='graded';draft='original'
  const prev=i,target=topic<0?(i+1)%topics.length:i
  storeGrade(snapshot(),'0 / 1')
  assert(exercise().includes('backgroundGem(0,this)'))
  reply='invalid';await backgroundGem(0,button)
  assert(error&&done&&!button.disabled&&draft==='original'&&i===prev&&n===0)
  reply=JSON.stringify({question:'new',tip:'tip',starter:'stub',answer:'solution',options:['a','b','c','d'],correct:2})
  await backgroundGem(0,button)
  assert(body.includes(topics[target][1])&&body.includes(type?'MCQ':'FRQ'))
  assert(!done&&i===target&&n===1&&m===type&&feedback===''&&title.startsWith('Gemini'),error)
 }
 const calls=[]
 globalThis.fetch=async(url,opts)=>{assert.equal(url,'/gemini');calls.push(opts.body);return request(url,opts)}
 title=undefined
 page(0)
 await start(-1,0,0)
 await start(3)
 await start(mode,1)
 page(1)
 await start(2,0,1)
 assert.equal(calls.length,4)
 assert(calls[0].includes('FRQ')&&calls[1].includes(topics[3][1])&&calls[2].includes('MCQ')&&calls[3].includes(topics[2][1]))
 assert.equal(view,0)
 assert.equal(mode,2)
 }finally{globalThis.fetch=old;delete globalThis.alert}
}
testNext().catch(e=>{console.error(e);process.exitCode=1})
`)

