# Video 3: the pinball table. The playfield is a screen showing websites; the ball hits a bumper on every kick and a wall, sling or flipper on every bass note.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rig import *
KT,HAT,TK,VO=E['kick'],E['hat'],E['tick'],E['voice'];BA=[a for a,_ in E['bass']];SY=[a for a,_ in E['synth']]
P=json.load(open(H+'ball.json'));W,HT,BR,r=.9,2.833,.165,.08;BUMP=[(-.60,1.96),(.60,1.96),(.60,1.06),(-.60,1.06)]
hits=lambda k,i=None:[p[0] for p in P if p[2]==k and (i is None or p[3]==i)]
wb=world(H+'a/studio.hdr',.5)
blk=mat('blk','#0E0F13',.25,.3,**{'Coat Weight':.8});chrome=mat('chrome','#E8EAEE',.06,1);wh=mat('wh','#F3F1EC',.25,0,**{'Coat Weight':.6});red=mat('red','#E0161E',.25,0,**{'Coat Weight':1.0});rub=mat('rub','#101012',.6);gold=mat('gold','#D9A441',.2,1)
rbox(40,40,.1,mat('fl','#0B0A14',.5),(0,1.4,-1.1),.01)
# playfield + score display share one picture
SM=mat('scr','#000000',.18,0,'#ffffff',**{'Specular IOR Level':.10});n_=SM.node_tree;si=n_.nodes.new('ShaderNodeTexImage');n_.links.new(si.outputs[0],B(SM)['Emission Color']);B(SM)['Emission Strength'].default_value=1
def quad(v,uv,par=None):
    me=bpy.data.meshes.new('q');me.from_pydata(v,[],[(0,1,2,3)]);u=me.uv_layers.new();[setattr(u.data[i],'uv',c) for i,c in enumerate(uv)];return add('q',me,SM,par=par)
c=1-220/1920;quad([(-W,0,0),(W,0,0),(W,HT,0),(-W,HT,0)],[(0,0),(1,0),(1,c),(0,c)])
bb=empty((0,HT+.10,.10));bb.rotation_euler=(math.radians(48),0,0);rbox(2.08,.52,.10,blk,(0,.24,-.104),.03,bb,corner=.06);quad([(-W,.05,.0),(W,.05,.0),(W,.05+.3667,.0),(-W,.05+.3667,.0)],[(0,c),(1,c),(1,1),(0,1)],bb)
def scr(t):
    p=f'{H}pin-frames/{int(round(t*30)):04d}.jpg'
    if os.path.exists(p):
        o=si.image;si.image=bpy.data.images.load(p)
        if o:bpy.data.images.remove(o)
each(scr)
# cabinet, chrome rails and light strips in the side walls
rbox(2.16,HT+.5,.5,blk,(0,HT/2-.10,-.52),.03,corner=.08)
SG=[]
for s in(-1,1):
    rbox(.10,HT+.42,.17,blk,(s*(W+.055),HT/2-.10,0),.012);rbox(.035,HT+.42,.03,chrome,(s*(W+.055),HT/2-.10,.17),.012);M=mat(f'st{s}','#120608',.3,0,'#FF2E63');rbox(.012,HT-.1,.055,M,(s*(W+.002),HT/2,.035),.004);SG.append(M)
rbox(2*W+.2,.10,.17,blk,(0,HT+.055,0),.012);rbox(2*W+.2,.035,.03,chrome,(0,HT+.055,.17),.012);TM=mat('stt','#120608',.3,0,'#FF2E63');rbox(2*W-.1,.012,.055,TM,(0,HT+.002,.035),.004)
NEON=[(0,'#FF2E63'),(3,'#FF9F1C'),(8,'#2EE6A8'),(13,'#FF4D8D'),(18,'#4D7CFF'),(23,'#FF3B1F'),(25,'#FFD23F'),(29,'#2EE6A8'),(33,'#4D7CFF'),(35,'#7A3BFF')]
def neon(t):j=max(i for i,c in enumerate(NEON) if i==0 or t>=q(c[0])-.03);return NEON[j][1]
def strips(t):
    c=lin(neon(t))
    for i,M in enumerate(SG):p=B(M);p['Emission Color'].default_value=c;p['Emission Strength'].default_value=.6+3.2*flash(t,BA,5)+5*flash(t,hits('w',i),7)
    p=B(TM);p['Emission Color'].default_value=c;p['Emission Strength'].default_value=.6+3.2*flash(t,BA,5)+5*flash(t,hits('t'),7)
each(strips)
# hats: rows of lamps on top of the side walls
for i in range(15):
    for s in(-1,1):
        M=mat(f'la{i}{s}','#3A2A18',.25,0,'#FFC46B',**{'Coat Weight':1.0});y=.14+i*.185;lathe([(.0001,.030)]+[(.026*math.sin(a/6*1.571),.030*math.cos(a/6*1.571)) for a in range(1,7)],M,(s*(W+.095),y,.165),20);lathe([(.026,0),(.034,0),(.034,.008),(.026,.010)],chrome,(s*(W+.095),y,.165),20)
        def lt(t,M=M,i=i,s=s):
            n=sum(1 for a in HAT if a<=t+.017);m=sum(1 for a in TK if a<=t+.017);B(M)['Emission Strength'].default_value=.10+(7*flash(t,HAT,8) if (i+n)%3==0 else 0)+(5*flash(t,TK,10) if (i+m)%5==0 else 0)
        each(lt)
# bumpers: kick
IC=['#FFC94A','#2EE6A8','#4D7CFF','#FF4D8D']
for i,(x,y) in enumerate(BUMP):
    A=hits('b',i);e=empty((x,y,0));lathe([(BR-.035,0),(BR,.0),(BR+.004,.012),(BR+.004,.045),(BR-.004,.058),(BR-.03,.062)],rub,par=e);G=mat(f'bg{i}',IC[i],.18,0,IC[i],**{'Coat Weight':1.0});lathe([(BR-.045,.05),(BR-.040,.06),(BR-.040,.165),(BR-.045,.17)],G,par=e)
    ring=empty((0,0,0),e);lathe([(BR+.012,.0),(BR+.030,.0),(BR+.036,.006),(BR+.030,.014),(BR+.006,.016)],chrome,par=ring);anim(ring,'location',lambda t,A=A:(0,0,.105-.075*press(t,A,.03,.04,.16)))
    cp=empty((0,0,0),e);lathe([(.0001,.225),(BR-.03,.215),(BR-.002,.196),(BR+.006,.182),(BR-.002,.172),(.0001,.172)],red if i%2==0 else wh,par=cp);lathe([(BR-.052,.2205),(BR-.042,.2215),(BR-.034,.217)],chrome,par=cp);label(['10','50','100','500'][i],.13 if i else .16,wh if i%2==0 else red,(0,0,.2235),'arch',par=cp,ex=.004);anim(cp,'scale',lambda t,A=A:(1+.10*press(t,A,.02,.03,.16),)*2+(1-.18*press(t,A,.02,.03,.16),))
    each(lambda t,G=G,A=A:B(G)['Emission Strength'].__setattr__('default_value',.35+9*flash(t,A,6)+.5*flash(t,KT,9)))
    l=bpy.data.lights.new('b','POINT');l.color=lin(IC[i])[:3];l.shadow_soft_size=.1;add('b',l,None,(x,y,.42));each(lambda t,l=l,A=A:setattr(l,'energy',16*flash(t,A,6)))
# flippers and slings: bass
for s in(-1,1):
    i=(s+1)//2;A=hits('f',i);e=empty((s*.47,.30,.0));me_=[];n=10;R1,R2,LN=.058,.034,.30
    v=[(R1*math.cos(a),R1*math.sin(a)) for a in [math.pi/2+k*math.pi/n for k in range(n+1)]]+[(LN+R2*math.cos(a),R2*math.sin(a)) for a in [-math.pi/2+k*math.pi/n for k in range(n+1)]]
    for M,g,z0,z1 in((wh,0,.03,.12),(red,.012,.05,.10)):
        import bmesh
        b=bmesh.new();vs=[b.verts.new(((px*(1+g*2))*(-s),py*(1+g*12 if g else 1),z0)) for px,py in v];f=b.faces.new(vs);x=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,verts=[u for u in x['geom'] if isinstance(u,bmesh.types.BMVert)],vec=(0,0,z1-z0));bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('fl');b.to_mesh(me);o=add('fl',me,M,par=e);m=o.modifiers.new('b','BEVEL');m.width=.006;m.segments=3;m.limit_method='ANGLE';smooth(o)
    cylz=lathe([(.0001,.135),(.028,.135),(.032,.128),(.032,.12)],chrome,par=e);O=[a for a in BA if a not in A]
    anim(e,'rotation_euler',lambda t,s=s,A=A,O=O:(0,0,s*math.radians(24-52*max(press(t,A,.05,.05,.16),.45*press(t,O,.05,.03,.14)))))
    # sling
    pts=[(s*.78,.74),(s*.50,.42),(s*.78,.50)];SA=hits('s',i);G=mat(f'sl{s}','#FF2E63',.2,0,'#FF2E63',**{'Coat Weight':1.0});b=bmesh.new();vs=[b.verts.new((px,py,.10)) for px,py in pts];f=b.faces.new(vs);x=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,verts=[u for u in x['geom'] if isinstance(u,bmesh.types.BMVert)],vec=(0,0,.02));bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('sl');b.to_mesh(me);o=add('sl',me,G);m=o.modifiers.new('b','BEVEL');m.width=.008;m.segments=3;smooth(o)
    for px,py in pts:lathe([(.0001,.16),(.018,.16),(.022,.15),(.022,0)],chrome,(px,py,0),24)
    each(lambda t,G=G,SA=SA:(B(G)['Emission Strength'].__setattr__('default_value',.3+1.2*flash(t,BA,6)+7*flash(t,SA,6)),B(G)['Emission Color'].__setattr__('default_value',lin(neon(t))),B(G)['Base Color'].__setattr__('default_value',lin(neon(t)))))
# voice: drop targets along both walls
for k in range(8):
    s=-1 if k%2 else 1;y=1.30+(k//2)*.135;A=VO[k::8];M=mat(f'dt{k}','#F3F1EC',.3,0,'#FFFFFF');o=rbox(.028,.10,.12,M,(s*(W-.03),y,0),.006);rbox(.030,.05,.05,red,(0,0,.036),.004,o);anim(o,'location',lambda t,A=A,s=s,y=y:(s*(W-.03),y,-.105*press(t,A,.03,.05,.14)+.0));each(lambda t,M=M,A=A:B(M)['Emission Strength'].__setattr__('default_value',4*flash(t,A,7)))
# synth: five rollover lanes with glowing stars at the top
for k in range(5):
    x=(k-2)*.30;A=SY[k::5];M=mat(f'ro{k}','#11131C',.2,0,'#6FA8FF');o=lathe([(.0001,.016),(.034,.014),(.040,.004),(.040,0)],M,(x,HT-.10,.012),32);lathe([(.040,0),(.050,0),(.050,.014),(.040,.018)],chrome,(x,HT-.10,.006),32);anim(o,'scale',lambda t,A=A:(1+.35*press(t,A,.03,.04,.2),)*2+(1+2.2*press(t,A,.03,.04,.2),));each(lambda t,M=M,A=A:B(M)['Emission Strength'].__setattr__('default_value',.15+11*flash(t,A,6)))
    if k<4:
        xx=x+.15;pt=[(xx,HT-.20,0),(xx,HT-.20,.10),(xx,HT-.02,.10),(xx,HT-.02,0)];cu=bpy.data.curves.new('w','CURVE');cu.dimensions='3D';cu.bevel_depth=.009;s_=cu.splines.new('POLY');s_.points.add(3);[setattr(s_.points[j],'co',(*p,1)) for j,p in enumerate(pt)];add('w',cu,chrome)
# the ball
CB=mat('cb','#FFFFFF',.05,1,'#FFFFFF');B(CB)['Emission Strength'].default_value=.10
ball=lathe([(r*math.sin(a/40*math.pi)+.00001,-r*math.cos(a/40*math.pi)) for a in range(41)],CB,seg=64);T=[p[0] for p in P]
def bp(t):
    if t<=T[0]:j=0
    else:j=min(max(i for i,a in enumerate(T) if a<=t),len(P)-2)
    a,b=P[j],P[j+1];g=b[0]-a[0];u=(t-a[0])/g
    if g>.7:u=(.5*u+.5*io(cl(u)))if 0<=u<=1 else u   # slow roll through the silent beat
    return Vector((mix(a[4],b[4],u),mix(a[5],b[5],u)-.10*g*4*u*(1-u)*(0<=u<=1),r+.002))
anim(ball,'location',lambda t:tuple(bp(t)))
bl=bpy.data.lights.new('bl','SPOT');bl.spot_size=.75;bl.spot_blend=.7;bl.shadow_soft_size=.05;blo=add('bl',bl,None);anim(blo,'location',lambda t:tuple(bp(t)+Vector((0,0,1.5))))
# blurred arcade lights far behind
R=random.Random(8)
for k in range(26):
    c_=['#FF2E63','#FF9F1C','#2EE6A8','#4D7CFF','#7A3BFF'][k%5];M=mat(f'bk{k}','#000000',.5,0,c_);s_=R.uniform(.10,.26);lathe([(s_*math.sin(a/12*math.pi)+.0001,-s_*math.cos(a/12*math.pi)) for a in range(13)],M,(R.uniform(-4.2,4.2),R.uniform(4.6,7.5),R.uniform(-.8,3.2)),20);A=KT[k%3::3];each(lambda t,M=M,A=A:B(M)['Emission Strength'].__setattr__('default_value',(.5+3.5*flash(t,A,5))*(1 if t>q(3)-.03 and not q(22)-.03<t<q(23)-.02 else .15)))
# room light
K1=area((-2.6,-1.4,3.2),(0,1.4,0),1.6,230);K2=area((2.8,2.8,2.4),(0,1.4,0),1.0,150,(.6,.7,1));K3=area((0,4.4,2.2),(0,1.6,0),2.2,140,(1,.8,.7))
def light(t):
    a=ease((t-q(3)+.04)/.10);off=(t>q(22)-.03)*(t<q(23)-.02);L=max(.10,a*(1-.95*off));wb.inputs[1].default_value=.75*L;K1.data.energy=230*L*(1+.25*flash(t,E['clap'],8));K2.data.energy=150*max(L,.2*(1-off));K3.data.energy=140*max(L,.25*(1-off));bl.energy=60*(off+.35*(1-a));B(SM)['Emission Strength'].default_value=1.0
each(light)
# camera, following the ball a little
V=[(-1,(.10,-1.05,1.75),(0,1.25,0),30,3.5),(2.5,(-.10,-.75,2.25),(0,1.40,0),30,4.5),
 (3,(.25,-1.75,3.25),(0,1.36,0),37,8),(5,(-.15,-1.65,3.35),(0,1.36,0),37,8),
 (5.4,(-.95,-.55,1.75),(-.02,1.42,0),32,5),(7.6,(-.55,-.60,1.95),(0,1.42,0),32,5),
 (8,(.95,-.55,1.85),(.02,1.42,0),32,5),(12.6,(.35,-.75,2.35),(0,1.42,0),32,6),
 (13,(-.20,-.60,2.75),(0,1.40,0),33,6),(17.6,(.25,-.35,2.75),(0,1.44,0),33,6),
 (18,(-1.0,-.95,1.55),(0,1.35,.02),33,4.5),(21.6,(-.55,-1.05,2.0),(0,1.38,0),33,5),
 (21.95,(0,-.55,2.55),(0,1.35,0),32,5),(22.9,(0,-.30,2.35),(0,1.38,0),32,5),
 (23,(0,-1.45,3.45),(0,1.36,0),37,8),(24.7,(.2,-1.40,3.30),(0,1.36,0),37,8),
 (25,(.90,-.60,1.8),(.02,1.42,0),32,5),(26.7,(.55,-.70,2.1),(0,1.42,0),32,5),
 (27,(-.90,-.60,1.8),(-.02,1.42,0),32,5),(28.7,(-.55,-.70,2.1),(0,1.42,0),32,5),
 (29,(.35,-.35,2.65),(0,1.42,0),33,6),(30.7,(-.1,-.40,2.7),(0,1.42,0),33,6),
 (31,(.70,-1.15,1.75),(0,1.35,0),33,5),(32.7,(.30,-1.25,2.1),(0,1.35,0),33,5),
 (33,(-.45,-.65,2.45),(0,1.40,0),33,6),(34.7,(.10,-.75,2.6),(0,1.40,0),33,6),
 (35,(.35,-1.75,3.05),(0,1.36,0),36,8),(43,(0,-1.25,3.25),(0,1.38,0),36,8)]
V=[(q(a) if a>0 else -.6,*r) for a,*r in V]
def fly(t):
    j=max([i for i in range(len(V)-1) if t>=V[i][0]] or [0]);a,b_=V[j],V[j+1];k=cl((t-a[0])/(b_[0]-a[0]));whip=j%2==1;k=io(k) if whip else k
    Q=Vector(a[1]).lerp(Vector(b_[1]),k);G=Vector(a[2]).lerp(Vector(b_[2]),k)
    s=sum((bp(t+d)-Vector((0,1.4,0)) for d in(-.3,-.2,-.1,0,.1,.2,.3)),Vector())/7;f=.10;G+=Vector((s.x*f,s.y*f*.6,0));Q+=Vector((s.x*f,s.y*f*.6,0));d=Q-G;Q=G+d*(1-.022*flash(t,KT,9)*(not whip));return Q,G,mix(a[3],b_[3],k),Vector((0,1.2,.05)),mix(a[4],b_[4],k)
camera(fly)
if __name__=='__main__':main()
