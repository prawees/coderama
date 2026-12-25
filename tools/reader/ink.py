"""What happens to the ink before the network sees it. public/arcade/js/reader.js does exactly the same: keep the two in step.
strokes = list of (n,2) arrays in the order they were written, y down."""
import numpy as np, cv2
TW,TH=192,32
def even(s,step):
    """points at equal distances along the strokes, for statistics: every bit of ink counts the same"""
    o=[]
    for p in s:
        p=np.asarray(p,np.float64)
        if len(p)==1: o.append(p); continue
        d=np.hypot(*np.diff(p,axis=0).T); L=np.r_[0,np.cumsum(d)]; n=max(2,int(np.ceil(L[-1]/step))+1); u=np.linspace(0,L[-1],n); o.append(np.stack([np.interp(u,L,p[:,0]),np.interp(u,L,p[:,1])],1))
    return o
def pct(v,q):
    v=np.sort(v); i=q*(len(v)-1); a=int(np.floor(i)); b=min(a+1,len(v)-1); return v[a]+(v[b]-v[a])*(i-a)
def unwrap(s):
    """a word that went on underneath: put the second line behind the first. An underline goes away"""
    for _ in range(3):
        if len(s)<2: return s
        A=np.concatenate(s); H=pct(A[:,1],.95)-pct(A[:,1],.05); best=None
        for i in range(1,len(s)):
            a=np.concatenate(s[:i]); b=np.concatenate(s[i:]); ax0,ax1=a[:,0].min(),a[:,0].max(); bx0,bx1=b[:,0].min(),b[:,0].max(); a1,a9=pct(a[:,1],.08),pct(a[:,1],.92); b1,b9=pct(b[:,1],.08),pct(b[:,1],.92); ha=max(a9-a1,1e-3); hb=b9-b1; wa=max(ax1-ax0,1e-3)
            if s[i][0][0]>ax0+wa*.55: continue            # the pen has to come back to the left
            hh=max(ha,hb*.7)
            if b1<a1+hh*.62: continue                      # and start clearly lower
            flat=hb<ha*.22 and bx1-bx0>wa*.4
            if not flat and (wa<ha*1.15 or len(b)<8 or hb<ha*.3): continue
            m=(b1-a1)/hh
            if best is None or m>best[0]: best=(m,i,flat,ax1,bx0,pct(a[:,1],.5),pct(b[:,1],.5),ha)
        if best is None: return s
        _,i,flat,ax1,bx0,ma,mb,ha=best
        if flat: s=s[:i]; continue
        d=np.array([ax1-bx0+ha*.22,ma-mb]); s=s[:i]+[p+d for p in s[i:]]
    return s
def level(s):
    """take out the climb of the line"""
    A=np.concatenate(s); x,y=A[:,0],A[:,1]; w=np.ptp(x); h=np.ptp(y)
    if w<h*1.3: return s
    vx=x.var(); k=((x-x.mean())*(y-y.mean())).mean()/max(vx,1e-6); k=float(np.clip(k,-.6,.6)); return [p-np.stack([np.zeros(len(p)),k*(p[:,0]-x.mean())],1) for p in s]
def prep(st):
    """-> strokes in image pixels"""
    P=np.concatenate(st); span=max(np.ptp(P[:,0]),np.ptp(P[:,1]),1e-3); s=even(st,span/260); s=level(unwrap(s)); A=np.concatenate(s)
    x0,x1=pct(A[:,0],.004),pct(A[:,0],.996); y0,y1=pct(A[:,1],.04),pct(A[:,1],.96); w=max(x1-x0,1e-3); h=max(y1-y0,w/22,1e-3); w=max(w,h*1.2); cx,cy=(x0+x1)/2,(y0+y1)/2; sx,sy=(TW-8)/w,TH*.74/h
    return [(p-[cx,cy])*[sx,sy]+[TW/2,TH/2] for p in s]
def raster(st,thick=2.):
    s=prep(st); im=np.zeros((TH*2,TW*2),np.uint8); t=int(round(thick*2))
    for p in s:
        q=np.round(p*2*8).astype(np.int32).reshape(-1,1,2)
        if len(q)==1 or np.abs(q[0]-q[-1]).max()<4 and np.ptp(q[:,0,0])<8 and np.ptp(q[:,0,1])<8: cv2.circle(im,tuple(int(v) for v in q[0,0]),int(t*4),255,-1,cv2.LINE_AA,3)
        else: cv2.polylines(im,[q],False,255,t,cv2.LINE_AA,3)
    return cv2.resize(im,(TW,TH),interpolation=cv2.INTER_AREA)
