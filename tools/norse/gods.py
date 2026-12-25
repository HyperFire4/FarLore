"""The gods in the hall of the gods: Odin on his throne, Thor, Tyr, Heimdall and Freyja, and Odin's wolves and ravens.
Human units (1 = 10 cm), feet on y = 0. python gods.py thor tyr heimdall odin freyja wolf raven"""
from seated import *
from wfig import arm
from hair import wing,wingfeather
def tufts(S,rows=7,top=None,n=40,L=1.15,reach=1.35):
    """a mantle of fur over chest and shoulders: rows of pointed tufts that lie on the body like tiles"""
    v0=S['v0'];tg=[f for f in S['tights'] if v0[f][:,1].min()>4.6];o,_=bl.mesh('a',v0,tg);bl.mod(o,'SUBSURF',levels=1,render_levels=1);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',S['v'],tg);bl.mod(o,'SUBSURF',levels=1,render_levels=1);p,_=bl.ev(o);bpy.data.objects.remove(o)
    nn=normals(p,t);sx=joint(v0,'upperarm01.L')[0];nk=joint(v0,'neck01')[1];c=p.mean(0);rng=np.random.default_rng(3);M=[]
    # distance from the neck, along the body
    q=np.stack([r[:,0]/(sx+reach),(r[:,1]-nk)/3.0,(r[:,2]-0)/2.4],1);d=np.hypot(np.abs(q[:,0]),np.clip(-q[:,1],0,9)*.62);an=np.arctan2(r[:,0]/(sx+.8),r[:,2]+.1)
    for j in range(rows):
        lv=.98-(j/rows)*.70;m=n-j*2
        for i in range(m):
            a=((i+.5*(j%2))/m*2-1)*np.pi;k=np.argmin((np.angle(np.exp(1j*(an-a)))*1.1)**2+((d-lv)*2.2)**2);P0,N0=p[k],nn[k];out_=unit(A3(P0[0]-S['J']('neck01')[0],0,P0[2]-S['J']('neck01')[2]+.3)+A3(1e-3,0,0));dn=unit(A3(0,-1,0)+out_*.42+N0*.30+A3(rng.normal()*.12,0,rng.normal()*.12));b=P0+N0*(.20+.07*(rows-j)*.3);l=L*(.85+.35*rng.random())
            M.append(sweep([b-dn*.25,b+dn*l*.35+N0*.16,b+dn*l*.75+N0*.10,b+dn*l],[.20,.36,.26,.02],n=6,sub=2,flat=.5,up=N0))
    return cat(*M)
def over(h,o):
    """the beard lies on the breastplate and does not go through it"""
    v,t=h;v=v.copy();p=np.asarray(o['plate'][0]);p=p[p[:,2]>.3];k=cKDTree(p[:,:2]);d,i=k.query(v[:,:2],k=6);m=(v[:,2]>.4)&(d[:,0]<.25);top=p[i][:,:,2].max(1);need=np.clip(top+.10-v[:,2],0,None);
    # a whole strand moves, its front by less than its back, so that it keeps its thickness
    v[m,2]=np.where(need[m]>0,top[m]+.10+.35*(1-np.exp(-np.clip(v[m,2]-top[m]+1.2,0,None))),v[m,2]);return v,t
def belted(S,o):
    """northern clothes in place of the southern ones"""
    for k in('straps','studs','crest','clasp','broL','broR','greL','greR','collar','trims'):o.pop(k,None)
    for k in list(o):
        if k.startswith('pau'):o.pop(k)
    o['fur']=tufts(S)
    # bands wound round the lower legs, and fur at the top of the boots
    W_=[]
    for s in 'LR':
        a,b=S['J']('lowerleg01.'+s),S['J']('foot.'+s);q=S['v'][S['bi']];d=unit(b-a);L=np.linalg.norm(b-a);x=unit(np.cross(d,[0,0,1]));z=np.cross(x,d);u=(q-a)@d;P=[];R0=[]
        for i in range(97):
            t=.10+.80*i/96;th=i/96*2*np.pi*7;w=x*np.sin(th)+z*np.cos(th);m=(np.abs(u-t*L)<.32)&(np.linalg.norm(q-a-np.outer(u,d),axis=1)<1.3);R0.append(((q[m]-a)@w).max() if m.any() else .5);P.append((a+d*L*t,w))
        R0=np.convolve(np.r_[[R0[0]]*3,R0,[R0[-1]]*3],np.ones(7)/7,'valid');W_.append(sweep([c+w*(r+.02) for (c,w),r in zip(P,R0)],[.17]*97,n=6,sub=1))
        for i in range(15):
            th=2*np.pi*i/15;w=x*np.sin(th)+z*np.cos(th);t=.10;m=(np.abs(u-t*L)<.4)&(np.linalg.norm(q-a-np.outer(u,d),axis=1)<1.3);r=((q[m]-a)@w).max();c=a+d*L*t+w*(r+.02);W_.append(sweep([c-d*.35,c+w*.24+d*.1,c+w*.18+d*.75],[.16,.30,.03],n=6,sub=1))
    o['cloth']=cat(*W_);bk=[]
    return o
def stand(P,T,seed,beard,top=False,cape=True,broken=(),keep=None):
    S=setup(T,P);o=belted(S,armour(S,cape));S['sk']=Skull(S['v0'],S['bi'],center(S['v0'],S['bi'])+[0,-.05,0])
    h,sk=groom(S['v0'],S['bi'],seed,beard,.2,.036,top);o['hair']=over((S['HM'](h[0]),h[1]),o);S['sk']=sk
    o['skin']=bare(S,lambda q,a:(a.max()>.3 or np.abs(q[:,0]).max()>2.3 or q.mean(0)[1]>6.3 or(-6.9<q.mean(0)[1]<1.2)) and (keep is None or keep(q)),.4);o['eye']=EYES(S);return S,o
def helm(S,brow=30,nose=True,wings=0,horns=0):
    """an iron helmet with a ridge over it, a rim with rings round the eyes, and wings or the horns of a ram"""
    sk=S['sk'];E=lambda a:np.interp(abs(a),[0,30,60,95,140,180],[brow,brow-3,brow-10,-8,-26,-30]);R=[]
    for j in range(13):R.append([sk(D(i/48*360-180,E(i/48*360-180)+(89-E(i/48*360-180))*(j/12)**.9),.40+.05*np.sin(np.pi*min(1,j/9))) for i in range(48)])
    v,f=tube(np.array(R));M=[thick(v,tri(f),.12,-1)];ring=[sk(D(a,E(a)),.42) for a in np.linspace(-180,180,41)];M.append(sweep(ring,[.12]*41,n=7,sub=2));rg=[sk(D(0,a) if a<90 else D(180,180-a),.47) for a in np.linspace(brow,200,20)];M.append(sweep(rg,[.17]*20,n=6,sub=2));M.append(sweep([sk(D(a,np.interp(abs(a),[0,90],[80,-5])),.46) for a in np.linspace(-90,90,21)],[.13]*21,n=6,sub=2))
    if nose:
        M.append(sweep([sk(D(0,brow+3),.45),sk(D(0,8),.40),sk(D(0,-8),.44)],[.15,.17,.13],n=6,sub=4))
        for s in(1,-1):M.append(sweep([sk(D(s*2,14),.30),sk(D(s*11,17),.30),sk(D(s*28,16),.28),sk(D(s*42,8),.24),sk(D(s*46,-3),.22)],[.13,.14,.13,.12,.08],n=7,sub=3));M.append(sweep([sk(D(s*84,10),.24),sk(D(s*78,-12),.20),sk(D(s*62,-32),.16)],[.36,.34,.10],n=8,sub=3,flat=.35,up=D(s*78,0)))
    if wings:
        for s in(1,-1):b=sk(D(s*80,24),.30);w=wing(b,b+A3(s*.35,.6,-.35)*wings,b+A3(s*.62,1.5,-.8)*wings,b+A3(s*.8,2.2,-1.15)*wings,(s*1,-.12,.35),1.9*wings,1.15*wings,(s*.05,.25,-1),m=s,arm=.8,cov=3);M.append(w)
    if horns:
        for s in(1,-1):
            b=sk(D(s*72,38),.2);P=[]
            for k in range(22):u=k/21;th=u*2*np.pi*1.22;r=1.02*(1-.62*u);P.append(b+A3(s*(.25+1.0*u+.12*np.sin(th)),-.30+np.cos(th)*r-.2+.05,-np.sin(th)*r-.1))
            M.append(sweep(P,np.interp(np.linspace(0,1,22),[0,.6,1],[.50,.34,.04])*(1+.07*(np.arange(22)%2)),n=9,sub=2))
    a=cat(*M);return S['HM'](a[0]),a[1]
STAND={'spine01':[('x',1)],'neck01':[('x',5)],'head':[('x',12)],'upperleg01.L':[('z',2),('y',10)],'upperleg01.R':[('z',-2),('y',-10)]}
def box(c,s,b=.12):
    x,y,z=np.array(s,float)/2;R=[]
    for h,k in((-y,-b),(-y+b,0),(y-b,0),(y,-b)):R.append([[a*(x+k)-0,h,e*(z+k)] for a,e in((-1,1),(1,1),(1,-1),(-1,-1))])
    v,f=tube(np.array(R));t=tri(f);v=np.r_[v,[[0,-y,0],[0,y,0]]];k=16;t=np.r_[t,[[k,(i+1)%4,i] for i in range(4)],[[k+1,12+i,12+(i+1)%4] for i in range(4)]];return v+np.array(c),t
def outw(m):
    v,t=m;c=v.mean(0);a,b,d=(v[t[:,i]]-c for i in range(3));return (v,t) if np.einsum('ij,ij->i',a,np.cross(b,d)).sum()>0 else (v,t[:,::-1])
def thor():
    T={**KINGC,'macrodetails/universal-male-young-maxmuscle-averageweight':1.3};P,g=swordpose(T);S,o=stand(P,T,5,2.5,True);J=S['J'];c=(grip(J,'L')+grip(J,'R'))/2;c[0]=0;p_,t_=o['skin'];o['skin']=(p_+normals(p_,t_)*np.where((np.abs(p_[:,0])>1.9)&(p_[:,1]>9)&(p_[:,1]<15.2),np.clip((np.abs(p_[:,0])-1.9)/.5,0,1)*.20,0)[:,None],t_)
    # Mjolnir stands on an anvil before him
    y=c[1]-4.1;H=[outw(box((c[0],y-1.35,c[2]),(5.4,2.7,2.7),.30))]
    for q in(1,-1):H.append(outw(box((c[0]+q*2.35,y-1.35,c[2]),(.42,3.0,3.0),.16)))
    H.append(outw(box((c[0],y-1.35,c[2]),(.8,3.0,3.0),.16)));M=[sweep([c+[0,-4.3,0],c+[0,0,0],c+[0,1.35,0]],[.30,.27,.30],n=12,sub=3),ball(c+[0,1.5,0],(.46,.40,.46),9)]
    for k in[-3.7,-2.9,-2.1,-1.3,-.7,.7,1.05]:M.append(sweep([c+A3(np.sin(a)*.30,k,np.cos(a)*.30) for a in np.linspace(0,2*np.pi,17)],[.10]*17,n=6,sub=1))
    o['steel']=cat(*M);o['hammer']=cat(*H);b=y-2.7;zz=c[2];o['base']=cat(outw(box((0,b-.55,zz),(6.0,1.1,3.1),.15)),outw(box((0,b/2-.6,zz),(2.9,b-.9,1.9),.15)),outw(box((0,.5,zz),(4.6,1.0,2.9),.15)))
    band=[S['sk'](D(a,np.interp(abs(a),[0,60,110,180],[40,34,22,12])),.19) for a in np.linspace(-180,180,41)];b_=sweep(band,[.15]*41,n=7,sub=1);o['gold']=(S['HM'](b_[0]),b_[1]);return S,o
def tyr():
    v0=shape(KINGC);P=dict(STAND);P=arm(v0,P,'L',(.52,-.82,.18),(.02,-.10,1));P=aim_hand(v0,P,'L',(-.1,-.32,.75),(-.2,.75,.5));P.update(curl(v0,'L',(48,56,36),24));P=arm(v0,P,'R',(-.42,-.88,.22),(.72,.30,.62))
    hm=limb_mask(v0,[b for b in W if b.endswith('.R') and b.startswith(('finger','metacarpal','wrist'))]);bad={tuple(np.round(v0[i],4)) for i in np.nonzero(hm>.5)[0]}
    S,o=stand(P,KINGC,3,1.5,keep=lambda q:not any(tuple(np.round(p,4)) in bad for p in q));J=S['J'];w,e=J('wrist.R'),J('lowerarm01.R');d=unit(w-e);l=lathe([(0,.0),(.42,.0),(.52,.12),(.46,.26),(.42,1.0),(.52,1.12),(.50,1.24),(.30,1.38),(0,1.42)],22);o['gold']=(frame(l[0],w-d*1.25,d,[0,1,0]),l[1])
    c=grip(J,'L');o['sword']=sword(c);o['steel']=helm(S,34);return S,o
def heimdall():
    T={**KINGC,'macrodetails/caucasian-male-young':.4,'macrodetails/caucasian-male-old':.6};v0=shape(T);P=dict(STAND);P['head']=[('x',4)];P=arm(v0,P,'R',(-.62,-.60,.50),(.40,.80,.42));P=aim_hand(v0,P,'R',(.55,.62,.45),(-.2,-.25,.95));P.update(curl(v0,'R',(52,64,42),24));P=arm(v0,P,'L',(.46,-.88,.05),(.22,-.90,.40));P=aim_hand(v0,P,'L',(.05,-.75,.65),(-.75,.1,.5));P.update(curl(v0,'L',(30,44,30),16))
    S,o=stand(P,T,9,2.9);J=S['J'];g=grip(J,'R');m=S['HM'](np.array([S['sk'](D(0,-30),.25)]))[0];print('mouth',m,'grip',g);d=unit(g-m);far_=g+A3(-1.6,.6,2.2);pts=[m,m+(g-m)*.5+A3(0,-.1,.12),g,far_,far_+A3(-1.1,1.7,1.1),far_+A3(-1.3,3.4,.9)];rr=[.10,.17,.25,.44,.66,1.02];H=[sweep(pts,rr,n=16,sub=5)]
    for k,r in((3,.50),(4,.74),(5,1.10)):a=unit(np.array(pts[min(5,k+1)])-pts[k-1]);l=lathe([(r*.9,-.16),(r,-.14),(r+.05,0),(r,.14),(r*.9,.16)],18);H.append((frame(l[0],np.array(pts[k]),a,[0,0,1]),l[1]))
    o['gold']=cat(*H);w=J('finger3-1.L');r_=(w[1]+.25)/2;c=A3(w[0]+.5,r_,w[2]+.30);sh=lathe([(0,-.12),(3.95,-.12),(4.15,0),(4.15,.16),(3.9,.26),(3.7,.20),(2.4,.34),(2.3,.44),(2.1,.36),(1.15,.45),(1.0,.75),(.6,1.0),(0,1.1)],40);q=r_/4.15;o['shield']=(frame(sh[0]*[q,1,q],c,(0,.10,1),[0,1,0]),sh[1]);k=[]
    for i in range(8):
        a=i*np.pi/4;t=A3(np.sin(a),np.cos(a),0);k.append(sweep([c+q*t*1.1+A3(0,0,.44),c+q*t*2.2+np.cross(t,[0,0,1])*.35+A3(0,-.0,.46),c+q*t*3.7+A3(0,0,.34)],[.16,.2,.12],n=6,sub=3))
    o['steel']=cat(helm(S,34,horns=1),*k);return S,o
def odin():
    v0=shape(KINGB)
    def base():
        P={'spine05':[('x',4)],'spine01':[('x',1)],'neck01':[('x',4)],'head':[('x',10)]}
        for s,g in(('L',1),('R',-1)):P['upperleg01.'+s]=[('x',-88),('y',g*9)];P['lowerleg01.'+s]=[('x',86)];P['foot.'+s]=[('x',2)]
        return P
    def mk(q):
        P=base()
        for s,g in(('L',1),):P['upperarm01.'+s]=[('z',g*q[0]),('x',q[1]),('y',g*q[2])];P['lowerarm01.'+s]=[('x',q[3]),('y',g*q[4])]
        return P
    _,Q,Tr=pose(v0,base());K=at(v0,Q,Tr,'lowerleg01.L');A=at(v0,Q,Tr,'upperarm01.L');q=hands(v0,mk,np.array([A[0]+.75,K[1]+1.75,K[2]-1.1]),np.array([A[0]+.8,K[1]+1.9,A[2]-.1]));P=mk(q);P=aim_hand(v0,P,'L',(.02,-.06,1),(-1,.12,.1));P.update(curl(v0,'L',[(14,22,16),(16,26,18),(18,30,20),(24,34,24)],8))
    P=arm(v0,P,'R',(-.60,-.70,.38),(-.10,.42,.90));P=aim_hand(v0,P,'R',(-.05,.12,1),(0,1,0));P.update(curl(v0,'R',(58,72,48),30))
    S=setup(KINGB,P);o=armour(S)
    for k in list(o):
        if k in('tunic','straps','studs','crest','clasp','broL','broR','greL','greR','collar','trims') or k.startswith('pau'):o.pop(k)
    o['fur']=tufts(S,8,n=42,L=1.4,reach=1.6);o['cape']=lap(S);h,sk=groom(S['v0'],S['bi'],11,4.2,.2,.036);S['sk']=sk;o['hair']=over((S['HM'](h[0]),h[1]),o);o['skin']=bare(S,lambda q,a:a.max()>.3 or np.abs(q[:,0]).max()>2.3 or(-6.9<q.mean(0)[1]<1.2) or q.mean(0)[1]>6.3,.4);e=sub(S['v'],faces('helper-l-eye'),1);o['eye']=e
    # the lost eye: a patch, with its strap
    H=S['HM'];l=lathe([(0,-.10),(.40,-.10),(.46,0),(.36,.10),(0,.16)],14);k=[(frame(l[0]*[1,1,.85],sk(D(-19,4),.10),D(-22,2),[0,1,0]),l[1]),sweep([sk(D(a,b),.16) for a,b in((-19,14),(0,25),(30,37),(70,38))],[.07]*4,n=6,sub=4),sweep([sk(D(a,b),.16) for a,b in((-19,-8),(-50,-10),(-85,-8))],[.07]*3,n=6,sub=4)];k=cat(*k);o['straps']=(H(k[0]),k[1])
    o['gold']=helm(S,36,nose=False,wings=1.7);g=grip(S['J'],'R');x,z=g[0],g[2];y=g[1]+9.0;Sp=[sweep([[x,0,z],[x,y*.5,z],[x,y,z]],[.22,.24,.22],n=10,sub=4)];pr=[(-1,0,0),(0,0,1),(1,0,0),(0,0,-1)];R=[]
    for yy,w,d in((y-.3,.20,.2),(y+.5,.34,.2),(y+1.1,1.0,.24),(y+2.2,.72,.2),(y+4.6,.02,.02)):R.append([[x+a*w,yy,z+b*d] for a,_,b in pr])
    v,f=tube(np.array(R));Sp.append(outw((v,tri(f))))
    for yy in(y-.6,y-1.4,g[1]+1.0,g[1]-1.0):l=lathe([(.2,-.18),(.38,-.12),(.38,.12),(.2,.18)],12);Sp.append((l[0]+[x,yy,z],l[1]))
    o['steel']=cat(*Sp);return S,o
def freyja():
    import kings as KG,goddess3 as G3
    X=KG.posed('queen');c0=G3.crown
    def cr():
        a,b=c0();return a,(b[0]*0+a[0].mean(0)+np.random.default_rng(1).normal(size=b[0].shape)*.01,b[1])
    G3.crown=cr;hi,b=KG.build('queen',X);o={};n={KG.STONE:'skin',KG.ROBE:'tunic',KG.WRAP:'cape',KG.HAIR:'hair',KG.GOLD:'gold','#ff9a1e':'eye','#e8842c':'gold'}
    for p,c,k,f in hi:
        q=(np.asarray(p[0]),np.asarray(p[1]));kk=n[c]
        if len(q[0]) and np.ptp(q[0],0).max()<.3:continue
        o[kk]=cat(o[kk],q) if kk in o else q
    # the cloak of falcon feathers, folded on her back like two wings
    v0,v,Q,Tr=X;fl=v0[np.unique(np.concatenate(faces('body')))][:,1].min();J=lambda b_:at(v0,Q,Tr,b_)-[0,fl,0];M=[]
    for s in(1,-1):a=J('spine01')+A3(s*.5,.7,-1.15);M.append(wing(a,a+A3(s*1.7,2.3,-.7),a+A3(s*3.4,3.3,-.6),a+A3(s*4.3,.6,-.3),(s*.12,.02,1),11.0,7.6,(s*.16,-1,-.05),m=s,cov=5))
    o['wing']=cat(*M);return dict(J=J,bowl=b),o
def wolf():
    """he sits upright, watching"""
    B=[sweep([(0,1.3,-2.6),(0,2.2,-1.9),(0,4.0,-.7),(0,5.6,.25),(0,6.9,.75),(0,7.7,1.1)],[1.25,1.75,1.70,1.45,1.12,.85],n=16,sub=4,flat=1.0),ball((0,7.85,1.35),(1.02,.92,1.05),12),sweep([(0,7.7,1.7),(0,7.45,2.7),(0,7.32,3.45)],[.78,.52,.38],n=12,sub=4),sweep([(0,7.05,1.9),(0,6.95,2.7),(0,6.98,3.2)],[.5,.34,.22],n=10,sub=3),ball((0,7.52,3.62),(.27,.22,.24),8)]
    for s in(1,-1):
        B+=[ball((s*1.25,2.15,-1.45),(1.05,1.65,1.75),14),sweep([(s*.95,5.2,.45),(s*1.05,3.4,.75),(s*1.0,1.7,.85),(s*1.0,.45,.95),(s*1.0,.28,1.55)],[.85,.62,.44,.36,.42],n=10,sub=4),ball((s*1.0,.30,1.6),(.50,.32,.66),9),ball((s*1.7,.30,.35),(.48,.30,1.05),9),sweep([(s*.55,8.35,1.05),(s*.76,8.95,.9),(s*.84,9.45,.85)],[.55,.38,.05],n=8,sub=3,flat=.5),sweep([(s*.10,8.18,2.25),(s*.42,8.2,2.05),(s*.72,8.0,1.75)],[.14,.17,.10],n=7,sub=3)]
    B.append(sweep([(0,1.0,-3.2),(.6,.55,-4.2),(1.7,.5,-4.3),(2.7,.45,-3.3),(3.0,.42,-2.0)],[.6,.75,.72,.6,.08],n=10,sub=4));rng=np.random.default_rng(2)
    for y,r,z in((7.2,1.05,.75),(6.6,1.35,.55),(6.0,1.55,.35),(5.3,1.62,.12),(4.6,1.72,-.25),(3.9,1.75,-.6)):
        n=17
        for i in range(n):
            a=2*np.pi*(i+.5*(y*2%2>1))/n+rng.normal()*.1;d=A3(np.sin(a),0,np.cos(a));p=A3(0,y,z)+d*(r*.92);B.append(sweep([p+[0,.3,0],p+d*.24+[0,-.35,0],p+d*.30+[0,-1.05-.3*rng.random(),0]],[.18,.27,.02],n=6,sub=2))
    f=fuse(B,.07,4,.5);E=[ball((s*.46,7.98,2.12),(.15,.11,.13),7) for s in(1,-1)];return {},{'body':f,'eye':cat(*E)}
def raven():
    B=[sweep([(0,2.3,-1.7),(0,2.9,-.6),(0,3.7,.4),(0,4.5,.9)],[.55,1.0,1.0,.70],n=14,sub=4),ball((0,4.85,1.1),(.62,.60,.72),10)]
    for i in range(20):a=(i%7/6-.5)*2.6;r=i//7;d=A3(np.sin(a),0,np.cos(a));p=A3(0,4.35-.32*r,.85-.12*r)+d*.62;B.append(sweep([p,p+d*.18+[0,-.3,0],p+d*.16+[0,-.75,0]],[.10,.15,.02],n=6,sub=2))
    f=fuse(B,.05,1,.4);M=[f];K_=[sweep([(0,4.92,1.6),(0,4.95,2.2),(0,4.72,2.85)],[.30,.22,.03],n=9,sub=4),sweep([(0,4.72,1.6),(0,4.68,2.2),(0,4.60,2.55)],[.20,.14,.03],n=8,sub=3)]
    for s in(1,-1):
        for r,(n,L,w,o_) in enumerate(((7,4.6,.55,.0),(7,3.1,.50,.10),(6,1.9,.46,.20),(5,1.1,.42,.28))):
            for i in range(n):q=i/(n-1);b=A3(s*(.92+.05*r),4.2-1.35*q,.75-.95*q)+A3(s*o_*.4,0,0);M.append(wingfeather(b,unit((-s*.03,-.62-.1*q,-1+.42*q)),(s*1,.25,.1),L*(1-.22*q),w,t=.06))
        for i in range(3):M.append(wingfeather(A3(s*(.12+.2*i),2.6,-1.3),unit((s*.05*i,-.55,-1)),(0,1,-.5),3.6,.5,t=.06))
        K_.append(sweep([(s*.42,2.5,.05),(s*.45,1.3,.3),(s*.45,.25,.2)],[.36,.17,.15],n=8,sub=3))
        for a in(-.45,0,.45):K_.append(sweep([(s*.45,.22,.2),(s*.45+np.sin(a)*.55,.24,.2+np.cos(a)*.55),(s*.45+np.sin(a)*1.0,.05,.2+np.cos(a)*1.0)],[.14,.13,.03],n=6,sub=2))
        K_.append(sweep([(s*.45,.22,.2),(s*.45,.2,-.3),(s*.45,.05,-.6)],[.14,.12,.03],n=6,sub=2))
    E=[ball((s*.50,5.0,1.45),(.11,.11,.11),7) for s in(1,-1)];return {},{'body':cat(*M),'steel':cat(*K_),'eye':cat(*E)}
C2={**COL,'fur':'#8d8a82','steel':'#8c98a8','gold':'#d8ae4a','hammer':'#8c98a8','base':'#7d828c','shield':'#a89a6a','wing':'#b8a888','cape':'#7f8794','eye':'#e8f4ff','straps':'#5a5450','skin':'#c0bcb0','plate':'#a4a69c'}
if __name__=='__main__':
    for n in sys.argv[1:]:
        bl.reset();S,o=globals()[n]();J=S.get('J');info={b:np.asarray(J(b)).tolist() for b in('head','wrist.R','wrist.L','foot.L','neck01')} if J else {}
        if 'bowl' in S:info['bowl']=S['bowl']
        o={k:(np.asarray(a,float),np.asarray(t,int)) for k,(a,t) in o.items()};pickle.dump((o,info),open('god_'+n+'.pkl','wb'));a=np.concatenate([x[0] for x in o.values()]);print(n,{k:len(x[1]) for k,x in o.items()},a.min(0).round(1),a.max(0).round(1),flush=True)
        L=[(x,C2.get(k,'#b4b49e'),k not in('base','wing','hammer')) for k,x in o.items()];big=n not in('wolf','raven');view('god_'+n+'.png',L,[((0,10.5,0),46,a,3,50) for a in(0,50,180)]+[((0,17 if n!='odin' else 14,0),15,18,2,50)] if big else [((0,4.6,0),22,a,5,50) for a in(0,60,150)],560,760,8)
