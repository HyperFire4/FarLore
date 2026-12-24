"""packs the seated kings and the atlas: python pack_seated.py kings.bin"""
from pack_giants import *
from beastkit import *
def three(P,name,o,hi,mid,lo,share={}):
    out(P,name,o,hi,lo,share);Q=Pack();out(Q,name,o,mid,60,share)
    r={};w={k:len(m[1])**.72*share.get(k,1) for k,m in o.items() if len(m[1])};s=sum(w.values())
    for k,m in o.items():
        if len(m[1]):r[k]=less(m,len(m[1]) if k=='spire' else max(12,int(mid*w[k]/s)))
    for (c,f),L in group(r).items():
        j=join(*[m for _,m in L]);P.add(name+'M',(j[0],j[1]),c,34,int(f),uv=False)
if __name__=='__main__':
    def right(m):
        """turned so that its faces look outwards"""
        v,t=m;c=v.mean(0);a,b,d=(v[t[:,i]]-c for i in range(3));return (v,t) if np.einsum('ij,ij->i',a,np.cross(b,d)).sum()>0 else (v,t[:,::-1])
    P=Pack();o,i,H=pickle.load(open('king.pkl','rb'));o={k:(np.asarray(v,float),np.asarray(t,int)) for k,(v,t) in o.items()};o['skin']=weld(o['skin']);three(P,'seat',o,22000,7000,1900,{'studs':.4,'cloth':1.5})
    for n in 'ABC':three(P,'crown'+n,{k:right((np.asarray(v,float),np.asarray(t,int))) for k,(v,t) in H[n].items()},11000,3200,800,{'eye':.5})
    o,i,_=pickle.load(open('atlas.pkl','rb'));o={k:(np.asarray(v,float),np.asarray(t,int)) for k,(v,t) in o.items()};out(P,'atlas',o,12000,1700,{'eye':.4});P.save(sys.argv[1])
