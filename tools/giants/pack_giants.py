"""reduces the figures of the ruined city and packs them for the game: python pack_giants.py out.bin"""
from beastkit import *
import pickle,sys
STONE={'hair':'#a2a38c','crown':'#b8b8a2','spire':'#b8b8a2','gem':'#8f9a92','skin':'#b0b09a','body':'#b0b09a','eye':'#c0c0aa','straps':'#8f8f7c','tunic':'#9a9a86','cape':'#92937f','cloth':'#92937f','sword':'#9ba093'}
FLAT=('spire','gem')
def load(n):
    q=pickle.load(open(n+'.pkl','rb'));o,i=q if isinstance(q,tuple) else (q,{});return {k:(np.asarray(x[0],float),np.asarray(x[1],int)) for k,x in o.items()},i
def weld(m):
    v,t=m;q,i=np.unique(np.round(v,4),axis=0,return_inverse=True);t=i.reshape(-1)[t];return q,t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
def keep(m,f):
    v,t=m;c=v[t].mean(1);return v,t[f(c)]
def group(o):
    """parts of one colour become one"""
    g={}
    for k,m in o.items():
        if len(m[1]):g.setdefault((STONE.get(k,'#b4b49e'),k in FLAT),[]).append((k,m))
    return g
def out(P,name,o,big,small,share={}):
    """share: how much more or less detail a part gets"""
    for nm,N in((name,big),(name+'~',small)):
        w={k:len(m[1])**.72*share.get(k,1) for k,m in o.items() if len(m[1])};s=sum(w.values());r={}
        for k,m in o.items():
            if not len(m[1]):continue
            n=max(12,int(N*w[k]/s))
            if nm[-1]=='~' and k in('studs','clasp','eye','crest','trims','broL','broR') :
                if k!='eye':continue
            r[k]=less(m,n)
        for (c,f),L in group(r).items():
            j=join(*[m for _,m in L]);P.add(nm,(j[0],j[1]),c,34,int(f),uv=False)
if __name__=='__main__':
    P=Pack()
    for n in 'ABC':
        o,i=load('head'+n);o={k:(v-[0,10,.65],t) for k,(v,t) in o.items()};out(P,'head'+n,o,22000,2200,{'eye':.5})
    o,i=load('hand');out(P,'hand',o,8000,900)
    o,i=load('sentinel');o['skin']=weld(o['skin'])
    out(P,'sentinel',o,30000,3600,{'hair':1.2,'studs':.5})
    # two legs without a body, and the body without legs
    out(P,'legs',{k:keep(m,lambda c:c[:,1]<7.6+.5*np.sin(c[:,0]*3)+.3*np.sin(c[:,2]*5+c[:,0]*7)) for k,m in o.items() if k not in('sword','cape')},9000,1100)
    out(P,'bust',{k:keep(m,lambda c:c[:,1]>9.2+.4*np.sin(c[:,0]*4+1)) for k,m in o.items() if k not in('sword','cape')},16000,2000,{'hair':1.2,'studs':.4})
    # flattened into the doors
    r={k:(v*[1,1,.30],t) for k,(v,t) in o.items() if k not in('cape','studs')};r={k:keep(m,lambda c:c[:,2]>-.12) for k,m in r.items()};out(P,'carveS',r,13000,1800)
    o,i=load('pusher');r={k:keep((v*[1,1,.42],t),lambda c:c[:,2]>-.45) for k,(v,t) in o.items()};out(P,'carveP',r,10000,1500)
    o,i=load('sleeper');nk=np.array([0,7.35,2.7]);d=np.array([0,.94,.34])
    side=lambda c:(c-nk)@d
    body={k:(m if k=='cloth' else keep(m,(lambda c:side(c)<.12) if k=='body' else (lambda c:c[:,1]<-99))) for k,m in o.items()};head={'skin':keep(o['body'],lambda c:(side(c)>-.05)&(np.abs(c[:,0])<1.15)&(c[:,1]>6.9)),'hair':o['hair']}
    body['body']=keep(body['body'],lambda c:~((side(c)>.12)&(np.abs(c[:,0])<1.15)));body['body']=keep(o['body'],lambda c:(side(c)<.12)|(np.abs(c[:,0])>1.15));out(P,'sleeper',body,26000,3000)
    head={k:(v-nk,t) for k,(v,t) in head.items()};out(P,'sleephead',head,22000,2400);e=o['eye'][0]-nk;print('eyes',[(e[e[:,0]*s>0].min(0).round(3),e[e[:,0]*s>0].max(0).round(3)) for s in(-1,1)])
    o,i=load('fallen');o['skin']=weld(o['skin']);o={k:keep(m,lambda c:c[:,1]>-1.25) for k,m in o.items()};out(P,'fallen',o,64000,8000,{'studs':.5,'hair':1.2,'eye':.5});print({k:np.round(v,2) for k,v in i.items()})
    P.save(sys.argv[1])
