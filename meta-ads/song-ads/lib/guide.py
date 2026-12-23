# Original guide beats (not the songs) so the sync can be judged before the real track is added in Instagram.
# python3 guide.py <2|3|4|5> out.wav
import numpy as np,sys,wave
sr=48000;rng=np.random.default_rng(1);T=lambda d:np.arange(int(d*sr))/sr
class Mix:
    def __init__(s,bpm,s0,dur=18):s.B=60/bpm;s.s0=s0;s.d=dur;s.n=int(dur*sr);s.y=np.zeros(s.n)
    def add(s,b,x,g):
        i=int(round((b-s.s0)*s.B*sr))
        if 0<=i<s.n:m=min(len(x),s.n-i);s.y[i:i+m]+=g*x[:m]
    def kick(s,b,g=.7,f=50,d=.3,dec=9):t=T(d);s.add(b,np.tanh(2*np.sin(2*np.pi*(f*t+(140/30)*(1-np.exp(-30*t))))*np.exp(-dec*t))*np.minimum(1,(d-t)/.02),g)
    def clap(s,b,g=.4):t=T(.22);s.add(b,np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-20*t)*.7+np.sin(2*np.pi*220*t)*np.exp(-35*t)*.3,g)
    def hat(s,b,g=.08):t=T(.05);s.add(b,np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-90*t),g)
    def tone(s,b,m,beats,g,kind='bell',dec=4):
        d=beats*s.B;t=T(d);f=440*2**((m-69)/12);e=np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
        x={'bell':(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-5*t))*np.exp(-dec*t),'pad':sum(np.sin(2*np.pi*f*k*t*(1+.002*j))/k for k in(1,2,3) for j in(-1,1))*.4*np.minimum(1,t/.25),'bass':np.tanh(1.8*np.sin(2*np.pi*f*t)),'saw':np.tanh(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)))*np.exp(-dec*t)}[kind];s.add(b,x*e,g)
    def save(s,p):y=np.tanh(s.y);w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y/abs(y).max()*.8*32767).astype('<i2').tobytes());w.close()
def g2():
    m=Mix(156.24,8)
    for b in [8,9.5,11.5,13,14,15.5,16,17.5,19,19.5,21,23.5,24,25.5,27.5,29,31.5,32,33.5,35,35.5,37,39.5,40,41.5,43.5,45,47.5,48,51.5,52,53]:m.kick(b)
    for b in range(10,55,4):m.clap(b)
    for i in range(94):m.hat(8+i/2)
    for i,ch in enumerate([(65,69,72,76),(62,65,69,72),(70,74,77,81),(67,72,76,79),(65,69,72,76)]):
        for k in ch:m.tone(16+8*i,k-12,8,.05,'pad')
        for j,k in enumerate((0,2,3,2,1,3,2,0)):m.tone(16+8*i+j,ch[k]+12,1.6,.13)
        m.tone(16+8*i,ch[0]-24,7.8,.16,'bass')
    return m
def g3():
    m=Mix(139.74,17)
    for a in range(17,59,8):
        for o in(0,1.5,3.5,5):m.kick(a+o,.75,46)
        for o in(2,6):m.clap(a+o,.5)
    for i in range(84):m.hat(17+i/2)
    for a,k in zip(range(17,59,4),(57,57,53,53,57,57,53,55,57,53,57)):
        for j,o in enumerate((0,.5,1.5,2,3)):m.tone(a+o,k+(0,7,12,10,7)[j],.6,.12 if a<33 else .16,'saw',9)
        if a>=33:m.tone(a,k-24,3.9,.4,'bass')
    return m
def g4():
    m=Mix(90,0)
    for b in list(range(22))+[23.75,25,26]:m.kick(b,.85,44,.4,7)
    for b in [.75,4.75,5.5,8.75,9.5,12.75,13.5,16.75,17.5,20.75,24.75,25.5]:m.tone(b,34,.5,.5,'bass');m.clap(b,.2)
    for i in range(108):
        b=i/4
        if b<21.7 or b>=23.75:m.tone(b,58+(0,12,7,15,12,19,15,7)[i%8]-(2 if (i//16)%2 else 0),.3,.12,'saw',12);m.hat(b,.09 if i%4==2 else .03)
    return m
def g5():
    m=Mix(122,14)
    for a in range(14,26,4):
        for o in(0,1,2):m.kick(a+o-2,.6,52,.22,12)
        for o in(.75,1.5):m.clap(a+o,.25)
    for a in range(30,51,4):
        for o in(0,.75,2,2.5,3):m.kick(a+o,.75,48,.25,10)
        for o in(.75,1.5,2.5,3.75):m.clap(a+o,.4)
        for j,o in enumerate((0,.75,1.5,2,2.75,3.5)):m.tone(a+o,57+(0,3,7,12,7,3)[j],.7,.14,'saw',8);m.tone(a+o,33,.6,.3,'bass')
    for i in range(74):
        if not 25<=14+i/2<30:m.hat(14+i/2,.09)
    for j,b in enumerate((27,28,29)):m.tone(b,69+j*5,.5,.4)
    for j,k in enumerate((57,64,69,72)):m.tone(14,k,16,.03,'pad')
    return m
if __name__=='__main__':globals()['g'+sys.argv[1]]().save(sys.argv[2])
