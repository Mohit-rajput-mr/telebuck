import glob,os,json,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/461409030179/scratchpad/bl/r/';O='/home/user/telebuck/meta-ads/song-ads/film-8-orbit/r/'
def c(p):
    q=O+p[len(S):-3]+'webp'
    if os.path.exists(q) and os.path.getmtime(q)>os.path.getmtime(p):return
    try:i=Image.open(p);i.load()
    except Exception:return
    os.makedirs(os.path.dirname(q),exist_ok=True);i.save(q,quality=92,method=3)
list(ThreadPoolExecutor(2).map(c,glob.glob(S+'*/*.png')))
L={d:sorted(int(f[:-5]) for f in os.listdir(O+d)) for d in os.listdir(O) if os.path.isdir(O+d)};json.dump(L,open(O+'list.json','w'));print({k:len(v) for k,v in L.items()})
