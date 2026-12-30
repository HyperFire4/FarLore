"""reduces the figures of the City of Endless Night and packs them for the game: python pack_gothic.py ../../src/night/figures.bin"""
from figures_gothic import *
from polish import outward
from multiprocessing import Pool
import sys
# colour, kind of surface in the game (88 weathered stone, 89 feathers, 5 light, 10 gold), hard edges
S1,S2,S3='#7c8194','#666b7e','#949aab'
LOOK={'robe':(S1,88,0),'cape':(S2,88,0),'tunic':(S2,88,0),'skin':(S3,88,0),'steel':('#3a3e4c',0,0),'glow':('#ffb648',5,0),'trim':('#8a7a58',88,0),'gold':('#c09a50',10,0),'sword':('#8f9ab0',0,1),'body':(S1,88,0),'wing':(S2,88,0),'horn':('#8b8e98',88,0),'eye':('#ffc860',5,0)}
BIRD={'body':('#23263a',89,0),'steel':('#3c4258',0,0),'eye':('#ffd070',5,0)}
# triangles near by and far away
N={'bearer':(15000,1500),'assassin':(15000,1500),'angel':(15000,1400),'gargoyle':(4200,420),'raven':(13000,900),'perch':(3600,150),'flyer':(1500,130)}
SHARE={'glow':3,'steel':1.5,'skin':1.8,'eye':3,'wing':1.2}
def weld(m):
    v,t=m;q,i=np.unique(np.round(v,4),axis=0,return_inverse=True);t=i.reshape(-1)[t];return q,t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
def one(n):
    bl.reset();o,_=pickle.load(open('go_'+n+'.pkl','rb'));o={k:weld((np.asarray(v,float),np.asarray(t,int))) for k,(v,t) in o.items()};o={k:(m if k in('robe','skin') else outward(m)) for k,m in o.items()};bird=n in('raven','perch','flyer');R=[]
    for f,nm in((0,n),(1,n+'~')):
        w={k:len(m[1])**.62*SHARE.get(k,1) for k,m in o.items() if not(f and k in('eye','gold'))};s=sum(w.values());z=0;L=[]
        if f:
            # far away a figure is one skin: melt everything that is stone, then thin it out
            big=fuse([o[k] for k in o if k not in('glow','eye')],{'perch':.13,'flyer':.12,'raven':.16,'gargoyle':.13}.get(n,.17),2,.4);L.append(('body' if 'body' in o else 'robe',less(big,N[n][1])))
            if 'glow' in o:L.append(('glow',less(o['glow'],24)))
        else:
            for k in w:L.append((k,less(o[k],max(24,int(N[n][0]*w[k]/s)))))
        for k,m in L:R.append((nm,m,(BIRD if bird else LOOK)[k]));z+=len(m[1])
        print(nm,z,flush=True)
    return R
if __name__=='__main__':
    P=Pack()
    with Pool(4) as p:
        for R in p.imap(one,N,1):
            for nm,m,(c,kd,fl) in R:P.add(nm,(m[0],m[1]),c,kd,fl,uv=False)
    P.save(sys.argv[1])
