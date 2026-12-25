"""Step 6. python3 train.py <name> <epochs> <parts> : the network. 32x192 picture -> 48 steps x 28 (a-z, 27 = nobody can read what follows, blank)"""
import os, sys, time, numpy as np
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL','2'); os.environ['TF_ENABLE_ONEDNN_OPTS']='1'
import tensorflow as tf
name,ep,parts=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); BF=os.environ.get('BF','1')=='1'; TH=int(os.environ.get('THR','4')); tf.config.threading.set_intra_op_parallelism_threads(TH); tf.config.threading.set_inter_op_parallelism_threads(2)
C=[28,56,72,88]; H=120; DIL=[1,2,4,1,2]; B=256; T=48
K=tf.keras; L=K.layers
if BF: K.mixed_precision.set_global_policy('mixed_bfloat16')
def net():
    x=i=L.Input((32,192,1)); N=dict(momentum=.98,epsilon=1e-3)
    for k,(o,w,st,p) in enumerate([(C[0],5,2,None),(C[1],3,2,None),(C[2],3,1,(2,1)),(C[3],3,1,None)]):
        if st==2: x=L.ZeroPadding2D((w//2,w//2))(x)          # the same padding on every side, so that the browser can do it the same way
        x=L.Conv2D(o,w,strides=st,padding='valid' if st==2 else 'same',use_bias=False,name=f'c{k}')(x); x=L.BatchNormalization(name=f'c{k}n',**N)(x); x=L.ReLU()(x)
        if p: x=L.MaxPool2D(p)(x)
    x=L.Conv2D(H,(4,1),use_bias=False,name='fl')(x); x=L.BatchNormalization(name='fln',**N)(x); x=L.ReLU()(x); x=L.SpatialDropout2D(.08)(x)
    for k,d in enumerate(DIL):
        y=L.DepthwiseConv2D((1,5),padding='same',dilation_rate=(1,d),use_bias=False,name=f'd{k}')(x); y=L.Conv2D(H,1,use_bias=False,name=f'p{k}')(y); y=L.BatchNormalization(name=f'p{k}n',**N)(y); x=L.Add()([x,L.ReLU()(y)])
    x=L.Dropout(.1)(x); x=L.Conv2D(28,1,name='out')(x); x=L.Reshape((T,28))(x); return K.Model(i,L.Activation('linear',dtype='float32')(x))
if __name__=='__main__':
    X=np.concatenate([np.load(f'data/set/x{p}.npy') for p in range(parts)]); Y=np.concatenate([np.load(f'data/set/y{p}.npy') for p in range(parts)]); nv=4000; print(X.shape,flush=True); XV,YV=X[:nv],Y[:nv]; X,Y=X[nv:],Y[nv:]
    m=net(); print('weights',m.count_params(),flush=True); steps=int(ep*len(X)/B); LR=float(os.environ.get('LR','3e-3')); lr=K.optimizers.schedules.CosineDecay(LR/20,steps-min(400,steps//10),alpha=.01,warmup_target=LR,warmup_steps=min(400,steps//10)); opt=K.optimizers.AdamW(lr,weight_decay=2e-3,clipnorm=2.); 
    if os.environ.get('FROM'): m.load_weights(os.environ['FROM'])
    ema=[tf.Variable(w,trainable=False) for w in m.trainable_variables]
    def sparse(y):
        ix=tf.where(y>0); return tf.SparseTensor(ix,tf.cast(tf.gather_nd(y,ix),tf.int32)-1,(tf.shape(y,out_type=tf.int64)[0],17))
    def look(x):
        x=tf.cast(x,tf.float32)/255.; return x[...,None]
    def jitter(x):
        n=tf.shape(x)[0]; p=tf.pad(x,[[0,0],[2,2],[5,5],[0,0]]); dy=tf.random.uniform((),0,5,tf.int32); dx=tf.random.uniform((),0,11,tf.int32); x=p[:,dy:dy+32,dx:dx+192]; return tf.minimum(x*tf.random.uniform((n,1,1,1),.75,1.25),1.)
    @tf.function(reduce_retracing=True)
    def step(x,y):
        with tf.GradientTape() as g:
            o=m(jitter(look(x)),training=True); l=tf.compat.v1.nn.ctc_loss(sparse(y),o,tf.fill([tf.shape(o)[0]],T),time_major=False,ignore_longer_outputs_than_inputs=True); l=tf.reduce_mean(l)
        G=g.gradient(l,m.trainable_variables); opt.apply_gradients(zip(G,m.trainable_variables))
        for e,w in zip(ema,m.trainable_variables): e.assign(e*.999+w*.001)
        return l
    @tf.function(reduce_retracing=True)
    def out(x): return m(look(x),training=False)
    def swap():
        for e,w in zip(ema,m.trainable_variables): a=tf.identity(w); w.assign(e); e.assign(a)
    def val():
        ok=near=n=0
        for a in range(0,nv,500):
            p=out(tf.constant(XV[a:a+500])).numpy().argmax(-1)
            for q,y in zip(p,YV[a:a+500]):
                s=[]; last=27
                for c in q:
                    if c!=last and c!=27: s.append(c+1)
                    last=c
                t=[v for v in y if v]; n+=1; ok+=s==t; near+=len(s)==len(t) and sum(u!=v for u,v in zip(s,t))<=1
        return ok/n,near/n
    r=np.random.default_rng(5); t0=time.time(); it=0; run=None
    while it<steps:
        o=r.permutation(len(X))
        for a in range(0,len(X)-B+1,B):
            j=np.sort(o[a:a+B]); l=float(step(tf.constant(X[j]),tf.constant(Y[j]))); run=l if run is None else run*.98+l*.02; it+=1
            if it%200==0 or it in (20,60): print(it,'of',steps,'loss %.3f'%run,'%.0f s'%(time.time()-t0),flush=True)
            if it%1500==0 or it==steps:
                if it>3000: swap()
                print('   whole words %.3f, all but one letter %.3f'%val(),flush=True); m.save_weights(f'data/{name}.weights.h5')
                if it>3000 and it<steps: swap()
            if it>=steps: break
