"""Used by step 3. Writes a word the way a thumb on glass would: picks a font or a real person's letters, joins, slants, squeezes, wobbles.
Run it directly to get look.png, a sheet of samples."""
import numpy as np, cv2, pickle, os
from words import word, GAME
D=os.path.dirname(os.path.abspath(__file__))+'/data/'
FT={}; 
def load(sp):
    if sp not in FT: FT[sp]=(pickle.load(open(D+f'fonts_{sp}.pkl','rb')),pickle.load(open(D+f'emn_{sp}.pkl','rb'))); FT[sp]+=({ch:[(c,i) for c,w in FT[sp][1].items() for i in range(len(w.get(ch,[])))] for ch in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'},)
    return FT[sp]
def compose(r,w,sp,src=None):
    """-> list of (letter index, polyline) in x-height units, y down, baseline 0"""
    F,E,I=load(sp); out=[]; x=0.; src=src or ('font' if r.random()<.45 else 'emn')
    if src=='font':
        G=F[r.choice(list(F))]; sp0=r.normal(0,.06)
        for i,ch in enumerate(w):
            s,adv=G[ch]; out+= [(i,p*[1,1]+[x,0]) for p in s]; x+=adv+sp0+r.normal(0,.04)
    else:
        cs=list(E); me=E[r.choice(cs)]; gap=r.uniform(.05,.45); jh=r.uniform(.03,.14)
        for i,ch in enumerate(w):
            if ch in me and r.random()<.9: v=me[ch]; s,wd=v[r.integers(len(v))]
            else:
                # many people write some capitals as big lowercase and the other way round; keep the class but borrow a writer
                c,k=I[ch][r.integers(len(I[ch]))]; s,wd=E[c][ch][k]
            k=1+r.normal(0,jh); wx=k*(1+r.normal(0,.1)); out+=[(i,p*[wx,k]+[x,r.normal(0,jh*.8)]) for p in s]; x+=wd*wx+max(-.08,r.normal(gap,.08))
        if r.random()<.35:  # quick joined-up writing: link neighbours
            for i in range(len(w)-1):
                a=[p for j,p in out if j==i]; b=[p for j,p in out if j==i+1]
                if a and b and r.random()<.8:
                    a=np.concatenate(a); b=np.concatenate(b); p=a[np.argmax(a[:,0]+a[:,1]*.35)]; q=b[np.argmin(b[:,0]-b[:,1]*.15)]
                    if np.hypot(*(p-q))<1.4: out.append((i,np.stack([p,q])))
    return out,max(x,.5)
def dens(p,step=.12):
    if len(p)<2: return p
    o=[p[:1]]
    for a,b in zip(p[:-1],p[1:]):
        n=max(1,int(np.hypot(*(b-a))/step)); o.append(a+(b-a)*np.linspace(1/n,1,n)[:,None])
    return np.concatenate(o)
def warp(r,st,W,hard=1.):
    """what a thumb on glass does: slant, drift, squeeze as space runs out, wobble, cut corners"""
    sh=r.normal(.08,.22*hard); a1,a2,a3=r.normal(0,.10*hard,3); f=r.uniform(.5,1.6); ph=r.uniform(0,6.28); sq=r.uniform(0,.55*hard) if r.random()<.55 else 0; amp=r.uniform(.0,.09*hard); k=r.uniform(.6,2.2,4); q=r.uniform(0,6.28,4); wide=r.uniform(.75,1.35); rot=r.normal(0,.035*hard); out=[]
    grow=r.normal(0,.22*hard)
    for i,p in st:
        p=dens(np.asarray(p,np.float64)); 
        if len(p)>4 and r.random()<.5: s=p.copy(); s[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4; s[1:-1]=(s[:-2]+2*s[1:-1]+s[2:])/4; p=s
        if len(p)<7 and r.random()<.12*hard: 
            if r.random()<.35: continue
            p=p+r.normal(0,.16,2)
        x,y=p[:,0],p[:,1]; u=x/W; y=y*(1+grow*(u-.5)); X=x-y*sh; Y=y+a1*np.sin(6.28*f*u+ph)*2+a2*u; X=X+amp*(np.sin(k[0]*x+q[0])+np.sin(k[1]*y*2+q[1])); Y=Y+amp*(np.sin(k[2]*x+q[2])+np.sin(k[3]*y*2+q[3])); u=X/W; X=W*(u-sq*u*u*.5) if sq else X; X=X*wide; out.append(np.stack([X-Y*rot,Y+X*rot],1))
    return out
TW,TH=160,32
def raster(st,thick=None,r=None):
    """bounding box -> 160x32, constant pen width. js/reader.js does exactly the same."""
    P=np.concatenate(st); lo,hi=P.min(0),P.max(0); w,h=hi-lo; h=max(h,w/14,1e-3); w=max(w,h*1.1); c=(lo+hi)/2; sx,sy=(TW-6)/w,(TH-5)/h
    im=np.zeros((TH*2,TW*2),np.uint8); t=thick or 4; pts=[np.round(((p-c)*[sx,sy]+[TW/2,TH/2])*2*8).astype(np.int32).reshape(-1,1,2) for p in st]
    for p in pts:
        if len(p)==1 or (len(p)==2 and np.abs(p[0]-p[1]).max()<8): cv2.circle(im,tuple(int(v) for v in p[0,0]),int(t*4),255,-1,cv2.LINE_AA,3)
        else: cv2.polylines(im,[p],False,255,t,cv2.LINE_AA,3)
    return cv2.resize(im,(TW,TH),interpolation=cv2.INTER_AREA)
def sample(r,sp='train',w=None,src=None,hard=None):
    w=w or word(r); 
    for _ in range(9):
        st,W=compose(r,w,sp,src); s=warp(r,st,W,hard if hard is not None else r.choice([.4,1.,1.5],p=[.25,.55,.2]))
        if s and sum(len(p) for p in s)>4: break
    if r.random()<.05 and hard is None: P=np.concatenate(s); lo,hi=P.min(0),P.max(0); y=hi[1]+r.uniform(.1,.4); s.append(np.array([[lo[0],y],[hi[0],y+r.normal(0,.2)]]))
    return raster(s,int(r.choice([3,4,4,5]))),w.lower(),s
if __name__=='__main__':
    r=np.random.default_rng(5); import time; t=time.time(); rows=[]
    for sp,src in (('train','font'),('train','emn'),('held','font'),('held','emn')):
        c=[]
        for _ in range(8): im,w,_s=sample(r,sp,None,src); c.append(cv2.copyMakeBorder(cv2.resize(255-im,(320,64),interpolation=cv2.INTER_NEAREST),3,3,3,3,cv2.BORDER_CONSTANT,value=120)); 
        rows.append(np.vstack([np.hstack(c[:4]),np.hstack(c[4:])]))
    cv2.imwrite('look.png',np.vstack(rows)); t=time.time()
    for _ in range(300): sample(r)
    print('ms per sample',(time.time()-t)/300*1000)
