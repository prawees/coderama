"""Glyph image -> skeleton -> pen strokes (polylines)."""
import numpy as np, cv2
from skimage.morphology import skeletonize
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def trace(mask):
    """mask: bool image. returns list of polylines [(x,y)...] in pixel units"""
    sk=skeletonize(mask); P={(y,x) for y,x in zip(*np.nonzero(sk))}
    if not P: return []
    nb={p:[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in P] for p in P}
    # drop diagonal shortcuts so that junctions stay simple
    for p in nb: nb[p]=[q for q in nb[p] if not(abs(q[0]-p[0])==1 and abs(q[1]-p[1])==1 and ((p[0],q[1]) in P or (q[0],p[1]) in P))]
    used=set(); out=[]
    def walk(a,b):
        path=[a,b]; used.add(frozenset((a,b)))
        while len(nb[path[-1]])==2:
            c=[q for q in nb[path[-1]] if q!=path[-2]]
            if not c or frozenset((path[-1],c[0])) in used: break
            used.add(frozenset((path[-1],c[0]))); path.append(c[0])
        return path
    for p in sorted(P,key=lambda p:p[1]):
        if len(nb[p])!=2:
            if not nb[p]: out.append([p,p])
            for q in nb[p]:
                if frozenset((p,q)) not in used: out.append(walk(p,q))
    for p in sorted(P,key=lambda p:p[1]):
        for q in nb[p]:
            if frozenset((p,q)) not in used: out.append(walk(p,q))
    res=[]
    for s in out:
        a=np.array([(x,y) for y,x in s],np.float32)
        if len(a)>2: a=cv2.approxPolyDP(a.reshape(-1,1,2),0.6,False).reshape(-1,2)
        res.append(a)
    return res
