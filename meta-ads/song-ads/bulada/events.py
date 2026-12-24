# BULADA (Ultra Slowed), 74.74 BPM. Who plays when, read from the separated instrument tracks. Steps are 16ths.
import json
B=3.2111;O=-.0087;q=lambda b,s:round(O+B*b+B/16*s,4)
kick=[0,4,8,12];perc=[3,6,11,14,15];hat=[0,1,2,4,5,6,8,9,10,12,13,14,15]
bass={0:[],1:'F F D# F',2:'B B D# B',3:'F F D# A#',4:'B B D# B',5:'F F D# F',6:'B B D# B',7:'F F D# A#',8:'B B D# B',9:'F'}
odd=[(2,'F#'),(4,'F#'),(5.5,'A#'),(6,'C#'),(8,'G'),(12,'G'),(13,'G'),(13.5,'E'),(14,'E')]
even=[(0,'G#'),(2,'G#'),(4,'C'),(5.5,'G'),(6,'E'),(8,'A'),(9.5,'E'),(11,'C#'),(13.5,'E'),(15,'C')]
E=dict(kick=[],perc=[],hat=[],bass=[],keys=[])
E['perc']+=[q(0,s) for s in(1,2,3,5,8,10,11,12,13,14)];E['hat']+=[q(0,s) for s in(1,2,3,5,10,11,13,14)]
for b in range(1,10):
    ok=lambda s:q(b,s)<29.95
    E['kick']+=[q(b,s) for s in kick if ok(s)];E['perc']+=[q(b,s) for s in perc if ok(s)];E['hat']+=[q(b,s) for s in hat if ok(s)]
    E['bass']+=[[q(b,s),n] for s,n in zip((2,6,10,14),bass[b].split()) if ok(s)];E['keys']+=[[q(b,s),n] for s,n in(odd if b%2 else even) if ok(s)]
json.dump(E,open(__file__[:-2]+'json','w'));print({k:len(v) for k,v in E.items()},sum(map(len,E.values())))
