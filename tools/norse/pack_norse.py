"""polishes the gods, reduces them and packs them for the game: python pack_norse.py ../../src/north/gods.bin"""
from pack_giants import weld,less,join
from polish import *
import pickle,sys
from multiprocessing import Pool
# colour, kind of surface in the game (0 smooth, 5 shines, 10 gold), hard edges, triangles near by and far away (0: as it is)
STONE,DARK,PALE,GOLD,STEEL,LEATHER='#8e97a6','#636b7b','#b4bbc7','#f0b53a','#94a2b8','#6a5140'
LOOK={'head':(PALE,0,0,9000,900),'skin':(PALE,0,0,6500,700),'plate':(STONE,0,0,1800,250),'belt':(GOLD,10,0,0,200),'tunic':(STONE,0,0,5000,450),'cape':(DARK,0,0,3400,420),'cloth':(LEATHER,0,0,0,500),'fur':(DARK,0,0,0,1900),'hair':(STONE,0,0,15000,1100),
 'white':('#e4e9ee',0,0,300,40),'iris':('#4fc6f2',5,0,0,0),'pupil':('#1a2238',0,0,0,0),'eye':('#bfe9ff',5,0,0,60),'straps':('#3b3440',0,0,0,120),'gold':(GOLD,10,0,0,1300),'amber':('#ff9a2e',5,0,0,200),'steel':(STEEL,0,0,0,500),
 'horn':('#d9cfb8',0,0,0,260),'hammer':(STEEL,0,1,0,0),'trim':(GOLD,10,1,0,0),'grip':(LEATHER,0,0,0,80),'base':(DARK,0,1,0,0),'shield':(GOLD,10,0,0,250),'sword':(STEEL,0,0,0,120),'wing':(PALE,0,1,0,900),'body':(STONE,0,0,15000,1300),
 'braL':(LEATHER,0,0,900,60),'braR':(LEATHER,0,0,900,60),'bootL':(LEATHER,0,0,1200,90),'bootR':(LEATHER,0,0,1200,90)}
# each god has colours of his own, as if the paint of old were still on the stone
OWN={'odin':dict(cape='#40598a',hair='#d3d9e0',fur='#4a5060',plate='#5d6a86'),'thor':dict(cape='#94483f',hair='#a85f3c',fur='#5f5048',tunic='#66738c',plate='#7a7480'),'tyr':dict(cape='#5c7159',hair='#5f4c40',fur='#767b86',tunic='#59694f',plate='#6f7a72'),
 'heimdall':dict(cape='#3f7f8c',hair='#cfb37a',fur='#d4d8de',tunic='#8f9cb4',plate='#8b98ac'),'freyja':dict(cape='#6f5f96',hair='#d0a24c',tunic='#c9cad6',wing='#b3a58e'),'wolf':dict(body='#7f8796'),'raven':dict(body='#4b5263',steel='#8b94a6')}
MORE={('raven','body'):(9000,900),('freyja','skin'):(0,900),('freyja','tunic'):(0,700),('freyja','cape'):(0,700),('odin','cape'):(6000,700),('raven','steel'):(0,150)}
def one(n):
    o,i=pickle.load(open('god_'+n+'.pkl','rb'));o=polish(n,{k:(np.asarray(v,float),np.asarray(t,int)) for k,(v,t) in o.items()},i);o={k:weld(m) for k,m in o.items()};o={k:(m if k in('skin','plate','hair','cape','tunic') and n!='freyja' else outward(m)) for k,m in o.items()}
    if n not in('freyja','wolf','raven'):
        # the head gets most of the detail: cut where the mantle hides it
        v,t=o['skin'];h=v[t].mean(1)[:,1]>i['neck01'][1]-.1;o['head']=(v,t[h]);o['skin']=(v,t[~h]);o={k:(weld(m) if k in('head','skin') else m) for k,m in o.items()}
    R=[]
    for f,nm in((0,n),(1,n+'~')):
        g={};z=0
        for k,m in o.items():
            if not len(m[1]) or f and k in('pupil','white','iris') and n!='odin' and False:continue
            c,kd,fl,*N=LOOK[k];N=MORE.get((n,k),N)[f];c=OWN[n].get(k,c);m=less(m,N) if N and len(m[1])>N else m;g.setdefault((c,kd,fl),[]).append(m);z+=len(m[1])
        R.append((nm,[(join(*L),k) for k,L in g.items()],z))
    return R,{k:np.round(v,2).tolist() for k,v in i.items()}
if __name__=='__main__':
    P=Pack();W_=['odin','thor','tyr','heimdall','freyja','wolf','raven']
    with Pool(4) as p:
        for (R,i),n in zip(p.map(one,W_,1),W_):
            print(n,i)
            for nm,L,z in R:
                print(nm,z)
                for j,(c,kd,fl) in L:P.add(nm,(j[0],j[1]),c,kd,fl,uv=False)
    P.save(sys.argv[1])
