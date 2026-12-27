# python audition.py "<speaker>" "<style>" <name> : the same ad lines in different women's voices (svara-tts-v1, Apache-2.0)
import sys,numpy as np,onnxruntime as ort,soundfile as sf
from llama_cpp import Llama
L=Llama('svara.gguf',n_ctx=2048,n_threads=4,verbose=False);dec=ort.InferenceSession('snac.onnx');names=[i.name for i in dec.get_inputs()]
spk,style,nm=sys.argv[1:4]
T="We are Telebuck. We build websites, custom CRM, and E.R.P. systems, for any business. So, shall we talk? Call, or WhatsApp us. The first call is free."
for seed in(11,31):
    ids=[128000,128259,156939]+L.tokenize(f'{spk}: {T}{" "+style if style!="-" else ""}'.encode(),add_bos=False)+[128260,128009,128261,128257];L.reset();L.set_seed(seed);A=[]
    for k in L.generate(ids,top_k=40,top_p=.9,temp=.6,repeat_penalty=1.1):
        if k in(128258,128262,128009,128001) or len(A)>1300:break
        if k>=128266:A.append(k-128266-(len(A)%7)*4096)
    n=len(A)//7;F=np.clip(np.array(A[:n*7]).reshape(n,7),0,4095);c=[F[:,0],F[:,[1,4]].ravel(),F[:,[2,3,5,6]].ravel()]
    w=dec.run(None,{m:x.astype(np.int64)[None] for m,x in zip(names,c)})[0].squeeze();sf.write(f'out/{nm}-{seed}.wav',w,24000);print(nm,seed,len(w)/24000,flush=True)
