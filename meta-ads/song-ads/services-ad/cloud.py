# A server room: camera glides between the racks, lights run along the machines. python cloud.py outDir frames w h samples
from rig import *
C=json.load(open(H+'cues.json'));T0,T1=C['cloud'],C['cloudEnd'];rnd=random.Random(5)
world(H+'m/studio.hdr',.03);fl=mat('fl','#0b1022',.12,.0,**{'Coat Weight':.6});rbox(12,40,.1,fl,(0,12,-.1),.01);rbox(12,40,.1,mat('ce','#0a0d18',.6),(0,12,3.5),.01)
bk=mat('rk','#15171d',.35,.7);fa=mat('fa','#23262f',.4,.6);gr=mat('gr','#07080b',.7);LED=[mat('l%d'%i,'#000000',.4,0,c) for i,c in enumerate(['#27e58a','#27e58a','#3aa0ff','#ff8a2a'])for _ in(0,)]
import bmesh
def cubes(L,M,name):
    b=bmesh.new()
    for x,y,z,w,d,h in L:
        g=bmesh.ops.create_cube(b,size=1)['verts']
        for q in g:q.co=(x+q.co.x*w,y+q.co.y*d,z+q.co.z*h)
    me=bpy.data.meshes.new(name);b.to_mesh(me);return add(name,me,M)
F=[];G=[];HN=[];RK=[];NG=8;leds=[[] for _ in range(NG*2)];blue=[]
for sd in(-1,1):
    for r in range(11):
        y=-1.2+r*1.02;x=sd*1.52;RK.append((x+sd*.02,y,1.42,.92,1.0,2.84))
        for k in range(17):
            z=.24+k*.155;fx=x-sd*.47;F.append((fx,y,z,.03,.90,.135))
            if rnd.random()<.72:
                for j in range(6):G.append((fx-sd*.017,y-.33+j*.092,z,.006,.078,.088))
            else:
                for j in range(14):G.append((fx-sd*.017,y-.34+j*.04,z,.006,.018,.10))
            HN.append((fx-sd*.035,y-.435,z,.05,.012,.09));HN.append((fx-sd*.035,y+.435,z,.05,.012,.09))
            for j in range(3):leds[rnd.randrange(NG)+(NG if rnd.random()<.22 else 0)].append((fx-sd*.02,y+.29+j*.04,z+.03,.008,.017,.017))
            leds[rnd.randrange(NG)].append((fx-sd*.02,y+.33,z-.03,.008,.09,.010))
    blue.append((sd*1.02,10,.012,.025,24,.012));blue.append((sd*1.02,10,3.38,.05,24,.03))
cubes(RK,bk,'rk');cubes(F,fa,'fa');cubes(G,gr,'gr');cubes(HN,mat('hn','#8a8f9c',.3,.9),'hn')
LM=[]
for i,l in enumerate(leds):M=mat('led%d'%i,'#000000',.4,0,'#2be68c' if i<NG else '#4aa8ff');LM.append(M);cubes(l,M,'led%d'%i)
st_=mat('strip','#000000',.4,0,'#6a4bff');cubes(blue,st_,'blue');B(st_)['Emission Strength'].default_value=5
for k in range(5):area((0,k*2.4,3.3),(0,k*2.4,0),.9,38,(.62,.70,1))
area((0,11.6,1.6),(0,0,1.4),2.0,260,(1,.52,.22))
def st(t):
    for i,M in enumerate(LM):B(M)['Emission Strength'].default_value=2+7*(math.sin(t*(7+i*1.7)+i*2.1)>.1)
each(st)
def shot(t):u=(t-T0)/(T1-T0);e=ease(u*1.0);return Vector((-.42+.5*u,-3.7+2.9*e,1.25+.25*u)),Vector((.05,4.5,1.38)),30,Vector((0,1.2+u,1.3)),11*.14
camera(shot)
if __name__=='__main__':main()
