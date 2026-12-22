"""Step 5. Folds batch norm into the convolutions, rounds weights to int8 (one scale per output channel) and writes data/reader-weights.js"""
import pickle,sys,os,base64,json,numpy as np
src=sys.argv[1] if len(sys.argv)>1 else 'data/ck.pkl'; out=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/arcade/data/reader-weights.js')
P,S=pickle.load(open(src,'rb')); L=[]; B=b''; n=0
for k in ['c0','c1','c2','c3','fl','d0','p0','d1','p1','d2','p2','out']:
    w=np.asarray(P[k]['w'],np.float64); b=np.asarray(P[k]['b'],np.float64)
    if k!='out': f=np.asarray(P[k]['g'],np.float64)/np.sqrt(np.asarray(S[k]['v'],np.float64)+1e-3); w=w*f; b=b-np.asarray(S[k]['m'],np.float64)*f
    kh,kw,ci,co=w.shape; W=w.transpose(3,0,1,2).reshape(co,-1); s=np.maximum(np.abs(W).max(1)/127,1e-12); q=np.clip(np.round(W/s[:,None]),-127,127).astype(np.int8)
    L.append([k,kh,kw,ci,co]); B+=s.astype('<f4').tobytes()+b.astype('<f4').tobytes()+q.tobytes(); n+=q.size+b.size
open(out,'w').write('/* Weights of the pharmacist cat (js/reader.js): %d numbers, int8, base64. Made by tools/reader/export.py, do not edit by hand. */\nWM.READER = {\n  layers: %s,\n  data: "%s",\n};\n'%(n,json.dumps(L),base64.b64encode(B).decode()))
print(n,'numbers,',len(B),'bytes ->',out)
