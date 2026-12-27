# Three phones, three invented shops: the real product comes out of the screen. python shop.py outDir start:end:step width height samples
from rig import *
C=json.load(open(H+'cues.json'));SCR=os.environ.get('SHOP',H+'shop-frames')+'/';T=C['sites']+[C['shopEnd']]
bg=world(H+'m/studio.hdr',.42)
al=mat('alu','#2b2c33',.22,1);gl=mat('glass','#050508',.06)
ims=[];SETS=[]
floor=mat('floor','#ffffff',.38);COL=['#C9501C','#EBA3B2','#0E5A34']
v=[];n=20;prof=[(-9,0),(2.6,0)]+[(2.6+3*math.sin(i/n*math.pi/2),3-3*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(5.6,14)]
for y,z in prof:v+=[(-16,y,z),(16,y,z)]
me=bpy.data.meshes.new('cyc');me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);add('cyc',me,floor)
for p in me.polygons:p.use_smooth=True
def phone(i):
    PH=empty((0,0,.30));rbox(.76,.085,1.56,al,(0,0,0),.028,PH,5);me=bpy.data.meshes.new('s');w,h,r=.34,.7367,.085;v=[]
    for cx,cy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for j in range(13):a=math.radians(a0+90*j/12);v.append((cx*(w-r)+r*math.cos(a),0,cy*(h-r)+r*math.sin(a)))
    me.from_pydata(v,[],[list(range(len(v)))]);uv=me.uv_layers.new()
    for l in me.loops:p=v[l.vertex_index];uv.data[l.index].uv=((i+(p[0]+w)/(2*w))/3,1-(1-(p[2]+h)/(2*h))*1)
    M=mat('scr%d'%i,'#000000');N=M.node_tree;N.nodes.clear();im=N.nodes.new('ShaderNodeTexImage');em=N.nodes.new('ShaderNodeEmission');ou=N.nodes.new('ShaderNodeOutputMaterial');N.links.new(im.outputs[0],em.inputs[0]);N.links.new(em.outputs[0],ou.inputs[0]);ims.append(im)
    o=add('scr',me,M,(0,-.0465,.78),PH);rbox(.72,.004,1.52,gl,(0,-.0425,.02),.002,PH,1);return PH
def prod(n,size,i):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=H+f'm/{n}/{n}.gltf');new=[o for o in bpy.data.objects if o not in a];e=empty()
    for o in new:
        if o.parent is None:o.parent=e
    bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];lo=[min(p[k] for p in P) for k in range(3)];hi=[max(p[k] for p in P) for k in range(3)];s=size/max(hi[k]-lo[k] for k in range(3))
    for o in new:
        if o.parent is e:o.location-=Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2))
    return e,s
for i,(n,sz,rz) in enumerate((('mid_century_lounge_chair',1.08,-25),('strawberry_chocolate_cake',.92,20),('potted_plant_04',1.0,0))):
    PH=phone(i);e,s=prod(n,sz,i);t0=T[i]
    dl,du,sp=(.12,.42,200) if i==0 else (.03,.30,70)
    def K(t,t0=t0,dl=dl,du=du):return back((t-t0-dl)/du),ease((t-t0-dl)/(du*2.1))
    anim(PH,'location',lambda t,t0=t0:(-.10*ease((t-t0-.1)/.6),0,.30+.05*math.sin((t-t0)*2.2)*cl((t-t0)*2)))
    anim(PH,'rotation_euler',lambda t,t0=t0:(math.radians(-4*ease((t-t0-.1)/.6)),0,math.radians(-16*ease((t-t0-.1)/.7))))
    anim(e,'location',lambda t,K=K,t0=t0:(.24*K(t)[0],-.06-.95*K(t)[0],.96-.42*K(t)[1]+.06*math.sin((t-t0)*2.6+1)))
    anim(e,'rotation_euler',lambda t,K=K,rz=rz,t0=t0,sp=sp:(math.radians(10)*(1-K(t)[1]),0,math.radians(rz-sp*(1-K(t)[1])+22*(t-t0))))
    anim(e,'scale',lambda t,K=K,s=s:(s*(.35+.65*K(t)[0]),)*3)
    SETS.append((PH,e))
key=area((-3.2,-3.6,4.6),(0,0,.8),2.2,330,(1,.96,.9));area((3.4,1.4,3.2),(0,0,.9),1.2,190,(1,.9,.8));area((0,-5,1),(0,0,.8),2,40)
def idx(t):return max([k for k in range(3) if t>=T[k]-1e-4] or [0])
def st(t):
    i=idx(t);floor.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(COL[i]);f=int(round(t*30))
    for k,(PH,e) in enumerate(SETS):
        for o in PH.children_recursive:o.hide_render=k!=i
        for o in e.children_recursive:o.hide_render=k!=i or t<T[k]+(.12 if k==0 else .03)
    ims[i].image.filepath=SCR+f'{f:04d}.jpg';ims[i].image.reload()
f0=SCR+f"{int(T[0]*30)+5:04d}.jpg"
for im in ims:im.image=bpy.data.images.load(f0,check_existing=False)
each(st)
D0=.68/(2*math.tan(math.atan(18/50))*9/16)
def shot(t):
    i=idx(round(t*30)/30);u=t-T[i];L=T[i+1]-T[i];g=Vector((.10,-.35,.92));a=math.radians([-14,16,-12][i]*(1-u/L*1.5));w=Vector((.1+4.6*math.sin(a),-4.6*math.cos(a),1.35));p=w
    if i==0:
        k=io((u+.05)/.62);s0=Vector((0,-.047,1.08));p=(s0+Vector((0,-D0,0))).lerp(w,k);g=s0.lerp(g,k)
    else:
        k=max(0,1-u/.22)**3;p=w+Vector((4.5*k*(1 if i==1 else -1),0,0));g=g+Vector((4.5*k*(1 if i==1 else -1),0,0))
    e=max(0,1-(L-u)/.13)**2;d=-1 if i==0 else 1
    if i==2:d=0
    p=p+Vector((-3*e*d*-1*-1,0,0));g=g+Vector((-3*e*d,0,0));return p,g,50,Vector((.2,-.6,.8)) if i or u>.35 else Vector((0,0,1)),5.6*.14
camera(shot)
if __name__=='__main__':main()
