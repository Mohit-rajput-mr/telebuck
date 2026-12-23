"""Three original tracks. Each writes <name>.wav plus <name>.events.js (beat times that drive the visuals)."""
import numpy as np,wave,json,sys
SR=44100;D=15;N=SR*D
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def filt(x,lo=None,hi=None,s=6):
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR)+1e-9
    if hi:X=X/np.sqrt(1+(w/hi)**s)
    if lo:X=X/np.sqrt(1+(lo/w)**s)
    return np.fft.irfft(X,len(x))
def sfx(n,semi=0,d=None):
    w=wave.open(f'sfx/{n}.wav');a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;a=a/np.abs(a).max();a=a[max(0,np.argmax(np.abs(a)>.12)-60):]
    if semi:a=np.interp(np.arange(0,len(a)-1,2**(semi/12)),np.arange(len(a)),a)
    if d:a=a[:int(d*SR)].copy();k=min(len(a),1500);a[-k:]*=np.linspace(1,0,k)
    return a
class Track:
    def __init__(s,name,seed=1):s.n=name;s.dry=np.zeros((N,2));s.duck=np.zeros((N,2));s.rev=np.zeros((N,2));s.ev={};s.k=[];s.r=np.random.default_rng(seed)
    def add(s,x,t,g=1,pan=0,b='dry',ev=None):
        i=int(round(t*SR))
        if ev:s.ev.setdefault(ev,[]).append(round(t,4))
        if i>=N:return
        x=x[:N-i];B=getattr(s,b);B[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.3;B[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.3
    def noise(s,d):return s.r.normal(size=len(T(d)))
    def kick(s,hard=1):
        t=T(.36);return np.tanh((np.sin(2*np.pi*(48*t+5.5*(1-np.exp(-32*t))))*np.exp(-8*t)+.2*s.noise(.36)*np.exp(-350*t))*(1+2.2*hard))*.8
    def clap(s):t=T(.28);return filt(s.noise(.28),900,8000)*(sum(np.where(t>=o,np.exp(-70*(t-o).clip(0)),0) for o in(0,.01,.021))*.5+np.exp(-16*t)*.5)*.5
    def hat(s,d=.03):t=T(.2);return filt(s.noise(.2),7800)*np.exp(-t/d)*.5
    def riser(s,d):t=T(d);return filt(s.noise(d),700,9000)*(t/d)**2.4*.5+np.sin(2*np.pi*np.cumsum(200+900*(t/d)**2)/SR)*(t/d)**2*.2
    def boom(s):t=T(1.8);return np.tanh(2*(np.sin(2*np.pi*(36*t+7*(1-np.exp(-9*t))))*np.exp(-2.6*t)+.25*filt(s.noise(1.8),hi=1200)*np.exp(-8*t)))*.7
    def finish(s,eq,mute=()):
        g=np.ones(N)
        for t in s.k:
            i=int(t*SR);e=1-.75*np.exp(-T(.35)*11);e=e[:max(0,N-i)];g[i:i+len(e)]=np.minimum(g[i:i+len(e)],e)
        m=s.dry+s.duck*g[:,None];ir=s.r.normal(size=(int(1.6*SR),2))*np.exp(-T(1.6)*4)[:,None];L=N+len(ir)
        for c in(0,1):m[:,c]+=np.fft.irfft(np.fft.rfft(s.rev[:,c]+s.duck[:,c]*.1,L)*np.fft.rfft(filt(ir[:,c],300,7000),L),L)[:N]*.04
        w=np.fft.rfftfreq(N,1/SR);db=np.interp(np.log10(w+1),np.log10([1,60,130,300,1000,4000,12000,22050]),eq)
        for c in(0,1):m[:,c]=np.fft.irfft(np.fft.rfft(m[:,c])*10**(db/20),N)
        for a,b in mute:
            i,j=int(a*SR),int(b*SR);m[i:j]*=.0
            k=300;m[i-k:i]*=np.linspace(1,0,k)[:,None]
        m*=1.0/np.percentile(np.abs(m),99.5);m=np.tanh(m*.9);k=int(.6*SR);m[-k:]*=np.linspace(1,0,k)[:,None];m*=.88/np.abs(m).max()
        w=wave.open(s.n+'.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
        s.ev={k:sorted(set(v)) for k,v in s.ev.items()};open(s.n+'.events.js','w').write('window.EV='+json.dumps(s.ev))
EQ=[-6,-4,-2,1,4,4,2,0]
def phonk():  # 150 BPM: cowbell riff, sliding distorted 808, hard claps
    s=Track('1-phonk',3);B=.4;K=s.kick(1);C=s.clap()
    riff=[0,None,0,3,None,0,-2,0, 0,None,5,3,None,1,0,None, 0,None,0,3,None,0,-2,0, 7,None,5,3,1,None,-2,-4]
    cb={n:sfx('cowbell',n+12,.34) for n in set(riff)-{None}}
    def b808(m,d,to=None):
        t=T(d);f=np.full(len(t),hz(m))
        if to:f*=2**(np.clip((t-d*.5)/(d*.4),0,1)*(to-m)/12)
        return np.tanh(3.5*np.sin(2*np.pi*np.cumsum(f)/SR))*np.minimum(1,(d-t)/.03)*np.exp(-t*.9)
    for e in range(16+48):
        t=e*B/2
        if e>=14 and e<16:continue
        n=riff[e%32]
        if n is not None:v=np.tanh(cb[n]*2.5);s.add(v,t,.30 if e<16 else .34,b='dry',ev='bell');s.add(v,t,.16,b='rev')
    for q in range(4):s.add(s.boom(),q*B,.55,ev='slam');s.add(sfx('chop',0),max(0,q*B-.05),.35)
    s.add(s.boom(),4*B,.6,ev='slam');s.add(s.boom(),5*B,.7,ev='slam');s.add(s.riser(.78),4.05*B+.35,.6);s.add(sfx('scratch'),6*B,.8,ev='slam')
    for q in range(8,32):
        t=q*B;s.k.append(t);s.add(K,t,.8,ev='kick')
        if q%2:s.add(C,t,.75,ev='clap');s.add(C,t,.2,b='rev')
        if q%4==3:s.add(K,t+B*.5,.6,ev='kick');s.k.append(t+B*.5)
        for h in range(4):s.add(s.hat(.025),t+h*B/4,.28 if h==2 else .16,.3*(-1)**h)
        if q%4==0:s.add(b808([31,31,27,29][q//4%4],B*2.4,[31,34,29,26][q//4%4]),t,.42,b='duck')
        if q%4==3:s.add(b808([31,31,27,29][q//4%4]+3,B*.9),t,.36,b='duck')
        if q<24:s.add(sfx('shutter'),t,.34,.3*(-1)**q,ev='cut')
        if q<24 and q%4==3:s.add(sfx('shutter',3),t+B/2,.34,ev='cut')
    for q in(8,16,24):s.add(s.boom(),q*B,.6,ev='slam')
    for q in(26,28,30):s.add(s.boom(),q*B,.4,ev='slam')
    s.add(s.riser(1.2),29*B,.5);s.add(s.boom(),32*B,1,ev='slam');s.add(b808(31,2),32*B,.4)
    for i,n in enumerate([0,3,7,12]):s.add(sfx('cowbell',n+12,.6),32*B+i*B/2,.3);s.add(sfx('cowbell',n+12,.6),32*B+i*B/2,.4,b='rev')
    s.add(sfx('click'),14.0,.9,ev='press');s.finish(EQ,mute=[(7*B+.02,8*B-.004)])
def desk():  # 100 BPM: everyday business sounds build the groove
    s=Track('2-business-beat',5);B=.6;S16=B/4;K=s.kick(.4)
    pads=dict(order=(sfx('register',0,1.1),.62),msg=(sfx('ding'),.5),stock=(sfx('scanner',0,.22),.32),photo=(sfx('shutter'),.62),book=(sfx('plop'),.8),task=(sfx('click'),.6))
    pat=dict(order=[0],msg=[6,22],stock=[3,11,19,27],photo=[4,12,20,28],book=[2,10,14,18,26,30],task=[1,5,7,9,13,15,17,21,23,25,29,31])
    def hit(n,t):x,g=pads[n];s.add(x,t,g,dict(order=0,msg=.4,stock=-.4,photo=.2,book=-.2,task=.3)[n],ev=n);s.add(x,t,g*.12,b='rev')
    for n,t in[('order',0),('msg',2),('stock',3)]:hit(n,t*B)          # bar 1: one sound at a time
    for i in(10,11,14,15):hit('task',i*S16)
    for b in range(1,5):
        for n,ps in pat.items():
            for p in ps:
                if p//16!=(b-1)%2:continue
                if b==1 and n in('photo','book') and p%16<8:continue
                hit(n,b*4*B+(p%16)*S16)
    key=sfx('key')
    ch=[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,65]];ro=[33,29,36,31]
    for b in range(1,5):
        t0=b*4*B
        for i in range(16):s.add(key,t0+i*S16+(.012 if i%2 else 0),.16 if i%4 else .24,(-1)**i*.35)
        for q in(1,3):s.add(sfx('snap'),t0+q*B,.6,ev='snap');s.add(sfx('snap'),t0+q*B,.35,b='rev')
        if b>=2:
            for p in(0,3,8,10):t=t0+p*S16;s.add(K,t,.8,ev='kick');s.k.append(t)
            for p,o in((0,0),(3,0),(6,12),(8,0),(11,7),(14,12)):
                t=T(.26);x=np.tanh(1.5*np.sin(2*np.pi*hz(ro[b-1]+o)*t)+.3*np.sin(4*np.pi*hz(ro[b-1]+o)*t))*np.exp(-5*t);s.add(x,t0+p*S16,.5,b='duck')
        for m in ch[b-1]:
            t=T(2.3);x=sum(np.sin(2*np.pi*hz(m)*k*t)/k**1.7 for k in range(1,7))*np.exp(-1.1*t)*(1+.12*np.sin(2*np.pi*5*t));s.add(x,t0,.075 if b>1 else .045,(m%5-2)*.2,b='duck');s.add(x,t0+6*S16,.05,b='duck')
        if b>=3:
            for p,m in((0,76),(3,79),(6,81),(8,79),(10,76),(13,72),(14,74)):
                t=T(.5);x=sum(np.sin(2*np.pi*hz(m)*k*t)/k*np.exp(-t*(5+4*k)) for k in range(1,6));s.add(x,t0+p*S16,.17);s.add(x,t0+p*S16,.14,b='rev')
    s.add(s.riser(B*2),18*B,.4);t0=20*B;s.add(s.boom(),t0,.8,ev='end');hit('order',t0)
    for m in(57,60,64,69,72,76):t=T(2.8);s.add(sum(np.sin(2*np.pi*hz(m)*k*t)/k**1.6 for k in range(1,7))*np.exp(-.9*t),t0,.07,b='rev');s.add(np.sin(2*np.pi*hz(m)*t)*np.exp(-t),t0,.08)
    s.add(sfx('snap'),t0+B,.6);s.add(sfx('snap'),t0+3*B,.6);s.add(sfx('click'),t0+2*B,1,ev='press');s.add(sfx('ding'),t0+2*B+.12,.6);s.finish(EQ)
def dance():  # 128.6 BPM Jersey club bounce: 5-kick pattern, stabs, chopped vowel hook
    s=Track('3-dance',8);B=14/30;K=s.kick(.7);C=s.clap();bar=4*B
    def vox(m,d=.2,v='a'):
        t=T(d);x=sum(np.sin(2*np.pi*hz(m)*k*(t+.0012*np.sin(2*np.pi*6*t)))/k for k in range(1,28));F=dict(a=(800,1250,2700),e=(480,1900,2600),o=(480,880,2500))[v]
        X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);X*=sum(np.exp(-((w-f)/(110+f*.05))**2)*a for f,a in zip(F,(1,.6,.35)))+.03;y=np.fft.irfft(X,len(x));return y/np.abs(y).max()*np.minimum(1,t/.008)*np.minimum(1,(d-t)/.04)
    def stab(ms,d=.24):t=T(d);return filt(sum(np.sin(2*np.pi*hz(m)*c*k*t+k)/k for m in ms for c in(.997,1.003) for k in range(1,14)),200,4200)*np.exp(-7*t)*.12
    ch=[([57,60,64,67],33),([53,57,60,64],29),([55,59,62,67],31),([52,55,59,64],28)];jk=[0,1,2,2.75,3.5]
    hook=[(0,76,'a'),(.5,76,'a'),(1.25,79,'e'),(2,81,'a'),(2.5,79,'o'),(3.25,76,'a')]
    for b in range(7):
        t0=b*bar;c,r=ch[b%4];drop=b>=2
        for q in range(4):
            if q%2 or b<2:s.add(sfx('snap'),t0+q*B,.7 if b<2 else .35,ev='snap')
        for x in(jk if drop else ([0,2] if b==0 else [0,1,2])):
            t=t0+x*B;s.add(K,t,.85 if drop else .55,ev='kick');s.k.append(t)
        if drop:
            for q in(1,3):s.add(C,t0+q*B,.75,ev='clap');s.add(C,t0+q*B,.2,b='rev')
            for h in range(16):s.add(s.hat(.03 if h%4!=2 else .09),t0+h*B/4,.26 if h%4==2 else .13,(-1)**h*.3)
            for x in jk:t=T(.3);s.add(np.tanh(2*np.sin(2*np.pi*hz(r)*t))*np.exp(-4*t),t0+x*B,.36,b='duck')
        for x in((.5,1.5,2.5,3) if drop else (0,1.5,3)):s.add(stab(c),t0+x*B,1.1 if drop else .7,b='duck');s.add(stab(c),t0+x*B,.5,b='rev')
        for x,m,v in(hook if drop else hook[:3]):s.add(vox(m,B*.42,v),t0+x*B,.36 if drop else .26,ev='vox');s.add(vox(m,B*.42,v),t0+x*B,.2,b='rev')
    s.add(s.riser(bar),bar,.55);s.add(sfx('pop'),0,.8)
    for b in(2,4,6):s.add(s.boom(),b*bar,.7,ev='slam')
    for b in(3,5):s.add(sfx('whoosh'),b*bar-.12,.6)
    t0=7*bar;s.add(s.boom(),t0,.9,ev='slam');s.add(stab(ch[0][0],1.4),t0,1.4);s.add(vox(81,.5,'a'),t0,.4);s.add(vox(81,.5,'a'),t0,.5,b='rev');s.add(sfx('click'),t0+2*B,1,ev='press');s.finish(EQ)
{'1':phonk,'2':desk,'3':dance}[sys.argv[1]]()
