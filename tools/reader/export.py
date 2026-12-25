"""Step 7. python3 export.py <weights.h5> [out.js] : folds batch norm into the convolutions, rounds weights to int8 (one scale per output channel) and writes data/reader-weights.js of the game"""
import os, sys, json, base64, numpy as np
os.environ['TF_CPP_MIN_LOG_LEVEL']='3'; os.environ['BF']='0'; here=os.path.dirname(os.path.abspath(__file__)); src=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else here+'/../../public/arcade/data/reader-weights.js'; sys.argv=['x','x','1','1']
from train import net
m=net(); m.load_weights(src); g=lambda n: [np.asarray(w,np.float64) for w in m.get_layer(n).get_weights()]; L=[]; B=b''; n=0
for k in ['c0','c1','c2','c3','fl']+[a+str(i) for i in range(5) for a in 'dp']+['out']:
    W=g(k); w=W[0]; b=W[1] if len(W)>1 else np.zeros(w.shape[2] if k[0]=='d' else w.shape[3])
    if k[0]=='d': w=w.transpose(0,1,3,2)                                  # depthwise: one input for every output
    elif k!='out': ga,be,mu,va=g(k+'n'); f=ga/np.sqrt(va+1e-3); w=w*f; b=be-mu*f
    kh,kw,ci,co=w.shape; q=w.transpose(3,0,1,2).reshape(co,-1); s=np.maximum(np.abs(q).max(1)/127,1e-12); q=np.clip(np.round(q/s[:,None]),-127,127).astype(np.int8); L.append([k,kh,kw,ci,co]); B+=s.astype('<f4').tobytes()+b.astype('<f4').tobytes()+q.tobytes(); n+=q.size+co
open(out,'w').write('/* Weights of the pharmacist cat (js/reader.js): %d numbers, int8, base64. Made by tools/reader/export.py, do not edit by hand. */\nWM.READER = {\n  layers: %s,\n  data: "%s",\n};\n'%(n,json.dumps(L),base64.b64encode(B).decode())); print(n,'numbers,',len(B),'bytes ->',out)
