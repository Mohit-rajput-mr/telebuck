# Downloads the free CC0 models, wood and skies from Poly Haven. python fetch.py [outDir]
import json,os,sys,urllib.request as u
from concurrent.futures import ThreadPoolExecutor
O=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))+'/m';J=[]
def get(x):
    for k in range(4):
        try:return u.urlopen(u.Request(x,headers={'User-Agent':'curl/8.5'}),timeout=60).read()
        except Exception as e:
            if k==3:raise
def files(i):return json.loads(get('https://api.polyhaven.com/files/'+i))
for n in('desk_lamp_arm_01','tea_set_01','round_spectacles','binder_notebook','potted_plant_04','mid_century_lounge_chair','strawberry_chocolate_cake','Camera_01'):
    g=files(n)['gltf']['2k']['gltf'];J+=[(g['url'],f'{n}/{n}.gltf')]+[(v['url'],f'{n}/{k}') for k,v in g['include'].items()]
w=files('black_walnut_veneer_01')
for a,b in(('Diffuse','diff'),('nor_gl','nor_gl'),('Rough','rough')):J.append((w[a]['2k']['jpg']['url'],f'black_walnut_veneer_01_{b}_2k.jpg'))
for a,b in(('night','shanghai_bund'),('morning','venice_sunset'),('studio','studio_small_09')):J.append((f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{b}_2k.hdr',a+'.hdr'))
def one(j):
    p=os.path.join(O,j[1]);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(get(j[0]))
with ThreadPoolExecutor(8) as x:list(x.map(one,J))
print(len(J),'files')
