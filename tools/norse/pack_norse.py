"""reduces the gods and packs them for the game: python pack_norse.py ../../src/north/gods.bin"""
from pack_giants import weld,less,join
from beastkit import *
import pickle,sys
# colour, kind of surface in the game (0 smooth, 5 shines, 10 gold), hard edges, share of the detail
STONE,DARK,PALE,GOLD,EYE='#8e97a6','#636b7b','#a9b1be','#f0b53a','#bfe9ff'
LOOK={'skin':(PALE,0,0,1),'plate':(STONE,0,0,.7),'belt':(GOLD,10,0,1),'tunic':(STONE,0,0,1),'cape':(DARK,0,0,1),'cloth':(DARK,0,0,1),'fur':(DARK,0,0,1.5),'hair':(STONE,0,0,1.1),'eye':(EYE,5,0,.35),'straps':(DARK,0,0,.4),
 'gold':(GOLD,10,0,2.6),'steel':('#aeb9c9',0,0,1.8),'hammer':('#aeb9c9',0,1,1),'base':(DARK,0,1,1),'shield':(GOLD,10,0,.8),'sword':('#aeb9c9',0,0,1),'wing':(PALE,0,1,1.1),'body':(STONE,0,0,1)}
# each god wears his own colour, as if the paint of old were still on the stone
CLOAK={'odin':'#40598a','thor':'#94483f','tyr':'#5c7159','heimdall':'#a5a9b4','freyja':'#6f5f96'}
def look(k,n=''):
    c,*r=LOOK.get(k,(STONE,0,0,.6));return (CLOAK.get(n,c) if k=='cape' else c,*r)
def out(P,name,o,big,small):
    for nm,N in((name,big),(name+'~',small)):
        w={k:len(m[1])**.62*look(k)[3] for k,m in o.items() if len(m[1])};s=sum(w.values());g={}
        for k,m in o.items():
            if len(m[1]):c,kd,f,_=look(k,name);n=max(12,int(N*w[k]/s));g.setdefault((c,kd,f),[]).append(less(m,n) if len(m[1])>n else m)
        t=0
        for (c,kd,f),L in g.items():j=join(*L);t+=len(j[1]);P.add(nm,(j[0],j[1]),c,kd,f,uv=False)
        print(nm,t)
if __name__=='__main__':
    P=Pack()
    for n,b,s in(('odin',34000,4200),('thor',26000,3200),('tyr',26000,3200),('heimdall',27000,3400),('freyja',27000,3400),('wolf',8000,1100),('raven',7000,900)):
        o,i=pickle.load(open('god_'+n+'.pkl','rb'));o={k:weld((np.asarray(v,float),np.asarray(t,int))) for k,(v,t) in o.items()};out(P,n,o,b,s);print(n,{k:np.round(v,2).tolist() for k,v in i.items()})
    P.save(sys.argv[1])
