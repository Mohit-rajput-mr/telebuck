# Original guide beat (not the song): lets you see the sync before adding the real track in Instagram.
import numpy as np,sys,wave
sr=48000;B=60/148;D=2;n=18*sr;y=np.zeros(n);rng=np.random.default_rng(1)
def add(t,x,g):i=int(t*sr);m=min(len(x),n-i);y[i:i+m]+=g*x[:m]
def T(d):return np.arange(int(d*sr))/sr
K=[0,3.5,5,8,12.5,13,14.5,16,21,23.5,24,29,30.5,32];S=[2,6,10,14,18,22,26,30]
for j,b in enumerate(K):
    d=min(((K+[37])[j+1]-b)*B,1.6);t=T(d);ph=2*np.pi*(49*t+(150/28)*(1-np.exp(-28*t)));x=np.tanh(2.4*np.sin(ph)*np.exp(-1.5*t))*np.minimum(1,(d-t)/.03);add(D+b*B,x,.6)
for b in S:
    t=T(.25);add(D+b*B,rng.normal(size=len(t))*np.exp(-22*t)*.5+np.sin(2*np.pi*210*t)*np.exp(-30*t)*.5,.45)
for i in range(64):
    t=T(.05);x=np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-90*t);add(D+i*B/2,x,.07 if i%2 else .11)
t=T(18);y+=sum(np.sin(2*np.pi*f*t+np.sin(t*.7+f)) for f in(196,233.1,293.7,392))*.022*np.minimum(1,t/1.5)*np.minimum(1,(18-t)/1.5)
t=T(1.2);add(D-1.2,rng.normal(size=len(t))*(t/1.2)**3,.10)
y=np.tanh(y*1.1);w=wave.open(sys.argv[1],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y/abs(y).max()*.8*32767).astype('<i2').tobytes())
