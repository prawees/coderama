"""Step 3. python3 gen.py 40 -> 40 files of 8,000 words each for training, plus four test sets."""
import numpy as np, sys, time
from multiprocessing import Pool
from synth import sample
from words import GAME
L=16
def enc(w): return np.array([ord(c)-96 for c in w[:L]]+[0]*(L-len(w[:L])),np.uint8)
def shard(a):
    k,n=a; r=np.random.default_rng(1000+k); X=np.zeros((n,32,160),np.uint8); Y=np.zeros((n,L),np.uint8)
    for i in range(n): im,w,_=sample(r); X[i]=im; Y[i]=enc(w)
    np.save(f'data/tr_{k}.npy',X); np.save(f'data/trY_{k}.npy',Y); return k
def test(a):
    name,sp,src,hard,n=a; r=np.random.default_rng(7); X=np.zeros((n,32,160),np.uint8); Y=np.zeros((n,L),np.uint8)
    for i in range(n): w=GAME[i%len(GAME)]; im,w,_=sample(r,sp,w,src,hard); X[i]=im; Y[i]=enc(w)
    np.save(f'data/te_{name}.npy',X); np.save(f'data/teY_{name}.npy',Y); return name
if __name__=='__main__':
    t=time.time()
    with Pool(4) as p:
        print(p.map(test,[('font','held','font',.8,1200),('human','held','emn',.8,1200),('human_rush','held','emn',1.5,1200),('seen','train',None,.8,1200)]),round(time.time()-t),flush=True)
        for k in p.imap_unordered(shard,[(k,8000) for k in range(int(sys.argv[1]))]): print(k,round(time.time()-t),flush=True)
