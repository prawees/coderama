"""Step 4. python3 train.py MINUTES [checkpoint-to-resume|none] [learning rate] [max steps]
Prints two scores per test set: right drug picked from the list / every letter right with no list."""
import os; os.environ['XLA_FLAGS']='--xla_force_host_platform_device_count=4 --xla_cpu_multi_thread_eigen=false intra_op_parallelism_threads=1'
import jax, jax.numpy as jnp, numpy as np, optax, time, sys, glob, pickle, os
from model import *; from words import GAME
MIN=float(sys.argv[1]); RES=len(sys.argv)>2 and os.path.exists(sys.argv[2]); LR=float(sys.argv[3]) if len(sys.argv)>3 else 3e-3; B=128
F=sorted(glob.glob('data/tr_*.npy')); X=np.concatenate([np.load(f) for f in F]); Y=np.concatenate([np.load(f.replace('tr_','trY_')) for f in F]).astype(np.int32); print(X.shape,flush=True)
P,S=init(jax.random.key(0)); 
if RES: P,S=pickle.load(open(sys.argv[2],'rb'))
print(sum(v.size for v in jax.tree.leaves(P)),'weights',flush=True)
steps=int(sys.argv[4]) if len(sys.argv)>4 else 6000
from jax.sharding import Mesh,NamedSharding,PartitionSpec as Q
mesh=Mesh(np.array(jax.devices()),('b',)); sh=NamedSharding(mesh,Q('b')); rp=NamedSharding(mesh,Q()); P,S=jax.device_put((P,S),rp)
opt=optax.chain(optax.clip_by_global_norm(1.),optax.scale_by_adam(),optax.add_decayed_weights(1e-3)); O=opt.init(P)
def lossf(P,S,x,y,k): l,N=apply(P,S,x,True,k); return optax.ctc_loss(l,jnp.zeros(l.shape[:2]),y,(y==0).astype(jnp.float32)).mean(),N
@jax.jit
def step(P,S,O,x,y,k,lr):
    k1,k2,k3=jax.random.split(k,3); x=x.astype(jnp.float32)/255; n=x.shape[0]
    # on the fly: small shifts, contrast, and a random smudge
    a=jax.random.randint(k2,(2,),-2,3); x=jnp.roll(x,(a[0]//2,a[1]),(1,2)); x=x*jax.random.uniform(k3,(n,1,1),minval=.75,maxval=1.); (l,N),g=jax.value_and_grad(lossf,has_aux=True)(P,S,x[...,None],y,k1); u,O=opt.update(g,O,P); return jax.tree.map(lambda p,d:p-lr*d,P,u),N,O,l
@jax.jit
def fwd(P,S,x): return jax.nn.log_softmax(apply(P,S,x.astype(jnp.float32)[...,None]/255,False)[0])
def ctc(lp,w):   # log p(word) for one image; lp TxC
    lab=[0]+[z for c in w for z in (c,0)]; a=np.full(len(lab),-1e9); a[0]=lp[0,0]; a[1]=lp[0,lab[1]]
    L=np.array(lab); skip=np.array([i>1 and lab[i]!=0 and lab[i]!=lab[i-2] for i in range(len(lab))])
    for t in range(1,len(lp)):
        p1=np.r_[-1e9,a[:-1]]; p2=np.where(skip,np.r_[-1e9,-1e9,a[:-2]],-1e9); a=np.logaddexp(np.logaddexp(a,p1),p2)+lp[t,L]
    return np.logaddexp(a[-1],a[-2])
LEX=[[ord(c)-96 for c in w.lower()] for w in GAME]; KEY={tuple(l):i for i,l in enumerate(LEX)}
def evaluate(P,S,n=200):
    P,S=jax.tree.map(np.asarray,(P,S))
    r={}
    for s in ('seen','font','human','human_rush'):
        x=np.load(f'data/te_{s}.npy')[:n]; y=np.load(f'data/teY_{s}.npy')[:n]; lp=np.asarray(fwd(P,S,x)); g=lp.argmax(-1); ex=ok=0
        for i in range(len(x)):
            q=[c for j,c in enumerate(g[i]) if c and (j==0 or c!=g[i][j-1])]; t=[int(c) for c in y[i] if c]; ex+=q==t; ok+=int(np.argmax([ctc(lp[i],w) for w in LEX]))==KEY.get(tuple(t),-1)
        r[s]=f'{ok/len(x):.2f}/{ex/len(x):.2f}'
    return r
if __name__=='__main__':
    rng=np.random.default_rng(int(time.time())); t0=time.time(); k=jax.random.key(int(t0)); i=0; m=0
    while time.time()-t0<MIN*60 and i<steps:
        idx=np.sort(rng.integers(0,len(X),B)); k,q=jax.random.split(k); f=(time.time()-t0)/(MIN*60); lr=LR*min(1,(i+20)/300)*(.02+.98*.5*(1+np.cos(np.pi*min(1,f)))); P,S,O,l=step(P,S,O,jax.device_put(X[idx],sh),jax.device_put(Y[idx],sh),q,jnp.float32(lr)); m=.98*m+.02*float(l) if i else float(l); i+=1
        if i in (20,100,200) or i%500==0: print(i,round(time.time()-t0),'s loss',round(m,3),flush=True)
        if i%1000==0 or i==steps: print('   lexicon/exact',evaluate(P,S),flush=True); pickle.dump(jax.tree.map(np.asarray,(P,S)),open('data/ck.pkl','wb'))
    pickle.dump(jax.tree.map(np.asarray,(P,S)),open('data/ck.pkl','wb')); print('done',i,round(time.time()-t0),evaluate(P,S,400),flush=True)
