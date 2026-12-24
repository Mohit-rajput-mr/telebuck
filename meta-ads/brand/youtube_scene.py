# Wide night view of the toy town for the YouTube banner: python youtube_scene.py out.jpg width height samples
import sys,os
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../song-ads/bulada/town/town.py');s=open(T).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("LOT=[0,2.3,4.6,6.9,9.6]","LOT=[-6.15,-4.05,4.05,6.15,60]");r("lx=[-3+i*.29 for i in range(56)]","lx=[-9+i*.325 for i in range(56)]")
r("(x,y,d) in enumerate(CP):","(x,y,d) in enumerate([(-2.2,-1.38,1),(-5.2,-1.88,-1),(.3,-1.88,-1),(2.6,-1.38,1),(5.6,-1.88,-1),(7.2,-1.38,1)]):");r("(((x+d*st*go(t)*(.42))+4)%16-4,y,.013)","(x,y,.013)")
r("tree(-2+j*.95+random.uniform(-.2,.2),1.7","tree(-9+j*1.2+random.uniform(-.2,.2),1.9");r("x=-16+i*3.6","x=-22+i*3.6")
r("camera(fly)\n","cam.location=(0,-17,.75);cam.rotation_quaternion=(Vector((0,0,1.22))-Vector((0,-17,.75))).to_track_quat('-Z','Y');cd.lens=72;cd.dof.use_dof=False\n")
r("if __name__=='__main__':main()","")
r("for j in range(16):tree(","for j in [k for k in range(16) if abs(-9+k*1.2)>3.6]:tree(")
r("'#7CC152','#5EA545','#8CCB63'","'#2B2A78','#23226A','#343391'");r("mat('grass','#6DB34A',.9)","mat('grass','#2A3A86',.9)")
__file__=os.path.abspath(T);exec(compile(s,T,'exec'))
o,w,h,n=sys.argv[1],*map(int,sys.argv[2:5]);t=q(6,15)-.02;sc.render.use_motion_blur=False
for a,p,fn in ANIM:setattr(a,p,fn(t))
for f in STAT:f(t)
sky.inputs[0].default_value=lin('#120B3A');sl.energy=1.1;wb.inputs[1].default_value=.16
sc.render.resolution_x=w;sc.render.resolution_y=h;cy.samples=n;sc.render.filepath=os.path.abspath(o);bpy.ops.render.render(write_still=True)
