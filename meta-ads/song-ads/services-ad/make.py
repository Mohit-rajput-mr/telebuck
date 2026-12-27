# How a 3D animation is made: wire cage, clay, finished picture of the same moving object. MODE=wire|clay|final python make.py outDir frames w h samples
from rig import *
C=json.load(open(H+'cues.json'));M_=os.environ.get('MODE','final');T0,T1=C['anim'],C['animEnd']
fin=M_=='final';world(H+'m/studio.hdr',.45 if fin else .8);bgm=mat('bg',dict(wire='#0c1f4a',clay='#8b8b90',final='#d9a441')[M_],.45);v=[];n=20
prof=[(-9,0),(2.6,0)]+[(2.6+3*math.sin(i/n*math.pi/2),3-3*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(5.6,14)]
for y,z in prof:v+=[(-16,y,z),(16,y,z)]
me=bpy.data.meshes.new('cyc');me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);add('cyc',me,bgm)
for p in me.polygons:p.use_smooth=True
clay=mat('clay','#c9c9cc',.7);line=mat('line','#8fd0ff',.5,0,'#8fd0ff');B(line)['Emission Strength'].default_value=1.6;dark=mat('dk','#123066',.6)
def prod(nm,size):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=H+f'm/{nm}/{nm}.gltf');new=[o for o in bpy.data.objects if o not in a];e=empty()
    for o in list(new):
        if 'strap' in o.name.lower():new.remove(o);bpy.data.objects.remove(o)
    for o in new:
        if o.parent is None:o.parent=e
    bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];lo=[min(p[k] for p in P) for k in range(3)];hi=[max(p[k] for p in P) for k in range(3)];s=size/max(hi[k]-lo[k] for k in range(3))
    for o in new:
        if o.parent is e:o.location-=Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2))
    e.scale=(s,)*3
    for o in new:
        if o.type!='MESH' or fin:continue
        o.data.materials.clear();o.data.materials.append(clay if M_=='clay' else dark)
        for p in o.data.polygons:p.material_index=0
        if M_=='wire':
            d=o.copy();d.data=o.data.copy();sc.collection.objects.link(d)
            if len(d.data.polygons)>5000:q=d.modifiers.new('d','DECIMATE');q.ratio=5000/len(d.data.polygons)
            d.data.materials.clear();d.data.materials.append(line);w=d.modifiers.new('w','WIREFRAME');w.thickness=.0045/s;w.offset=1;w.use_even_offset=False
    return e
E=prod('Camera_01',1.75)
anim(E,'location',lambda t:(0,0,1.12+.06*math.sin((t-T0)*2)))
anim(E,'rotation_euler',lambda t:(math.radians(14),math.radians(-6),math.radians(-42+22*(t-T0))))
area((-3.2,-3.4,4.6),(0,0,.8),1.8,420 if fin else 300,(1,.93,.84));area((3.4,1.4,3.2),(0,0,.9),1.2,240,(1,.85,.7))
def shot(t):u=(t-T0)/(T1-T0);return Vector((-.5+.8*u,-4.7+.5*u,1.75-.35*u)),Vector((0,0,1.06)),50,Vector((0,-.45,1.1)),5*.14
camera(shot)
if __name__=='__main__':main()
