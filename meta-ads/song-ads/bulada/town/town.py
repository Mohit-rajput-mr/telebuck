# Video 3: toy town. Kick = a floor drops, keys = windows, bass = cars, hi-hat = street lamps, percussion = trees and captions.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rig import *
D=H+'town/';random.seed(5);KT,PT,HT,BT,NT=E['kick'],E['perc'],E['hat'],[a for a,_ in E['bass']],[a for a,_ in E['keys']]
inb=lambda A,b:[a for a in A if q(b)-.05<a<q(b+1)-.05]
wb=world(H+'shop/studio.hdr',.4);nt=sc.world.node_tree;out=nt.nodes['World Output'];lp=nt.nodes.new('ShaderNodeLightPath');sky=nt.nodes.new('ShaderNodeBackground');mx=nt.nodes.new('ShaderNodeMixShader');nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);nt.links.new(wb.outputs[0],mx.inputs[1]);nt.links.new(sky.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],out.inputs[0])
grass=mat('grass','#6DB34A',.9);road=mat('road','#4B4F57',.85);path=mat('path','#D9D2C3',.8);line=mat('line','#F4F1EA',.7);wood=mat('wood','#8A5A34',.7);pole=mat('pole','#24262B',.45);roof=mat('roof','#F3EEE4',.6);glass=mat('glass','#22303E',.08,0,**{'Coat Weight':1.0});tyre=mat('tyre','#141416',.7)
bm=bpy.data.meshes.new('g');bm.from_pydata([(-90,-30,0),(90,-30,0),(90,120,0),(-90,120,0)],[],[(0,1,2,3)]);add('g',bm,grass)
rbox(60,1.05,.012,road,(5,-1.62,0),.003);rbox(60,.34,.035,path,(5,-.93,0),.01);rbox(60,.3,.035,path,(5,-2.31,0),.01)
for i in range(-20,60):rbox(.22,.035,.002,line,(i*.5,-1.62,.0125),.0005)
for i in range(13):
    x=-16+i*3.6;hl=lathe([(3.0,0)]+[(3.0*math.cos(k/14*math.pi/2),1.5*math.sin(k/14*math.pi/2)) for k in range(1,14)]+[(.0001,1.5)],mat(f'hill{i}',['#7CC152','#5EA545','#8CCB63'][i%3],.95),(x+random.uniform(-.8,.8),8+(i*5)%4*1.3,0),64);hl.scale=(random.uniform(.9,1.4),.9,random.uniform(.55,1.05))
# towers
FH,TW=.44,1.02;LOT=[0,2.3,4.6,6.9,9.6];NM=['clinic','school','gym','homes','telebuck'];SD=['#0E8F7E','#2F5BEA','#17171C','#C4552D','#0d0a17'];SG=['CLINIC','SCHOOL','GYM','HOMES','telebuck.com'];IC=[0,4,8,12]
def tex(n,em=0):
    M=mat('t'+n,'#ffffff',.45,0,'#ffffff',**{'Coat Weight':.3});t_=M.node_tree;i_=t_.nodes.new('ShaderNodeTexImage');i_.image=bpy.data.images.load(D+n+'.png');p=t_.nodes['Principled BSDF'];t_.links.new(i_.outputs[0],p.inputs['Base Color']);t_.links.new(i_.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=em;return M
icm=[]
for i in range(16):
    M=mat(f'ic{i}','#ffffff',.35,0,'#ffffff',**{'Coat Weight':.5});t_=M.node_tree;i_=t_.nodes.new('ShaderNodeTexImage');i_.image=bpy.data.images.load(D+'icons.png',check_existing=True);p=t_.nodes['Principled BSDF'];t_.links.new(i_.outputs[0],p.inputs['Base Color']);t_.links.new(i_.outputs[0],p.inputs['Emission Color']);icm.append(M)
IW=[(60+i*228,515,196,230) for i in range(4)]+[(60+i*303,935,274,230) for i in range(3)]+[(60+i*155,1375,135,190) for i in range(3)]
TWR=[];nightk=lambda t:cl((t-q(5,8))/.9)
def drop(t,a,g=14): # falls onto a, tiny bounce after
    s=t-a
    if s<0:return .5*g*s*s+.4*-s if s>-1.1 else 9
    s/=.16;return .05*4*s*(1-s) if s<1 else 0
for n,(X,nm,c) in enumerate(zip(LOT,NM,SD)):
    b=n+1 if n<4 else 8;K=[a for a in inb(KT,b)][:4];bod=mat('bd'+nm,c,.6);face=tex(nm,.0 if n<4 else 1.0);root=empty((X,0,0));later=[a for a in KT if a>q(b+1)-.05];rbox(1.5,1.35,.05,path,(X,0,0),.012)
    def sq(t,later=later,K=K,b=b):
        v=0
        for a in K+later:
            s=t-a
            if 0<=s<.4:v+=(.05 if a in K else .045)*math.exp(-9*s)*math.cos(26*s)
        return (1+v*.5,1+v*.5,1-v)
    anim(root,'scale',sq)
    fl=[]
    for f in range(4): # bottom floor first
        e=empty((0,0,.05+f*FH),root);rbox(TW,.82,FH-.012,bod,(0,0,0),.02,e);me=bpy.data.meshes.new('f');me.from_pydata([(-.5,-.4125,.008),(.5,-.4125,.008),(.5,-.4125,FH-.02),(-.5,-.4125,FH-.02)],[],[(0,1,2,3)]);ul=me.uv_layers.new();v0=f/4;[setattr(ul.data[i],'uv',u) for i,u in enumerate([(0,v0+.002),(1,v0+.002),(1,v0+.248),(0,v0+.248)])];add('f',me,face,par=e)
        if f==3:rbox(TW+.06,.88,.045,roof,(0,0,FH-.012),.012,e);rbox(.2,.2,.12,roof,(.3,.18,FH+.03),.01,e)
        anim(e,'location',lambda t,a=K[f],f=f:(0,0,.05+f*FH+drop(t,a)));each(lambda t,a=K[f],o=[c_ for c_ in bpy.data.objects if c_.parent==e]:[setattr(z,'hide_render',t<a-1.05) for z in o]);fl.append((e,K[f]))
    if n<4:
        N=inb(NT,b);allN=[a for a in NT if a>=q(5)-.05]
        for i,(x,y,w,h) in enumerate(IW):
            f=3-y//420;e=fl[f][0];W_,H_=w/1000,h/1680*4*FH;cz=(420-(y%420+h/2))/420*FH;m0=icm[IC[n]+i%4].copy();o=rbox(W_,.05,H_,m0,(0,0,-H_/2),.012,seg=3);uvl=o.data.uv_layers.new();ix=IC[n]+i%4;sx,sy=(ix%4)/4,1-(ix//4+1)/4
            r_=min(W_,H_)
            for p_ in o.data.polygons:
                for li in p_.loop_indices:
                    co=o.data.vertices[o.data.loops[li].vertex_index].co;u,v=(co.x/r_+.5,(co.z-H_/2)/r_+.5) if abs(p_.normal.y)>.5 else (.03,.03);uvl.data[li].uv=(sx+.25*cl(u,.02,.98),sy+.25*cl(v,.02,.98))
            pv=empty(((x+w/2)/1000-.5,-.415,cz),e);o.parent=pv
            hit=[N[i]] if i<len(N) else [q(b,15)];aft=[a for j,a in enumerate(allN) if (j*7+n*3)%10==i or (j*3+n*5+4)%10==i];A=hit+aft
            # a window waits for its floor to land
            anim(pv,'location',lambda t,P0=tuple(pv.location),A=A,h0=hit[0]:(P0[0],P0[1]+.03-.03*back((t-h0+.05)/.18)-.10*press(t,A,.04,.02,.28),P0[2]));anim(pv,'scale',lambda t,h0=hit[0]:(max(.001,back((t-h0+.05)/.18)),)*3)
            each(lambda t,M=m0,A=A,o=o,h0=hit[0]:(B(M)['Emission Strength'].__setattr__('default_value',1.4*flash(t,A,4)+.55*nightk(t)),setattr(o,'hide_render',t<h0-.06)))
        each(lambda t,M=face,K=K:B(M)['Emission Strength'].__setattr__('default_value',.10*flash(t,K,6)+.42*nightk(t)))
    sa=q(b,14) if n<4 else q(8,14);sc_=['#FF6B57','#FFC527','#C8FF3D','#FFE0B0','#FF8A3A'][n];sm=mat('sg'+nm,sc_,.4,0,sc_);e=empty((0,-.2,.05+4*FH+.035),root);z={0:.255,1:.235,2:.36,3:.27,4:.19}[n];l=label(SG[n],z,sm,(0,0,z*.36+.07),'arch' if n<4 else 'host',par=e,ex=.03,rot=(math.pi/2,0,0));l.data.space_character=1.06
    for x in(-.3,0,.3):rbox(.02,.02,.10,pole,(x,.03,-.02),.003,e)
    anim(e,'location',lambda t,a=sa:(0,-.2,.05+4*FH+.035+drop(t,a)));each(lambda t,M=sm,a=sa,o=l:(B(M)['Emission Strength'].__setattr__('default_value',.08+.65*nightk(t)+.6*flash(t,KT+[a],6)),setattr(o,'hide_render',t<a-1.0)))
# trees: percussion pops them up; later they jump
TG=[mat('tr%d'%i,c,.85) for i,c in enumerate(['#3F9148','#5FAE3C','#2C7A52','#F08A3C','#E9B63B'])]
def tree(x,y,A,i,s0=1):
    e=empty((x,y,0));lathe([(.02,0),(.016,.2)],wood,par=e,seg=16);M=TG[i%5]
    if i%2:
        for k in range(3):lathe([(.0001,.12+k*.10),(.15-k*.035,.13+k*.10),(.0001,.31+k*.10)],M,par=e,seg=24,a=30)
    else:
        me=bpy.data.meshes.new('s');import bmesh;b_=bmesh.new();bmesh.ops.create_icosphere(b_,subdivisions=3,radius=.15)
        for v in b_.verts:v.co*=1+.10*math.sin(v.co.x*38+i)*math.cos(v.co.y*33+i*2)
        b_.to_mesh(me);o=add('s',me,M,(0,0,.32),e);[setattr(p,'use_smooth',True) for p in me.polygons]
    h0=A[0];anim(e,'scale',lambda t:(lambda g,j:(s0*g*(1-.25*j),s0*g*(1-.25*j),s0*g*(1+.45*j)))(max(.001,back((t-h0+.05)/.2)),press(t,A[1:],.05,.02,.22)))
i=0
for n in range(5):
    b=n+1 if n<4 else 8;P=inb(PT,b);aft=[a for a in PT if a>=q(min(b+1,8))-.05]
    for k,(dx,dy,s) in enumerate([(-.70,-.62,1.0),(.72,-.60,1.1),(-.98,-.15,1.35),(1.0,-.2,1.2),(.98,.5,1.6)]):tree(LOT[n]+dx,dy,[P[k%len(P)]]+aft[k%3::3],i,s);i+=1
for j in range(16):tree(-2+j*.95+random.uniform(-.2,.2),1.7+random.uniform(0,2.2),[-1]+[a for a in PT if a>q(1)][j%5::5],j,1.6)
# lamps: hi-hat chase
LM=[];lx=[-3+i*.29 for i in range(56)]
import bmesh
for i,x in enumerate(lx):
    M=mat(f'lm{i}','#FFF3D6',.4,0,'#FFC46B');lathe([(.034,0),(.030,.05),(.0001,.05)],pole,(x,-.86,.05),16);me=bpy.data.meshes.new('b');b_=bmesh.new();bmesh.ops.create_uvsphere(b_,u_segments=20,v_segments=12,radius=.038);b_.to_mesh(me);add('b',me,M,(x,-.86,.12));[setattr(p,'use_smooth',True) for p in me.polygons];LM.append(M)
def lamps(t):
    k=int(math.floor((t-q(0))/ST+.08));v=flash(t,HT,8);cx=fly(t)[1].x;c0=min(range(56),key=lambda i:abs(lx[i]-cx))
    for i,M in enumerate(LM):on=(i-c0-k)%4==0;B(M)['Emission Strength'].default_value=.25+(1.5*nightk(t) if t>q(1) else 0)+(20*v if on else 1.5*v)
each(lamps)
# cars: each bass note drives them one block
CC=['#FF4A3D','#FFC21A','#2F6BFF','#F4F1EA'];CP=[(-.6,-1.38,1),(1.6,-1.88,-1),(3.9,-1.38,1),(7.6,-1.88,-1),(9.4,-1.38,1),(-2.6,-1.38,1)]
def go(t,A=BT):return sum(ease((t-a+.03)/.34) for a in A if t>a-.04)
for i,(x,y,d) in enumerate(CP):
    e=empty((x,y,.013));bd=empty((0,0,0),e);M=mat(f'car{i}',CC[i%4],.18,0,**{'Coat Weight':1.0});rbox(.44,.215,.10,M,(0,0,.035),.035,bd,corner=.06);rbox(.25,.185,.095,glass,(-.02,0,.125),.03,bd,corner=.05);rbox(.20,.17,.018,M,(-.02,0,.208),.008,bd,corner=.04);HL=mat(f'hl{i}','#FFF7DD',.3,0,'#FFE9B0')
    for s in(-1,1):rbox(.012,.045,.03,HL,(.219,s*.065,.075),.004,bd)
    each(lambda t,M=HL:B(M)['Emission Strength'].__setattr__('default_value',1+9*nightk(t)))
    for wx in(-.135,.135):
        for s in(-1,1):o=lathe([(.0001,-.018),(.042,-.018),(.046,0),(.042,.018),(.0001,.018)],tyre,(wx,s*.10,.046),24,e);o.rotation_euler=(math.pi/2,0,0)
    e.rotation_euler=(0,0,0 if d>0 else math.pi);st=1.02 if i in(0,2,4,5) else .8
    anim(e,'location',lambda t,x=x,y=y,d=d,st=st:(((x+d*st*go(t)*(.42))+4)%16-4,y,.013))
    anim(bd,'rotation_euler',lambda t:(0,-.16*press(t,BT,.03,.03,.25),0))
# time of day
TD=[(0,'#070A18','#8FA8FF',.25,.05,(38,0,-30)),(1,'#7CC8F2','#FFF1DC',4.2,.55,(46,0,-38)),(2,'#58B7F0','#FFFFFF',4.6,.6,(34,0,20)),(3,'#FFB765','#FFD9A0',4.2,.5,(52,0,42)),(4,'#FF8F6B','#FFB27A',3.8,.42,(62,0,52)),(5,'#5B5FC7','#FFC9A8',2.6,.36,(60,0,-50)),(6,'#0D1236','#8FA8FF',.7,.10,(40,0,-35)),(7,'#22104A','#C39BFF',.9,.13,(45,0,30)),(8,'#0A0818','#9FB0FF',.55,.08,(42,0,-25))]
sl=bpy.data.lights.new('s','SUN');sl.angle=.03;sn=add('s',sl)
def day(t):
    b=int(cl(math.floor((t-q(0)+.05)/BAR),0,8));k=ease((t-q(b)+.05)/.22) if b else 1;P,Q=TD[max(0,b-1)],TD[b];g=go(t,[a for a in BT if a<t+.05 and a>=q(b)-.1])
    sky.inputs[0].default_value=lerpc(P[1],Q[1],k);sky.inputs[1].default_value=1;sl.color=lerpc(P[2],Q[2],k)[:3];sl.energy=mix(P[3],Q[3],k)*(1+.10*flash(t,KT,9));wb.inputs[1].default_value=mix(P[4],Q[4],k);r=Q[5];sn.rotation_euler=(math.radians(r[0]),0,math.radians(r[2]+9*g))
    if b==0:v=flash(t,PT,5);wb.inputs[1].default_value=.05+.10*v
each(day)
V=[(-.2,(-1.35,-3.4,.62),(-.1,-.4,.62),38,3.5),(q(1)-.40,(.75,-3.55,.75),(0,-.3,.75),38,3.5)]
def shot(b,p0,p1,g0,g1,l,f):V.extend([(q(b)+.03,p0,g0,l,f),(q(b+1)-.34,p1,g1,l*1.03,f)])
for n in range(4):X=LOT[n];s=1 if n%2 else -1;shot(n+1,(X+s*1.5,-5.0,.9+.5*(n%2)),(X-s*.8,-5.2,1.25),(X,-.3,1.30),(X,-.3,1.32),49,2.2)
shot(5,(-3.6,-5.4,3.4),(-2.4,-5.0,2.7),(1.6,-.5,1.45),(2.2,-.5,1.45),44,1.6);shot(6,(9.6,-4.6,1.2),(8.3,-4.9,1.6),(5.4,-.4,1.45),(5.0,-.4,1.45),42,1.6)
X=LOT
for j,n in enumerate([2,0,3,1]):
    a=q(7,j*4);s=-1 if j%2 else 1;V.extend([(a+.02,(X[n]+s*1.2,-4.6,1.0+.6*(j%2)),(X[n],-.3,1.30),45,2.2),(q(7,j*4+4)-.24,(X[n]+s*.75,-4.75,1.2),(X[n],-.3,1.31),46,2.2)])
V.extend([(q(8)+.02,(X[4]-1.1,-4.6,.75),(X[4],-.3,1.10),48,2.8),(30.2,(X[4]+.12,-4.75,1.2),(X[4],-.3,1.12),51,2.8)])
def fly(t):
    j=max([i for i in range(len(V)-1) if t>=V[i][0]] or [0]);a,b_=V[j],V[j+1];k=cl((t-a[0])/(b_[0]-a[0]));wh=j%2==1;k=io(k) if wh else k;P=Vector(a[1]).lerp(Vector(b_[1]),k);G=Vector(a[2]).lerp(Vector(b_[2]),k)
    if wh:P+=Vector((0,-.9*math.sin(math.pi*k),.35*math.sin(math.pi*k)))
    P+=Vector((0,0,-.035*flash(t,KT,10)*math.cos(30*min([t-x for x in KT if t>=x-.02] or [9]))*(t>q(1)-.1)));return P,G,mix(a[3],b_[3],k),Vector((G.x,-.42,G.z)),mix(a[4],b_[4],k)
camera(fly)
if __name__=='__main__':main()
