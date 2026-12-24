import json,urllib.request as u,os,sys
def g(x):return u.urlopen(u.Request(x,headers={'User-Agent':'model-fetch/1.0'}),timeout=60).read()
for a in sys.argv[1:]:
    f=json.loads(g(f'https://api.polyhaven.com/files/{a}'))['gltf']['2k']['gltf'];d=f'm/{a}';os.makedirs(d,exist_ok=True);open(f'{d}/{a}.gltf','wb').write(g(f['url']))
    for p,v in f['include'].items():
        q=os.path.normpath(os.path.join(d,p));assert q.startswith(d);os.makedirs(os.path.dirname(q),exist_ok=True);open(q,'wb').write(g(v['url']))
    print(a,len(f['include']))
