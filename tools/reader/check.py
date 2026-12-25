"""Step 8. Fixed test words from letters, writers and fonts that the network never saw -> data/check.json. Then: node check.js"""
import numpy as np, json
from hand import write
from words import GAME
r=np.random.default_rng(777); T={}
for nm,src,mess,kw in (('finger letters, tidy','mw',.15,{}),('finger letters, hurried','mw',.8,{}),('paper letters, tidy','emn',.15,{}),('paper letters, hurried','emn',.8,{}),('joined pen, hurried','pen',1.,{}),('fonts','font',.4,{}),('finger, half the word then a wave','mw',.6,dict(cut=.55,end='wave')),('paper, half the word then a mess','emn',.6,dict(cut=.55,end='mess')),('finger, big, onto a second line','mw',.5,dict(xh=24,wrap=True))):
    L=[]
    for w in GAME*(3 if src in('mw','emn') else 2): Q,v,rest=write(r,w,'held',src,mess,W=222,H=130,**kw); L.append((w,v,[q.astype(np.float32) for q in Q]))
    T[nm]=L
# pure scribbles: nobody can read these and the cat must not either
L=[]
for _ in range(120):
    k=r.integers(0,5); W=222;H=130
    if k==0: n=int(r.integers(12,60)); Q=[np.stack([r.uniform(10,210,n),r.uniform(20,110,n)],1)]
    elif k==1: t=np.linspace(0,1,120); Q=[np.stack([10+t*r.uniform(80,200),65+r.uniform(5,30)*np.sin(t*r.uniform(15,70)+r.normal(0,.2,120).cumsum()*.1)],1)]
    elif k==2: t=np.linspace(0,r.uniform(10,40),200); Q=[np.stack([20+t*4+r.uniform(8,20)*np.cos(t*2),65+r.uniform(8,25)*np.sin(t*2)],1)]
    elif k==3: t=np.linspace(0,1,40); Q=[np.stack([20+t*180,60+r.normal(0,1,40).cumsum()],1)]
    else: Q=[np.stack([r.uniform(10,210)+r.normal(0,14,6).cumsum(),r.uniform(30,100)+r.normal(0,14,6).cumsum()],1) for _ in range(int(r.integers(3,9)))]
    L.append(('','',[q.astype(np.float32) for q in Q]))
T['scribbles']=L
# the clock ran out in the middle of a word, and words in capitals. GAME lists the drugs of the game at the time of the test
r=np.random.default_rng(4242); L=[]; M=[]
for w in GAME*3:
    Q,v,rest=write(r,w,'held','mw',float(r.choice([.3,.8,1.2])),W=222,H=130,cut=float(r.uniform(.5,.85)),end='none'); L.append((w,v,Q)); Q,v,rest=write(r,w.upper(),'held','mw',float(r.choice([.3,.8])),W=222,H=130,cut=1.); M.append((w,v,Q))
T['finger, stopped halfway']=L; T['finger, all capitals']=M
json.dump({k:[[t[0],[[[round(float(x),2),round(float(y),2)] for x,y in q] for q in t[2] if len(q)]] for t in L] for k,L in T.items()},open('data/check.json','w')); print({k:len(v) for k,v in T.items()})
