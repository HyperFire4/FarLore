"""the last touch on the gods before they are packed: clean locks of fur, eyes that look, gold on helmets, belts, hems and weapons, brooches with chains"""
from beastkit import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
A=lambda *a:np.array(a,float)
def comps(m):
    """the loose pieces of a mesh, in the order in which they were made"""
    v,t=m;n=len(v);e=np.r_[t[:,:2],t[:,1:]];_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False);o=[];tl=l[t[:,0]]
    first={}
    for i,k in enumerate(tl):first.setdefault(k,i)
    for k in sorted(first,key=first.get):
        q=t[tl==k];u=np.unique(q);r=np.zeros(n,int);r[u]=np.arange(len(u));o.append((v[u],r[q]))
    return o
def outward(m):
    """turns every loose piece so that its faces look outwards"""
    L=[]
    for v,t in comps(m):
        q=v-v.mean(0);a,b,c=(q[t[:,i]] for i in range(3));L.append((v,t if np.einsum('ij,ij->i',a,np.cross(b,c)).sum()>=0 else t[:,::-1]))
    return cat(*L)
def locks(m):
    """every tuft of the mantle anew: fewer corners, a ridge along its back and a sharp tip"""
    v,t=m;M=[];k=0;N=6;R=7;S=N*R+2;assert len(v)%S==0,(len(v),S);n=len(v)//S
    for i in range(n):
        p=v[i*S:(i+1)*S];r=p[:N*R].reshape(R,N,3)[[0,2,4]];tip=p[N*(R-1):N*R].mean(0);c=r.mean(1,keepdims=True);out=unit(np.cross(r[1,2]-r[1,4],tip-c[0,0]));r=c+(r-c)*[[[.9]],[[1.10]],[[.86]]]
        w=np.concatenate([r.reshape(-1,3),[c[0,0]],[tip]]);f=[]
        for j in range(2):
            for a in range(N):b=(a+1)%N;f+=[[j*N+a,j*N+b,(j+1)*N+b],[j*N+a,(j+1)*N+b,(j+1)*N+a]]
        for a in range(N):b=(a+1)%N;f+=[[18,b,a],[19,2*N+a,2*N+b]]
        M.append((w,np.array(f)))
    return cat(*M)
def knot(c,s,r=.07,rot=0,n=90,x=(1,0,0),y=(0,1,0)):
    """a knot of three loops that go over and under each other"""
    x,y=np.array(x,float),np.array(y,float);z=np.cross(x,y);a=np.linspace(0,2*np.pi,n+1);X=(np.sin(a)+2*np.sin(2*a))/3;Y=(np.cos(a)-2*np.cos(2*a))/3;Z=-np.sin(3*a)*r*.9;cr,sr=np.cos(rot),np.sin(rot);X,Y=X*cr-Y*sr,X*sr+Y*cr
    return sweep(np.array(c)+s*(X[:,None]*x+Y[:,None]*y)+Z[:,None]*z,[r]*(n+1),n=5,sub=1)
def loop(P,r,n=6):
    P=np.array(P);return sweep(np.r_[P,P[:1]],[r]*(len(P)+1),n=n,sub=1)
def smooth(a,k=2,closed=True):
    w=np.ones(2*k+1)/(2*k+1);b=np.concatenate([a[-k:],a,a[:k]]) if closed else np.concatenate([np.repeat(a[:1],k,0),a,np.repeat(a[-1:],k,0)]);return np.stack([np.convolve(b[:,i],w,'valid') for i in range(a.shape[1])],1)
def hem(m,up=.12,out=.05,N=84,r=.07):
    """gold cord round the lower edge of a skirt"""
    v=m[0];c=v[:,[0,2]].mean(0);y0=v[:,1].min();q=v[v[:,1]<y0+1.1];a=np.arctan2(q[:,0]-c[0],q[:,2]-c[1]);b=((a+np.pi)/(2*np.pi)*N).astype(int)%N;P=[]
    for i in range(N):
        s=q[(b==i)|(b==(i+1)%N)];lo=s[:,1].min();s=s[np.abs(s[:,1]-lo-up)<.25];d=np.hypot(s[:,0]-c[0],s[:,2]-c[1]);R=np.percentile(d,92)+out;an=(i+1)/N*2*np.pi-np.pi;P.append([c[0]+np.sin(an)*R,lo+up,c[1]+np.cos(an)*R])
    return loop(smooth(np.array(P),1),r)
def cuffs(m,wrist,r=.075,ends=(.16,.68)):
    """rings at both ends of a bracer"""
    v=m[0];c=v.mean(0);_,_,V=np.linalg.svd(v[::7]-c,full_matrices=False);d=V[0]*(1 if (c-wrist)@V[0]>0 else -1);u=(v-c)@d;a,b=u.min(),u.max();x=V[1];y=np.cross(d,x);O=[]
    for e in ends:
        p=v[np.abs(u-(a+(b-a)*e))<.07];p=p[np.linalg.norm(p-c-np.outer((p-c)@d,d),axis=1)<.75];k=p-c-np.outer((p-c)@d,d);o=k.mean(0);k=k-o;an=np.arctan2(k@x,k@y);R=np.linalg.norm(k,axis=1);P=[]
        for i in range(28):
            t=i/28*2*np.pi-np.pi;w=np.abs(np.angle(np.exp(1j*(an-t))))<.3;rr=np.percentile(R[w],85) if w.any() else np.median(R);P.append(c+o+d*(a+(b-a)*e)+(x*np.sin(t)+y*np.cos(t))*(rr+.015))
        O.append(loop(smooth(np.array(P),2),r))
    return cat(*O)
def front(ms,x,y,r=.35):
    """how far forward the clothes reach at this place"""
    p=np.concatenate([m[0] for m in ms]);d=np.hypot(p[:,0]-x,p[:,1]-y);s=p[(d<r)&(p[:,2]>0)];return s[:,2].max() if len(s) else np.nan
def jewels(ms,x0,y0,X=1.35,drop=(.7,1.35),r=.40):
    """two round brooches that hold the mantle, with chains between them"""
    M=[]
    for s in(1,-1):
        z=front(ms,x0+s*X,y0,.3);c=A(x0+s*X,y0,z-.02);n=unit(A(s*.35,.25,1));l=lathe([(0,-.08),(r,-.08),(r+.05,0),(r,.07),(r*.80,.05),(r*.66,.12),(0,.20)],20);M.append((frame(l[0],c,n,[0,1,0]),l[1]));x=unit(np.cross([0,1,0],n));M.append(knot(c+n*.17,r*.62,.045,x=x,y=np.cross(n,x)))
    for h in drop:
        P=[]
        for i in range(25):t=i/24*2-1;x=x0+t*X;y=y0-.15-h*(1-t*t);P.append([x,y,front(ms,x,y,.28)])
        P=np.array(P);ok=~np.isnan(P[:,2]);P[:,2]=np.interp(np.arange(25),np.nonzero(ok)[0],P[ok,2]);P[:,2]=smooth(np.maximum(P[:,2:],smooth(P[:,2:],2,False)),1,False)[:,0]+.07
        # links: a rope that swells and thins
        q=np.linspace(0,24,97);P=np.stack([np.interp(q,np.arange(25),P[:,k]) for k in range(3)],1);M.append(sweep(P,.055+.028*(np.arange(97)%2),n=5,sub=1))
    return cat(*M)
def eyes(m,dirn):
    """white of the eye, a ring of light and a dark pupil"""
    W_,I,P=[],[],[];d=unit(A(*dirn))
    for v,t in comps(m):
        if len(v)<8:continue
        c=(v.max(0)+v.min(0))/2;r=np.ptp(v,0).max()/2;W_.append((v,t))
        for L,a,b in((I,.52,.90),(P,.26,1.0)):l=lathe([(0,-.05),(a*r,-.05),(a*r*.96,.02*r),(0,.10*r)],16);L.append((frame(l[0],c+d*r*b,d,[0,1,0]),l[1]))
    return cat(*W_),cat(*I),cat(*P)
def ring(m,y,ms=None,r=.10,z0=.6):
    """a gold ring round a beard"""
    v=m[0];p=v[(np.abs(v[:,1]-y)<.14)&(v[:,2]>z0)&(np.abs(v[:,0])<1.1)]
    if len(p)<8:return None
    lo,hi=np.percentile(p,3,0),np.percentile(p,97,0);c=(lo+hi)/2;R=(hi-lo)/2+.03;return loop([[c[0]+np.sin(a)*R[0],y+.06*np.cos(a),c[2]+np.cos(a)*R[2]] for a in np.linspace(0,2*np.pi,28)[:-1]],r)
def add(o,k,*ms):
    ms=[m for m in ms if m is not None]
    if ms:o[k]=cat(*([o[k]] if k in o else []),*ms)
def polish(n,o,info):
    o=dict(o)
    if n in('wolf','raven'):
        if n=='wolf':
            # a heavy collar of gold, as befits the wolves of a king
            v=o['body'][0];P=[]
            for a in np.linspace(0,2*np.pi,40)[:-1]:
                d=A(np.sin(a),0,np.cos(a));c=A(0,6.35,.62);q=v[np.abs(v[:,1]-6.35-.35*np.cos(a)*-1)<.25]-c;w=(q@d>0)&(np.linalg.norm(q*[1,0,1]-np.outer(q@d,d),axis=1)<.3);P.append(c+d*((q[w]@d).max()+.02)+A(0,-.35*np.cos(a),0))
            P=smooth(np.array(P),1);add(o,'gold',loop(P,.17,7));f=P[0];l=lathe([(0,-.1),(.50,-.1),(.56,0),(.48,.1),(0,.16)],20);nn=unit(A(0,.1,1));c=f+A(0,-.55,.14);add(o,'gold',(frame(l[0],c,nn,[0,1,0]),l[1]),knot(c+nn*.13,.34,.05))
        w,i,p=eyes(o['eye'],(0,-.1,1) if n=='wolf' else (0,0,1))
        if n=='wolf':o['iris'],o['pupil']=i,p
        return o
    w,i,p=eyes(o['eye'],(0,-.34 if n=='odin' else -.24,1) if n!='freyja' else (0,-.12,1));o['white'],o['iris'],o['pupil']=w,i,p;o.pop('eye')
    if n=='freyja':
        # Brisingamen, the necklace of amber
        J=A(*info['neck01']);v=np.concatenate([o['skin'][0],o['cape'][0]]);P=[]
        for a in np.linspace(-1.25,1.25,17):
            x=J[0]+np.sin(a)*1.25;y=J[1]+.10-.95*np.cos(a)**1.5;P.append([x,y,np.nan_to_num(front([o['skin'],o['cape']],x,y,.22),nan=np.nan)])
        P=np.array(P);ok=~np.isnan(P[:,2]);P[:,2]=np.interp(np.arange(17),np.nonzero(ok)[0],P[ok,2])+.06;add(o,'gold',sweep(P,[.07]*17,n=6,sub=2));add(o,'amber',*[ball(q+A(0,-.12,.08),(.13+.10*np.cos((k-8)/8*1.4),)*3,7) for k,q in enumerate(P) if k%2==0]);return o
    o['fur']=locks(o['fur']);B=[o['fur'],o['plate']];nk=info['neck01'];add(o,'gold',jewels(B,nk[0],nk[1]-1.35,1.55 if n!='odin' else 1.6))
    v,t=o['belt'];c=v.mean(0);o['belt']=(c+(v-c)*[1.06,1,1.09],t);f=v[v[:,2].argmax()];add(o,'belt',knot([c[0],c[1],o['belt'][0][:,2].max()+.02],.36,.06))
    for s in'LR':add(o,'gold',cuffs(o['bra'+s],A(*info['wrist.'+s])))
    if 'tunic' in o:add(o,'gold',hem(o['tunic'],.10),hem(o['tunic'],.42,.05,r=.045))
    lo=o['hair'][0][np.abs(o['hair'][0][:,0])<.6];lo=lo[lo[:,2]>.9][:,1].min()
    if n in('odin','heimdall'):add(o,'gold',ring(o['hair'],lo+.75))
    if n=='thor':
        s=comps(o['steel']);o['grip']=s[0];o.pop('steel');add(o,'gold',*s[1:]);h=comps(o['hammer']);o['hammer']=h[0];o['trim']=cat(*h[1:]);v=h[0][0];a,b=v.min(0),v.max(0);y=(a[1]+b[1])/2
        for x in(-1.24,1.24):add(o,'gold',knot([x,y,b[2]+.03],.72,.085),loop([[x+u*.72,y+w*1.0,b[2]+.02] for u,w in((-1,-1),(-1,1),(1,1),(1,-1))],.05,4))
        for g in(1,-1):add(o,'gold',knot([b[0] if g>0 else a[0],y,(a[2]+b[2])/2]+A(g*.12,0,0),.85,.09,x=(0,0,-g),y=(0,1,0)))
        b_=comps(o['base']);v=b_[0][0];add(o,'gold',knot([0,(b_[1][0][:,1].min()+b_[1][0][:,1].max())/2,b_[1][0][:,2].max()+.03],.72,.08))
    if n in('tyr','heimdall'):
        s=comps(o['steel']);o['steel']=cat(s[0],*(s[-8:] if False else []));k=8 if n=='heimdall' else 0;q=s[1:len(s)-k] if k else s[1:];h=[]
        if n=='heimdall':h=q[-2:];q=q[:-2];o['horn']=cat(*h);add(o,'steel',*s[len(s)-8:])
        add(o,'gold',*q)
    if n=='tyr':
        s=comps(o['sword']);o['sword']=s[0];o['grip']=s[1];add(o,'gold',*s[2:]);v=s[0][0];x=(v[:,0].max()+v[:,0].min())/2;z=v[:,2].max()
        for k,y in enumerate((8.6,6.9,5.2)):add(o,'gold',knot([x,y,z-.02],.36-.03*k,.05))
    if n=='odin':s=comps(o['steel']);o['grip']=s[0];o['steel']=s[1];add(o,'gold',*s[2:])
    return o
