# Removes the name printed and embossed on the pocket watch dial. Run once after get_models.py.
from PIL import Image,ImageOps,ImageDraw,ImageFilter
T='m/vintage_pocket_watch/textures/vintage_pocket_watch_';k=2.048;b=[round(v*k) for v in(630,652,672,742)];X=round(1386*k)
def paste(i,src):
    m=Image.new('L',src.size,0);ImageDraw.Draw(m).rectangle((8,8,src.width-9,src.height-9),fill=255);i.paste(src,b[:2],m.filter(ImageFilter.GaussianBlur(3)))
for n in('diff','nor_gl','arm'):
    f=T+n+'_2k.jpg';i=Image.open(f).convert('RGB');s=(b[2]-b[0],b[3]-b[1])
    paste(i,ImageOps.mirror(i.crop((X-b[2],b[1],X-b[0],b[3]))) if n=='diff' else Image.new('RGB',s,(128,128,255) if n=='nor_gl' else i.getpixel((round(715*k),round(700*k)))));i.save(f,quality=95)
