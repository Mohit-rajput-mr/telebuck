# Shared Blender helpers: every movement is a function of song time, so any machine can render any frame.
import bpy,math,os,json,sys,random
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__))+'/'
E=json.load(open(H+"events.json"));BT=.70061;ST=BT/4;NK=22 # beat 22 is silent, the drop is beat 23
q=lambda b,s=0:.4945+BT*b+ST*s
cl=lambda x,a=0,b=1:max(a,min(b,x));mix=lambda a,b,k:a+(b-a)*k
io=lambda k:(lambda k:4*k**3 if k<.5 else 1-(-2*k+2)**3/2)(cl(k))
ease=lambda k:1-(1-cl(k))**4
back=lambda k:(lambda k:1+2.2*(k-1)**3+1.2*(k-1)**2)(cl(k))
def press(t,A,down=.045,hold=.05,up=.16): # 1 exactly on the hit
    v=0
    for a in A:
        s=t-a
        if -down<s<0:v=max(v,(1+s/down)**2)
        elif 0<=s<hold+up:v=max(v,1 if s<hold else (1-(s-hold)/up)**2)
    return v
def flash(t,A,k=7):
    v=0
    for a in A:
        if t>=a-.017:v=max(v,math.exp(-k*max(0,t-a)))
    return v
def lin(h):return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))+(1,)
def lerpc(a,b,k):a,b=lin(a),lin(b);return tuple(mix(x,y,cl(k)) for x,y in zip(a,b))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.08;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=6;cy.transmission_bounces=4;cy.glossy_bounces=3;cy.diffuse_bounces=2;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=5
sc.render.threads_mode='FIXED';sc.render.threads=4;sc.render.use_persistent_data=True;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94;sc.view_settings.view_transform='Khronos PBR Neutral';sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=.5;sc.render.fps=30
def mat(n,c,r=.4,m=0,em=None,**k):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if em:b.inputs['Emission Color'].default_value=lin(em);b.inputs['Emission Strength'].default_value=0
    for a,v in k.items():b.inputs[a].default_value=v
    return M
def B(M):return M.node_tree.nodes['Principled BSDF'].inputs
def add(n,data,M=None,p=(0,0,0),par=None):
    o=bpy.data.objects.new(n,data);sc.collection.objects.link(o);o.location=p
    if M:data.materials.append(M)
    if par:o.parent=par
    return o
def empty(p=(0,0,0),par=None):return add('e',None,None,p,par)
def smooth(o,a=40):
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.shade_auto_smooth(angle=math.radians(a));o.select_set(False)
def rbox(w,d,h,M,p=(0,0,0),r=.02,par=None,seg=4,corner=None): # p = centre of the bottom face; corner = bigger radius seen from above
    import bmesh
    me=bpy.data.meshes.new('b');b=bmesh.new()
    if corner:
        n=8;v=[]
        for cx,cy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for i in range(n+1):a=math.radians(a0+90*i/n);v.append(b.verts.new((cx*(w/2-corner)+corner*math.cos(a),cy*(d/2-corner)+corner*math.sin(a),0)))
        f=b.faces.new(v);g=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,verts=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)],vec=(0,0,h));bmesh.ops.recalc_face_normals(b,faces=b.faces)
    else:
        bmesh.ops.create_cube(b,size=1)
        for x in b.verts:x.co=(x.co.x*w,x.co.y*d,(x.co.z+.5)*h)
    b.to_mesh(me);o=add('b',me,M,p,par);m=o.modifiers.new('b','BEVEL');m.width=r;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(50);smooth(o,50);return o
def lathe(prof,M,p=(0,0,0),seg=96,par=None,a=50):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg):t=i/seg*2*math.pi;v.append((r*math.cos(t),r*math.sin(t),z))
    for j in range(len(prof)-1):
        for i in range(seg):k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=add('l',me,M,p,par);smooth(o,a);return o
FN={}
def label(s,size,M,p=(0,0,0),font='host',al='CENTER',par=None,ex=.0008,rot=(0,0,0)):
    c=bpy.data.curves.new('t','FONT');FN.setdefault(font,bpy.data.fonts.load(H+f'a/{font}.ttf'));c.font=FN[font];c.body=s;c.size=size;c.align_x=al;c.align_y='CENTER';c.extrude=ex;o=add('t',c,M,p,par);o.rotation_euler=rot;return o
def area(loc,tgt,sz,e,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=e;l.color=col
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=add('a',l,None,loc);o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def world(hdr,s):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(hdr);b=nt.nodes.new('ShaderNodeBackground');o=nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(e.outputs[0],b.inputs[0]);nt.links.new(b.outputs[0],o.inputs[0]);b.inputs[1].default_value=s;return b
ANIM=[];STAT=[]   # moving things (motion blurred) and per-frame settings
def anim(o,path,fn):ANIM.append((o,path,fn))
def each(fn):STAT.append(fn)
cd=bpy.data.cameras.new('c');cam=add('c',cd);sc.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
def camera(fn): # fn(t) -> position, target, lens, focus point, f-stop
    last=[None]
    def rot(t):
        p,g=fn(t)[:2];r=(Vector(g)-Vector(p)).to_track_quat('-Z','Y')
        if last[0] and last[0].dot(r)<0:r.negate()
        last[0]=r;return r
    anim(cam,'location',lambda t:fn(t)[0]);anim(cam,'rotation_quaternion',rot);anim(cd,'lens',lambda t:fn(t)[2])
    def st(t):p,g,l,fo,fs=fn(t);cd.dof.focus_distance=(Vector(fo)-Vector(p)).length;cd.dof.aperture_fstop=fs
    each(st)
def render(out,frames,w,h,spp):
    os.makedirs(out,exist_ok=True);sc.render.resolution_x=w;sc.render.resolution_y=h;cy.samples=spp
    for f in frames:
        fp=f'{out}/{f:04d}.jpg'
        if os.path.exists(fp):continue
        for d in(-.5,0,.5):
            for o,p,fn in ANIM:setattr(o,p,fn((f+d)/30));o.keyframe_insert(p,frame=f+100+d)
        sc.frame_set(f+100)
        for s in STAT:s(f/30)
        sc.render.filepath=fp;bpy.ops.render.render(write_still=True)
def main():
    a=sys.argv[1:];fr=[int(x) for x in a[1].split(',') if x] if ',' in a[1] else list(range(*map(int,a[1].split(':'))));render(a[0],fr,int(a[2]),int(a[3]),int(a[4]))
