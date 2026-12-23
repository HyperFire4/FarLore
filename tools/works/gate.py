"""One colossal stone dragon of the harbour gate, coiled round a crag. It stands at x>0 and looks towards -x. Metres. The game mirrors it for the other side"""
from skull import *
HS=6.4                                    # metres per head unit
CY=36.0                                   # top of the crag
def path():
    P=[(2,-6,40),(10,2,33.5),(21,8,25.5),(29.5,14,11),(30.5,19,-7),(20,24,-24.5),(2,28.5,-31),(-17,32,-24),(-27,34.5,-7),(-25.5,36.5,10.5),(-12,39,21.5),(4,42.5,20.5),(15,46.5,10),(15.5,52,-2.5),(7,59.5,-6),(-.5,67.5,-4),(-3.5,75.5,-1.5),(-11,81.5,0),(-21,81,0),(-28.5,75.5,0)]
    R=[.4,2.2,4.2,5.6,6.6,7.2,7.5,7.6,7.6,7.5,7.5,7.4,7.2,6.9,6.5,6.2,6.1,6.1,6.3,6.2];return np.array(P,float),np.array(R)
def body(N=170,M=26):
    P,r=path();s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];q=np.linspace(0,s[-1],N);cs=CubicSpline(s,P);c=cs(q);t=cs(q,1);t/=np.linalg.norm(t,axis=1)[:,None];r=np.interp(q,s,r)
    # which way the back faces: up and outward on the coils, away from the harbour on the neck
    k=q/s[-1];up=np.zeros_like(c)
    for i in range(N):
        o=unit(A3(c[i,0],0,c[i,2])+1e-6);coil=unit(o*.75+[0,.8,0]);neck=A3(1.,.35,0);w=np.clip((k[i]-.66)/.12,0,1);u=coil*(1-w)+neck*w;u=u-t[i]*(u@t[i]);up[i]=unit(u)
    for _ in range(10):
        up[1:-1]=(up[:-2]+2*up[1:-1]+up[2:]);up=np.array([unit(u-tt*(u@tt)) for u,tt in zip(up,t)])
    return c,t,up,r,q
def build(lo=False):
    out=[];add=lambda p,c,k,f=0:out.append((p,c,k,f));N,M=(170,26) if not lo else (60,10);c,t,up,r,q=body(N,M);sd=np.cross(up,t);R=[];U=[]
    for i in range(N):
        a=np.linspace(-np.pi,np.pi,M+1);R.append(c[i]+r[i]*(np.sin(a)[:,None]*sd[i]+np.cos(a)[:,None]*up[i]));U+=[[x,q[i]/6.4] for x in a]
    v,f=tube(np.array(R),False);f=tri(f);n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);ctr=c[np.minimum(f[:,0]//(M+1),N-1)]
    if (n*(v[f].mean(1)-ctr)).sum()<0:f=f[:,::-1]
    add((v,f,np.array(U)),'#f2c894',19)
    # ---- blades along the back
    B=[];step=3 if not lo else 2;L=np.array([0,.35,.7,1]);
    for i in range(6,N-2,step):
        k=q[i]/q[-1];h=(2.6+4.2*np.sin(np.pi*min(1,k*1.0))**.8)*(1.15 if (i//step)%2 else .8)*(1 if k<.8 else 1.15);p=c[i]+up[i]*r[i]*.92;B.append(leaf([p,p+up[i]*h*.5-t[i]*h*.05,p+up[i]*h*1.0-t[i]*h*.55],h*1.15,sd[i],.55,5 if not lo else 3,([0,.4,1],[1,.62,.02]),0))
    # ---- head
    H=skull(True);t1=unit(A3(-1,-.42,.0));u1=unit(np.cross(np.cross(t1,[0,1,0]),t1));x1=np.cross(u1,t1);b=c[-1]+t[-1]*0;W=lambda v:(np.asarray(v)[:,:1]*x1+np.asarray(v)[:,1:2]*u1+np.asarray(v)[:,2:]*t1)*HS*np.array([1,1,1.])+b
    mv=lambda m:(W(m[0]),)+tuple(m[1:]);suv=lambda v:np.stack([np.arctan2(v[:,0],v[:,1]+.2),-v[:,2]],1);pt=lambda m,n:mv(part(less(m,n),suv))
    add(pt(H['up'],3400 if not lo else 900),'#f2c894',19);add(pt(H['jaw'],1700 if not lo else 420),'#e8b884',19)
    add(join(pt(H['mouth'],160),pt(H['gum'],160),pt(H['tongue'],200)),'#8a3a22',0);add(join(pt(H['tup'],9999 if not lo else 200),pt(H['tlo'],9999 if not lo else 200)),'#ffe9c4',0);add(pt(H['eye'],240 if not lo else 60),'#ff9a1e',5)
    n_,sb=(9,3) if not lo else (5,1);G=[hornP([(.62,1.25,.55),(1.0,2.0,-.5),(1.25,2.5,-1.9),(1.25,3.3,-3.2)],.40,n_,sb),hornP([(1.05,.95,.1),(1.7,1.25,-.9),(2.1,1.7,-2.0)],.27,n_,sb),hornP([(1.2,.35,.1),(1.85,.35,-.7),(2.35,.6,-1.6)],.24,n_,sb),hornP([(1.05,-.35,.2),(1.6,-.6,-.4),(2.0,-.7,-1.2)],.2,n_,sb)]
    for z,h in((2.6,.5),(2.0,.65),(1.35,.8)):G.append(hornP([(.45+.25*(2.6-z),1.1+.1*(2.6-z),z),(.55+.3*(2.6-z),1.35+h*.4,z-.3),(.6+.35*(2.6-z),1.45+h*.7,z-.8)],.17,n_,sb))
    J=[]
    for z in(3.0,2.2,1.4,.7):
        p=H['T'](np.array([[.62+.06*(3-z),-.62,z],[.85+.1*(3-z),-.95,z-.35],[1.0+.12*(3-z),-1.15,z-.95]]));J.append(hornP(p,.17,n_,sb))
    add(mv(pair(join(*G,*J))),'#f0cc98',0);add(join(*B),'#dc9c66',0)
    # ---- forelegs holding on to the crag, one each side of the chest
    for z in(1,-1):
        S=A3(9,51,-3+z*4.5);E=A3(8.5,46,-1+z*17);Wr=A3(-7,40.5,z*18.5);F=A3(-11.5,38.6,z*17.5);M_=[ball(S,(5.6,6.4,5)),sweep([S,(S+E)/2+[2,1.5,0],E],[5.0,4.4,3.3],n=16,sub=4),sweep([E,(E+Wr)/2+[0,1,z],Wr],[3.5,3.2,2.2],n=16,sub=4),sweep([Wr,F],[2.3,3.0],n=14,sub=3)];C=[]
        for a,l in((-.75,8),(-.15,9.5),(.45,8.5),(2.6,6)):
            d=unit(A3(-np.cos(a),0,np.sin(a)*z));p=[F,F+d*l*.45+[0,1.6,0],F+d*l*.8+[0,-.6,0],F+d*l*.98+[0,-3,0]];M_.append(sweep(p,[1.7,1.6,1.45,1.1],n=10,sub=4));e=p[-1];C.append(sweep([e+[0,.6,0],e+d*1.4+[0,-1.6,0],e+d*1.0+[0,-4.4,0]],[1.2,.95,.05],n=8,sub=3))
        g=less(fuse(M_,.7,3,.5),1700 if not lo else 300);add(part(g,lambda v:np.stack([v[:,2]*.22,(v[:,0]+v[:,1])*.16],1)),'#ecc08c',19);add(part(cat(*C)),'#f0cc98',0)
        Q=[]
        for i in range(4):p=E+(Wr-E)*(i/5)+[2.2*(1-i/4),2.2,z*2];Q.append(leaf([p,p+[1.6,2.2,z*1.2],p+[4.4,3.6,z*2]],2.6,(0,0,1),.4,4,([0,.4,1],[1,.6,.02]),0))
        add(join(*Q),'#dc9c66',0)
    global MOUTH;MOUTH=(W(np.array([[0,-.35,3.2]]))[0],t1);return out
if __name__=='__main__':
    bl.reset();P=build();m=MOUTH;L=build(True);import pickle;pickle.dump((P,L),open('gate.pkl','wb'));print('triangles',sum(len(p[0][1]) for p in P),sum(len(p[0][1]) for p in L),'mouth',m)
    cr=lathe([(24,0),(23,20),(20,34),(17,36),(0,36)],24)
    view('gate.png',[(p,c,k!=17) for p,c,k,_ in P]+[(cr,'#8a5a3a',False)],[((0,48,0),150,0,6,40),((-8,60,0),130,-55,4,40),((0,45,0),160,180,20,40)],760,760,8)
