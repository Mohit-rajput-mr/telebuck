// Shared 3D stage: dancing two-sided phones, lights, floor reflection. Used by the song ads.
import * as T from './three.module.min.js';
export {T};
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ex=x=>x<=0?0:x>=1?1:1-2**(-10*x),io=x=>{x=cl(x);return x<.5?4*x**3:1-(-2*x+2)**3/2};
export const spring=s=>s<=0?0:1-Math.exp(-13*s)*Math.cos(17*s);
export const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
export const glowTex=()=>canvasTex(256,256,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
export const loadTex=u=>new T.TextureLoader().loadAsync(u).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
export function rr(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s}
export function studioEnv(R,strips){const s=new T.Scene();s.background=new T.Color(0x050507);for(const [c,i,x,y,z,w,h] of strips){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}const p=new T.PMREMGenerator(R);return p.fromScene(s,.02).texture}
const W=1.5,H=3.1,D=.17;
export function phone(front,back,limbMat,bodyMat){const g=new T.Group(),body=new T.Group();g.add(body);
 const geo=new T.ExtrudeGeometry(rr(W,H,.24),{depth:D-.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:4,curveSegments:14});geo.translate(0,0,-(D-.06)/2);body.add(new T.Mesh(geo,bodyMat));
 const sg=new T.ShapeGeometry(rr(W-.1,H-.1,.2),14),u=sg.attributes.uv,p=sg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/(W-.1)+.5,p.getY(i)/(H-.1)+.5);
 const mf=new T.MeshBasicMaterial({map:front,toneMapped:false}),mb=new T.MeshBasicMaterial({map:back,toneMapped:false}),a=new T.Mesh(sg,mf),b=new T.Mesh(sg,mb);a.position.z=D/2+.004;b.position.z=-D/2-.004;b.rotation.y=Math.PI;body.add(a,b);
 const limbs=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.BufferGeometry(),limbMat);g.add(m);return m}),ball=new T.SphereGeometry(.185,28,20),shoe=new T.SphereGeometry(.25,28,20),hands=[0,1].map(()=>{const m=new T.Mesh(ball,limbMat);g.add(m);return m}),feet=[0,1].map(()=>{const m=new T.Mesh(shoe,limbMat);m.scale.set(.92,.62,1.35);g.add(m);return m});
 const v=(x,y,z=0)=>new T.Vector3(x,y,z);
 const limb=(m,a,b,l,bend,r)=>{const d=b.clone().sub(a);let n=d.length();if(n>2*l-.01){d.setLength(2*l-.01);b=a.clone().add(d);n=2*l-.01}const j=a.clone().add(b).multiplyScalar(.5).add(bend.clone().normalize().multiplyScalar(Math.sqrt(l*l-n*n/4)));
  m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([a,a.clone().lerp(j,.8),j.clone().lerp(b,.2),b]),22,r,12,false);return b};
 // pose: x,z,yaw,lean,crouch,hands [[x,y,z],[x,y,z]] relative to body centre, feet [[x,lift,z],...]
 g.pose=o=>{g.position.set(o.x,0,o.z);g.rotation.y=o.yaw;const cy=2.92-o.crouch;body.position.set(o.sway||0,cy,0);body.rotation.z=o.lean;body.rotation.x=o.tilt||0;body.scale.set(1+o.crouch*.05,1-o.crouch*.07,1);body.updateMatrix();const at=(x,y)=>v(x,y).applyMatrix4(body.matrix);
  [0,1].forEach(i=>{const s=i?1:-1,h=limb(limbs[i],at(s*.76,.5),v((o.sway||0)+o.hands[i][0],cy+o.hands[i][1],o.hands[i][2]||.1),.82,v(s,o.hands[i][1]>.5?-.35:-.9,.15),.088);hands[i].position.copy(h);
   const f=o.feet[i],e=limb(limbs[2+i],at(s*.42,-1.5),v(f[0],.17+f[1],f[2]||0),.76,v(s*.75,.1,.65),.1);feet[i].position.set(e.x+s*.05,e.y-.02,e.z+.1);feet[i].rotation.set(f[1]*.5,s*.35,0)})};
 g.front=mf;g.back=mb;return g}
export function draw(R,scene,world,cam,floorMat){ // reflection pass, then the real one
 R.autoClear=false;R.clear();floorMat.visible=false;world.scale.y=-1;R.render(scene,cam);world.scale.y=1;R.clearDepth();floorMat.visible=true;R.render(scene,cam)}
