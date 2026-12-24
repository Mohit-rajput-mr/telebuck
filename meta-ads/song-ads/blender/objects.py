import bpy,math,random,sys
from mathutils import Vector
argv=sys.argv[1:];MODE,NAME,OUT=argv[:3];FR=[int(x) for x in argv[3].split(',')] if ',' in argv[3] else list(range(*map(int,argv[3].split(':'))));W,H,SP=map(int,argv[4:7]);TH=4
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.12;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=8;cy.transmission_bounces=8;cy.glossy_bounces=4;cy.diffuse_bounces=2;cy.caustics_reflective=False;cy.caustics_refractive=True;cy.sample_clamp_indirect=6;cy.blur_glossy=.6
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.threads_mode='FIXED';sc.render.threads=TH;sc.render.use_persistent_data=True;sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='Khronos PBR Neutral'
sc.render.use_motion_blur=False;sc.render.motion_blur_shutter=.5;sc.render.fps=30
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

def bbox():
    bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in bpy.data.objects if o.type in('MESH','CURVE') for c in o.bound_box];return Vector([min(p[i] for p in P) for i in range(3)]),Vector([max(p[i] for p in P) for i in range(3)])
def imp(name,size):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=D+f'm/{name}/{name}.gltf');new=[o for o in bpy.data.objects if o not in before];e=bpy.data.objects.new('i',None);sc.collection.objects.link(e)
    for o in new:
        if o.parent is None:o.parent=e
    lo,hi=bbox();f=size/max(hi-lo);e.scale=(f,)*3;e.location=-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))*f
def b_can():
    global R
    alu=mat('alu','#c9ccd0',.22,1);lbm=mat('label','#ffffff',.34,.35,**{'Coat Weight':.6,'Coat Roughness':.08});t=lbm.node_tree;im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'label.png');t.links.new(im.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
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
def b_ring():
    gold=mat('gold','#f3c777',.10,1);dia=mat('dia','#ffffff',0,0,**{'IOR':2.42,'Transmission Weight':1.0})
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
def cake():
    imp('strawberry_chocolate_cake',1.0);w=mat('cer','#f4f1ec',.12,0,**{'Coat Weight':.8});
    for o in list(bpy.data.objects):
        if o.parent is None:o.location.z+=.40
    lathe('stand',[(.0001,.0),(.26,.0),(.275,.012),(.26,.028),(.12,.06),(.055,.12),(.045,.2),(.055,.30),(.13,.345),(.50,.36),(.575,.372),(.585,.385),(.575,.398),(.50,.402),(.0001,.402)],w)
def box():
    import bmesh
    me=bpy.data.meshes.new('b');b=bmesh.new();bmesh.ops.create_cube(b,size=1);uv=b.loops.layers.uv.new()
    for f in b.faces:
        n=f.normal;f.material_index=1 if abs(n.x)>.5 else 2 if abs(n.z)>.5 else 0
        for l in f.loops:
            c=l.vert.co;l[uv].uv=((c.x*(-1 if n.y>0 else 1)+.5,c.z+.5) if abs(n.y)>.5 else (c.y*(1 if n.x>0 else -1)+.5,c.z+.5) if abs(n.x)>.5 else (c.x+.5,c.y+.5))
    b.to_mesh(me);o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);o.scale=(1.05,.8,.78);o.location.z=.39
    for n in('front','plain','top'):
        M=mat(n,'#ffffff',.72);t=M.node_tree;i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+f'box_{n}.png');bs=t.nodes['Principled BSDF'];t.links.new(i.outputs[0],bs.inputs['Base Color']);u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.25;u.inputs['Distance'].default_value=.004;t.links.new(i.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],bs.inputs['Normal']);me.materials.append(M)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);m=o.modifiers.new('b','BEVEL');m.width=.012;m.segments=4;smooth(o)
def logo():
    import addon_utils;addon_utils.enable('io_curve_svg');b=set(bpy.data.objects);bpy.ops.import_curve.svg(filepath='/home/user/telebuck/meta-ads/song-ads/film-7-any-brand/a/mark.svg');new=[o for o in bpy.data.objects if o not in b]
    for i,o in enumerate(new):
        o.data.dimensions='2D';o.data.fill_mode='BOTH';o.data.extrude=.0085;o.data.bevel_depth=.0014;o.data.bevel_resolution=5;o.data.resolution_u=4
    lo,hi=bbox();e=bpy.data.objects.new('i',None);sc.collection.objects.link(e)
    for o in new:o.parent=e
    f=1.15/(hi.y-lo.y);print('svg',lo,hi,len(new));e.scale=(f,)*3;e.rotation_euler=(math.pi/2,0,0);e.location=(-(lo.x+hi.x)/2*f,(lo.z+hi.z)/2*f,-lo.y*f)
    org=mat('or','#FF6A00',.2,0,**{'Coat Weight':1.0,'Coat Roughness':.03});pur=mat('pu','#5a28f0',.2,0,**{'Coat Weight':1.0,'Coat Roughness':.03})
    t=pur.node_tree;g=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin('#7A16EE');r.color_ramp.elements[1].color=lin('#1c4cff');t.links.new(g.outputs['Generated'],x.inputs[0]);t.links.new(x.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    for o in new:
        o.data.materials.clear();o.data.materials.append(pur if o is new[0] else org)
# a0 hero camera angle, el camera height angle, fh frame height in units
O=dict(can=(b_can,-82,9,1.36),ring=(b_ring,-62,12,1.34),watch=(lambda:imp('vintage_pocket_watch',1.25),-90,5,1.38),cake=(cake,-90,14,1.58),chair=(lambda:imp('mid_century_lounge_chair',1.2),-62,10,1.62),box=(box,-62,20,1.52),logo=(logo,-90,2,1.5))
rig=bpy.data.objects.new('rig',None);sc.collection.objects.link(rig);cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);cam.parent=rig;sc.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=36
def area(loc,sz,e,tgt=(0,0,.6),col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=e;l.color=col
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.parent=rig;o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def aim(p,t):cam.location=p;cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
os.makedirs(OUT,exist_ok=True)
def go(i):
    fp=f'{OUT}/{i:03d}.png'
    if os.path.exists(fp):return
    sc.render.filepath=fp;bpy.context.view_layer.update();bpy.ops.render.render(write_still=True)
if MODE=='tt':
    f,a0,el,fh=O[NAME];f();lo,hi=bbox();print(NAME,lo,hi);zc=(lo.z+hi.z)/2;sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';fov=math.radians(14);cd.lens=18/math.tan(fov/2);d=fh/2/math.tan(fov/2);el=math.radians(el);T=(0,0,zc);aim((0,-d*math.cos(el),zc+d*math.sin(el)),T)
    area((-2.6,-1.2,2.4),1.4,110,T);area((2.6,.9,1.6),.9,90,T,(1,.94,.88));area((0,1.4,3.6),2.2,60,T)
    ANG=[-40+2*i for i in range(41)]+[50+10*i for i in range(27)]
    for i in FR:rig.rotation_euler=(0,0,math.radians(a0+90+ANG[i]));go(i)
else:
    f=O[NAME][0];f();lo,hi=bbox();bg.inputs[1].default_value=dict(ring=.26,can=.30,watch=.22).get(NAME,.12);cd.dof.use_dof=True
    # a = camera angle start/end, r distance, h height above target, t target, fs f-stop, lens
    M=dict(can=dict(a=(-128,-104),r=(1.45,1.25),h=(.22,.30),t=((.0,0,.93),(0,0,.90)),fs=3.2,lens=66,foc=.31),
     watch=dict(a=(-72,-88),r=(1.05,.86),h=(.12,.02),t=((.10,0,.52),(.0,0,.44)),fs=2.4,lens=60,foc=.10),
     cake=dict(a=(-104,-84),r=(1.3,1.15),h=(.48,.36),t=((0,0,.74),(0,0,.72)),fs=2.4,lens=62,foc=.25),
     ring=dict(a=(-86,-60),r=(1.25,1.02),h=(.34,.26),t=((0,0,1.0),(0,0,1.0)),fs=2.6,lens=70,foc=.08))[NAME]
    area((-1.9,1.5,1.5),.35,130,(0,0,.6),(1,.86,.7),2.6);area((1.9,1.2,1.2),.3,120,(0,0,.6),(.72,.82,1),2.6);area((-1.2,-1.4,2.6),.8,dict(watch=75).get(NAME,28),(0,0,.7))
    me=bpy.data.meshes.new('fl');me.from_pydata([(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[],[(0,1,2,3)]);fo=bpy.data.objects.new('fl',me);sc.collection.objects.link(fo);me.materials.append(mat('fl','#0a0a0c',.28))
    N=24
    for i in FR:
        u=i/(N-1);m=lambda k:k[0]+(k[1]-k[0])*u;T=Vector(M['t'][0]).lerp(Vector(M['t'][1]),u);rig.rotation_euler=(0,0,math.radians(m(M['a'])+90));aim((0,-m(M['r']),T.z+m(M['h'])),T);cd.lens=M['lens'];cd.dof.aperture_fstop=M['fs']*.35;cd.dof.focus_distance=max(.1,math.hypot(m(M['r']),m(M['h']))-M['foc']);go(i)
