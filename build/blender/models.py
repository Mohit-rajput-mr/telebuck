"""Telebuck 3D library: every object is modelled in Blender from code. Run: python models.py <outdir> [name ...]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
MODELS={}
def model(f): MODELS[f.__name__]=f; return f
STEEL=lambda:mat('#c9ced6',.25,1); DARK=lambda:mat('#1b1d22',.45); GOLD=lambda:mat('#e2b04a',.22,1); WHITE=lambda:mat('#f6f4ef',.4); BLACK=lambda:mat('#111214',.35); CHROME=lambda:mat('#eef1f5',.08,1)
WOOD=lambda:mat('#b07a4a',.6); GREEN=lambda:mat('#4f9a4a',.6)

@model
def kettlebell():
    b=lathe([(0,-.92),(.5,-.92),(.62,-.86),(.86,-.5),(.93,0),(.8,.48),(.5,.76),(0,.86)],mat('#23262c',.42,.4),name='bell'); part('bell',b)
    part('handle',tube([(-.52,0,.5),(-.62,0,1.0),(-.4,0,1.42),(0,0,1.5),(.4,0,1.42),(.62,0,1.0),(.52,0,.5)],.135,mat('#c9ced6',.3,1),18,smoothk=8))
    part('band',tor(.925,.035,mat('#ff5a1f',.5),(0,0,-.05),s=(1,1,3)))
    part('plate',cyl(.36,.1,mat('#f3f4f6',.4),(0,-.9,-.05),(90,0,0),b=.02),cyl(.25,.12,mat('#ff5a1f',.5),(0,-.9,-.05),(90,0,0),b=.02))
@model
def dumbbell():
    part('bar',cyl(.11,2.2,CHROME(),rot=(0,90,0)),*[cyl(.125,.9,mat('#2a2d33',.6),rot=(0,90,0))])
    for s in (-1,1):
        for i,(r,w,c) in enumerate([(.72,.22,'#22252b'),(.6,.2,'#ff4d2e'),(.46,.16,'#22252b')]):
            part(f'plate{i}{"L" if s<0 else "R"}',cyl(r,w,mat(c,.45,.1),(s*(.68+i*.21),0,0),(0,90,0),n=6 if i==0 else 48,b=.045))
        part('cap'+('L' if s<0 else 'R'),cyl(.17,.12,CHROME(),(s*1.24,0,0),(0,90,0),b=.03))
@model
def stones():
    z=0
    for i,(r,h,c) in enumerate([(1.0,.36,'#8d9490'),(.78,.32,'#5f6a68'),(.56,.28,'#c8c2b4'),(.38,.24,'#7d8a84'),(.22,.2,'#e6dfd0')]):
        z+=h; part(f'stone{i}',ico(1,mat(c,.7),((-1)**i*.05,0,z),(r,r*.82,h),d=4,jit=.012,seed=i+3,flat=False)); z+=h*.92
    g=mat('#6fae6a',.5)
    part('leaf',poly([(0,0),(.16,.2),(.2,.5),(0,.95),(-.2,.5),(-.16,.2)],.02,g,(.1,0,z+.02),(70,0,-50),smoothk=5))
@model
def lotus():
    def petal(L,W,m): 
        o=blob([(0,0,0),(-W*.5,L*.3,.1),(W*.5,L*.3,.1),(-W*.62,L*.62,.24),(W*.62,L*.62,.24),(0,L*.32,-.04),(0,L*.66,.1),(0,L,.42)],[(0,1,5),(0,5,2),(1,3,6,5),(5,6,4,2),(3,7,6),(6,7,4)],m,2); solid(o,.03); return o
    for k,(n,L,W,t,c) in enumerate([(9,1.35,.72,8,'#f08fb0'),(8,1.15,.66,30,'#f7a9c4'),(7,.9,.55,52,'#fbc7d8'),(5,.62,.42,70,'#fde3ea')]):
        p=T(petal(L,W,mat(c,.45)),(0,0,0),(t,0,k*20)); part(f'petals{k}',ring(p,n))
    part('heart',lathe([(0,0),(.2,0),(.27,.34),(.2,.4),(0,.4)],mat('#f2c04a',.5)),*[sph(.03,mat('#7a5a18',.6),(.13*math.cos(a),.13*math.sin(a),.41),n=8) for a in [i*PI/3 for i in range(6)]])
    part('pad',cyl(1.55,.05,mat('#3f7d54',.6),(0,0,-.1),b=.02))
@model
def tote():
    b=box(1.5,.55,1.55,mat('#d8573b',.55),b=.12,seg=4); 
    for v in b.data.vertices:
        if v.co.z>0: v.co.x*=.86; v.co.y*=.72
    part('body',b); part('flap',box(1.34,.44,.1,mat('#a63f29',.5),(0,0,.76),b=.04))
    for s in (-1,1): part('strap'+str(s),tube([(-.4,s*.2,.72),(-.42,s*.24,1.2),(0,s*.27,1.62),(.42,s*.24,1.2),(.4,s*.2,.72)],.045,mat('#6f2b1d',.45),12,smoothk=8))
    part('clasp',cyl(.13,.08,GOLD(),(0,-.31,.32),(90,0,0),b=.02),box(.05,.05,.3,GOLD(),(0,-.31,.5),b=.015))
    part('tag',box(.24,.03,.36,mat('#f3e4c8',.6),(.46,-.31,.34),(0,12,0),b=.02))
@model
def pallet():
    w=mat('#c99a63',.7); ps=[box(2.2,.34,.07,w,(0,y,-.98),b=.015) for y in (-.86,-.43,0,.43,.86)]+[box(.28,2.06,.22,w,(x,0,-1.13),b=.015) for x in (-.95,0,.95)]
    part('pallet',ps); c1,c2,t=mat('#d8a868',.75),mat('#c6904f',.75),mat('#f1ddb4',.5)
    n=0
    for z in range(3):
        for x in (-.52,.52):
            for y in (-.5,.5):
                if z==2 and x>0 and y>0: continue
                part(f'box{n}',box(1.0,.96,.62,c1 if (n+z)%2 else c2,(x,y,-.62+z*.64),b=.025),box(.16,.975,.632,t,(x,y,-.62+z*.64),b=0)); n+=1
@model
def cake():
    part('stand',lathe([(0,-1.25),(.62,-1.25),(.66,-1.2),(.2,-1.05),(.16,-.8),(.3,-.72),(1.35,-.7),(1.38,-.62),(0,-.62)],mat('#f7f2ea',.25)))
    a=.83
    for i,(z0,h,c,cr) in enumerate([(-.6,.34,'#5b3120','#ffd9df'),(-.16,.34,'#6a3a25','#ffd9df'),(.28,.34,'#5b3120','#ff9db0')]):
        part(f'sponge{i}',*[wedge(1.0,h,mat(c,.85),a,z0)]); part(f'cream{i}',wedge(1.06,.12,mat(cr,.5),a,z0+h))
    d=[lathe([(0,.3),(.13,.26),(.16,.14),(.1,.04),(0,0)],mat('#fff3ee',.45),16,loc=(.82*math.cos(t),.82*math.sin(t),.74)) for t in [i*2*PI/10+.35 for i in range(8)]]
    part('swirls',d); part('berries',*[sph(.12,mat('#d2203a',.25),(.82*math.cos(t),.82*math.sin(t),1.08),n=16) for t in [i*2*PI/10+.35 for i in range(8)]])
    part('candle',cyl(.05,.6,mat('#7fd3c4',.4),(0,0,1.02)),sph(.07,mat('#ffb52e',.4,0,3),(0,0,1.42),(1,1,1.7),n=12))
def wedge(r,h,m,arc,z0,n=56):
    N=int(n*arc); pts=[(0,0)]+[(r*math.cos(2*PI*arc*i/N+.2),r*math.sin(2*PI*arc*i/N+.2)) for i in range(N+1)]
    return poly(pts,h,m,(0,0,z0+h/2),b=.025)
@model
def croissant():
    c=mat('#d98a3a',.5)
    for i in range(7):
        t=(i-3)/3; a=t*1.45; R=1.0; w=.5*(1-.6*abs(t)**1.6)
        part(f'fold{i}',T(ico(1,mat(['#d98a3a','#c9782b'][i%2],.45),(0,0,0),(w*.8,w,w*.92),d=4,jit=.03,seed=i,flat=False),(R*math.sin(a),-R*math.cos(a)+.6,0),(0,0,math.degrees(a))))
@model
def icecream():
    w=mat('#d99a4e',.6); cone=lathe([(0,-1.7),(.06,-1.66),(.62,.1),(.66,.16),(.6,.2),(0,.1)],w)
    gr=[]; g=mat('#b8762f',.6)
    for k in range(8):
        for s in (1,-1):
            gr.append(tube([((.03+.6*t)*math.cos(k*PI/4+s*t*2.2),(.03+.6*t)*math.sin(k*PI/4+s*t*2.2),-1.66+1.76*t) for t in [i/14 for i in range(15)]],.018,g,5))
    part('cone',cone,gr)
    for i,(c,p,r) in enumerate([('#ff8fb1',(-.3,.05,.5),.55),('#fff1d6',(.34,.08,.52),.52),('#7ad0b4',(0,-.05,1.12),.5)]):
        part(f'scoop{i}',ico(r,mat(c,.55),p,d=4,jit=.05,seed=i+1,flat=False),tor(r*.86,r*.16,mat(c,.55),(p[0],p[1],p[2]-r*.42),n=30,k=8))
    part('cherry',sph(.17,mat('#d01630',.15),(0,-.05,1.7),n=20),tube([(0,-.05,1.82),(.05,-.05,2.0),(.2,-.05,2.14)],.018,mat('#3a7a35',.5),6,smoothk=5))
    part('wafer',cyl(.09,1.1,mat('#8a4b22',.6),(.5,.1,1.25),(0,22,0)))
@model
def popsicle():
    o=poly([(-.6,-1),(.6,-1),(.6,.6),(.42,1.02),(0,1.2),(-.42,1.02),(-.6,.6)],.42,mat('#ff5f7a',.35),rot=(90,0,0),b=.12,smoothk=0); part('ice',o)
    part('dip',poly([(-.62,.25),(-.35,.1),(-.1,.32),(.15,.08),(.4,.28),(.62,.12),(.62,.62),(.43,1.05),(0,1.23),(-.43,1.05),(-.62,.62)],.46,mat('#6b3fd6',.3),rot=(90,0,0),b=.1))
    part('stick',box(.22,.1,.95,mat('#dcb27a',.7),(0,0,-1.42),b=.05)); r=random.Random(2)
    part('sprinkles',*[cyl(.025,.13,mat(['#ffe14d','#7ad0b4','#ffffff','#ff8fb1'][i%4],.4),(r.uniform(-.45,.45),-.25,r.uniform(.4,1.0)),(90,r.uniform(0,180),0),n=8) for i in range(18)])
@model
def pizza():
    r=random.Random(4); n=8
    for i in range(n):
        a0=2*PI*i/n; pts=[(0.02,0)]+[(1.32*math.cos(t),1.32*math.sin(t)) for t in [2*PI/n*j/7 for j in range(8)]]
        ob=[poly(pts,.1,mat('#e2a659',.75),b=.03),poly([(x*.9+.03,y*.9+.01) for x,y in pts],.06,mat('#f4c84a',.5),(0,0,.07),b=.02),
            tube([(1.32*math.cos(t),1.32*math.sin(t),.05) for t in [2*PI/n*(j+.2)/8.4 for j in range(9)]],.12,mat('#c97f35',.75),10)]
        for q in range(3): 
            rr,t=r.uniform(.42,1.0),r.uniform(.2,.6); ob.append(cyl(.13,.05,mat('#b8321f',.5),(rr*math.cos(t),rr*math.sin(t),.12),b=.015,n=20))
        for q in range(2): 
            rr,t=r.uniform(.4,1.0),r.uniform(.15,.65); ob.append(sph(.09,GREEN(),(rr*math.cos(t),rr*math.sin(t),.13),(1.4,.7,.2),n=10,rot=(0,0,r.uniform(0,180))))
        for o in ob: o.data.transform(Matrix.Rotation(a0,4,'Z')); 
        s=part(f'slice{i}',ob)
        if i==1: s.location+=Vector((math.cos(a0+PI/n)*.35,math.sin(a0+PI/n)*.35,.18))
    part('board',cyl(1.62,.09,mat('#8a5a34',.65),(0,0,-.16),b=.03,n=64),box(.9,.34,.09,mat('#8a5a34',.65),(1.9,0,-.16),b=.04))
@model
def grill():
    k=mat('#c22a1c',.25,.2); part('bowl',lathe([(0,-.62),(.4,-.56),(.82,-.24),(.98,.1),(1.0,.14),(.95,.14),(.78,-.2),(0,-.5)],k))
    part('coals',*[ico(.13,mat('#ff5a1f',.7,0,2) if i%2 else mat('#2a2320',.9),(.55*math.cos(i*2.4)*(i/14)**.5*1.2,.55*math.sin(i*2.4)*(i/14)**.5*1.2,-.12),d=1,jit=.4,seed=i) for i in range(15)])
    part('grate',tor(.94,.03,STEEL(),(0,0,.16)),*[cyl(.015,2*math.sqrt(max(.01,.9-x*x)),STEEL(),(x,0,.16),(90,0,0),n=8) for x in [i*.13 for i in range(-7,8)]])
    part('steaks',poly([(-.3,-.2),(.1,-.28),(.36,-.05),(.25,.22),(-.12,.26),(-.36,.1)],.12,mat('#7a3420',.6),(-.3,.1,.25),b=.04,smoothk=4),poly([(-.3,-.2),(.1,-.28),(.36,-.05),(.25,.22),(-.12,.26),(-.36,.1)],.12,mat('#8a3b22',.6),(.42,-.2,.25),(0,0,70),b=.04,smoothk=4))
    part('lid',lathe([(1.0,.0),(.96,.28),(.74,.58),(.4,.74),(0,.78)],k,loc=(0,.5,1.0),rot=(-38,0,0)),tube([(-.2,-.05,1.86),(-.2,-.12,1.98),(.2,-.12,1.98),(.2,-.05,1.86)],.035,WOOD(),8))
    for i in range(3): a=i*2*PI/3+.5; part(f'leg{i}',tube([(.6*math.cos(a),.6*math.sin(a),-.4),(1.0*math.cos(a),1.0*math.sin(a),-1.7)],.045,STEEL(),10))
@model
def cloche():
    part('plate',lathe([(0,-.1),(.7,-.1),(1.45,.04),(1.5,.09),(.75,-.02),(0,-.02)],mat('#fbfaf6',.2)),tor(1.46,.018,GOLD(),(0,0,.075)))
    part('dome',lathe([(1.05,0),(1.08,.04),(1.04,.08),(1.0,.35),(.82,.72),(.5,.96),(0,1.05)],CHROME(),64,loc=(0,0,.75)),lathe([(0,0),(.05,0),(.05,.1),(.13,.18),(.12,.28),(0,.33)],GOLD(),24,loc=(0,0,1.79)))
    part('dish',lathe([(0,.0),(.34,.0),(.36,.16),(0,.2)],mat('#a2452c',.5)),cyl(.2,.1,mat('#7fae4a',.5),(0,0,.24),b=.04))
    part('garnish',*[poly([(0,0),(.05,.1),(0,.28),(-.05,.1)],.012,GREEN(),(0,0,.3),(60,0,a),smoothk=4) for a in (0,80,160,240,310)])
    part('sauce',*[sph(.05*(1-i*.08),mat('#c8261e',.15),(.62*math.cos(i*.24-1),.62*math.sin(i*.24-1),-.01),(1,1,.35),n=10) for i in range(9)])
@model
def coffee():
    c=mat('#f4ede2',.25); part('saucer',lathe([(0,-.62),(.55,-.62),(1.25,-.45),(1.28,-.4),(.6,-.54),(0,-.54)],c))
    part('cup',lathe([(0,-.5),(.36,-.5),(.4,-.44),(.72,.0),(.84,.52),(.86,.56),(.8,.56),(.68,.02),(.3,-.36),(0,-.38)],c),tube([(.76,0,.36),(1.16,0,.38),(1.2,0,.02),(.62,0,-.12)],.07,c,12,smoothk=8))
    part('coffee',cyl(.78,.03,mat('#4a2413',.2),(0,0,.42)),lathe([(0,.0),(.42,.0),(0,.03)],mat('#e8c79a',.4),loc=(0,0,.435)))
    part('art',poly([(0,-.34),(.2,-.1),(.34,.12),(.2,.3),(0,.16),(-.2,.3),(-.34,.12),(-.2,-.1)],.02,mat('#fbf1df',.4),(0,0,.455),smoothk=4))
    part('spoon',tube([(-.1,-.95,-.4),(.9,-.95,-.36)],.03,STEEL(),8),sph(.14,STEEL(),(-.25,-.95,-.42),(1.5,1,.35),n=16))
    bean=lambda x,y,a:[sph(.13,mat('#3a1c0e',.4),(x,y,-.52),(1.35,.95,.7),n=16,rot=(0,0,a)),]
    part('beans',*sum([bean(1.35,.5,20),bean(1.55,.2,80),bean(1.2,.85,140)],[]))
@model
def moka():
    m=mat('#d3d7dd',.2,1); part('base',lathe([(0,-1.2),(.72,-1.2),(.74,-1.14),(.52,-.3),(.5,-.24),(0,-.24)],m,8,angle=20)); part('collar',cyl(.56,.16,mat('#a9afb8',.25,1),(0,0,-.16),n=48,b=.03))
    part('top',lathe([(0,-.08),(.46,-.08),(.7,.86),(.68,.9),(.62,.86),(0,.1)],m,8,angle=20)); part('lid',lathe([(.72,.0),(.5,.14),(0,.22)],m,8,angle=20,loc=(0,0,.9)),lathe([(0,0),(.05,0),(.12,.12),(0,.24)],BLACK(),16,loc=(0,0,1.1)))
    part('handle',tube([(-.62,0,.78),(-1.1,0,.8),(-1.14,0,.4),(-1.0,0,-.3)],.085,BLACK(),12,smoothk=8)); part('spout',poly([(.55,.86),(.98,.92),(.5,.4)],.24,m,rot=(90,0,0),b=.03))
@model
def martini():
    gl=mat('#dff0f2',.05,.1); part('glass',lathe([(0,-1.5),(.62,-1.5),(.64,-1.46),(.06,-1.36),(.045,-.2),(.08,-.12),(1.08,.86),(1.05,.87),(.06,-.06),(0,-.05)],gl))
    part('drink',lathe([(0,-.02),(.86,.68),(0,.68)],mat('#ffb03a',.1)))
    part('pick',cyl(.018,1.9,GOLD(),(.1,0,.78),(0,58,0),n=8),*[sph(.13,mat('#8aa63a',.35),(x,0,.78+(x-.1)*.625),n=16) for x in (-.15,.12)],sph(.05,mat('#c83a22',.4),(.25,0,.87),n=10))
    part('peel',tube([(.95*math.cos(t),.95*math.sin(t),.86-.14*t) for t in [i*.12 for i in range(26)]],.035,mat('#f2c230',.5),8))
@model
def wine():
    part('bottle',lathe([(0,-1.5),(.4,-1.5),(.43,-1.45),(.43,.2),(.38,.5),(.15,.86),(.13,1.4),(.15,1.42),(.15,1.5),(0,1.5)],mat('#1d3a26',.12))); part('label',cyl(.436,.72,mat('#f1e6cc',.7),(0,0,-.55),n=64),cyl(.438,.05,mat('#8c1d2f',.6),(0,0,-.25),n=64),cyl(.438,.05,mat('#8c1d2f',.6),(0,0,-.86),n=64))
    part('foil',cyl(.158,.46,mat('#8c1d2f',.3,.5),(0,0,1.29)))
    part('glass',lathe([(0,-1.5),(.4,-1.5),(.4,-1.47),(.05,-1.4),(.035,-.75),(.3,-.55),(.42,-.2),(.36,.28),(.34,.28),(.39,-.2),(.28,-.5),(0,-.68)],mat('#e6eef0',.05),loc=(1.05,-.2,0))); part('pour',lathe([(0,-.66),(.27,-.48),(.375,-.22),(0,-.22)],mat('#7a1024',.1),loc=(1.05,-.2,0)))
    r=random.Random(1); part('grapes',*[sph(.12,mat('#5b2a6b',.3),(-.85+r.uniform(-.2,.2),-.35+r.uniform(-.2,.2),-1.38+.16*(i//5)),n=14) for i in range(15)])
@model
def bell():
    part('base',lathe([(0,-.62),(1.15,-.62),(1.18,-.56),(1.1,-.38),(1.02,-.34),(0,-.34)],mat('#2b1c14',.4))); part('dome',lathe([(1.0,-.28),(1.02,-.24),(.95,.1),(.7,.44),(.35,.6),(0,.64)],GOLD(),64)); part('button',cyl(.07,.24,GOLD(),(0,0,.72)),lathe([(0,0),(.18,0),(.2,.05),(.1,.12),(0,.13)],GOLD(),24,loc=(0,0,.82)))
@model
def island():
    part('sea',cyl(2.1,.12,mat('#28a5b8',.1),(0,0,-.5),n=64,b=.04),cyl(1.65,.13,mat('#6fd3d6',.1),(.1,.1,-.49),n=48)); part('sand',lathe([(1.25,-.45),(1.0,-.3),(.6,-.18),(0,-.12)],mat('#f1d9a4',.9),40,loc=(-.35,.3,0)))
    def palm(x,y,h,lean,k):
        tr=tube([(x,y,-.25),(x+lean*.3,y,h*.4),(x+lean,y,h)],lambda t:.075-.03*t,mat('#9a6b3f',.8),8,smoothk=6); lv=[]
        for i in range(8):
            a=i*PI/4+k; lf=poly([(0,0),(.25,.1),(.6,.09),(.95,0),(.6,-.09),(.25,-.1)],.02,mat(['#3f9a52','#57b560'][i%2],.6)); 
            for v in lf.data.vertices: v.co.z-=.75*v.co.x**2-.22*v.co.x
            lv.append(T(lf,(x+lean,y,h),(0,0,math.degrees(a))))
        return part(f'palm{k}',tr,lv)
    palm(-.8,.5,1.5,.45,0); palm(-.35,.75,1.15,-.35,1)
    w=mat('#a9774a',.7); part('villa',box(1.0,.8,.5,mat('#f7efdf',.6),(.95,-.55,.02),b=.02),box(1.35,1.1,.07,w,(.95,-.55,-.27),b=.01),*[cyl(.035,.5,w,(.95+x,-.55+y,-.48),n=8) for x in (-.55,.55) for y in (-.45,.45)],box(.3,.02,.36,mat('#2c5a66',.1),(.75,-.96,-.03),b=0),box(.3,.02,.36,mat('#2c5a66',.1),(1.15,-.96,-.03),b=0))
    part('roof',cyl(.95,.55,mat('#c79a55',.95),(.95,-.55,.54),(0,0,45),r2=.06,n=4)); part('deck',box(1.2,.24,.05,w,(-.02,-.35,-.27),(0,0,-28),b=.01))
@model
def cabin():
    part('ground',lathe([(1.7,-.72),(1.6,-.62),(0,-.58)],mat('#eef3f5',.9),40)); part('frame',poly([(-1,-.6),(1,-.6),(0,1.25)],1.7,mat('#b5763f',.7),rot=(90,0,0)))
    for s in (-1,1): part('roof'+str(s),box(2.2,2.0,.1,mat('#39404a',.6),(s*.56,0,.36),(0,s*61.5,0),b=.02))
    part('glass',poly([(-.62,-.42),(.62,-.42),(0,.72)],.06,mat('#ffcf7a',.3,0,1.2),(0,-.87,0),(90,0,0))); part('mullions',box(.05,.08,1.6,mat('#39404a',.6),(0,-.89,.2),b=0),box(1.1,.08,.05,mat('#39404a',.6),(0,-.89,-.02),b=0)); part('chimney',box(.22,.22,.6,mat('#8a4b3a',.8),(.42,.35,1.0),b=.02))
    for i,(x,y,h) in enumerate([(-1.3,.5,1.1),(1.35,.4,.9),(-1.15,-.6,.6)]): part(f'tree{i}',cyl(.05,.3,WOOD(),(x,y,-.48),n=8),*[cyl(h*.42*(1-k*.26),h*.5,mat('#2f6b4f',.8),(x,y,-.3+h*(.25+k*.3)),r2=0,n=9) for k in range(3)])
@model
def suitcase():
    b=mat('#e7a93c',.4); part('shell',box(1.5,.62,1.9,b,b=.18,seg=5)); part('ribs',*[box(.07,.66,1.6,mat('#c98a22',.4),(x,0,0),b=.03) for x in (-.5,-.25,0,.25,.5)]); part('zip',box(1.52,.05,1.92,mat('#5a3a10',.4),b=.024,seg=2),box(.9,.7,.05,b,(0,0,.93),b=.02))
    part('handle',tube([(-.36,0,.9),(-.36,0,1.6),(.36,0,1.6),(.36,0,.9)],.045,STEEL(),10),box(.86,.12,.12,BLACK(),(0,0,1.62),b=.05)); part('wheels',*[cyl(.12,.1,BLACK(),(x,y,-1.04),(0,90,0),b=.03) for x in (-.55,.55) for y in (-.2,.2)])
    part('sticker',cyl(.24,.02,mat('#e2513a',.5),(-.32,-.335,.4),(90,0,0)),cyl(.17,.02,mat('#2c7f8f',.5),(.36,-.335,-.35),(90,0,0)),box(.4,.02,.22,mat('#f7efdf',.5),(.3,-.335,.28),(0,18,0),b=.01))
@model
def globe():
    part('ocean',sph(1.0,mat('#2f7fb8',.35),n=48)); r=random.Random(11); L=[]
    for i in range(17):
        a,b=i*2.4+r.uniform(-.2,.2),math.asin(-.8+1.6*((i*7)%17)/16); d=Vector((math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b))); o=ico(.42*r.uniform(.6,1.15),mat('#7cc06a',.8),jit=.35,seed=i,d=2,flat=False,s=(1,r.uniform(.6,1.1),.16)); o.data.transform(d.to_track_quat('Z','Y').to_matrix().to_4x4()); o.data.transform(Matrix.Translation(d*.965)); L.append(o)
    part('land',L); part('ring',tor(1.3,.022,GOLD(),rot=(66,20,0),n=80))
    w=mat('#ffffff',.3); P=Vector((.95,-.86,.28)); part('plane',*[T(o,P,(0,-12,25)) for o in (sph(.07,w,s=(3.4,1,1),n=16),box(.13,.62,.02,w,b=.01),box(.09,.24,.02,w,(-.2,0,0),b=.01),box(.1,.02,.14,mat('#e2513a',.4),(-.2,0,.07),b=.01))])
    part('clouds',*[sph(.12,w,(1.12*math.cos(a)*math.cos(b)+dx,1.12*math.sin(a)*math.cos(b),1.12*math.sin(b)),(1.4,1,.7),n=12) for a,b in ((-1,.6),(-2.2,-.3),(1,.4),(2.4,.1)) for dx in (0,.14)])
@model
def mountains():
    r=random.Random(3)
    for i,(x,y,R,h,c) in enumerate([(-.5,.4,1.1,1.9,'#5c6470'),(.65,.55,.9,1.45,'#6d7682'),(.1,-.1,.75,.9,'#7b8591')]):
        def pk(m,rr,hh,z0,cut=0): 
            o=cyl(rr,hh,m,(x,y,z0+hh/2),r2=0,n=7); 
            for v in o.data.vertices: v.co.x+=r.uniform(-.09,.09)*rr; v.co.y+=r.uniform(-.09,.09)*rr
            for p in o.data.polygons: p.use_smooth=False
            return o
        part(f'peak{i}',pk(mat(c,.9),R,h,-.6)); part(f'snow{i}',pk(mat('#f7fafc',.7),R*.42,h*.42,-.6+h*.6))
    part('ground',cyl(1.9,.16,mat('#4d7a52',.9),(0,0,-.66),n=9)); part('tent',poly([(-.34,0),(.34,0),(0,.46)],.62,mat('#ff7a2b',.6),(.35,-1.05,-.57),(90,0,25)),poly([(-.12,0),(.12,0),(0,.3)],.02,mat('#ffd98a',.4,0,1.5),(.22,-1.34,-.57),(90,0,25)))
    part('trees',*[cyl(.13,.42,mat('#2f5b41',.9),(x,y,-.38),r2=0,n=7) for x,y in ((-1.2,-.7),(-.9,-1.0),(-1.35,-.35),(1.2,-.5),(1.4,-.2),(-.5,-1.3))])
def ibeam(L,m,w=.5,h=.6,t=.09): return poly([(-w/2,-h/2),(w/2,-h/2),(w/2,-h/2+t),(t/2,-h/2+t),(t/2,h/2-t),(w/2,h/2-t),(w/2,h/2),(-w/2,h/2),(-w/2,h/2-t),(-t/2,h/2-t),(-t/2,-h/2+t),(-w/2,-h/2+t)],L,m,rot=(90,0,0),b=.012,seg=1)
@model
def ibeams():
    k=0
    for z,row in enumerate([(-.66,0,.66),(-.33,.33),(0,)]):
        for x in row: part(f'beam{k}',T(ibeam(3.0,mat(['#aab1ba','#98a0aa','#c14a22'][min(k,2) if k==5 else k%2],.35,.95)),(x,(-.1,.05,-.04)[k%3],-.6+z*.62))); k+=1
@model
def coil():
    part('coil',tube_spiral()); part('core',cyl(.4,1.32,mat('#3a3f47',.5,.8),rot=(90,0,0),b=.02)); part('straps',*[box(2.3,.03,.12,mat('#ff6a1f',.5),(0,0,0),b=.005) for _ in ()] or [tor(1.14,.02,mat('#ff6a1f',.5),(0,y,0),(90,0,0)) for y in (-.35,.35)]); part('cradle',box(2.0,1.3,.2,mat('#7a5230',.8),(0,0,-1.25),b=.03),box(.3,1.3,.35,mat('#7a5230',.8),(-.8,0,-1.02),(0,-35,0),b=.03),box(.3,1.3,.35,mat('#7a5230',.8),(.8,0,-1.02),(0,35,0),b=.03))
def tube_spiral():
    m=mat('#c4cad2',.22,1); out=[]
    prof=[]; 
    for i in range(12): r=.45+i*.057; prof+=[(r,.62),(r+.047,.62),(r+.052,.59)]
    prof+=[(1.13,-.62+.03),(1.12,-.62)]+[(1.1-i*.13,-.62) for i in range(6)]
    return lathe(prof,m,72,rot=(90,0,0),angle=25)
@model
def spool():
    w=mat('#d9b27c',.6); part('spool',cyl(.72,.2,w,(0,0,-.95),b=.04),cyl(.72,.2,w,(0,0,.95),b=.04),cyl(.3,1.9,w)); 
    part('thread',lathe([(.3,-.84)]+[(.6+(.02 if i%2 else 0),-.82+i*.041) for i in range(41)]+[(.3,.84)],mat('#2f6fb3',.7),angle=10)); part('needle',cyl(.035,2.5,CHROME(),(1.0,-.2,.1),(0,16,0),r2=.006,n=10),tor(.07,.018,CHROME(),(.64,-.2,-1.14),(90,16,0),n=16,k=6,s=(.6,1,1.8)))
    part('strand',tube([(.55,-.3,.6),(.95,-.6,.2),(.4,-.9,-.5),(.62,-.25,-1.15),(1.1,-.3,-1.3),(1.6,-.5,-1.1)],.018,mat('#2f6fb3',.7),6,smoothk=10)); bt=lathe([(0,0),(.3,0),(.34,.04),(.32,.09),(.22,.06),(0,.06)],mat('#e2563a',.35),32); part('button',T(bt,(-1.0,-.5,-1.05),(8,0,0)),*[cyl(.035,.12,BLACK(),(-1.0+x,-.5+y,-1.0),n=10) for x in (-.07,.07) for y in (-.07,.07)])
def lattice(h,w,m,n):
    o=[box(.05,.05,h,m,(x*w/2,y*w/2,h/2),b=0) for x in (-1,1) for y in (-1,1)]
    for i in range(n):
        z0,z1=h*i/n,h*(i+1)/n
        for s in (-1,1): o.append(tube([(-w/2,s*w/2,z0),(w/2,s*w/2,z1)],.016,m,5)); o.append(tube([(s*w/2,-w/2,z1),(s*w/2,w/2,z0)],.016,m,5))
    return o
@model
def crane():
    y=mat('#f5b21a',.5); part('mast',[T(o,(-.6,0,-1.4)) for o in lattice(2.4,.3,y,8)]); jib=[T(o,(0,0,0),(0,90,0)) for o in lattice(2.5,.2,y,9)]; part('jib',[T(o,(-.5,0,1.15)) for o in jib]); part('counter',[T(o,(-1.5,0,1.15)) for o in [T(k,(0,0,0),(0,90,0)) for k in lattice(1.0,.2,y,3)]],box(.36,.36,.4,mat('#8b8f96',.8),(-1.35,0,1.0),b=.02))
    part('cab',box(.36,.34,.36,mat('#e9edf2',.2),(-.55,-.24,.95),b=.04),box(.4,.4,.14,y,(-.6,0,1.04),b=.02)); part('tower',cyl(.02,.6,y,(-.6,0,1.5)),tube([(-.6,0,1.8),(1.4,0,1.25)],.01,BLACK(),5),tube([(-.6,0,1.8),(-1.3,0,1.25)],.01,BLACK(),5)); part('hook',tube([(1.2,0,1.05),(1.2,0,.0)],.01,BLACK(),5),box(.7,.16,.12,mat('#c14a22',.5,.6),(1.2,0,-.05),b=.01)); part('base',box(.9,.9,.16,mat('#9aa0a8',.9),(-.6,0,-1.45),b=.02))
    c=mat('#cfd4da',.8); part('building',*[box(1.1,.9,.06,c,(.95,.2,-1.45+i*.36),b=.01) for i in range(4)],*[box(.07,.07,.36,c,(.95+x,.2+yy,-1.27+i*.36),b=0) for i in range(3) for x in (-.48,.48) for yy in (-.38,.38)])
@model
def excavator():
    y,d=mat('#f2b01e',.45),mat('#23262b',.7)
    for s in (-1,1): part('track'+str(s),poly([(-.95,-.16),(-.8,-.3),(.8,-.3),(.95,-.16),(.95,.06),(.8,.18),(-.8,.18),(-.95,.06)],.32,d,(0,s*.5,-.75),(90,0,0),b=.03),*[cyl(.11,.36,STEEL(),(x,s*.5,-.82),(90,0,0),n=20) for x in (-.6,-.2,.2,.6)])
    part('body',box(1.5,1.1,.5,y,(-.15,0,-.2),b=.08),box(.55,1.05,.4,d,(-.72,0,.18),b=.06)); part('cab',box(.62,.5,.72,y,(.12,-.28,.36),b=.06),box(.5,.52,.46,mat('#9fd0e0',.08),(.16,-.28,.42),b=.03))
    part('boom',poly([(0,0),(.16,-.14),(.95,.72),(1.7,.52),(1.72,.7),(.92,1.0)],.2,y,(.4,.24,.0),(90,0,0),b=.02)); part('arm',poly([(0,.1),(.14,.02),(.42,-1.0),(.3,-1.05),(-.1,.0)],.16,y,(2.02,.24,.62),(90,0,0),b=.02)); part('bucket',poly([(0,0),(.1,-.1),(.05,-.45),(-.2,-.62),(-.5,-.5),(-.3,-.42),(-.12,-.2)],.55,d,(2.36,.24,-.34),(90,0,0),b=.02)); part('piston',tube([(.7,.24,.1),(1.35,.24,.75)],.05,CHROME(),10),tube([(1.5,.24,.98),(2.1,.24,.78)],.045,CHROME(),10))
@model
def villa():
    w,c,g=mat('#f5f2ec',.7),mat('#8b8d90',.8),mat('#7fb4c4',.05); part('lawn',box(3.4,2.6,.1,mat('#7fa663',.9),(0,0,-.72),b=.03)); part('ground',box(1.9,1.2,.62,w,(.2,.3,-.34),b=.01),box(1.0,.03,.5,g,(.55,-.31,-.36),b=0),box(.5,.03,.5,mat('#8a5a34',.6),(-.4,-.31,-.36),b=0)); part('slab1',box(2.4,1.7,.09,c,(.15,.15,.01),b=.01))
    part('upper',box(1.5,1.05,.6,w,(-.35,.2,.36),b=.01),box(1.2,.03,.44,g,(-.35,-.335,.36),b=0),box(.03,.8,.44,g,(.405,.2,.36),b=0)); part('slab2',box(2.0,1.5,.08,c,(-.3,.1,.7),b=.01)); part('fins',*[box(.04,.1,.6,mat('#a9713e',.6),(-.95+i*.13,-.42,.36),b=0) for i in range(5)])
    part('pool',box(1.3,.6,.06,mat('#4fc0d6',.05),(.6,-.85,-.67),b=.01),box(1.45,.75,.05,c,(.6,-.85,-.68),b=.01)); part('trees',*[ico(.26,mat('#4f8a4a',.9),(x,y,.0),d=2,jit=.2,seed=i) for i,(x,y) in enumerate(((-1.35,-.7),(1.5,.6),(-1.4,.8)))],*[cyl(.03,.6,WOOD(),(x,y,-.4),n=6) for x,y in ((-1.35,-.7),(1.5,.6),(-1.4,.8))])
@model
def chair():
    f=mat('#c9552f',.8); w=mat('#7a4a28',.5)
    part('seat',T(sub(box(1.3,1.2,.28,f,b=0),3),(0,-.05,-.1),(-6,0,0)))
    bk=box(1.25,.26,1.35,f,b=0); part('back',T(sub(bk,3),(0,.6,.55),(-16,0,0)))
    for s in (-1,1): part('arm'+str(s),tube([(s*.72,-.6,.18),(s*.78,0,.3),(s*.74,.62,.34)],.06,w,12,smoothk=6),tube([(s*.7,-.55,.18),(s*.82,-.72,-.85)],lambda t:.055-.02*t,w,10),tube([(s*.72,.58,.34),(s*.8,.9,-.85)],lambda t:.055-.02*t,w,10))
    part('pillow',T(sub(box(.75,.24,.5,mat('#f2dcc0',.9),b=0),3),(0,.32,.25),(-20,0,0)))
@model
def lamp():
    part('base',cyl(.6,.1,mat('#1c1d20',.4),(0,0,-1.6),b=.03)); part('pole',tube([(0,0,-1.6),(0,0,.6),(.1,0,1.3),(.7,0,1.6),(1.2,0,1.25)],.04,GOLD(),12,smoothk=8)); part('shade',lathe([(.62,0),(.5,.28),(.16,.52),(.12,.56),(0,.56)],mat('#e23b2a',.35),loc=(1.2,0,.72))); part('bulb',sph(.2,mat('#ffe2a0',.3,0,4),(1.2,0,.78),n=20))
@model
def keys():
    def key(m): return [tor(.42,.1,m,(0,0,0),(90,0,0)),cyl(.085,1.5,m,(0,0,-1.12),n=20),box(.32,.1,.12,m,(.2,0,-1.62),b=.02),box(.24,.1,.12,m,(.16,0,-1.38),b=.02),box(.2,.1,.1,m,(.14,0,-1.78),b=.02)]
    part('key1',[T(o,(.0,0,0),(0,-18,0)) for o in key(GOLD())]); part('key2',[T(o,(0,.14,0),(0,20,0),.92) for o in key(STEEL())]); part('ring',tor(.4,.035,STEEL(),(0,.05,.42),(0,90,0)))
    h=[poly([(-.42,-.45),(.42,-.45),(.42,.1),(.56,.1),(0,.62),(-.56,.1),(-.42,.1)],.16,mat('#e2513a',.4),rot=(90,0,0),b=.03),box(.2,.18,.32,mat('#fff3df',.5),(0,0,-.28),b=.01)]
    part('fob',[T(o,(1.0,-.05,-.35),(0,-8,0),.9) for o in h],tube([(.1,.05,.66),(.7,0,.6),(1.0,-.05,.2)],.02,STEEL(),6,smoothk=6))
@model
def tower():
    r=random.Random(5); g=mat('#8fb6cf',.08,.4); lit=mat('#ffd27a',.3,0,1.6); part('plaza',box(2.6,2.2,.1,mat('#b9bec5',.9),(0,0,-1.5),b=.02))
    for k,(x,y,w,h) in enumerate([(0,.1,.8,3.0),(-.85,-.2,.55,1.9),(.85,-.15,.6,1.5),(.7,.65,.45,2.2)]):
        part(f'core{k}',box(w,w,h,g,(x,y,-1.45+h/2),b=.02)); n=int(h/.16); part(f'floors{k}',*[box(w+.03,w+.03,.03,mat('#eef1f4',.6),(x,y,-1.45+(i+1)*h/n),b=0) for i in range(n)],*[box(.12,.02,.09,lit,(x+(r.random()-.5)*(w-.16),y-w/2-.005,-1.45+(r.randrange(n)+.5)*h/n),b=0) for _ in range(8)])
    part('spire',cyl(.03,.7,STEEL(),(0,.1,1.9),r2=.005),box(.4,.4,.2,mat('#eef1f4',.6),(0,.1,1.62),b=.02))
@model
def house():
    part('lawn',cyl(1.7,.12,mat('#8cc466',.9),(0,0,-.86),n=48,b=.04)); part('walls',poly([(-.85,-.8),(.85,-.8),(.85,.2),(0,.95),(-.85,.2)],1.3,mat('#fff4e0',.7),rot=(90,0,0)))
    for s in (-1,1): part('roof'+str(s),box(1.32,1.6,.1,mat('#e2563a',.6),(s*.49,0,.6),(0,s*41.4,0),b=.03))
    part('door',box(.36,.06,.62,mat('#2f7d8a',.5),(0,-.66,-.49),b=.02),sph(.03,GOLD(),(.11,-.7,-.48),n=8)); win=mat('#ffe3a0',.3,0,.8)
    part('windows',*[box(.34,.05,.34,mat('#ffffff',.6),(x,-.655,-.25),b=.01) for x in (-.55,.55)],*[box(.27,.06,.27,win,(x,-.66,-.25),b=0) for x in (-.55,.55)],cyl(.16,.06,win,(0,-.65,.42),(90,0,0))); part('chimney',box(.22,.22,.6,mat('#b8432b',.8),(.5,.25,.86),b=.02))
    part('bushes',*[ico(.2,mat('#4f9a4a',.9),(x,y,-.7),d=2,jit=.15,seed=i) for i,(x,y) in enumerate(((-.95,-.85),(-.6,-.95),(.85,-.9),(1.2,-.6),(1.15,.5)))])
def carbody(col):
    b=mat(col,.18,.35); g=mat('#10161d',.05,.3)
    side=[(-1.96,-.3),(-2.02,-.1),(-1.98,.16),(-1.7,.3),(-1.15,.36),(-.55,.38),(.1,.38),(.8,.36),(1.45,.31),(1.85,.2),(2.02,.02),(2.02,-.2),(1.94,-.34),(1.0,-.36),(-1.0,-.36)]
    o=poly(side,1.62,b,rot=(90,0,0),smoothk=3); bev(o,.12,4,30)
    for v in o.data.vertices:
        t=abs(v.co.x)/2.0; v.co.y*=1-.17*t**4
    cab=poly([(-1.35,.3),(-.7,.74),(.15,.8),(.75,.62),(1.25,.3)],1.24,g,rot=(90,0,0),smoothk=4); bev(cab,.1,3,30)
    for v in cab.data.vertices:
        if v.co.z>.5: v.co.y*=.84
    roof=poly([(-.72,.755),(.12,.82),(.55,.72),(.1,.77),(-.6,.71)],1.0,b,rot=(90,0,0),b=.01)
    for wx in (-1.22,1.22):
        c=cyl(.42,2.2,b,(wx,0,-.32),(90,0,0)); cut(o,c)
    return o,cab,roof
def wheel(R=.37,W=.26):
    rim=mat('#d5d9df',.2,1); w=[lathe([(R*.62,-W/2),(R*.92,-W/2),(R,-W*.36),(R,W*.36),(R*.92,W/2),(R*.62,W/2),(R*.62,-W/2)],mat('#15161a',.8),40),lathe([(R*.6,-W*.42),(R*.64,-W*.46),(R*.64,W*.46),(R*.6,W*.42),(R*.58,-W*.4)],rim,40),cyl(R*.16,W*.9,rim,n=20)]
    sp=box(R*.52,R*.12,W*.2,rim,(R*.34,0,W*.3),b=.01); return w+ring(sp,7)
@model
def car(col='#c8102e'):
    o,cab,roof=carbody(col); part('body',o); part('cabin',cab); part('roof',roof)
    for i,(x,y) in enumerate(((-1.22,-.7),(1.22,-.7),(-1.22,.7),(1.22,.7))): part(f'wheel{i}',[T(k,(x,y,-.32),(90 if y<0 else -90,0,0)) for k in wheel()])
    part('lights',*[box(.06,.34,.07,mat('#fff6d8',.2,0,3),(1.9,s*.48,.08),(0,-25,0),b=.02) for s in (-1,1)],box(.05,1.1,.05,mat('#ff2a2a',.3,0,3),(-2.0,0,.08),b=.02)); part('spoiler',box(.26,1.4,.04,mat('#15161a',.3),(-1.78,0,.4),b=.015),*[box(.06,.04,.14,mat('#15161a',.3),(-1.74,s*.5,.32),b=0) for s in (-1,1)])
@model
def evcar():
    car('#f2f6f7'); m=mat('#e9eef0',.3); part('charger',box(.4,.34,1.4,m,(-1.3,1.7,.0),b=.08),box(.26,.02,.34,mat('#1be0b0',.3,0,2),(-1.3,1.525,.35),b=.02)); part('cable',tube([(-1.3,1.5,-.1),(-1.3,1.25,-.55),(-1.5,1.05,-.4),(-1.62,.82,.05)],.03,BLACK(),8,smoothk=8))
@model
def brake():
    R=1.0; rim=mat('#cfd4db',.2,1); part('tyre',lathe([(R*.7,-.3),(R*.95,-.32),(R*1.06,-.24)]and[(.72,-.32),(.98,-.34),(1.08,-.25),(1.08,.25),(.98,.34),(.72,.32),(.72,-.32)],mat('#17181b',.85),64,rot=(90,0,0)))
    part('rim',lathe([(.68,-.3),(.74,-.34),(.74,.34),(.68,.3),(.66,-.28)],rim,64,rot=(90,0,0)),cyl(.17,.22,rim,(0,-.24,0),(90,0,0),b=.03),[T(o,(0,-.26,0),(90,0,0)) for o in ring(poly([(.1,-.05),(.7,-.11),(.7,.11),(.1,.05)],.09,rim,b=.02),5)])
    part('nuts',[T(o,(0,-.37,0),(90,0,0)) for o in ring(cyl(.03,.05,mat('#ff5c00',.4),(.1,0,0),n=6),5)]); part('disc',cyl(.56,.05,STEEL(),(0,.02,0),(90,0,0),n=64),cyl(.24,.12,mat('#555b64',.5,.8),(0,.02,0),(90,0,0)),); part('caliper',poly([(.36*math.cos(t),.36*math.sin(t)) for t in (-.55,-.2,.2,.55)]+[(.66*math.cos(t),.66*math.sin(t)) for t in (.5,.2,-.2,-.5)],.26,mat('#e0201b',.35),(0,.02,0),(90,-40,0),b=.03)); part('hub',cyl(.12,.6,mat('#3a3f47',.4,.9),(0,.3,0),(90,0,0),b=.02))
@model
def tooth():
    e=mat('#fbfbf6',.18); V=[(x,y,z) for z in (0,.75) for y in (-.62,.62) for x in (-.78,.78)]
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=2,use_grid_fill=True)
    for v in bm.verts: v.co=Vector((v.co.x*1.7,v.co.y*1.4,v.co.z*1.15))
    for v in bm.verts:
        if v.co.z>.5: 
            v.co.z+=.16 if abs(v.co.x)>.6 and abs(v.co.y)>.5 else -.14 if abs(v.co.x)<.4 and abs(v.co.y)<.4 else .02
        if v.co.z<-.5: v.co.x*=.86; v.co.y*=.82
    fs=[f for f in bm.faces if f.normal.z<-.9 and abs(f.calc_center_median().x)>.35 and abs(f.calc_center_median().y)>-1 ]
    for sgn in (-1,1):
        g=[f for f in bm.faces if f.normal.z<-.9 and f.calc_center_median().x*sgn>.3]
        for st,(dz,sc,dx) in enumerate([(-.5,.82,.03),(-.5,.7,.0),(-.42,.45,-.05)]):
            r=bmesh.ops.extrude_face_region(bm,geom=g); vs=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.delete(bm,geom=g,context='FACES'); g=[f for f in r['geom'] if isinstance(f,bmesh.types.BMFace)]
            c=sum((v.co for v in vs),Vector())/len(vs)
            for v in vs: v.co=c+(v.co-c)*sc+Vector((sgn*dx,0,dz))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); part('tooth',sub(obj(bm,e,'t'),2))
    part('shine',*[poly([(0,-.16),(.045,-.045),(.16,0),(.045,.045),(0,.16),(-.045,.045),(-.16,0),(-.045,-.045)],.03,mat('#ffd34d',.3,0,1.5),p,(90,0,0),s=s) for p,s in (((1.05,-.4,.75),1.4),((1.3,-.3,.3),.8),((-1.1,-.4,.55),1.0))])
@model
def braces():
    a=[(-1.5+i*.5) for i in range(7)]; 
    for i,x in enumerate(a):
        z=.0; y=.28*(x/1.5)**2*1.6; b=box(.44,.34,.8 if i in (2,3,4) else .66,mat('#fbfaf5',.2),b=0); part(f'tooth{i}',T(sub(b,3),(x*1.05,y,0),(0,0,x*16),(1.3,1.3,1.35)))
    part('wire',tube([(x*1.05,.28*(x/1.5)**2*1.6-.3,0) for x in a],.022,CHROME(),8,smoothk=6)); part('brackets',*[box(.17,.08,.2,CHROME(),(x*1.05,.28*(x/1.5)**2*1.6-.27,0),(0,0,x*16),b=.02) for x in a],*[tor(.1,.02,mat('#2f7bff',.4),(x*1.05,.28*(x/1.5)**2*1.6-.31,0),(90,0,x*16),n=20,k=6) for x in a])
@model
def heart():
    m=mat('#d8323f',.3); v=mat('#b4202f',.35); b=ico(1,m,d=4,flat=False)
    for p in b.data.vertices:
        c=p.co; z=c.z; c.x*=.92-.0*z; k=max(0,-z); c.x*=1-.42*k; c.y*=(.78-.3*k); c.z=z*1.12+(.26*abs(c.x) if z>0 else 0)-(.2 if z>.7 and abs(c.x)<.3 else 0); c.x-=.14*k
    part('heart',b); part('aorta',tube([(-.1,0,.7),(-.08,.05,1.35),(.25,.08,1.62),(.6,.12,1.35),(.66,.14,1.0)],.17,mat('#e8707a',.35),16,smoothk=8),*[cyl(.07,.35,mat('#e8707a',.35),(x,.08,1.75),n=14) for x in (.08,.28,.46)]); part('artery',tube([(.25,-.2,.7),(.2,-.3,1.15),(-.25,-.28,1.35),(-.62,-.2,1.2)],.14,mat('#3f6fb8',.35),16,smoothk=8))
    part('cava',cyl(.13,.75,mat('#3f6fb8',.35),(-.55,.1,1.05))); part('vessels',tube([(.1,-.72,.55),(.18,-.78,.1),(.05,-.66,-.4),(-.1,-.45,-.85)],.035,v,8,smoothk=8),tube([(.18,-.78,.1),(.45,-.62,-.15),(.42,-.5,-.5)],.025,v,8,smoothk=8),tube([(-.2,-.7,.5),(-.45,-.62,.1),(-.4,-.55,-.3)],.028,v,8,smoothk=8))
@model
def dna():
    n=26; a=lambda i:i*.42; f=lambda i,o:(.62*math.cos(a(i)+o),.62*math.sin(a(i)+o),-1.7+i*3.4/(n-1))
    part('strandA',tube([f(i,0) for i in range(n)],.09,mat('#2f7bff',.3),12,smoothk=4)); part('strandB',tube([f(i,PI) for i in range(n)],.09,mat('#ff5a7a',.3),12,smoothk=4)); cs=['#ffc94d','#3fc7a3','#ff8a4d','#8f7bff']
    part('bases',*[tube([f(i,0),(0,0,f(i,0)[2])],.05,mat(cs[i%4],.4),8) for i in range(1,n-1)],*[tube([f(i,PI),(0,0,f(i,0)[2])],.05,mat(cs[(i+2)%4],.4),8) for i in range(1,n-1)])
@model
def capsule():
    def half(m,s): return lathe([(0,1.15*s)]+[(.5*math.sin(t),s*(.65+.5*math.cos(t))) for t in [i*PI/20 for i in range(1,11)]]+[(.5,.02*s),(.45,.02*s),(.43,s*.6),(0,s*.95)],m)
    part('top',T(half(mat('#ff5a4d',.15),1),(0,0,.12),(0,0,0))); part('bottom',T(half(mat('#f7f7f4',.15),-1),(0,0,-.12))); r=random.Random(1); part('beads',*[sph(.07,mat(['#ffc94d','#3fc7a3','#ff8a4d','#ffffff'][i%4],.4),(r.uniform(-.27,.27),r.uniform(-.27,.27),r.uniform(-.55,.6)),n=10) for i in range(46)])
@model
def apothecary():
    part('bottle',lathe([(0,-1.1),(.66,-1.1),(.72,-1.02),(.72,.3),(.6,.55),(.3,.68),(.28,.92),(.34,.95),(.34,1.0),(0,1.0)],mat('#8a4a1c',.08),64)); part('label',cyl(.728,.8,mat('#f4eedc',.8),(0,0,-.42),n=64),box(.02,.02,.02,mat('#3b5a40',.7),(0,-.74,-.2)),box(.5,.02,.05,mat('#3b5a40',.7),(0,-.728,-.2),b=0),box(.34,.02,.03,mat('#3b5a40',.7),(0,-.728,-.36),b=0),box(.06,.02,.24,mat('#3b5a40',.7),(0,-.728,-.62),b=0),box(.24,.02,.06,mat('#3b5a40',.7),(0,-.728,-.62),b=0)); part('dropper',cyl(.36,.34,BLACK(),(0,0,1.16),n=40,b=.03),lathe([(0,0),(.17,0),(.2,.2),(.17,.5),(.08,.62),(0,.64)],mat('#2a2a2c',.7),loc=(0,0,1.32)))
    part('sprig',tube([(1.0,-.2,-1.1),(1.15,-.2,-.3),(1.0,-.1,.5)],.025,mat('#5c7a4a',.7),6,smoothk=6),*[poly([(0,0),(.11,.16),(0,.44),(-.11,.16)],.015,mat('#7da068',.7),(1.08,-.18,-.8+i*.22),(65,0,90 if i%2 else -90),smoothk=4) for i in range(6)]); part('pills',*[cyl(.15,.08,mat('#ffffff',.5),(-1.05+x,-.3+y,-1.06),b=.03,n=24) for x,y in ((0,0),(.32,-.1),(.12,.28))])
@model
def scissors():
    bl=lambda s:[poly([(0,0),(.12,.1),(.16,.5),(.05,1.9),(0,1.95),(-.1,.5),(-.12,.1)],.07,CHROME(),b=.012)]
    def h(s): return [T(o,(0,0,s*.04),(0,0,s*17)) for o in [poly([(-.12,.1),(.12,.1),(.2*s,-.5),(.34*s,-.9),(.18*s,-.95),(.02*s,-.5)],.08,mat('#c9a14a',.25,1),b=.015),tor(.32,.07,mat('#c9a14a',.25,1),(.46*s,-1.2,0),n=36,s=(.85,1.1,1))]+bl(s)]
    part('bladeA',[T(o,rot=(90,0,0)) for o in h(1)]); part('bladeB',[T(o,rot=(90,0,0)) for o in h(-1)]); part('screw',cyl(.09,.24,mat('#c9a14a',.25,1),rot=(90,0,0),b=.02))
    c=mat('#1d1e22',.4); part('comb',box(.3,.08,2.6,c,(1.25,.1,.2),(0,-12,0),b=.03),[T(o,(1.25,.1,.2),(0,-12,0)) for o in [box(.32,.05,.03,c,(.28,0,-1.15+i*.085),b=0) for i in range(28)]])
@model
def barberpole():
    part('glass',cyl(.46,2.0,mat('#fbfaf6',.15),n=64)); st=[]
    for k,c in enumerate(('#d2232a','#1f4fa3','#d2232a','#1f4fa3')):
        bm=bmesh.new(); rows=[]; N=40
        for i in range(N+1):
            z=-1+2*i/N; a=k*PI/2+z*2.6; rows.append([bm.verts.new((.47*math.cos(a+w),.47*math.sin(a+w),z)) for w in (0,.13,.26,.39)])
        for a,b in zip(rows,rows[1:]):
            for j in range(3): bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
        st.append(obj(bm,mat(c,.3),angle=180))
    part('stripes',st); cap=lambda s:lathe([(0,.0),(.6,.0),(.62,.08),(.5,.2),(.56,.28),(.42,.42),(0,.46)],CHROME(),48,loc=(0,0,s*1.0),rot=(0 if s>0 else 180,0,0)); part('capTop',cap(1),sph(.24,CHROME(),(0,0,1.62),n=24)); part('capBottom',cap(-1),sph(.13,CHROME(),(0,0,-1.52),n=20))
@model
def candle():
    part('jar',lathe([(0,-.8),(.62,-.8),(.66,-.74),(.66,.3),(.6,.32),(.58,-.66),(0,-.7)],mat('#e9e2d4',.4),56)); part('wax',cyl(.585,.8,mat('#fff6e3',.4),(0,0,-.3))); part('flame',lathe([(0,0),(.11,.14),(.1,.28),(0,.6)],mat('#ffb13d',.4,0,5),20,loc=(0,0,.22)),cyl(.015,.2,BLACK(),(0,0,.18),n=8))
    part('bamboo',*[o for i,(x,h) in enumerate(((-1.05,2.5),(-1.28,1.9),(-.92,1.6))) for o in [cyl(.1,h,mat('#7fa650',.5),(x,.25+i*.12,-.8+h/2),n=20)]+[tor(.1,.02,mat('#5d7f36',.5),(x,.25+i*.12,-.8+j*.5),n=20,k=6) for j in range(1,int(h/.5)+1)]]); part('stones',ico(1,mat('#3b4144',.5),(1.05,-.1,-.68),(.42,.34,.14),d=4,jit=.01,flat=False),ico(1,mat('#575f61',.5),(1.02,-.1,-.44),(.32,.27,.11),d=4,jit=.01,flat=False),ico(1,mat('#2c3133',.5),(1.06,-.1,-.25),(.22,.19,.09),d=4,jit=.01,flat=False)); part('tray',box(3.4,1.3,.08,mat('#6b4226',.6),(0,.05,-.86),b=.03))
def gem(m,R=.6):
    bm=bmesh.new(); n=8; tb=[bm.verts.new((R*.56*math.cos((i+.5)*PI/4),R*.56*math.sin((i+.5)*PI/4),R*.32)) for i in range(n)]; st=[bm.verts.new((R*.8*math.cos(i*PI/4),R*.8*math.sin(i*PI/4),R*.17)) for i in range(n)]; gi=[bm.verts.new((R*math.cos(i*PI/8),R*math.sin(i*PI/8),0)) for i in range(16)]; pv=[bm.verts.new((R*.52*math.cos((i+.5)*PI/4),R*.52*math.sin((i+.5)*PI/4),-R*.42)) for i in range(n)]; c=bm.verts.new((0,0,-R*.86)); bm.faces.new(tb)
    for i in range(n):
        j=(i+1)%n; g=i*2; bm.faces.new((tb[i-1],st[i],tb[i])); bm.faces.new((tb[i],st[i],st[j])); bm.faces.new((st[i],gi[g],gi[g+1])); bm.faces.new((st[i],gi[g+1],st[j])); bm.faces.new((st[j],gi[g+1],gi[(g+2)%16])); bm.faces.new((gi[g],pv[i],gi[g+1])); bm.faces.new((gi[g+1],pv[i],gi[(g+2)%16])); bm.faces.new((gi[g],pv[i-1],pv[i])); bm.faces.new((pv[i],c,pv[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return obj(bm,m,'gem',smooth=False)
@model
def ring_():
    part('band',lathe([(.95,-.12),(1.03,-.13),(1.08,0),(1.03,.13),(.95,.12),(.93,0),(.95,-.12)],GOLD(),96,rot=(90,0,0),angle=60)); part('stone',T(gem(mat('#eaf6ff',.02,.1),.52),(0,0,1.52))); part('prongs',[T(o,(0,0,1.45)) for o in ring(tube([(.12,0,-.42),(.4,0,-.12),(.5,0,.1),(.46,0,.16)],.035,GOLD(),8,smoothk=5),6)]); part('pave',*[T(gem(mat('#eaf6ff',.02,.1),.085),(1.09*math.sin(t),0,1.09*math.cos(t)),(0,math.degrees(t),0)) for t in [s*(.42+i*.17) for s in (-1,1) for i in range(6)]])
MODELS['ring']=MODELS.pop('ring_')
@model
def diamond(): part('diamond',gem(mat('#dff1ff',.02,.05),1.3)); [part(f'chip{i}',T(gem(mat(c,.02,.05),.34),p,(20*i,30,0))) for i,(p,c) in enumerate((((1.5,0,.6),'#dff1ff'),((-1.45,.2,-.5),'#ffe3f0'),((1.1,-.3,-1.1),'#e4e0ff'),((-1.1,-.4,.9),'#dff1ff')))]
@model
def basket():
    w=mat('#c98f4e',.75); part('basket',lathe([(0,-.9),(.72,-.9),(1.0,-.05),(1.04,.0),(.98,.02),(.7,-.82),(0,-.84)],w,40),*[tor(.74+.052*i,.055,mat(['#b87d3d','#d6a062'][i%2],.8),(0,0,-.84+i*.16),n=44,k=8) for i in range(6)]); part('handle',tube([(-1.0,0,-.05),(-.95,0,.8),(0,0,1.4),(.95,0,.8),(1.0,0,-.05)],.06,w,10,smoothk=8))
    part('apples',*[sph(.27,mat(c,.25),p,(1,1,.92),n=20) for p,c in (((-.45,-.35,.12),'#d2322d'),((.05,-.55,.1),'#d2322d'),((-.2,.35,.18),'#8dc63f'))]); part('oranges',*[sph(.25,mat('#f59a23',.5),p,n=20) for p in ((.45,-.25,.14),(.3,.3,.16))]); part('carrots',*[cyl(.0,.95,mat('#f0772b',.6),(x,.1,.35),(0,a+180,0),r2=.11,n=14) for x,a in ((.62,28),(.45,16))],*[cyl(.05,.35,GREEN(),(x,.1,z),(0,a,0),r2=.12,n=7) for x,z,a in ((.9,.86,28),(.62,.92,16))])
    part('greens',*[ico(.26,mat('#5fae4a',.8),p,d=2,jit=.35,seed=i) for i,p in enumerate(((-.62,.15,.25),(-.05,.05,.32)))]); part('bread',ico(1,mat('#d99a4e',.7),(-.15,.55,.45),(.2,.2,.75),d=3,flat=False,rot=(-14,-18,0)))
@model
def headphones():
    d=mat('#1e2026',.4); a=mat('#5b7cff',.35); part('band',tube([(1.0*math.cos(t),0,.2+1.05*math.sin(t)) for t in [i*PI/20 for i in range(21)]],.09,d,14)); part('cushion',tube([(.9*math.cos(t),0,.2+.95*math.sin(t)) for t in [PI/4+i*PI/40 for i in range(21)]],.11,mat('#2b2e36',.9),12))
    for s in (-1,1): part('cup'+str(s),cyl(.52,.26,d,(s*1.06,0,-.1),(0,90,0),b=.09,n=56,seg=4),cyl(.34,.04,a,(s*1.2,0,-.1),(0,90,0),b=.015)); part('pad'+str(s),tor(.38,.14,mat('#2b2e36',.95),(s*.86,0,-.1),(0,90,0)));
@model
def robot():
    w=mat('#f2f4f7',.25); d=mat('#14161b',.15); g=mat('#5b7cff',.3,0,3); part('head',box(1.2,.95,.9,w,(0,0,.85),b=.26,seg=5),box(.98,.1,.56,d,(0,-.45,.87),b=.05)); part('eyes',*[cyl(.1,.05,g,(x,-.52,.9),(90,0,0),b=.015) for x in (-.24,.24)],tube([(-.12,-.52,.72),(0,-.52,.67),(.12,-.52,.72)],.018,g,6,smoothk=4)); part('antenna',cyl(.03,.3,d,(0,0,1.42)),sph(.09,g,(0,0,1.62),n=16))
    part('body',lathe([(0,-.7),(.42,-.68),(.66,-.3),(.62,.12),(.4,.3),(0,.32)],w,48),cyl(.17,.06,g,(0,-.62,-.12),(90,0,0),b=.02)); 
    for s in (-1,1): part('arm'+str(s),tube([(s*.6,0,.08),(s*.95,-.1,-.2),(s*.9,-.35,-.55)],.12,w,14,smoothk=6),sph(.17,d,(s*.9,-.38,-.62),n=16)); part('ear'+str(s),cyl(.2,.12,d,(s*.64,0,.86),(0,90,0),b=.03))
@model
def gamepad():
    d=mat('#e23b2a',.35); part('body',poly([(-1.35,-.75),(-1.0,-.85),(-.55,-.3),(.55,-.3),(1.0,-.85),(1.35,-.75),(1.3,.2),(.95,.62),(.4,.55),(-.4,.55),(-.95,.62),(-1.3,.2)],.42,d,rot=(65,0,0),b=.13,seg=4,smoothk=4)); k=BLACK(); M=lambda o:T(o,rot=(65,0,0))
    part('sticks',*[M(cyl(.2,.2,k,(x,-.06,.28),b=.04)) for x in (-.45,.45)],*[M(cyl(.24,.04,k,(x,-.06,.4),b=.015)) for x in (-.45,.45)]); part('dpad',M(box(.36,.12,.1,k,(-.86,.26,.24),b=.02)),M(box(.12,.36,.1,k,(-.86,.26,.24),b=.02))); part('buttons',*[M(cyl(.075,.1,mat(c,.3),(.86+x,.26+y,.25),b=.02,n=20)) for x,y,c in ((.17,0,'#ffe14d'),(-.17,0,'#4dc3ff'),(0,.17,'#7ddc6a'),(0,-.17,'#ffffff'))])
@model
def books():
    z=-.9
    for i,(w,h,c,a) in enumerate(((2.0,.34,'#2f5fb3',4),(1.8,.28,'#e2a23a',-7),(1.65,.32,'#c4402f',9))): part(f'book{i}',box(w,1.3,h,mat(c,.5),(0,0,z+h/2),(0,0,a),b=.03),box(w-.04,1.26,h-.1,mat('#fbf5e6',.8),(.05,-.05,z+h/2),(0,0,a),b=.0)); z+=h
    k=mat('#1b1e2b',.7); part('cap',box(1.35,1.35,.06,k,(0,0,z+.42),(0,0,38),b=.02),lathe([(.46,.0),(.44,.36),(0,.36)],k,loc=(0,0,z+.04))); part('tassel',sph(.05,GOLD(),(0,0,z+.47),n=10),tube([(0,0,z+.47),(-.4,-.55,z+.47),(-.58,-.8,z+.36),(-.6,-.82,z-.05)],.02,GOLD(),6,smoothk=5),cyl(.06,.22,GOLD(),(-.6,-.82,z-.14),r2=.03,n=12))
    part('apple',sph(.24,mat('#d2322d',.25),(1.25,-.3,-.68),(1,1,.92),n=24),cyl(.015,.14,WOOD(),(1.25,-.3,-.42),n=6))
@model
def rocket():
    part('body',lathe([(0,1.7),(.16,1.42),(.38,.9),(.47,.3),(.42,-.5),(.3,-.8),(0,-.8)],mat('#f7f5f0',.25),48)); part('nose',lathe([(0,1.72),(.165,1.42),(.32,1.06),(.3,1.06),(0,1.1)],mat('#ff5a3c',.3),48)); part('window',tor(.19,.05,mat('#c9ced6',.2,1),(0,-.45,.45),(90,0,0)),cyl(.18,.05,mat('#3aa7e0',.05),(0,-.44,.45),(90,0,0)))
    part('fins',ring(poly([(.36,-.1),(.95,-.75),(.95,-1.1),(.3,-.72)],.08,mat('#ff5a3c',.3),rot=(90,0,0),b=.02),4)); part('nozzle',lathe([(.2,-.8),(.3,-1.0),(.26,-1.0),(.16,-.82)],mat('#3a3f47',.4,.9))); part('flame',lathe([(0,-1.9),(.1,-1.5),(.2,-1.15),(.16,-.98),(0,-.95)],mat('#ffb02e',.5,0,4))); part('smoke',*[ico(.22,mat('#ffffff',.9),(.32*math.cos(i*1.3),.32*math.sin(i*1.3),-1.95+.05*(i%3)),d=2,jit=.1,seed=i,flat=False) for i in range(7)])
@model
def scales():
    g=GOLD(); part('column',lathe([(0,-1.5),(.72,-1.5),(.74,-1.42),(.5,-1.3),(.16,-1.2),(.09,-1.0),(.09,.9),(.16,1.0),(.09,1.1),(0,1.3)],g,40)); part('beam',tube([(-1.25,0,.86),(-.6,0,1.02),(0,0,.95),(.6,0,1.02),(1.25,0,.86)],.055,g,12,smoothk=8),sph(.13,g,(0,0,1.02),n=20))
    for s,z in ((-1,-.35),(1,-.35)): part('pan'+str(s),lathe([(0,-.2),(.3,-.16),(.52,.0),(.54,.02),(.3,-.12),(0,-.16)],g,40,loc=(s*1.25,0,z)),*[tube([(s*1.25,0,.86),(s*1.25+.5*math.cos(a),.5*math.sin(a),z)],.012,g,5) for a in (.5,2.6,4.7)])
@model
def column():
    m=mat('#efe9dd',.75); N=20; pts=[]; 
    for i in range(N*6): t=2*PI*i/(N*6); pts.append(((.5-.045*abs(math.sin(t*N/2)))*math.cos(t),(.5-.045*abs(math.sin(t*N/2)))*math.sin(t)))
    part('shaft',poly(pts,2.3,m,angle=25)); part('base',box(1.5,1.5,.18,m,(0,0,-1.5),b=.02),lathe([(.68,-1.41),(.72,-1.34),(.66,-1.26),(.56,-1.22),(.6,-1.16),(.5,-1.1),(0,-1.1)],m)); part('capital',lathe([(.5,1.12),(.56,1.2),(.52,1.24),(.72,1.42),(0,1.42)],m),box(1.45,1.3,.14,m,(0,0,1.52),b=.02),*[tube([(sx*(.72+.2*(1-t)*math.cos(t*9)),sy*.62,1.3+.2*(1-t)*math.sin(t*9)) for t in [i/24 for i in range(25)]],.045,m,8) for sx in (-1,1) for sy in (-1,1)])
@model
def coins():
    g=GOLD(); 
    for k,(x,y,n) in enumerate(((-.85,.1,4),(0,.0,7),(.85,-.1,11))): part(f'stack{k}',*[lathe([(0,0),(.4,0),(.42,.03),(.42,.13),(.4,.16),(.36,.13),(0,.13)],g,40,loc=(x+.02*math.sin(i*2),y,-1+i*.165)) for i in range(n)])
    part('sprout',tube([(.85,-.1,.8),(.88,-.1,1.05),(.85,-.1,1.35)],.03,GREEN(),8,smoothk=5),*[poly([(0,0),(.14,.14),(0,.48),(-.14,.14)],.02,mat('#6fc05a',.5),(.85,-.1,z),(60,0,a),smoothk=4) for z,a in ((1.15,60),(1.25,-110),(1.35,170))]); part('coin',*[T(o,(-.55,-.8,-.55),(82,0,20)) for o in (cyl(.44,.1,g,b=.03,n=48),cyl(.32,.12,mat('#c98f2c',.3,1),b=.01,n=48))])
@model
def knot():
    m=mat('#5b7cff',.2,.3); part('knot',tube([((1+.42*math.cos(3*t))*math.cos(2*t),(1+.42*math.cos(3*t))*math.sin(2*t),.5*math.sin(3*t)) for t in [i*2*PI/200 for i in range(200)]],.24,m,18,closed=True))
@model
def gears():
    def gear(r,n,m,t=.3):
        p=[]
        for i in range(n):
            a=2*PI*i/n; w=PI/n
            for da,rr in ((-.95*w,r*.86),(-.55*w,r*.86),(-.38*w,r),(.38*w,r),(.55*w,r*.86)): p.append((rr*math.cos(a+da),rr*math.sin(a+da)))
        o=poly(p,t,m,b=.015); c=cyl(r*.24,t*3,m); return cut(o,c)
    for i,(r,n,c,p) in enumerate(((.95,16,'#ff8a3d',(-.45,0,-.2)),(.6,10,'#7c5cff',(.98,0,.28)),(.46,8,'#24c28a',(-.05,0,1.12)))): part(f'gear{i}',T(gear(r,n,mat(c,.35,.2)),p,(90,8*i,0)))
@model
def server():
    d=mat('#1a1c21',.4,.4); part('rack',box(1.6,1.3,.1,d,(0,0,-1.55),b=.02),box(1.6,1.3,.1,d,(0,0,1.55),b=.02),*[box(.08,.08,3.1,d,(x,y,0),b=.01) for x in (-.76,.76) for y in (-.6,.6)]); r=random.Random(2)
    for i in range(7): z=-1.3+i*.42; part(f'unit{i}',box(1.4,1.15,.34,mat('#33373f' if i%2 else '#292c33',.35,.6),(0,-.04,z),b=.02),*[box(.05,.02,.05,mat(r.choice(['#37e08a','#37e08a','#ffb52e','#4d9bff']),.3,0,3),(-.6+j*.09,-.625,z+.07),b=0) for j in range(5)],*[box(.5,.02,.03,mat('#15171b',.6),(.35,-.625,z-.09+j*.06),b=0) for j in range(4)])
@model
def truck():
    c=mat('#ff5c1a',.3,.1); d=mat('#1c1e23',.5); part('trailer',box(2.7,1.0,1.25,mat('#f3f4f6',.45),(-.65,0,.3),b=.03),*[box(2.72,1.02,.02,mat('#d4d8de',.5),(-.65,0,-.2+i*.17),b=0) for i in range(7)]); part('stripe',box(1.7,1.03,.3,c,(-.65,0,.35),b=0)); part('cab',box(.85,.96,1.05,c,(1.3,0,.1),b=.12,seg=4),box(.1,.84,.42,mat('#9fd0e6',.05),(1.71,0,.32),b=.03),box(.4,.98,.32,mat('#9fd0e6',.05),(1.36,0,.32),b=.03)); part('chassis',box(3.7,.6,.14,d,(-.15,0,-.44),b=.02),box(.1,.9,.2,CHROME(),(1.76,0,-.34),b=.03)); part('lights',*[box(.05,.16,.1,mat('#fff4cc',.2,0,3),(1.74,y,-.12),b=.02) for y in (-.35,.35)])
    for i,x in enumerate((-1.7,-1.15,.55,1.38)): part(f'axle{i}',*[T(o,(x,s*.42,-.56),(90 if s<0 else -90,0,0)) for s in (-1,1) for o in wheel(.27,.2)])
@model
def ship():
    part('hull',poly([(-2.0,-.42),(1.6,-.42),(2.3,.32),(-2.05,.32)],.9,mat('#1f3f73',.4),rot=(90,0,0),b=.06),box(3.6,.92,.16,mat('#b8322a',.5),(-.2,0,-.4),b=.02)); part('deck',box(4.0,.82,.06,mat('#b9bec5',.7),(-.0,0,.33),b=.01)); part('bridge',box(.42,.8,.95,mat('#f6f6f3',.5),(-1.65,0,.8),b=.03),box(.44,.7,.14,mat('#1b2a3a',.1),(-1.64,0,1.12),b=0),cyl(.12,.36,mat('#ff7a2b',.5),(-1.75,0,1.42)))
    r=random.Random(7); cs=['#e2513a','#2f8fb8','#f2b33a','#3f9a6a','#e9e4d8','#7a4fb0']
    for x in range(6): part(f'bay{x}',*[box(.42,.36,.27,mat(r.choice(cs),.5),(-1.15+x*.46,-.2+y*.4,.5+z*.285),b=.012) for y in range(2) for z in range(r.choice((2,3,3)))])
    part('water',cyl(2.7,.06,mat('#2f9ab8',.1),(0,0,-.46),n=72))
@model
def tractor():
    g,d,y=mat('#2f8a3e',.35),mat('#1b1c1f',.8),mat('#f5c02a',.4); part('bonnet',box(1.35,.62,.55,g,(.75,0,.05),b=.08),box(.05,.5,.4,d,(1.43,0,.04),b=.02)); part('cab',box(.9,.9,.12,g,(-.35,0,1.22),b=.04),*[box(.05,.05,.95,d,(x,yy,.72),b=0) for x in (-.72,.02) for yy in (-.38,.38)],box(.72,.74,.62,mat('#a8d8e0',.05),(-.35,0,.85),b=.03),box(.95,.7,.5,g,(-.35,0,.08),b=.05)); part('exhaust',cyl(.05,.75,STEEL(),(.95,.2,.65)))
    def w(R,W): 
        t=[tor(R*.78,R*.24,d,n=40,k=10,s=(1,1,W)),cyl(R*.6,.2,y,b=.03),cyl(R*.18,.3,d,n=16)]; return t+ring(box(.1,.07,.42*W+.1,d,(R*1.0,0,0),(0,0,0),b=0),20)
    for s in (-1,1): part('rear'+str(s),[T(o,(-.55,s*.68,-.15),(90,0,0)) for o in w(.72,1.4)]); part('front'+str(s),[T(o,(1.05,s*.52,-.46),(90,0,0)) for o in w(.4,1.5)])
@model
def sprout():
    part('pot',lathe([(0,-1.2),(.55,-1.2),(.58,-1.14),(.78,-.3),(.84,-.28),(.84,-.1),(.74,-.1),(.7,-.3),(0,-.34)],mat('#c8683a',.8))); part('soil',cyl(.7,.08,mat('#4a2f1d',1),(0,0,-.22))); part('stem',tube([(0,0,-.2),(.05,0,.4),(-.03,0,1.0),(.02,0,1.5)],lambda t:.06-.03*t,mat('#5fae4a',.6),10,smoothk=6))
    def leaf(L,m): 
        o=poly([(0,0),(.2*L,.3*L),(.26*L,.6*L),(0,1.15*L),(-.26*L,.6*L),(-.2*L,.3*L)],.03,m,smoothk=5)
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=2,use_grid_fill=True); 
        for v in bm.verts: v.co.z+=.9*abs(v.co.x)**1.3*.6-.28*v.co.y**2
        bm.to_mesh(o.data); bm.free(); return o
    for i,(z,a,L,t) in enumerate(((.35,20,.85,28),(.65,200,.8,30),(.95,110,.7,38),(1.2,290,.6,45),(1.45,30,.45,60),(1.48,190,.4,65))): part(f'leaf{i}',T(leaf(L,mat(['#4fa345','#6cc058'][i%2],.55)),(0,0,z),(t,0,a)))
@model
def tree():
    part('ground',lathe([(1.5,-1.3),(1.35,-1.15),(0,-1.05)],mat('#6fae55',.95),40)); part('trunk',tube([(0,0,-1.1),(.05,0,-.4),(0,.03,.2)],lambda t:.2-.09*t,mat('#7a5230',.9),10,smoothk=5),tube([(.03,0,-.3),(.35,0,.15)],.06,mat('#7a5230',.9),8)); 
    for i,(x,y,z,r) in enumerate(((0,0,.95,.72),(-.55,.1,.5,.52),(.58,-.05,.55,.55),(.1,-.45,.6,.5),(0,.45,.62,.52),(.1,0,1.45,.42))): part(f'crown{i}',ico(r,mat(['#4f9a4a','#5fb054','#3f8a45'][i%3],.9),(x,y,z),d=2,jit=.16,seed=i))
@model
def solar():
    f=STEEL(); P=lambda o:T(o,(0,0,.25),(38,0,0)); part('panel',P(box(2.9,1.8,.07,mat('#0e2148',.12,.4),b=.02))); part('cells',*[P(box(.43,.4,.02,mat('#1c4fae',.08,.5),(-1.2+i*.48,-.66+j*.44,.045),b=0)) for i in range(6) for j in range(4)]); part('frame',*[P(box(2.98,.06,.12,f,(0,s*.92,0),b=.01)) for s in (-1,1)],*[P(box(.06,1.86,.12,f,(s*1.47,0,0),b=.01)) for s in (-1,1)]); part('stand',tube([(0,0,.2),(0,0,-1.1)],.09,f,14),cyl(.6,.1,mat('#9aa0a8',.8),(0,0,-1.12),b=.03)); part('sun',ico(.36,mat('#ffc22e',.5,0,3),(1.75,.9,1.55),d=3,flat=False),[T(o,(1.75,.9,1.55),(90,0,0)) for o in ring(cyl(.035,.22,mat('#ffc22e',.5,0,3),(0,.6,0),(90,0,0),n=8),10)])
@model
def turbine():
    w=mat('#f4f6f7',.4); part('hill',lathe([(1.5,-1.75),(1.0,-1.5),(0,-1.35)],mat('#7fb65a',.95),40)); part('tower',cyl(.14,2.7,w,(0,.1,-.1),r2=.07)); part('nacelle',sph(.16,w,(0,.05,1.28),(1,1.9,1),n=20)); bl=poly([(-.05,0),(.05,0),(.13,.3),(.05,1.25),(0,1.3),(-.04,.3)],.03,w,rot=(90,0,0),smoothk=3); part('rotor',[T(o,(0,-.3,1.28)) for o in ring(bl,3,(0,1,0))],sph(.12,mat('#ff7a2b',.4),(0,-.32,1.28),n=16))
    part('house',box(.42,.36,.3,mat('#fff4e0',.7),(.8,-.5,-1.32),b=.01),poly([(-.27,0),(.27,0),(0,.24)],.42,mat('#e2563a',.6),(.8,-.5,-1.17),(90,0,0)))
@model
def balloons():
    for i,(x,y,z,c) in enumerate(((-.6,0,.9,'#ff4fa3'),(.55,.1,1.15,'#ffc21f'),(0,-.25,1.6,'#5b7cff'),(-.05,.45,.75,'#24c2a0'),(-.95,.35,1.5,'#ff7a3d'))): part(f'balloon{i}',lathe([(0,-.58),(.05,-.54),(.03,-.5),(.22,-.3),(.44,.05),(.42,.32),(.24,.54),(0,.6)],mat(c,.12),36,loc=(x,y,z)),tube([(x,y,z-.56),(x*.6+.08,y*.6,-.1),(0,0,-.55)],.01,mat('#8a8a8a',.6),5,smoothk=6))
    part('gift',box(.95,.95,.75,mat('#7c4dff',.4),(0,0,-1.0),b=.03),box(1.05,1.05,.2,mat('#6a3df0',.4),(0,0,-.62),b=.03)); part('ribbon',box(.18,1.07,.98,mat('#ffd84d',.35),(0,0,-.98+.07),b=.01),box(1.07,.18,.98,mat('#ffd84d',.35),(0,0,-.98+.07),b=.01),*[T(tor(.2,.05,mat('#ffd84d',.35),n=28,k=8,s=(1.2,.7,1)),(s*.2,0,-.4),(90,s*-25,0)) for s in (-1,1)])
@model
def camera():
    b=mat('#1b1c20',.55); part('body',box(2.1,.75,1.25,b,b=.12,seg=4),box(2.12,.77,.55,mat('#6a3b22',.85),(0,0,-.08),b=.1)); part('top',box(.72,.6,.3,mat('#c9ced6',.3,.9),(0,0,.74),b=.08),cyl(.2,.16,STEEL(),(.72,0,.7),b=.03),cyl(.09,.12,mat('#e2341d',.4),(-.75,-.05,.7),b=.02),box(1.9,.7,.08,mat('#c9ced6',.3,.9),(0,0,.62),b=.03)); 
    L=lambda r1,r2,h,m,y:cyl(r1,h,m,(0,y,-.02),(90,0,0),n=64,b=.02); part('barrel',L(.62,.62,.35,b,-.5)); part('focus',L(.58,.58,.3,mat('#2c2e34',.8),-.8),*[box(.03,.28,.05,b,(.585*math.cos(a),-.8,-.02+.585*math.sin(a)),(0,-math.degrees(a),0),b=0) for a in [i*2*PI/36 for i in range(36)]]); part('rim',tor(.52,.05,STEEL(),(0,-.98,-.02),(90,0,0))); part('glass',lathe([(0,.16),(.3,.1),(.47,0),(0,0)],mat('#27356b',.02,.4),48,loc=(0,-.93,-.02),rot=(90,0,0))); part('flash',box(.34,.04,.18,mat('#f4f7ff',.2,0,.6),(-.72,-.38,.42),b=.02))
@model
def turntable():
    part('plinth',box(2.6,2.0,.3,mat('#8a5a34',.5),b=.05),*[cyl(.14,.16,BLACK(),(x,y,-.22),b=.02) for x in (-1.05,1.05) for y in (-.75,.75)]); part('platter',cyl(.86,.1,STEEL(),(-.3,0,.2),n=72,b=.02)); part('record',lathe([(0,.0),(.03,.0),(.3,.0)]+[(.32+i*.02,.012 if i%2 else 0) for i in range(24)]+[(.82,-.02),(0,-.02)],BLACK(),80,loc=(-.3,0,.28),angle=12)); part('label',cyl(.27,.012,mat('#ff5a3c',.6),(-.3,0,.29),n=40),cyl(.02,.1,STEEL(),(-.3,0,.32),n=10)); part('arm',cyl(.17,.2,STEEL(),(.95,.6,.24),b=.03),tube([(.95,.6,.38),(.92,.1,.38),(.55,-.42,.34),(.3,-.5,.32)],.03,CHROME(),10,smoothk=6),box(.2,.12,.08,BLACK(),(.25,-.52,.32),(0,0,20),b=.02),cyl(.1,.2,BLACK(),(.96,.82,.38),(90,0,0),b=.02)); part('knobs',*[cyl(.09,.1,GOLD(),(.95,-.55-i*.25,.2),b=.02) for i in range(2)])
@model
def mic():
    g=mat('#b9bec6',.3,1); part('grille',lathe([(0,.62)]+[(.52*math.sin(t),.62*math.cos(t)*1) for t in [i*PI/24 for i in range(1,16)]]+[(.46,-.42),(0,-.42)],g,40,loc=(0,0,1.1)),*[tor(.525*math.sin(t),.014,mat('#7a808a',.3,1),(0,0,1.1+.62*math.cos(t)),n=40,k=6) for t in [i*PI/24 for i in range(2,15)]],*[T(tor(.6,.012,mat('#7a808a',.3,1),n=40,k=5,s=(.88,1.04,1)),(0,0,1.1),(90,0,a)) for a in range(0,180,20)]); part('ring',cyl(.5,.16,mat('#d18cff',.3,.3),(0,0,.62),b=.03,n=56)); part('body',lathe([(0,-1.5),(.2,-1.5),(.22,-1.45),(.42,.5),(.44,.55),(0,.55)],mat('#17181c',.35),48)); part('switch',box(.12,.06,.3,STEEL(),(0,-.34,-.1),(-6,0,0),b=.02))
@model
def guitar():
    o=poly([(0,-1.35),(.55,-1.25),(.78,-.85),(.62,-.4),(.5,-.15),(.6,.2),(.45,.52),(0,.6),(-.45,.52),(-.6,.2),(-.5,-.15),(-.62,-.4),(-.78,-.85),(-.55,-1.25)],.34,mat('#c9762c',.25),rot=(90,0,0),b=.05,smoothk=5); part('body',o); part('hole',cyl(.24,.03,mat('#1b0f08',.8),(0,-.175,-.05),(90,0,0)),tor(.27,.025,mat('#f2dcb0',.5),(0,-.18,-.05),(90,0,0))); part('neck',box(.2,.12,1.8,mat('#5a3218',.5),(0,-.16,1.2),b=.03),*[box(.2,.02,.018,STEEL(),(0,-.225,.55+i*.16),b=0) for i in range(10)]); part('head',poly([(-.13,0),(.13,0),(.2,.5),(-.2,.5)],.1,mat('#5a3218',.5),(0,-.14,2.08),(90,0,0),b=.02),*[sph(.05,STEEL(),(s*.23,-.14,2.2+i*.13),n=10) for s in (-1,1) for i in range(3)]); part('bridge',box(.5,.06,.1,mat('#3a1f10',.5),(0,-.19,-.72),b=.02)); part('strings',*[tube([(-.06+i*.024,-.235,-.72),(-.06+i*.024,-.245,2.1)],.005,STEEL(),4) for i in range(6)])
@model
def dog():
    c=mat('#e0a25a',.8); w=mat('#fff2dc',.8); k=mat('#1c1512',.4); part('body',T(sub(box(1.5,.85,.85,c,b=0),3),(0,0,-.1),s=(1.15,1.15,1.15))); part('head',T(sub(box(.95,.9,.85,c,b=0),3),(-.95,0,.72),s=1.12),T(sub(box(.55,.5,.4,w,b=0),3),(-1.42,0,.56),s=1.12)); part('face',sph(.11,k,(-1.74,0,.68),(.8,1.2,.8),n=16),*[sph(.075,k,(-1.36,s*.25,.9),n=14) for s in (-1,1)],*[sph(.022,mat('#ffffff',.2),(-1.425,s*.24,.93),n=8) for s in (-1,1)])
    part('ears',*[T(sub(box(.32,.14,.6,mat('#a86a30',.8),b=0),3),(-.82,s*.5,.72),(s*14,0,0),1.15) for s in (-1,1)]); part('legs',*[cyl(.17,.75,c,(x,y,-.72),b=.05,n=24) for x in (-.52,.52) for y in (-.26,.26)],*[sph(.2,w,(x-.05,y,-1.06),(1.2,1,.6),n=16) for x in (-.52,.52) for y in (-.26,.26)]); part('tail',tube([(.8,0,.1),(1.12,0,.4),(1.12,0,.78)],lambda t:.12-.06*t,c,12,smoothk=6)); part('collar',tor(.4,.06,mat('#e23b2a',.4),(-.66,0,.32),(0,-38,0),n=36),cyl(.11,.03,GOLD(),(-.98,0,.08),(0,60,0),n=20)); part('tongue',T(sub(box(.16,.16,.05,mat('#ff7a8a',.5),b=0),2),(-1.66,0,.38),(0,-30,0),1.3))
@model
def bone():
    w=mat('#fff6e6',.45); part('bone',cyl(.24,1.7,w,rot=(0,90,0),b=.04),*[sph(.36,w,(x*.92,0,z*.26),n=28) for x in (-1,1) for z in (-1,1)]); part('bowl',lathe([(0,-1.25),(1.0,-1.25),(.86,-.62),(.8,-.6),(.72,-.7),(.5,-1.0),(0,-1.02)],mat('#ff5fa2',.35)))
@model
def drop():
    part('drop',lathe([(0,1.35),(.06,1.2),(.24,.78),(.5,.25),(.68,-.2),(.7,-.5),(.55,-.86),(.28,-1.05),(0,-1.1)],mat('#3aa7d8',.03,.1),56,angle=180)); [part(f'ripple{i}',tor(r,.05*(1-i*.2),mat('#7fd0ea',.05,.1),(0,0,-1.3),n=72,k=8,s=(1,1,.5))) for i,r in enumerate((.55,.95,1.35,1.75))]; part('mini',*[lathe([(0,.3),(.1,.05),(.15,-.1),(0,-.24)],mat('#3aa7d8',.03,.1),24,loc=p,angle=180) for p in ((.95,.1,.2),(-.85,.2,.55),(-1.05,-.2,-.35))])
@model
def football():
    phi=(1+5**.5)/2; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); V=[v.co.normalized() for v in bm.verts]; bm.free()
    part('ball',sph(1.0,mat('#f7f7f4',.4),n=56)); P=[]
    for v in V: o=cyl(.36,.03,mat('#17181b',.4),n=5,b=.01); [setattr(p,'co',p.co) for p in o.data.vertices]; o.data.transform(v.to_track_quat('Z','Y').to_matrix().to_4x4()); o.data.transform(Matrix.Translation(v*.945)); P.append(o)
    part('patches',P)
@model
def racket():
    g=mat('#2fbf8f',.3,.3); part('frame',tube([(.72*math.cos(t),0,.75+.95*math.sin(t)) for t in [i*2*PI/60 for i in range(60)]],.06,g,12,closed=True),tube([(-.3,0,-.1),(0,0,-.62)],.05,g,10),tube([(.3,0,-.1),(0,0,-.62)],.05,g,10)); st=mat('#f7f7f0',.5); part('strings',*[tube([(x,0,.75-.95*math.sqrt(1-(x/.72)**2)),(x,0,.75+.95*math.sqrt(1-(x/.72)**2))],.008,st,4) for x in [i*.1 for i in range(-6,7)]],*[tube([(-.72*math.sqrt(1-((z)/.95)**2),0,.75+z),(.72*math.sqrt(1-((z)/.95)**2),0,.75+z)],.008,st,4) for z in [i*.1 for i in range(-8,9)]]); part('grip',cyl(.085,1.25,mat('#1b1c20',.9),(0,0,-1.2),b=.03),*[tor(.087,.014,mat('#33353b',.9),(0,0,-1.7+i*.12),(8,0,0),n=20,k=6) for i in range(9)]); part('ball',sph(.3,mat('#d9f03a',.9),(1.05,-.35,-.8),n=32),tube([(1.05+.305*math.cos(t),-.35+.305*math.sin(t)*math.cos(.9*math.sin(2*t)),-.8+.305*math.sin(.6*math.sin(2*t))) for t in [i*2*PI/60 for i in range(60)]],.014,mat('#ffffff',.8),6,closed=True))
@model
def trophy():
    g=GOLD(); part('cup',lathe([(0,-.15),(.16,-.12),(.55,.2),(.72,.75),(.76,1.2),(.8,1.24),(.74,1.26),(.68,.8),(.5,.3),(0,.05)],g,56)); part('handles',*[tube([(s*.7,0,1.0),(s*1.15,0,1.05),(s*1.1,0,.5),(s*.55,0,.25)],.06,g,12,smoothk=8) for s in (-1,1)]); part('stem',lathe([(0,-.7),(.4,-.7),(.36,-.6),(.12,-.45),(.09,-.3),(.16,-.18),(0,-.12)],g,40)); part('base',box(1.1,1.1,.5,mat('#1b1c20',.35),(0,0,-.98),b=.04),box(.6,.03,.22,g,(0,-.56,-.98),b=.01)); part('star',poly([((.3 if i%2==0 else .125)*math.sin(i*PI/5),(.3 if i%2==0 else .125)*math.cos(i*PI/5)) for i in range(10)],.08,mat('#fff3c0',.3,1),(0,-.7,.68),(80,0,0),b=.015))
@model
def spray():
    part('bottle',lathe([(0,-1.3),(.56,-1.3),(.62,-1.22),(.62,-.2),(.5,.2),(.24,.46),(.22,.6),(0,.6)],mat('#3fb4ea',.12),48)); part('label',cyl(.627,.6,mat('#ffffff',.5),(0,0,-.75),n=56),cyl(.63,.14,mat('#ffd23f',.5),(0,0,-.75),n=56)); part('trigger',cyl(.27,.2,mat('#ffffff',.35),(0,0,.66),b=.03),box(.85,.3,.34,mat('#ffffff',.35),(-.14,0,.95),b=.09),cyl(.09,.16,mat('#ff5a3c',.4),(-.62,0,.98),(0,90,0),b=.02),poly([(0,0),(.12,0),(.05,-.3),(-.12,-.52),(-.2,-.48),(-.06,-.26)],.16,mat('#ff5a3c',.4),(-.28,0,.82),(90,0,0),b=.02)); part('bubbles',*[sph(r,mat('#dff5ff',.02,.2),p,n=20) for r,p in ((.24,(-1.2,0,1.2)),(.14,(-1.5,.1,.85)),(.17,(-1.05,-.2,1.65)),(.09,(-1.65,0,1.35)),(.11,(-1.35,-.1,1.6)))])
@model
def toolbox():
    r=mat('#e2341d',.35); part('box',box(2.2,1.0,.8,r,(0,0,-.6),b=.05),box(2.22,1.02,.06,mat('#1b1c20',.4),(0,0,-.3),b=.0),*[box(.2,.05,.24,STEEL(),(x,-.52,-.32),b=.02) for x in (-.65,.65)]); part('handle',tube([(-.8,0,-.2),(-.8,0,.45),(.8,0,.45),(.8,0,-.2)],.045,STEEL(),10),cyl(.08,1.2,mat('#1b1c20',.8),(0,0,.45),(0,90,0),b=.02)); part('hammer',cyl(.06,1.5,WOOD(),(-.4,.25,.45),(0,-14,0),n=16),box(.62,.2,.2,STEEL(),(-.6,.25,1.22),(0,-14,0),b=.04)); part('wrench',box(.16,.07,1.3,CHROME(),(.35,-.2,.4),(0,12,0),b=.03),cut(cyl(.24,.09,CHROME(),(.52,-.2,1.12),(90,0,0),n=32),box(.2,.4,.3,CHROME(),(.56,-.2,1.28),(0,12,0),b=0))); part('driver',cyl(.09,.5,mat('#ffc21f',.4),(.85,.15,.75),(0,20,0),n=8,b=.02),cyl(.03,.8,STEEL(),(.65,.15,.2),(0,20,0),n=10))
@model
def desk():
    w=mat('#d9ab74',.55); d=mat('#22242a',.4); part('desk',box(2.8,1.3,.09,w,(0,0,-.1),b=.03),*[tube([(x,y,-.14),(x*1.06,y*1.1,-1.3)],.045,d,8) for x in (-1.2,1.2) for y in (-.5,.5)]); part('laptop',box(1.0,.68,.05,mat('#c9ced6',.3,.9),(-.2,-.12,-.03),b=.015),box(1.0,.04,.66,mat('#c9ced6',.3,.9),(-.2,.28,.3),(-14,0,0),b=.015),box(.92,.02,.57,mat('#5b7cff',.3,0,.9),(-.2,.255,.3),(-14,0,0),b=0)); part('lamp',cyl(.17,.04,d,(.95,.3,-.03),b=.01),tube([(.95,.3,-.03),(1.1,.3,.45),(.75,.2,.85)],.025,d,8),cyl(.2,.2,mat('#ffc21f',.4),(.68,.17,.82),(0,24,0),r2=.08)); part('mug',lathe([(0,-.05),(.11,-.05),(.12,.17),(.1,.17),(.09,.0),(0,.0)],mat('#ff5a3c',.4),24,loc=(.5,-.35,0)),tor(.06,.018,mat('#ff5a3c',.4),(.64,-.35,.06),(90,0,0),n=16,k=6)); part('plant',lathe([(0,-.05),(.13,-.05),(.17,.2),(0,.2)],mat('#f4efe6',.6),24,loc=(-1.1,.3,0)),*[ico(.15,mat('#4f9a4a',.8),(-1.1+x,.3+y,.34+z),d=1,jit=.3,seed=i) for i,(x,y,z) in enumerate(((0,0,.1),(.1,.05,0),(-.1,-.04,.02),(0,.1,-.02)))])
@model
def hive():
    r=random.Random(3); cs=['#9fb4ff','#5eead4','#dfe6ff','#7a90e8']; k=0
    for q in range(-2,3):
        for s in range(-2,3):
            if abs(q+s)>2: continue
            h=.25+r.random()*.9; part(f'cell{k}',cyl(.4,h,mat(cs[k%4],.3,.1),(.72*(q+s/2),.62*s,h/2-.6),(0,0,30),n=6,b=.03)); k+=1
@model
def bed():
    f=mat('#e6d3b8',.8); part('frame',box(1.7,2.2,.25,mat('#8a5a34',.6),(0,0,-.5),b=.04),box(1.75,.14,1.1,mat('#8a5a34',.6),(0,1.1,-.1),b=.06)); part('mattress',T(sub(box(1.55,2.0,.36,mat('#ffffff',.9),b=0),2),(0,0,-.2),s=(1.08,1.06,1.2))); part('duvet',T(sub(box(1.6,1.35,.28,mat('#3f8f9f',.9),b=0),2),(0,-.35,-.04),s=(1.12,1.1,1.2))); part('pillows',*[T(sub(box(.65,.42,.22,mat('#fdf6ea',.95),b=0),3),(x,.72,.12),(14,0,0),1.2) for x in (-.4,.4)]); part('table',cyl(.3,.06,WOOD(),(1.25,.8,-.12),b=.01),cyl(.04,.5,WOOD(),(1.25,.8,-.38)),lathe([(.2,0),(.13,.26),(0,.26)],mat('#ffe2a0',.5,0,2),loc=(1.25,.8,.14)),cyl(.02,.26,GOLD(),(1.25,.8,.03)))
@model
def warehouse():
    b=mat('#2f62c9',.5,.4); o=mat('#ff8a1f',.5,.3); r=random.Random(9); cs=['#d8a868','#c6904f','#e6c08a','#9fb7cc']
    for k,y in enumerate((-.75,.75)): part(f'rack{k}',*[box(.07,.07,2.2,b,(x,y+d,0),b=0) for x in (-1.6,-.53,.53,1.6) for d in (-.3,.3)],*[box(3.3,.06,.08,o,(0,y+d,z),b=0) for z in (-.75,0,.75) for d in (-.3,.3)]); part(f'goods{k}',*[box(.42,.46,.34+r.random()*.16,mat(r.choice(cs),.8),(-1.33+i*.53+(.02*r.random()),y,z+.24),b=.015) for z in (-.75,0,.75) for i in range(6) if r.random()>.14])
    part('floor',box(4.0,2.8,.08,mat('#c9cdd3',.9),(0,0,-1.14),b=.02),box(3.4,.05,.09,mat('#ffd23f',.8),(0,-.2,-1.13),b=0),box(3.4,.05,.09,mat('#ffd23f',.8),(0,.2,-1.13),b=0))
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); names=sys.argv[2:] or list(MODELS)
    for n in names:
        reset()
        try: MODELS[n](); export(os.path.join(out,n+'.glb'))
        except Exception as e:
            import traceback; print('FAIL',n,repr(e)); traceback.print_exc()
    print('models',len(names))
