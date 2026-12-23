"""The living dragon. Built straight along -z; the game bends it along its flight path. Body radius is about 1, head at z 0 to 4.4, tail tip at z -46"""
from skull import *
LEN=46
RAD=lambda s:np.interp(s,[0,3,8,12,18,25,30,36,42,LEN],[.96,.90,1.05,1.28,1.30,1.18,.98,.66,.34,.10])
def limb(s,front):
    """one leg on the right side (x>0). Returns fused flesh, claws, flame tuft anchor"""
    r=RAD(s);H=A3(r*.72,-.25,-s);k=1 if front else -1
    if front:E,W,F=H+[1.6,-1.5,-1.7],H+[2.1,-3.1,.5],H+[2.15,-3.5,1.3]
    else:E,W,F=H+[1.5,-1.75,1.4],H+[1.8,-3.3,-.8],H+[1.9,-3.9,-.2]
    M=[ball(H+[.05,-.1,0],(.82,1.0,1.25)),sweep([H,(H+E)/2+[.12,-.05,0],E],[.86,.76,.52],n=14,sub=4),sweep([E,(E+W)/2+[.05,0,-.06*k],W],[.54,.50,.33],n=14,sub=4),sweep([W,F],[.35,.46],n=12,sub=3)]
    fw=unit(A3(.25,-.35,1));C=[]
    for a,l in((-.62,1.35),(-.05,1.6),(.5,1.4),(2.75,1.05)):
        d=unit(A3(np.sin(a),0,np.cos(a))+[.1,0,0]);p=[F,F+d*l*.45+[0,.16,0],F+d*l*.85+[0,-.08,0],F+d*l*1.05+[0,-.34,0]];M.append(sweep(p,[.27,.24,.21,.15],n=8,sub=3));e=p[-1];C.append(sweep([e+[0,.08,0]-d*.05,e+d*.2+[0,-.12,0],e+d*.26+[0,-.52,0],e+d*.02+[0,-.92,0]],[.17,.15,.09,.01],n=7,sub=2))
    return fuse(M,.085,3,.5),cat(*C),(H,E,W)
def build(lo=False):
    P=[];add=lambda p,c,k,flat=0:P.append((p,c,k,flat));N,M=(116,20) if not lo else (50,10)
    # ---- body. uv: angle from the spine of the back, length
    S=np.linspace(-1.2,LEN,N);R=[];U=[];A=[]
    for s in S:
        r=RAD(max(s,0));a=np.linspace(0,2*np.pi,M+1);R.append(np.stack([np.sin(a)*r,np.cos(a)*r*1.06*(1-.10*(np.cos(a)<-.5)),np.full(M+1,-s)],1));U+=[[x-np.pi*0,s] for x in a];A+=[[0,0,0]]*(M+1)
    v,f=tube(np.array(R),False);f=tri(f);U=np.array(U);U[:,0]=(U[:,0]+np.pi)%(2*np.pi)-np.pi;U[M::M+1,0]=0
    # split where the angle wraps, under the belly
    A=np.array(A,float);seam=[];v=np.array(v)
    big=(U[f][:,:,0].max(1)-U[f][:,:,0].min(1))>np.pi
    vv=list(v);uu=list(U);ff=f.copy();mp={}
    for i in np.nonzero(big)[0]:
        for j in range(3):
            q=f[i,j]
            if U[q,0]<0:
                if q not in mp:mp[q]=len(vv);vv.append(v[q]);uu.append(U[q]+[2*np.pi,0])
                ff[i,j]=mp[q]
    v=np.array(vv);U=np.array(uu);n=np.cross(v[ff[:,1]]-v[ff[:,0]],v[ff[:,2]]-v[ff[:,0]]);
    if (n*(v[ff].mean(1)*[1,1,0])).sum()<0:ff=ff[:,::-1]
    add((v,ff,U,np.zeros((len(v),3))),'#d42a1c',15)
    # ---- head
    H=skull();hs=1.0;q=2.2 if lo else 1;suv=lambda v:np.stack([np.arctan2(v[:,0],v[:,1]+.2)*1.0,-v[:,2]],1)
    add(part(less(H['up'],int(3000/q**1.4)),suv),'#d42a1c',16);add(part(less(H['jaw'],int(1500/q**1.4)),suv,(0,1,0)),'#c4241a',16)
    if not lo:add(part(less(H['mouth'],160)),'#7a1016',0);add(part(less(H['gum'],160),None,(0,1,0)),'#7a1016',0);add(part(less(H['tongue'],180),None,(0,1,0)),'#ff6a3a',0)
    add(join(part(less(H['tup'],99999 if not lo else 160)),part(less(H['tlo'],99999 if not lo else 160),None,(0,1,0))),'#fff3d6',0)
    add(part(less(H['eye'],240 if not lo else 60)),'#ffe45a',5)
    if not lo:add(part(H['iris']),'#5a0a08',0)
    # ---- golden antlers, brow plates, cheek spikes
    G=[];n,sb=(8,3) if not lo else (5,1)
    G.append(hornP([(.52,1.2,.35),(.80,2.1,-.35),(1.0,3.0,-1.3),(1.05,3.8,-1.9),(1.5,4.9,-2.3)],.30,n,sb));G.append(hornP([(.86,2.3,-.55),(1.45,2.9,-.75),(1.75,3.7,-.7)],.17,n,sb));G.append(hornP([(1.02,3.2,-1.5),(.72,3.9,-2.3),(.75,4.5,-3.1)],.15,n,sb));G.append(hornP([(1.05,.55,-.05),(1.75,.75,-.8),(2.3,1.15,-1.7)],.2,n,sb));G.append(hornP([(1.0,.1,.0),(1.6,0,-.7),(2.0,.15,-1.4)],.16,n,sb))
    shape=([0,.3,.7,1],[.6,1,.6,.02])
    for (p,w) in(([(.35,1.12,2.35),(.72,1.45,1.6),(1.18,1.72,.7),(1.45,2.1,-.2)],.5),([(.2,1.15,2.2),(.38,1.5,1.4),(.52,1.75,.6)],.38)):a=leaf(p,w,(.35,1,.2),.12,7 if not lo else 4,shape,0);G.append(a)
    G.append(leaf([(.0,1.0,2.75),(.0,1.35,2.0),(.0,1.75,1.0)],.42,(0,1,.3),.12,6 if not lo else 4,shape,0))
    add(pair(join(*G)),'#e9ae34',10)
    # ears
    add(pair(leaf([(1.08,.85,.25),(1.75,1.25,-.25),(2.35,1.45,-1.0)],.8,(.1,.6,1),.1,6 if not lo else 4,([0,.3,.7,1],[.5,1,.6,.02]),.12)),'#b81f1a',0)
    # ---- whiskers
    W=[bar([(.52,.42,3.75),(1.2,.2,4.5),(2.3,.5,4.6),(3.3,1.5,3.6),(3.9,1.7,2.0),(4.9,2.3,.6)],[.12,.11,.09,.07,.05,.01],n=5,sub=5 if not lo else 2,fl=1.2),bar([(.6,.0,3.1),(1.3,-.5,3.4),(2.0,-.6,2.8),(2.6,-.1,2.0)],[.08,.07,.05,.01],n=5,sub=4 if not lo else 2,fl=.8)];add(pair(join(*W)),'#ffb93a',0)
    # ---- burning mane round the back of the head and the neck
    rg=np.random.default_rng(5);K=[]
    for ring,(z,r,n,l,w,out) in enumerate([(.35,1.05,9,2.3,1.0,.75),(-.35,1.05,11,3.0,1.15,.62),(-1.1,1.0,11,3.4,1.2,.45),(-2.0,.95,9,3.2,1.2,.36),(-3.2,.9,8,3.0,1.15,.30)]):
        if lo and ring%2:continue
        for i in range(n):
            a=((i+.5*(ring%2))/(n-1 if ring%2==0 else n)-.5)*2*2.35;d=A3(np.sin(a),np.cos(a),0);L=l*(.8+.4*rg.random())*(1.0 if abs(a)<1.5 else .72);p0=d*r*.86+[0,.25*(ring<2),z];sw=.35*np.sin(i*2.1+ring);t_=np.cross(d,[0,0,1]);K.append(leaf([p0,p0+d*L*out*.55+[0,0,-L*.28]+t_*sw*.3,p0+d*L*out*.8+[0,0,-L*.65]-t_*sw*.4,p0+d*L*out*1.1+[0,.12*L,-L*1.02]+t_*sw*.5],w,d+[0,0,.4],.10,7 if not lo else 4,FLAME,.8))
    # dorsal flames, two staggered rows
    n=76 if not lo else 30
    for i in range(n):
        s=3.2+(LEN-6)*i/n;r=RAD(s)*1.04;l=(1.75 if s<30 else 1.75-.045*(s-30))*(.75+.5*rg.random());x=(.22 if i%2 else -.22)*r;p=A3(x,r*.9,-s);K.append(leaf([p,p+[x*.5,l*.45,-l*.25],p+[x*.6,l*.70,-l*.72],p+[x*1.3,l*1.12,-l*1.1]],1.25*(.6+.4*r),(1,.0,.1),.10,6 if not lo else 4,FLAME,.7))
    # beard
    for (x,z,l) in((0,3.2,1.5),(.3,2.7,1.8),(-.3,2.7,1.8),(.55,1.7,1.7),(-.55,1.7,1.7),(0,2.2,2.0)):
        p=H['T'](np.array([[x,-.82,z]]))[0];q=leaf([p+[0,.15,0],p+[x*.4,-l*.4,-l*.15],p+[x*.5,-l*.7,-l*.5],p+[x*.9,-l*1.05,-l*.7]],1.0,(0,.3,1),.09,6 if not lo else 4,FLAME,.8);q[3][:,1]=1;K.append(q)
    # tail tuft
    for i in range(13 if not lo else 6):
        a=i*2.4;d=A3(np.sin(a),np.cos(a),0);l=4.6-.16*i;p=A3(0,0,-LEN+2.6-.12*i)+d*.12;K.append(leaf([p,p+d*l*.22+[0,0,-l*.3],p+d*l*.30+[0,0,-l*.7],p+d*l*.12+[0,.1*l,-l*1.12]],1.15,d+[.01,0,.2],.10,8 if not lo else 4,FLAME,1.1,.2))
    # ---- legs
    for s,fr,ph in((10.5,1,1),(24.5,0,-1)):
        m,c,(h,e,w)=limb(s,fr);m=less(m,1100 if not lo else 220)
        def one(m,k,c_,kind,side):
            v,t=m;v=v.copy();a=np.zeros((len(v),3));a[:,2]=np.clip((h[1]-.3-v[:,1])/3.2,0,1)*ph*side
            u=np.stack([np.arctan2(v[:,2]+s,v[:,0]-h[0])*1.2,-v[:,1]+v[:,0]*.3],1)
            if side<0:v=v*[-1,1,1];t=np.asarray(t)[:,::-1]
            return v,np.asarray(t),u,a
        for sd in(1,-1):add(one(m,1,None,16,sd),'#c8261a',16);add(one(less(c,99999 if not lo else 80),1,None,10,sd),'#f0c050',10)
        for sd in(1,-1):
            for i in range(5 if not lo else 2):
                p=(e*(1-i/6)+w*(i/6))*[sd,1,1];l=1.7*(1-.1*i);q=leaf([p,p+[sd*l*.2,l*.25,-l*.35],p+[sd*l*.15,l*.3,-l*.75],p+[sd*l*.4,l*.62,-l*1.0]],.75,(1,.3,.2),.08,6 if not lo else 4,FLAME,.8);wt=np.clip((h[1]-.3-p[1])/3.2,0,1)*ph*sd;q[3][:,2]=wt;K.append(q)
    add(join(*K),'#ff8a14',17);return P
if __name__=='__main__':
    bl.reset();P=build();pickle_=__import__('pickle');L=build(True);pickle_.dump((P,L),open('dragon.pkl','wb'));print('triangles',sum(len(p[0][1]) for p in P),sum(len(p[0][1]) for p in L));[print(c,k,len(p[1])) for p,c,k,_ in P]
    view('dragon.png',[(p,c,k not in(17,)) for p,c,k,_ in P],[((0,.6,.5),17,50,8,45),((0,.6,1),17,90,5,45),((0,.5,-8),42,120,25,45)],760,640,8)
