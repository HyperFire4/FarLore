"""The stone figures and the ravens of the City of Endless Night: the hooded lantern bearer of the gate, the first assassin, the mourning angel,
the gargoyle, a raven with spread wings, a raven at rest and one in flight.
Human units (1 = 10 cm), feet on y = 0. python figures_gothic.py bearer assassin angel gargoyle raven perch flyer"""
import sys,os
sys.path.insert(0,os.environ.get('SCULPT','.'))
from gods import *
def lerp(x,a,b):return np.interp(x,a,b)
def fold(a,n,ph,sharp=.55):
    """cloth hangs in rounded ridges with narrow valleys between them"""
    c=np.abs(np.sin((a*n+ph)/2));return c**sharp*2-1
def gown(S,rng,y0=.05,y1=15.7,wide=1.0,step=140,train=.0,seed=1):
    """a long robe from the shoulders to the ground. It lies close over chest and belt and opens into deep folds"""
    q=S['v'][S['bi']];arm=S['arms'][S['bi']]<.35;J=S['J'];far=np.minimum(np.linalg.norm(q-J('wrist.L'),axis=1),np.linalg.norm(q-J('wrist.R'),axis=1))>2.6;q=q[arm&far&(np.abs(q[:,0])<2.6)];N=176;Y=np.r_[np.linspace(y1,10.0,34),np.linspace(9.85,y0,64)];th=2*np.pi*np.arange(N)/N;R=[]
    ph=[rng.uniform(0,6.28) for _ in range(6)]
    belt=J('spine04')[1] if 'spine04' in B else 10.2
    from scipy.ndimage import gaussian_filter1d
    B_=[]
    for y in Y:
        s=q[np.abs(q[:,1]-y)<.45];s=s if len(s)>=8 else q[np.abs(q[:,1]-y)<1.2]
        if len(s)<4:s=q[np.argsort(np.abs(q[:,1]-y))[:20]]
        B_.append([s[:,0].min(),s[:,0].max(),s[:,2].min(),s[:,2].max()])
    B_=gaussian_filter1d(np.array(B_),3.0,axis=0)
    for y,(x0_,x1_,z0_,z1_) in zip(Y,B_):
        cx=(x0_+x1_)/2;cz=(z0_+z1_)/2;rx=(x1_-x0_)/2+.22;rz=(z1_-z0_)/2+.24
        t=np.clip((belt-y)/belt,0,1);k=t**.8;RX=max(rx,0)*(1-k)+k*(3.15*wide);RZ=rz*(1-k)+k*(2.75*wide);cx*=1-k;cz=cz*(1-k)+k*(-.10)
        up=np.clip((y-belt)/4,0,1);A=.02+.26*t**.75+.05*up
        w=th+.10*np.sin(y*.5+ph[0])*t
        f=.62*fold(w,17,ph[1]+.35*np.sin(y*.32+ph[2]))+.38*fold(w,29,ph[3]+.5*np.sin(y*.45))
        f2=.5*np.sin(w*6+ph[4]+y*.25)
        # over the belt a few creases run across
        cr=.05*np.exp(-((y-belt-.5)/.7)**2)*np.sin(w*21+3*np.sin(w*3))
        r=1+0*th;X=cx+np.sin(th)*(RX+A*(f+.4*f2)+cr);Z=cz+np.cos(th)*(RZ+A*(f+.4*f2)+cr)
        if train:Z-=train*t**2*np.clip(-np.cos(th),0,1)*2.2
        yy=np.full(N,y)
        if y<=y0+.01:yy=np.maximum(0,.05+.0*th)
        R.append(np.stack([X,yy,Z],1))
    v,f=tube(np.array(R));f=tri(f);k=len(v);M=len(Y);v=np.r_[v,[[0,y1+.05,-.35]],[[0,y0,0]]];f=np.r_[f,[[k,(i+1)%N,i] for i in range(N)],[[k+1,(M-1)*N+i,(M-1)*N+(i+1)%N] for i in range(N)]];return outw((v,f)),belt
def sleeve(S,s,rng,mouth=1.55,drop=2.1,end=.86,puff=.55):
    """a wide sleeve that hangs from the arm. Its mouth droops"""
    J=S['J'];a,e,w=J('upperarm01.'+s),J('lowerarm01.'+s),J('wrist.'+s);g=1 if s=='L' else -1;sh=a+A3(-g*.45,.18,0);p=[sh,a*.5+e*.5,e,e*(1-end*.55)+w*end*.55,e*(1-end)+w*end];c=CubicSpline(np.linspace(0,1,5),np.array(p));M=40;N=64;R=[];ph=rng.uniform(0,6,3)
    for i in range(M):
        t=i/(M-1);o=c(t);d=unit(c(min(1,t+.01))-c(max(0,t-.01)));dn=A3(0,-1,0);dn=dn-d*(dn@d);l=np.linalg.norm(dn);dn=dn/l if l>.15 else unit(np.cross(d,[1,0,0]));x=np.cross(d,dn);r=lerp(t,[0,.12,.45,.7,1],[1.18,1.10,.86,.98,mouth]);dr=drop*np.clip((t-.42)/.58,0,1)**1.5*min(1,l*1.3)
        th=2*np.pi*np.arange(N)/N;low=np.clip(np.cos(th),0,1)**1.3
        am=.05+.10*np.clip((t-.3)/.7,0,1);f=am*(fold(th,11,ph[0]+t*4)+.5*np.sin(th*5+ph[1]+t*7))
        # creases at the elbow
        cr=.07*np.exp(-((t-.5)/.13)**2)*np.sin(t*70+2*np.sin(th))*np.clip(1-np.cos(th),0,1)
        rr=r+f+cr;R.append(o+np.outer(np.cos(th)*rr+dr*low,dn)+np.outer(np.sin(th)*rr*(1-.25*np.clip((t-.5)*2,0,1)),x))
    v,f=tube(np.array(R));f=tri(f);k=len(v);v=np.r_[v,[p[0]]];f=np.r_[f,[[k,(i+1)%N,i] for i in range(N)]];m=thick(v,f,.13,0)
    # a dark inside a little way up the sleeve, so that one never looks through it
    o=c(.84);d=unit(c(.86)-c(.82));l=lathe([(0,0),(1.42*max(mouth,1.0)/1.55,0),(1.42*max(mouth,1.0)/1.55,.12),(0,.12)],20);return cat(m,(frame(l[0],o,d),l[1]))
def hood(S,rng,tip=.9,deep=1.25,drop=0):
    """a deep hood that throws the face into shadow. It rises to a point and lies on the shoulders"""
    J=S['J'];h=J('head');q=S['v'][S['bi']];hd=q[q[:,1]>h[1]+.6];top=hd[:,1].max();cz=(hd[:,2].min()+hd[:,2].max())/2;cx=hd[:,0].mean();fz=hd[:,2].max();c=A3(cx,(top+h[1])/2+.15,cz);M=30;N=61;R=[]
    # from the back to the rim in front of the face. every ring is an arch with both ends on the breast
    for i in range(M):
        t=i/(M-1);z=lerp(t,[0,.12,.4,.75,1],[cz-1.75,cz-1.62,cz-.55,fz-.10,fz+deep*.55]);w=lerp(t,[0,.10,.35,.7,1],[.25,.85,1.30,1.26,1.10]);H=lerp(t,[0,.1,.35,.7,1],[.2,1.05,1.66,1.42,1.02])+(tip*np.exp(-((t-.30)/.24)**2)*.75);R_=[]
        for j in range(N):
            a=(j/(N-1)*2-1);b=abs(a)
            if b<.56:g=a/.56*np.pi/2;x=np.sin(g)*w;y=c[1]+np.cos(g)**.80*H*(1+.06*(1-b))
            else:
                k=(b-.56)/.44;x=np.sign(a)*(w+(2.0-w)*k**1.7*.72);y=c[1]-k*(c[1]-h[1]+.85)
            zz=z+(0 if b<.56 else (-(z-cz)*.0+(-.55*((b-.56)/.44)**1.2 if t>.6 else .25*((b-.56)/.44)))*1)
            fo=.055*np.sin(a*17+t*9)*(1-t*.6)+.05*np.sin(a*9+t*15)
            y2=y+(-.18*t**3*np.cos(a*np.pi/2));d=unit(A3(x,y-c[1]+.01,(z-cz)*.5));R_.append(A3(cx+x,y2,zz)+d*fo)
        R.append(R_)
    v,f=tube(np.array(R),False);f=tri(f);m=thick(v,f,.17,0);rim=sweep(np.array(R[-1])[::2],[.12]*31,n=8,sub=1);return m,rim
def capelet(S,rng,len_=3.4,front=.42,points=0):
    """a short cape over the shoulders. points: its edge is cut like feathers"""
    J=S['J'];nk=J('neck01');a=J('upperarm01.L');M=26;N=150;q=S['v'][S['bi']];R=[];ph=rng.uniform(0,6,3)
    for i in range(M):
        t=i/(M-1);L=[]
        for j in range(N):
            th=-np.pi+2*np.pi*j/(N-1);th=np.pi+(j/(N-1)*2-1)*(np.pi-front*(.25+.75*t));s,c=np.sin(th),np.cos(th);w=lerp(t,[0,.18,.42,1],[.98,1.75,2.72,3.05]);d=lerp(t,[0,.18,.42,1],[.95,1.45,1.86,2.15]);y=lerp(t,[0,.18,.42,1],[nk[1]+1.25,nk[1]+.30,nk[1]-1.0,nk[1]-1.0-len_])
            y-=.35*abs(c)*np.clip(t*3,0,1);f=(.03+.17*np.clip((t-.25)/.75,0,1))*fold(np.array(th),19,ph[0]+.4*np.sin(t*5));
            if points and t>.55:y-=(t-.55)/.45*(abs((j/(N-1)*points)%1-.5)*-2+1)*.9
            L.append(A3(nk[0]*(1-t)+s*(w+f),y,nk[2]*.6+.02+c*(d+f)-.1))
        R.append(L)
    v,f=tube(np.array(R),False);return thick(v,tri(f),.16,0)
def mantle(S,rng,length=14.2,half=1.75,flare=1.35,sway=0.,ragged=0):
    """a long cloak down the back"""
    J=S['J'];nk=J('neck01');M=60;N=110;R=[];ph=rng.uniform(0,6,4)
    for i in range(M):
        t=i/(M-1);L=[]
        for j in range(N):
            u=j/(N-1)*2-1;h=lerp(t,[0,.1,.25,1],[half*1.05,half,half*.98,half*.88]);th=np.pi+u*h;s,c=np.sin(th),np.cos(th);w=lerp(t,[0,.06,.16,.5,1],[1.1,2.2,2.95,3.2,3.35*flare]);d=lerp(t,[0,.06,.16,.5,1],[1.0,1.5,1.95,2.3,2.75*flare]);y=nk[1]+.35-t*length
            am=.04+.30*np.clip((t-.10)/.9,0,1)**.8;f=am*(.7*fold(np.array(th),15,ph[0]+.6*np.sin(t*4+ph[1]))+.3*np.sin(th*23+t*5))
            if ragged and t>.86:y-=(t-.86)/.14*(.6*np.sin(j*1.7)+.4*np.sin(j*.6+2))*ragged
            L.append(A3(s*(w+f)+sway*t**1.6,max(.10,y),c*(d+f)-.15-.35*t))
        R.append(L)
    v,f=tube(np.array(R),False);return thick(v,tri(f),.18,0)
def face(S,keep=6.0):
    v0=S['v0'];return bare(S,lambda q,a:a.max()>.72 or q.mean(0)[1]>keep,.0)
def coif(S,brow=.62):
    """a close cap under the hood: only the face looks out"""
    v0=S['v0'];e=joint(v0,'eye.L');h=joint(v0,'head');q=v0[S['bi']];m=q[q[:,1]>h[1]+.3];z1=m[:,2].max();fs=[f for f in faces('body') if v0[f][:,1].min()>h[1]-.55 and (v0[f].mean(0)[1]>e[1]+brow or v0[f].mean(0)[2]<z1-1.25 or (np.abs(v0[f].mean(0)[0])>.62 and v0[f].mean(0)[2]<z1-.55))]
    o,_=bl.mesh('c',S['v'],fs);bl.mod(o,'SUBSURF',levels=1,render_levels=1);v,t=bl.ev(o);bpy.data.objects.remove(o);n=normals(v,t);v=v+n*.12
    for _ in range(3):
        a=np.zeros_like(v);c=np.zeros(len(v))
        for i in range(3):np.add.at(a,t[:,i],v[t[:,(i+1)%3]]);np.add.at(c,t[:,i],1)
        v=v*.5+.5*a/np.maximum(c,1)[:,None]
    return thick(v,t,.12,1)
def hands_only(S):return bare(S,lambda q,a:a.max()>.5 and np.abs(q[:,0]).max()>3.6,.0)
def lampion(c,s=1.0):
    """a gothic lantern: iron frame (gives light and iron apart), hanging from its ring at c"""
    I=[];x,y,z=c;P=lambda r,h:[(x+np.sin(i*np.pi/3)*r*s,y+h*s,z+np.cos(i*np.pi/3)*r*s) for i in range(6)];a,b,d=P(.72,-3.1),P(.92,-1.25),P(.55,-3.45)
    for i in range(6):I.append(sweep([a[i],b[i]],[.07*s]*2,n=6,sub=1));k=(i+1)%6;I.append(sweep([a[i],a[k]],[.08*s]*2,n=5,sub=1));I.append(sweep([b[i],b[k]],[.09*s]*2,n=5,sub=1));I.append(sweep([b[i],(np.array(b[i])+[0,.55*s,0])],[.11*s,.01],n=5,sub=1))
    for pr in([(0,-1.25),(1.0,-1.25),(.85,-1.05),(.42,-.55),(.14,-.2),(.10,0),(0,0)],[(0,-3.6),(.35,-3.55),(.62,-3.3),(.80,-3.1),(0,-3.08)],[(0,-4.1),(.12,-3.85),(.2,-3.6),(0,-3.5)]):l=lathe([(r*s,h*s) for r,h in pr],18);I.append((l[0]+[x,y,z],l[1]))
    t=np.linspace(0,2*np.pi,17);I.append(sweep(np.stack([x+np.sin(t)*.24*s,y+.22*s+np.cos(t)*.24*s,0*t+z],1),[.055*s]*17,n=6,sub=1));l=lathe([(0,-3.05*s),(.66*s,-3.05*s),(.86*s,-1.28*s),(0,-1.28*s)],6);return cat(*I),(l[0]+[x,y,z],l[1])
def plinthband(P):return P
def bearer():
    v0=shape(KINGC);P={'spine01':[('x',4)],'neck01':[('x',10)],'head':[('x',18)],'upperleg01.L':[('y',8)],'upperleg01.R':[('y',-8)]}
    P=arm(v0,P,'R',(-.55,-.52,.66),(-.10,.30,.95));P=aim_hand(v0,P,'R',(-.05,.10,1),(.15,1,0));P.update(curl(v0,'R',(60,74,48),30))
    P=arm(v0,P,'L',(.42,-.86,.30),(-.52,-.05,.85));P=aim_hand(v0,P,'L',(-.62,.18,.76),(.1,.98,-.1));P.update(curl(v0,'L',[(12,18,12)]*4,8))
    S=setup(KINGC,P);r=np.random.default_rng(5);g,belt=gown(S,r);hd,rim=hood(S,r,tip=1.0);G=grip(S['J'],'R');lt,li=lampion(G+A3(0,-.15,.05),1.25);o={}
    body=[g,sleeve(S,'L',r,drop=2.6),sleeve(S,'R',r,drop=3.0),hd,rim]
    o['robe']=fuse(body,.062,3,.5);o['tunic']=coif(S);o['cape']=cat(capelet(S,r,3.0),mantle(S,r));o['skin']=cat(face(S,6.1));o['steel']=lt;o['glow']=li
    # a sash with two long ends, and a band along the hem
    s=[];y=belt+.1
    q=o['robe'][0];
    def front_(x,y,rr=.35):
        k=q[(np.abs(q[:,0]-x)<rr)&(np.abs(q[:,1]-y)<rr)&(q[:,2]>0)];return k[:,2].max() if len(k) else 1.5
    for x,w in((.42,.55),(-.42,.55)):
        L=[]
        for yy in np.linspace(y,2.6,24):z=front_(x,yy)+.07;L.append([[x-w/2,yy,z],[x,yy,z+.05],[x+w/2,yy,z],[x,yy,z-.08]])
        v,f=tube(np.array(L));s.append(outw((v,tri(f))))
    o['trim']=cat(*s);return S,o
def assassin():
    """the first of the guild: two daggers crossed before his breast, a cloak cut like the wings of a raven"""
    v0=shape(KINGC);P={'spine01':[('x',3)],'neck01':[('x',9)],'head':[('x',15)],'upperleg01.L':[('z',5),('y',14)],'upperleg01.R':[('z',-5),('y',-14),('x',-6)],'lowerleg01.R':[('x',8)]}
    for s,g in(('R',-1),('L',1)):P=arm(v0,P,s,(g*.55,-.72,.45),(-g*.60,.10,.80));P=aim_hand(v0,P,s,(-g*.60,.12,.78),(g*.40,.90,-.16));P.update(curl(v0,s,(62,76,50),30))
    S=setup(KINGC,P);r=np.random.default_rng(9);o={};g_,belt=gown(S,r,wide=.86,y0=.05);hd,rim=hood(S,r,tip=.75,deep=1.25);o['robe']=fuse([g_,sleeve(S,'L',r,mouth=.78,drop=.25,end=.95),sleeve(S,'R',r,mouth=.78,drop=.25,end=.95),hd,rim],.062,3,.5);o['tunic']=coif(S)
    o['cape']=cat(capelet(S,r,2.3,points=17),mantle(S,r,length=14.0,half=1.6,flare=1.3,ragged=.8));o['skin']=face(S,6.1);D_=[];E_=[];q=o['robe'][0]
    def out_(x,y,rr=.3):k=q[(np.abs(q[:,0]-x)<rr)&(np.abs(q[:,1]-y)<rr)&(q[:,2]>0)];return k[:,2].max()+.05 if len(k) else 1.5
    # belts: one round the hips, one from shoulder to hip with small knives in it
    L=[]
    for i in range(49):
        t=i/48*2*np.pi;d=A3(np.sin(t),0,np.cos(t));m=q[(np.abs(q[:,1]-belt)<.25)&(np.hypot(q[:,0],q[:,2])<2.6)];c=m.mean(0);u=(m-c)@d;L.append(c+d*(u.max()+.02)+[0,0,0])
    st=[sweep(L,[.24]*49,n=8,sub=1,flat=1.0,up=[0,1,0])];X=np.linspace(-1.3,1.25,13);P2=[A3(x,lerp(x,[-1.3,1.25],[belt+.3,14.1]),0) for x in X];P2=[p+A3(0,0,out_(p[0],p[1])) for p in P2];st.append(sweep(P2,[.17]*13,n=8,sub=2,up=[1,-1,0]))
    for i in(3,5,7,9):p=P2[i];E_.append(sweep([p+A3(.05,.5,.12),p+A3(0,.12,.14)],[.10,.09],n=6,sub=1));D_.append(sweep([p+A3(0,.12,.14),p+A3(-.1,-.75,.12)],[.12,.02],n=4,sub=1))
    l=lathe([(0,-.10),(.46,-.10),(.50,0),(.40,.10),(.18,.16),(0,.18)],20);E_.append((frame(l[0],[0,belt,out_(0,belt)+.18],[0,0,1],[0,1,0]),l[1]));o['trim']=cat(*st)
    for s,g in(('R',-1),('L',1)):
        c=grip(S['J'],s);d=unit(A3(-g*.40,-.90,.16));x=unit(np.cross(d,[0,0,1]));z=np.cross(x,d);R=[]
        for h,w,t in((.55,.34,.11),(1.2,.40,.12),(3.6,.34,.10),(4.9,.22,.08),(5.7,.01,.01)):R.append([c+d*h+x*w,c+d*h+z*t,c+d*h-x*w,c+d*h-z*t])
        v,f=tube(np.array(R));f=tri(f);f=np.r_[f,[[0,1,2],[0,2,3]]];D_.append(outw((v,f)));E_+=[sweep([c-d*.95,c+d*.5],[.17,.15],n=8,sub=2),sweep([c+d*.5-x*.95+d*.25,c+d*.5,c+d*.5+x*.95+d*.25],[.07,.19,.07],n=8,sub=3),ball(c-d*1.05,(.24,.24,.24),7)]
    o['sword']=cat(*D_);o['gold']=cat(*E_);return S,o
from body1 import F as FEM
def angel():
    """she mourns: hands folded, the head bowed under a veil, great wings half open behind her"""
    v0=shape(FEM);P={'spine01':[('x',4)],'neck01':[('x',14)],'head':[('x',24),('y',10)]}
    for s,g in(('R',-1),('L',1)):P=arm(v0,P,s,(g*.36,-.88,.40),(-g*.52,.42,.80));P=aim_hand(v0,P,s,(-g*.42,.80,.42),(-g*.1,.35,-.9));P.update(curl(v0,s,[(10,16,10)]*4,6))
    S=setup(FEM,P);r=np.random.default_rng(3);g,b=gown(S,r,wide=.92,train=.5,y1=S['J']('neck01')[1]+.15);o={};o['robe']=fuse([g,sleeve(S,'L',r,mouth=1.15,drop=1.9),sleeve(S,'R',r,mouth=1.15,drop=1.9)],.06,3,.5);hd,rim=hood(S,r,tip=.05,deep=.75);o['cape']=cat(hd,rim,capelet(S,r,1.6));o['tunic']=coif(S,.75);o['skin']=face(S,5.6);J=S['J'];M=[]
    for s in(1,-1):a=J('spine01')+A3(s*.45,.5,-1.0);M.append(wing(a,a+A3(s*2.2,3.4,-1.0),a+A3(s*4.6,5.2,-1.1),a+A3(s*6.6,2.6,-.5),(s*.10,.05,1),13.5,9.0,(s*.22,-1,-.10),m=s,cov=6))
    o['wing']=cat(*M);return S,o
def gargoyle():
    """it crouches on the edge of a roof, wings raised, and looks down"""
    B=[sweep([(0,1.6,-1.3),(0,2.6,-.9),(0,4.1,-.1),(0,5.1,.9),(0,5.5,1.7)],[1.15,1.35,1.55,1.30,.85],n=18,sub=4),ball((0,5.75,2.35),(.95,.88,1.05),14)]
    B+=[sweep([(0,5.75,2.9),(0,5.50,3.45),(0,5.36,3.80)],[.72,.58,.44],n=12,sub=3),sweep([(0,5.05,2.7),(0,4.72,3.4),(0,4.75,3.9)],[.52,.38,.22],n=10,sub=3)]
    for s in(1,-1):
        B+=[sweep([(s*.25,6.25,3.15),(s*.62,6.20,2.95),(s*.98,5.95,2.4)],[.24,.28,.14],n=8,sub=3),
            sweep([(s*.95,2.2,-1.0),(s*1.75,3.3,.4),(s*1.75,3.0,1.0)],[1.05,1.0,.75],n=14,sub=4),sweep([(s*1.75,3.1,1.0),(s*1.72,1.8,.1),(s*1.65,.75,-.15)],[.72,.46,.36],n=12,sub=3),sweep([(s*1.65,.55,-.3),(s*1.72,.36,.7),(s*1.78,.28,1.35)],[.42,.44,.34],n=10,sub=3),
            sweep([(s*1.15,4.7,.9),(s*1.75,3.9,1.6),(s*1.35,2.4,2.2),(s*1.05,.9,2.35)],[.82,.62,.42,.33],n=12,sub=4),sweep([(s*1.05,.75,2.3),(s*1.05,.36,2.75),(s*1.05,.28,3.1)],[.36,.40,.30],n=10,sub=3),
            ball((s*1.15,4.62,.95),(.98,.95,.92),12),ball((s*.55,4.15,1.45),(.72,.62,.60),12),ball((s*1.78,3.15,.95),(.66,.62,.66),10),ball((s*1.7,3.85,1.6),(.52,.50,.50),10),ball((s*1.05,2.15,-1.1),(1.05,1.15,1.15),12),ball((s*.62,5.62,2.75),(.36,.30,.40),9)]
        for k in range(4):B.append(sweep([(s*.05,5.92+.02*k,3.05+.24*k),(s*.32,5.86-.03*k,3.05+.22*k),(s*.55,5.62-.05*k,2.98+.2*k)],[.09,.12,.05],n=6,sub=3))
        for k in range(3):B.append(sweep([(s*.80,5.55-.22*k,2.6),(s*.92,5.25-.24*k,1.9),(s*.80,4.95-.2*k,1.2)],[.08,.15,.05],n=6,sub=3))
        for a in(-.4,0,.4):B+=[sweep([(s*1.78+np.sin(a)*.3,.32,1.4),(s*1.78+np.sin(a)*.75,.34,1.95),(s*1.78+np.sin(a)*.95,.06,2.35)],[.20,.19,.03],n=7,sub=2),sweep([(s*1.05+np.sin(a)*.3,.34,3.1),(s*1.05+np.sin(a)*.7,.36,3.6),(s*1.05+np.sin(a)*.9,.02,3.95)],[.19,.18,.03],n=7,sub=2)]
        # brows, cheeks, ribs
        for k in range(4):B.append(sweep([(s*.25,4.7-k*.55,1.45-k*.32),(s*1.0,4.55-k*.55,.85-k*.30),(s*1.35,4.4-k*.55,-.1-k*.25)],[.10,.15,.08],n=6,sub=3))
    for k in range(7):y=lerp(k,[0,6],[5.7,2.3]);z=lerp(k,[0,2,6],[.95,-.75,-2.15]);B.append(sweep([(0,y-.1,z+.35),(0,y+.28,z-.32)],[.26,.02],n=7,sub=2))
    B.append(sweep([(0,1.4,-1.9),(0,.6,-2.9),(1.1,.42,-3.2),(2.3,.5,-2.3),(2.7,.9,-1.2)],[.55,.42,.34,.24,.05],n=10,sub=5));f=fuse(B,.065,3,.5);H=[];T_=[]
    for s in(1,-1):
        H.append(sweep([(s*.5,6.35,2.0),(s*.95,7.1,1.6),(s*1.15,7.7,.8),(s*1.0,7.85,.0),(s*.85,7.6,-.4)],[.34,.30,.23,.14,.02],n=10,sub=4));H.append(sweep([(s*.85,5.95,2.0),(s*1.55,6.35,1.5),(s*1.9,6.45,1.1)],[.32,.26,.02],n=8,sub=3,flat=.4))
        for i in range(3):T_.append(sweep([(s*(.12+.16*i),5.05,3.84-.2*i),(s*(.12+.16*i),4.70+.05*i,3.90-.2*i)],[.085,.01],n=6,sub=1))
        T_.append(sweep([(s*.24,4.86,3.72),(s*.25,5.25,3.82)],[.08,.01],n=6,sub=1))
    # wings of skin between four long fingers
    W=[]
    for s in(1,-1):
        o_=A3(s*.75,4.7,-.9);e=A3(s*2.4,7.2,-2.3);w=A3(s*3.7,8.9,-2.0);tips=[A3(s*5.2,10.6,-2.6),A3(s*5.9,6.9,-3.4),A3(s*4.9,4.1,-3.7),A3(s*3.0,2.7,-3.2)];W.append(sweep([o_,e,w],[.40,.30,.22],n=9,sub=4));H.append(sweep([w,w+A3(s*.1,.75,.35),w+A3(-s*.1,1.1,.75)],[.17,.12,.01],n=7,sub=3));F=[]
        for t in tips:m=(w+t)/2+A3(s*.35,.45,-.35);W.append(sweep([w,m,t],[.18,.13,.03],n=7,sub=4));F.append(CubicSpline([0,.5,1],np.array([w,m,t]))(np.linspace(0,1,12)))
        F.append(np.array([e*(1-q)+o_*q if False else w*(1-q)+(A3(s*.7,2.7,-1.6))*q for q in np.linspace(0,1,12)]));R=[]
        for i in range(len(F)-1):
            for k in range(6):
                u=k/6;c=F[i]*(1-u)+F[i+1]*u;q=np.linspace(0,1,12)[:,None];c=c*(1-0)+0;sag=np.sin(u*np.pi);c=c+(w-c)*(sag*.22*q**2)+A3(0,0,-.35)*sag*q;R.append(c)
        R.append(F[-1]);v,ff=tube(np.array(R),False);W.append(thick(v,tri(ff),.09,0))
    E=[ball((s*.40,5.93,3.10),(.15,.12,.10),7) for s in(1,-1)];return {},{'body':f,'horn':cat(*H,*T_),'wing':cat(*W),'eye':cat(*E)}
# ---------------------------------------------------------------- ravens. Their head: a heavy bill with an arched ridge, bristles over its root, a ruff at the throat
def rhead(c,yaw=0,nod=0,open_=0.,seed=0):
    rng=np.random.default_rng(seed);R=Ro.from_euler('yx',[yaw,nod],degrees=True);t=lambda m:(R.apply(np.asarray(m[0]))+np.array(c),m[1]);F=[ball((0,.05,.02),(.56,.54,.66),14),sweep([(0,.05,.3),(0,-.02,.62)],[.44,.30],n=12,sub=2)];S_=[];K=[]
    up_=sweep([(0,.07,.44),(0,.13,.85),(0,.12,1.25),(0,.05,1.62),(0,-.08,1.88),(0,-.24,1.98)],[.30,.255,.205,.14,.07,.010],n=12,sub=4);lo_=sweep([(0,-.17-open_*.1,.44),(0,-.17-open_*.4,.95),(0,-.15-open_*.75,1.62)],[.19,.135,.012],n=10,sub=3);up_[0][:,0]*=.60;lo_[0][:,0]*=.62;K+=[up_,lo_]
    for s in(1,-1):
        for i in range(5):a=.35+i*.28;S_.append(sweep([(s*.13*np.sin(a)*1.7,.12+.16*np.cos(a),.42),(s*.15*np.sin(a)*1.55,.10+.155*np.cos(a),.72),(s*.13*np.sin(a)*1.4,.07+.13*np.cos(a),.98)],[.05,.05,.006],n=5,sub=2))
        S_.append(sweep([(s*.34,.25,.42),(s*.47,.27,.16),(s*.44,.20,-.16)],[.06,.10,.03],n=7,sub=3))
    # short feathers over crown and cheek
    for j in range(7):
        z=.34-.16*j;m=11 if z>-.45 else 8
        for i in range(m):
            a=((i+.5*(j%2))/m*2-1)*2.45;d=A3(np.sin(a),np.cos(a),0);r=np.sqrt(max(.10,1-(z/.70)**2));p=d*[.565*r,.55*r,0]+A3(0,.05,z)
            if z>.05 and abs(a)>.75:continue
            n=unit(d+A3(0,0,z*1.2));e=A3(0,0,-1);e=unit(e-n*(e@n));S_.append(sweep([p-n*.03,p+e*.20+n*(.004 if j<3 else .02),p+e*.46+n*(-.01 if j<3 else .008)],[.05,.135,.012],n=6,sub=2,flat=.24,up=n))
    E=[ball((s*.455,.13,.27),(.085,.115,.115),8) for s in(1,-1)];return [t(m) for m in F],[t(m) for m in S_],[t(m) for m in K],[t(m) for m in E]
def rlegs(hip,foot,n_=1.0,grip_=.0):
    K=[];
    for s in(1,-1):
        h=A3(s*hip[0],*hip[1:]);f=A3(s*foot[0],*foot[1:]);k=(h+f)/2+A3(0,.1,-.35);K.append(sweep([h,k,f+[0,.12,0]],[.30,.12,.10],n=8,sub=4))
        for a,l in((-.5,.85),(0,1.0),(.5,.85),(np.pi,.7)):
            d=A3(np.sin(a+s*.12),0,np.cos(a+s*.12));K.append(sweep([f+[0,.12,0],f+d*l*.45+[0,.17,0],f+d*l*.85+[0,.06-grip_*.3,0]],[.10,.105,.075],n=7,sub=2));e=f+d*l*.85+[0,.06-grip_*.3,0];K.append(sweep([e,e+d*.18+[0,.03,0],e+d*.34+[0,-.13,0]],[.07,.055,.006],n=6,sub=2))
    return K
def ruff(c0,c1,r0,r1,rows,n,rng,front=True,L=.62):
    """pointed feathers that lie on a body like tiles. from neck to belly"""
    M=[]
    for j in range(rows):
        q=j/(rows-1);c=A3(*c0)*(1-q)+A3(*c1)*q;r=r0*(1-q)+r1*q;m=int(n+3*q)
        for i in range(m):
            a=(i+.5*(j%2))/m*2*np.pi;d=A3(np.sin(a),.12,np.cos(a));p=c+d*[r,r,r*.98];M.append(sweep([p,p+d*.09+[0,-.28*L/.62,0],p+d*.03+[0,-L*(.9+.2*rng.random()),0]],[.05,.13,.01],n=5,sub=2,flat=.42,up=d))
    return M
def saddle(c0,c1,r0,r1,rows,rng):
    """the feathers of nape and back, laid towards the tail"""
    M=[];ax=unit(A3(*c1)-A3(*c0));u=unit(np.cross([1.,0,0],ax));u=u if u[1]>0 else -u
    for j in range(rows):
        q=j/(rows-1);c=A3(*c0)*(1-q)+A3(*c1)*q;r=r0+(r1-r0)*np.sin(q*1.9)/np.sin(1.9)
        for i in range(8):
            a=((i+.5*(j%2))/7.5*2-1)*1.5;d=A3(1,0,0)*np.sin(a)+u*np.cos(a);p=c+d*r;M.append(sweep([p-d*.04,p+ax*.32+d*.06,p+ax*.80+d*.02],[.07,.21,.012],n=6,sub=2,flat=.26,up=d))
    return M
def thighs(h,k):
    M=[]
    for s in(1,-1):
        a,b=A3(s*h[0],*h[1:]),A3(s*k[0],*k[1:]);M.append(sweep([a,a*.5+b*.5,b],[.46,.36,.13],n=12,sub=3))
        for j in range(4):
            q=j/4;c=a*(1-q)+b*q
            for i in range(7):t=(i+.5*(j%2))/7*2*np.pi;d=A3(np.sin(t),0,np.cos(t));p=c+d*(.44-.24*q);M.append(sweep([p,p+d*.05+[0,-.2,0],p-d*.03+[0,-.5,0]],[.05,.11,.01],n=5,sub=2,flat=.4,up=d))
    return M
def perch():
    """a raven at rest: closed wings, wedge tail, head a little turned"""
    r=np.random.default_rng(1);B=[sweep([(0,2.05,-1.9),(0,2.55,-1.0),(0,3.15,-.1),(0,3.85,.55),(0,4.45,.85)],[.42,.86,1.02,.86,.56],n=18,sub=5)];h=rhead((0,4.95,1.0),yaw=16,nod=4);f=fuse([*B,*h[0]],.05,2,.45);M=[f,*h[1],*ruff((0,4.55,.92),(0,2.9,.2),.50,.95,9,14,r),*saddle((0,4.55,.75),(0,2.6,-1.35),.50,.84,8,r),*thighs((.42,2.45,-.15),(.44,1.25,.0))];K=[*h[2],*rlegs((.42,2.0,-.1),(.45,.02,.25))]
    for s in(1,-1):
        for k,(n,L,w,o_) in enumerate(((8,4.3,.52,.0),(8,2.9,.50,.09),(7,1.85,.46,.17),(6,1.15,.42,.24),(5,.8,.38,.30))):
            for i in range(n):q=i/(n-1);b=A3(s*(.80+.10*np.sin(q*2.6)+o_*.42-.10*(1-q)),4.18-1.55*q,.72-1.0*q);M.append(wingfeather(b,unit((-s*(.13-.05*q),-.56-.08*q,-1+.36*q)),(s*1,.42,.08),L*(1-.24*q),w,t=.05))
        for i in range(3):M.append(wingfeather(A3(s*(.08+.17*i),2.35,-1.6),unit((s*.05*i,-.46,-1)),(0,1,-.45),3.1-.28*i,.50,t=.05))
    return {},{'body':cat(*M),'steel':cat(*K),'eye':cat(*h[3])}
def raven():
    """the great raven: wings thrown open, bill open in a cry"""
    r=np.random.default_rng(4);B=[sweep([(0,2.2,-2.0),(0,2.8,-1.0),(0,3.5,-.1),(0,4.5,.5),(0,5.35,.95)],[.48,.96,1.12,.94,.58],n=18,sub=5)];h=rhead((0,5.85,1.2),nod=-6,open_=.55);M=[fuse([*B,*h[0]],.05,2,.45),*h[1],*ruff((0,5.4,1.0),(0,3.0,.0),.52,1.04,11,15,r,L=.7),*saddle((0,5.4,.8),(0,2.8,-1.5),.52,.92,10,r),*thighs((.50,2.6,-.2),(.58,1.3,.05))];K=[*h[2],*rlegs((.50,2.45,-.1),(.62,.02,.35),grip_=.3)]
    for s in(1,-1):
        a=A3(s*.75,4.55,.15);M.append(wing(a,a+A3(s*2.3,2.2,-.7),a+A3(s*4.9,4.6,-.6),a+A3(s*7.4,6.6,.1),(s*.05,-.06,1),7.6,4.4,(s*.10,-1,-.06),m=s,arm=.75,cov=6))
        for i in range(4):M.append(wingfeather(A3(s*(.10+.20*i),2.45,-1.75),unit((s*.16*i,-.50,-1)),(0,1,-.45),3.7-.3*i,.58,t=.06))
    return {},{'body':cat(*M),'steel':cat(*K),'eye':cat(*h[3])}
def flyer():
    """in flight along +z, wings flat to both sides. The game bends them"""
    B=[sweep([(0,.0,-1.9),(0,.05,-.9),(0,.05,.1),(0,.12,1.0),(0,.2,1.6)],[.30,.62,.74,.58,.42],n=14,sub=4)];h=rhead((0,.26,2.05),nod=6);M=[fuse([*B,*h[0]],.06,2,.45)];K=[*h[2]]
    for s in(1,-1):
        for i in range(3):M.append(wingfeather(A3(s*(.06+.16*i),.05,-1.4),unit((s*.17*i,-.02,-1)),(0,1,0),2.5-.2*i,.56,t=.05))
        a=A3(s*.45,.25,.75);M.append(wing(a,a+A3(s*2.0,.10,.55),a+A3(s*4.2,.05,.35),a+A3(s*6.4,0,-.5),(0,1,0),4.6,3.1,(s*.12,0,-1),m=s,arm=.5,cov=3))
    return {},{'body':cat(*M),'steel':cat(*K),'eye':cat(*h[3])}
C3={'robe':'#8b8fa0','cape':'#6d7182','skin':'#a9adba','steel':'#4a4e5c','glow':'#ffb848','trim':'#9a8a68','body':'#777b8c','wing':'#8d91a2','horn':'#b4b2aa','eye':'#ffcf70','gold':'#c09a50','sword':'#9aa4b8','tunic':'#747888','plate':'#80859a','fur':'#5a5e6c','cloth':'#5a5e6c'}
BIRD={'body':'#2b2f42','steel':'#4a5066','eye':'#ffd070'}
if __name__=='__main__':
    for n in sys.argv[1:]:
        bl.reset();S,o=globals()[n]();o={k:(np.asarray(a,float),np.asarray(t,int)) for k,(a,t) in o.items()};pickle.dump((o,{}),open('go_'+n+'.pkl','wb'));a=np.concatenate([x[0] for x in o.values()]);lo,hi=a.min(0),a.max(0);print(n,{k:len(x[1]) for k,x in o.items()},lo.round(1),hi.round(1),flush=True)
        L=[(x,(BIRD if n in('raven','perch','flyer') else {}).get(k,C3.get(k,'#888c9c')),k not in('steel','sword')) for k,x in o.items()];c=(lo+hi)/2;d=np.linalg.norm(hi-lo)*1.75;V=[(c,d,a,5 if n!='flyer' else 50,50) for a in(0,50,180)]
        if n in('bearer','assassin','angel'):V.append(((0,15.6,.5),17,14,-4,50))
        else:V.append(((c[0],hi[1]*.62 if n!='flyer' else 0,1.2),d*.5,40,8,50))
        view('go_'+n+'.png',L,V,520,760 if n not in('flyer',) else 420,10)
