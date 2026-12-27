# Unpacks the phone-screen films into numbered frames for the 3D scenes: python frames.py
import json,os,subprocess,glob,shutil
C=json.load(open('cues.json'));f=lambda t:round(t*30)
R={'screen':[(0,f(C['full'])+3),(f(C['hero'])-2,f(C['full3'])+3),(f(C['morning'])-2,f(C['full2'])+3)],'shop':[(f(C['shop'])-3,f(C['shopEnd'])+3)],'apps':[(f(C['apps'])-2,f(C['appsEnd'])+3)]}
for k,v in R.items():
    n=[i for a,b in v for i in range(a,b)];os.makedirs('tmp-frames',exist_ok=True);os.makedirs(k+'-frames',exist_ok=True)
    subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',k+'.mp4','-start_number','0','-q:v','2','tmp-frames/%04d.jpg'],check=True)
    g=sorted(glob.glob('tmp-frames/*.jpg'));assert len(g)==len(n),(k,len(g),len(n))
    for a,i in zip(g,n):shutil.move(a,f'{k}-frames/{i:04d}.jpg')
