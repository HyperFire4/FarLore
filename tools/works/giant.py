"""The Lava Fall Colossus: a king of stone from the waist up, both hands open. Human units (1 = 10 cm); the game scales him"""
from dress import *;from body1 import M as MR
from beastkit import *
v0=shape({**MR,'macrodetails/caucasian-male-young':.35,'macrodetails/caucasian-male-old':.65})
P={'spine01':[('x',2)],'neck01':[('x',6)],'head':[('x',12)],'clavicle.L':[('z',4)],'clavicle.R':[('z',-4)],
 'upperarm01.L':[('z',-26),('x',-30),('y',-4)],'lowerarm01.L':[('x',-44),('y',-22)],'upperarm01.R':[('z',26),('x',-30),('y',4)],'lowerarm01.R':[('x',-44),('y',22)]}
def look(P,s,H,G):P=aim_hand(v0,P,s,H,G);P.update(curl(v0,s,[(10,14,10),(12,16,12),(15,20,14),(18,24,16)],8));return P
P=look(P,'L',(.10,-.10,1),(1,.12,.0));P=look(P,'R',(-.10,-.10,1),(-1,.12,.0))
v,Q,T=pose(v0,P);J=lambda b,e='head':at(v0,Q,T,b,e);body=faces('body','helper-l-eye','helper-r-eye');arms=limb_mask(v,ARM('L')+ARM('R'));bi=np.unique(np.concatenate(faces('body')))

import king2 as K2
def fold(x,k,ph=0):return np.sin(x*k+ph)+.4*np.sin(x*k*1.9+ph*2+1)
def build(lo=False):
    out=[];add=lambda p,c,k,f=0:out.append((p,c,k,f));bl.reset();q=1 if not lo else .22;N=lambda n:max(60,int(n*q))
    # ---- flesh: waist up. A few muscles carved deeper
    vis=[f for f in faces('body') if v0[f][:,1].min()>1.3 or arms[f].max()>.3];o,_=bl.mesh('a',v0,vis);bl.mod(o,'SUBSURF',levels=1,render_levels=1);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',v,vis);bl.mod(o,'SUBSURF',levels=1,render_levels=1);p,_=bl.ev(o);bpy.data.objects.remove(o)
    n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];fr=1/(1+np.exp(-(r[:,2]-.25)*5));ab=sum(.13*np.exp(-((x-.42)/.29)**4-((Y-y)/.25)**4) for y in(5.15,4.5,3.85,3.2));pec=.24*np.exp(-((x-.85)/.66)**4-((Y-6.45)/.52)**4);am=np.clip((x-1.9)/.5,0,1)*np.clip((4.3-x)/.8,0,1);p=p+n*((ab+pec)*fr+.16*am)[:,None]
    # ears, nose and mouth stay as they are. The whole body grows broader than any man
    B=lambda a:np.stack([a[:,0]*(1+.16*(1/(1+np.exp(-(8.7-a[:,1])*4)))),a[:,1],a[:,2]*1.0],1)
    sk_=less((B(p),t),N(14000));hd_=sk_[0][sk_[1]].mean(1)[:,1]>8.55;add(part((sk_[0],sk_[1][~hd_])),'#d49a68',20);add(part((sk_[0],sk_[1][hd_])),'#e0a874',0)
    # ---- hair, beard and crown, made with the king's tools
    K2.v0=v0;hm=limb_mask(v0,['head'])[bi]>.6;hc=(v0[bi][hm].min(0)+v0[bi][hm].max(0))/2;hc[0]=0;print('head centre',hc,v0[bi][hm].min(0),v0[bi][hm].max(0));K2.sk=Skull(v0,bi,hc+[0,-.05,0]);HM,HR=head_map(v0,v,bi);K2.HM=HM;h=K2.head();rc=HR.apply([0,1,0]) if hasattr(HR,'apply') else HR@A3(0,1,0);rb=(h['crown'][0]@rc).max()-.35;rv=h['rays'][0];k_=np.maximum(rv@rc-rb,0);h['rays']=(rv-np.outer(k_*.38,rc),h['rays'][1])
    add(part(less((B(h['mane'][0]),h['mane'][1]),N(12000))),'#c07a4c',0)
    add(part(less((B(h['crown'][0]),h['crown'][1]),N(2600))),'#f0bc78',0);add(part(less((B(h['rays'][0]),h['rays'][1]),N(1800))),'#f0bc78',0)
    # ---- a full beard: thick locks from ear to ear, longest under the chin
    BD=[];S_=K2.sk;rg=np.random.default_rng(3)
    for row in range(4):
        n_=15-row*2
        for i in range(n_):
            q_=i/(n_-1)*2-1;p0=S_(D(q_*(80-row*13),-33-row*7+17*abs(q_)**2),.02);ln_=np.interp(abs(q_),[0,.4,1],[2.5,1.75,.8])*(1-.10*row)*(.9+.2*rg.random());w_=[p0]
            for k_ in range(1,7):u=k_/6;w_.append(p0+A3(-.30*q_*u,-ln_*u,.34*np.sin(u*2.2)+.10*row)+D(q_*70,0)*.12+A3(.10*np.sin(u*8+i*1.7+row),0,.05*np.cos(u*7+i)))
            BD.append(sweep(w_,np.interp(np.linspace(0,1,7),[0,.25,.65,1],[.13,.20,.15,.02]),n=8,sub=2))
    for s_ in(1,-1):
        for j_ in range(3):BD.append(sweep([S_(D(s_*(3+u*(26+j_*3)),np.interp(u,[0,.4,1],[-20,-22,-42-j_*6])),.05+.13*np.sin(u*2.6)) for u in np.linspace(0,1,7)],[.05,.12,.15,.14,.11,.07,.02],n=8,sub=2))
        BD.append(sweep([S_(D(s_*(6+k_*9),[10,13,14,9][k_]),.07) for k_ in range(4)],[.08,.13,.11,.03],n=8,sub=3))
    bd=fuse(BD,.05,1,.4);add(part(less((B(HM(bd[0])),bd[1]),N(9000))),'#c07a4c',0)
    # ---- eyes: a deep glow
    E=[]
    for s_ in 'lr':
        f=faces(f'helper-{s_}-eye');ev,et=sub(v,f,0);c=ev.mean(0);E.append((c+(ev-c)*.96,et))
    e=cat(*E);add(part(less(e,N(400))),'#ff9a1e',5)
    # ---- mantle over the shoulders with carved folds
    tg=[f for f in faces('helper-tights') if v0[f][:,1].min()>4.6 and v0[f][:,1].max()<8.9];o,_=bl.mesh('a',v0,tg);bl.mod(o,'SUBSURF',levels=2,render_levels=2);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',v,tg);bl.mod(o,'SUBSURF',levels=2,render_levels=2);bl.mod(o,'SMOOTH',factor=.5,iterations=14);p,_=bl.ev(o);bpy.data.objects.remove(o)
    n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];Z=r[:,2];front=1/(1+np.exp(-(Z-.2)*5));dist=np.hypot(x-.95,(Y-7.55)*1.0);ang=np.arctan2(Y-7.9,x-.6)
    low=np.where(x>1.35,6.95-.1*(x-1.35),7.05-(1-front)*3*(x<1.2));d=np.minimum(np.minimum(Y-low+.10*fold(x,7),(3.05-x)*.7+.06*fold(Z,7)),8.15-Y+.35*np.clip(x-.5,0,1)-front*.55*np.exp(-(x/.9)**2)*2.2);sw=fold(Y-.55*x,8.5)*.10
    m=d[t].min(1)>0;a=(B(p+n*(.34+sw)[:,None]),t[m]);th=thick(a[0][np.arange(len(a[0]))],a[1],.22,-1);add(part(less(th,N(6500))),'#c4804e',20)
    # ---- swags of cloth between the two clasps, and the clasps
    sf=lambda X,Yy:p[np.argmin((r[:,0]-X)**2+(r[:,1]-Yy)**2+((Z<.3)*9.))];C1=B((sf(1.02,7.35)+[0,0,.42])[None])[0];C2=C1*[-1,1,1];SW=[]
    for i in range(6):
        u=np.linspace(0,1,9);dp=.25+.27*i;L_=C2+(C1-C2)*u[:,None];L_[:,1]-=dp*4*u*(1-u);L_[:,2]+=(.34+.10*i)*(4*u*(1-u))**.6+.02*i;SW.append(sweep(L_,[.10]+[.19]*7+[.10],n=8,sub=2))
    add(part(less(cat(*SW),N(2200))),'#c4804e',20)
    L=lathe([(0,-.12),(.52,-.06),(.52,.12),(.40,.22),(.32,.12),(.16,.14),(0,.26)],20);add(join(*[part((frame(L[0],c+[0,0,.08],unit(A3(np.sign(c[0])*.3,.25,1)),[0,1,0]),L[1])) for c in(C1,C2)]),'#f0bc78',0)
    # ---- cloak falling behind, into the cliff
    R=[];nu,nv=61,16
    for j in range(nv):
        q_=j/(nv-1);row=[]
        for i in range(nu):
            a_=i/(nu-1)*2-1;w=3.3+1.5*q_;row.append([a_*w,7.9-.9*abs(a_)**2.2-7.6*q_,-1.0+.35*abs(a_)**2-.5*q_+.2*fold(a_*w,5,q_)*(.4+q_)])
        R.append(row)
    cv,cf=tube(np.array(R),False);add(part(less(thick(cv,tri(cf),.2),N(4200))),'#a5623c',20)
    return [((p_[0],np.asarray(p_[1]),None,None),c,k,f) for p_,c,k,f in out],{s:B(np.mean([J('finger%d-1.%s'%(i,s)) for i in(2,3,4,5)],0)[None])[0].tolist() for s in 'LR'}
if __name__=='__main__':
    import pickle;G,hands=build();Lo,_=build(True);pickle.dump((G,Lo,hands),open('giant.pkl','wb'));print('triangles',sum(len(p[0][1]) for p in G),sum(len(p[0][1]) for p in Lo),'hands',hands);print({k:J(k).round(2).tolist() for k in('head','spine05','wrist.L')})
    view('giant.png',[(p,c,True) for p,c,k,_ in G],[((0,6,1),20,a,p,50) for a,p in((0,2),(50,8))]+[((0,10,1),9,20,4,50)],760,760,10)
