"""Step 5. python3 gen.py <part> <samples> : training pictures with their letters. 27 = something follows that nobody can read"""
import os, sys, numpy as np, time
from hand import write
from ink import raster, TW, TH
from words import word
part,n=int(sys.argv[1]),int(sys.argv[2]); r=np.random.default_rng(910000+part); X=np.zeros((n,TH,TW),np.uint8); Y=np.zeros((n,17),np.uint8); t=time.time(); i=0
while i<n:
    w=word(r)
    if not 2<=len(w)<=15: continue
    Q,v,rest=write(r,w); X[i]=raster(Q,r.uniform(1.6,2.6)); l=[ord(c)-96 for c in v]+([27] if rest else []); Y[i,:len(l)]=l; i+=1
os.makedirs('data/set',exist_ok=True); np.save(f'data/set/x{part}.npy',X); np.save(f'data/set/y{part}.npy',Y); print(part,round(time.time()-t),'s',flush=True)
