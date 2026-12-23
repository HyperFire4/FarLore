import pickle,struct,gzip,sys,numpy as np,bl
from hair import *
from scipy.spatial import cKDTree
def scl(d,k,off):return {n:(np.asarray(v)*k+np.array(off),t) for n,(v,t) in d.items()}
G=pickle.load(open('g_all.pkl','rb'));K=pickle.load(open('k_all.pkl','rb'));P=pickle.load(open('p_all.pkl','rb'))
GS,GO=2.0,(0,-.16,.6);KS,KO=.72,(.95,0,-.5)
from human import faces
def eyes(mod):
    import importlib;m=importlib.import_module(mod);b=[];c=[]
    for s in 'lr':
        f=faces(f'helper-{s}-eye');v,t=bl_sub(m.v,f);k=v[np.unique(t)];ctr=(k.min(0)+k.max(0))/2;r=(k.max(0)-k.min(0)).max()/2;fw=HRz(m);b.append((ctr+(v-ctr)*1.01,t))
        a=np.linspace(0,2*np.pi,15)[:-1];x=np.cross([0,1,0],fw);x/=np.linalg.norm(x);y=np.cross(fw,x)
        for rad,lst in((.50,c),):
            R=[ctr+fw*r*np.cos(q)*1.03+(np.cos(a)[:,None]*x+np.sin(a)[:,None]*y)*r*np.sin(q)*1.03 for q in(rad,rad*.6)];vv,ff=tube(np.array(R));vv=np.r_[vv,[ctr+fw*r*1.03]];n=len(a);lst.append((vv,np.r_[tri(ff),[[n+i,n+(i+1)%n,2*n] for i in range(n)]]))
    return cat(*b),cat(*c)
def bl_sub(v,f):
    o,_=bl.mesh('e',v,f);r=bl.ev(o);bpy.data.objects.remove(o);return r
def HRz(m):
    bb=np.unique(np.concatenate(faces('body')));_,R=head_map(m.v0,m.v,bb);d=R@np.array([0,-.06,1.]);return d/np.linalg.norm(d)
G['eye'],G['iris']=eyes('goddess');K['eye'],K['iris']=eyes('king')
G=scl(G,GS,GO);K=scl(K,KS,KO)
B,B2,B3='#f3ab35','#e08a22','#ffc84a'
# name -> colour, triangles to keep (0 = all), flat facets
SPEC={'goddess':(G,{'skin':('#ffd884',9500),'eye':('#fff6d8',0),'iris':('#a8380e',0),'bodice':('#f0a02e',5500),'trim':(B3,1500),'belt':(B3,0),'clasp':('#ff7a18',0),'over':('#f8ae38',5200),'skirt':('#ee9a2a',9500),'mantle':('#e0762a',4200),'gold':(B3,0),'hair':('#d86c1a',13000),'band':(B3,0),'rays':('#ffc436',0,1),'torch':(B3,0),'wings':(['#eda032',B2,B3],0,1)}),
 'king':(K,{'skin':('#ffd078',11500),'eye':('#fff6d8',0),'iris':('#a8380e',0),'plate':('#ffae34',6500),'crest':('#ffe07a',1800),'belt':(B3,0),'clasp':('#ff7a18',0),'tunic':('#e8602a',3600),'straps':('#cc6a22',0,1),'studs':(B3,1500),'pau':('#ffae34',3600),'bra':('#ffae34',1500),'gre':('#ffae34',2600),'boot':('#b85c1e',2000),'cape':('#e04a20',5200),'bro':(B3,0),'collar':('#e8602a',1100),'trims':(B3,3800),'mane':('#d86c1a',12000),'crown':(B3,0),'rays':('#ffb42a',0,1),'staff':(B3,0),'blaze':('#ff9a20',0,1)}),
 'phoenix':(P,{'body':('#e8922a',3600),'fa':(B,0,1),'fb':(B2,0,1),'feet':('#ffbe2e',3600),'horn':('#ffd460',1100),'tongue':('#c4321f',0),'eye':('#c4141a',0),'crestA':('#ff9d1e',0,1),'crestB':(B3,0,1),'wings':(['#eda032',B2,B3],0,1),'trainA':(B3,0,1),'trainB':(B2,0,1),'trainC':(B,0,1)})}
out=b'';head=[];tot=0
def comps(t,n):
    p=np.arange(n)
    def f(i):
        while p[i]!=i:p[i]=p[p[i]];i=p[i]
        return i
    for a,b,c in t:
        x,y,z=f(a),f(b),f(c);p[y]=x;p[z]=x
    return np.array([f(i) for i in range(n)])
blob=[];prev=None
def add(st,col,v,t,flat):
    global tot
    u=np.unique(t);m=-np.ones(len(v),int);m[u]=np.arange(len(u));v=v[u];t=m[t];ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>1e-7];tot+=len(t);lo,hi=v.min(0),v.max(0);q=np.round((v-lo)/np.maximum(hi-lo,1e-6)*65535).astype(int)
    # order vertices by first use so the packing works well
    o=np.unique(t.reshape(-1),return_index=True);r=np.empty(len(v),int);r[:]=-1;r[o[0][np.argsort(o[1])]]=np.arange(len(o[0]));k=o[0][np.argsort(o[1])];q=q[k];v2=v[k];t=r[t];head.append((st,col,len(k),len(t),int(flat),lo.tolist(),hi.tolist(),v2,t));dq=np.diff(q,axis=0,prepend=0)
    z=((dq.astype(np.int64)+32768)%65536-32768);z=np.where(z>=0,z*2,-z*2-1).astype(np.uint16);it=t.reshape(-1);hw=np.maximum.accumulate(it);d=(np.r_[-1,hw[:-1]]+1-it).astype(np.uint16);w=z.T.reshape(-1);return b''.join([(w&255).astype(np.uint8).tobytes(),(w>>8).astype(np.uint8).tobytes(),(d&255).astype(np.uint8).tobytes(),(d>>8).astype(np.uint8).tobytes()])
def outward(v,t):
    """turn every closed piece so that it faces out"""
    v=np.asarray(v,float);t=np.asarray(t).copy();c=comps(t,len(v))[t[:,0]];ed=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],axis=1);u,inv,ct=np.unique(ed,axis=0,return_inverse=True,return_counts=True);opn=(ct[inv.reshape(-1)]!=2).reshape(3,-1).sum(0)
    for i in np.unique(c):
        m=c==i;q=t[m];o=v[q].mean((0,1));a,b,d=[v[q[:,k]]-o for k in range(3)];vol=np.einsum('ij,ij->i',a,np.cross(b,d)).sum()
        if opn[m].sum()<.2*m.sum() and vol<0:t[m]=q[:,::-1]
    return v,t
for D in(G,K,P):
    for k in D:
        if k in('over','skirt'):D[k]=(D[k][0],np.asarray(D[k][1])[:,::-1])
        elif k not in('skin','plate','bodice'):D[k]=outward(*D[k])
LOW={}
for st,(D,S) in list(SPEC.items()):
    SPEC[st+'~']=(D,{k:(s[0],-1 if not s[1] else max(300,int(s[1]*.2)),*s[2:]) for k,s in S.items() if k not in('eye','iris','trim','trims','studs','tongue')})
for st,(D,S) in SPEC.items():
    n0=tot
    for nm,s in S.items():
        ks=[k for k in D if k==nm or (nm in('pau','bra','gre','boot','bro') and k.startswith(nm))];hv,ht=cat(*[D[k] for k in ks]);col,keep,flat=s[0],s[1],(s[2] if len(s)>2 else 0);v,t=hv,ht
        if keep==-1:keep=int(len(t)*(.34 if len(t)>4000 else .6)) if len(t)>700 else 0
        if keep and keep<len(t):
            o,_=bl.mesh('x',v,t);bl.mod(o,'WELD',merge_threshold=.002);bl.mod(o,'DECIMATE',ratio=keep/len(t));v,t=bl.ev(o);bpy.data.objects.remove(o)
        if isinstance(col,list):
            c=comps(t,len(v));ids=np.unique(c[t[:,0]]);rk={i:j for j,i in enumerate(ids)};g=np.array([rk[x]%len(col) for x in c[t[:,0]]])
            for i,cc in enumerate(col):blob.append(add(st,cc,v,t[g==i],flat))
        else:blob.append(add(st,col,v,t,flat))
    print(st,tot-n0,'triangles')
import json
h=json.dumps([[a,b,c,d,e,[round(x,4) for x in f],[round(x,4) for x in g]] for a,b,c,d,e,f,g,*_ in head]).encode();raw=struct.pack('<I',len(h))+h+b''.join(blob);z=gzip.compress(raw,9,mtime=0);open('/home/claude/farlore/src/flame/statues.bin','wb').write(z);print(len(raw),len(z),'triangles',tot)
tt=np.array([[-1.57298076,22.78096333,1.76590403]])*GS+np.array(GO);print('torch',tt)
from king import J as KJ,grip as gp
print('king flame',gp(KJ,'L')*KS+np.array(KO))
for k in(G,K,P):a=np.concatenate([v[np.unique(t)] for v,t in k.values()]);print(a.min(0).round(2),a.max(0).round(2))
