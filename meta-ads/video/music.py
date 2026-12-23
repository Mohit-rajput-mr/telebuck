"""Original score and sound design for the film, 120 BPM, synced to the cuts in video.html. Output: score.wav"""
import numpy as np, wave
SR=44100;D=30;N=SR*D;rng=np.random.default_rng(7)
mixb=np.zeros((N,2));duck=np.zeros((N,2));rev=np.zeros((N,2))
def add(b,x,t,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.2;b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.2
T=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def filt(x,lo=None,hi=None,soft=6):
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR)+1e-9
    if hi:X*=1/np.sqrt(1+(w/hi)**soft)
    if lo:X*=1/np.sqrt(1+(lo/w)**soft)
    return np.fft.irfft(X,len(x))
def kick():t=T(.4);return np.sin(2*np.pi*(46*t+(130/28)*(1-np.exp(-28*t))))*np.exp(-7.5*t)+.25*rng.normal(size=len(t))*np.exp(-400*t)
def clap():
    t=T(.3);e=sum(np.where(t>=o,np.exp(-60*(t-o).clip(0)),0) for o in(0,.011,.022))*.5+np.exp(-15*t)*.5
    return filt(rng.normal(size=len(t)),900,7500)*e
def hat(d=.05):t=T(.25);return filt(rng.normal(size=len(t)),7500)*np.exp(-t/d)
def saw(fr,t,h=24):return sum(np.sin(2*np.pi*fr*k*t+k)/k for k in range(1,min(h,int(15000/fr))+1))
def bass(m,d):t=T(d);return np.tanh(1.6*(np.sin(2*np.pi*f(m)*t)+.35*filt(saw(f(m),t,10),hi=500)))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def pluck(m):t=T(.5);return sum(np.sin(2*np.pi*f(m)*k*t)/k*np.exp(-t*(6+5*k)) for k in range(1,9))
def pad(ms,d,hi):
    t=T(d);e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12);o=[]
    for s in(0,1):o.append(filt(sum(saw(f(m)*(1+c*.0035),t+s*.013,18) for m in ms for c in(-1,0.15,1)),160,hi)*e)
    return np.stack(o,1)
def whoosh(d=.5):t=T(d);x=rng.normal(size=len(t));p=(t/d);a=filt(x,300,1400);b=filt(x,1500,7000);return (a*(1-p)+b*p)*p**2.5*np.minimum(1,(d-t)/.015)
def boom():t=T(2.4);return np.sin(2*np.pi*(34*t+6*(1-np.exp(-9*t))))*np.exp(-2.1*t)+.35*filt(rng.normal(size=len(t)),hi=900)*np.exp(-6*t)
def click():t=T(.03);return filt(rng.normal(size=len(t)),1500,6000)*np.exp(-t*220)
K,C,H,O=kick(),clap(),hat(.03),hat(.11)
# 0-4.5 problem: ticking, uneasy pulse, typing
for i in range(18):
    t=i*.25;add(mixb,H,t,.10+.012*i,(-1)**i*.4)
    if i%2==0:add(mixb,bass(33 if i<12 else 34,.22),t,.30+.012*i)
for i in range(3):
    add(mixb,boom(),i*1.5,.55);add(rev,pluck([76,75,82][i]),i*1.5,.25)
    for k in range(20):
        if i*1.5+k*.052<4.4:add(mixb,click(),i*1.5+.02+k*.052+rng.uniform(0,.012),.22,rng.uniform(-.3,.3))
r=T(2.5);x=filt(rng.normal(size=len(r)),900,9000)*(r/2.5)**3;add(mixb,x,2,.35)
# 4.5 hard stop, then reverse swell into the drop
add(mixb,boom(),4.5,.5);sw=boom()[:int(1*SR)][::-1];add(mixb,filt(sw,hi=1200),5,.5);add(mixb,whoosh(.9),5.1,.6)
# 6-26 groove.  Am F C G
CH=[([57,64,69,72,76],33),([57,60,65,69,77],29),([55,60,64,72,76],36),([55,59,62,71,74],31)]
for b in range(10):
    t0=6+2*b;ch,ro=CH[b%4];full=b>=1;br=8<=b;d=2
    p=pad(ch,d,[1600,2600,3000,3400,3400,3800,4200,4600,2200,5000][b]);i=int(t0*SR);duck[i:i+len(p)]+=p*.034
    for q in range(4):
        t=t0+q*.5
        add(mixb,K,t,.85)
        if q%2 and full:add(mixb,C,t,.34);add(rev,C,t,.07)
        if full:add(mixb,O,t+.25,.13)
    for e in range(8):
        if full or e%2==0:add(duck,bass(ro+(12 if e in(3,6) else 0),.23),t0+e*.25,.42)
    if full:
        for s in range(16):
            add(mixb,H,t0+s*.125,.05+.03*(s%4==2),(-1)**s*.35)
            pl=pluck(ch[[2,3,4,3,2,4,3,1][s%8]]+12);add(mixb,pl,t0+s*.125,.055 if s%2 else .085,.5*(-1)**s);add(rev,pl,t0+s*.125,.045,-.5*(-1)**s)
for t in(6,8,12,16,19,22,26):add(mixb,boom(),t,.7 if t in(6,26) else .42)
for t in(8,10,12,16,17,18,19,22,23,24,25,26):add(mixb,whoosh(.4),t-.4,.33,rng.uniform(-.4,.4))
add(mixb,click(),12.8,.7);add(mixb,click(),14.05,.8);add(rev,pluck(88),14.05,.4);add(rev,pluck(93),14.17,.4)
r=T(2);add(mixb,filt(rng.normal(size=len(r)),2000,10000)*(r/2)**2.5,24,.2)
# 26-30 resolve
p=pad([57,60,64,69,76,81],4,4200);tt=T(4);i=26*SR;duck[i:i+len(p)]+=p*(np.exp(-tt*.3)*.05)[:,None];add(duck,bass(33,3.4)*np.exp(-T(3.4)*.5),26,.5)
for k,m in enumerate([81,84,88,93]):add(rev,pluck(m),26+k*.125,.3)
add(rev,pluck(88),26.6,.35)
# sidechain, reverb, master
g=np.ones(N)
for b in range(40):
    i=int((6+b*.5)*SR);e=1-.72*np.exp(-T(.5)*9);g[i:i+len(e)]=e
duck*=g[:,None];rev+=duck*.12
ir=rng.normal(size=(int(2*SR),2))*np.exp(-T(2)*3.2)[:,None];L=N+len(ir)
for c in(0,1):
    irc=filt(ir[:,c],250,6000);w=np.fft.irfft(np.fft.rfft(rev[:,c],L)*np.fft.rfft(irc,L),L)[:N];mixb[:,c]+=w*.045+duck[:,c]
# phone-speaker balance: less sub, more mids and air
for c in(0,1):
    X=np.fft.rfft(mixb[:,c]);w=np.fft.rfftfreq(N,1/SR);db=np.interp(np.log10(w+1),np.log10([1,60,130,300,1000,4000,12000,22050]),[-9,-7,-4,2,5,5,3,0]);mixb[:,c]=np.fft.irfft(X*10**(db/20),N)
mixb=np.tanh(mixb*1.05);mixb[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None];mixb*=.89/np.abs(mixb).max()
w=wave.open('score.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mixb*32767).astype('<i2').tobytes());w.close()
