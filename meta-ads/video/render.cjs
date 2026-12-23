// node render.cjs            -> frames for the full film, then run: python3 music.py && bash make.sh
// node render.cjs 0.5 7 13.4 -> preview stills in ./stills
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const FPS=30,DUR=30;
const st=process.argv.slice(2).map(Number),dir=process.env.FRAMES||path.join(__dirname,st.length?'stills':'frames');fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch(),N=st.length||FPS*DUR,W=4;
await Promise.all([...Array(W).keys()].map(async w=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/video.html');
await p.evaluate(m=>{window.MARK=m;return init()},fs.readFileSync(__dirname+'/assets/mark.svg','utf8'));
for(let i=Math.floor(N*w/W);i<Math.floor(N*(w+1)/W);i++){await p.evaluate(t=>render(t),st.length?st[i]:i/FPS);await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:94})}}));await b.close()})()
