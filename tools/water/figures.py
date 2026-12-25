"""The statues of the Water Kingdom: a merman guardian with his trident, and a sea dragon coiled on a stone.
Human units (1 = 10 cm). Run with the scripts of tools/statues, tools/works and tools/giants on the path: python figures.py water.bin"""
from skull import *;from body1 import M as MR
import king2 as K2,sys
from scipy.optimize import minimize
PEARL,SCALE,GOLD,DEEPB,GLOW='#e6ecea','#4fb7b4','#f0bf4c','#2d8f9c','#8ff6ff'
def fan(o,d,n,L,w,spread,k=9,web=True,curl=.18,taper=.55):
    """a fin: spines spread out from o along d, with skin between them. n: which way it faces"""
    o,d,n=A3(*o),unit(d),unit(n);n=unit(n-d*(n@d));x=np.cross(d,n);S=[];T=[];M=[]
    for i in range(k):
        q=i/(k-1)*2-1;a=q*spread;dr=unit(d*np.cos(a)+x*np.sin(a));l=L*(1-taper*abs(q)**1.6);p=[o+x*q*w*.5,o+x*q*w*.5+dr*l*.5+n*curl*l*.35,o+x*q*w*.5+dr*l+n*curl*l*(-.1)];M.append(sweep(p,[.10*L**.5,.07*L**.5,.012],n=5,sub=2));c=CubicSpline([0,.5,1],np.array(p));S.append(c(np.linspace(0,.94,6)))
    if web:
        R=[]
        for i in range(k-1):
            R.append(S[i]);m=(S[i]+S[i+1])/2;m[1:]-=(np.linspace(0,1,5)[:,None]**2)*(m[1:]-o)*.10;R.append(m-n*.02*L)
        R.append(S[-1]);v,f=tube(np.array(R),False);M.append(thick(v,tri(f),.05*L**.5,0))
    return cat(*M)
def scales(P,r,n=18,sub=5,flat=1,up=None):
    return bar(P,r,n=n,sub=sub,flat=flat,up=up)
def arm(v0,P,s,u,f):
    """turn one arm: the upper arm along u, the forearm along f. The elbow only bends like a hinge, so that nothing is wrung"""
    P=dict(P);A,E,W_=(joint(v0,b+s) for b in('upperarm01.','lowerarm01.','wrist.'));_,Q,_=pose(v0,P);p0=Q[B['upperarm01.'+s]['parent']]
    def fr(a,b):a=unit(a);b=unit(b-a*(a@b));return np.stack([a,b,np.cross(a,b)],1)
    r0=unit(E-A);R=Ro.from_matrix(fr(A3(*u),A3(*f))@fr(r0,A3(0,0,1)).T);rv=(p0.inv()*R).as_rotvec();P['upperarm01.'+s]=[(unit(rv),np.degrees(np.linalg.norm(rv)))]
    w=R.inv().apply(unit(A3(*f)));a=unit(W_-E);x=np.cross(a,w);P['lowerarm01.'+s]=[(unit(x),np.degrees(np.arctan2(np.linalg.norm(x),a@w)))];return P
def merman(lo=False):
    T={**MR,'macrodetails/caucasian-male-young':.55,'macrodetails/caucasian-male-old':.45};v0=shape(T);P={'spine01':[('x',-2)],'neck01':[('x',4)],'head':[('x',9),('y',-6)]}
    # right: the elbow out at his side, the forearm forward to the shaft. Left: hangs down, a little bent
    P=arm(v0,P,'R',(-.62,-.78,-.05),(-.10,.30,.95));P=arm(v0,P,'L',(.40,-.91,-.08),(.20,-.88,.42))
    P=aim_hand(v0,P,'R',(-.05,.12,1),(0,1,0));P.update(curl(v0,'R',(58,72,48),30));P=aim_hand(v0,P,'L',(.12,-.93,.34),(-.1,.3,1));P.update(curl(v0,'L',[(14,18,12)]*4,10))
    v,Q,Tr=pose(v0,P);J=lambda b,e='head':at(v0,Q,Tr,b,e);bi=np.unique(np.concatenate(faces('body')));arms=limb_mask(v0,ARM('L')+ARM('R'));out=[];add=lambda p,c,k,f=0:out.append((p,c,k,f));qk=1 if not lo else .16;N=lambda n:max(40,int(n*qk));sb=lambda a,b:a if not lo else b
    # ---- body from the hips up
    vis=[f for f in faces('body') if v0[f][:,1].min()>1.7 or arms[f].max()>.3];o,_=bl.mesh('a',v0,vis);bl.mod(o,'SUBSURF',levels=1,render_levels=1);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',v,vis);bl.mod(o,'SUBSURF',levels=1,render_levels=1);p,_=bl.ev(o);bpy.data.objects.remove(o)
    n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];fr=1/(1+np.exp(-(r[:,2]-.25)*5));ab=sum(.12*np.exp(-((x-.42)/.29)**4-((Y-y)/.25)**4) for y in(5.15,4.5,3.85,3.2));pec=.20*np.exp(-((x-.85)/.66)**4-((Y-6.45)/.52)**4);p=p+n*((ab+pec)*fr)[:,None]
    for s in 'LR':  # fuller upper arms and forearms
        a,e,w=(joint(v0,b+s) for b in('upperarm01.','lowerarm01.','wrist.'));side=(r[:,0]*(1 if s=='L' else -1))>1.35
        for b,c,h,m_,wd in((a,e,.17,.56,.34),(e,w,.10,.30,.34)):
            t_=((r-b)@(c-b))/((c-b)@(c-b));d_=np.linalg.norm(r-b-t_[:,None]*(c-b),axis=1);p=p+n*(h*np.exp(-((t_-m_)/wd)**4)*(d_<1.0)*side)[:,None]
    add(part(less((p,t),N(9000))),PEARL,42)
    add(part(less(cat(*[sub(v,faces(f'helper-{s}-eye'),0) for s in 'lr']),N(240))),GLOW,41)
    # ---- the tail: down from the hips, one coil round the stone, the fluke rises at his side
    TP=[(0,2.3,.06),(0,1.7,.02),(0,-.6,.15),(.05,-2.8,.75),(.0,-4.8,1.0),(-.3,-6.5,.2),(.3,-7.4,-1.7),(2.3,-7.55,-2.9),(4.4,-7.5,-1.9),(5.2,-7.2,.4),(4.5,-6.5,2.5),(3.6,-4.9,3.5),(3.5,-3.0,3.9)];TR=[1.5,1.88,1.84,1.50,1.32,1.20,1.10,.98,.84,.70,.55,.42,.32]
    add(scales(TP,TR,n=sb(22,9),sub=sb(5,2),flat=.80),SCALE,16)
    F=[fan((3.5,-3.2,3.9),(-.8,.75,.5),(-.4,-.2,1),4.4,.5,.42,sb(8,4)),fan((3.5,-3.2,3.9),(.9,.62,.45),(-.4,-.2,1),4.4,.5,.42,sb(8,4))]
    for s in(1,-1):F.append(fan((s*1.7,.9,.1),(s*.75,-.75,-.25),(s*.4,.2,1),2.6,.9,.55,sb(6,4)))
    F.append(fan((0,-1.6,-.9),(0,-.35,-1),(1,0,0),2.0,1.4,.5,sb(6,3)));F.append(fan((2.3,-7.2,-3.6),(.0,.55,-.8),(1,0,.2),1.7,1.2,.5,sb(6,3)));add(part(cat(*F)),DEEPB,49);
    # ---- belt of shells
    q_=p[(np.abs(p[:,1]-2.1)<.3)&(np.abs(p[:,0])<2.3)];wx,wz,cz=np.abs(q_[:,0]).max()+.04,(q_[:,2].max()-q_[:,2].min())/2+.04,(q_[:,2].max()+q_[:,2].min())/2;wx,wz,cz=max(wx,1.94),1.56,.05;print('waist',wx,wz,cz);B0=[];a_=np.linspace(0,2*np.pi,sb(40,14),endpoint=False)
    for o_,h in((-.1,-.36),(.16,-.36),(.24,-.24),(.14,0),(.24,.24),(.16,.36),(-.1,.36)):B0.append(np.stack([np.sin(a_)*(wx+o_),np.full(len(a_),2.0+h+.10*np.cos(a_)),np.cos(a_)*(wz+o_)+cz],1))
    bv,bf=tube(np.array(B0));G=[(bv,tri(bf))]
    def shell(c,z,y,s,m=9):  # a scallop
        R=[]
        for i in range(m*2+1):
            a=(i/(m*2)-.5)*2.5;rr_=(1+.07*(i%2==0))*s;R.append([[0,0,.02],[np.sin(a)*rr_*.55,np.cos(a)*rr_*.55,.30*s+.05*(i%2)*s],[np.sin(a)*rr_,np.cos(a)*rr_,.12*s+.06*(i%2)*s]])
        v_,f_=tube(np.array(R),False);v_,t_=thick(v_,tri(f_),.12*s,0);return frame(v_,A3(*c),y,z),t_
    G.append(shell((0,1.5,cz+wz+.22),(0,.1,1),(0,1,0),1.0));
    for s in(1,-1):G.append(shell((s*wx*.68,1.6,cz+wz*.74+.2),(s*.7,.1,.8),(0,1,0),.62,7))
    # ---- shoulder shells, collar, bracers, armlets
    for s,g in(('L',1),('R',-1)):
        a=J('upperarm01.'+s);ax=unit(J('lowerarm01.'+s)-a);out_=unit(A3(g*1,.55,.1))
        for j,(rr_,off) in enumerate(((1.06,0),(.93,.46),(.80,.86))):l=lathe([(rr_,-.30),(rr_+.10,-.22),(rr_*.99,-.02),(rr_*.78,.34),(rr_*.42,.60),(0,.68)],sb(22,8));G.append((frame(l[0],a+ax*(off+.05)+out_*(.12-.05*j),unit(out_-ax*.25*j),[0,0,1]),l[1]))
        G.append(fan(a+out_*.65,unit(out_+A3(0,.35,-.35)),(0,0,1),1.7,.5,.6,sb(6,4)))
        e=J('lowerarm01.'+s);w=J('wrist.'+s);d=unit(w-e);l=lathe([(.46,0),(.55,.05),(.52,.2),(.41,1.2),(.48,1.32),(.38,1.4)],sb(16,7));G.append((frame(l[0],e+d*.95,d,[0,0,1]),l[1]));G.append(fan(e+d*1.0+unit(np.cross(d,[0,0,1]))*(-g)*.4,unit(-d*.7+np.cross([0,0,1],d)*g),(0,0,1),1.3,.35,.5,sb(5,3)))
    nk=J('neck01');G.append((lambda l:(frame(l[0],nk+[0,-.28,.05],unit(A3(0,1,.18)),[0,0,1]),l[1]))(lathe([(1.55,-.42),(1.62,-.30),(1.05,.10),(.82,.42),(.92,.52),(.74,.55)],sb(26,9))))
    G.append(shell(nk+A3(0,-1.15,1.18),(0,.35,1),(0,1,0),.78))
    # ---- helmet: a cap with cheek guards, a high crest and two ear fins. A beard below
    hm=limb_mask(v0,['head'])[bi]>.6;hc=(v0[bi][hm].min(0)+v0[bi][hm].max(0))/2;hc[0]=0;S_=Skull(v0,bi,hc+[0,-.05,0]);HM,HR=head_map(v0,v,bi);R=[];nn=sb(44,16)
    for j in range(sb(14,6)):
        row=[];q_=j/(sb(14,6)-1)
        for i in range(nn):az=i/nn*360-180;lo_=np.interp(abs(az),[0,16,26,48,62,80,105,140,180],[24,20,16,14,-34,-38,-10,-34,-40]);row.append(S_(D(az,lo_+(89.5-lo_)*q_**.9),.16+.05*np.exp(-(q_/.08)**2)))
        R.append(row)
    a,f=tube(np.array(R));cap=thick(a,tri(f),.10,0);G.append((HM(cap[0]),cap[1]))
    H=[fan(S_(D(0,62),.1),D(0,96),(1,0,0),2.7,2.0,.85,sb(11,5),curl=0,taper=.35)]
    for s in(1,-1):H.append(fan(S_(D(s*88,6),.18),unit(A3(s*.75,.55,-.75)),(s*.4,.1,1),2.5,.7,.60,sb(8,4)))
    h=cat(*H);G.append((HM(h[0]),h[1]));g_=cat(*G);add(part(g_),GOLD,10)
    BD=[];rg=np.random.default_rng(3)
    for row in range(3):
        n_=13-row*2
        for i in range(n_):
            q_=i/(n_-1)*2-1;p0=S_(D(q_*(62-row*10),-36-row*7+13*abs(q_)**2),.02);ln_=np.interp(abs(q_),[0,.4,1],[1.9,1.3,.6])*(1-.10*row)*(.9+.2*rg.random());w_=[p0]
            for k_ in range(1,7):u=k_/6;w_.append(p0+A3(-.25*q_*u,-ln_*u,.30*np.sin(u*2.2)+.10*row)+A3(.13*np.sin(u*9+i*1.7+row),0,.06*np.cos(u*8+i)))
            BD.append(sweep(w_,np.interp(np.linspace(0,1,7),[0,.25,.65,1],[.13,.19,.14,.02]),n=7,sub=2))
    for s_ in(1,-1):
        for j_ in range(2):BD.append(sweep([S_(D(s_*(3+u*(24+j_*3)),np.interp(u,[0,.4,1],[-20,-22,-40-j_*6])),.05+.12*np.sin(u*2.6)) for u in np.linspace(0,1,7)],[.05,.12,.15,.14,.11,.07,.02],n=7,sub=2))
    bd=fuse(BD,.055,1,.4);add(part(less((HM(bd[0]),bd[1]),N(2600))),'#cfe0de',42)
    # ---- trident
    g=grip(J,'R');x_,z_=g[0],g[2];M=[lathe([(0,-8.2),(.34,-8.1),(.22,-7.5),(.17,-6),(.17,10.2),(.30,10.4),(.42,10.7),(.28,11.0),(0,11.05)],sb(12,6))]
    for y in(-4,0,3.4,8.2):M.append((lathe([(.1,-.24),(.27,-.16),(.33,0),(.27,.16),(.1,.24)],sb(12,6))[0]+[0,y,0],lathe([(.1,-.24),(.27,-.16),(.33,0),(.27,.16),(.1,.24)],sb(12,6))[1]))
    M.append(sweep([(0,10.8,0),(0,12.4,0),(0,14.2,0)],[.22,.18,.14],n=6,sub=1));
    for s in(1,-1):M.append(sweep([(0,10.9,0),(s*.8,10.95,0),(s*1.45,11.6,0),(s*1.35,12.6,0),(s*1.25,13.5,0)],[.24,.24,.22,.17,.13],n=7,sub=sb(4,1)))
    def barb(x,y,h):l=lathe([(.10,0),(.40,-.25),(.30,.15),(0,h)],4);return l[0]*[1,1,.5]+[x,y,0],l[1]
    M+=[barb(0,14.1,1.9),barb(1.25,13.4,1.6),barb(-1.25,13.4,1.6)];tr=cat(*M);add(part((tr[0]+[x_,0,z_],tr[1])),GOLD,10);gm=ball((x_,10.72,z_),(.62,.62,.62),sb(8,4));add(part(gm),GLOW,41)
    print('merman',sum(len(p[0][1]) for p in out),'fl');return [((np.asarray(p_[0])+[0,8.25,0],np.asarray(p_[1]),*p_[2:]),c,k,f) for p_,c,k,f in out]
def seadragon(lo=False):
    out=[];add=lambda p,c,k,f=0:out.append((p,c,k,f));sb=lambda a,b:a if not lo else b;H=skull();q=1 if not lo else 2.6
    # the head sits high on an S-shaped neck, the body lies in two coils
    P_=[(.6,9.2,2.3),(.4,9.7,1.2),(0,9.3,-.4),(-.4,7.6,-1.3),(-.3,5.6,-.6),(.2,4.0,.7),(1.2,2.7,1.6),(2.7,1.7,.6),(2.8,1.25,-1.6),(.8,1.1,-3.0),(-1.9,1.05,-2.4),(-3.3,1.0,0),(-2.4,.95,2.5),(.2,.9,3.6),(2.9,.8,3.0),(4.4,.75,.6),(4.4,.7,-2.2),(2.6,.8,-4.4),(.2,1.7,-5.2),(-1.6,3.2,-4.9),(-2.2,4.6,-4.2)]
    R_=[.95,1.0,1.02,1.05,1.12,1.22,1.28,1.30,1.28,1.24,1.2,1.12,1.04,.96,.88,.80,.70,.58,.46,.34,.22];add(scales(P_,R_,n=sb(20,8),sub=sb(5,2)),SCALE,16)
    L=lambda v:frame(np.asarray(v)*1.12,A3(.6,9.25,2.2),unit(A3(-.03,1,.18)),unit(A3(.12,-.12,1)));hd=lambda m,n:(L(less(m,int(n/q))[0]),less(m,int(n/q))[1])
    add(part(cat(hd(H['up'],2600),hd(H['jaw'],1300))),SCALE,16);add(part(cat(hd(H['tup'],900),hd(H['tlo'],900))),'#f4f8f4',42);add(part(hd(H['eye'],160)),GLOW,41)
    c=CubicSpline(np.linspace(0,1,len(P_)),np.array(P_));F=[];n=sb(22,8)
    for i in range(n):
        u=.045+.80*i/n;p=c(u);t=unit(c(u-.01)-c(u+.01));up=A3(0,1,0) if u>.30 else unit(A3(0,.35,-1));up=unit(up-t*(up@t));r=np.interp(u*20,range(21),R_);F.append(fan(p+up*r*.8,unit(up-t*.75),np.cross(up,t),1.9*(1-.5*u),.9,.42,sb(5,3),curl=0))
    for s in(1,-1):
        F.append(fan(L(A3(s*1.0,.7,-.3)[None])[0],L(A3(s*2.6,1.5,-2.2)[None])[0]-L(A3(s*1.0,.7,-.3)[None])[0],(0,.4,1),3.0,.7,.62,sb(8,4)));F.append(fan(L(A3(s*.9,-.3,.1)[None])[0],L(A3(s*2.2,-1.2,-1.6)[None])[0]-L(A3(s*.9,-.3,.1)[None])[0],(0,.4,1),1.9,.5,.55,sb(6,3)))
    e=A3(*P_[-1]);F.append(fan(e-[0,.3,0],(-.75,.8,.25),(.3,.2,1),3.0,.5,.55,sb(8,4)));F.append(fan(e-[0,.3,0],(.55,.9,.3),(.3,.2,1),3.0,.5,.5,sb(8,4)));add(part(cat(*F)),DEEPB,49)
    G=[]
    for s in(1,-1):
        for P,r in(([(.52,1.2,.35),(.95,2.1,-.55),(1.3,2.9,-1.9),(1.2,3.7,-3.3)],.32),([(1.05,.55,-.05),(1.75,.75,-.8),(2.2,1.2,-1.8)],.2)):h=hornP([(s*a,b,d) for a,b,d in P],r,sb(8,5),sb(3,1));G.append((L(h[0]),h[1]))
    for u in(.18,.215,.25):
        p=c(u);t=unit(c(u+.01)-c(u-.01));r=np.interp(u*20,range(21),R_);l=lathe([(r*1.0,-.22),(r*1.12,-.15),(r*1.12,.15),(r*1.0,.22)],sb(20,8));G.append((frame(l[0],p,t,[1,0,0]),l[1]))
    add(part(cat(*G)),GOLD,10);print('dragon',sum(len(p[0][1]) for p in out));return out
if __name__=='__main__':
    P=Pack();V=[]
    for nm,f in(('merman',merman),('seadragon',seadragon)):
        bl.reset();hi=f();bl.reset();lo=f(True)
        for m,L in((nm,hi),(nm+'~',lo)):
            for p,c,k,fl in L:P.add(m,(p[0],p[1],p[2] if len(p)>2 else None),c,k,fl)
        V.append((nm,hi,lo))
    P.save(sys.argv[1]);pc={PEARL:'#e6ecea'}
    for nm,hi,lo in V:view(nm+'.png',[(p,c,True) for p,c,k,f in hi],[((0,10 if nm=='merman' else 5,0),46 if nm=='merman' else 30,a,6,50) for a in(-15,50)]+[((0,16 if nm=='merman' else 9,1),17,-20,2,50)],560,760,6)
