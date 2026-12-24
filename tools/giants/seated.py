"""The seated kings of the long road and the atlas who holds up the arcades of the great tower: python seated.py king atlas"""
from figures import *
def hands(v0,mk,goal,elbow,n=170,x0=(-20,-30,0,-55,-20)):
    def cost(q):
        _,Q,Tr=pose(v0,mk(q));w=at(v0,Q,Tr,'wrist.L');e=at(v0,Q,Tr,'lowerarm01.L');return 9*np.sum((w-goal)**2)+np.sum((e-elbow)**2*[1,.3,.6])+.00004*np.sum(np.array(q)**2)
    q=minimize(cost,list(x0),method='Nelder-Mead',options=dict(maxiter=n,xatol=.4,fatol=.004)).x;print('arms',q.round(),round(cost(q),3));return q
def lap(S):
    """a robe over his knees: it lies on the thighs, sags between them and falls to the ground in folds"""
    v=S['v'][np.unique(np.concatenate(faces('helper-tights')))];X=np.linspace(-3.7,3.7,75);n1,n2=26,34;G=np.zeros((n1+n2,75,3))
    def env(val,ok,x,w):
        q=np.array([val[ok&(np.abs(v[:,0]-a)<w)].max() if (ok&(np.abs(v[:,0]-a)<w)).any() else np.nan for a in x]);i=np.arange(len(x));g=~np.isnan(q);return np.interp(i,i[g],q[g])
    bow=lambda q,k:np.array([sum(q[min(len(q)-1,max(0,i+j))]*np.exp(-(j/k)**2) for j in range(-9,10))/sum(np.exp(-(j/k)**2) for j in range(-9,10)) for i in range(len(q))])
    fold=lambda x,t:.10*np.sin(x*9+1.5*np.sin(t*3))+.06*np.sin(x*17+t*4)
    zk=env(v[:,2],(v[:,1]>4.6)&(v[:,1]<6.6),X,.3);zk=bow(zk,5)+.34;K=v[:,2].max()+.34
    for j in range(n1):
        t=j/(n1-1);z=.55+(zk-.55)*t;y=np.zeros(75)
        for i in range(75):
            m=(np.abs(v[:,0]-X[i])<.32)&(np.abs(v[:,2]-min(z[i],zk[i]-.5))<.4)&(v[:,1]<7.4);y[i]=v[m][:,1].max() if m.any() else np.nan
        g=~np.isnan(y);y=np.interp(np.arange(75),np.arange(75)[g],y[g]) if g.any() else G[j-1,:,1];y=bow(y,4)+.20-.62*np.exp(-(X/.8)**2)*np.sin(np.pi*min(1,t*1.1)*.5)-.5*np.clip(np.abs(X)-3.1,0,1)**1.2*2
        G[j]=np.stack([X*(1+.03*t),y+fold(X,t)*.5*(.3+t),z],1)
    top=G[n1-1]
    for j in range(n2):
        t=(j+1)/n2;y=top[:,1]*(1-t)+.12*t;r=min(1,t*6);G[n1+j]=np.stack([top[:,0]*(1+.05*t),y-.22*(1-r)*0,top[:,2]+.22*np.sqrt(r)+.10*t+fold(X,3+t*2)*(.5+1.6*t)-.45*np.exp(-(X/.9)**2)*np.sin(np.pi*min(1,t*1.4)*.5)],1)
    v_,f=tube(G,False);return thick(v_,tri(f),.16)
def king():
    """he sits upright, hands on the arms of his throne"""
    v0=shape(KINGA)
    def base():
        P={'spine05':[('x',4)],'spine01':[('x',1)],'neck01':[('x',4)],'head':[('x',9)]}
        for s,g in(('L',1),('R',-1)):P['upperleg01.'+s]=[('x',-88),('y',g*9)];P['lowerleg01.'+s]=[('x',86)];P['foot.'+s]=[('x',2)]
        return P
    def mk(q):
        P=base()
        for s,g in(('L',1),('R',-1)):P['upperarm01.'+s]=[('z',g*q[0]),('x',q[1]),('y',g*q[2])];P['lowerarm01.'+s]=[('x',q[3]),('y',g*q[4])]
        return P
    _,Q,Tr=pose(v0,base());K=at(v0,Q,Tr,'lowerleg01.L');A=at(v0,Q,Tr,'upperarm01.L');goal=np.array([A[0]+.75,K[1]+1.75,K[2]-1.1]);q=hands(v0,mk,goal,np.array([A[0]+.8,K[1]+1.9,A[2]-.1]));P=mk(q)
    for s,g in(('L',1),('R',-1)):P=aim_hand(v0,P,s,(g*.02,-.06,1),(-g,.12,.1));P.update(curl(v0,s,[(14,22,16),(16,26,18),(18,30,20),(24,34,24)],8))
    S=setup(KINGA,P);o=armour(S);[o.pop(k,None) for k in('tunic','straps','studs','crest')];o['cloth']=lap(S);o['skin']=bare(S,lambda q,a:a.max()>.3 or np.abs(q[:,0]).max()>2.3 or(-6.9<q.mean(0)[1]<1.2),.4)
    for b in('wrist.L','lowerarm01.L','lowerleg01.L','upperleg01.L','foot.L','neck01','head'):print(b,S['J'](b).round(2))
    return S,o
def bulk(m):
    """heavier limbs, for one who has carried a tower for ten thousand years"""
    p,t=m;n=normals(p,t);x,y=np.abs(p[:,0]),p[:,1];head=(x<1.15)&(y>15.4);hand=(y>18.4)&(x>2);foot=y<.9;return p+n*np.where(head|hand|foot,.03,np.where(y<8.6,.27,np.where(x>1.9,.24,.12)))[:,None],t
ATLAS={**KINGA,'macrodetails/universal-male-young-maxmuscle-averageweight':1.35}
def atlas():
    """he stands with bent knees and carries a ledge on his hands and neck"""
    v0=shape(ATLAS)
    def base():
        P={'root':[('x',4)],'spine05':[('x',4)],'spine03':[('x',6)],'spine01':[('x',6)],'neck01':[('x',18)],'head':[('x',16),('y',7)]}
        P['upperleg01.L']=[('x',-34),('y',10)];P['lowerleg01.L']=[('x',44)];P['foot.L']=[('x',-12)];P['upperleg01.R']=[('x',-14),('y',-12)];P['lowerleg01.R']=[('x',22)];P['foot.R']=[('x',-10)];return P
    def mk(q):
        P=base()
        for s,g in(('L',1),('R',-1)):P['upperarm01.'+s]=[('z',g*q[0]),('x',q[1]),('y',g*q[2])];P['lowerarm01.'+s]=[('x',q[3]),('z',g*q[4])]
        return P
    _,Q,Tr=pose(v0,base());A=at(v0,Q,Tr,'upperarm01.L');h=at(v0,Q,Tr,'head');q=hands(v0,mk,np.array([A[0]+1.0,h[1]+2.2,A[2]-.1]),np.array([A[0]+2.3,A[1]+.9,A[2]]),260,(60,-10,0,-20,60));P=mk(q)
    for s,g in(('L',1),('R',-1)):P=aim_hand(v0,P,s,(g*.12,.30,-.9),(g,.0,.1));P.update(curl(v0,s,[(4,6,4)]*4,4))
    S=setup(ATLAS,P);o={'body':bulk(bare(S,None,1.0))};o.update({k:v for k,v in headparts(S,11,2.6,None,()).items()});r,p,t=K2_fine(S,[f for f in faces('helper-tights') if S['v0'][f][:,1].max()<3.5 and S['v0'][f][:,1].min()>-.2]);n=normals(p,t);o['cloth']=thick(p+n*(.18+.09*np.sin(r[:,0]*9+r[:,1]*3))[:,None],t,.12);o['eye']=EYES(S)
    for b in('wrist.L','wrist.R','head','neck01'):print(b,S['J'](b).round(2))
    return S,o
def heads(S,o):
    """the three crowned heads of crownhead.py, carried to his neck"""
    r={}
    for n,T in(('A',KINGA),('B',KINGB),('C',KINGC)):
        q=pickle.load(open(f'head{n}.pkl','rb'));d=joint(S['v0'],'head')-joint(shape(T),'head');r[n]={k:(S['HM'](np.asarray(v)+d),np.asarray(t)) for k,(v,t) in q.items()}
    return r
if __name__=='__main__':
    for n in sys.argv[1:]:
        bl.reset();S,o=globals()[n]();J=S['J'];info={b:J(b).tolist() for b in('head','wrist.R','wrist.L','lowerleg01.L','foot.L','neck01')};H=heads(S,o) if n=='king' else {};pickle.dump((o,info,H),open(n+'.pkl','wb'));o={**o,**{'h'+k:x for k,x in H.get('A',{}).items()}};a=np.concatenate([x[0] for x in o.values()]);print(n,{k:len(x[1]) for k,x in o.items()},a.min(0).round(1),a.max(0).round(1))
        view(n+'.png',[(x,COL.get(k,'#b4b49e'),k not in('crown','spire','gem','straps')) for k,x in o.items()],[((0,8,1),44,0,3,50),((0,8,1),44,50,6,50),((0,8,1),44,110,3,50)],620,620,8)
