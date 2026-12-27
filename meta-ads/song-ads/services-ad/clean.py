# Takes the maker's name off the camera model and puts ours on the lens ring.
from PIL import Image,ImageDraw,ImageFont
import os
H=os.path.dirname(os.path.abspath(__file__))+'/';T=H+'m/Camera_01/textures/Camera_01_'
def fix(n,fn):p=T+n+'_2k.jpg';i=Image.open(p).convert('RGB');fn(i,ImageDraw.Draw(i),i.width);i.save(p,quality=96)
def lens(i,d,w):
    y0,y1=int(.2065*w),int(.2275*w);d.rectangle((0,y0,int(.60*w),y1),fill=(10,10,10))
    f=ImageFont.truetype(H+'host.ttf',int(.0165*w))
    for k,s in enumerate(('TELEBUCK','3D  ANIMATION','TELEBUCK')):d.text((int((.03+.2*k)*w),(y0+y1)//2),s,font=f,fill=(235,235,235),anchor='lm')
def body(c):
    def f(i,d,w):d.rectangle((int(.612*w),int(.553*w),int(.852*w),int(.672*w)),fill=c)
    return f
fix('lens_body_diff',lens);fix('body_diff',body((11,11,11)));fix('body_nor_gl',body((128,128,255)))
i=Image.open(T+'lens_body_nor_gl_2k.jpg').convert('RGB');ImageDraw.Draw(i).rectangle((0,int(.2065*i.width),int(.6*i.width),int(.2275*i.width)),fill=(128,128,255));i.save(T+'lens_body_nor_gl_2k.jpg',quality=96)
