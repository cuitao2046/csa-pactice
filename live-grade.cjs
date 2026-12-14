const fs=require('fs'),assert=require('assert')
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]+fs.readFileSync('fixtures.js','utf8')
const localStorage={},fields={},document={querySelectorAll:()=>[],getElementById:id=>fields[id]??={scrollIntoView(){}}}
const origin='http://127.0.0.1:3131'
const alert=s=>{throw Error(s)}
const fetch=async(url,opts)=>globalThis.fetch(origin+url,{...opts,headers:{...opts.headers,origin}})
eval(script+`
async function test(){
 fixtureStart(1,0)
 draft='public double mean(int total){return total / 5;}'
 await backgroundGem(1)
 const h=JSON.parse(localStorage.csa)[0]
 assert(h.auto)
 console.log(h.reason,h.feedback.slice(0,300))
 assert(parseGrade(h.feedback)?.items)
 page(1)
 assert(fields.app.innerHTML.includes('rubric'))
 assert(fields.app.innerHTML.includes('total / 5'))
 save(false,fixtureStart)
 assert.equal(log.length,1)
}
test().catch(e=>{console.error(e);process.exitCode=1})
`)
