"""The Fire Kings: three rulers of old in long robes, each holding a bowl of fire. Human units (1 = 10 cm); feet on y = 0"""
from dress import *;from body1 import M as MR,F as FR
from beastkit import *
from scipy.optimize import minimize
import pickle,king2 as K2,goddess3 as G3
def fold(x,k,ph=0):return np.sin(x*k+ph)+.4*np.sin(x*k*1.9+ph*2+1)
SHAPE={'old':{**MR,'macrodetails/caucasian-male-young':.35,'macrodetails/caucasian-male-old':.65},'war':MR,'queen':FR}
STONE,ROBE,WRAP,HAIR,GOLD='#f4d3a2','#e9b680','#d08a52','#dda06a','#ffc23a'
def posed(kind):
    v0=shape(SHAPE[kind]);S=joint(v0,'upperarm01.L');goal=np.array([1.30,S[1]-3.05,S[2]+2.55])
    def mk(q):
        P={'spine01':[('x',1)],'neck01':[('x',3)],'head':[('x',9)]}
        for s,g in(('L',1),('R',-1)):P['upperarm01.'+s]=[('z',g*q[0]),('x',q[1]),('y',g*q[2])];P['lowerarm01.'+s]=[('x',q[3]),('y',g*q[4])]
        return P
    def cost(q):
        _,Q,T=pose(v0,mk(q));w=at(v0,Q,T,'wrist.L');e=at(v0,Q,T,'lowerarm01.L');return 9*np.sum((w-goal)**2)+1.2*(e[0]-S[0]-.75)**2+.6*max(0,e[2]-S[2]-.5)**2+.00004*np.sum(np.array(q)**2)
    q=minimize(cost,[-28,-18,0,-55,-20],method='Nelder-Mead',options=dict(maxiter=130,xatol=.4,fatol=.004)).x;P=mk(q);print(kind,'arms',q.round(),cost(q))
    for s,g in(('L',1),('R',-1)):P=aim_hand(v0,P,s,(-g*.34,.10,1),(g,.10,g*.34 if s=='L' else -g*-.34));P.update(curl(v0,s,[(12,16,10),(12,16,10),(13,18,12),(16,20,14)],10))
    v,Q,T=pose(v0,P);return v0,v,Q,T
def subd(v0,v,fs,n=1,sm=0):
    o,_=bl.mesh('a',v0,fs);bl.mod(o,'SUBSURF',levels=n,render_levels=n);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',v,fs);bl.mod(o,'SUBSURF',levels=n,render_levels=n)
    if sm:bl.mod(o,'SMOOTH',factor=.5,iterations=sm)
    p,_=bl.ev(o);bpy.data.objects.remove(o);return r,p,t
def build(kind,X,lo=False):
    v0,v,Q,T=X;J=lambda b,e='head':at(v0,Q,T,b,e);body=faces('body');bi=np.unique(np.concatenate(body));arms=limb_mask(v0,ARM('L')+ARM('R'));female=kind=='queen'
    out=[];add=lambda p,c,k,f=0:out.append((p,c,k,f));bl.reset();qk=1 if not lo else .17;N=lambda n:max(40,int(n*qk));fl=v0[bi][:,1].min();sy=joint(v0,'upperarm01.L')[1]
    # ---- head, neck and hands
    nk=joint(v0,'neck01')[1];vis=[f for f in body if v0[f][:,1].min()>nk-.55 and arms[f].max()<.05];r,p,t=subd(v0,v,vis);add(part(less((p,t),N(2600))),STONE,0)
    hd=limb_mask(v0,[b for b in W if b.startswith(('wrist','finger','metacarpal'))]);vis=[f for f in body if hd[f].min()>.5];r,p,t=subd(v0,v,vis);add(part(less((p,t),N(1300))),STONE,0)
    E=[]
    for s_ in 'lr':ev,et=sub(v,faces(f'helper-{s_}-eye'),0);E.append((ev,et))
    add(part(less(cat(*E),N(260))),'#ff9a1e',5)
    # ---- hair and crown
    if female:
        HM,HR=head_map(v0,v,bi);h0=v0[bi][limb_mask(v0,['head'])[bi]>.6];
        for n_,x_ in dict(v0=v0,v=v,HM=HM,HR=HR,sk=Skull(v0,bi,(h0.min(0)+h0.max(0))/2*[0,1,1]+[0,.05,0]),J=J).items():setattr(G3,n_,x_)
        G3.rng=np.random.default_rng(4);h=G3.hair();band,rays=G3.crown();add(part(less(h,N(3000))),HAIR,0)
    else:
        K2.v0=v0;hm=limb_mask(v0,['head'])[bi]>.6;hc=(v0[bi][hm].min(0)+v0[bi][hm].max(0))/2;hc[0]=0;K2.sk=Skull(v0,bi,hc+[0,-.05,0]);HM,HR=head_map(v0,v,bi);K2.HM=HM;K2.rng=np.random.default_rng(7);h=K2.head();add(part(less(h['mane'],N(2400))),HAIR,0);band,rays=h['crown'],h['rays'];S_=K2.sk;BD=[];rg=np.random.default_rng(3);LN=1 if kind=='old' else .42
        for row in range(4):
            n_=15-row*2
            for i in range(n_):
                q_=i/(n_-1)*2-1;p0=S_(D(q_*(80-row*13),-33-row*7+17*abs(q_)**2),.02);ln_=np.interp(abs(q_),[0,.4,1],[2.7,1.8,.8])*(1-.10*row)*(.9+.2*rg.random())*LN;w_=[p0]
                for k_ in range(1,7):u=k_/6;w_.append(p0+A3(-.30*q_*u,-ln_*u,.34*np.sin(u*2.2)*LN+.10*row*LN)+D(q_*70,0)*.12*LN+A3(.10*np.sin(u*8+i*1.7+row)*LN,0,0))
                BD.append(sweep(w_,np.interp(np.linspace(0,1,7),[0,.25,.65,1],[.13,.20,.15,.02]),n=8,sub=2))
        for s_ in(1,-1):
            for j_ in range(3):BD.append(sweep([S_(D(s_*(3+u*(26+j_*3)),np.interp(u,[0,.4,1],[-20,-22,-42-j_*6])),.05+.13*np.sin(u*2.6)) for u in np.linspace(0,1,7)],[.05,.12,.15,.14,.11,.07,.02],n=8,sub=2))
            BD.append(sweep([S_(D(s_*(6+k_*9),[10,13,14,9][k_]),.07) for k_ in range(4)],[.08,.13,.11,.03],n=8,sub=3))
        bd=fuse(BD,.05,1,.4);add(part(less((HM(bd[0]),bd[1]),N(2000))),HAIR,0)
    up=HR@A3(0,1,0);b0=(band[0]@up).max()-.1;k_=np.maximum(rays[0]@up-b0,0);rays=(rays[0]+np.outer(k_*{'old':-.2,'war':.55,'queen':.25}[kind],up),rays[1]);add(part(less(band,N(900))),GOLD,10);add(part(less(rays,N(900))),GOLD,10)
    # ---- robe: the upper part lies on the body, with folds that hang from the shoulders
    tg=[f for f in faces('helper-tights') if v0[f][:,1].min()>2.1 or arms[f].max()>.3];tg=[f for f in tg if hd[f].max()<.5];r,p,t=subd(v0,v,tg,1,3);n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];ar=limb_mask(v0,ARM('L')+ARM('R'));
    torso=1/(1+np.exp((x-sy*0-2.0)*4));o_=.16+.05*fold(np.arctan2(r[:,0],r[:,2]+.2),11)*torso*np.clip((sy-Y)/2,0,1)+.06*fold(x,5.5)*(1-torso);d=(nk-.05)-Y+.0*x;m=d[t].min(1)>0;add(part(less((p+n*o_[:,None],t[m]),N(2800))),ROBE,0)
    # ---- skirt of the robe, down to the ground
    lt=[f for f in faces('helper-tights') if arms[f].max()<.3];tv,_=sub(v,lt,1);wy=2.75 if not female else 3.6;c0=np.array([0,wy,0.]);q=tv[np.abs(tv[:,1]-wy)<.2];c0[2]=(q[:,2].min()+q[:,2].max())/2;nn=90 if not lo else 26;mm=16 if not lo else 6;TH=np.linspace(-np.pi,np.pi,nn,endpoint=False);R=[];run=np.zeros(nn);H=wy-fl
    for j in range(mm*2):
        s=j/(mm*2-1);y=wy-s*H;pp=tv[np.abs(tv[:,1]-y)<.3]-c0;pa=np.arctan2(pp[:,0],pp[:,2]);pr=np.hypot(pp[:,0],pp[:,2]);h=np.array([(pr*np.cos(np.clip((pa-k+np.pi)%(2*np.pi)-np.pi,-1.5,1.5))).max() for k in TH])+.2;run=np.maximum(run,h)
        if j%2==0 or j==mm*2-1:
            fr=np.exp(-(TH/.42)**4);rad=run+s*(1.1 if not female else 1.7)+(.05+.24*s)*(np.sin(TH*17+.4*np.sin(s*3))+.45*np.sin(TH*9+1))*(1-fr*.9);R.append(np.stack([np.sin(TH)*rad,np.full(nn,y),c0[2]+np.cos(TH)*rad],1))
    R=np.array(R);cv,cf=tube(R);add(part((cv,tri(cf)[:,::-1])),ROBE,0)
    grow=lambda a,o:(a-c0*[1,0,1]-[0,0,0])*[1,0,1]*(1+o/np.linalg.norm((a-c0)*[1,0,1],axis=1)[:,None])+c0*[1,0,1]+a*[0,1,0]
    hem=np.array([R[-1],grow(R[-1],.14),grow(R[-1]*[1,1,1]+[0,.42,0],.12),R[-1]*[1,1,1]+[0,.46,0]]);cv,cf=tube(hem);add(part((cv,tri(cf)[:,::-1])),GOLD,10)
    # ---- belt, and a long embroidered band down the front
    B0=[]
    for o,h in((-.1,-.3),(.14,-.3),(.22,-.2),(.14,0),(.22,.2),(.14,.3),(-.1,.3)):B0.append(grow(R[0][::(2 if not lo else 1)],o)+[0,h,0])
    cv,cf=tube(np.array(B0));add(part((cv,tri(cf))),GOLD,10)
    i0=nn//2;w_=int(round(.21/(2*np.pi/nn))) or 1;row=[]
    for j in range(len(R)):a=grow(R[j],.10);row.append([a[i0-w_]-[0,0,.14],a[i0-w_],a[i0],a[i0+w_],a[i0+w_]-[0,0,.14]])
    row=np.array(row)[:-1] if not lo else np.array(row);cv,cf=tube(row,False);add(part((cv,tri(cf)[:,::-1])),WRAP,0)
    if not lo:
        L=[]
        for j in range(2,len(R)-3,3):l=flameleaf(.62,1.05,.09);a=grow(R[j+3],.16)[i0];up_=unit(R[j][i0]-R[j+3][i0]);L.append((frame(l[0],a,up_,[0,0,1]),l[1]))
        add(part(cat(*L)),GOLD,10,1)
    # ---- wide sleeves
    SL=[]
    for s in 'LR':
        a,b=J('lowerarm01.'+s),J('wrist.'+s);R2=[];ns_=20 if not lo else 8;d=unit(b-a);sd=unit(np.cross(d,[0,1,0]));u_=np.cross(sd,d);TT=np.linspace(0,2*np.pi,ns_,endpoint=False)
        for q_,r_,dp in((-.12,.62,0),(.25,.68,.15),(.6,.82,.55),(.92,.95,1.15),(.95,.80,1.05),(.6,.55,.3)):
            c=a+(b-a)*q_;dn=np.clip(-np.cos(TT),0,1);R2.append(c+sd*(np.sin(TT)*r_*(1-.25*dn))[:,None]+u_*(np.cos(TT)*r_)[:,None]-np.outer(dn**1.5*dp,[0,1,0])+sd*(.05*np.sin(TT*5))[:,None])
        cv,cf=tube(np.array(R2));f_=tri(cf);SL.append((cv,f_ if np.einsum('ij,ij->i',normals(cv,f_),cv-(a+b)/2).mean()>0 else f_[:,::-1]))
    add(part(cat(*SL)),WRAP,0)
    # ---- shoulders
    if kind=='war':
        M=[]
        for s,g in(('L',1),('R',-1)):
            a=J('upperarm01.'+s)+[g*.12,.12,0];ax=unit(A3(g*.75,.75,0))
            for j,(rr,hh,oo) in enumerate(((1.02,.62,.05),(1.10,.46,-.38),(1.12,.36,-.78))):
                l=lathe([(rr,-.12),(rr+.09,-.02),(rr*.98,.12),(rr*.72,hh*.75),(rr*.35,hh),(0,hh*1.05)],24 if not lo else 9);M.append((frame(l[0],a+ax*oo+A3(g*.10,-.16,0)*j,ax,[0,0,1]),l[1]))
            for k in range(3):l=flameleaf(.7-.1*k,1.5-.25*k,.14);M.append((frame(l[0],a+ax*.5+[0,0,-.35+.35*k],unit(A3(g*.9,1.1,-.35+.3*k)),[0,0,1]),l[1]))
        add(part(cat(*M)),GOLD,10,1)
    else:
        tg=[f for f in faces('helper-tights') if v0[f][:,1].min()>sy-3 and v0[f][:,1].max()<nk+.4 and arms[f].max()<1.1 and np.abs(v0[f][:,0]).max()<joint(v0,'upperarm01.L')[0]+1.5];r,p,t=subd(v0,v,tg,1,10);n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];Z=r[:,2];fr=1/(1+np.exp(-(Z-.2)*5));X1=joint(v0,'upperarm01.L')[0]
        d=np.minimum(np.minimum(Y-(sy-.95-.35*np.clip(1-x/1.2,0,1)*fr*2+.10*fold(x,7)),(X1+1.05-x)*.7+.05*fold(Z,7)),nk+.15-Y);m=d[t].min(1)>-.05;a=(p+n*(.36+.08*fold(Y-.55*x,8.5))[:,None],t[m]);add(part(less(thick(a[0],a[1],.18,-1),N(2600))),WRAP,0)
        C=[p[np.argmin((r[:,0]-g*X1*.62)**2+(r[:,1]-sy+.25)**2+(Z<.3)*9)]+[0,0,.42] for g in(1,-1)];SW=[]
        for i in range(4 if not lo else 1):
            u=np.linspace(0,1,9);L_=C[1]+(C[0]-C[1])*u[:,None];L_[:,1]-=(.25+.33*i)*4*u*(1-u);L_[:,2]+=(.30+.12*i)*(4*u*(1-u))**.6;SW.append(sweep(L_,[.10]+[.17]*7+[.10],n=8 if not lo else 5,sub=2 if not lo else 1))
        add(part(cat(*SW)),WRAP,0);l=lathe([(0,-.12),(.46,-.06),(.46,.12),(.34,.20),(.26,.10),(0,.24)],16 if not lo else 7);add(part(cat(*[(frame(l[0],c+[0,0,.06],unit(A3(np.sign(c[0])*.3,.25,1)),[0,1,0]),l[1]) for c in C])),GOLD,10)
    # ---- cloak to the ground
    BK=[(a[:,1].mean(),a[:,2].min()) for a in R]+[(y_,min([q_[2] for q_ in v[bi][(np.abs(v[bi][:,1]-y_)<.25)&(limb_mask(v0,ARM('L')+ARM('R'))[bi]<.3)]]+[0])-.35) for y_ in np.linspace(wy+.4,joint(v0,'neck01')[1],8)];BK=np.array(sorted(BK));mx=BK[:,1].copy();mx=np.minimum.accumulate(mx[::-1])[::-1]
    R=[];nu,nv=(37,11) if not lo else (11,5);sh=J('upperarm01.L');W0=sh[0]+.65;top=J('neck01')[1]+.05
    for j in range(nv):
        q_=j/(nv-1);rw=[]
        for i in range(nu):a_=i/(nu-1)*2-1;w=W0+1.0*q_;y_=top-(.75)*abs(a_)**2.2-(top-.75*abs(a_)**2.2-fl-.03)*q_;rw.append([a_*w,y_,np.interp(y_,BK[:,0],mx)-.28+(.75-.2*q_)*abs(a_)**2.5*(1+.6*q_)+.16*fold(a_*w,4.2,q_)*(.25+q_)-.12*q_])
        R.append(rw)
    cv,cf=tube(np.array(R),False);add(part(thick(cv,tri(cf),.18) if not lo else (np.r_[cv,cv-[0,0,.1]],np.r_[tri(cf),tri(cf)[:,::-1]+len(cv)])),WRAP,0)
    # ---- the bowl of fire, resting on both hands
    pl=np.mean([J(f'finger{i}-1.{s}') for i in(2,3,4,5) for s in 'LR'],0);c=pl+[0,.18,.15];b=lathe([(0,-.05),(.75,-.02),(.85,.08),(.50,.24),(.55,.34),(1.25,.62),(1.80,1.05),(1.98,1.38),(2.10,1.42),(2.10,1.55),(1.88,1.57),(1.7,1.3),(0,1.05)],36 if not lo else 12);add(part((b[0]+c,b[1])),GOLD,10)
    if not lo:
        L=[]
        for i in range(12):a=2*np.pi*i/12;l=flameleaf(.6,.78,.10);d=A3(np.sin(a),0,np.cos(a));L.append((frame(l[0],c+d*1.40+[0,.66,0],unit(d*.75+[0,1,0]),d),l[1]))
        add(part(cat(*L)),'#e8842c',10,1)
    print(kind,'lo' if lo else 'hi',sum(len(p[1]) for p,*_ in out),'bowl',(c+[0,1.2,0]-[0,fl,0]).round(2).tolist())
    return [((np.asarray(p_[0])-[0,fl,0],np.asarray(p_[1]),None,None),c_,k_,f_) for p_,c_,k_,f_ in out],(c+[0,1.2,0]-[0,fl,0]).tolist()
if __name__=='__main__':
    import sys
    G={}
    for k in(sys.argv[1:] or('old','war','queen')):X=posed(k);hi,b=build(k,X);l,_=build(k,X,True);G[k]=(hi,l,b)
    pickle.dump(G,open('kings.pkl','wb'));
    for k in G:view(f'king_{k}.png',[(p,c,not f) for p,c,_,f in G[k][0]],[((0,9.5,0),44,a,4,50) for a in(0,55,180)]+[((0,15,0),14,18,6,50)],520,760,8);
    k=list(G)[0];view('king_lo.png',[(p,c,not f) for p,c,_,f in G[k][1]],[((0,9.5,0),44,a,4,50) for a in(0,55)],520,760,8)
