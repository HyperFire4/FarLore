"""A stone king's head: heavy brow, blank eyes, combed hair, a long curling beard and a broken crown with a great gem.
Made in the rest pose of the body. Use map= to carry it to a posed head"""
from beastkit import *
EX='expression/units/caucasian/'
KINGA={'macrodetails/caucasian-male-young':.30,'macrodetails/caucasian-male-old':.70,'macrodetails/universal-male-young-maxmuscle-averageweight':1,'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions':1,'macrodetails/height/male-young-maxmuscle-averageweight-maxheight':.3,
 'nose/nose-greek-incr':.7,'nose/nose-scale-vert-incr':.35,'nose/nose-width2-incr':.5,'nose/nose-hump-incr':.35,'head/head-square':.7,'head/head-rectangular':.4,'eyebrows/eyebrows-trans-forward':1.0,'eyebrows/eyebrows-trans-down':.35,'cheek/l-cheek-bones-incr':.9,'cheek/r-cheek-bones-incr':.9,'cheek/l-cheek-inner-decr':.6,'cheek/r-cheek-inner-decr':.6,'chin/chin-width-incr':.4,
 EX+'eyebrows-left-down':.85,EX+'eyebrows-right-down':.85,EX+'mouth-depression':.35,'forehead/forehead-scale-vert-incr':.2}
KINGB={**KINGA,'macrodetails/caucasian-male-young':.05,'macrodetails/caucasian-male-old':.95,'nose/nose-greek-incr':.1,'nose/nose-hump-incr':.9,'nose/nose-point-down':.7,'head/head-square':.1,'head/head-rectangular':.9,'head/head-fat-decr':.8,EX+'eyebrows-left-down':.2,EX+'eyebrows-right-down':.2,EX+'eyebrows-left-inner-up':.7,EX+'eyebrows-right-inner-up':.7}
KINGC={**KINGA,'macrodetails/caucasian-male-young':.8,'macrodetails/caucasian-male-old':.2,'nose/nose-width3-incr':.6,'nose/nose-hump-incr':0,'head/head-square':1,'chin/chin-prominent-incr':.6,EX+'eyebrows-left-down':1.1,EX+'eyebrows-right-down':1.1}
def center(v0,bi):
    m=limb_mask(v0,['head'])[bi]>.6;c=(v0[bi][m].min(0)+v0[bi][m].max(0))/2;c[0]=0;return c
def lock(P,r,n=8,sub=3,g=.35):
    """one lock of hair: a tapering bar with two grooves along it"""
    v,f=sweep(P,r,n=n,sub=sub);return v,f
def groom(v0,bi,seed=7,beard=2.6,wild=.0,vox=.031,top=False):
    rng=np.random.default_rng(seed);sk=Skull(v0,bi,center(v0,bi)+[0,-.05,0]);M=[]
    # hair: from the parting back over the skull and down behind the ears to the nape, in two layers
    for layer in(0,1):
        for s in(1,-1):
            n=19-layer*3
            for i in range(n):
                q=(i+.5*layer)/(n-1);az0=s*(6+q*118);el0=np.interp(q,[0,.35,.6,1],[52,40,22,-4]);w=[];L=np.interp(q,[0,.4,1],[4.4,3.6,2.1])*(1-.12*layer)*(1+.12*rng.random())
                for k in range(13):
                    u=k/12;az=az0+s*(np.interp(q,[0,.5,1],[120,72,34])*u**.9);el=el0+24*np.sin(np.pi*min(1,u*1.7))*(1-q)*(u<.6)-np.interp(u,[0,.35,.62,1],[0,4,42,66])*np.interp(q,[0,1],[1.25,1.0]);p=sk(D(az,max(el,-46)),.05+.13*layer+.05*(i%2)+.05*np.sin(u*10+i*2.1));p=p+A3(s*.10*np.sin(u*9+i),-max(0,u-.62)*L*1.9,-.25*max(0,u-.6)+.07*np.cos(u*8+i*1.3));w.append(p)
                M.append(lock(w,np.interp(np.linspace(0,1,13),[0,.15,.6,.88,1],[.06,.115,.125,.09,.02])*(1.05-.1*layer)*(.85+.4*rng.random()),n=7,sub=2))
    # without a crown the top of the head shows: locks combed back from the forehead
    if top:
        for i in range(24):
            az0=(i+.5)/24*2*86-86;w=[]
            for k in range(11):
                u=k/10;d=(1-u)*D(az0,np.interp(abs(az0),[0,50,86],[46,40,18]))+u*D(180+az0*.55,28)+A3(0,.95*np.sin(np.pi*u),0);w.append(sk(d,.07+.07*(i%2)+.10*np.sin(np.pi*u)+.03*np.sin(u*9+i)))
            M.append(lock(w,np.interp(np.linspace(0,1,11),[0,.12,.7,1],[.05,.13,.14,.08])*(.85+.35*rng.random()),n=7,sub=2))
    # cap under the locks
    R=[]
    for j in range(16):
        row=[]
        for i in range(30):az=i/30*360-180;lo=np.interp(abs(az),[0,40,70,88,105,140,180],[50,45,30,16,-6,-34,-40]);row.append(sk(D(az,lo+(89-lo)*(j/15)**.9),-.02+.08*min(1,j/3)))
        R.append(row)
    a,f=tube(np.array(R));M.append((a,tri(f)))
    # beard: long wavy strands, many layers, falling from the jaw. The middle ones reach furthest
    for row in range(6):
        n=25-row*2
        for i in range(n):
            q=i/(n-1)*2-1;p0=sk(D(q*(86-row*12),-49-row*5+[42,40,36,30,24,18][row]*abs(q)**2.1),-.02);ln=np.interp(abs(q),[0,.35,.7,1],[1,.80,.52,.34])*(1-.13*row)*(.86+.28*rng.random())*beard;ph=rng.random()*6;w=[p0]
            for k in range(1,9):
                u=k/8;w.append(p0+A3(-.42*q*u*ln*.42,-ln*u,(.24*np.sin(u*2.4)+.09*row*(1-.4*u)))+D(q*70,0)*.10*min(1,u*3)+A3((.10+.05*wild)*np.sin(u*7.5+ph),0,.07*np.cos(u*6.5+ph)))
            M.append(lock(w,np.interp(np.linspace(0,1,9),[0,.18,.6,.86,1],[.05,.115,.11,.075,.015])*(1 if beard>1.2 else .85)*(.85+.35*rng.random()),n=8,sub=3))
    # a solid ground under the strands, so no holes show between them
    R=[]
    for j in range(9):
        row=[]
        for i in range(27):q=i/26*2-1;top=-50+44*abs(q)**2.1;row.append(sk(D(q*90,top+(-72-top)*(j/8)),-.05+.11*np.sin(np.pi*min(1,j/8+.12))))
        R.append(row)
    for j in range(4):R.append([p+A3(-p[0]*.14*(j+1),-.16*beard*(j+1),.02*(j+1)) for p in R[8]])
    a,f=tube(np.array(R),False);M.append(thick(a,tri(f),.12))
    # moustache over the mouth, sideburns, brows
    for s in(1,-1):
        for j in range(4):M.append(sweep([sk(D(s*(1.5+u*(25+j*4)),np.interp(u,[0,.3,.6,1],[-22.5-j*1.2,-25-j*1.6,-36-j*2,-60-j*3])),.03+.10*np.sin(u*2.8)) for u in np.linspace(0,1,9)],np.array([.03,.06,.075,.08,.08,.075,.06,.04,.012]),n=7,sub=2))
        for j in range(3):M.append(sweep([sk(D(s*(78+j*5+4*np.sin(u*5+j)),np.interp(u,[0,1],[16,-26])),.05) for u in np.linspace(0,1,6)],[.05,.11,.13,.13,.12,.06],n=7,sub=2))
        for j in range(3):M.append(sweep([sk(D(s*(5+k*8.2),[7.5,11.5,12.8,8.5][k]+j*1.7-1.2),.05-.012*j) for k in range(4)],[.04,.065,.06,.015],n=7,sub=3))
    h=fuse(M,vox,1,.35);return h,sk
def crown(sk,style=0,broken=(3,4,9)):
    n=72;E=lambda az:np.interp(abs(az),[0,60,110,180],[53,45,32,25]);R=[]
    for o,hh in[(.10,-.16),(.30,-.16),(.37,-.10),(.37,-.02),(.28,.04),(.28,.40),(.37,.46),(.37,.56),(.30,.60),(.10,.60)]:R.append([sk(D(i/n*360-180,E(i/n*360-180)),.10+o)+np.array([0,hh,0]) for i in range(n)])
    a,f=tube(np.array(R));out=[(a,tri(f))];S=[]
    # spires: slabs with a point. Some have broken off
    N=10 if style==0 else 14;rng=np.random.default_rng(5)
    for i in range(N):
        az=(i*360/N+180)%360-180;w=np.pi*2*1.45/N*(.60 if style==0 else .42);H=(1.45 if i%2==0 else .9) if style==0 else (2.2 if i%2==0 else 1.2)
        b=sk(D(az,E(az)),.32)+A3(0,.5,0);out_=D(az,0);x=np.cross([0,1,0],out_);x/=np.linalg.norm(x);up=unit(A3(0,1,0)+out_*(.16 if style==0 else .30));br=i in broken;prof=[(-1,0),(1,0),(.82,.45*H),(0,H),(-.82,.45*H)] if not br else [(-1,0),(1,0),(.9,.30*H*rng.uniform(.6,1.4)),(.2,.42*H),(-.3,.24*H),(-.92,.5*H*rng.uniform(.5,1.2))]
        P=np.array([[b+x*u*w+up*y+out_*z for u,y in prof] for z in(-.13,.13)]);m=len(prof);v=P.reshape(-1,3);ctr=len(v);v=np.r_[v,[P[0].mean(0)-out_*.02,P[1].mean(0)+out_*.07]];t=[]
        for k in range(m):l=(k+1)%m;t+=[[k,l,m+l],[k,m+l,m+k],[ctr,l,k],[ctr+1,m+k,m+l]]
        S.append((v,np.array(t)))
    # a great cut gem in front and smaller ones round the band
    def gem(az,r,hh):
        c=sk(D(az,E(az)),.40)+A3(0,hh,0);d=D(az,8);l=lathe([(0,-.06),(1.0*r,-.05),(1.0*r,.08),(.80*r,.17),(.72*r,.12),(.60*r,.13),(.42*r,.30),(0,.32)],6);v=l[0].copy();v[:,0]*=.74;v[:,2]*=1.12;return frame(v,c,d,[0,1,0]),l[1]
    G=[gem(0,.50,.26)]+[gem(a,.18,.22) for a in(36,-36,72,-72,108,-108,144,-144)]
    return cat(*out),cat(*S),cat(*G)
if __name__=='__main__':
    import sys,pickle
    for nm,T,sd,bd,st,br in(('A',KINGA,7,3.1,0,(1,7)),('B',KINGB,11,4.0,1,(2,5,6)),('C',KINGC,3,1.0,0,(4,5,8))):
        if len(sys.argv)>1 and nm not in sys.argv[1]:continue
        bl.reset();v0=shape(T);bi=np.unique(np.concatenate(faces('body')));c=center(v0,bi);h,sk=groom(v0,bi,sd,bd,st);cr,sp,gm=crown(sk,st,br)
        nk=joint(v0,'neck01')[1];vis=[f for f in faces('body') if v0[f][:,1].min()>nk-.75 and np.abs(v0[f][:,0]).max()<1.35];s1=sub(v0,vis,2);E=[sub(v0,faces(f'helper-{s}-eye'),1) for s in 'lr']
        pickle.dump(dict(skin=s1,eye=cat(*E),hair=h,crown=cr,spire=sp,gem=gm),open(f'head{nm}.pkl','wb'));print(nm,[len(x[1]) for x in(s1,h,cr,sp,gm)],'centre',c,'y',nk)
        view(f'head{nm}.png',[(s1,'#b0b09a',True),(cat(*E),'#c0c0aa',True),(h,'#a2a38c',True),(cr,'#b8b8a2',False),(sp,'#b8b8a2',False),(gm,'#8f9a92',False)],[((0,9.6,.3),13,a,p,50) for a,p in((0,-4),(35,-2),(90,0))],620,760,12)
