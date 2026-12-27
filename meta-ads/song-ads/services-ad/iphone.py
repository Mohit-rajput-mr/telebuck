# iPhone 18 Pro Max to the published size (163.4 x 78.0 x 8.75 mm, 1320 x 2868 screen). Local units are millimetres; origin = bottom centre, screen faces -y.
from rig import *
U=.76/78;W_,H_,T_=78.0,163.4,8.75
def outline(w,h,r,n=18,cz=None):
    o=[];cz=H_/2 if cz is None else cz
    for sx,sz,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n);c,s=math.cos(a),math.sin(a);e=2/2.35   # softer than a plain arc, like the real corner
            o.append((sx*(w/2-r)+r*math.copysign(abs(c)**e,c),cz+sz*(h/2-r)+r*math.copysign(abs(s)**e,s)))
    return o
def loft(prof,w,h,r,M,par,cx=0,cz=None,caps=(1,1)): # prof = [(inset, y)...]
    v=[];f=[];n=None
    for ins,y in prof:
        o=outline(w-2*ins,h-2*ins,max(.2,r-ins),cz=cz);n=len(o);v+=[(x+cx,y,z) for x,z in o]
    for j in range(len(prof)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    if caps[0]:f.append(tuple(range(n))[::-1])
    if caps[1]:f.append(tuple((len(prof)-1)*n+i for i in range(n)))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);o=add('l',me,M,(0,0,0),par);smooth(o,32);return o
arc=lambda r,y0,s,n=7:[(r*(1-math.sin(math.pi/2*i/n)),y0+s*r*(1-math.cos(math.pi/2*i/n))) for i in range(n+1)]   # from the face to the side
def disc(x,z,y0,y1,r,M,par,bev=.35):
    o=lathe([(.0001,0),(r-bev,0),(r-bev*.3,bev*.3),(r,bev),(r,y0-y1 if y0>y1 else y1-y0)],M,(x,y1,z),64,par,40);o.rotation_euler=(math.radians(90),0,0);return o
def screenmat(gloss=.03):
    S=mat('scr','#000000',.08,0,None);N=S.node_tree;N.nodes.clear();im=N.nodes.new('ShaderNodeTexImage');em=N.nodes.new('ShaderNodeEmission');gs=N.nodes.new('ShaderNodeBsdfGlossy');gs.inputs['Roughness'].default_value=.04;mx=N.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=gloss;ou=N.nodes.new('ShaderNodeOutputMaterial')
    for a,b in((im.outputs[0],em.inputs[0]),(em.outputs[0],mx.inputs[1]),(gs.outputs[0],mx.inputs[2]),(mx.outputs[0],ou.inputs[0])):N.links.new(a,b)
    im.extension='EXTEND';return S,im,em
SW,SH,SR=72.85,158.28,10.6;MATS={}
def iphone(par=None,col='#571a2e',gloss=.03,uv=None,mark=True):
    P=empty((0,0,0),par);P.scale=(U,)*3
    if col not in MATS:MATS[col]=(mat('al',col,.33,.88),mat('bk',col,.42,.35,**{'Coat Weight':.25,'Coat Roughness':.3}),mat('blk','#030304',.05,0,**{'Coat Weight':1}),mat('band',col,.6,.1),mat('lens','#05060a',.02,0,**{'Coat Weight':1}),mat('coat','#1b2a55',.05,.6),mat('lamp','#fff3dc',.3),mat('hole','#020202',.6))
    A,G,K,Bd,Le,Co,Fl,Ho=MATS[col];y=T_/2
    loft([(p[0],p[1]) for p in arc(1.3,-y+.1,1)]+[(i,yy) for i,yy in arc(2.9,y,-1)][::-1],W_,H_,13.2,A,P)
    loft([(1.35,-y+.4),(1.15,-y-.02),(1.35,-y-.12)],W_,H_,13.2,K,P)
    S,im,em=screenmat(gloss);o=outline(SW,SH,SR);me=bpy.data.meshes.new('s');me.from_pydata([(x,-y-.15,z) for x,z in o],[],[list(range(len(o)))[::-1]]);U_=me.uv_layers.new();u=uv or (lambda a,b:(a,b))
    for l in me.loops:x,_,z=me.vertices[l.vertex_index].co;U_.data[l.index].uv=u((x+SW/2)/SW,(z-(H_-SH)/2)/SH)
    add('scr',me,S,(0,0,0),P);loft([(0,-y-.13),(.12,-y-.16)],13,.7,.3,Ho,P,0,H_-1.45,(0,1))
    def btn(sd,z,l,h=.55,w=3.0,M=A):rbox(1.2,w,l,M,(sd*(W_/2-.6+h),0,z-l/2),.42,P,3)
    btn(-1,H_-36,9.5);btn(-1,H_-54,12.5);btn(-1,H_-70,12.5);btn(1,H_-58,20);btn(1,58,17,.04,3.4)
    for sd in(-1,1):
        for z in(22,H_-22):rbox(.5,5.4,1.0,Bd,(sd*(W_/2-.22),0,z),.05,P,1)
    for sx in(-1,1):rbox(1.0,5.4,.5,Bd,(sx*22,0,H_-.28),.05,P,1);rbox(1.0,5.4,.5,Bd,(sx*22,0,-.22),.05,P,1)
    rbox(9,2.8,.5,Ho,(0,0,-.1),.1,P,2)
    for i in range(5):
        for sx in(-1,1):disc_=lathe([(.0001,-.06),(.75,-.06)],Ho,(sx*(12+i*2.6),0,0),20,P)
    # back: raised plateau across the full width, three lenses, flash, scanner, colour-matched ceramic panel
    pw,ph=W_-3.4,41.5;pz=H_-1.7-ph/2;loft([(0,y-.6),(0,y+.5)]+[(1.9*(1-math.cos(math.pi/2*i/7)),y+.5+1.9*math.sin(math.pi/2*i/7)) for i in range(1,8)],pw,ph,12,A,P,0,pz,(0,1));top=y+2.4
    loft([(0,y-.2),(0,y+.02),(.12,y+.06)],W_-9,H_-ph-14.5,9,G,P,0,(H_-ph-3.4)/2-1.0,(0,1))
    def ring(x,z,r,h,M,k=.5):o=lathe([(.0001,h),(r-k,h),(r-.12*k,h-.35*k),(r,h-k),(r,-.4)],M,(x,top,z),72,P,35);o.rotation_euler=(math.radians(-90),0,0);return o
    for x,z in((25,H_-13.2),(25,H_-32.6),(6.8,H_-22.9)):
        ring(x,z,8.9,1.7,A,.7);ring(x,z,7.7,1.78,K,.2);ring(x,z,5.6,1.82,Le,.2);ring(x,z,4.1,1.86,Co,.6);ring(x,z,2.5,1.9,Le,.8)
    ring(-27,H_-12.6,3.3,.18,Fl,.2);ring(-27,H_-33,3.3,.18,Le,.2);ring(-27,H_-22.8,.75,.1,Ho,.05)
    if mark:
        M=mat('mk','#ffffff',.3,.2);N=M.node_tree;t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(H+'mark.png',check_existing=True);N.links.new(t.outputs[0],B(M)['Base Color']);N.links.new(t.outputs[1],B(M)['Alpha']);me=bpy.data.meshes.new('m');s=11;me.from_pydata([(s,0,-s),(-s,0,-s),(-s,0,s),(s,0,s)],[],[(0,1,2,3)]);uvm=me.uv_layers.new()
        for l,c in zip(me.loops,((0,0),(1,0),(1,1),(0,1))):uvm.data[l.index].uv=c
        add('mk',me,M,(0,y+.09,60),P)
    P['w']=1;return P,im,em
