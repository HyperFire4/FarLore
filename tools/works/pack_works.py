"""Packs the creatures and the new monuments into src/flame/works.bin"""
import pickle,sys
from beastkit import Pack
D,DL=pickle.load(open('dragon.pkl','rb'));P,H,HL=pickle.load(open('birds.pkl','rb'));G,GL=pickle.load(open('gate.pkl','rb'));K,KL,_=pickle.load(open('giant.pkl','rb'))
KG=pickle.load(open('kings.pkl','rb'))
o=Pack()
for n,m,a in(('dragon',D,1),('dragon~',DL,1),('phoenix',P,1),('hawk',H,1),('hawk~',HL,1),('gate',G,0),('gate~',GL,0),('giant',K,0),('giant~',KL,0),*[(f'{k}{e}',KG[k][i],0) for k in('old','war','queen') for i,e in((0,''),(1,'~'))]):
    for p,c,k,f in m:o.add(n,p,c,k,f,uv=bool(k>=15 and len(p)>2 and p[2] is not None),aux=bool(a))
o.save(sys.argv[1])
