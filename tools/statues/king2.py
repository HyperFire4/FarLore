from king import *;from hair import *
import pickle
HM,HR=head_map(v0,v,bi);sk=Skull(v0,bi,[0,10.3,.55]);rng=np.random.default_rng(7)
def fine(fs,n=2):
    o,_=bl.mesh('a',v0,fs);bl.mod(o,'SUBSURF',levels=n,render_levels=n);r,t=bl.ev(o);o2,_=bl.mesh('b',v,fs);bl.mod(o2,'SUBSURF',levels=n,render_levels=n);p,_=bl.ev(o2);bpy.data.objects.remove(o);bpy.data.objects.remove(o2);return r,p,t
def shell(r,p,t,d,off,trim=.07,iters=0):
    """plate lying on the body where d>0, with a rolled edge"""
    if iters:
        o,_=bl.mesh('s',p,t);bl.mod(o,'SMOOTH',factor=.5,iterations=iters);p,_=bl.ev(o);bpy.data.objects.remove(o)
    n=normals(p,t);q=p+n*(off if np.ndim(off) else np.full(len(p),off))[:,None];k=d[t].max(1)>0;a=(q,t[k]);inner=(p+n*.02,t[k][:,::-1]);c=contour(q,t,d-.02,r=trim);return a,c
def plume(r,h,n,seed):  # a cluster of flame leaves
    pass
def capped(q,t):
    from collections import Counter
    e=[(f[i],f[(i+1)%3]) for f in t for i in range(3)];c=Counter(tuple(sorted(x)) for x in e);b=[x for x in e if c[tuple(sorted(x))]==1];k=len(q);m=q[[x[0] for x in b]].mean(0);print('cap',len(b));return np.r_[q,[m]],np.r_[t,[[y,x,k] for x,y in b]]
def build():
    out={};bl.reset()
    ce=lambda q:q.mean(0)
    # ---- skin that shows: head, neck, arms, hands, knees
    vis=[f for f in body if arms[f].max()>.3 or v0[f].mean(0)[1]>6.3 or (-6.9<v0[f].mean(0)[1]<1.2)];out['skin']=sub(v,vis,1)
    # ---- breastplate, shaped like the body
    tor=[f for f in tights if arms[f].max()<.97 and v0[f][:,1].max()<8.9 and v0[f][:,1].min()>1.6];r,p,t=fine(tor,3);x=np.abs(r[:,0]);Y=r[:,1];fr=1/(1+np.exp(-(r[:,2]-.25)*5))
    neck=fr*7.35+(1-fr)*7.9+.75*(x/1.15)**4;hole=2.06-.5*np.clip((Y-6.0)/1.6,0,1);low=2.95-.55*np.exp(-(x/.8)**2)*fr;d=np.minimum(np.minimum(neck-Y,hole-x),Y-low)
    off=np.full(len(r),.17);ridge=.05*np.exp(-(r[:,0]/.05)**2)*fr*(Y<6.9)
    # carved muscles a touch stronger than life
    ab=sum(.06*np.exp(-((x-.42)/.27)**4-((Y-y)/.24)**4) for y in(5.15,4.5,3.85))*fr;pec=.12*np.exp(-((x-.85)/.62)**4-((Y-6.45)/.5)**4)*fr;off=off+ab+pec-ridge
    out['plate'],tr=shell(r,p,t,d,off,.075,1)
    n=normals(p,t);trims=[tr]
    # carved flame on the chest and collar studs
    cp=[];F=np.nonzero((fr>.6)&(x<1.3)&(Y>4.6)&(Y<7.4))[0];kt=cKDTree(r[F][:,:2]);sf=p+n*off[:,None]
    for sx,h,w,ln_ in((0,1.75,.62,0),(.30,1.3,.42,.45),(-.30,1.3,.42,-.45),(.58,.85,.34,.9),(-.58,.85,.34,-.9)):
        l=flameleaf(w,h,.09,lean=np.sign(sx)*.5);o,_=bl.mesh('lf',*l);bl.mod(o,'SUBSURF',levels=1,render_levels=1);lv,lt=bl.ev(o);bpy.data.objects.remove(o);a=ln_*.55;X=sx*.35+lv[:,0]*np.cos(a)+lv[:,1]*np.sin(a);YY=5.35+abs(sx)*.25+lv[:,1]*np.cos(a)-lv[:,0]*np.sin(a);dd,ii=kt.query(np.stack([X,YY],1),k=4);wg=1/(dd+.02);wg/=wg.sum(1)[:,None];cp.append((np.einsum('ijk,ij->ik',sf[F][ii],wg)+np.einsum('ijk,ij->ik',n[F][ii],wg)*(.11+lv[:,2:]*1.2),lt))
    out['crest']=cat(*cp)
    # ---- belt
    wy=2.95;band=(np.abs(Y-wy)<.16);q=p[band];c0=ce(q);pn=np.cross(p[np.argmin((r[:,0]-1.5)**2+(Y-wy)**2+(r[:,2]-.2)**2)]-p[np.argmin((r[:,0]+1.5)**2+(Y-wy)**2+(r[:,2]-.2)**2)],[0,0,1.]);up=np.array([0,1,0.])
    th=np.linspace(-np.pi,np.pi,72,endpoint=False);a=np.arctan2(q[:,0]-c0[0],q[:,2]-c0[2]);rr=np.hypot(q[:,0]-c0[0],q[:,2]-c0[2]);R0=np.array([rr[np.abs((a-k+np.pi)%(2*np.pi)-np.pi)<.12].max() for k in th]);R0=(np.roll(R0,1)+2*R0+np.roll(R0,-1))/4+.2
    ring=lambda o,h:np.stack([c0[0]+np.sin(th)*(R0+o),np.full(72,c0[1]+h),c0[2]+np.cos(th)*(R0+o)],1);bv,bf=tube(np.array([ring(o,h) for o,h in[(-.1,-.3),(.1,-.3),(.16,-.22),(.08,-.14),(.08,.14),(.16,.22),(.1,.3),(-.1,.3)]]));disc=lathe([(0,-.05),(.5,-.05),(.5,.1),(.42,.18),(.36,.1),(0,.14)],28);zf=c0[2]+R0[36]+.2;out['belt']=cat((bv,tri(bf)),(disc[0][:,[0,2,1]]+[c0[0],c0[1],zf],disc[1][:,::-1]));lf=flameleaf(.44,.7,.09);out['clasp']=(lf[0]+[c0[0],c0[1]-.34,zf+.12],lf[1])
    # ---- tunic under the straps
    N=150;TH=np.linspace(-np.pi,np.pi,N,endpoint=False);rb=np.interp(TH,th,R0,period=2*np.pi);R=[];lt=[f for f in tights if arms[f].max()<.3];col,_=bl.mesh('legs',v,lt);tv,_t=sub(v,lt,1);run=np.zeros(N)
    for j in range(34):
        s=j/33;y=c0[1]-.05-s*4.5;pp=tv[np.abs(tv[:,1]-y)<.25]-c0;pa=np.arctan2(pp[:,0],pp[:,2]);pr=np.hypot(pp[:,0],pp[:,2]);h=np.array([(pr*np.cos(np.clip((pa-k+np.pi)%(2*np.pi)-np.pi,-1.5,1.5))).max() for k in TH])+.16;run=np.maximum(run,h);rad=np.maximum(run,rb+s*.55)+np.sin(TH*22)*.16*s**.6+np.sin(TH*9+1)*.1*s;R.append(np.stack([c0[0]+np.sin(TH)*rad,np.full(N,y),c0[2]+np.cos(TH)*rad],1))
    cv,cf=tube(np.array(R));cl,_=bl.mesh('tunic',cv,cf);pin=np.zeros(len(cv));pin[:N]=1;tu=sim(cl,pin,[col],frames=40,quality=5,self=False,wind=[((-.2,.05,-1),160)],bend=1.2,mass=.4);out['tunic']=thick(*tu,.07)
    # ---- leather strips lying on the tunic
    tv2=tu[0]-c0;ta=np.arctan2(tv2[:,0],tv2[:,2]);tr_=np.hypot(tv2[:,0],tv2[:,2]);S=[];tips=[]
    def rad(k,y):
        m=(np.abs((ta-k+np.pi)%(2*np.pi)-np.pi)<.16)&(np.abs(tv2[:,1]-y)<.3);return tr_[m].max() if m.any() else np.nan
    for lay,(ln,m,o,w) in enumerate([(3.0,22,.10,.52),(1.45,22,.24,.50)]):
        for i in range(m):
            k=2*np.pi*(i+.5*lay)/m-np.pi;ys=np.linspace(-.1,-ln,7);b0=np.interp(k,th,R0,period=2*np.pi);rs=[];last=b0
            for y in ys:
                q=rad(k,y);last=max(last,(q if q==q else last))
                rs.append(last+o)
            c=np.stack([c0[0]+np.sin(k)*np.array(rs),c0[1]+ys,c0[2]+np.cos(k)*np.array(rs)],1);sd=np.array([np.cos(k),0,-np.sin(k)]);nn=np.array([np.sin(k),0,np.cos(k)]);RR=[]
            for u,q in enumerate(c):ww=w*(.44+.09*u/6);RR.append([q-sd*ww-nn*.02,q-sd*ww*.8+nn*.06,q+sd*ww*.8+nn*.06,q+sd*ww-nn*.02,q-nn*.06])
            vv,ff=tube(np.array(RR));ff=tri(ff)[:,::-1];kk=len(vv);ff=np.r_[ff,[[0,1,2],[0,2,3],[0,3,4],[kk-5,kk-3,kk-4],[kk-5,kk-2,kk-3],[kk-5,kk-1,kk-2]]];S.append((vv,ff));l=lathe([(0,0),(.24,0),(.24,.07),(.15,.13),(0,.15)],10);tips.append((frame(l[0],c[-1]+nn*.05,nn,[0,1,0]),l[1]))
    out['straps']=cat(*S);out['studs']=cat(*tips)
    # ---- shoulder plates: a dome and two lames each side
    for s in'LR':
        fs=[f for f in tights if v0[f][:,1].min()>4.2 and (v0[f][:,0].mean()>0)==(s=='L')];r,p,t=fine(fs,3);a=joint(v0,'upperarm01.'+s);e=joint(v0,'lowerarm01.'+s);ax=(e-a)/np.linalg.norm(e-a);u=(r-a)@ax;top=(r-a)-np.outer(u,ax);upv=np.array([.35*(1 if s=='L' else -1),1,0.]);upv-=ax*(upv@ax);upv/=np.linalg.norm(upv);ht=(top@upv)
        for j,(u0,u1,o,cut) in enumerate([(-.75,.55,.40,-.35),(.42,1.05,.31,-.3),(.92,1.55,.23,-.25)]):
            dd=np.minimum(np.minimum(u-u0,u1-u),(ht-cut)*1.0);A,c=shell(r,p,t,dd,np.full(len(r),o)+.05*np.clip((u1-u)/(u1-u0),0,1)*0+.08*np.clip((u-u0)/(u1-u0),0,1),.06,6);out[f'pau{s}{j}']=A;trims.append(c)
    # ---- bracers and greaves and boots
    for s in'LR':
        fs=[f for f in body if limb_mask(v,['lowerarm01.'+s,'lowerarm02.'+s,'wrist.'+s])[f].min()>.2];r,p,t=fine(fs,2);a=joint(v0,'lowerarm01.'+s);e=joint(v0,'wrist.'+s);L=np.linalg.norm(e-a);u=(r-a)@((e-a)/L)/L;A,c=shell(r,p,t,np.minimum(u-.32,.93-u)*L,.10,.055,3);out['bra'+s]=A;trims.append(c)
        fs=[f for f in body if legm(s)[f].min()>.9 and v0[f][:,1].max()<-1.6];r,p,t=fine(fs,2);kn=joint(v0,'lowerleg01.'+s);an=joint(v0,'foot.'+s);L=np.linalg.norm(an-kn);u=(r-kn)@((an-kn)/L);fz=normals(r,t)[:,2];kneecap=.75*np.exp(-((r[:,0]-kn[0])/.45)**2)*(fz>0)
        dd=np.minimum(np.minimum(u+.05+kneecap,L*.93-u),(fz+.55)*1.2);A,c=shell(r,p,t,dd,.15+.07*np.exp(-((r[:,0]-np.interp(r[:,1],[an[1],kn[1]],[an[0],kn[0]]))/.10)**2)*(fz>0),.06,3);out['gre'+s]=A;trims.append(c)
        # boot: the toes melted into one shape
        fs=[f for f in body if (v0[f][:,0].mean()>0)==(s=='L') and v0[f][:,1].max()<-5.9];r,p,t=fine(fs,1);n=normals(p,t);q=p+n*.15;q,t=capped(q,t);o,_=bl.mesh('bt',q,t);bl.mod(o,'REMESH',mode='VOXEL',voxel_size=.07);bl.mod(o,'SMOOTH',factor=.5,iterations=7);bo=bl.ev(o);bpy.data.objects.remove(o);bo[0][:,1]=np.maximum(bo[0][:,1],-.02);out['boot'+s]=bo;sm=[];ft=J('foot.'+s)
    # ---- cape, pinned over both shoulders
    A,Bp=J('upperarm01.L'),J('upperarm01.R');nk=J('neck01');nu,nv=70,64;g=[];cv0=[]
    solid=cat(*[out[k] for k in out if k in('plate',) or k.startswith('pau')]);tree=cKDTree(solid[0]);allb,_=bl.mesh('bodycol',v,[f for f in tights if arms[f].max()<.8]);ac,_=bl.mesh('armor',*solid);tc,_=bl.mesh('tun',*cat(out['tunic'],out['straps']))
    m0=(A+Bp)/2+[0,0,0]
    for j in range(nv):
        t=j/(nv-1)
        for i in range(nu):
            q=i/(nu-1)*2-1;x=q*(2.35+1.9*t**.8);y0=m0[1]+.75-.55*abs(q)**2;z0=m0[2]-1.05+.25*abs(q)**2;g.append([m0[0]+x,y0-13.6*t,z0-.35*min(1,t*8)-1.3*t+.22*np.sin(q*26)*(.35+.65*t)])
    f=[[j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i] for j in range(nv-1) for i in range(nu-1)];cl,_=bl.mesh('cape',np.array(g),f);pin=np.zeros(len(g));pin[:nu]=1;pin[nu:2*nu]=.7;bpy.ops.mesh.primitive_plane_add(size=60);gr=bpy.context.object
    cw=sim(cl,pin,[allb,ac,tc,gr],frames=62,quality=6,self=False,wind=[((-.45,.12,-1),420)],bend=1.6,mass=.45,dist=.08);out['cape']=thick(*cw,.12)
    # rolled collar of the cape, lying from one shoulder to the other round the neck
    top=cw[0][:nu] if len(cw[0])>=nu else None;path=[]
    xs=np.linspace(-1,1,13);
    for q in xs:path.append([m0[0]+q*2.35,m0[1]+.75-.55*abs(q)**2+.05,m0[2]-1.05+.25*abs(q)**2])
    cl_=[sweep(path,[.24]*13,n=9,sub=2)]
    for s in(1,-1):
        S0=np.array([m0[0]+s*2.35,m0[1]+.2,m0[2]-.8]);i=[k for k in range(len(solid[0]))];fr_=np.array([m0[0]+s*1.55,m0[1]-.25,m0[2]+1.35]);k=tree.query(fr_)[1];F=solid[0][k];md=(S0+F)/2+[0,.75,0];kk=tree.query(md)[1];md=solid[0][kk]+[0,.16,0];cl_.append(sweep([S0,md,F+[0,0,.12]],[.24,.24,.16],n=9,sub=5));l=lathe([(0,-.08),(.36,-.04),(.36,.08),(.27,.16),(.2,.1),(0,.17)],20);out['bro'+('L' if s>0 else 'R')]=(frame(l[0],F+[0,0,.14],[s*.25,.3,1],[0,1,0]),l[1])
    out['collar']=fuse(cl_,.08,3);out['trims']=cat(*trims);return out
def head():
    M=[];K=np.array([0,-.35,-1.])
    for s in(1,-1):
        for i in range(13):  # swept back, a lion's mane
            q=i/12;a=D(s*4,44+q*100);sg=np.array([s*np.interp(q,[0,.5,1],[1.0,1.1,.7]),np.interp(q,[0,.35,1],[.35,.5,.5]),np.interp(q,[0,.4,1],[.25,.1,-.2])]);r=.14;w=[]
            for k in range(11):
                u=k/10;d=(1-u)*a+u*(K+np.array([s*(.55-.4*q),0,0]))+sg*np.sin(np.pi*u);w.append(sk(d,.06+.08*(i%2)+.05*np.sin(u*12+i)))
            e=w[-1]
            for k in range(1,6):u=k/5;w.append(e+np.array([s*(.12*np.sin(u*6+i))+s*.12*u,-1.5*u*(1-.3*q),-.12*u+.08*np.sin(u*7+i)]))
            M.append(sweep(w,np.interp(np.linspace(0,1,16),[0,.1,.6,.85,1],[r*.6,r,r,r*.8,.02]),n=7,sub=2))
        for i in range(6):  # over the ears and down the neck
            a=D(s*(80+i*17),20-i*6);w=[sk(a,.05)]
            for k in range(1,9):u=k/8;w.append(sk(D(s*(82+i*17+10*u),20-i*6-52*u),.12+.05*np.sin(u*9+i)+.08*(i%2))+np.array([0,-.5*u*u,0]))
            M.append(sweep(w,np.interp(np.linspace(0,1,9),[0,.2,.7,1],[.08,.14,.12,.02]),n=7,sub=2))
    R=[]
    for j in range(16):
        row=[]
        for i in range(30):az=i/30*360-180;lo=np.interp(abs(az),[0,40,70,88,105,140,180],[47,42,30,16,-6,-34,-40]);row.append(sk(D(az,lo+(89-lo)*(j/15)**.9),-.03+.1*min(1,j/3)))
        R.append(row)
    a,f=tube(np.array(R));M.append((a,tri(f)))
    # beard: rows of curling locks from ear to ear, longest under the chin, and a moustache
    for row in range(3):
        n=17-row*2
        for i in range(n):
            q=(i/(n-1)*2-1);az=q*(78-row*10);el=np.interp(abs(az),[0,25,50,78],[-50+row*7,-42+row*7,-26+row*6,-4+row*2]);p0=sk(D(az,el),.0);ln=np.interp(abs(q),[0,.35,1],[1.75,1.2,.5])*(1-.12*row);dn=np.array([-.22*q*.9,-1,.12*(1-abs(q))-.0]);w=[p0]
            for k in range(1,6):u=k/5;w.append(p0+dn*ln*u+D(az,0)*(.12+.05*row)*np.sin(u*np.pi*.8+.2)+np.array([.09*np.sin(u*6.5+i*1.3+row),0,.05*np.cos(u*6+i)]))
            M.append(sweep(w,np.interp(np.linspace(0,1,6),[0,.2,.6,1],[.09,.145,.12,.02]),n=7,sub=3))
    mo=v0[bi][(np.abs(v0[bi][:,0])<.05)&(limb_mask(v0,['head'])[bi]>.3)];
    for s in(1,-1):
        for j in range(2):
            w=[]
            for k in range(7):u=k/6;w.append(sk(D(s*(2+u*30),np.interp(u,[0,.4,1],[-32.5,-34,-50])-j*1.6),.02+.10*np.sin(u*np.pi*.8+.3)))
            M.append(sweep(w,[.05,.1,.11,.1,.08,.05,.02],n=7,sub=2))
        w=[sk(D(s*(8+k*7),np.interp(k,[0,2,4],[9,13,8.5])),.015) for k in range(5)];M.append(sweep(w,[.04,.07,.07,.05,.02],n=6,sub=2))
    h=fuse(M,.032,1,.4);out={'mane':(HM(h[0]),h[1])}
    R=[];n=64;E=lambda az:np.interp(abs(az),[0,60,110,180],[45,38,27,20])
    for o,hh in[(.12,-.1),(.30,-.1),(.35,-.02),(.27,.05),(.27,.27),(.35,.34),(.3,.42),(.12,.42)]:R.append([sk(D(i/n*360-180,E(i/n*360-180)),.08+o)+np.array([0,hh,0]) for i in range(n)])
    a,f=tube(np.array(R));lv=[];gm=[]
    for i in range(16):
        az=i*22.5;az=(az+180)%360-180;p=sk(D(az,E(az)),.33)+np.array([0,.3,0]);big=i%2==0;h=(1.75 if abs(az)<1 else 1.3) if big else .85;l=flameleaf(.52 if big else .4,h,.1,lean=.25*np.sign(az));lv.append((frame(l[0],p,D(az,76),D(az,0)),l[1]))
        if big:g=lathe([(0,-.05),(.13,0),(.1,.08),(0,.11)],8);gm.append((frame(g[0],sk(D(az,E(az)),.37)+np.array([0,.16,0]),D(az,0),[0,1,0]),g[1]))
    b=cat(*lv,*gm);out['crown']=(HM(a),tri(f));out['rays']=(HM(b[0]),b[1]);return out
def sceptre():
    g=grip(J,'R');M=[lathe([(0,0),(.3,.02),(.3,.3),(.18,.45),(.17,1),(.17,18.2),(.24,18.3),(.34,18.42),(.22,18.6),(.2,18.8),(.42,19.2),(.5,19.5),(.36,19.75),(0,19.8)],16)]
    for y in(4,8,11.5,17):M.append((lathe([(.1,-.2),(.24,-.14),(.29,0),(.24,.14),(.1,.2)],14)[0]+[0,y,0],lathe([(.1,-.2),(.24,-.14),(.29,0),(.24,.14),(.1,.2)],14)[1]))
    F=[]
    for i,(w,h,le,y) in enumerate([(1.0,2.7,0,19.4)]):l=flameleaf(w,h,.4);F.append((l[0]+[0,y,0],l[1]))
    for i in range(6):a=i*np.pi/3;l=flameleaf(.62,1.75,.14,lean=.2);d=np.array([np.sin(a),0,np.cos(a)]);F.append((frame(l[0],d*.3+[0,19.35,0],d*.55+[0,1,0],d),l[1]))
    a=cat(*M);b=cat(*F);o=np.array([g[0],0,g[2]]);return (a[0]+o,a[1]),(b[0]+o,b[1])
C={'skin':'#e8a848','plate':'#d98a2c','crest':'#ffc84a','belt':'#ffc84a','clasp':'#ff9020','tunic':'#c4521f','straps':'#b8641e','studs':'#ffc84a','cape':'#b8431c','collar':'#c4521f','trims':'#ffc84a','mane':'#c4701c','crown':'#ffc84a','rays':'#ffb030','staff':'#ffc84a','blaze':'#ffa028'}
if __name__=='__main__':
    out=build();out.update(head());out['staff'],out['blaze']=sceptre();pickle.dump(out,open('k_all.pkl','wb'));bl.reset()
    for k,(a,bb) in out.items():o,_=bl.mesh(k,a,bb);bl.smooth(o) if k not in('rays','straps','blaze') else 0;bl.color(o,C.get(k,'#d98a2c' if k[:3] in('pau','gre','bra') else '#ffc84a' if k[:3]=='bro' else '#8f4a1c'));print(k,len(bb),end='; ')
    bl.shot('k3.png',[((0,10.5,0),46,a,4,50) for a in(0,50,175)]+[(J('head')+[0,.4,0],11,10,4,50),([0,2,0],15,30,12,50)],600,800,10)
