from hair import *
import pickle,sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.interpolate import CubicSpline,PchipInterpolator
V=lambda *a:np.array(a,float)
def unit(a):a=np.array(a,float);return a/np.linalg.norm(a)
def ball(c,r,n=20):
    a=np.linspace(0,np.pi,n);v,f=lathe([(np.sin(q),-np.cos(q)) for q in a],n*2);return v*np.array(r)+np.array(c),f
def turn(yaw,pitch,roll=0):return Ro.from_euler('YXZ',[yaw,pitch,roll],degrees=True)
HEAD=V(0,30.6,2.0);HRt=turn(24,-6);hd=lambda m:(HRt.apply(m[0]*1.2)+HEAD,m[1])
def leafcurve(P,w,n,t=.12,shape=None):
    """long ribbon plume along a curve with a raised shaft"""
    P=np.array(P,float);s=np.linspace(0,1,len(P));N=22;q=np.linspace(0,1,N);c=CubicSpline(s,P)(q);tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None];n=np.array(n,float);R=[]
    for i in range(N):
        m=n-tg[i]*(n@tg[i]);m/=np.linalg.norm(m);x=np.cross(m,tg[i]);h=w*(shape(q[i]) if shape else np.sin(np.pi*np.clip(q[i]*.9+.08,0,1))**.7)/2;R.append([c[i]-x*h,c[i]+m*t*(1.2-q[i]*.7),c[i]+x*h,c[i]-m*t*.6])
    v,f=tube(np.array(R));f=tri(f)[:,::-1];k=len(v);return (v,np.r_[f,[[0,1,2],[0,2,3]],[[k-4,k-2,k-3],[k-4,k-1,k-2]]]),c,tg
def body():
    ax=[(0,7.8,-5.2),(0,10.8,-3.0),(0,14.6,-.9),(0,18.6,.3),(0,22.2,-.2),(0,25.4,-1.5),(0,28.3,-1.0),(0,30.5,1.2)];rad=[.8,2.2,3.6,4.2,3.2,2.05,1.75,1.8]
    M=[sweep(ax,rad,n=28,sub=6),ball((0,17.4,2.2),(3.2,4.9,3.2)),ball((0,20.6,1.8),(2.7,3.3,2.5))]
    for s in(1,-1):M+=[ball((s*2.9,19.6,-.9),(2.2,3.1,2.4)),sweep([(s*1.9,12,.4),(s*2.7,9.4,1.4),(s*2.9,6.6,.9),(s*2.8,4.5,-.3)],[2.0,1.95,1.12,.6],n=20,sub=5)]
    H=[ball((0,.5,.2),(1.7,1.55,2.15)),ball((0,-.35,-.3),(1.6,1.4,1.8))]
    for s in(1,-1):H+=[sweep([(s*.5,.75,2.35),(s*1.15,1.12,1.6),(s*1.72,1.18,.55),(s*1.6,.9,-.8)],[.24,.42,.42,.18],n=10,sub=5),ball((s*1.15,-.35,.5),(.62,.75,1.0))]
    M+=[hd(m) for m in H];b=fuse(M,.17,5,.6);return b,CubicSpline(np.linspace(0,1,len(ax)),np.array(ax)),ax
def build():
    out={};bl.reset();(bv,bf),AX,ax=body();out['body']=(bv,bf);T=BVHTree.FromPolygons([tuple(p) for p in bv],[tuple(int(i) for i in f) for f in bf])
    def hit(c,d):
        h=T.ray_cast(Vector(c+d*14),Vector(-d),14);return (np.array(h[0]),np.array(h[1])) if h[0] is not None else (None,None)
    A,Bf=[],[];rg=np.random.default_rng(3)
    # ---- body feathers in overlapping rows, from the head down to the tail
    rows=26
    for j in range(rows):
        u=np.interp(j,[0,rows-1],[.955,.10]);c=AX(u);tg=unit(AX(u-.02)-AX(u+.02));L=np.interp(u,[.1,.35,.62,.8,.95],[3.6,3.3,2.6,2.0,1.25]);wd=L*np.interp(u,[.1,.6,.95],[.46,.46,.44]);x=V(1,0,0);z=unit(np.cross(x,tg));z=z if z[2]>0 or abs(tg[1])<.3 else -z
        rr=[np.linalg.norm(p-c) for p in[hit(c,unit(np.sin(a)*x+np.cos(a)*z))[0] for a in np.linspace(0,6,9)] if p is not None];n=max(9,int(2*np.pi*np.mean(rr)/(wd*.80)))
        for i in range(n):
            a=2*np.pi*(i+.5*(j%2))/n;d=unit(np.sin(a)*x+np.cos(a)*z);p,nn=hit(c,d)
            if p is None:continue
            if nn@d<0:nn=-nn
            if u>.93 and d[2]>.2:continue
            t_=unit(tg-nn*(tg@nn));(A if rg.random()<.5 else Bf).append(wingfeather(p+nn*.02-t_*L*.12,t_+nn*(.17+.08*rg.random()),nn,L*(.92+.16*rg.random()),wd,t=.05*L**.5+.02,pt=1,lo=1))
    # ---- small feathers over the head, all swept back from the beak
    hc=V(0,.15,.1);gold=(1+5**.5)/2;n=230
    for i in range(n):
        y=1-2*(i+.5)/n;a=2*np.pi*i/gold;d=V(np.cos(a)*(1-y*y)**.5,np.sin(a)*(1-y*y)**.5,y)   # y runs from the beak to the nape
        if y>.80 or y<-.75:continue
        dw=HRt.apply(d);h=T.ray_cast(Vector(HRt.apply(hc*1.2)+HEAD+dw*6),Vector(-dw),6)
        if h[0] is None:continue
        q=np.array(h[0]);nn=np.array(h[1]);nn=nn if nn@dw>0 else -nn;loc=HRt.inv().apply(q-HEAD)/1.2
        if min(np.linalg.norm(loc-V(s*1.36,.55,1.05)) for s in(1,-1))<.95 or loc[2]>1.15 or (loc[2]>.4 and loc[1]<.2):continue
        t_=HRt.apply(V(0,-.15,-1.));t_=unit(t_-nn*(t_@nn));(A if rg.random()<.5 else Bf).append(wingfeather(q-t_*.1-nn*.03,t_+nn*.05,nn,1.05,.5,t=.035,pt=1,lo=1))
    # ---- feathered thighs
    for s in(1,-1):
        cs=CubicSpline(np.linspace(0,1,4),np.array([(s*1.9,12,.4),(s*2.7,9.4,1.4),(s*2.9,6.6,.9),(s*2.8,4.5,-.3)]))
        for j in range(7):
            u=.16+j*.125;c=cs(u);tg=unit(cs(u+.03)-cs(u-.03));z=unit(np.cross([1.,0,0],tg));L=np.interp(j,[0,6],[2.7,1.5]);n=int(np.interp(j,[0,6],[17,10]))
            for i in range(n):
                a=2*np.pi*(i+.5*(j%2))/n;d=unit(np.sin(a)*V(1,0,0)+np.cos(a)*z);h=T.ray_cast(Vector(c),Vector(d),5)
                if h[0] is None:continue
                p,nn=np.array(h[0]),np.array(h[1]);nn=nn if nn@d>0 else -nn
                if j<3 and d[0]*s<-.3:continue
                t_=unit(tg-nn*(tg@nn));(A if rg.random()<.5 else Bf).append(wingfeather(p,t_+nn*.12,nn,L,L*.44,t=.08,pt=1,lo=1))
    out['fa'],out['fb']=cat(*A),cat(*Bf)
    # ---- legs, toes and claws
    G=[];K=[]
    for s in(1,-1):
        an=V(s*2.8,4.7,-.3);ft=V(s*2.8,.75,.7);G.append(sweep([an,(an+ft)/2+V(0,0,-.1),ft],[.62,.5,.62],n=12,sub=5))
        for k in range(6):q=an+(ft-an)*(.22+k*.13);G.append(sweep([q+V(np.sin(b)*.5,.05*np.cos(b),np.cos(b)*.52) for b in np.linspace(-1.9,1.9,7)],[.05,.15,.19,.2,.19,.15,.05],n=6,sub=2))
        for a,ln in((-.55,3.1),(0,3.5),(.55,3.1),(np.pi+.12*s,2.3)):
            a=a+s*.12;d=V(np.sin(a),0,np.cos(a));P=[ft+V(0,.1,0),ft+d*ln*.28+V(0,.35,0),ft+d*ln*.55+V(0,-.05,0),ft+d*ln*.80+V(0,.12,0),ft+d*ln*.98+V(0,-.18,0)];G.append(sweep(P,[.55,.50,.40,.42,.30],n=9,sub=4))
            for m,r in((.42,.44),(.70,.42),(.9,.36)):G.append(ball(ft+d*ln*m+V(0,-.22,0),(r,r*.7,r),7))
            c0=P[-1];K.append(sweep([c0-d*.15,c0+d*.45+V(0,.22,0),c0+d*.95+V(0,-.02,0),c0+d*1.15+V(0,-.62,0)],[.27,.27,.17,.02],n=8,sub=4))
    out['feet']=fuse(G,.12,3,.5)
    # ---- open hooked beak
    up=sweep([(0,.45,1.75),(0,.62,2.7),(0,.42,3.7),(0,-.25,4.4),(0,-1.15,4.55)],[.85,.80,.58,.32,.03],n=14,sub=5,flat=1);up[0][:,0]*=.72
    lo=sweep([(0,-.55,1.4),(0,-1.15,2.5),(0,-1.65,3.35),(0,-1.75,3.8)],[.68,.52,.28,.03],n=12,sub=4);lo[0][:,0]*=.75;K+=[hd(up),hd(lo)];tg=sweep([(0,-.1,1.6),(0,-.5,2.6),(0,-.75,3.3)],[.3,.24,.03],n=8,sub=3);out['tongue']=hd(tg)
    out['horn']=cat(*K);out['eye']=cat(*[hd(ball((s*1.36,.55,1.05),(.34,.40,.42),9)) for s in(1,-1)])
    # ---- crest of flame plumes
    C=[];D_=[]
    for i,(a,l) in enumerate([(0,8.2),(-.42,6.8),(.42,6.8),(-.85,5.2),(.85,5.2),(-.2,5.0),(.2,5.0)]):
        x=np.sin(a);P=[(x*.7,1.5,.3),(x*1.3,1.5+l*.30,-l*.10),(x*2.0,1.5+l*.52,-l*.34),(x*2.9,1.5+l*.62,-l*.66),(x*3.4,1.5+l*.80,-l*.92)];m,_,_=leafcurve(P,1.15,V(0,.7,.7)+V(x*.3,0,0),.13,lambda q:np.interp(q,[0,.2,.45,.62,.76,.9,1],[.32,.42,.5,.85,1.1,.55,.02]));(C if i%2 else D_).append(hd(m))
    out['crestA'],out['crestB']=cat(*C),cat(*D_)
    # ---- wings, lifted high
    W_=[];
    for s in(1,-1):W_.append(wing((s*2.9,20.2,-1.3),(s*9.2,22.8,-3.6),(s*17.6,33.2,-4.2),(s*24.2,41.2,-3.0),(-s*.06,-.12,1),17.5,11.2,(s*.42,-1,-.1),m=s,arm=.62,cov=5))
    out['wings']=cat(*W_)
    # ---- train of long plumes, each with barbs and a burning eye at the end
    TA,TB,TC=[],[],[]
    for i in range(13):
        q=i/12*2-1;l=1-.22*abs(q);b=i%2;h=lambda z,k:-z*(1-.38*abs(q)*k);P=[(q*1.0,9.2,-5.0),(q*3.2,6.0,h(7.4,.3)),(q*7.2,2.4-b*.9,h(10.8,.7)),(q*12,2.2-b*1.5,h(14.4,1)),(q*15.6,6.4-b*2.4,h(16.8,1.05)),(q*17,12.6-b*3.2,h(17.4,1.1))]
        m,c,tg=leafcurve(P,1.25,V(0,1,.35),.22,lambda q_:np.interp(q_,[0,.1,.8,1],[.5,1,.8,.3]));TA.append(m)
        for k in range(3,20):
            if k%2 and k<17:pass
            u=k/21;ln=np.interp(u,[.1,.5,.8,1],[2.2,3.3,2.9,1.9])
            for s in(1,-1):up=V(0,1,.35);up=unit(up-tg[k]*(up@tg[k]));x=np.cross(up,tg[k]);(TB if k%2 else TC).append(wingfeather(c[k]+up*(.02 if k%2 else -.05),unit(tg[k]+x*s*.62),up,ln,.95,sweep=.12*s,t=.08,lo=1))
        e=c[-1];d=tg[-1];up=V(0,1,.35);up=unit(up-d*(up@d));l1=flameleaf(3.6,6.2,.24);l2=flameleaf(2.0,3.6,.46);TB.append((frame(l1[0],e-d*1.4,d,up),l1[1]));TA.append((frame(l2[0],e-d*.7,d,up),l2[1]))
    out['trainA'],out['trainB'],out['trainC']=cat(*TA),cat(*TB),cat(*TC);return out
C={'body':'#c9761f','fa':'#f3ab35','fb':'#e08a22','feet':'#ffbe2e','horn':'#ffd460','tongue':'#c4321f','eye':'#c4141a','crestA':'#ff9d1e','crestB':'#ffc84a','wings':'#eda236','trainA':'#ffc84a','trainB':'#e07a1c','trainC':'#f3a030'}
if __name__=='__main__':
    out=build();pickle.dump(out,open('p_all.pkl','wb'));bl.reset()
    for k,(a,bb) in out.items():o,_=bl.mesh(k,a,bb);bl.smooth(o) if k in('body','feet','horn','eye','tongue') else 0;bl.color(o,C[k]);print(k,len(bb),end='; ')
    bl.shot('p3.png',[((0,24,-4),150,a,6,50) for a in(0,55,170)]+[((0,30,1),30,75,2,50),((0,18,0),75,20,4,50)],600,800,10)
