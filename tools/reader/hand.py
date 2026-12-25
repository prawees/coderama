"""Used by step 5. Writes a word the way a thumb on glass does: letters as big as a finger needs, in a pad 206-232 wide, so long words run out of room.
Then they get squeezed, bump into the edge, or carry on underneath. In a hurry the end turns into a wave or a mess.
Run it directly to get look.png, a sheet of samples."""
import numpy as np, pickle, json, os, sys
from words import word, GAME, MORE
from ink import raster, TW, TH
D=os.path.dirname(os.path.abspath(__file__))+'/data/'
FT={}
def load(sp):
    if sp not in FT:
        F=pickle.load(open(D+f'fonts_{sp}.pkl','rb')); E=pickle.load(open(D+f'emn_{sp}.pkl','rb')); M=pickle.load(open(D+f'mw_{sp}.pkl','rb')); P=json.load(open(D+'pen.json')); P={k:([np.array(q,np.float32) for q in s],w) for k,(s,w) in P.items()}
        FT[sp]=dict(F=F,Fk=list(F),E=E,Ek=list(E),M=M,P=P,I={ch:[(c,i) for c,w in E.items() for i in range(len(w.get(ch,[])))] for ch in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'})
    return FT[sp]
def dens(p,step):
    p=np.asarray(p,np.float64)
    if len(p)<2: return p
    d=np.hypot(*np.diff(p,axis=0).T); L=np.r_[0,np.cumsum(d)]
    if L[-1]<1e-6: return p[:1]
    n=max(2,int(np.ceil(L[-1]/step))+1); u=np.linspace(0,L[-1],n); return np.stack([np.interp(u,L,p[:,0]),np.interp(u,L,p[:,1])],1)
def soft(p,sig):
    """a fast hand cannot turn corners: gaussian along the path, ends stay put. sig in points, may differ along the path"""
    n=len(p)
    if n<4 or np.max(sig)<.4: return p
    o=p.copy(); sig=np.broadcast_to(sig,(n,)); m=int(min(np.ceil(sig.max()*2.4),n-1)); num=np.zeros_like(p); den=np.zeros(n); i=np.arange(n)
    r=np.minimum(np.minimum(np.ceil(sig*2.4).astype(int),i),n-1-i)
    for j in range(-m,m+1):
        ok=(abs(j)<=r); k=np.where(ok,np.exp(-j*j/(2*np.maximum(sig,.2)**2)),0); q=np.clip(i+j,0,n-1); num+=p[q]*k[:,None]; den+=k
    return num/den[:,None]
def letters(r,w,sp,src):
    """one glyph per letter in x-heights: [(strokes, width)]"""
    T=load(sp); o=[]
    if src=='font': G=T['F'][T['Fk'][r.integers(len(T['Fk']))]]; return [G[c] for c in w]
    if src=='pen': return [T['P'][c] for c in w]
    if src=='mw':
        for c in w: v=T['M'][c]; o.append(v[r.integers(len(v))])
        return o
    me=T['E'][T['Ek'][r.integers(len(T['Ek']))]]
    for c in w:
        if c in me and r.random()<.92: v=me[c]; o.append(v[r.integers(len(v))])
        else: a,k=T['I'][c][r.integers(len(T['I'][c]))]; o.append(T['E'][a][c][k])
    return o
def tail(r,x,y,xh,room,kind):
    """what is left of the letters that never came: a wave, a straight pull, loops or a mess. In pad pixels"""
    if kind=='line': L=r.uniform(.5,1.2)*max(room,xh*2); n=12; t=np.linspace(0,1,n); return [np.stack([x+t*L,y-xh*r.uniform(0,.6)+t*r.normal(0,xh*.7)+np.sin(t*r.uniform(1,5))*xh*.12],1)]
    if kind=='wave':
        L=r.uniform(.5,1.1)*max(room,xh*2.5); per=xh*r.uniform(.45,1.3); n=max(16,int(L/per*14)); t=np.linspace(0,L,n); a=xh*r.uniform(.12,.5)*np.exp(-t/L*r.uniform(0,2.5))*(1+.35*np.sin(t/per*r.uniform(1,2.4)+r.uniform(0,6))); ph=t/per*6.283+r.uniform(0,6)+np.cumsum(r.normal(0,.10,n)); return [np.stack([x+t,y-xh*.45+a*np.sin(ph)+t/L*r.normal(0,xh*.5)],1)]
    if kind=='loop':
        L=r.uniform(.4,1.)*max(room,xh*2.5); per=xh*r.uniform(.5,1.); n=max(20,int(L/per*18)); t=np.linspace(0,L,n); ph=t/per*6.283; a=xh*r.uniform(.25,.6); return [np.stack([x+t+a*.6*np.cos(ph),y-xh*.45+a*np.sin(ph)],1)]
    L=max(xh*2,min(max(room,xh*2),xh*r.uniform(2,6))); o=[]
    for _ in range(int(r.integers(1,4))): n=int(r.integers(5,16)); a=np.sort(r.uniform(0,L,n))+r.normal(0,xh*.25,n); o.append(np.stack([x+a,y-xh*r.uniform(-.2,1.5,n)],1))
    return o
def write(r,w,sp='train',src=None,mess=None,W=None,H=None,xh=None,cut=None,end=None,wrap=None):
    """-> strokes in pad pixels, the letters that are really there, True if something unreadable follows"""
    W=W or r.uniform(196,234); H=H or r.uniform(84,150); mess=r.choice([.15,.5,1.,1.6],p=[.22,.38,.28,.12]) if mess is None else mess
    src=src or r.choice(['emn','font','mw','pen'],p=[.36,.22,.2,.22]); n=len(w)
    if cut is None: k=n if n<5 or r.random()<.62 else int(r.integers(max(3,int(np.ceil(n*.4))),n))
    else: k=max(2,int(round(n*cut)))
    v=w[:k]; G=letters(r,v,sp,src); xh=xh or float(np.exp(r.uniform(np.log(9),np.log(27)))); wide=r.uniform(.68,1.25); gap=float(np.clip(r.normal(.24 if src!='font' else 0,.17),-.12,.8)); capk=r.uniform(.8,1.5); jit=.05+.09*mess; drift=r.normal(0,.16); full=src in('pen',) and r.random()<.8 or r.random()<.16; part=r.random()<.35
    # where every letter starts, and where the line runs out
    X=[]; x=0.
    for i,(s,wd) in enumerate(G):
        big=v[i].isupper() and not v.isupper(); g=(capk if big else 1.)*(1+r.normal(0,jit))*(1+drift*(i/max(n-1,1)-.5)); a=g*wide*(1+r.normal(0,jit)); X.append([x,g,a,r.normal(0,jit*.9),0]); x+=wd*a+max(-.18,r.normal(gap,.07+.05*mess))
    left=r.uniform(3,34) if xh>13 else r.uniform(3,60); need=x*xh; have=W-left-3; lines=[(0,k)]
    if wrap or wrap is None and need>have*1.08 and r.random()<.5:
        # carry on underneath
        lim=have/xh*r.uniform(.72,1.02); j=next((i for i in range(1,k) if X[i][0]>lim),None)
        if wrap and not j: j=max(1,k//2)
        if j and j>=2: lines=[(0,j),(j,k)]
    O=[]; own=[]; y=xh*r.uniform(1.8,2.6)+r.uniform(0,max(0,H*.3)); lead=xh*r.uniform(1.75,2.7); lastx=left
    for ln,(a,b) in enumerate(lines):
        x0=X[a][0]; ox=left if ln==0 else r.uniform(3,40); base=y+ln*lead; chain=[]; room=(W-ox-3)/xh; tot=X[b-1][0]+G[b-1][1]*X[b-1][2]-x0
        def put(p,i): O.append(p); own.append(i)
        S=[]
        for i in range(a,b):
            s,wd=G[i]; q=X[i]; S.append([np.stack([np.asarray(p,np.float64)[:,0]*q[2]+q[0]-x0,np.asarray(p,np.float64)[:,1]*q[1]+q[3]],1) for p in s])
        # the last part gets narrower when it will not fit, or simply piles up against the edge
        sq=1. if tot<=room else (r.uniform(room/tot,min(1.,room/tot*1.25)) if r.random()<.75 else 1.); bend=r.uniform(.2,1.)
        def sx(u):
            if sq>=1: return u
            z=np.clip(u/tot,0,1.2); f=lambda z:z-(1-sq)*np.power(np.clip(z,0,None),1+2*bend); return tot*np.where(z<=1,f(z),f(np.ones_like(z))+(z-1)*.4)
        late=[]
        for i,s in zip(range(a,b),S):
            c=v[i]; s=[p.copy() for p in s]
            if c in 'ij' and src in('pen','mw') and len(s)>1: 
                if r.random()<(.12+.3*min(mess,1)): s=s[:-1]
                elif r.random()<.5: late.append((s.pop(),i))
            joined=c.islower() and chain and (full or part and r.random()<.45)
            if joined and s: h=s[0]; chain[-1]=(np.concatenate([chain[-1][0],h]) if np.hypot(*(chain[-1][0][-1]-h[0]))<1.9 else chain[-1][0],i) if np.hypot(*(chain[-1][0][-1]-h[0]))<1.9 else chain[-1]; rest=s[1:] if np.hypot(*(chain[-1][0][-1]-h[-1]))<1e-6 else s; chain+= [(p,i) for p in rest]
            else: chain+=[(p,i) for p in s]
        chain+=late
        for p,i in chain:
            q=dens(p,.09); f=min(1.,.4+.16*i); sig=(.18+1.75*mess*f*(1.25 if full else .75))*r.uniform(.6,1.25) if src=='pen' else (.3+1.05*mess*f)*r.uniform(.5,1.2)
            if len(q)>3: q=soft(q,sig)
            put(np.stack([ox+sx(q[:,0])*xh,base+q[:,1]*xh],1),i)
        lastx=ox+float(sx(np.array([tot]))[0])*xh; lasty=base
    # what follows
    if k<n:
        kind=end or r.choice(['none','wave','line','loop','mess'],p=[.24,.34,.12,.1,.2])
        if kind!='none': O+=tail(r,min(lastx+xh*r.uniform(-.1,.5),W-xh),lasty,xh,W-lastx-4,kind); own+=[99]*(len(O)-len(own))
        rest=kind!='none'
    else:
        rest=False
        if r.random()<.10*mess and end is None: O+=tail(r,min(lastx,W-xh),lasty,xh,xh*3,'line'); own+=[99]*(len(O)-len(own))
    # the whole hand: lean, climb, bend, wobble
    sh=r.normal(.10,.20); climb=r.normal(-.02,.07); a1=r.normal(0,.05)*xh; f1=r.uniform(.6,2.2)/W*6.283; p1=r.uniform(0,6.283); am=r.uniform(0,.055)*(.5+mess)*xh; kk=r.uniform(.5,1.7,4)/xh; ph=r.uniform(0,6.283,4); Q=[]
    for p in O:
        x,yy=p[:,0],p[:,1]; u=x-(yy-y)*sh; z=yy+(x-left)*climb+a1*np.sin(f1*x+p1)*2+am*(np.sin(kk[2]*x+ph[2])+np.sin(kk[3]*yy*2+ph[3])); u=u+am*(np.sin(kk[0]*x+ph[0])+np.sin(kk[1]*yy*2+ph[1])); Q.append(np.stack([np.clip(u,1,W-1),z],1))
    A=np.concatenate(Q); lo,hi=A[:,1].min(),A[:,1].max(); dy=r.uniform(2-lo,max(2-lo,H-2-hi)) if hi-lo<H-4 else 2-lo; Q=[np.stack([p[:,0],np.clip(p[:,1]+dy,2,H-2)],1) for p in Q]
    # the glass only reports now and then where the finger is
    st=float(np.exp(r.uniform(np.log(1.),np.log(9.)))); 
    Q=[dens(p,st) if len(p)>2 else p for p in Q]; Q=[p for p in Q if not(len(p)<3 and r.random()<.03)]
    if r.random()<.03: b=r.uniform([5,5],[W-5,H-5]); Q.insert(int(r.integers(0,len(Q)+1)),b[None])
    if r.random()<.04 and end is None: yb=max(p[:,1].max() for p in Q)+xh*r.uniform(.2,.6); Q.append(np.array([[left,yb],[lastx,yb+r.normal(0,3)]]))
    return Q or [np.array([[1.,1.]])],v.lower(),rest
if __name__=='__main__':
    import cv2,time
    r=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 1); rows=[]; t=time.time(); n=0
    for src in ('emn','font','mw','pen'):
        c=[]
        for _ in range(6):
            w=word(r); Q,v,rest=write(r,w,'train',src); W=234; im=np.full((150,W),255,np.uint8)
            for p in Q: cv2.polylines(im,[np.round(p*8).astype(np.int32).reshape(-1,1,2)],False,60,2,cv2.LINE_AA,3) if len(p)>1 else cv2.circle(im,tuple(int(z) for z in p[0]),2,60,-1)
            cv2.putText(im,f'{w}: {v}{"~" if rest else ""}',(3,146),cv2.FONT_HERSHEY_SIMPLEX,.36,0,1,cv2.LINE_AA); g=255-raster(Q); g=cv2.copyMakeBorder(g,2,2,21,21,cv2.BORDER_CONSTANT,value=170); c.append(np.vstack([im,g[:, :W]]))
            n+=1
        rows.append(np.hstack([cv2.copyMakeBorder(q,2,2,2,2,cv2.BORDER_CONSTANT,value=120) for q in c]))
    cv2.imwrite('look.png',np.vstack(rows)); t=time.time()
    for _ in range(300): raster(write(r,word(r))[0])
    print('ms per sample',(time.time()-t)/300*1000)
