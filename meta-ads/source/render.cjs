// node render.cjs  -> exports every ad at 1440px wide
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch();
await Promise.all([['feed-4x5',''],['story-9x16','#story']].map(async([n,h])=>{const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:4/3});
await p.goto('file://'+path.join(__dirname,'ads.html')+h);await p.evaluate(()=>document.fonts.ready);
let i=1;for(const [id,s] of [['web','websites'],['erp','software'],['call','free-call']])await p.locator('#'+id).screenshot({path:path.join(__dirname,'..',`${i++}-${s}-${n}.png`)})}));await b.close()})()
