# Video 1: the engine. Kick = a cylinder fires, bass = fuel jumps in the glass tubes, hats = valves, voice = light bar, synth = intake trumpets.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rig import *
random.seed(4);KT,HAT,TK,VO=E['kick'],E['hat'],E['tick'],E['voice'];BS=E['bass'];SY=E['synth'];SHOW=39
wb=world(H+'a/studio.hdr',.5)
blk=mat('blk','#131417',.42,.6);iron=mat('iron','#26282D',.5,.75);alu=mat('alu','#C9CCD2',.24,1);chrome=mat('chrome','#E8EAEE',.07,1);gold=mat('gold','#D9A441',.2,1);cop=mat('cop','#C8744A',.22,1);stl=mat('stl','#8D9198',.3,1);rub=mat('rub','#0D0D0F',.6);red=mat('red','#C4161C',.28,.2,**{'Coat Weight':1.0});gls=mat('gls','#FFFFFF',.02,0,**{'Transmission Weight':1.0,'IOR':1.12})
flo=mat('flo','#0A0B0E',.16,.2);fl=rbox(30,30,.1,flo,(0,6,-1.85),.01);bw=rbox(30,.2,16,mat('bw','#101218',.8),(0,7.5,-1.8),.01)
for s in(-1,1):rbox(.34,.5,.80,blk,(s*1.28,-.15,-1.75),.03)
def cylx(r,w,M,x,y=0,z=0,par=None,seg=64,bev=.008):
    o=lathe([(.0001,-w/2),(r-bev,-w/2),(r,-w/2+bev),(r,w/2-bev),(r-bev,w/2),(.0001,w/2)],M,(x,y,z),seg,par,35);o.rotation_euler=(0,math.pi/2,0);return o
PX=[-1.05,-.35,.35,1.05];R_=.17;L_=.62;PW,PD,PH=.58,.34,1.02;PHI=[0,math.pi,math.pi,0];ORD=[0,2,3,1]
def theta(t):
    j=sum(1 for a in KT if a<=t)-1
    if j<0:return math.pi*(-1+cl((t-KT[0]+BT)/BT))
    u=cl((t-KT[j])/BT);g=.45*u+.55*(1-(1-u)**3);return math.pi*(j+g)
def pz(i,t):a=theta(t)+PHI[i];return R_*math.cos(a)+math.sqrt(L_**2-(R_*math.sin(a))**2)
fire=[[a for n,a in enumerate(KT) if ORD[n%4]==i or a==KT[22] or a==KT[-1]] for i in range(4)]  # the drop fires all four
# crankshaft
cr=empty();anim(cr,'rotation_euler',lambda t:(-theta(t),0,0))
for x in(-1.4,-.7,0,.7,1.4):cylx(.10,.13,chrome,x,par=cr)
for i,x in enumerate(PX):
    s=1 if PHI[i]==0 else -1;cylx(.075,.18,chrome,x,0,s*R_,cr)
    for d in(-.115,.115):
        w=rbox(.06,.26,.50,iron,(x+d,0,-.25),.03,cr,corner=None);w.location=(x+d,0,-.25-s*.05);cylx(.05,.066,gold,x+d,0,-s*.20,cr,32)
# flywheel (left) and belt pulley (right)
cylx(.46,.09,iron,-1.66,par=cr);cylx(.36,.10,red,-1.665,par=cr);cylx(.12,.13,chrome,-1.67,par=cr)
for k in range(48):
    a=k/48*2*math.pi;o=rbox(.085,.03,.04,stl,(-1.66,-.475*math.sin(a),.475*math.cos(a)),.004,cr,1);o.rotation_euler=(a,0,0);o.location=(-1.66,-.455*math.sin(a),.455*math.cos(a))
cylx(.30,.12,alu,1.66,par=cr);cylx(.23,.13,rub,1.665,par=cr);cylx(.10,.15,chrome,1.67,par=cr)
for k in range(5):a=k/5*2*math.pi;cylx(.028,.14,gold,1.67,.165*math.sin(a),.165*math.cos(a),cr,24)
# pistons carrying the websites
IMG=[];SM=mat('scr','#000000',.45,0,'#ffffff',**{'Specular IOR Level':.12});n_=SM.node_tree;si=n_.nodes.new('ShaderNodeTexImage');n_.links.new(si.outputs[0],B(SM)['Emission Color']);B(SM)['Emission Strength'].default_value=1
for i,x in enumerate(PX):
    e=empty();anim(e,'location',lambda t,i=i,x=x:(x,0,pz(i,t)));rbox(PW,PD,PH,alu,(0,0,0),.018,e,corner=.05)
    for k in range(3):rbox(PW+.012,PD+.012,.022,[chrome,rub,chrome][k],(0,0,PH-.032-.036*k),.004,e,corner=.052)
    rbox(.535,.02,.90,blk,(0,-PD/2-.006,.015),.006,e);w,h=.4975,.885;me=bpy.data.meshes.new('s');me.from_pydata([(-w/2,-PD/2-.0185,.0225),(w/2,-PD/2-.0185,.0225),(w/2,-PD/2-.0185,.0225+h),(-w/2,-PD/2-.0185,.0225+h)],[],[(0,1,2,3)]);ul=me.uv_layers.new();u0,v0=(i%2)*.5,.5-(i//2)*.5
    for k,(a,b) in enumerate(((0,0),(.5,0),(.5,.5),(0,.5))):ul.data[k].uv=(u0+a,v0+b)
    add('s',me,SM,par=e)
    # con rod
    c=empty();s=1 if PHI[i]==0 else -1
    anim(c,'location',lambda t,i=i,x=x:(x,R_*math.sin(theta(t)+PHI[i]),R_*math.cos(theta(t)+PHI[i])))
    anim(c,'rotation_euler',lambda t,i=i:(math.asin(R_*math.sin(theta(t)+PHI[i])/L_),0,0))
    cylx(.115,.09,gold,0,par=c);rbox(.07,.10,L_-.02,gold,(0,0,.02),.02,c);rbox(.076,.045,L_-.24,iron,(0,0,.14),.008,c)
def scr(t):
    p=f'{H}engine-frames/{int(round(t*30)):04d}.jpg'
    if os.path.exists(p):
        o=si.image;si.image=bpy.data.images.load(p)
        if o:bpy.data.images.remove(o)
each(scr)
# block: pillars, back wall, head
ZB,ZT=.44,1.90
for x in(-1.4,-.7,0,.7,1.4):
    rbox(.10,.40,ZT-ZB,blk,(x,0,ZB),.014)
    # bass: fuel level in the glass tube
    lathe([(.030,0),(.030,ZT-ZB-.16)],gls,(x,-.232,ZB+.08),32)
    for z in(ZB+.05,ZT-.11):lathe([(.0001,0),(.036,0),(.040,.006),(.040,.034),(.036,.04),(.0001,.04)],chrome,(x,-.232,z),32)
rbox(2.9,.06,ZT-ZB,iron,(0,.25,ZB),.01);rbox(2.98,.52,.10,blk,(0,0,ZB-.10),.02)
LQ=mat('liq','#FF3A00',.2,0,'#FF2E00');LV={'B0':.42,'C1':.66,'E1':.98}
def level(t,d=0):
    v=.10
    for a,n in BS:
        s=t-a-d
        if s>-.03:v=max(v,LV[n]*(cl((s+.03)/.05))*math.exp(-2.6*max(0,s-.10)))
    return v
for k,x in enumerate((-1.4,-.7,0,.7,1.4)):
    o=lathe([(.0001,0),(.0245,0),(.0245,1),(.0001,1)],LQ,(x,-.232,ZB+.09),24);anim(o,'scale',lambda t,k=k:(1,1,level(t,.012*abs(k-2))*(ZT-ZB-.2)))
each(lambda t:B(LQ)['Emission Strength'].__setattr__('default_value',.7+1.5*flash(t,[a for a,_ in BS],5)))
rbox(3.0,.56,.24,alu,(0,0,ZT+.06),.02);rbox(3.0,.50,.06,blk,(0,0,ZT),.006)
# voice: light bar on the head, each sung syllable shoots out from the middle
NB=40;bars=[]
for k in range(NB):
    M=mat(f'v{k}','#1A1B20',.3,0,'#FFFFFF');rbox(.050,.02,.07,M,((k-(NB-1)/2)*.068,-.286,ZT+.145),.006);bars.append((M,abs(k-(NB-1)/2)/(NB/2)))
def voice(t):
    for M,d in bars:
        v=0
        for a in VO:
            s=t-a
            if -.02<s<.45:v=max(v,math.exp(-6*max(0,s))*cl(1-abs(d-3.4*max(0,s)-.08)/.22))
        p=B(M);p['Emission Strength'].default_value=.10+3.2*v;p['Emission Color'].default_value=lerpc('#FF2E00','#FFE9D0',v*v)
each(voice)
# hats: eight valves with springs
for i,x in enumerate(PX):
    for j,d in enumerate((-.13,.13)):
        A=[a for k,a in enumerate(HAT) if (k+j)%2==0 or k%4==i]+[a for k,a in enumerate(TK) if k%4==i];e=empty();X=x+d
        anim(e,'location',lambda t,X=X,A=A:(X,-.10,ZT+.30-.075*press(t,A,.03,.03,.13)))
        lathe([(.0001,.30),(.055,.30),(.06,.29),(.06,.265),(.02,.25),(.02,-.05),(.0001,-.05)],chrome,par=e,seg=40)
        pts=[(.044*math.cos(a/8*6.283),.044*math.sin(a/8*6.283),a/8/6*.24) for a in range(49)];c=bpy.data.curves.new('sp','CURVE');c.dimensions='3D';c.bevel_depth=.008;c.bevel_resolution=2;s_=c.splines.new('POLY');s_.points.add(48);[setattr(s_.points[k],'co',(*p,1)) for k,p in enumerate(pts)];o=add('sp',c,red,(X,-.10,ZT+.31));anim(o,'scale',lambda t,A=A:(1,1,1-.29*press(t,A,.03,.03,.13)))
    # spark plug + ignition lead
    lathe([(.0001,.26),(.03,.26),(.034,.24),(.034,.14),(.045,.13),(.045,.02),(.03,0)],mat(f'pl{i}','#F4F1EA',.2),(x,-.10,ZT+.30),32);lathe([(.036,.10),(.052,.10),(.052,.13),(.036,.13)],gold,(x,-.10,ZT+.30),6)
# synth: chrome intake trumpets with glowing rims
RG=[]
for k in range(8):
    x=(k-3.5)*.35;y=.18+.10*(k%2);M=mat(f'r{k}','#10131A',.3,0,'#4B7BFF');RG.append(M);pr=[(.062,0),(.062,.26)]+[(.062+.06*(1-math.cos(a/8*1.571)),.26+.10*math.sin(a/8*1.571)) for a in range(1,9)]
    e=empty((x,y,ZT+.30));A=[a for n,(a,_) in enumerate(SY) if (n*3)%8==k];lathe(pr+[(.118,.366),(.056,.26),(.056,.0)],chrome,par=e,seg=48);lathe([(.0001,.10),(.056,.10)],M,par=e,seg=32);o=lathe([(.126+.010*math.cos(a/8*6.283),.36+.010*math.sin(a/8*6.283)) for a in range(9)],M,par=e,seg=48);anim(e,'location',lambda t,A=A,x=x,y=y:(x,y,ZT+.30+.07*press(t,A,.03,.03,.2)));each(lambda t,A=A,M=M:B(M)['Emission Strength'].__setattr__('default_value',.05+14*flash(t,A,6)))
# kick: combustion light above each piston, with sparks
CH=[]
for i,x in enumerate(PX):
    M=mat(f'f{i}','#200800',.5,0,'#FF7A1A');rbox(.585,.30,.03,M,(x,0,ZT-.03),.004);l=bpy.data.lights.new('f','AREA');l.shape='RECTANGLE';l.size=.5;l.size_y=.28;l.color=(1,.42,.10);lo=add('f',l,None,(x,-.03,ZT-.04));l2=bpy.data.lights.new('g','POINT');l2.color=(1,.45,.12);l2.shadow_soft_size=.12;add('g',l2,None,(x,-.42,ZT-.05));CH.append((M,l,l2,fire[i]))
def comb(t):
    for M,l,l2,A in CH:
        v=flash(t,A,6.5);B(M)['Emission Strength'].default_value=.3+3*v;B(M)['Emission Color'].default_value=lerpc('#FF3000','#FF8A20',v);l.energy=170*v;l2.energy=75*v
each(comb)
for i,x in enumerate(PX): # flame fills the gap between head and piston
    M=mat(f'fl{i}','#000000',.5,0,'#FF8A2A');nt=M.node_tree;nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=7;nz.inputs['Detail'].default_value=5;nz.inputs['Distortion'].default_value=1.6;rp=nt.nodes.new('ShaderNodeValToRGB');cr_=rp.color_ramp;cr_.elements[0].position=.36;cr_.elements[0].color=lin('#5A0A00');cr_.elements[1].position=.66;cr_.elements[1].color=lin('#FFA51F');z_=cr_.elements.new(.5);z_.color=lin('#FF3600');co=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');nt.links.new(co.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],nz.inputs['Vector']);nt.links.new(nz.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],B(M)['Emission Color']);o=rbox(.56,.24,1,M,(x,.03,0),.02)
    anim(o,'location',lambda t,i=i,x=x:(x,.03,pz(i,t)+PH));anim(o,'scale',lambda t,i=i:(1,1,max(.004,(ZT-.03-pz(i,t)-PH)*(1 if flash(t,fire[i],6.5)>.06 else .02))))
    each(lambda t,i=i,M=M,mp=mp:(B(M)['Emission Strength'].__setattr__('default_value',1.7*flash(t,fire[i],6)),mp.inputs['Location'].__setattr__('default_value',(i*3.1,0,-t*5))))
sm=mat('spk','#FFB060',.5,0,'#FFA040');B(sm)['Emission Strength'].default_value=22
for i,x in enumerate(PX):
    for k in range(11):
        r=random.Random(i*50+k);vx,vy,vz=r.uniform(-.9,.9),r.uniform(-1.9,-.8),r.uniform(-.1,1.5);o=rbox(.010,.010,.010,sm,(0,0,-9),.001,None,1);A=fire[i]
        def ps(t,A=A,x=x,vx=vx,vy=vy,vz=vz):
            z=[a for a in A if 0<=t-a<.42]
            if not z:return (0,0,-9)
            s=t-z[-1];return (x+vx*s*1.2+vx*.1,-.20+vy*s,ZT-.06+vz*s-3.4*s*s)
        anim(o,'location',ps);each(lambda t,o=o,A=A:setattr(o,'hide_render',not any(.0<=t-a<.40 for a in A)))
# sign on the front: company name and Hire me
rbox(2.98,.10,.56,blk,(0,-.56,-1.10),.03);wm=mat('wm','#FFFFFF',.4,0,'#FFFFFF');label('TELEBUCK',.37,wm,(0,-.617,-.80),'host',ex=.006,rot=(math.pi/2,0,0));om=mat('om','#5A1A00',.5,0,'#FF5A00',**{'Specular IOR Level':.2})
for sx in(-1.38,1.38):rbox(.07,.5,.10,blk,(sx,-.32,-.75),.01)
hb=empty((0,-.70,-1.06));bt=rbox(1.55,.44,.10,om,(0,0,0),.03,hb,corner=.21);bt.rotation_euler=(math.pi/2,0,0);hl=label('Hire me',.30,wm,(0,-.108,.0),'host',par=hb,ex=.004,rot=(math.pi/2,0,0))
def hbp(t):k=back((t-q(SHOW-3)+.05)/.25);return (0,-.70+.05*press(t,KT),-1.36 if k>0 else -2.6)
anim(hb,'location',hbp)
def sign(t):
    on=ease((t-q(35)+.04)/.15);B(wm)['Emission Strength'].default_value=.04+1.5*on+1.2*flash(t,KT,7)*on;B(om)['Emission Strength'].default_value=.02+.70*ease((t-q(SHOW-3)+.05)/.15)+.30*flash(t,KT,8)*(t>q(SHOW-3)-.05)
each(sign)
# studio light: dark at first, lights hit on beat 3, black on the silent beat, everything back on the drop
K1=area((-3.2,-3.6,4.2),(0,0,.9),1.8,300);K2=area((3.8,-1.6,2.6),(0,0,.9),1.2,190,(.55,.68,1));K3=area((0,3.6,5.2),(0,0,1.2),2.6,260);K4=area((0,-3.4,-.6),(0,0,.6),2.4,40,(1,.75,.55),.4)
BW=[(0,'#1C2130'),(5,'#8E1216'),(9,'#1C2F9E'),(13,'#A8860C'),(17,'#0E44D8'),(21,'#101218'),(23,'#C23A08'),(27,'#3A22A0'),(31,'#C23A08'),(35,'#24146A')]
def light(t):
    a=ease((t-q(3)+.04)/.10);off=(t>q(22)-.03)*(t<q(23)-.02);L=max(.05,a*(1-.965*off));L*=1-.30*ease((t-q(35)+.04)/.2);wb.inputs[1].default_value=.95*L;K1.data.energy=900*L*(1+.12*flash(t,E['clap'],8));K2.data.energy=620*max(L,.10)*(1+.5*flash(t,E['clap'],8));K3.data.energy=900*max(L,.07*(1-off)+.02);K4.data.energy=220*L
    j=max(i for i,c in enumerate(BW) if t>=q(c[0])-.04 or i==0);B(BWM)['Base Color'].default_value=lerpc(BW[max(0,j-1)][1],BW[j][1],(t-q(BW[j][0])+.04)/.12)
BWM=bpy.data.materials['bw'];each(light)
# camera: (beat, position, target, lens, f-stop); odd gaps are fast whips
V=[(-1,(-1.25,-1.30,.62),(-.75,0,.10),34,2.2),(2.45,(-.35,-1.45,.52),(-.20,0,.20),34,2.2),
 (3,(-3.1,-4.7,2.4),(-.05,0,.95),40,8),(4.5,(-2.4,-5.1,2.2),(0,0,.95),40,8),
 (5,(-1.75,-2.75,1.55),(-1.0,-.1,1.24),42,5),(8.5,(-.95,-2.85,1.30),(-1.02,-.1,1.20),42,5),
 (9,(-.95,-2.7,1.75),(-.36,-.1,1.24),42,5),(12.5,(-.10,-2.85,1.25),(-.35,-.1,1.20),42,5),
 (13,(.95,-2.75,1.20),(.36,-.1,1.20),42,5),(16.5,(.25,-2.85,1.70),(.35,-.1,1.22),42,5),
 (17,(1.80,-2.7,1.75),(1.0,-.1,1.24),42,5),(20.5,(1.05,-2.85,1.25),(1.03,-.1,1.20),42,5),
 (21,(.75,-1.65,2.75),(.05,-.05,2.12),36,3.2),(22.6,(.28,-1.35,2.52),(.0,-.05,2.12),36,2.6),
 (23,(0,-5.7,1.25),(0,0,1.02),38,9),(24.5,(.5,-5.6,1.35),(0,0,1.02),38,9),
 (25,(3.2,-4.4,2.7),(.08,0,.95),40,8),(26.5,(2.6,-4.9,2.6),(.04,0,.95),40,8),
 (27,(-2.75,-1.75,.10),(-1.0,0,.55),30,4),(30.5,(-1.85,-2.35,.02),(-.55,0,.55),30,4),
 (31,(-1.9,-1.75,2.95),(-.70,0,2.0),32,4.5),(32.5,(-1.0,-1.95,2.85),(-.35,0,2.0),32,4.5),
 (33,(1.9,-1.75,2.95),(.70,0,2.0),32,4.5),(34.5,(1.0,-1.95,2.85),(.35,0,2.0),32,4.5),
 (35,(-1.0,-6.1,1.05),(0,-.2,.42),36,10),(43,(.25,-5.85,.70),(0,-.2,.40),36,10)]
V=[(q(a) if a>0 else -.6,*r) for a,*r in V]
def fly(t):
    j=max([i for i in range(len(V)-1) if t>=V[i][0]] or [0]);a,b_=V[j],V[j+1];k=cl((t-a[0])/(b_[0]-a[0]));whip=j%2==1;k=ease(k)*.2+io(k)*.8 if whip else k
    P=Vector(a[1]).lerp(Vector(b_[1]),k);G=Vector(a[2]).lerp(Vector(b_[2]),k);r=(P-G);P=G+r*(1-.028*flash(t,KT,9)*(not whip));return P,G,mix(a[3],b_[3],k),G+Vector((0,-.2,0)),mix(a[4],b_[4],k)
camera(fly)
if __name__=='__main__':main()
