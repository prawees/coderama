"""Tiny CTC reader: 32x160 image -> 40 time steps x 27 (blank + a-z). ~85k weights. Batch norm is folded away on export."""
import jax, jax.numpy as jnp, numpy as np
C=[16,32,48,64]; H=72
def init(key):
    ks=iter(jax.random.split(key,40)); P={}; S={}
    def conv(n,kh,kw,i,o,g=1): P[n]={'w':jax.random.normal(next(ks),(kh,kw,i//g,o))*jnp.sqrt(2/(kh*kw*(i//g))),'g':jnp.ones(o),'b':jnp.zeros(o)}; S[n]={'m':jnp.zeros(o),'v':jnp.ones(o)}
    i=1
    for k,o in enumerate(C): conv(f'c{k}',3,3,i,o); i=o
    conv('fl',4,1,C[-1],H)
    for k in range(3): conv(f'd{k}',1,5,H,H,H); conv(f'p{k}',1,1,H,H)
    P['out']={'w':jax.random.normal(next(ks),(1,1,H,27))*.05,'b':jnp.zeros(27)}
    return P,S
def cv(x,w,pad,g=1,dil=1): return jax.lax.conv_general_dilated(x,w,(1,1),pad,rhs_dilation=(1,dil),dimension_numbers=('NHWC','HWIO','NHWC'),feature_group_count=g)
def dw(x,w,dil):
    # depthwise 1-D convolution written as shifted sums: same result as a grouped conv, far faster gradients on CPU
    T=x.shape[2]; p=jnp.pad(x,((0,0),(0,0),(2*dil,2*dil),(0,0))); return sum(p[:,:,k*dil:k*dil+T]*w[0,k,0] for k in range(5))
def pool(x,a,b): return jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,a,b,1),(1,a,b,1),'VALID')
def apply(P,S,x,train,key=None):
    N={}
    def bn(n,x):
        if train: m=x.mean((0,1,2)); v=x.var((0,1,2)); N[n]={'m':.95*S[n]['m']+.05*m,'v':.95*S[n]['v']+.05*v}
        else: m,v=S[n]['m'],S[n]['v']
        return (x-m)/jnp.sqrt(v+1e-3)*P[n]['g']+P[n]['b']
    for k,(a,b) in enumerate([(2,2),(2,2),(2,1),None and 0 or (1,1)]):
        x=jax.nn.relu(bn(f'c{k}',cv(x,P[f'c{k}']['w'],'SAME'))); x=pool(x,a,b) if a*b>1 else x
    x=jax.nn.relu(bn('fl',cv(x,P['fl']['w'],'VALID')))
    if train: x=x*jax.random.bernoulli(key,.9,x.shape)/.9
    for k in range(3):
        y=bn(f'd{k}',dw(x,P[f'd{k}']['w'],2**k)); x=x+jax.nn.relu(bn(f'p{k}',cv(y,P[f'p{k}']['w'],'VALID')))
    x=cv(x,P['out']['w'],'VALID')+P['out']['b']; return x[:,0],N
