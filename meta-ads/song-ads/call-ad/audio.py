# Voice edit, original music and sound effects for the call ad. Writes mix.wav and cues.json (the clock for every picture).
import numpy as np,json,soundfile as sf,subprocess,os
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=44100;H=os.path.dirname(os.path.abspath(__file__))+'/';SP=1.05;rng=np.random.default_rng(3)
def load(n):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',H+f'voice/{n}.wav','-af',f'atempo={SP},aresample={SR}','/tmp/_v.wav'],check=True);x,_=sf.read('/tmp/_v.wav')
    return x,[[w[0],w[1]/SP,w[2]/SP] for w in json.load(open(H+f'voice/{n}.json'))]
A,wa=load('a');Bv,wb=load('b');Cv,wc=load('c')
def spec(x):
    f=np.fft.rfftfreq(4096,1/SR);m=np.mean([np.abs(np.fft.rfft(x[i:i+4096]*np.hanning(4096)))**2 for i in range(0,len(x)-4096,2048)],0);return f,np.convolve(m,np.hanning(41)/20,'same')
f,ref=spec(np.r_[A,Bv]);_,sc=spec(Cv);g=np.sqrt(ref/sc);g/=np.median(g[(f>200)&(f<3000)]);g=np.clip(g,.5,2.2);g[f>9000]=1
F=np.fft.rfftfreq(len(Cv),1/SR);Cv=np.fft.irfft(np.fft.rfft(Cv)*np.interp(F,f,g),len(Cv))
def rms(x):return np.sqrt(np.mean(x[np.abs(x)>.02]**2))
Bv*=rms(A)/rms(Bv);Cv*=rms(A)/rms(Cv)
cutB=(wb[9][2]+wb[10][1])/2;assert wb[10][0]=='one';cutC=(wc[10][2]+wc[11][1])/2;assert wc[11][0]=='so'
tA=.30;tB=tA+wa[-1][2]+1.25;tB2=tB+1.75;tC=tB2+wb[-1][2]+.35;tC2=tC+1.35;end=round(tC2+wc[-1][2]+1.95,1);N=int(end*SR);print('length',end)
vo=np.zeros(N)
def put(x,t,a=0,b=None):
    i,j=int(a*SR),int(b*SR) if b else len(x);y=x[i:j].copy();n=int(.012*SR);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);k=int((t+a)*SR);y=y[:N-k];vo[k:k+len(y)]+=y
put(A,tA);put(Bv,tB,0,cutB);put(Bv,tB2,cutB);put(Cv,tC,0,cutC);put(Cv,tC2,cutC)
NAME={'11':'eleven','TellyBuck.':'Telebuck.'}
W=[[*w[:1],w[1]+tA,w[2]+tA] for w in wa]+[[w[0],w[1]+(tB if i<10 else tB2),w[2]+(tB if i<10 else tB2)] for i,w in enumerate(wb)]+[[w[0],w[1]+(tC if i<11 else tC2),w[2]+(tC if i<11 else tC2)] for i,w in enumerate(wc)]
T1="It's eleven at night. You have closed for the day. But somewhere, a customer is searching for you. What will they find? Imagine a website that keeps selling, even while you sleep. One system that tracks every order, and every rupee. And videos that people actually stop to watch. Like this one. We are Telebuck. We build all of it, for any business. So, shall we talk? Call, or WhatsApp us. The first call is free.".split()
assert len(T1)==len(W),(len(T1),len(W))
for w,t in zip(W,T1):w[0]=t
def at(s,n=0):return [w for w in W if w[0].lower().strip('.,?')==s][n][1]
C={};C['off']=at('closed')+.10;C['on']=at('somewhere')-.05;C['push']=at('searching')+.05;C['full']=at('find')-.05;C['find']=C['full']+.12
C['build']=at('imagine')+.42;C['shop']=C['build']+.95;C['shopEnd']=at('sleep')+.12;L=C['shopEnd']-C['shop'];C['sites']=[C['shop'],C['shop']+L*.36,C['shop']+L*.68]
C['sys']=at('one')-.08;C['order']=at('order');C['rupee']=at('rupee')-.05;C['vids']=at('videos')-.12;C['watch']=at('watch');C['like']=at('like')-.02;C['tb']=at('we')-.12;C['all']=at('build')-.05;C['any']=at('any')
C['morning']=at('business')+.72;C['talk']=at('so')-.12;C['push2']=C['talk']+.02;C['full2']=C['push2']+1.0;C['call']=at('call');C['wa']=at('whatsapp');C['free']=at('free')-.35;C['end']=end
q=lambda x:[q(y) for y in x] if isinstance(x,list) else round(round(x*30)/30,4);C={k:q(v) for k,v in C.items()};C['end']=end
C['words']=[[w[0],round(w[1],3),round(w[2],3)] for w in W];caps=[];k=0
for n in(4,6,4,4,4,3,3,4,2,4,3,2,3,3,3,3,5,3,4,4,5):caps.append([k,k+n-1]);k+=n
assert k==len(W)
C['caps']=caps;C['nocap']=1;json.dump(C,open(H+'cues.json','w'));print({k:v for k,v in C.items() if k not in('words','caps')});print([' '.join(W[i][0] for i in range(a,b+1)) for a,b in caps])
# ── music: soft keys, pad, plucks, light beat; 96 BPM, the bar starts when the shop appears ──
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
S0=C['shop'];t=.0;n=0
for t,ms in((0,(57,64,72)),(1.55,(53,60,69)),(C['on'],(57,64,71)),(C['push'],(55,62,71)),(C['full'],(52,59,68))):
    for i,m in enumerate(ms):add(mus,key(m),t+.05*i,.16,(-.3,0,.3)[i]);add(rev,key(m),t+.05*i,.10)
add(mus,pad(45,C['full']),0,.018);x=flt(rng.normal(size=int(1.0*SR)),'highpass',1500)*np.linspace(0,1,int(1.0*SR))**3;add(mus,x,S0-1.0,.05)
CH=[((60,64,69,72),53),((60,64,67,72),48),((59,62,67,74),55),((60,64,69,76),57)];b=0
while S0+b*4*BT<end:
    t0=S0+b*4*BT;ch,ro=CH[b%4];last=t0+4*BT>C['talk'];brk=C['tb']-.05<=t0<C['tb']+.0
    for m in ch:add(mus,pad(m,4*BT+.5),t0,.013,.5*(-1)**m);add(rev,pad(m,4*BT+.5),t0,.006)
    for i,m in enumerate(ch):add(mus,key(m),t0+.02*i,.085);add(rev,key(m),t0+.02*i,.04)
    for e in range(8):
        te=t0+e*BT/2
        if te>end-1.2:break
        pl=plk(ch[(0,2,1,3,2,1,3,2)[e]]+12);add(mus,pl,te,.055,.5*(-1)**e);add(rev,pl,te+.0,.035,-.5*(-1)**e)
        if e%2==0:add(mus,kick(),te,.30 if te<C['talk'] else .16)
        if e%4==2:add(mus,snp(),te,.07)
        add(mus,shk(),te+BT/4,.035,.4);add(mus,shk(),te,.02,-.4)
    for s,d in((0,1.4),(1.5,.45),(2,1.4),(3.5,.45)):
        if t0+s*BT<end-1:add(mus,bas(ro-12,d*BT),t0+s*BT,.14)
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
NR=8;z=(C['sys']-C['shopEnd'])/NR
for i in range(NR):e('snap' if i%2 else 'shutter',C['shopEnd']+i*z,.14,.4*(-1)**i)
for i in range(10):e('pop',C['sys']+.05+i*.03,.10,rng.uniform(-.6,.6))
e('whoosh',C['sys']+.68,.3);L=(C['vids']-C['sys']-.92)/4
for i in range(4):e('click',C['sys']+.92+i*L,.28)
for i in range(4):e('scanner',C['order']+i*(C['rupee']-C['order'])/4.3,.035)
e('register',C['rupee']+.1,.16);e('whoosh',C['vids']-.15,.35);e('pop',C['like']+.45,.4);e('whoosh',C['tb']-.2,.25);e('whoosh',C['any']-.35,.32)
for i in range(6):e('ding',C['morning']-.1+i*.3,.16-.012*i,(-.3,.3)[i%2])
e('whoosh',C['full2']-.4,.25);e('pop',C['call'],.35);e('pop',C['wa'],.35);e('ding',C['free']+.2,.16)
# room for the reverb, voice chain, ducking
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*3.6)[:,None];wet=np.stack([fftconvolve(rev[:,c],flt(ir[:,c],'lowpass',5000))[:len(rev)] for c in(0,1)],1);wet*=.6/np.abs(wet).max()*.35
v=flt(vo,'highpass',80);env=np.sqrt(np.maximum(1e-9,sosfilt(butter(1,12,fs=SR,output='sos'),v**2)));th=.10;v*=np.where(env>th,(env/th)**-.4,1);v+=.22*flt(v,'highpass',3500);v/=np.abs(v).max()
pr=np.convolve((np.sqrt(np.maximum(0,sosfilt(butter(1,6,fs=SR,output='sos'),v**2)))>.03).astype(float),np.hanning(int(.25*SR))/(np.hanning(int(.25*SR)).sum()),'same');du=(1-.55*np.clip(pr,0,1))[:,None]
M=(mus[:N]+wet[:N]);M*=.42/np.abs(M).max();mix=M*du*1.0+fx[:N]*.55+v[:N,None]*.86
fo=int(.5*SR);mix[-fo:]*=np.linspace(1,0,fo)[:,None]**.7;mix=np.tanh(mix*1.05)/np.tanh(1.05);sf.write(H+'mix.wav',mix*.94,SR,subtype='PCM_16');sf.write(H+'voice-only.wav',v[:N],SR)
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);on=pr>.5;print('voice',round(r(v[on]*.86),1),'dB, music under voice',round(r((M*du)[on]),1),'dB, music alone',round(r((M*du)[~on]),1),'dB, peak',round(float(np.abs(mix).max()),2))
