// node render.cjs <1|2|3> <framesDir> [times...]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [v,dir,...ts]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch(),N=ts.length||450,W=ts.length?1:2,imgs=fs.readdirSync(__dirname+'/assets').filter(f=>f.endsWith('.jpg'));
await Promise.all([...Array(W).keys()].map(async w=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/ads.html');await p.evaluate(([v,i])=>{window.IMGS=i;return init(v)},[v,imgs]);
for(let i=Math.floor(N*w/W);i<Math.floor(N*(w+1)/W);i++){await p.evaluate(t=>render(t),ts.length?+ts[i]:i/30);await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:93})}}));await b.close()})()
