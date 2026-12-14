const g=require('./gemini.cjs')
g.run('请仅回复 CSA_OK，用于测试练习网站连接。',console.log).then(console.log).catch(e=>console.error(e.message))
