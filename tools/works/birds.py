"""Birds of fire, wings spread flat along x, flying towards +z. The game bends the wings. aux: flutter, unused, wing"""
from beastkit import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
FE=([0,.3,.72,1],[.5,1,.86,.05]);PT=([0,.3,.7,1],[.55,1,.6,.03])
def tag(p,w=1):p[3][:,2]=w;return p
def wing(S,E,Wr,H,Lp,Ls,rows,npri,lo=0,sw=1.):
    """right wing. rows: (length share, count, height, width, colour name)"""
    S,E,Wr,H=[A3(*q) for q in(S,E,Wr,H)];arc=CubicSpline([0,.34,.72,1],np.array([S,E,Wr,H]));hand=unit(H-Wr);dn=A3(.06,0,-1);out={}
    def dr(t):k=np.interp(t,[0,.3,.72,.86,1],[0,.10,.30,.60,.97]);return unit(dn*(1-k)+hand*k)
    ln=lambda t:np.interp(t,[0,.2,.6,.72,.85,.95,1],[Ls*.8,Ls,Ls*1.02,Ls*1.2,Lp*.93,Lp,Lp*.84]);up=A3(0,1,0)
    for i in range(npri):
        t=1-(i/(npri-1))**.92;d=dr(t);L=ln(t);w=np.interp(t,[0,.7,1],[.25*Ls,.24*Ls,.165*Lp])*24/npri**.98;b=arc(t)-up*(.10+.012*i);bend=np.cross(up,d)*(-.10*L*np.interp(t,[0,.7,1],[.2,.5,1])*sw)
        out.setdefault('pri',[]).append(tag(leaf([b,b+d*L*.5+bend*.25,b+d*L+bend],w,up,.03*Ls**.5,5-lo,PT if t>.72 else FE,0)))
    for r,(k,c,o,wd,nm) in enumerate(rows):
        for i in range(c):
            t=max(0,1-(i+(.5 if r%2 else 0))/(c-.4));d=dr(t)+up*.05;L=ln(t)*k*np.interp(t,[0,.8,1],[1.05,1,.8]);b=arc(t)+up*o;out.setdefault(nm,[]).append(tag(leaf([b,b+d*L],wd*Ls,up,.05*Ls**.5*.6,4-lo,FE,0)))
    t=np.linspace(0,1,7);a=bar(arc(t)+up*.12,np.interp(t,[0,.15,.34,.72,1],[.17,.15,.12,.085,.03])*Ls*.6,n=8-2*lo,sub=2-(lo>0));out['arm']=[tag(a)];return {k:join(*v) for k,v in out.items()}
def phoenix():
    P=[];add=lambda p,c,k,f=0:P.append((p,c,k,f));bl.reset()
    AX=A3((0,.5,-6.8),(0,.3,-4.4),(0,-.1,-1.4),(0,0,1.4),(0,1.4,3.7),(0,3.9,4.9),(0,6.3,5.3),(0,7.9,6.3)).reshape(-1,3) if False else np.array([(0,.5,-6.8),(0,.3,-4.4),(0,-.1,-1.4),(0,0,1.4),(0,1.4,3.7),(0,3.9,4.9),(0,6.3,5.3),(0,7.9,6.3)],float);rad=[.75,1.7,2.55,2.75,2.25,1.45,1.12,1.15];cs=CubicSpline(np.linspace(0,1,8),AX)
    HD=A3(0,8.2,6.6);hs=1.05;hd=lambda v:np.asarray(v)*hs+HD
    M=[sweep(AX,rad,n=26,sub=5),ball((0,-.5,2.0),(2.15,2.2,2.3))]
    for s in(1,-1):M+=[ball((s*1.9,.55,1.0),(1.4,1.3,2.0)),sweep([(s*1.25,-1.2,-.8),(s*1.75,-3.0,-1.3),(s*1.8,-4.7,-1.9),(s*1.75,-5.7,-1.7)],[1.6,1.35,.75,.42],n=16,sub=4)]
    Hh=[ball((0,.1,.1),(1.2,1.12,1.5)),ball((0,-.2,1.0),(.8,.7,.8))]
    for s in(1,-1):Hh.append(sweep([(s*.35,.55,1.7),(s*.8,.80,1.15),(s*1.18,.86,.4),(s*1.1,.7,-.5)],[.17,.29,.29,.13],n=10,sub=4))
    M+=[(hd(m[0]),m[1]) for m in Hh];b=fuse(M,.15,5,.55);T=BVHTree.FromPolygons([tuple(p) for p in b[0]],[tuple(int(i) for i in f) for f in b[1]]);add(part(less(b,3000)),'#c4241a',0)
    def hit(c,d,L=14):
        h=T.ray_cast(Vector(c+d*L),Vector(-d),L);return (np.array(h[0]),np.array(h[1])) if h[0] is not None else (None,None)
    FA,FB,FC=[],[],[];rg=np.random.default_rng(2);rows=19
    for j in range(rows):
        u=np.interp(j,[0,rows-1],[.95,.06]);c=cs(u);tg=unit(cs(u-.02)-cs(u+.02));L=np.interp(u,[.06,.35,.6,.8,.95],[3.6,2.9,2.4,1.8,1.35]);z=unit(np.cross([1.,0,0],tg));n=int(np.interp(u,[.06,.3,.45,.7,.95],[9,15,16,11,9]))
        for i in range(n):
            a=2*np.pi*(i+.5*(j%2))/n;d=unit(np.sin(a)*A3(1,0,0)+np.cos(a)*z);p,nn=hit(c,d)
            if p is None or p[1]<-2.6:continue
            nn=nn if nn@d>0 else -nn
            if u>.9 and d[2]>.0:continue
            t_=unit(tg-nn*(tg@nn));(FA if rg.random()<.55 else FB).append(leaf([p-t_*L*.1+nn*.02,p+t_*L*.45+nn*L*.10,p+t_*L*.95+nn*L*.13],L*.62,nn,.07,3,FE,0))
    for s in(1,-1):
        lg=CubicSpline(np.linspace(0,1,4),np.array([(s*1.25,-1.2,-.8),(s*1.75,-3.0,-1.3),(s*1.8,-4.7,-1.9),(s*1.75,-5.7,-1.7)]))
        for j in range(6):
            u=.12+j*.14;c=lg(u);tg=unit(lg(u+.03)-lg(u-.03));z=unit(np.cross([1.,0,0],tg));n=int(np.interp(j,[0,5],[11,7]));L=np.interp(j,[0,5],[2.0,1.3])
            for i in range(n):
                a=2*np.pi*(i+.5*(j%2))/n;d=unit(np.sin(a)*A3(1,0,0)+np.cos(a)*z);h=T.ray_cast(Vector(c),Vector(d),5)
                if h[0] is None:continue
                p,nn=np.array(h[0]),np.array(h[1]);nn=nn if nn@d>0 else -nn
                if j<2 and d[0]*s<0:continue
                t_=unit(tg-nn*(tg@nn));(FA if i%2 else FB).append(leaf([p,p+t_*L*.5+nn*.12*L,p+t_*L+nn*.1*L],L*.6,nn,.06,3,FE,0))
    # ---- legs and talons
    G=[]
    for s in(1,-1):
        an=A3(s*1.75,-5.4,-1.8);ft=A3(s*1.8,-8.1,-1.2);G.append(bar([an,(an+ft)/2+[0,0,-.15],ft],[.42,.33,.42],n=8,sub=2))
        for a,l in((-.6,1.9),(0,2.2),(.6,1.9),(np.pi,1.5)):
            d=unit(A3(np.sin(a),0,np.cos(a)));G.append(bar([ft,ft+d*l*.35+[0,.10,0],ft+d*l*.7+[0,-.35,0],ft+d*l*.8+[0,-1.05,0]],[.36,.33,.3,.2],n=7,sub=2));e=ft+d*l*.8+[0,-1.05,0];G.append(bar([e+[0,.15,0],e+d*.18+[0,-.45,0],e-d*.25+[0,-1.05,0]],[.2,.15,.01],n=6,sub=2))
    # ---- head: hooked open beak, gold crest of flames
    up_=bar([(0,.10,1.2),(0,.16,2.1),(0,.02,3.0),(0,-.36,3.62),(0,-.92,3.78)],[.58,.48,.34,.17,.02],n=12,sub=4);lo_=bar([(0,-.42,1.0),(0,-.72,1.9),(0,-.98,2.9)],[.46,.34,.03],n=10,sub=3)
    for q in(up_,lo_):q[0][:,0]*=.75;q[0][:]=hd(q[0]);G.append(q)
    add(join(*G),'#f2b430',10);tg=bar([(0,-.1,1.0),(0,-.35,1.9),(0,-.4,2.4)],[.2,.16,.02],n=6,sub=2);tg[0][:]=hd(tg[0]);add(tg,'#ff6a3a',0)
    add(join(*[part((hd(v),t)) for v,t in[ball((s*.92,.42,1.05),(.29,.31,.34),8) for s in(1,-1)]]),'#ffe45a',5);add(join(*[part((hd(v),t)) for v,t in[ball((s*1.10,.42,1.20),(.11,.14,.14),5) for s in(1,-1)]]),'#4a0808',0)
    C=[]
    for a,l,w in((0,5.8,1.7),(-.38,5.0,1.55),(.38,5.0,1.55),(-.8,4.0,1.35),(.8,4.0,1.35),(-1.25,3.2,1.1),(1.25,3.2,1.1),(-.18,3.6,1.3),(.18,3.6,1.3)):
        x=np.sin(a);y=np.cos(a);pts=np.array([(x*.7,.75*y+.2,.5),(x*1.2,y*1.0+l*.30*y+.2,.1-l*.12),(x*1.5,y+l*.50*y+.3,-l*.38),(x*2.1,y+l*.52*y+.4,-l*.68),(x*2.5,y+l*.80*y+.6,-l*.88)]);p=leaf(hd(pts),w,A3(x*.6,.5,.7),.14,8,([0,.2,.45,.62,.76,.9,1],[.5,.7,.6,.8,1,.5,.02]),.25);C.append(p)
    for s in(1,-1):
        for l,y0 in((2.0,-.3),(2.6,.1),(2.3,-.7)):C.append(leaf(hd(np.array([(s*.8,y0,-.1),(s*1.5,y0-.1,-l*.5),(s*1.9,y0+.3,-l)])),.55,(s,.3,.2),.1,5,FLAME,.3))
    add(join(*C),'#f7be38',10)
    # ---- gold filigree on the chest and shoulders, with a burning stone
    O=[]
    def on(c,d,o=.1):
        p,n=hit(A3(*c),unit(d));return p+(n if n@unit(d)>0 else -n)*o
    # d is chosen on the front of the chest: a sideways, e up
    F=lambda a,e:on((0,.6,1.4),(np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)),.24)
    for s in(1,-1):
        for pts in([(.0,-.62),(.28,-.5),(.55,-.22),(.72,.12),(.98,.32),(1.25,.30)],[(.12,-.12),(.36,-.02),(.52,.2),(.44,.42),(.24,.42),(.2,.26)],[(.5,-.24),(.78,-.34),(.98,-.2),(.98,.0),(.84,.04)],[(.72,.12),(.70,.42),(.52,.62),(.28,.72)],[(.98,.32),(1.12,.10),(1.3,.0),(1.42,.12)]):O.append(bar([F(s*a,e) for a,e in pts],np.interp(np.linspace(0,1,len(pts)),[0,.3,1],[.10,.19,.07]),n=6,sub=4))
        for a,e in((1.42,.12),(.2,.26),(.84,.04)):O.append(part(ball(F(s*a,e),(.26,.26,.26),6)))
        for a,e in((.62,-.28),(.86,.22)):p=F(s*a,e);O.append(leaf([p,p+[s*.4,.9,.1],p+[s*1.1,1.4,-.4]],.6,(0,0,1),.12,5,FLAME,0))
    for r_ in(0,):
        n=12;ring=[on((0,2.9+0*i,4.1),(np.sin(a),.32*-np.cos(a)*1.0+.1,np.cos(a)),.16) for i,a in((i,2*np.pi*i/n) for i in range(n+1))];O.append(bar(ring,[.2]*(n+1),n=6,sub=2))
    c=F(0,-.18);O.append(part((frame(lathe([(0,-.2),(.95,-.15),(.95,.12),(.7,.3),(0,.3)],14)[0],c,(0,-.2,1),(0,1,0)),lathe([(0,-.2),(.95,-.15),(.95,.12),(.7,.3),(0,.3)],14)[1])));add(join(*O),'#ffc63e',10);add(part(ball(c+[0,-.04,.28],(.58,.74,.4),9)),'#ffd23a',5)
    # ---- wings
    w=wing((1.9,1.3,1.4),(8.4,1.7,3.6),(16.4,1.5,3.4),(22.6,1.3,1.6),16.5,11.0,[(.62,17,.10,.24,'cov'),(.44,19,.30,.19,'gold'),(.27,20,.46,.16,'cov2'),(.16,21,.60,.14,'cov3')],24)
    for k,c,kd in(('pri','#d8281a',18),('cov','#c4201a',18),('gold','#f2b030',10),('cov2','#c4201a',18),('cov3','#e23a1c',18),('arm','#c4241a',0)):add(pair(w[k]),c,kd)
    K=[]
    for i in range(15):
        t=i/14;p=CubicSpline([0,.34,.72,1],np.array([(1.9,1.5,1.9),(8.4,1.9,4.2),(16.4,1.7,4.0),(22.6,1.5,2.2)]))(t);l=2.0+.9*(i%3);K.append(tag(leaf([p,p+[.5,l*.35,.15],p+[1.0,l*.55,-l*.4],p+[1.9,l*.8,-l*.95]],1.15,(0,.5,1),.1,6,FLAME,.7)))
    K=[pair(join(*K))]
    # ---- train: long plumes with a burning eye at the end
    TA,TB,TG=[],[],[]
    for i in range(7):
        q=(i-3)/3;b=i%2;L=33-7*abs(q)-3*b;x=q*8.5;P_=[(q*.7,.5,-6),(q*2.2,.9,-6-L*.18),(q*4.6,-.6-b,-6-L*.42),(x*.85,-1.8-b*1.4,-6-L*.68),(x*1.05,-.6-b*1.6,-6-L*.88),(x*1.12,1.6-b*1.2,-6-L)];qq=np.linspace(0,1,22);cc=CubicSpline(np.linspace(0,1,6),np.array(P_))(qq);tt=np.gradient(cc,axis=0);tt/=np.linalg.norm(tt,axis=1)[:,None]
        fl=lambda u:u**1.3*2.2
        m=bar(P_,[.42,.36,.3,.25,.2,.12],n=6,sub=3);m[3][:,0]=fl(np.clip((-6-m[0][:,2])/L,0,1));TG.append(m)
        for k in range(2,21):
            u=qq[k];ln=np.interp(u,[.05,.4,.8,1],[2.6,4.4,3.8,2.4])
            for s in(1,-1):
                up=unit(A3(0,1,.2)-tt[k]*(A3(0,1,.2)@tt[k]));sd=np.cross(up,tt[k])*s;d=unit(tt[k]+sd*.55);p=leaf([cc[k],cc[k]+d*ln*.5+sd*.18*ln,cc[k]+d*ln+up*.1*ln],1.15,up,.07,4,PT,0);p[3][:,0]=fl(u)+p[2][:,1]*.25;(TA if (k+(s>0))%2 else TB).append(p)
        e=cc[-1];d=tt[-1];up=unit(A3(0,1,.2)-d*(A3(0,1,.2)@d))
        for l,w_,o,tgt in((7.6,4.4,-.02,K),(4.6,2.6,.12,TG),(2.7,1.5,.26,'eye')):
            p=leaf([e-d*1.2+up*o,e+d*l*.4+up*o,e+d*l+up*(o+.4)],w_,up,.12,7,([0,.3,.55,.8,1],[.35,1,.85,.4,.02]),0);p[3][:,0]=fl(1)+p[2][:,1]*.3
            (P.append((p,'#a01414',0,0)) if tgt=='eye' else tgt.append(p))
    for i in range(11):
        q=(i-5)/5;l=8.5-2.5*abs(q);p=leaf([(q*.9,.2-.1*abs(q),-5.2),(q*2.2,.2,-5.2-l*.5),(q*3.6,-.4,-5.2-l)],1.9,(0,1,.1),.09,5,FE,.3);(TA if i%2 else TB).append(p)
    add(join(*FA,*TA),'#d8281a',18);add(join(*FB,*TB),'#ee4a1a',18);add(join(*TG),'#f2b030',10);add(join(*K),'#ff8a14',17);return P
def hawk(lo=False):
    """fire hawk, about 9 across, without gold. lo: for flocks"""
    P=[];add=lambda p,c,k,f=0:P.append((p,c,k,f));bl.reset()
    if lo:b=(np.concatenate([[x*np.array([1,1,1])] for x in [0]]) if 0 else sweep([(0,.12,-2.0),(0,.05,-1.0),(0,0,.1),(0,.15,1.0),(0,.28,1.55),(0,.24,2.0)],[.12,.38,.55,.42,.32,.10],n=8,sub=1))
    else:
        M=[sweep([(0,.12,-2.3),(0,.05,-1.2),(0,-.03,0),(0,.10,1.0),(0,.30,1.6)],[.16,.44,.62,.52,.40],n=18,sub=5),ball((0,.42,1.85),(.36,.35,.46))]
        for s in(1,-1):M+=[ball((s*.42,.15,.5),(.35,.32,.6)),sweep([(s*.1,.60,2.22),(s*.27,.64,1.98),(s*.33,.60,1.7)],[.05,.09,.04],n=8,sub=3)]
        b=less(fuse(M,.05,4,.5),900)
    add(part(b),'#d23a1a',0)
    G=[];bk=bar([(0,.38,2.15),(0,.38,2.38),(0,.27,2.58),(0,.12,2.62)] if not lo else [(0,.26,1.9),(0,.2,2.3),(0,.05,2.42)],[.17,.13,.07,.01] if not lo else [.15,.1,.01],n=8 if not lo else 4,sub=3 if not lo else 1);bk[0][:,0]*=.8;G.append(bk)
    if not lo:
        for s in(1,-1):
            f=A3(s*.24,-.50,-1.0)
            for a in(-.5,0,.5):d=unit(A3(np.sin(a),-.15,-np.cos(a)));G.append(bar([f+[0,.1,.3],f+d*.3+[0,-.06,0],f+d*.5+[0,-.24,0]],[.1,.07,.01],n=5,sub=2))
        add(join(*[part(ball((s*.29,.50,2.06),(.075,.08,.09),6)) for s in(1,-1)]),'#ffe45a',5)
    add(join(*G),'#f2b430',10)
    w=wing((.42,.22,.75),(1.55,.30,1.25),(2.95,.26,1.15),(3.75,.22,.7),2.35,1.75,[(.60,12,.05,.27,'cov'),(.38,13,.09,.22,'cov2'),(.2,13,.12,.18,'cov3')] if not lo else [(.55,5,.05,.42,'cov')],18 if not lo else 8,0 if not lo else 2)
    for k,c in(('pri','#d8331a'),('cov','#f07a1c'),('cov2','#c4241a'),('cov3','#e8501c'),('arm','#c4241a')):
        if k in w:add(pair(w[k]),c,18 if k!='arm' else 0)
    TA=[];n=9 if not lo else 4
    for i in range(n):q=i/(n-1)*2-1;l=2.5-.5*abs(q);TA.append(leaf([(q*.12,.14-.03*abs(q),-1.8),(q*.45,.12,-1.8-l*.55),(q*.85,.05,-1.8-l)],.5 if not lo else .85,(0,1,.05),.05,4 if not lo else 2,FE if not lo else ([0,1],[.6,.9]),.12))
    add(join(*TA),'#ee5a1a',18)
    if not lo:
        # body feathers
        T=BVHTree.FromPolygons([tuple(p) for p in b[0]],[tuple(int(i) for i in f) for f in b[1]]);F=[]
        for j in range(9):
            z=1.7-j*.42;L=.62+.05*j;n=9
            for i in range(n):
                a=2*np.pi*(i+.5*(j%2))/n;d=A3(np.sin(a),np.cos(a),0);h=T.ray_cast(Vector((0,.12,z)+d*4),Vector(-d),4)
                if h[0] is None:continue
                p,nn=np.array(h[0]),np.array(h[1]);F.append(leaf([p-[0,0,-.05],p+A3(0,0,-L)+nn*.06],L*.72,d,.025,3,FE,0))
        add(join(*F),'#e2481a',18)
    K=[]
    for i in range(5 if not lo else 1):q=(i-2)/2 if not lo else 0;K.append(leaf([(q*.1,.2,-2.6),(q*.6,.35,-3.9),(q*.9,.15,-4.9),(q*1.3,.4,-6.0)],.55 if not lo else .9,(0,1,.1),.06,6 if not lo else 3,FLAME,.9))
    add(join(*K),'#ff8a14',17);return P
if __name__=='__main__':
    import pickle;A=phoenix();B=hawk();C=hawk(True);pickle.dump((A,B,C),open('birds.pkl','wb'));print('triangles',*[sum(len(p[0][1]) for p in q) for q in(A,B,C)])
    view('birds.png',[(p,c,k in(0,10,5)) for p,c,k,_ in A],[((0,2,-4),88,35,18,40),((0,4,3),32,60,4,45),((0,0,-8),95,150,40,40)],760,640,8)
    X=[(( p[0]+[-7,0,0],p[1]),c,k in(0,10,5)) for p,c,k,_ in B]+[((p[0]+[7,0,0],p[1]),c,k in(0,10,5)) for p,c,k,_ in C];view('birds2.png',X,[((0,0,-1),30,20,30,40),((-7,0,1),11,50,12,45),((0,0,-1),30,180,60,40)],760,560,8)
