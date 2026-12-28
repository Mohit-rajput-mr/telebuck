"""Small Blender (bpy) modelling helpers used by models.py"""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
PI=math.pi
_m={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(hexc,rough=.5,metal=0,emit=0,name=None):
    k=(hexc,rough,metal,emit,name)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(name or hexc.strip('#')); m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(hexc); b.inputs['Emission Strength'].default_value=emit
    m.use_backface_culling=False
    _m[k]=m; return m
def obj(bm,m,name='p',smooth=True,angle=40):
    me=bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
        sharp(o,angle)
    return o
def sharp(o,angle=40):
    bm=bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(angle): e.smooth=False
    bm.to_mesh(o.data); bm.free()
def bev(o,w=.03,seg=3,angle=35):
    md=o.modifiers.new('b','BEVEL'); md.width=w; md.segments=seg; md.limit_method='ANGLE'; md.angle_limit=math.radians(angle); md.harden_normals=False
    apply(o); 
    for p in o.data.polygons: p.use_smooth=True
    sharp(o,50); return o
def sub(o,n=2):
    md=o.modifiers.new('s','SUBSURF'); md.levels=n; md.render_levels=n; apply(o)
    for p in o.data.polygons: p.use_smooth=True
    return o
def solid(o,t=.05):
    md=o.modifiers.new('t','SOLIDIFY'); md.thickness=t; md.offset=0; apply(o); return o
def cut(o,c):
    md=o.modifiers.new('c','BOOLEAN'); md.object=c; md.operation='DIFFERENCE'; md.solver='EXACT'; apply(o); bpy.data.objects.remove(c); sharp(o,35); return o
def apply(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
def T(o,loc=(0,0,0),rot=(0,0,0),s=1):
    s=(s,s,s) if not hasattr(s,'__len__') else s
    M=Matrix.LocRotScale(Vector(loc),Euler([math.radians(a) for a in rot]),Vector(s)); o.data.transform(M)
    if s[0]*s[1]*s[2]<0: o.data.flip_normals()
    return o
def box(sx,sy,sz,m,loc=(0,0,0),rot=(0,0,0),b=.03,seg=3,name='box'):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    o=obj(bm,m,name); 
    if b: bev(o,min(b,min(sx,sy,sz)*.45),seg)
    return T(o,loc,rot)
def cyl(r,h,m,loc=(0,0,0),rot=(0,0,0),r2=None,n=40,b=0,name='cyl',seg=2):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    o=obj(bm,m,name); 
    if b: bev(o,b,seg)
    return T(o,loc,rot)
def sph(r,m,loc=(0,0,0),s=1,n=32,name='sph',rot=(0,0,0)):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2,radius=r); return T(obj(bm,m,name,angle=180),loc,rot,s)
def ico(r,m,loc=(0,0,0),s=1,d=1,jit=0,seed=1,flat=True,name='ico',rot=(0,0,0)):
    rd=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=d,radius=r)
    for v in bm.verts: v.co*=1+(rd.random()-.5)*jit
    return T(obj(bm,m,name,smooth=not flat,angle=180),loc,rot,s)
def tor(R,r,m,loc=(0,0,0),rot=(0,0,0),n=48,k=14,arc=1,name='tor',s=1):
    return T(tube([(R*math.cos(2*PI*arc*i/n),R*math.sin(2*PI*arc*i/n),0) for i in range(n if arc==1 else n+1)],r,m,k,closed=arc==1,name=name),loc,rot,s)
def lathe(prof,m,n=48,loc=(0,0,0),rot=(0,0,0),name='lathe',angle=35,s=1,arc=1):
    """prof: [(radius,z)...] revolved around Z"""
    bm=bmesh.new(); rings=[]; N=n if arc==1 else n+1
    for r,z in prof:
        if r<1e-5: rings.append([bm.verts.new((0,0,z))])
        else: rings.append([bm.verts.new((r*math.cos(2*PI*arc*i/n),r*math.sin(2*PI*arc*i/n),z)) for i in range(N)])
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            j=(i+1)%N if arc==1 else i+1
            if len(a)==1 and len(b)==1: continue
            if len(a)==1: f=(a[0],b[j],b[i])
            elif len(b)==1: f=(a[i],a[j],b[0])
            else: f=(a[i],a[j],b[j],b[i])
            try: bm.faces.new(f)
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return T(obj(bm,m,name,angle=angle),loc,rot,s)
def catmull(pts,k=6,closed=False):
    P=[Vector(p) for p in pts]; n=len(P); out=[]
    for i in range(n if closed else n-1):
        g=lambda j:P[j%n] if closed else P[max(0,min(n-1,j))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in range(k):
            u=t/k; out.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    if not closed: out.append(P[-1])
    return out
def tube(pts,r,m,k=12,closed=False,name='tube',smoothk=0):
    if smoothk: pts=catmull(pts,smoothk,closed)
    P=[Vector(p) for p in pts]; n=len(P); R=r if hasattr(r,'__call__') else (lambda t:r)
    bm=bmesh.new(); rings=[]; up=None
    for i,p in enumerate(P):
        t=(P[(i+1)%n]-P[i-1]) if closed else (P[min(n-1,i+1)]-P[max(0,i-1)]); t.normalize()
        if up is None: up=Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0))
        x=t.cross(up); x.normalize(); y=x.cross(t); y.normalize(); up=y
        rr=R(i/max(1,n-1)); rings.append([bm.verts.new(p+x*rr*math.cos(2*PI*j/k)+y*rr*math.sin(2*PI*j/k)) for j in range(k)])
    for i in range(n if closed else n-1):
        a,b=rings[i],rings[(i+1)%n]
        for j in range(k): bm.faces.new((a[j],a[(j+1)%k],b[(j+1)%k],b[j]))
    if not closed: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return obj(bm,m,name,angle=60)
def poly(pts,h,m,loc=(0,0,0),rot=(0,0,0),b=0,name='poly',seg=2,smoothk=0,s=1,angle=40):
    """2D outline in XY extruded along Z"""
    if smoothk: pts=[(v.x,v.y) for v in catmull([(x,y,0) for x,y in pts],smoothk,True)]
    bm=bmesh.new(); vs=[bm.verts.new((x,y,-h/2)) for x,y in pts]; f=bm.faces.new(vs)
    r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); o=obj(bm,m,name,angle=angle)
    if b: bev(o,b,seg,30)
    return T(o,loc,rot,s)
def blob(verts,faces,m,n=2,name='blob',loc=(0,0,0),rot=(0,0,0),s=1):
    bm=bmesh.new(); vs=[bm.verts.new(v) for v in verts]; [bm.faces.new([vs[i] for i in f]) for f in faces]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return T(sub(obj(bm,m,name),n),loc,rot,s)
def dup(o,loc=(0,0,0),rot=(0,0,0),s=1,m=None):
    d=o.copy(); d.data=o.data.copy(); bpy.context.scene.collection.objects.link(d)
    if m: d.data.materials.clear(); d.data.materials.append(m)
    return T(d,loc,rot,s)
def ring(o,n,axis=(0,0,1),start=0):
    out=[o]
    for i in range(1,n):
        d=dup(o); d.data.transform(Matrix.Rotation(2*PI*i/n+start,4,Vector(axis))); out.append(d)
    return out
def part(name,*os):
    """join objects into one named part"""
    fl=[]; 
    for o in os: fl+=o if isinstance(o,(list,tuple)) else [o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in fl: o.select_set(True)
    bpy.context.view_layer.objects.active=fl[0]
    if len(fl)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name; o.data.name=name
    c=sum((Vector(b) for b in o.bound_box),Vector())/8
    o.data.transform(Matrix.Translation(-c)); o.location=c
    return o
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True,export_animations=False,export_texcoords=False,export_yup=True)
