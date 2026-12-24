import bpy,math,random,sys
from mathutils import Vector
argv=sys.argv[1:];OUT=argv[0];FR=[int(x) for x in argv[1].split(',')] if ',' in argv[1] else list(range(*map(int,argv[1].split(':'))));W,H,SP=int(argv[2]),int(argv[3]),int(argv[4]);TH=int(argv[5])
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.12;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=8;cy.transmission_bounces=8;cy.glossy_bounces=4;cy.diffuse_bounces=2;cy.caustics_reflective=False;cy.caustics_refractive=True;cy.sample_clamp_indirect=6;cy.blur_glossy=.6
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.threads_mode='FIXED';sc.render.threads=TH;sc.render.use_persistent_data=True;sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='Khronos PBR Neutral'
sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=.5;sc.render.fps=30
def lin(h):return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))+(1,)
def mat(n,c,r=.3,m=0,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    for a,v in k.items():b.inputs[a].default_value=v
    return M
def smooth(o,ang=40):
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.shade_auto_smooth(angle=math.radians(ang));o.select_set(False)
def lathe(n,prof,M,seg=160,uv=False):
    v=[];f=[];
    for r,z in prof:
        for i in range(seg):a=i/seg*2*math.pi;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg):k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);me.materials.append(M)
    if uv:
        L=me.uv_layers.new();z0,z1=prof[0][1],prof[-1][1]
        for p in me.polygons:
            for li in p.loop_indices:
                vi=me.loops[li].vertex_index;i=vi%seg;u=i/seg
                if p.index%seg==seg-1 and i==0:u=1
                L.data[li].uv=(u,(v[vi][2]-z0)/(z1-z0))
    smooth(o,50);return o
world=bpy.data.worlds.new('w');sc.world=world;world.use_nodes=True;nt=world.node_tree;nt.nodes.clear();N=nt.nodes.new;ln=nt.links.new
tc,mp,env,bg,out=N('ShaderNodeTexCoord'),N('ShaderNodeMapping'),N('ShaderNodeTexEnvironment'),N('ShaderNodeBackground'),N('ShaderNodeOutputWorld');env.image=bpy.data.images.load(D+'m/studio_small_09.hdr');ln(tc.outputs['Generated'],mp.inputs[0]);ln(mp.outputs[0],env.inputs[0]);ln(env.outputs[0],bg.inputs[0]);ln(bg.outputs[0],out.inputs[0]);bg.inputs[1].default_value=.9
SETS=[]
def begin():return set(bpy.data.objects)
def end(s,**k):
    e=bpy.data.objects.new('set',None);sc.collection.objects.link(e);new=[o for o in bpy.data.objects if o not in s and o is not e]
    for o in new:
        if o.parent is None:o.parent=e
    SETS.append(dict(e=e,objs=new,**k))
random.seed(4)
# ── cold can ─────────────────────────
s=begin();alu=mat('alu','#c9ccd0',.22,1);lbm=mat('label','#ffffff',.34,.35,**{'Coat Weight':.6,'Coat Roughness':.08});t=lbm.node_tree;im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'label.png');t.links.new(im.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
R=.33
lathe('body',[(R,.10),(R,1.02)],lbm,uv=True)
sh=[(R-.10*(1-math.cos(x*math.pi/2))**.9*.75,1.02+.13*math.sin(x*math.pi/2)) for x in[i/10 for i in range(11)]];lathe('neck',sh+[(.258,1.165),(.268,1.175),(.272,1.187),(.266,1.198),(.255,1.198),(.248,1.185),(.243,1.150),(.232,1.144),(.222,1.152),(.0001,1.152)],alu)
lathe('foot',[(R,.10),(R-.012,.07),(R-.05,.025),(R-.075,.0),(R-.095,.0),(R-.11,.02),(.12,.055),(.0001,.065)],alu)
bpy.ops.mesh.primitive_torus_add(major_radius=.055,minor_radius=.012,location=(0,-.075,1.166),major_segments=48);o=bpy.context.object;o.scale=(1,1.25,.6);o.data.materials.append(alu);smooth(o)
bpy.ops.mesh.primitive_cylinder_add(radius=.045,depth=.012,location=(0,.012,1.162));o=bpy.context.object;o.scale=(1,1.2,1);o.data.materials.append(alu);smooth(o)
wat=mat('water','#ffffff',.0,0,**{'IOR':1.33,'Transmission Weight':1.0});bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12);dr=bpy.context.object;dr.data.materials.append(wat);smooth(dr,180);dm=dr.data;bpy.data.objects.remove(dr)
pts=[]
def drop(z,a,r,st=1):
    for z2,a2,r2 in pts:
        if (z-z2)**2+((a-a2)*R)**2<((r+r2)*1.02)**2:return
    pts.append((z,a,r));o=bpy.data.objects.new('d',dm);sc.collection.objects.link(o);o.location=(R*math.cos(a),R*math.sin(a),z);o.rotation_euler=(0,0,a);o.scale=(r*.42,r*random.uniform(.85,1.1),r*st)
for _ in range(70):drop(random.uniform(.14,.98),random.uniform(0,6.28),random.uniform(.012,.021),random.uniform(1,1.5))
for _ in range(420):drop(random.uniform(.12,1.0),random.uniform(0,6.28),random.uniform(.005,.011),random.uniform(1,1.25))
for _ in range(1500):drop(random.uniform(.11,1.01),random.uniform(0,6.28),random.uniform(.0016,.0045))
end(s,c='#FF9A1F',z=.60,d=3.55,h=.35,lens=70,a0=-90)
# ── diamond ring ─────────────────────
s=begin();gold=mat('gold','#f3c777',.10,1);dia=mat('dia','#ffffff',0,0,**{'IOR':2.42,'Transmission Weight':1.0})
def brill(r,seg=16):
    v=[];rings=[(.56,.162,8,0),(.80,.10,8,.5),(1,.012,16,0),(1,-.012,16,0),(.52,-.42,8,.5)]
    ix=[]
    for q,z,n,of in rings:ix.append(len(v));v+=[(r*q*math.cos((i+of)/n*2*math.pi),r*q*math.sin((i+of)/n*2*math.pi),r*z*2) for i in range(n)]
    v.append((0,0,-.86*r));me=bpy.data.meshes.new('b');import bmesh;b=bmesh.new();[b.verts.new(x) for x in v];bmesh.ops.convex_hull(b,input=b.verts);bmesh.ops.dissolve_limit(b,angle_limit=.004,verts=b.verts,edges=b.edges);b.to_mesh(me);me.materials.append(dia);return me
bpy.ops.mesh.primitive_torus_add(major_radius=.42,minor_radius=.036,major_segments=200,minor_segments=40,rotation=(math.pi/2,0,0),location=(0,0,.45));o=bpy.context.object;o.scale=(1,1,1.25);o.data.materials.append(gold);smooth(o,180)
B=brill(.17);g=bpy.data.objects.new('g',B);sc.collection.objects.link(g);g.location=(0,0,1.055)
def tube(p,r,M):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=8;cu.use_fill_caps=True;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(p)-1)
    for b,q in zip(sp.bezier_points,p):b.co=q;b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);cu.materials.append(M)
for i in range(6):
    a=(i+.5)/6*2*math.pi;c,q=math.cos(a),math.sin(a);tube([(c*.02,q*.02,.885),(c*.10,q*.10,.965),(c*.172,q*.172,1.05),(c*.158,q*.158,1.092)],.0125,gold)
bpy.ops.mesh.primitive_torus_add(major_radius=.09,minor_radius=.010,location=(0,0,.957));o=bpy.context.object;o.data.materials.append(gold);smooth(o,180)
P=brill(.030)
for sd in(-1,1):
    for i in range(11):
        a=math.pi/2+sd*(.27+i*.135);n=Vector((math.cos(a),0,math.sin(a)));o=bpy.data.objects.new('p',P);sc.collection.objects.link(o);o.location=Vector((0,0,.45))+n*.462;o.rotation_euler=n.to_track_quat('Z','Y').to_euler()
end(s,c='#5B0F2A',z=.66,d=3.9,h=.6,lens=75,a0=-60,sc=1.0)
def ph(name,rot=(0,0,0),size=1.1,**k):
    s=begin();bpy.ops.import_scene.gltf(filepath=D+f'm/{name}/{name}.gltf');new=[o for o in bpy.data.objects if o not in s]
    e=bpy.data.objects.new('i',None);sc.collection.objects.link(e)
    for o in new:
        if o.parent is None:o.parent=e
    e.rotation_euler=rot;bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];lo=Vector([min(p[i] for p in P) for i in range(3)]);hi=Vector([max(p[i] for p in P) for i in range(3)]);f=size/max(hi-lo);e.scale=(f,)*3;e.location=-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))*f;print(name,'dims',(hi-lo)*f);end(s,z=(hi.z-lo.z)*f/2,**k)
ph('vintage_pocket_watch',rot=(0,0,0),size=1.25,c='#0E3B2E',d=3.9,h=.35,lens=70,a0=-100)
ph('mid_century_lounge_chair',size=1.2,c='#E3B23C',d=4.5,h=.55,lens=70,a0=-60)
# backdrop turns with the camera, so the set is always clean
rig=bpy.data.objects.new('rig',None);sc.collection.objects.link(rig);v=[];n=24;prof=[(-6,0),(3,0)]+[(3+3*math.sin(i/n*math.pi/2),3-3*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(6,14)]
for y,z in prof:v+=[(-14,y,z),(14,y,z)]
me=bpy.data.meshes.new('cyc');me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);cyc=bpy.data.objects.new('cyc',me);sc.collection.objects.link(cyc);cyc.parent=rig;bk=mat('bk','#ffffff',.42,0,**{'Specular IOR Level':.4});me.materials.append(bk)
for p in me.polygons:p.use_smooth=True
def area(loc,sz,e,rx,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.parent=rig;o.location=loc;o.rotation_euler=(Vector((0,0,.6))-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-2.6,-.6,2.6),1.6,95,0);area((2.4,1.6,1.8),1.0,80,0,(1,.93,.85));area((0,1.2,4),2.5,60,0)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);cam.parent=rig;sc.camera=cam;cd.dof.use_dof=True;cd.dof.aperture_fstop=5.6;cd.sensor_fit='VERTICAL';cd.sensor_height=36
# camera chain: each object gets 45 frames; angle eases out of a whip and accelerates into the next one
def ang(u): # u 0..1 in the shot, degrees relative to the hero view
    a=-150*(1-u/.30)**3 if u<.30 else 0;b=170*((u-.74)/.26)**3 if u>.74 else 0;return a+b+(u-.5)*46
def setf(f):
    k=min(3,f//45);u=(f-k*45)/45;S=SETS[k];rig.rotation_euler=(0,0,math.radians(S['a0']+90+ang(u)));z=S['d']*(1+.55*max(0,1-u/.3)**3-.25*max(0,(u-.74)/.26)**3);cam.location=(0,-z,S['z']+S['h']);cam.rotation_euler=(Vector((0,0,S['z']))-cam.location).to_track_quat('-Z','Y').to_euler();cd.lens=S['lens'];cd.dof.focus_distance=max(.5,z-.3)
    return k
last=-1
for f in FR:
    k=f//45 if f<180 else 3
    if k!=last:
        for i,S in enumerate(SETS):
            for o in S['objs']:o.hide_render=i!=k
        bk.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(SETS[k]['c']);last=k
    for g_,off in((f-1,-1),(f,0),(f+1,1)):
        g=min(max(g_,k*45),k*45+44) if off else f
        setf(g);d=f+1000
        for o,p in((rig,'rotation_euler'),(cam,'location'),(cam,'rotation_euler')):o.keyframe_insert(p,frame=d+off)
        cd.keyframe_insert('lens',frame=d+off)
    fp=f'{OUT}/{f:04d}.png'
    if os.path.exists(fp):continue
    sc.frame_set(f+1000);sc.render.filepath=fp;bpy.ops.render.render(write_still=True)
