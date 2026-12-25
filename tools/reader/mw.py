"""Step 3. Single letters that people wrote with a finger or a pen on glass, from Google's MathWriting (CC BY-NC-SA 4.0).
Needs data/mathwriting-2024.tgz, from https://storage.googleapis.com/mathwriting_data/mathwriting-2024.tgz (3 GB, read once, never unpacked)"""
import tarfile, re, pickle, subprocess, numpy as np, collections
from prep import box
lab=re.compile(rb'type="label">(.*?)</annotation>',re.S); nor=re.compile(rb'type="normalizedLabel">(.*?)</annotation>',re.S); tr=re.compile(rb'<trace [^>]*>(.*?)</trace>',re.S)
def norm(S,ch):
    """-> strokes in x-heights with the baseline at 0, and the width"""
    S=[q for q in S if len(q)]; P=np.concatenate(S); lo,hi=P.min(0),P.max(0); h=hi[1]-lo[1]; w=hi[0]-lo[0]
    if h<=0 or ch in 'acemnorsuvwxz' and w/h>3.2 or ch in 'ilIjt' and w/h>1.6: return None
    b,H=box(ch); k=H/h; return [((q-[lo[0],hi[1]])*k-[0,b]).astype(np.float32) for q in S],float(w*k)
if __name__=='__main__':
    p=subprocess.Popen(['gzip','-dc','data/mathwriting-2024.tgz'],stdout=subprocess.PIPE); O={k:[] for k in ('symbols','train','valid','test')}
    with tarfile.open(fileobj=p.stdout,mode='r|') as T:
        for m in T:
            q=m.name.split('/')
            if not m.isfile() or len(q)<3 or q[1] not in O: continue
            b=T.extractfile(m).read(); L=(nor.search(b) or lab.search(b)).group(1).decode().replace(' ','')
            if not re.match('^[A-Za-z]$',L): continue
            g=norm([np.array([[float(v) for v in z.split()[:2]] for z in s.group(1).decode().split(',')],np.float32) for s in tr.finditer(b)],L)
            if g: O[q[1]].append((L,g))
    L=sum(O.values(),[]); r=np.random.default_rng(3); r.shuffle(L); n=len(L)//5
    for nm,Q in (('held',L[:n]),('train',L[n:])):
        W=collections.defaultdict(list)
        for l,g in Q: W[l].append(g)
        pickle.dump(dict(W),open(f'data/mw_{nm}.pkl','wb')); print(nm,len(Q),'letters, the rarest',min(len(v) for v in W.values()),'times')
