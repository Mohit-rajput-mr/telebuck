# A layered cream cake with chocolate drip, whole strawberries and one slice cut out, on a stand. All modelled here.
# python cake.py out.png  renders it alone on a transparent background.
from rig import *
import bmesh
BM={}
def ball(r,M,p,par):
    if M.name not in BM:
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=1);me=bpy.data.meshes.new('ball');b.to_mesh(me);me.materials.append(M);BM[M.name]=me
    o=bpy.data.objects.new('ball',BM[M.name]);sc.collection.objects.link(o);o.location=p;o.parent=par;return o
def cake(par):
    rnd=random.Random(4);R,H0,Z=.40,.40,.235;A0,A1=math.radians(-58),math.radians(248)   # the missing slice points to the camera (-y = -90 deg)
    K=lambda n,c,r,**k:mat(n,c,r,0,None,**k)
    sss={'Subsurface Weight':.25,'Subsurface Radius':(.05,.03,.02),'Subsurface Scale':.4}
    cream=K('cream','#fff1dc',.42,**sss);sponge=K('sponge','#7a3f1d',.9);jam=K('jam','#b3121f',.22,**{'Coat Weight':.6});choc=K('choc','#2b110a',.12,**{'Coat Weight':1.0,'Coat Roughness':.04})
    berry=K('berry','#d30a16',.24,**{'Subsurface Weight':.2,'Subsurface Radius':(.06,.01,.01),'Subsurface Scale':.3,'Coat Weight':.7,'Coat Roughness':.12});seed=K('seed','#d99a3c',.4);leaf=K('leaf','#3f8a24',.5);white=K('stand','#fbfaf7',.16,**{'Coat Weight':.8});gold=mat('goldrim','#e0b25a',.22,1)
    # sponge crumbs and buttercream strokes
    for m,sc,st in((sponge,55,.9),(cream,9,.10)):
        N=m.node_tree;b=N.nodes['Principled BSDF'];t=N.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=6;co=N.nodes.new('ShaderNodeTexCoord');mp=N.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,1) if m is sponge else (1,1,7);bp=N.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.012 if m is sponge else .02
        N.links.new(co.outputs['Object'],mp.inputs[0]);N.links.new(mp.outputs[0],t.inputs['Vector']);N.links.new(t.outputs[0],bp.inputs['Height']);N.links.new(bp.outputs[0],b.inputs['Normal'])
    n=150;ang=[A0+(A1-A0)*i/n for i in range(n+1)]
    def solid(prof,M,sm=True): # closed (r,z) outline swept over the part of the circle that is left, both cut faces filled
        k=len(prof);v=[(r*math.cos(a),r*math.sin(a),z) for a in ang for r,z in prof];f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)]+[tuple(range(k)),tuple(n*k+j for j in range(k))[::-1]]
        me=bpy.data.meshes.new('c');me.from_pydata(v,[],f);b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);o=add('c',me,M,(0,0,0),par);smooth(o,40);return o
    r0=.004;ls=[('s',.092),('c',.022),('j',.010),('s',.092),('c',.022),('j',.010),('s',.092)];z=Z+.012
    for t,h in ls:solid([(r0,z),(R-.022,z),(R-.022,z+h),(r0,z+h)],{'s':sponge,'c':cream,'j':jam}[t]);z+=h
    T=Z+H0;q=[(R-.024,Z)]+[(R,Z+.004),(R,T-.03)]+[(R-.03+.03*math.cos(a),T-.03+.03*math.sin(a)) for a in [math.pi/2*i/8 for i in range(1,9)]]+[(r0,T),(r0,z),(R-.024,z)];solid(q,cream)
    # chocolate: a pool on top that runs over the edge in drips of different lengths
    dr=[];a=A0+.10
    while a<A1-.05:dr.append((a,rnd.uniform(.07,.21),rnd.uniform(.050,.072)));a+=rnd.uniform(.17,.25)
    def L(a):return .035+max([l*math.exp(-(abs(a-c)/w)**3.2) for c,l,w in dr]+[0])
    n2=700;row=[('t',0),('t',.5),('t',.93),('e',0),('e',.35),('e',.7),('e',1)]+[('d',i/16) for i in range(1,17)];v=[];f=[]
    for i in range(n2+1):
        a=A0+(A1-A0)*i/n2;l=L(a)
        for ty,u in row:
            if ty=='t':r,zz=mix(.004,R-.03,u),T+.012
            elif ty=='e':r,zz=R-.03+.043*math.sin(u*math.pi/2),T-.03+.042*math.cos(u*math.pi/2)
            else:r,zz=R+.013+.007*(l>.09)*math.sin(min(1,u)*math.pi)**2+.004*u,T-.03-l*u
            if ty=='d' and u==1:r=R-.004
            v.append((r*math.cos(a),r*math.sin(a),zz))
    k=len(row);f=[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(n2) for j in range(k-1)];me=bpy.data.meshes.new('d');me.from_pydata(v,[],f);b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);o=add('d',me,choc,(0,0,0),par);smooth(o,60);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.010;s.offset=-1
    # piped cream swirls with a strawberry on each, more berries in the middle
    def swirl(x,y,s):
        v=[];m,h=60,22
        for j in range(h+1):
            u=j/h;rr=.062*s*((1-u)**.75*(1+.10*math.sin(u*math.pi*5)))+.001;zz=T+.012+.075*s*u
            for i in range(m):t=2*math.pi*i/m;q=rr*(1+.17*math.cos(6*t));v.append((x+q*math.cos(t+u*2.6),y+q*math.sin(t+u*2.6),zz))
        f=[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(h) for i in range(m)];me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);smooth(add('w',me,cream,(0,0,0),par),70)
    def straw(x,y,z,s,rx,rz):
        E=empty((x,y,z),par);E.scale=(s,)*3;E.rotation_euler=(rx,0,rz);pr=lambda u:.052*math.sin(math.pi*(1-(1-min(1,u))**.62))**.72   # u 0 = tip, 1 = leaves
        h=.125;p=[(max(.0004,pr(i/26)),-h/2+h*i/26) for i in range(27)];lathe(p,berry,(0,0,0),48,E,60)
        for i in range(84):
            u=.07+.86*(i+.5)/84;t=i*2.39996;r=pr(u);o=ball(.0023,seed,(r*math.cos(t),r*math.sin(t),-h/2+h*u),E);o.scale=(.0012,.0012,.0024)
        for i in range(8):
            t=i*math.pi/4+.2;c,s_=math.cos(t),math.sin(t);pt=[(0,.0,0),(.018,.010,.004),(.036,.007,.001),(.050,0,-.010),(.036,-.007,.001),(.018,-.010,.004)];me=bpy.data.meshes.new('l');me.from_pydata([(a*c-b*s_,a*s_+b*c,h/2-.004+q) for a,b,q in pt],[],[(0,1,5),(1,2,4,5),(2,3,4)]);add('l',me,leaf,(0,0,0),E)
        lathe([(.003,h/2-.004),(.003,h/2+.022),(.0002,h/2+.023)],leaf,(0,0,0),10,E,40)
    for i in range(9):
        a=A0+.20+(A1-A0-.40)*i/8;x,y=.295*math.cos(a),.295*math.sin(a);swirl(x,y,1.05);straw(x,y,T+.125,.95,math.pi+rnd.uniform(-.18,.18) if i%2 else math.pi+.12,rnd.uniform(0,6))
    for i in range(6):
        a=A0+.45+(A1-A0-.9)*i/5;straw(.125*math.cos(a),.125*math.sin(a),T+.066+.012*(i%2),1.02,rnd.uniform(1.25,1.75),a+math.pi/2+rnd.uniform(-.5,.5))
    straw(.02,.05,T+.165,1.05,math.pi+.25,1)
    # stand
    lathe([(.001,Z-.03),(.10,Z-.032),(.42,Z-.028),(.50,Z-.014),(.507,Z-.004),(.500,Z),(.42,Z-.004),(.001,Z-.004)],white,(0,0,0),160,par,50)
    lathe([(.499,Z-.0125),(.508,Z-.010),(.5095,Z-.0035),(.503,Z+.0015),(.498,Z+.0005)],gold,(0,0,0),160,par,50)
    lathe([(.001,0),(.215,0),(.222,.008),(.20,.022),(.085,.045),(.05,.085),(.043,.13),(.055,.175),(.11,Z-.03)],white,(0,0,0),120,par,50)
if __name__=='__main__':
    world(H+'m/studio.hdr',.55);E=empty();cake(E);E.rotation_euler=(0,0,math.radians(float(os.environ.get('RZ',18))))
    area((-2.6,-3.0,3.6),(0,0,.4),1.8,170,(1,.96,.9));area((2.8,.8,2.4),(0,0,.4),1.0,110,(1,.9,.85));area((0,-4,.9),(0,0,.4),1.6,22)
    camera(lambda t:(Vector((0,-4.3,1.55)),Vector((0,0,.44)),118,Vector((0,0,.4)),11));[setattr(o,p,fn(0)) for o,p,fn in ANIM];[f(0) for f in STAT];sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.resolution_x=sc.render.resolution_y=int(os.environ.get('PX',620));sc.cycles.samples=int(os.environ.get('SM',24));sc.render.filepath=sys.argv[1];bpy.ops.render.render(write_still=True)
