# Three phones with three apps rise and turn. python trio.py outDir frames w h samples  (APPS = one wide picture: three 1080x2346 screens side by side, per frame)
from iphone import *
C=json.load(open(H+'cues.json'));SCR=os.environ.get('APPS',H+'apps-frames')+'/';T0,T1=C['apps'],C['appsEnd']
world(H+'m/studio.hdr',.5);bgm=mat('bg','#e8542a',.45);v=[];n=20
prof=[(-9,0),(3.6,0)]+[(3.6+3*math.sin(i/n*math.pi/2),3-3*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(6.6,14)]
for y,z in prof:v+=[(-16,y,z),(16,y,z)]
me=bpy.data.meshes.new('cyc');me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);add('cyc',me,bgm)
for p in me.polygons:p.use_smooth=True
area((-3.4,-3.4,4.6),(0,0,1),2,420,(1,.96,.9));area((3.6,1.0,3.2),(0,0,1),1.2,200,(1,.9,.8));ims=[]
for i,(x,y,z,rz,col,d) in enumerate(((-.64,.42,.30,-20,'#c9cdd3',.16),(0,-.35,.36,0,'#571a2e',0),(.64,.42,.30,20,'#9dbfd6',.30))):
    R=empty();PH,im,em=iphone(R,col,uv=lambda a,b,i=i:((i+a)/3,b));ims.append(im)
    anim(R,'location',lambda t,x=x,y=y,z=z,d=d:(x*mix(.35,1,ease((t-T0-d)/.8)),y,z-2.6*(1-back((t-T0-d)/.6))+.035*math.sin((t-T0)*2.4+x*3)))
    anim(R,'rotation_euler',lambda t,x=x,rz=rz,d=d:(math.radians(-5),0,math.radians(rz+(150 if x else 0)*(1-ease((t-T0-d)/.9))*(1 if x>0 else -1)+4*math.sin((t-T0)*1.3+x))))
def st(t):
    for k,im in enumerate(ims):
        if k==0:im.image.filepath=SCR+f'{int(round(t*30)):04d}.jpg';im.image.reload()
I=bpy.data.images.load(SCR+f'{int(T0*30)+5:04d}.jpg')
for im in ims:im.image=I
each(st)
def shot(t):u=(t-T0)/(T1-T0);return Vector((.35-.7*u,-5.35+.45*u,1.5-.15*u)),Vector((0,0,1.16)),50,Vector((0,-.35,1.1)),5*.14
camera(shot)
if __name__=='__main__':main()
