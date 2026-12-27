# The desk: night, lamp off, phone lights up, camera goes into the phone. Later the same desk in the morning.
# python desk.py outDir start:end:step width height samples
from rig import *
C=json.load(open(H+'cues.json'));SCR=os.environ.get('SCR',H+'screen-frames')+'/'
T2=C['morning']-.5
b=world(H+'m/night.hdr',1);nt=sc.world.node_tree;env=[n for n in nt.nodes if n.type=='TEX_ENVIRONMENT'][0]
night,morn=bpy.data.images.load(H+'m/night.hdr'),bpy.data.images.load(H+'m/morning.hdr')
tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],env.inputs[0])
def tex(M,name,img,uvs=(1,1),nonc=False):
    n=M.node_tree;i=n.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(img)
    if nonc:i.image.colorspace_settings.name='Non-Color'
    u=n.nodes.new('ShaderNodeTexCoord');m=n.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(*uvs,1);n.links.new(u.outputs['Object'],m.inputs[0]);n.links.new(m.outputs[0],i.inputs[0]);return i
wood=mat('wood','#6b4a33',.35,0,**{'Coat Weight':.25,'Coat Roughness':.18});W=H+'m/black_walnut_veneer_01_'
wood.node_tree.links.new(tex(wood,'r',W+'rough_2k.jpg',(.08,.08),1).outputs[0],B(wood)['Roughness']);dk=wood.node_tree.nodes.new('ShaderNodeVectorMath');dk.operation='MULTIPLY';dk.inputs[1].default_value=(.42,.27,.18);wood.node_tree.links.new(tex(wood,'d',W+'diff_2k.jpg',(.08,.08)).outputs[0],dk.inputs[0]);wood.node_tree.links.new(dk.outputs[0],B(wood)['Base Color'])
nm=wood.node_tree.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=.4;wood.node_tree.links.new(tex(wood,'n',W+'nor_gl_2k.jpg',(.08,.08),1).outputs[0],nm.inputs[1]);wood.node_tree.links.new(nm.outputs[0],B(wood)['Normal'])
rbox(26,11,.5,wood,(0,1.2,-.5),.06)
fr=mat('frame','#101114',.45,.3);wall=mat('wall','#2a2733',.8)
for x in(-7.2,-2.6,2.6,7.2):rbox(.28,.3,16,fr,(x,8.2,-4),.03)
rbox(24,.3,.28,fr,(0,8.2,6.6),.03);rbox(24,.5,3.2,wall,(0,8.3,-3.8),.03)
def model(n,p,s,rz=0,keep=None):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=H+f'm/{n}/{n}.gltf');new=[o for o in bpy.data.objects if o not in a];e=empty(p)
    for o in new:
        if keep and not any(k in o.name for k in keep):bpy.data.objects.remove(o);continue
        if o.parent is None:
            o.parent=e
            if keep:o.location=(0,0,o.location.z)
    e.scale=(s,)*3;e.rotation_euler=(0,0,math.radians(rz));return e
LZ=float(os.environ.get('LZ',0));lamp=model('desk_lamp_arm_01',(-1.75,2.3,.42),4.6,LZ);rbox(1.0,.9,.34,wood,(-1.75,2.3,0),.04)
model('binder_notebook',(2.5,.6,.02),9,24,['notebook_closed']);sp=model('round_spectacles',(2.35,.35,.42),8.5,-28);sp.rotation_euler[0]=0
cup=model('tea_set_01',(-1.55,-.35,.0),9,30,['cup_small_01']);model('potted_plant_04',(2.75,3.0,0),7,40)
bpy.context.view_layer.update()
tea=mat('tea','#7a3f1c',.12);d=lathe([(.0001,.50),(.40,.50)],tea,(-1.55,-.35,0));TEA=d
# phone, leaning on a small wooden stand
PH=empty((0,0,.16));PH.rotation_euler=(math.radians(-14),0,0);al=mat('alu','#2b2c33',.28,1);gl=mat('glass','#050508',.06,0,**{'Coat Weight':.5})
rbox(.76,.085,1.56,al,(0,0,0),.028,PH,5)
me=bpy.data.meshes.new('s');w,h,r=.34,.7367,.085;v=[]
for cx,cy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
    for i in range(13):a=math.radians(a0+90*i/12);v.append((cx*(w-r)+r*math.cos(a),0,cy*(h-r)+r*math.sin(a)))
me.from_pydata(v,[],[list(range(len(v)))]);uv=me.uv_layers.new()
for l in me.loops:p=v[l.vertex_index];uv.data[l.index].uv=((p[0]+w)/(2*w),(p[2]+h)/(2*h))
S=mat('scr','#000000',.08,0,None);S.node_tree.nodes.clear();N=S.node_tree;im=N.nodes.new('ShaderNodeTexImage');em=N.nodes.new('ShaderNodeEmission');gs=N.nodes.new('ShaderNodeBsdfGlossy');gs.inputs['Roughness'].default_value=.05;mx=N.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.03;ou=N.nodes.new('ShaderNodeOutputMaterial');N.links.new(im.outputs[0],em.inputs[0]);N.links.new(em.outputs[0],mx.inputs[1]);N.links.new(gs.outputs[0],mx.inputs[2]);N.links.new(mx.outputs[0],ou.inputs[0]);im.extension='EXTEND'
add('scr',me,S,(0,-.0465,.78),PH);rbox(.72,.004,1.52,gl,(0,-.0425,.02),.002,PH,1,None)
rbox(1.05,.75,.13,wood,(0,.12,0),.03);rbox(.8,.10,.10,wood,(0,-.17,.12),.02);bk=rbox(.5,.10,1.0,wood,(0,.17,.1),.03);bk.rotation_euler=(math.radians(-14),0,0)
bpy.context.view_layer.update();MW=PH.matrix_world.copy();SC=MW@Vector((0,-.047,.78));NR=(MW.to_3x3()@Vector((0,-1,0))).normalized()
# lights
bulb=bpy.data.lights.new('l','SPOT');bulb.spot_size=math.radians(110);bulb.spot_blend=.6;bulb.shadow_soft_size=.25;bulb.color=(1,.72,.42);HEAD=Vector((-1.72,1.15,3.55));L=add('l',bulb,None,HEAD);L.rotation_euler=(Vector((-.1,-.3,0))-HEAD).to_track_quat('-Z','Y').to_euler()
moon=area((5,6,6),(0,0,.5),3,0,(.45,.55,1));fill=area((-5,-6,5),(0,0,.8),4,0,(.6,.55,1));sun=bpy.data.lights.new('s','SUN');sun.angle=math.radians(1.2);sun.color=(1,.74,.46);SU=add('s',sun,None);SU.rotation_euler=(Vector((0,0,0))-Vector((5.5,9,4.4))).to_track_quat('-Z','Y').to_euler()
glow=area((0,-1.2,1.1),(0,1,.6),.6,0,(.85,.82,1))
for o in(moon,fill,glow):o.visible_glossy=False
bpy.context.view_layer.update();HP=[o.matrix_world@Vector(c) for e in [lamp] for o in e.children_recursive if o.type=='MESH' for c in o.bound_box];print('LAMP',[round(min(q[i] for q in HP),2) for i in range(3)],[round(max(q[i] for q in HP),2) for i in range(3)],[(o.name,[round(x,2) for x in o.matrix_world@(sum((Vector(c) for c in o.bound_box),Vector())/8)]) for o in lamp.children_recursive if o.type=='MESH'])
def setl(t):
    m=t>T2;k=1-cl((t-C['off'])/.05);on=cl((t-C['on'])/.12)
    im2=morn if m else night
    if env.image!=im2:env.image=im2
    mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('RM',C.get('rm',230))) if m else float(os.environ.get('RN',C.get('rn',95)))));b.inputs[1].default_value=.85 if m else .30+.10*k
    bulb.energy=0 if m else 900*k;moon.data.energy=0 if m else 170;fill.data.energy=150 if m else 26+40*k;sun.energy=5.0 if m else 0;glow.data.energy=(5 if m else 9*on)
    em.inputs[1].default_value=1.0;f=int(cl(round(t*30),0,int(C['end']*30)-1));im.image.filepath=SCR+f'{f:04d}.jpg';im.image.reload()
im.image=bpy.data.images.load(SCR+f'{int(C["on"]*30)+20:04d}.jpg');each(setl)
def shot(t):
    m=t>T2;p,f=(C['push2'],C['full2']) if m else (C['push'],C['full']);k=io((t-p)/(f-p))
    u=cl((t-T2)/3.2) if m else cl(t/C['push']);a=Vector((1.9-1.0*u,-6.7+.5*u,2.75-.35*u)) if not m else Vector((-1.7+1.0*u,-6.2+.5*u,2.5-.3*u));g=Vector((0,.2,1.25 if not m else 1.2))
    dist=.68/(2*math.tan(math.atan(18/50))*9/16);e=SC+NR*dist
    k2=io(min(1,((t-p)/(f-p))*1.12));P=a.lerp(e,k);G=g.lerp(SC,k2);fs=mix(3.2,14,k);return P*1.0,G,50,G if k2>.02 else SC,fs*.14
camera(shot)
if __name__=='__main__':main()
