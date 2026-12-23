"""Shared pieces for the living creatures and the colossal works: flame leaves, fused skulls, packing.
A part is (vertices, triangles, uv or None, aux or None). aux holds three weights: flutter, jaw, limb"""
from hair import *
import struct,gzip,json
from scipy.interpolate import CubicSpline
A3=lambda *a:np.array(a,float)
def unit(a):a=np.array(a,float);return a/np.linalg.norm(a)
def ball(c,r,n=16):
    a=np.linspace(0,np.pi,n);v,f=lathe([(np.sin(q),-np.cos(q)) for q in a],n*2);return v*np.array(r)+np.array(c),f
def mirror(m):v,t=m;return v*[-1,1,1],np.asarray(t)[:,::-1]
def both(m):return [m,mirror(m)]
FLAME=([0,.25,.55,.8,1],[.45,1,.72,.36,.02])
def leaf(P,w,n,t=.12,N=6,shape=FLAME,fl=1.0,base=0.0):
    """a tongue of flame, or a feather, along a curve. uv: across -1..1, along 0..1. Flutter grows to the tip"""
    P=np.array(P,float);s=np.linspace(0,1,len(P));q=np.linspace(0,1,N);c=CubicSpline(s,P)(q) if len(P)>2 else P[0]+(P[-1]-P[0])*q[:,None];tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None];n=np.array(n,float);R=[];U=[];F=[]
    for i in range(N):
        m=n-tg[i]*(n@tg[i]);m/=np.linalg.norm(m);x=np.cross(m,tg[i]);h=w*np.interp(q[i],*shape)/2;k=t*(1.1-.9*q[i]);R.append([c[i]-x*h,c[i]+m*k,c[i]+x*h,c[i]-m*k]);U+=[[-1,q[i]],[0,q[i]],[1,q[i]],[0,q[i]]];F+=[base+(fl-base)*q[i]**1.4]*4
    v,f=tube(np.array(R));f=tri(f)[:,::-1];k=len(v);f=np.r_[f,[[0,1,2],[0,2,3]]];a=np.zeros((k,3));a[:,0]=F;return v,f,np.array(U),a
def bar(P,r,n=8,sub=3,fl=0,jaw=0,flat=1,up=None):
    """round bar as a part. uv: angle, length"""
    v,f=sweep(P,r,n=n,sub=sub,flat=flat,up=up);M=(len(v)-2)//n;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(v[:M*n].reshape(M,n,3).mean(1),axis=0),axis=1))];u=np.zeros((len(v),2));u[:M*n,0]=np.tile(np.arange(n)/n*2*np.pi,M);u[:M*n,1]=np.repeat(L,n);u[-1,1]=L[-1];a=np.zeros((len(v),3));a[:M*n,0]=np.repeat((L/L[-1])**1.5*fl,n);a[-1,0]=fl;a[:,1]=jaw;return v,f,u,a
def join(*ps):
    V=[];T=[];U=[];A=[];n=0
    for p in ps:
        v,t=p[0],np.asarray(p[1]);u=p[2] if len(p)>2 and p[2] is not None else np.zeros((len(v),2));a=p[3] if len(p)>3 and p[3] is not None else np.zeros((len(v),3));V.append(v);T.append(t+n);U.append(u);A.append(a);n+=len(v)
    return np.concatenate(V),np.concatenate(T),np.concatenate(U),np.concatenate(A)
def flip(p):v,t,u,a=p;return v*[-1,1,1],t[:,::-1],u,a
def pair(p):return join(p,flip(p))
def less(m,n):
    v,t=m[:2]
    if len(t)<=n:return v,t
    o,_=bl.mesh('x',v,t);bl.mod(o,'DECIMATE',ratio=n/len(t));r=bl.ev(o);bpy.data.objects.remove(o);return r
def part(m,uv=None,aux=(0,0,0)):
    v,t=m[:2];return v,np.asarray(t),(uv(v) if uv else np.zeros((len(v),2))),np.tile(np.array(aux,float),(len(v),1))
def turnx(v,deg,piv):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a);p=np.asarray(v)-piv;return np.stack([p[:,0],p[:,1]*c-p[:,2]*s,p[:,1]*s+p[:,2]*c],1)+piv
def hornP(P,r0,n=8,sub=3):
    P=np.array(P,float);q=np.linspace(0,1,len(P));return bar(P,r0*(1-q)**.8+.02,n=n,sub=sub)

class Pack:
    """one file with several models. Each part: model, name, colour, kind, flat, counts, bounds"""
    def __init__(s):s.h=[];s.b=[];s.n={}
    def add(s,model,p,col,kind,flat=0,uv=True,aux=False):
        v,t,u,a=(list(p)+[None]*4)[:4];v=np.asarray(v,float);t=np.asarray(t,int)
        ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-9]
        o=np.unique(t.reshape(-1),return_index=True);k=o[0][np.argsort(o[1])];r=-np.ones(len(v),int);r[k]=np.arange(len(k));t=r[t];v=v[k];cols=[v[:,i] for i in range(3)]
        if uv:cols+=[u[k][:,i] for i in range(2)]
        if aux:cols+=[a[k][:,i] for i in range(3)]
        lo=[float(c.min()) for c in cols];hi=[float(c.max()) for c in cols];q=[np.round((c-l)/max(m-l,1e-6)*65535).astype(np.int64) for c,l,m in zip(cols,lo,hi)]
        w=[]
        for c in q:d=np.diff(c,prepend=0);d=(d+32768)%65536-32768;w.append(np.where(d>=0,d*2,-d*2-1).astype(np.uint16))
        w=np.concatenate(w);it=t.reshape(-1);hw=np.maximum.accumulate(it);d=(np.r_[-1,hw[:-1]]+1-it).astype(np.uint16)
        s.b.append(b''.join([(w&255).astype(np.uint8).tobytes(),(w>>8).astype(np.uint8).tobytes(),(d&255).astype(np.uint8).tobytes(),(d>>8).astype(np.uint8).tobytes()]))
        s.h.append([model,col,kind,len(v),len(t),int(flat),int(uv)+2*int(aux),[round(x,4) for x in lo],[round(x,4) for x in hi]]);s.n[model]=s.n.get(model,0)+len(t)
    def save(s,f):
        h=json.dumps(s.h,separators=(',',':')).encode();raw=struct.pack('<I',len(h))+h+b''.join(s.b);z=gzip.compress(raw,9,mtime=0);open(f,'wb').write(z);print(f,len(raw),len(z),s.n)
def view(path,parts,views,w=600,h=520,s=8):
    """parts: list of (part, colour, smooth)"""
    bl.reset();bl.MATS.clear()
    for p,c,sm in parts:
        o,_=bl.mesh('p',p[0],p[1]);bl.color(o,c)
        if sm:bl.smooth(o)
    bl.shot(path,views,w,h,s)
