# Lists the 3D frames of one of 20 parts, one line per scene: script, folder, MODE, size, frames
import json,sys
C=json.load(open('cues.json'));f=lambda t:round(t*30);p=int(sys.argv[1]);r=lambda a,b:list(range(f(a),f(b)))
J=[('desk','desk','final',1080,1920,r(0,C['full'])+r(C['morning'],C['full2'])),('shop','shop','final',1080,1920,r(C['shop'],C['shopEnd'])),('hero','hero','final',1080,1920,r(C['hero'],C['full3'])),('trio','trio','final',1080,1920,r(C['apps'],C['appsEnd'])),('cloud','cloud','final',864,1536,r(C['cloud'],C['cloudEnd'])),('make','wire','wire',864,1536,r(C['anim'],C['clay']+.5)),('make','clay','clay',864,1536,r(C['clay'],C['final']+.5)),('make','final','final',1080,1920,r(C['final'],C['animEnd']))]
k=0
for a,b,m,w,h,l in J:
    x=[i for n,i in enumerate(l) if (n+k)%20==p];k+=len(l)
    if x:print(a,b,m,w,h,','.join(map(str,x))+',')
