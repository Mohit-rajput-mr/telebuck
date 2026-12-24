// One dot leads everything. Pixel coordinates (0,0 top left, 1080x1920, y down) on a real 3D stage, with motion blur.
import * as T from './three.module.min.js';export {T};
T.ColorManagement.enabled=false;
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>1-(1-cl(k))**4,io=k=>{k=cl(k);return k<.5?8*k**4:1-(-2*k+2)**4/2},
 back=k=>{k=cl(k);return 1+2.4*(k-1)**3+1.4*(k-1)**2},spr=s=>s<0||s>.7?0:cl(s/.022)*Math.exp(-10*s)*Math.cos(25*s),hx=c=>new T.Color(c);
const W=1080,H=1920,N=12,D=H/2/Math.tan(Math.PI/12);
document.head.insertAdjacentHTML('beforeend','<style>@font-face{font-family:Outfit;src:url('+new URL('outfit.woff2',import.meta.url)+');font-weight:100 900}body{margin:0;background:#000}canvas{display:block}</style>');
await document.fonts.load('900 100px Outfit');await document.fonts.load('600 100px Outfit');
export const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.outputColorSpace=T.LinearSRGBColorSpace;document.body.append(R.domElement);
export const scene=new T.Scene(),root=new T.Group(),cam=new T.PerspectiveCamera(30,W/H,10,20000);cam.position.z=D;root.position.set(-W/2,H/2,0);export const rig=new T.Group();rig.add(root);scene.add(rig);
let ord=0;const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;const G=new T.PlaneGeometry(1,1);
const VS='uniform vec2 sz;uniform float pad;varying vec2 q;varying vec2 v;void main(){vec2 s=sz+pad*2.;q=position.xy*s;v=q/sz+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.);}';
const FS=`uniform vec2 sz;uniform float r,a,ga,st,soft,pr,hu,sa,li;uniform vec3 c,c2;uniform sampler2D map;uniform vec4 uvr;varying vec2 q;varying vec2 v;
void main(){vec2 h=sz*.5;float rr=min(r,min(h.x,h.y));vec2 d2=abs(q)-h+rr;float d=length(max(d2,0.))+min(max(d2.x,d2.y),0.)-rr;float e=max(fwidth(d)*.6,.001)+soft;
float m=st>0.?smoothstep(e,-e,abs(d+st*.5)-st*.5):smoothstep(e,-e,d);vec4 t=texture2D(map,uvr.xy+vec2(v.x,v.y)*uvr.zw);if(pr>0.){vec3 k=t.rgb/max(t.a,.001);k=pow(1.-exp(-k*pr),vec3(.4545));t.rgb=mix(k,k*k*(3.-2.*k),.55);}if(hu!=0.||sa!=1.||li!=1.){float C=cos(hu),S=sin(hu);vec3 K=vec3(.57735);t.rgb=t.rgb*C+cross(K,t.rgb)*S+K*dot(K,t.rgb)*(1.-C);t.rgb=clamp(mix(vec3(dot(t.rgb,vec3(.3,.59,.11))),t.rgb,sa)*li,0.,1.);}gl_FragColor=vec4(t.rgb*mix(c2,c,v.y),t.a*m*a*ga);}`;
// universal rounded box: fill, stroke, picture, soft shadow
export function box(p=root,o={}){const u={sz:{value:new T.Vector2(1,1)},pad:{value:3},r:{value:0},a:{value:1},ga:{value:1},st:{value:0},soft:{value:0},pr:{value:0},hu:{value:0},sa:{value:1},li:{value:1},c:{value:hx('#fff')},c2:{value:hx('#fff')},map:{value:white},uvr:{value:new T.Vector4(0,0,1,1)}};
 const m=new T.Mesh(G,new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=++ord;m.u=u;p.add(m);
 m.set=o=>{for(const k in o){const v=o[k];if(k==='x')m.position.x=v;else if(k==='y')m.position.y=-v;else if(k==='z')m.position.z=v;else if(k==='w')u.sz.value.x=Math.max(v,.01);else if(k==='h')u.sz.value.y=Math.max(v,.01);else if(k==='c'){u.c.value.set(v);u.c2.value.set(o.c2||v)}else if(k==='c2');else if(k==='map')u.map.value=v;else if(k==='uv')u.uvr.value.set(v[0],1-v[1]-v[3],v[2],v[3]);else if(k==='soft'){u.soft.value=v;u.pad.value=3+v*1.2}else if(k==='s')m.scale.setScalar(Math.max(v,.0001));else if(k==='rot')m.rotation.z=v;else if(k==='ry')m.rotation.y=v;else if(k==='rx')m.rotation.x=v;else if(k==='ord')m.renderOrder=v;else if(k==='on')m.visible=v;else u[k].value=v}return m};return m.set(o)}
export const group=(p=root)=>{const g=new T.Group();p.add(g);g.at=(x,y,z=0,s=1)=>{g.position.set(x,-y,z);g.scale.setScalar(Math.max(s,.0001));return g};g.fade=k=>{g.traverse(m=>{if(m.u&&m.u.ga)m.u.ga.value=k});g.visible=k>.003;return g};return g};
export const pivot=(g,x,y,s)=>{g.position.set(x*(1-s),-y*(1-s),0);g.scale.setScalar(s)};
export const ctex=(w,h,f,k=2)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);f(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t};
export const img=u=>new T.TextureLoader().loadAsync(u).then(t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t});
const mc=document.createElement('canvas').getContext('2d'),gc={};
// text made of separate letters. opt: x, y (baseline), size, w (weight), c, ls, al (0 left, .5 centre), fit (max width)
export function text(s,o,p=root){let{x=72,y,size,w=800,c='#111',ls=-.035,al=0,fit,f:fam='Outfit'}=o;const f=z=>`${w} ${z}px ${fam}`,wid=z=>{mc.font=f(z);return mc.measureText(s).width+ls*z*(s.length-1)};if(fit&&wid(size)>fit)size*=fit/wid(size);const tw=wid(size);mc.font=f(size);const L=[];let i=0;
 for(const ch of s){if(ch!==' '){const cw=mc.measureText(ch).width,px=mc.measureText(s.slice(0,i+1)).width-cw+ls*size*i,P=size*.16,bw=cw+P*2,bh=size*1.36,key=ch+size.toFixed(1)+w+fam;
   gc[key]??=ctex(bw,bh,g=>{g.font=f(size);g.fillStyle='#fff';g.fillText(ch,P,size)},size>250?1.6:size<70?2.5:2);const m=box(p,{map:gc[key],w:bw,h:bh,c});m.x0=x-tw*al+px+cw/2;m.y0=y-size+bh/2;m.i=L.length;m.set({x:m.x0,y:m.y0});L.push(m)}i++}
 return{L,size,tw,x:x-tw*al,y,color(v){L.forEach(m=>m.set({c:v}))},
  // times: a in, b out; hits: [[t,x],..]
  up(t,{a=-9,b=99,hits=[],k=1,st=.014,dy=0}={}){const v=t>a-.02&&t<b+.3;for(const m of L){m.visible=v;if(!v)continue;const s=t-a-m.i*st,q=cl(s/.2),e=t-b-m.i*.006,z=cl(e/.13);let d=size*.62*(1-back(q))-size*.55*z*z;for(const h of hits){const g=t-h[0];if(g>=0&&g<.7)d+=size*.24*Math.exp(-(((m.x0-h[1])/(size*.40))**2))*spr(g)}m.set({y:m.y0+d+dy,a:k*cl(s/.09)*(1-z)})}}}}
// ---- the dot ----
export const DR=27;const lands=[],holds=[];let LS=null;export const LOOP={v:30};
export const land=(t,x,y,o={})=>{lands.push({t,x,y,z:0,...o})},hold=(a,b,f)=>holds.push({a,b,f}),landings=()=>[...lands].sort((a,b)=>a.t-b.t);
const pt=l=>({x:l.x,y:l.y-DR*.86,z:l.z});
export function dotAt(t){LS??=(()=>{const s=landings();return[{...s.at(-1),t:s.at(-1).t-LOOP.v},...s,{...s[0],t:s[0].t+LOOP.v}]})();
 for(const h of holds)if(t>=h.a&&t<h.b)return{sx:1,sy:1,rot:0,k:1,...h.f(t)};
 let i=0;while(i<LS.length-2&&LS[i+1].t<=t)i++;const A=LS[i],B=LS[i+1],g=B.t-A.t,u=cl((t-A.t)/g),a=pt(A),b=pt(B),h=B.h??Math.min(430,1350*g*g),dz=B.dz||0,P=u=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)-4*h*u*(1-u),z:mix(a.z,b.z,u)+4*dz*u*(1-u)}),p=P(u),e=.002,q=P(u+e),vx=(q.x-p.x)/e/g,vy=(q.y-p.y)/e/g,sp=Math.hypot(vx,vy);
 let sx=1+Math.min(.5,sp/7000),sy=1/sx,rot=Math.atan2(-vy,vx);const s=Math.min(t-A.t,B.t-t<.012?0:9);if(s<.075){const c=1-s/.075,w=1+.6*c;return{...p,y:p.y+DR*.32*c,sx:w,sy:1-.42*c,rot:0,k:1}}return{...p,sx,sy,rot,k:1}}
export const last=(t)=>LS.filter(l=>l.t<=t&&t-l.t<.62&&!l.quiet);
// ---- render ----
const mk=t=>new T.WebGLRenderTarget(W,H,{type:t,depthBuffer:false}),one=mk(T.UnsignedByteType),acc=mk(T.HalfFloatType),qs=new T.Scene(),qc=new T.Camera(),qm=new T.ShaderMaterial({uniforms:{m:{value:null},k:{value:1},sd:{value:0},f:{value:0}},transparent:true,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',fragmentShader:'uniform sampler2D m;uniform float k,sd,f;varying vec2 u;void main(){vec3 c=texture2D(m,u).rgb*k;if(f>.5)c+=(fract(sin(dot(gl_FragCoord.xy+sd,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}'});const qq=new T.Mesh(G,qm);qq.frustumCulled=false;qs.add(qq);
const hl=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=i/b|0}return r},J=[...Array(N)].map((_,i)=>[hl(i+1,2)-.5,hl(i+1,3)-.5]);
// one-piece label (small text): crisp texture in a box, baseline free, centred on y
export function lab(s,{x=0,y=0,size=40,w=600,c='#111',al=.5,f='Outfit',fit}={},p=root){mc.font=`${w} ${size}px ${f}`;let tw=mc.measureText(s).width;if(fit&&tw>fit){size*=fit/tw;tw=fit;mc.font=`${w} ${size}px ${f}`}const bw=tw+size*.4,bh=size*1.5,m=box(p,{map:ctex(bw,bh,g=>{g.font=`${w} ${size}px ${f}`;g.fillStyle='#fff';g.textBaseline='middle';g.fillText(s,size*.2,bh*.53)},2.2),w:bw,h:bh,c,x:x+(.5-al)*tw,y});m.tw=tw;m.x0=x+(.5-al)*tw;m.y0=y;return m}
export function shot(rt,bg){R.setRenderTarget(rt);R.setClearColor(bg,1);R.clear();R.render(scene,cam)}
export function run(draw,bg){R.autoClear=false;window.render=t=>{R.setRenderTarget(acc);R.setClearColor(0,1);R.clear();
  for(let i=0;i<N;i++){const s=t+((i+.5)/N-.5)*.62/30;cam.setViewOffset(W,H,J[i][0],J[i][1],W,H);draw(s,rig,i,t);R.setClearColor(bg(s),1);R.setRenderTarget(one);R.clear();R.render(scene,cam);qm.uniforms.m.value=one.texture;qm.uniforms.k.value=1/N;qm.uniforms.f.value=0;R.setRenderTarget(acc);R.render(qs,qc)}
  R.setRenderTarget(null);R.setClearColor(0,1);R.clear();qm.uniforms.m.value=acc.texture;qm.uniforms.k.value=1;qm.uniforms.f.value=1;qm.uniforms.sd.value=(t*97)%50;R.render(qs,qc);R.getContext().finish()};window.ready=true}
