"""Step 6. Test handwriting for check.html: letters by writers and fonts the network never trained on.
python3 check.py   then open check.html in a browser (no server needed)"""
import numpy as np,json,os
from synth import sample,compose,warp
from words import GAME
NEW="Sitagliptin Apixaban Rivaroxaban Linagliptin Mirtazapine Venlafaxine Bupropion Topiramate Levetiracetam Cefepime Meropenem Ertapenem Tigecycline Favipiravir Remdesivir Semaglutide Dulaglutide Ticagrelor Prasugrel Ezetimibe Pitavastatin Valsartan Telmisartan Irbesartan Candesartan Febuxostat Etoricoxib Parecoxib Tapentadol Nalbuphine".split()
r=np.random.default_rng(2026)
js=lambda st:[[[round(float(x)*30,1),round(float(y)*30,1)] for x,y in p] for p in st]
def part(w,f,h):
    st,W=compose(r,w,'held','emn'); n=max(2,round(len(w)*f)); return warp(r,[q for q in st if q[0]<n],W,h)
def squiggle(st):
    P=np.concatenate(st); lo,hi=P.min(0),P.max(0); H=hi[1]-lo[1]; L=r.uniform(.9,2.6); n=int(L*26); x=np.linspace(0,L,n)
    y=H*r.uniform(.08,.22)*np.exp(-x/L*r.uniform(.5,2.5))*np.sin(2*np.pi*x/r.uniform(.22,.5)+r.uniform(0,6))+x*r.normal(0,.05)+np.cumsum(r.normal(0,.006,n))
    return st+[np.stack([hi[0]+r.uniform(0,.12)+x,lo[1]+H*r.uniform(.5,.75)+y],1)]
def junk(k):
    n=int(r.integers(20,70)); x=np.linspace(0,150,n)
    if k==0: return [np.stack([x,np.where(np.arange(n)%2,0,1)*r.uniform(15,40)+r.normal(0,4,n)],1)]
    if k==1: a=np.linspace(0,r.uniform(12,30)*3.14,160); return [np.stack([a*3+np.cos(a)*r.uniform(8,16),np.sin(a)*r.uniform(8,16)],1)]
    if k==2: return [np.stack([x,np.sin(x/r.uniform(5,20))*r.uniform(2,8)+r.normal(0,1,n)],1)]
    if k==3: return [np.cumsum(r.normal(0,14,(n,2)),0)]
    return [np.stack([np.full(6,i*12.)+r.normal(0,1,6),np.linspace(0,r.uniform(20,40),6)],1) for i in range(int(r.integers(5,14)))]
word=lambda src,h:[[w,js(sample(r,'held',w,src,h)[2])] for w in GAME for _ in range(3)]
T={'calm':word('emn',.8),'rushed':word('emn',1.5),'wild':word('emn',2.4),'handwriting fonts':word('font',.8),
   'first three quarters only':[[w,js(part(w,.75,1.2))] for w in GAME for _ in range(3)],'half the word, then a squiggle':[[w,js(squiggle(part(w,.55,1.2)))] for w in GAME for _ in range(3)],
   'drugs it never trained on, rushed':[[w,js(sample(r,'held',w,'emn',1.5)[2])] for w in NEW for _ in range(6)],'scribbles':[['',js([np.asarray(p)/30 for p in junk(i%5)])] for i in range(150)]}
os.makedirs('data',exist_ok=True); open('data/check.js','w').write('window.CHECK='+json.dumps({'extra':NEW,'sets':T})+';'); print({k:len(v) for k,v in T.items()})
