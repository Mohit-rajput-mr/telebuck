# The phone turns from its back to its front; the home screen shows every service. python hero.py outDir frames width height samples
from iphone import *
C=json.load(open(H+'cues.json'));SCR=os.environ.get('SCR',H+'screen-frames')+'/';T0,T1=C['hero'],C['heroEnd']
world(H+'m/studio.hdr',.30);bgm=mat('bg','#1b0d33',.5);v=[];n=20
prof=[(-9,0),(2.6,0)]+[(2.6+3*math.sin(i/n*math.pi/2),3-3*math.cos(i/n*math.pi/2)) for i in range(1,n+1)]+[(5.6,14)]
for y,z in prof:v+=[(-16,y,z),(16,y,z)]
me=bpy.data.meshes.new('cyc');me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]);add('cyc',me,bgm)
for p in me.polygons:p.use_smooth=True
R=empty((0,0,1.05));PH,im,em=iphone(R);PH.location=(0,0,-H_*U/2)
area((-3.4,-3.4,4.2),(0,0,1),1.6,420,(1,.93,.88));area((3.8,-.6,2.4),(0,0,1),1.0,240,(1,.82,.7),3);area((-3,2.6,2.2),(0,0,1),1.0,260,(.5,.4,1),3);area((0,-5,.6),(0,0,1),2,26)
K=lambda t:cl((t-T0)/(C['full3']-T0-.55))
anim(R,'rotation_euler',lambda t:(math.radians(-8*(1-ease(K(t)))),math.radians(9*(1-ease(K(t)))),math.radians(mix(158,0,io(K(t))))))
anim(R,'location',lambda t:(0,0,1.05+.03*math.sin(t*2)*(1-K(t))))
def st(t):im.image.filepath=SCR+f'{int(round(t*30)):04d}.jpg';im.image.reload()
im.image=bpy.data.images.load(SCR+f'{int(T1*30)-2:04d}.jpg');each(st)
SC=Vector((0,-(T_/2+.15)*U,1.05));D0=SW*U/(2*math.tan(math.atan(18/50))*9/16)
def shot(t):
    k=io((t-(C['full3']-.75))/.75);u=cl((t-T0)/(C['full3']-T0));a=Vector((.7-.7*u,-3.0-.45*u,1.25));return a.lerp(SC+Vector((0,-D0,0)),k),Vector((0,0,1.05)).lerp(SC,k),50,SC,mix(5,14,k)*.14
camera(shot)
if __name__=='__main__':main()
