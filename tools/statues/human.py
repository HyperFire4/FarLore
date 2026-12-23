"""MakeHuman body (CC0): shape it from targets, pose it with its own skeleton"""
import json,numpy as np
from scipy.spatial.transform import Rotation as Ro
import os
D=os.environ.get('MAKEHUMAN','/tmp/mh/src/makehuman-1.1.1/makehuman/data/')
# release 1.1.1 packs shapes and targets in npz files, the source tree keeps them as text. Either will do
PACK=np.load(D+'targets.npz') if os.path.exists(D+'targets.npz') else None
def load():
    if os.path.exists(D+'3dobjs/base.npz'):
        q=np.load(D+'3dobjs/base.npz');t=q['fgstr'].tobytes().decode();ix=list(q['fgidx'])+[len(t)];nm=[t[a:b] for a,b in zip(ix,ix[1:])]
        return q['coord'].astype(float),[list(dict.fromkeys(int(x) for x in f)) for f in q['fvert']],np.array([nm[g] for g in q['group']])
    V=[];F=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '):g=l.split()[1]
        elif l.startswith('f '):
            F.append([int(p.split('/')[0])-1 for p in l.split()[1:]]);G.append(g)
    return np.array(V),F,np.array(G)
BASE,FACES,GROUP=load()
def tgt(p):
    o=np.zeros_like(BASE)
    if PACK is not None:
        o[PACK[f'targets/{p}.index']]=PACK[f'targets/{p}.vector']*1e-3;return o
    for l in open(D+'targets/'+p+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();o[int(a[0])]=[float(x) for x in a[1:4]]
    return o
def shape(t):
    v=BASE.copy()
    for k,w in t.items():v+=tgt(k)*w
    return v
R=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
W={b:w for b,w in W.items() if len(w)};B=R['bones'];ORDER=[]
def _o(b):
    if b in ORDER:return
    if B[b]['parent']:_o(B[b]['parent'])
    ORDER.append(b)
for b in B:_o(b)
def joint(v,b,e='head'):return v[R['joints'][B[b][e]]].mean(0)
def pose(v,P,extra=None):
    """P: bone -> list of (axis,degrees) about world axes of the rest pose. Children follow. Blended with dual quaternions"""
    Q={};T={}
    for b in ORDER:
        h=joint(v,b);r=Ro.identity()
        for ax,d in P.get(b,[]):
            a={'x':[1,0,0],'y':[0,1,0],'z':[0,0,1]}.get(ax,ax) if isinstance(ax,str) else ax
            a=np.array(a,float);r=Ro.from_rotvec(a/np.linalg.norm(a)*np.radians(d))*r
        t=h-r.apply(h)
        p=B[b]['parent']
        if p:Q[b]=Q[p]*r;T[b]=Q[p].apply(t)+T[p]
        else:Q[b]=r;T[b]=t
    n=len(v);qr=np.zeros((n,4));qd=np.zeros((n,4));tot=np.zeros(n);ref=None
    for b in ORDER:
        if b not in W:continue
        a=np.array(W[b]);i=a[:,0].astype(int);w=a[:,1];q=Q[b].as_quat();t=T[b]
        x,y,z,s=q;d=.5*np.array([t[0]*s+t[1]*z-t[2]*y,t[1]*s+t[2]*x-t[0]*z,t[2]*s+t[0]*y-t[1]*x,-(t[0]*x+t[1]*y+t[2]*z)])
        sg=np.sign((qr[i]*q).sum(1));sg[sg==0]=1
        np.add.at(qr,i,q*(w*sg)[:,None]);np.add.at(qd,i,d*(w*sg)[:,None]);np.add.at(tot,i,w)
    m=np.linalg.norm(qr,axis=1);bad=m<1e-6;m[bad]=1;qr/=m[:,None];qd/=m[:,None];qr[bad]=[0,0,0,1]
    u=qr[:,:3];s=qr[:,3:];o=v+2*np.cross(u,np.cross(u,v)+s*v)
    t=2*(s*qd[:,:3]-qd[:,3:]*u+np.cross(u,qd[:,:3]))
    return o+t,Q,T
def at(v,Q,T,b,e='head'):return Q[b].apply(joint(v,b,e))+T[b]
def faces(*g):return [f for f,k in zip(FACES,GROUP) if k in g]
