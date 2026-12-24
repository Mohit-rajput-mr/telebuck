# Plans the ball: it touches a bumper on every kick and a rail, sling or flipper on every bass note, without passing through anything.
import json,math,random,os
H=os.path.dirname(os.path.abspath(__file__))+'/';E=json.load(open(H+'events.json'));r=.08
W,HT=.9,2.833   # half width, playfield runs y=0 (flippers) .. HT
BUMP=[(-.60,1.96),(.60,1.96),(.60,1.06),(-.60,1.06)];BR=.165
def targets():
    T=[]
    for i,(x,y) in enumerate(BUMP):
        for k in range(24):a=k/24*2*math.pi;T.append(('b',i,x+(BR+r)*math.cos(a),y+(BR+r)*math.sin(a),math.cos(a),math.sin(a)))
    for k in range(26):
        y=.80+k*.07;T.append(('w',0,-W+r,y,1,0));T.append(('w',1,W-r,y,-1,0))
    for k in range(9):T.append(('t',k,-.6+k*.15,HT-r,0,-1))
    for s in(-1,1): # flippers and slings
        for k in range(4):T.append(('f',(s+1)//2,s*(.40-.07*k),.300-.03*k+r,-s*.25,.97))
        for k in range(4):T.append(('s',(s+1)//2,s*(.70-.05*k),.66-.07*k+r,-s*.75,.66))
    return [t for t in T if abs(t[2])<=W-r+.001 and t[3]<=HT-r+.001 and all(math.hypot(t[2]-x,t[3]-y)>=BR+r-.004 for x,y in BUMP)]
T=targets();B=[i for i,t in enumerate(T) if t[0]=='b'];O=[i for i,t in enumerate(T) if t[0]!='b']
def clear(a,b):
    ax,ay,bx,by=a[2],a[3],b[2],b[3];dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy
    for x,y in BUMP:
        u=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/L)) if L else 0
        if math.hypot(ax+u*dx-x,ay+u*dy-y)<BR+r-.004:return False
    return True
ok={i:[j for j in range(len(T)) if j!=i and clear(T[i],T[j]) and (T[j][2]-T[i][2])*T[i][4]+(T[j][3]-T[i][3])*T[i][5]>.03 and (T[i][2]-T[j][2])*T[j][4]+(T[i][3]-T[j][3])*T[j][5]>.03] for i in range(len(T))}
def plan(seed=5):
    R=random.Random(seed);H_=[(t,'k') for t in E['kick']]+[(t,'n') for t,_ in E['bass'] if min(abs(t-k) for k in E['kick'])>.1];H_.sort()
    beam=[(R.random(),[o]) for o in O];t0=H_[0][0]
    for n in range(1,len(H_)):
        dt=H_[n][0]-H_[n-1][0];kind=H_[n][1];new=[]
        for c,p in beam:
            i=p[-1];a=T[i]
            for j in ok[i]:
                b=T[j]
                if (b[0]=='b')!=(kind=='k'):continue
                d=math.hypot(b[2]-a[2],b[3]-a[3]);v=d/dt;want=2.9;cost=c+abs(v-want)*.7+(3 if v>5.0 else 0)
                last=[T[q] for q in p[-7:]]
                cost+=sum(1.1/(m+1) for m,q in enumerate(reversed(last)) if q[0]==b[0] and q[1]==b[1])*(1 if b[0]=='b' else .8)
                if len(p)>1: # bounce angle should look like a reflection
                    z=T[p[-2]];ix,iy=a[2]-z[2],a[3]-z[3];l=math.hypot(ix,iy) or 1;ix/=l;iy/=l;dn=ix*a[4]+iy*a[5];rx,ry=ix-2*dn*a[4],iy-2*dn*a[5];ox,oy=(b[2]-a[2])/(d or 1),(b[3]-a[3])/(d or 1);cost+=1.6*(1-(rx*ox+ry*oy))
                new.append((cost+R.random()*.15,p+[j]))
        new.sort(key=lambda z:z[0]);seen={};beam=[]
        for z in new:
            k=z[1][-1]
            if seen.get(k,0)<3:seen[k]=seen.get(k,0)+1;beam.append(z)
            if len(beam)>=220:break
    c,p=beam[0];return [(H_[n][0],H_[n][1],*T[i]) for n,i in enumerate(p)]
if __name__=='__main__':
    P=plan();json.dump(P,open(H+'ball.json','w'));from collections import Counter
    print(len(P),Counter((x[2],x[3]) for x in P));v=[math.hypot(b[4]-a[4],b[5]-a[5])/(b[0]-a[0]) for a,b in zip(P,P[1:])];print('speed',min(v),sorted(v)[len(v)//2],max(v));print([x[2] for x in P if x[1]=='k'].count('b'),'kicks on bumpers of',sum(x[1]=='k' for x in P))
