# Narration edit, original music and sound effects for the services ad. Writes mix.wav and cues.json (the clock for every picture).
import numpy as np,json,soundfile as sf,os,math
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=44100;H=os.path.dirname(os.path.abspath(__file__))+'/';rng=np.random.default_rng(3);BT=.625
V=[];TX=json.load(open(H+'voice/lines.json'));WD=json.load(open(H+'voice/words.json'))
for i in range(15):x,sr=sf.read(H+f'voice/{i:02d}.wav');V.append(resample_poly(x,147,80))
D=[len(x)/SR for x in V];T0=[0]*15
def w(i,s,n=0):return T0[i]+[a for a in WD[f'{i:02d}'] if a[0].lower().strip('.,?!')==s][n][1]
C={};T0[0]=.30;C['off']=w(0,'closed')+.1;C['on']=w(0,'somewhere')-.05;C['push']=w(0,'searching')+.05;C['full']=w(0,'what')+.05;C['find']=w(0,'find')-.05
T0[1]=T0[0]+D[0]+.85;C['build']=w(1,'imagine')+.30;C['shop']=C['build']+.95;C['shopEnd']=T0[1]+D[1]+.85;L=C['shopEnd']-C['shop'];C['sites']=[C['shop'],C['shop']+L*.36,C['shop']+L*.68]
grid=lambda t:C['shop']+math.ceil((t-C['shop'])/BT-.02)*BT
C['hero']=C['shopEnd'];T0[2]=C['hero']+.30;C['menu']=C['hero']+1.35;C['full3']=C['heroEnd']=T0[2]+D[2]+.12
ch=[grid(C['full3']+.75)]
for k,hold in enumerate((1.75,.9,.45,.45,.85,.45,.45,.45,.5)):T0[3+k]=ch[k]+.16;ch.append(grid(T0[3+k]+D[3+k]+hold))
T0[12]=ch[9]+.16;C['ch']=ch;C['ask']=w(12,'need')-.12;C['just']=w(12,'just');C['chEnd']=C['morning']=grid(T0[12]+D[12]+.7)
C['stock'],C['billing'],C['staff'],C['accounts'],C['one']=[w(5,s) for s in('stock','billing','staff','accounts','all')];C['work'],C['lead']=w(6,'built'),w(6,'so')
C['api']=[w(8,s) for s in('payments','whatsapp','maps','delivery')];C['conn']=w(8,'all');C['cl']=[w(9,s) for s in('hosting','backups','security')]
C['apps'],C['appsEnd'],C['cloud'],C['cloudEnd'],C['anim'],C['animEnd']=ch[4],ch[5],ch[6],ch[7],ch[7],ch[8];C['clay']=w(10,'made')-.25;C['final']=w(10,'like')-.3
C['ads']=w(11,'ads');C['like']=w(11,'just')-.05;C['any']=w(12,'any')
T0[13]=C['morning']+1.55;C['talk']=T0[13]-.1;C['push2']=C['talk'];C['full2']=C['push2']+1.05;T0[14]=T0[13]+D[13]+.65
C['link']=w(14,'link');C['call']=w(14,'call');C['wa']=w(14,'whatsapp');C['free']=w(14,'every')-.1;end=round(T0[14]+D[14]+2.5,1);N=int(end*SR);C['end']=end;print('length',end)
vo=np.zeros(N)
for x,t in zip(V,T0):k=int(t*SR);vo[k:k+len(x)]+=x
q=lambda x:[q(y) for y in x] if isinstance(x,list) else round(round(x*30)/30,4);C={k:q(v) for k,v in C.items()};C['end']=end
W=[];caps=[]
for i in range(15):
    t=TX[i].split();a=WD[f'{i:02d}'];assert len(t)==len(a),(t,a);b=len(W);W+=[[p,round(x[1]+T0[i],3),round(x[2]+T0[i],3)] for p,x in zip(t,a)];s=b
    for k,p in enumerate(t):
        if p[-1] in '.!?' or p[-1]==',' and k+b-s>=2 or k+b-s>=3 and k+3<len(t) and not any(t[z][-1] in '.,!?' for z in(k+1,)) or k==len(t)-1:caps.append([s,k+b]);s=k+b+1
C['words']=W;C['caps']=caps;json.dump(C,open(H+'cues.json','w'));print({k:v for k,v in C.items() if k not in('words','caps')});print([' '.join(W[i][0] for i in range(a,b+1)) for a,b in caps])
# ── music: soft keys, pad, plucks, light beat; 96 BPM, every chapter opens on a beat ──
mus=np.zeros((N+SR*4,2));rev=np.zeros((N+SR*4,2));fx=np.zeros((N+SR*4,2));BT=.625
def add(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:len(b)-i];b[i:i+len(x),0]+=x*g*np.cos((p+1)*np.pi/4)*1.3;b[i:i+len(x),1]+=x*g*np.sin((p+1)*np.pi/4)*1.3
hz=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*SR))/SR
def flt(x,k,fr):return sosfilt(butter(2,fr,k,fs=SR,output='sos'),x)
def key(m,d=2.6):t=T(d);h=hz(m);return (sum(a*np.sin(2*np.pi*h*n*t*(1+.0004*n*n))*np.exp(-t*(1.3+.9*n)) for n,a in((1,1),(2,.42),(3,.18),(4,.08),(5,.03)))+.04*flt(rng.normal(size=len(t)),'lowpass',900)*np.exp(-t*60))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.2)
def plk(m):t=T(.6);h=hz(m);return sum(np.sin(2*np.pi*h*n*t)/n**1.3*np.exp(-t*(7+4*n)) for n in range(1,6))*np.minimum(1,t/.002)
def pad(m,d):t=T(d);e=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5);return sum(np.sin(2*np.pi*hz(m)*n*t*(1+c)+n+c*999)/n**1.6 for n in range(1,6) for c in(-.002,.002))*e
def bas(m,d):t=T(d);return np.tanh(1.3*(np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t)))*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)
def kick():t=T(.3);return np.sin(2*np.pi*(48*t+3.2*(1-np.exp(-32*t))))*np.exp(-9*t)
def shk():t=T(.09);return flt(rng.normal(size=len(t)),'highpass',6500)*np.minimum(1,t/.012)*np.exp(-t*38)
def snp():t=T(.2);return flt(rng.normal(size=len(t)),'bandpass',(1200,5200))*np.exp(-t*30)
S0=C['shop'];c=C['ch']
def bell(m):t=T(1.8);h=hz(m);return (np.sin(2*np.pi*h*t+1.6*np.exp(-t*5)*np.sin(2*np.pi*h*3.5*t))*np.exp(-t*3.2))*np.minimum(1,t/.003)
for t,ms in((0,(57,64,72)),(1.9,(53,60,69)),(C['on'],(57,64,71)),(C['push'],(55,62,71)),(C['full'],(52,59,68)),(C['find']+.8,(52,59,64))):
    for i,m in enumerate(ms):add(mus,key(m),t+.05*i,.16,(-.3,0,.3)[i]);add(rev,key(m),t+.05*i,.10)
add(mus,pad(45,C['full']),0,.018)
def rise(t,d=1.0,g=.05):x=flt(rng.normal(size=int(d*SR)),'highpass',1500)*np.linspace(0,1,int(d*SR))**3;add(mus,x,t-d,g)
rise(S0);rise(c[0],1.2);rise(c[7]);rise(c[9]);CH=[((60,64,69,72),53),((60,64,67,72),48),((59,62,67,74),55),((60,64,69,76),57)];CH2=[((57,60,65,72),50),((59,62,67,74),55),((55,60,64,72),48),((57,60,64,72),57)]
ME=((0,81),(1.5,79),(2,76),(3,72)),((0,79),(1,76),(2.5,74)),((0,74),(1.5,79),(3,83)),((0,81),(2,84),(3,83));b=0
while S0+b*4*BT<end-1.6:
    t0=S0+b*4*BT;soft=C['ask']-.2<=t0<C['morning'] or c[6]-.1<=t0<c[7]-1.3;lo=t0>=C['talk']-1.2;full=t0>=c[0]-.1 and not soft and not lo;ch_,ro=(CH2 if c[3]-.1<=t0<c[6]-.1 or c[8]<=t0<C['ask'] else CH)[b%4]
    for m in ch_:add(mus,pad(m,4*BT+.5),t0,.015 if soft else .012,.5*(-1)**m);add(rev,pad(m,4*BT+.5),t0,.006)
    for i,m in enumerate(ch_):add(mus,key(m),t0+.02*i,.085);add(rev,key(m),t0+.02*i,.04)
    if full or soft:
        for s_,m in ME[b%4]:
            if t0+s_*BT<C['talk']:add(mus,bell(m),t0+s_*BT,.030,.25);add(rev,bell(m),t0+s_*BT,.035,-.3)
    for e_ in range(8):
        te=t0+e_*BT/2
        if te>end-1.8:break
        pl=plk(ch_[((0,2,1,3,2,1,3,2),(0,1,2,3,1,2,3,1))[b//4%2][e_]]+12);add(mus,pl,te,.05,.5*(-1)**e_);add(rev,pl,te,.035,-.5*(-1)**e_)
        if soft:continue
        if e_%2==0:add(mus,kick(),te,.16 if lo else .30)
        if e_%4==2:add(mus,snp(),te,.075)
        add(mus,shk(),te+BT/4,.035,.4);add(mus,shk(),te,.02,-.4)
    if not soft:
        for s_,d in((0,1.4),(1.5,.45),(2,1.4),(3.5,.45)):
            if t0+s_*BT<end-1.8:add(mus,bas(ro-12,d*BT),t0+s_*BT,.14)
    b+=1
for i,m in enumerate((53,60,65,69,72,77)):add(mus,key(m,3),end-1.75+.03*i,.13);add(rev,key(m,3),end-1.75+.03*i,.08)
# ── effects (CC0, see sound-ads/SOUND-CREDITS.md) ──
SD=H+'../../sound-ads/sfx/'
def s(n):x,_=sf.read(SD+n+'.wav');x=x if x.ndim==1 else x.mean(1);return x/np.abs(x).max()
def e(n,t,g,p=0):add(fx,s(n),t,g,p)
e('click',C['off'],.55,-.4);e('pop',C['on'],.35)
for i in range(13):e('key',C['on']+.35+(C['push']-C['on'])*(i/13),.10+.03*rng.random(),rng.uniform(-.2,.2))
e('whoosh',C['full']-.33,.30);e('plop',C['find']+.05,.35)
for i in range(3):e('pop',C['find']+.45+i*.13,.22)
for i in range(16):e('pop',C['build']+i*.045,.10+.006*i,rng.uniform(-.6,.6))
for i,q_ in enumerate(C['sites']):e('whoosh',q_-(.0 if i==0 else .22),.28);e('ding',q_+(.5 if i==0 else .18),.20,.3);e('pop',q_+.14,.25)
e('whoosh',C['hero']-.05,.32)
for i in range(4):e('pop',C['menu']+.09*i,.16)
e('whoosh',C['full3']-.55,.3)
for i,t in enumerate(c):
    e('click',t-.03,.30);e('whoosh',t-.02,.20)
    if i:e('whoosh',t-.36,.13)
z=(c[1]-c[0]-1.75)/8
for i in range(8):e('snap' if i%2 else 'shutter',c[0]+1.75+i*z,.11,.4*(-1)**i)
for i in range(7):e('pop',c[0]+.2+i*.09,.12,rng.uniform(-.5,.5))
for i in range(6):e('pop',c[1]+.25+i*.08,.13,rng.uniform(-.5,.5))
for k in('stock','billing','staff','accounts'):e('pop',C[k],.22);e('scanner',C[k]+.02,.03)
e('register',C['one']+.1,.12)
for i in range(4):e('plop',c[3]+.35+i*.12,.2)
e('whoosh',C['work']+.45,.14);e('whoosh',C['lead']-.05,.14);e('ding',C['lead']+.55,.2)
for i in range(3):e('whoosh',c[4]+.05+i*.16,.14,(-.4,0,.4)[i])
for t in C['api']:e('pop',t,.32);e('ding',t+.05,.07)
e('ding',C['conn']+.1,.18)
for t in C['cl']:e('click',t,.34);e('pop',t+.02,.2)
for t in(C['clay'],C['final']):e('whoosh',t-.1,.32)
for i in range(3):e('shutter',c[8]+.2+i*.45,.12)
e('pop',C['like']+.75,.4);e('whoosh',C['like']-.2,.25)
for i in range(12):e('key',C['ask']+.5+i*.05,.14)
for i in range(4):e('pop',C['just']+.02+i*.09,.24)
for i in range(6):e('ding',C['morning']-.1+i*.3,.15-.012*i,(-.3,.3)[i%2])
e('whoosh',C['full2']-.4,.25)
for k in('link','call','wa'):e('pop',C[k],.35)
e('ding',C['free']+.2,.16)
# room for the reverb, voice chain, ducking
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*3.6)[:,None];wet=np.stack([fftconvolve(rev[:,c],flt(ir[:,c],'lowpass',5000))[:len(rev)] for c in(0,1)],1);wet*=.6/np.abs(wet).max()*.35
v=flt(vo,'highpass',80);env=np.sqrt(np.maximum(1e-9,sosfilt(butter(1,12,fs=SR,output='sos'),v**2)));th=.10;v*=np.where(env>th,(env/th)**-.25,1);v+=.12*flt(v,'highpass',3500);v/=np.percentile(np.abs(v),99.97)*1.05;v=np.tanh(v*1.1)/np.tanh(1.1)
pr=np.convolve((np.sqrt(np.maximum(0,sosfilt(butter(1,6,fs=SR,output='sos'),v**2)))>.03).astype(float),np.hanning(int(.25*SR))/(np.hanning(int(.25*SR)).sum()),'same');du=(1-.55*np.clip(pr,0,1))[:,None]
M=(mus[:N]+wet[:N]);M*=.33/np.abs(M).max();mix=M*du*1.0+fx[:N]*.42+v[:N,None]*.60
fo=int(.5*SR);mix[-fo:]*=np.linspace(1,0,fo)[:,None]**.7;mix=np.tanh(mix*1.05)/np.tanh(1.05);sf.write(H+'mix.wav',mix*.94,SR,subtype='PCM_16');sf.write(H+'voice-only.wav',v[:N],SR)
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);on=pr>.5;print('voice',round(r(v[on]*.60),1),'dB, music under voice',round(r((M*du)[on]),1),'dB, music alone',round(r((M*du)[~on]),1),'dB, peak',round(float(np.abs(mix).max()),2))
