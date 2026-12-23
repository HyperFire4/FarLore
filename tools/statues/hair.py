from parts import *
def rigid(A,Bv):
    a,b=A.mean(0),Bv.mean(0);U,S,Vt=np.linalg.svd((A-a).T@(Bv-b));D=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]);R=Vt.T@D@U.T;return lambda p:(np.asarray(p)-a)@R.T+b, R
def head_map(v0,v,b):
    h=limb_mask(v0,['head'])[b]>.97;return rigid(v0[b][h],v[b][h])
class Skull:
    def __init__(s,v0,b,c):
        h=limb_mask(v0,['head'])[b]>.4;d=v0[b][h]-c;s.c=np.array(c);s.r=np.linalg.norm(d,axis=1);s.n=d/s.r[:,None]
    def __call__(s,w,o=0):
        w=np.array(w,float);w/=np.linalg.norm(w);k=s.n@w;i=np.argsort(-k)[:12];g=np.exp((k[i]-1)*400);return s.c+w*((s.r[i]*g).sum()/g.sum()+o)
def D(az,el):a,e=np.radians(az),np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
def wingfeather(b,d,n,L,w,sweep=0,t=.05,pt=0,lo=0):
    """one carved feather: ridge along the shaft, rounded tip, bent a little"""
    d=np.array(d,float);d/=np.linalg.norm(d);n=np.array(n,float);n=n-d*(n@d);n/=np.linalg.norm(n);x=np.cross(n,d);S=[0,.2,.5,.78,.92,1];Wd=[.5,.92,1,.74,.40,.03] if pt else [.45,.85,1,.92,.62,.06];R=[]
    if lo:S,Wd=[0,.38,.74,1],([.5,1,.66,.03] if pt else [.45,1,.92,.05])
    for s,q in zip(S,Wd):
        c=b+d*L*s+x*sweep*L*s*s+n*(-.05*L*s*s);hw=w*q*.5;R.append([c-x*hw-n*t*.3,c+n*t*(1.3-.6*s),c+x*hw-n*t*.3,c-n*t*.8])
    v,f=tube(np.array(R));f=tri(f);k=len(v);f=np.r_[f[:,::-1],[[0,1,2],[0,2,3]],[[k-4,k-2,k-3],[k-4,k-1,k-2]]];return v,f
def wing(S,E,Wr,H,n,Lp,Ls,down,out=None,m=1,arm=.6,cov=4):
    """bird wing: S shoulder, E elbow, Wr wrist, H end of the hand; n faces the viewer; Lp, Ls lengths of the long feathers; down is the way the inner ones hang"""
    S,E,Wr,H,n,down=[np.array(q,float) for q in(S,E,Wr,H,n,down)];n/=np.linalg.norm(n);down/=np.linalg.norm(down);hand=(H-Wr)/np.linalg.norm(H-Wr);P=[]
    from scipy.interpolate import CubicSpline,PchipInterpolator
    arc=CubicSpline([0,.34,.72,1],np.array([S,E,Wr,H]))
    def dr(t):  # way the feathers point, from hanging to reaching out along the hand
        k=np.interp(t,[0,.3,.72,.86,1],[0,.16,.42,.72,1.]);a=down*(1-k)+hand*k;return a/np.linalg.norm(a)
    ln=lambda t:np.interp(t,[0,.2,.6,.72,.85,.95,1],[Ls*.8,Ls,Ls*1.05,Ls*1.2,Lp*.93,Lp,Lp*.86])
    # flight feathers
    N=11+13
    for i in range(N):
        t=1-(i/(N-1))**.92 if i<N else 0;w=np.interp(t,[0,.7,1],[.17*Ls,.17*Ls,.115*Lp]);P.append(wingfeather(arc(t)-n*(.02*Ls+.012*Ls*i/N),dr(t),n,ln(t),w*1.25,sweep=.10*m*np.interp(t,[0,.7,1],[.2,.5,1]),t=.018*Ls))
    # coverts, each row shorter and higher
    for r,(k,c,o,wd) in enumerate([(.56,19,.03,.15),(.37,21,.075,.125),(.24,24,.115,.10),(.155,26,.15,.085),(.10,28,.185,.075)][:cov]):
        for i in range(c):
            t=1-(i+(.5 if r%2 else 0))/(c-.4);t=max(t,0);P.append(wingfeather(arc(t)+n*o*Ls*.55,dr(t)*1+n*-.06,n,ln(t)*k*np.interp(t,[0,.8,1],[1.05,1,.8]),wd*Ls*1.35,sweep=.05*m,t=.02*Ls))
    t=np.linspace(0,1,9);P.append(sweep(arc(t)+n*.05*Ls,np.interp(t,[0,.15,.34,.72,1],[.16,.15,.12,.09,.03])*Ls*arm,n=10,sub=2))
    # thumb feathers
    for i in range(3):P.append(wingfeather(arc(.73)+n*.09*Ls,hand*1+dr(.7)*(.25+.18*i),n,Lp*(.3-.05*i),.07*Lp,t=.02*Ls))
    return cat(*P)
