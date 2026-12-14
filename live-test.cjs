const assert=require('node:assert')
const fs=require('fs')
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const localStorage={csa:JSON.stringify([{i:1,u:0,reason:'概念不清',ok:false,m:0,n:0}])},fields={},document={querySelectorAll:()=>[],getElementById:id=>fields[id]??={}}
const origin='http://127.0.0.1:3131'
const alert=s=>{throw Error(s)}
const fetch=async(url,opts)=>{
 assert(opts.body.includes('数值运算')&&opts.body.includes('概念不清'))
 return globalThis.fetch(origin+url,{...opts,headers:{...opts.headers,origin}})
}
eval(script+`
async function live(){
 page(2)
 assert(side().includes('start(1,m,n+1)'))
 await start(1,m,n+1)
 assert(title.startsWith('Gemini')&&mode===1&&i===1&&view===0&&!m)
 console.log(title,task.slice(0,100))
}
live().catch(e=>{console.error(e);process.exitCode=1})
`)
