# Records the narration with feeling: each phrase has its own pace, loudness and voice mix; of several takes the liveliest clear one is kept.
# python narrate.py <kokoro.onnx> <voices.bin> <outDir>   (Kokoro-82M, Apache-2.0)
import sys,re,json,numpy as np,librosa,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro(sys.argv[1],sys.argv[2]);O=sys.argv[3];V=k.get_voice_style
# phrase, pace, loudness, pause after, how much livelier voice
L=[[("It's eleven at night.",.88,.86,.34,0),("You've closed for the day.",.92,.88,.42,0),("But somewhere, a customer is searching for you.",.95,.94,.36,.1),("And what will they find?",.90,.92,0,.1)],
[("Now imagine a website that keeps selling,",.98,1,.10,.3),("even while you sleep.",.92,.95,0,.2)],
[("Hi! We are Telebuck.",.97,1.04,.22,.4),("And this is what we do!",1.02,1.04,0,.4)],
[("We design and build beautiful websites,",1.0,1,.06,.3),("for every kind of business.",.98,1,0,.3)],
[("Portfolios, that get you noticed!",.98,1.02,0,.4)],
[("ERP systems.",.95,1.03,.16,.3),("Your stock, billing, staff and accounts,",1.02,1,.06,.2),("all in one place.",.94,1,0,.2)],
[("Custom CRM, built around the way you work.",1.0,1.02,.20,.3),("So no lead is ever forgotten.",.93,.97,0,.1)],
[("Mobile apps, for Android and iPhone!",1.0,1.03,0,.4)],
[("API integrations.",.96,1.02,.16,.3),("Payments, WhatsApp, maps and delivery,",1.02,1,.06,.2),("all connected.",.94,1,0,.2)],
[("We even manage your cloud.",.97,1.01,.18,.3),("Hosting, backups, and security.",.96,.98,0,.1)],
[("Then there's 3D animation,",.94,1.03,.08,.4),("made with professional tools like Blender.",1.0,1,0,.3)],
[("And promotional videos and ads,",1.0,1.03,.06,.4),("that people actually stop to watch.",.95,1,.30,.2),("Just like this one!",.93,1.03,0,.5)],
[("One team, for any business.",.95,1.02,.30,.3),("Need something else?",1.0,1,.16,.4),("Just ask!",.94,1.02,0,.5)],
[("So, shall we talk?",.88,.96,0,.2)],
[("Tap the link below, to see our work and learn more.",.99,1.02,.22,.3),("Or call, or WhatsApp us now.",.96,1.02,.26,.3),("Every call is free!",.92,1.04,0,.4)]]
def ph(t):return k.tokenizer.phonemize(t,'en-us').replace('tˈɛlᵻbˌʌk','tˈɛləbˌʌk').replace('wʌts ˈæp','wˈʌtsˌæp').replace('wʌtsˈæp','wˈʌtsˌæp')
base=.6*V('af_heart')+.4*V('hf_alpha');live=.62*V('af_heart')+.38*V('af_bella')
def life(a,sr):p,vd,_=librosa.pyin(a,fmin=110,fmax=420,sr=sr,hop_length=512);p=p[vd];return float(np.std(12*np.log2(p/np.median(p)))) if len(p)>8 else 0
for i,l in enumerate(L):
    X=[];rep=[]
    for t,sp,g,pa,lv in l:
        best=None
        for d in(0,.12,.24):
            a,sr=k.create(ph(t),voice=(1-lv*.6-d)*base+(lv*.6+d)*live,speed=sp,is_phonemes=True);a=librosa.effects.trim(a,top_db=42)[0];s=life(a,sr)
            if best is None or s>best[0] and s<4.6:best=(s,a)
        a=best[1];a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.1*g;n=int(.008*sr);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n);X+=[a,np.zeros(int(pa*sr))];rep.append(round(best[0],1))
    sf.write(f'{O}/{i:02d}.wav',np.concatenate(X),sr);print(i,round(sum(map(len,X))/sr,2),'s, pitch movement',rep,flush=True)
json.dump([' '.join(p[0] for p in l) for l in L],open(O+'/lines.json','w'))
