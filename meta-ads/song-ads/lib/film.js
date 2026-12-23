// Transitions and lens effects. A transition freezes the outgoing scene one frame before the cut and blends it into the live one.
import {T,cl,mix,ex,io} from './pages.js';
export const TR={iris:1,blinds:2,tiles:3,push:4,mosaic:5,liquid:6,doors:7,zoom:8,glitch:9,cube:10,curl:11,whip:12};
export function film(V,draw,over,cuts=[],fx=()=>({})){
 const {R,scene,cam,at,B}=V,W=1080,H=1920,gl=R.domElement,out=document.getElementById('out').getContext('2d'),mk=()=>{const t=new T.FramebufferTexture(W,H);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t},A=mk(),C=mk();
 const U={A:{value:A},C:{value:C},p:{value:0},k:{value:0},d:{value:new T.Vector2(1,0)},o:{value:new T.Vector2(.5,.4)},ink:{value:new T.Color()},zb:{value:0},wh:{value:new T.Vector2()},rgb:{value:0},px:{value:0},sl:{value:0},mir:{value:0},bul:{value:0},vig:{value:0},fl:{value:0},sd:{value:0},tw:{value:0}};
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 u;uniform sampler2D A,C;uniform float p,k,zb,rgb,px,sl,mir,bul,vig,fl,sd,tw;uniform vec2 d,o,wh;uniform vec3 ink;const float AS=.5625;
 float h1(float x){return fract(sin(x*127.1+sd*3.7)*43758.5453);}float h2(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
 float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 vec3 a(vec2 x){return texture2D(A,x).rgb;}vec3 c(vec2 x){return texture2D(C,x).rgb;}
 vec3 blurc(vec2 x,vec2 v){vec3 s=vec3(0);for(int i=0;i<8;i++)s+=c(x+v*(float(i)/7.-.5));return s/8.;}
 vec3 blura(vec2 x,vec2 v){vec3 s=vec3(0);for(int i=0;i<8;i++)s+=a(x+v*(float(i)/7.-.5));return s/8.;}
 vec3 mixT(vec2 x){
  if(k<.5||p>=1.)return c(x);vec2 y=vec2(x.x*AS,x.y);
  if(k<1.5){float r=length(y-vec2(o.x*AS,o.y))-p*1.25;return r<0.?c(x):(r<.035*(1.-p)+.004?ink:a(x+normalize(x-o)*.03*p));}
  if(k<2.5){float s=dot(y,normalize(vec2(1.,.45)))*7.,f=fract(s),i=floor(s);float q=clamp(p*1.7-i*.09,0.,1.);return f<q?c(x):a(x+vec2(q*.12,0.));}
  if(k<3.5){vec2 n=vec2(6.,10.667),i=floor(x*n),f=fract(x*n);float q=clamp(p*2.2-(i.x+(n.y-i.y))*.075,0.,1.),w=abs(cos(q*3.14159));float fx=(f.x-.5)/max(w,.02)+.5;if(fx<0.||fx>1.)return ink*.25;vec2 y2=(i+vec2(fx,f.y))/n;vec3 r=q<.5?a(y2):c(y2);return r*(.55+.45*w);}
  if(k<4.5){vec2 s=x+d*p;vec2 v=d*(1.-p)*.10;bool B=(d.x>0.&&s.x>1.)||(d.x<0.&&s.x<0.)||(d.y>0.&&s.y>1.)||(d.y<0.&&s.y<0.);return B?blurc(s-d,v):blura(s,v);}
  if(k<5.5){float m=1.-abs(p*2.-1.),n=mix(260.,13.,m);vec2 g=vec2(n,n/AS),y2=(floor(x*g)+.5)/g;y2=m<.05?x:y2;return h2(floor(x*g))<smoothstep(.25,.75,p)*1.02?c(y2):a(y2);}
  if(k<6.5){float n=ns(y*5.)*.55+ns(y*13.)*.2;float e=(x.y*d.y+x.x*d.x)*.8+n*.55,r=e-p*1.75+.08;return r<0.?c(x):(r<.03?ink:(r<.045?ink*1.25:a(x+vec2(n-.35)*.10*p)));}
  if(k<7.5){float e=.5*p;bool vert=abs(d.y)>.5;float z=vert?x.y:x.x;vec2 s=x;if(abs(z-.5)<e){vec2 b=(x-.5)*mix(1.25,1.,p)+.5;return c(b)*mix(.35,1.,p);}s+=(vert?vec2(0,1):vec2(1,0))*(z<.5?e:-e);float g=abs(abs(z-.5)-e);return a(s)*mix(.6,1.,smoothstep(0.,.03,g));}
  if(k<8.5){vec2 g=x-o;vec3 s=vec3(0),t=vec3(0);for(int i=0;i<8;i++){float j=float(i)/8.*.22*(1.-p);s+=a(o+g/(1.+3.5*p+j*4.));t+=c(o+g*mix(1.9,1.,p)*(1.-j));}return mix(s/8.,t/8.,smoothstep(.12,.6,p));}
  if(k<9.5){float b=floor(x.y*26.),r=h1(b),z=(1.-p);float s=(h1(b+9.)-.5)*.5*z;return r<p*1.15?vec3(c(vec2(x.x+s*.5+.01*z,x.y)).r,c(vec2(x.x+s*.5,x.y)).gb):vec3(a(vec2(x.x+s,x.y)).r,a(vec2(x.x+s+.02,x.y)).gb);}
  if(k<10.5){float t=p*1.570796*sign(d.x),cs=cos(t),sn=sin(t);vec3 D=normalize(vec3((x-.5)*vec2(AS,1.),1.35)),O=vec3(0,0,-1.35-AS*.5-.32*sin(p*3.14159));
   O=vec3(cs*O.x-sn*O.z,O.y,sn*O.x+cs*O.z);D=vec3(cs*D.x-sn*D.z,D.y,sn*D.x+cs*D.z);float hf=AS*.5,best=1e9;vec3 r=ink*.12;
   float t1=(-hf-O.z)/D.z;vec3 P=O+D*t1;if(t1>0.&&abs(P.x)<=hf&&abs(P.y)<=.5&&D.z>0.){best=t1;r=a(vec2(P.x/AS+.5,P.y+.5))*mix(1.,.45,p);}
   float sx=sign(d.x);float t2=(sx*hf-O.x)/D.x;P=O+D*t2;if(t2>0.&&t2<best&&abs(P.z)<=hf&&abs(P.y)<=.5&&D.x*sx<0.){r=c(vec2(sx*P.z/AS+.5,P.y+.5))*mix(.45,1.,p);}return r;}
  if(k<11.5){vec2 n=normalize(vec2(1.,-.42));float L=dot(vec2(AS,0.),n)-dot(vec2(0.,1.),n);float R=.11,l=mix(L+R+.05,-R*3.3,p),s0=dot(vec2(0.,1.),n),z=dot(y,n)-s0;float e=z-(l-.0);
   if(e>R)return c(x)*mix(.55,1.,smoothstep(R,R+.16,e));if(e>0.){float th=asin(e/R);vec2 b=y+n*((3.14159-th)*R-e);vec2 bu=vec2(b.x/AS,b.y);if(bu.x>=0.&&bu.x<=1.&&bu.y>=0.&&bu.y<=1.)return mix(vec3(.93),a(bu),.18)*(.62+.38*cos(th*1.2));b=y+n*(th*R-e);return a(vec2(b.x/AS,b.y))*(.7+.3*cos(th));}
   vec2 b=y+n*(3.14159*R-2.*e-0.);vec2 bu=vec2(b.x/AS,b.y);if(bu.x>=0.&&bu.x<=1.&&bu.y>=0.&&bu.y<=1.)return mix(vec3(.93),a(bu),.18);return a(x);}
  vec2 v=d*sin(p*3.14159)*.55;vec2 s=x+d*(p<.5?p*p*2.:-(1.-p)*(1.-p)*2.);return p<.5?blura(s,v):blurc(s,v);
 }
 void main(){vec2 x=u;
  if(mir>.001){vec2 m=vec2(abs(x.x-.5)+.5,x.y);x=mix(x,m,step(.5,mir));}
  if(bul!=0.){vec2 g=(x-vec2(.5,.38));float r=length(g*vec2(AS,1.));x=vec2(.5,.38)+g*(1.-bul*exp(-r*r*9.));}
  if(tw!=0.){vec2 g=(x-vec2(.5,.38))*vec2(AS,1.);float r=length(g),an=tw*exp(-r*3.);g=mat2(cos(an),-sin(an),sin(an),cos(an))*g;x=g/vec2(AS,1.)+vec2(.5,.38);}
  if(sl>.0001){float b=floor(x.y*18.);x.x+=(h1(b)-.5)*sl;}
  if(px>.5){vec2 g=vec2(1080.,1920.)/px;x=(floor(x*g)+.5)/g;}
  vec3 r;float n=zb+abs(wh.x)+abs(wh.y);
  if(n>.002){r=vec3(0);vec2 g=x-vec2(.5,.38);for(int i=0;i<10;i++){float j=float(i)/9.;r+=mixT(x-g*zb*j+wh*(j-.5));}r/=10.;}else r=mixT(x);
  if(rgb>.0002){r.r=mixT(x+vec2(rgb,0)).r;r.b=mixT(x-vec2(rgb,0)).b;}
  vec2 g=u-.5;r*=1.-vig*dot(g,g)*1.3;r=mix(r,vec3(1.),fl);r+=(h2(u*1000.+sd)-.5)*.012;gl_FragColor=vec4(r,1.);}`}));
 q.frustumCulled=false;const qs=new T.Scene();qs.add(q);const qc=new T.Camera();
 const JT=[[-.33,-.17],[.33,.17],[-.17,.33],[.17,-.33]],sh=(t,j)=>{draw(t);cam.updateProjectionMatrix();cam.setViewOffset(W,H,...j,W,H);R.render(scene,cam)};
 const X=cuts.map(c=>({b:c[0],k:TR[c[1]],d:c[2],o:c[3]||{}}));if(X.some(x=>!x.k))throw Error('unknown transition');
 window.render=t=>{const N=window.BLUR||4;for(let i=0;i<N;i++){const s=t+(i/N)/60,b=V.bt(s),c=X.find(x=>b>=x.b-1e-3&&b<x.b+x.d),f=fx(s,b);
   U.k.value=0;U.p.value=1;if(c){const r=cl((s-at(c.b)+.012)/(c.d*B));U.p.value=c.o.e==='io'?io(r):1-(1-r)**2.6;U.k.value=c.k;U.d.value.set(...(c.o.d||[1,0]));U.o.value.set(...(c.o.o||[.5,.4]));U.ink.value.set(c.o.ink||'#ffffff').convertLinearToSRGB();sh(at(c.b)-1/45,JT[i%4]);R.copyFramebufferToTexture(A)}
   for(const n of['zb','rgb','px','sl','mir','bul','vig','fl','tw'])U[n].value=f[n]||0;U.wh.value.set(...(f.wh||[0,0]));U.sd.value=f.sd??Math.floor(b*2);
   sh(s,JT[i%4]);if(c||Object.values(f).some(v=>v)){R.copyFramebufferToTexture(C);R.render(qs,qc)}
   out.globalAlpha=1/(i+1);out.drawImage(gl,0,0)}out.globalAlpha=1;over(t)};
 V.bt=V.bt||(t=>t/B+V.s0+1e-3);render(3);window.ready=1}
