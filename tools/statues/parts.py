from dress import *
def cat(*ms):
    V=[];F=[];n=0
    for v,t in ms:V.append(v);F.append(np.asarray(t)+n);n+=len(v)
    return np.concatenate(V),np.concatenate(F)
def tri(f):
    o=[]
    for q in f:o+= [[q[0],q[1],q[2]]]+([[q[0],q[2],q[3]]] if len(q)==4 else [])
    return np.array(o)
def sweep(path,rad,n=8,sub=4,flat=1,up=None):
    """round bar along a path, radius per point, closed at both ends"""
    from scipy.interpolate import CubicSpline
    path=np.array(path,float);rad=np.array(rad,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];M=(len(path)-1)*sub+1;q=np.linspace(0,s[-1],M)
    c=CubicSpline(s,path)(q);r=np.interp(q,s,rad);t=np.gradient(c,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];u=np.array(up if up is not None else [0,0,1.]);u=u-t[0]*u@t[0]
    if np.linalg.norm(u)<1e-3:u=np.cross(t[0],[1,0,0])
    R=[]
    for i in range(M):
        u=u-t[i]*(u@t[i]);u/=np.linalg.norm(u);w=np.cross(t[i],u);a=2*np.pi*np.arange(n)/n;R.append(c[i]+r[i]*(np.cos(a)[:,None]*u*flat+np.sin(a)[:,None]*w))
    v,f=tube(np.array(R));f=tri(f);k=len(v);v=np.r_[v,[c[0]],[c[-1]]];cap=[[k,(i+1)%n,i] for i in range(n)]+[[k+1,(M-1)*n+i,(M-1)*n+(i+1)%n] for i in range(n)];f=np.r_[f,cap]
    return v,f[:,::-1]
def lathe(P,n=24,squash=None):
    P=np.array(P,float);a=2*np.pi*np.arange(n)/n;R=np.array([np.stack([np.sin(a)*max(r,1e-4),np.full(n,h),np.cos(a)*max(r,1e-4)],1) for r,h in P]);v,f=tube(R);return v,tri(f)
def frame(v,o,yax,z=None):
    """move a piece built around the y axis so that y points along yax at o"""
    y=np.array(yax,float);y/=np.linalg.norm(y);z=np.array(z if z is not None else [0,0,1.],float);z=z-y*(z@y)
    if np.linalg.norm(z)<1e-3:z=np.cross([1,0,0],y)
    z/=np.linalg.norm(z);x=np.cross(y,z);return v[:,:1]*x+v[:,1:2]*y+v[:,2:]*z+o
def fuse(ms,vox,smooth_=4,k=.5):
    """melt pieces into one carved surface"""
    v,t=cat(*ms);o,_=bl.mesh('f',v,t);m=bl.mod(o,'REMESH',mode='VOXEL',voxel_size=vox);bl.mod(o,'SMOOTH',factor=k,iterations=smooth_);r=bl.ev(o);bpy.data.objects.remove(o);return r
def thick(v,t,d,off=0):
    o,_=bl.mesh('s',v,t);bl.mod(o,'SOLIDIFY',thickness=d,offset=off);r=bl.ev(o);bpy.data.objects.remove(o);return r
def decim(v,t,ratio,sm=0,subd=0):
    o,_=bl.mesh('d',v,t)
    if subd:bl.mod(o,'SUBSURF',levels=subd,render_levels=subd)
    if sm:bl.mod(o,'SMOOTH',factor=.5,iterations=sm)
    if ratio<1:bl.mod(o,'DECIMATE',ratio=ratio)
    r=bl.ev(o);bpy.data.objects.remove(o);return r
def flameleaf(w,h,d=.12,lean=0):
    """a carved tongue of flame with a ridge, standing on y=0"""
    n=14;s=np.linspace(0,1,n);wd=w*np.sin(np.pi*np.clip(s*.93+.07,0,1))**.8*(1-s**3*.4)*(1-.35*s);wd[-1]=.004;cx=lean*w*np.sin(s*np.pi*1.4)*s;R=[]
    for i in range(n):R.append([[cx[i]-wd[i]/2,s[i]*h,0],[cx[i],s[i]*h,d*(1-s[i]*.8)],[cx[i]+wd[i]/2,s[i]*h,0],[cx[i],s[i]*h,-d*(1-s[i]*.8)]])
    v,f=tube(np.array(R));f=tri(f);return v,np.r_[f[:,::-1],[[0,2,1],[0,3,2]]][:, ::1]
def cuff(v,Q,T,J,b,t,r,h,flat=None,n=26):
    """band round a limb at t along the bone, fitted to the skin"""
    a=J(b);e=J(b,'tail');d=(e-a);L=np.linalg.norm(d);d/=L;c=a+d*L*t;m=limb_mask(v,[b[:-4]+'01'+b[-2:],b[:-4]+'02'+b[-2:]])>.6;q=v[m&(np.abs((v-c)@d)<h*.6+.1)];q=q[np.linalg.norm(q-c,axis=1)<1.6];x=np.cross(d,[0,0,1.]);x/=np.linalg.norm(x);z=np.cross(x,d);c=c+((q-c)@x).mean()*x+((q-c)@z).mean()*z;an=np.arctan2((q-c)@x,(q-c)@z);rr=np.linalg.norm((q-c)-np.outer((q-c)@d,d),axis=1);R=[]
    prof=[(0,-h/2),(r,-h/2),(r*1.35,-h*.3),(r,-h*.12),(r,h*.12),(r*1.35,h*.3),(r,h/2),(0,h/2)]
    base=[]
    for i in range(n):
        th=2*np.pi*i/n-np.pi;w=np.abs((an-th+np.pi)%(2*np.pi)-np.pi);base.append(rr[w<.4].max() if (w<.4).any() else rr.mean())
    base=np.array(base);base=(np.roll(base,1)+base*2+np.roll(base,-1))/4
    for o,y in prof:
        th=2*np.pi*np.arange(n)/n-np.pi;R.append(c+(base+o)[:,None]*(np.sin(th)[:,None]*x+np.cos(th)[:,None]*z)+d*y)
    V,f=tube(np.array(R));return V,tri(f)

def contour(v,t,d,lift=None,r=.06,n=7):
    """a rolled edge along the line where d is zero"""
    seg={}
    pt={}
    for f in t:
        c=[]
        for a,b in((f[0],f[1]),(f[1],f[2]),(f[2],f[0])):
            if (d[a]>0)!=(d[b]>0):
                k=(min(a,b),max(a,b));u=d[k[0]]/(d[k[0]]-d[k[1]]);pt[k]=v[k[0]]*(1-u)+v[k[1]]*u;c.append(k)
        if len(c)==2:seg.setdefault(c[0],[]).append(c[1]);seg.setdefault(c[1],[]).append(c[0])
    M=[];left=set(seg)
    while left:
        st=next((k for k in left if len(seg[k])==1),None) or next(iter(left));L=[st];left.discard(st)
        while True:
            q=[k for k in seg[L[-1]] if k in left]
            if not q:break
            L.append(q[0]);left.discard(q[0])
        if len(L)<25:continue
        P=np.array([pt[k] for k in L]);cl=st in seg[L[-1]]
        for _ in range(12):
            Q=P.copy();Q[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
            if cl:Q[0]=(P[-1]+2*P[0]+P[1])/4;Q[-1]=(P[-2]+2*P[-1]+P[0])/4
            P=Q
        if cl:P=np.r_[P,P[:2]]
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];m=max(8,int(s[-1]/.16));q=np.linspace(0,s[-1],m);P=np.stack([np.interp(q,s,P[:,i]) for i in range(3)],1);M.append(sweep(P,[r]*m,n=n,sub=1))
    return cat(*M)
