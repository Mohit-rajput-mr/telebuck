# Video 1: the shop machine. Kick = parcel, bass = coins on the speaker, keys = customer messages, percussion = receipt, hi-hat = lights.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rig import *
D=H+'shop/';random.seed(3)
wb=world(D+'studio.hdr',.55)
cream=mat('cream','#EDE7DB',.42,0,**{'Coat Weight':.25,'Coat Roughness':.3});dark=mat('dark','#17161A',.5);ink=mat('ink','#1B1A1E',.6);white=mat('wh','#F8F6F1',.12,0,**{'Coat Weight':.7});black=mat('bl','#0C0C0E',.10,0,**{'Coat Weight':1.0});org=mat('org','#FF6A00',.45,0,'#FF6A00');orgi=mat('orgi','#FF6A00',.5);alu=mat('alu','#C6C9CE',.28,1);rub=mat('rub','#121214',.55);cone=mat('cone','#1E1E22',.62);gold=mat('gold','#F2B63C',.18,1)
flo=mat('floor','#FF6A2B',.55);fl=bpy.data.meshes.new('f');n=24;pr=[(-9,0),(5,0)]+[(5+4*math.sin(i/n*math.pi/2),4-4*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(9,16)];fl.from_pydata([(x,y,z) for y,z in pr for x in(-16,16)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)]);add('f',fl,flo);[setattr(p,'use_smooth',True) for p in fl.polygons]
Z=.15
rbox(1.12,1.52,Z,cream,(0,-.36,0),.022,corner=.075);rbox(1.06,1.46,.012,dark,(0,-.36,-.004),.004,corner=.07)
# keys: one octave, real pitches
W=['C','D','E','F','G','A','B','C2'];BK={'C#':.5,'D#':1.5,'F#':3.5,'G#':4.5,'A#':5.5};kx=lambda i:(i-3.5)*.125
rbox(1.03,.44,.01,dark,(0,-.845,Z-.004),.004);KY={}
for i,n_ in enumerate(W):
    e=empty((kx(i),-.63,Z+.012));o=rbox(.119,.42,.045,white,(0,-.215,0),.008,e);KY[n_]=(e,kx(i),-.98)
for n_,i in BK.items():
    e=empty((kx(i),-.63,Z+.03));o=rbox(.072,.26,.062,black,(0,-.135,0),.009,e);KY[n_]=(e,kx(i),-.83)
for n_,(e,x,y) in KY.items():
    A=[a for a,m in E['keys'] if m==n_];anim(e,'rotation_euler',lambda t,A=A,bk=len(n_)==2 and n_[1]=='#':(math.radians((5.5 if bk else 4.6)*press(t,A)),0,0))
# hi-hat: 16 step lights
led=[];HT=E['hat']
for i in range(16):
    M=mat(f'l{i}','#F4F1EA',.35,0,'#FFB27A');x=(i-7.5)*.0645;lathe([(.0001,.016),(.017,.016),(.021,.012),(.022,0)],M,(x,-.565,Z),32);lathe([(.022,.004),(.028,.004),(.029,0)],alu,(x,-.565,Z),32);led.append(M)
def leds(t):
    s=(t-q(0))/ST;k=int(math.floor(s+.08))%16;v=flash(t,HT,9)
    for i,M in enumerate(led):
        p=B(M);on=(i==k);d=(k-i)%16;p['Emission Strength'].default_value=(9*v if on else (2.2*math.exp(-.9*d)*(.4+.6*v) if d<4 else .05));p['Emission Color'].default_value=lin('#FF8A3A' if d<4 else '#FFFFFF')
each(leds)
# bass: speaker with bouncing coins
SX,SY=-.275,-.265;BT=[a for a,_ in E['bass']];BV={a:(1 if n_!='B' else .8) for a,n_ in E['bass']}
lathe([(.232,0),(.232,.030),(.222,.038),(.206,.038),(.200,.028),(.200,0)],alu,(SX,SY,Z));cn=lathe([(.200,.012),(.190,.024),(.178,.018),(.170,.010),(.066,.003),(.062,.010),(.040,.015),(.0001,.017)],cone,(SX,SY,Z+.013));lathe([(.202,.002),(.0001,.002)],dark,(SX,SY,Z))
def cz(t):
    v=0
    for a in BT:
        s=t-a
        if -.02<s<.42:v+=BV[a]*math.exp(-6*max(0,s))*math.cos(24*max(0,s))*cl((s+.02)/.02)
    return v
anim(cn,'location',lambda t:(SX,SY,Z+.013+.024*cz(t)))
SP=[(0,0)]+[(.082*math.cos(i*math.pi/3+.3),.082*math.sin(i*math.pi/3+.3)) for i in range(6)]
for c in range(7):
    e=empty();lathe([(.0001,-.006),(.043,-.006),(.047,-.004),(.047,.004),(.043,.006),(.038,.0045),(.0001,.0045)],gold,par=e,a=30);label('₹',.062,mat('gd','#B87A12',.3,1) if c==0 else bpy.data.materials['gd'],(0,0,.0045),'rupee',par=e,ex=.0025)
    R=random.Random(c+10);hop=[]
    for i,a in enumerate(BT):hop.append((a,(.16+.26*R.random())*BV[a],R.choice([1,2,2,3])*R.choice([-1,1]),R.random()*6.28,SP[(c*(1 if i%2 else 2)+i)%7 if c else 0]))
    def pos(t,hop=hop,c=c):
        z0=Z+(.040 if c==0 else .034)
        j=-1
        for i,h in enumerate(hop):
            if t>=h[0]:j=i
        P0=SP[c];p=(P0[0],P0[1],z0+.024*cz(t))
        if j<0:return (SX+p[0],SY+p[1],p[2]),(0,0,0)
        a,hh,fl_,dr,_=hop[j];T=math.sqrt(hh/.42)*.60;s=(t-a)/T
        if s<1:return (SX+p[0]*(1+.25*math.sin(math.pi*s)),SY+p[1]*(1+.25*math.sin(math.pi*s)),z0+4*hh*s*(1-s)),(math.pi*2*fl_*s*math.cos(dr),math.pi*2*fl_*s*math.sin(dr),s*.6)
        s2=(s-1)/.35
        if s2<1:return (SX+p[0],SY+p[1],z0+hh*.10*4*s2*(1-s2)),(.12*math.sin(s2*6.28),0,0)
        return (SX+p[0],SY+p[1],p[2]),(0,0,0)
    anim(e,'location',lambda t,p=pos:p(t)[0]);anim(e,'rotation_euler',lambda t,p=pos:p(t)[1])
# kick: big pad with a bouncing parcel
PX,PY=.275,-.265;KT=E['kick'];lp=[a for a in KT if a<q(8)+.1];pad=rbox(.40,.40,.05,org,(PX,PY,Z-.012),.022,corner=.05);rbox(.43,.43,.008,dark,(PX,PY,Z-.003),.004,corner=.06);anim(pad,'location',lambda t:(PX,PY,Z-.012-.022*press(t,KT)))
each(lambda t:B(org)['Emission Strength'].__setattr__('default_value',.9*flash(t,KT,8)*(1 if t>q(1)-.1 else 0)+(.75*ease((t-q(8)+.05)/.2))))
HW=mat('hw','#FFFFFF',.4,0,'#FFFFFF');each(lambda t:B(HW)['Emission Strength'].__setattr__('default_value',.35*(t>q(1)-.05)+.9*ease((t-q(8)+.05)/.2)));hire=label('Hire me',.104,HW,(0,0,.0385+.012),par=pad)
import bmesh
me=bpy.data.meshes.new('p');b=bmesh.new();bmesh.ops.create_cube(b,size=.185);uv=b.loops.layers.uv.new()
for f in b.faces:
    n_=f.normal;f.material_index=1 if abs(n_.x)>.5 else 2 if abs(n_.z)>.5 else 0
    for l in f.loops:c=l.vert.co/.185;l[uv].uv=((c.x*(-1 if n_.y>0 else 1)+.5,c.z+.5) if abs(n_.y)>.5 else (c.y*(1 if n_.x>0 else -1)+.5,c.z+.5) if abs(n_.x)>.5 else (c.x+.5,c.y+.5))
b.to_mesh(me);box=add('p',me)
for n_ in('front','plain','top'):
    M=mat(n_,'#ffffff',.75);t_=M.node_tree;i_=t_.nodes.new('ShaderNodeTexImage');i_.image=bpy.data.images.load(D+f'box_{n_}.png');t_.links.new(i_.outputs[0],t_.nodes['Principled BSDF'].inputs['Base Color']);me.materials.append(M)
m_=box.modifiers.new('b','BEVEL');m_.width=.006;m_.segments=3;smooth(box);box.rotation_mode='XYZ'
def parcel(t):
    z0=Z+.038+.0925;T=lp
    if t<T[0]:
        s=T[0]-t;return (PX,PY,z0+(5.0*s*s+1.2*s if s<1.2 else 9)),(0,0,.25+s*2)
    j=max(i for i,a in enumerate(T) if t>=a);a=T[j]
    if j==len(T)-1:s=t-a;return (PX+2.2*s,PY-.6*s,z0+3.6*s-5*s*s),(s*3,s*5,.25)
    g=T[j+1]-a;s=(t-a)/g;h=.36;k=io(s);yaw=.25+(j+k)*math.pi/2
    r=2*math.pi*k*(1 if j%2 else -1) if j%4==3 else 0
    return (PX,PY,z0+4*h*s*(1-s)-.022*press(t,[a])*(1 if s<.1 else 0)),(r,0,yaw)
anim(box,'location',lambda t:parcel(t)[0]);anim(box,'rotation_euler',lambda t:parcel(t)[1])
# percussion: four glowing pads and the receipt printer
PC=['#2F6BFF','#12B76A','#F2578A','#FFB31A'];PT=E['perc'];step=lambda a:round(((a-q(0))%BAR)/ST)%16;who={3:0,6:1,11:2,14:3,15:0,1:0,2:1,5:2,8:3,10:1,12:0,13:2}
for i in range(4):
    M=mat(f'pp{i}',PC[i],.45,0,PC[i]);A=[a for a in PT if who[step(a)]==i];o=rbox(.205,.125,.04,M,((i-1.5)*.25,.045,Z-.01),.014,corner=.03);anim(o,'location',lambda t,A=A,i=i:((i-1.5)*.25,.045,Z-.01-.016*press(t,A)));label(['Stock','Paid','Bill','Ship'][i],.052,bpy.data.materials.get('pw') or mat('pw','#FFFFFF',.5),(0,0,.0405),par=o);each(lambda t,A=A,M=M:B(M)['Emission Strength'].__setattr__('default_value',2.6*flash(t,A,8)+.02))
rw,rl=.40,1.9;me=bpy.data.meshes.new('r');v=[];f=[];uvs=[];N=60
for i in range(N+1):
    s=i/N*rl;c=max(0,s-(rl-.26))/.26;z=.0+.13*c*c;y=-(s-.03*c*c)
    for x in(-rw/2,rw/2):v.append((x,y,z));uvs.append((.0 if x<0 else 1,1-s/rl))
for i in range(N):f.append((2*i,2*i+1,2*i+3,2*i+2))
me.from_pydata(v,[],f);ul=me.uv_layers.new()
for p in me.polygons:
    for li in p.loop_indices:ul.data[li].uv=uvs[me.loops[li].vertex_index]
pm=mat('paper','#ffffff',.8);t_=pm.node_tree;i_=t_.nodes.new('ShaderNodeTexImage');i_.image=bpy.data.images.load(D+'receipt.png');t_.links.new(i_.outputs[0],t_.nodes['Principled BSDF'].inputs['Base Color']);rc=add('r',me,pm,(-.27,0,.06));[setattr(p,'use_smooth',True) for p in me.polygons]
RT=[a for a in PT if a>=q(1)-.1]
def paper(t):n_=sum(ease((t-a+.02)/.11) for a in RT if t>a-.03);return (-.27,.80-.0335*n_,.045)
anim(rc,'location',paper);rbox(.44,.02,.03,dark,(-.27,-1.118,.035),.004)
# screen
sg=empty((0,.20,Z-.03));sg.rotation_euler=(math.radians(52),0,0);rbox(1.12,.80,.05,cream,(0,.42,0),.018,sg,corner=.06);rbox(1.05,.73,.004,black,(0,.42,.049),.002,sg,corner=.04)
sm=mat('scr','#000000',.12,0,'#ffffff',**{'Coat Weight':.4});sm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.05;si=sm.node_tree.nodes.new('ShaderNodeTexImage');sm.node_tree.links.new(si.outputs[0],B(sm)['Emission Color']);me=bpy.data.meshes.new('s');me.from_pydata([(-.505,.075,.0545),(.505,.075,.0545),(.505,.765,.0545),(-.505,.765,.0545)],[],[(0,1,2,3)]);ul=me.uv_layers.new();[setattr(ul.data[i],'uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])];add('s',me,sm,par=sg)
def scr(t):
    f=int(round(t*30));p=f'{D}screen/{f:04d}.jpg'
    if os.path.exists(p):
        o=si.image;si.image=bpy.data.images.load(p)
        if o:bpy.data.images.remove(o)
each(scr)
# keys: message bubbles
MS=['Hi!','Price?','In stock?','2 please','Size M?','Open?','Yes!','Red one','Deliver?','Nice!'];BC=[('#FFFFFF','#1B1A1E'),('#2F6BFF','#FFFFFF'),('#12B76A','#FFFFFF')];BM=[(mat(f'b{i}',a,.35,0,**{'Coat Weight':.5}),mat(f'bt{i}',b_,.5)) for i,(a,b_) in enumerate(BC)]
for i,(a,n_) in enumerate(E['keys']):
    if a>q(9)-.1:continue
    s=MS[i*7%10];w=.052*len(s)*.62+.075;e=empty();mb,mt=BM[i%3];o=rbox(w,.105,.03,mb,(0,0,0),.010,e,corner=.045);tl=rbox(.04,.04,.03,mb,(-w*.18,-.050,0),.006,e);tl.rotation_euler=(0,0,.785);label(s,.058,mt,(0,.002,.0305),'hank',par=e);x,y=KY[n_][1],KY[n_][2];x=cl(x,-.36,.36 if a<q(8)-.1 else -.20);dr=random.Random(i).uniform(-.05,.05)
    def bp(t,a=a,x=x,y=y,dr=dr):s=t-a;k=ease(s/.55);return (x+dr*k,y+.16*k+.05*max(0,s),Z+.07+.20*k+.06*max(0,s))
    def bs(t,a=a):s=t-a;v=back((s+.03)/.16)*(1-io((s-.62)/.16));return (max(v,.0001),)*3
    anim(e,'location',bp);anim(e,'scale',bs);e.rotation_euler=(math.radians(42),0,0)
    kids=[c for c in bpy.data.objects if c.parent==e];each(lambda t,a=a,kids=kids:[setattr(c,'hide_render',not(-.05<t-a<.82)) for c in kids])
# light and colour
K1=area((-2.4,-1.8,2.8),(0,-.3,0),1.6,95);K2=area((2.4,.4,2.0),(0,-.3,.1),.9,60,(1,.93,.85));K3=area((0,2.6,3.2),(0,-.2,.2),2.2,70)
CO=[(q(0),'#101014'),(q(1),'#FF5A1F'),(q(2),'#2F6BFF'),(q(3),'#FFB31A'),(q(4),'#0FA968'),(q(5),'#F2578A'),(q(6),'#6B3BFF')]+[(q(7,s),c) for s,c in((0,'#FF5A1F'),(4,'#FFB31A'),(8,'#0FA968'),(12,'#2F6BFF'))]+[(q(8),'#15101F')]
def light(t):
    j=max([i for i,c in enumerate(CO) if t>=c[0]-.05] or [0]);k=(t-CO[j][0]+.05)/.12;c=lerpc(CO[max(0,j-1)][1],CO[j][1],k);B(flo)['Base Color'].default_value=c
    on=ease((t-q(1)+.04)/.10);d=1-.72*ease((t-q(8)+.05)/.2);tease=.10*flash(t,E['perc'],6)*(t<q(1));L=max(.035+tease,on*d);wb.inputs[1].default_value=.55*L;K1.data.energy=95*L*(1+.10*flash(t,KT,9)*on);K2.data.energy=60*max(L,.10);K3.data.energy=70*max(L,.16)
each(light)
# one continuous camera flight; each stop = (time, position, target, lens, f-stop)
V=[(-.2,(.42,-1.22,.44),(.05,.10,.30),31,2.6),(q(1)-.42,(-.22,-1.18,.50),(0,.22,.36),31,2.6),
 (q(1)+.05,(-.55,-3.05,2.45),(0,-.08,.24),46,9),(q(2)-.36,(.30,-3.00,2.35),(0,-.08,.24),47,9),
 (q(2)+.02,(-.50,-2.02,.92),(-.02,-.22,.30),34,4.5),(q(3)-.36,(.30,-1.95,.98),(0,-.22,.30),34,4.5),
 (q(3)+.02,(1.12,-1.82,1.18),(.17,-.08,.29),33,4.5),(q(4)-.36,(.45,-2.02,1.10),(.07,-.10,.30),34,4.5),
 (q(4)+.02,(-1.12,-1.74,1.32),(-.17,-.08,.28),33,4.5),(q(5)-.36,(-.50,-1.95,1.36),(-.08,-.10,.29),34,4.5),
 (q(5)+.02,(-.95,-2.62,1.15),(-.10,-.44,.20),36,5.5),(q(6)-.36,(-.30,-2.70,1.38),(-.06,-.42,.20),36,5.5),
 (q(6)+.02,(.30,-1.62,1.42),(.01,.20,.34),34,6),(q(7)-.36,(-.22,-1.50,1.36),(0,.21,.35),34,6),
 (q(7)+.02,(1.85,-2.65,2.35),(.05,-.14,.22),42,9),(q(8)-.36,(-1.85,-2.65,2.35),(-.05,-.14,.22),42,9),
 (q(8)+.05,(.16,-2.22,1.86),(0,-.06,.24),37,8),(30.2,(-.04,-2.02,1.72),(0,-.05,.24),37,8)]
def fly(t):
    j=max(i for i in range(len(V)-1) if t>=V[i][0]) if t>=V[0][0] else 0;a,b_=V[j],V[j+1];k=cl((t-a[0])/(b_[0]-a[0]));whip=j%2==1;k=io(k) if whip else k
    P=Vector(a[1]).lerp(Vector(b_[1]),k);G=Vector(a[2]).lerp(Vector(b_[2]),k)
    if whip:P+=Vector((0,0,.25*math.sin(math.pi*k)))
    dz=.010*flash(t,KT,10)*(t>q(1)-.1);P=P+Vector((0,0,-dz));F=Vector((0,-.70,.17)).lerp(Vector((0,.42,.42)),io((t-.55)/.5)) if t<q(1)-.42 else G;return P,G,mix(a[3],b_[3],k),F,mix(a[4],b_[4],k)
camera(fly)
if __name__=='__main__':main()
