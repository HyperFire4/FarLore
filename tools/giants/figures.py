"""The great stone figures of the ruined city: the Fallen King, the Sentinel with his sword, the giant who pushes the wheel (for the doors),
an open hand, and the Sleeper. Human units (1 = 10 cm)"""
from crownhead import *
import king2 as K2,pickle,sys
from scipy.optimize import minimize
def setup(T,P,ground=True):
    v0=shape(T);v,Q,Tr=pose(v0,P);bi=np.unique(np.concatenate(faces('body')));fl=v[bi][:,1].min() if ground else 0.;v=v-[0,fl,0]
    S=dict(v0=v0,v=v,Q=Q,T=Tr,bi=bi,body=faces('body','helper-l-eye','helper-r-eye'),tights=faces('helper-tights'),J=lambda b,e='head':at(v0,Q,Tr,b,e)-[0,fl,0])
    S['arms']=limb_mask(v,ARM('L')+ARM('R'));S['legm']=lambda s:limb_mask(v,[b for b in W if b.endswith('.'+s) and b.startswith(('upperleg','lowerleg','foot','toe'))]);S['HM'],S['HR']=head_map(v0,v,bi);return S
def armour(S,cape=False):
    """the king's armour of tools/statues, on this pose"""
    for k,x in S.items():setattr(K2,k,x)
    K2.sk=Skull(S['v0'],S['bi'],center(S['v0'],S['bi']));K2.sceptre=None
    src=K2.build
    if not cape:
        import inspect,textwrap;t=inspect.getsource(K2.build);i=t.index("    # ---- cape, pinned");t=t[:i]+"    out['trims']=cat(*trims);return out\n";ns={};exec(t,K2.__dict__,ns);src=ns['build']
    o=src();o.pop('staff',None);return o
def headparts(S,seed,beard,style,broken,vox=.036):
    h,sk=groom(S['v0'],S['bi'],seed,beard,0,vox,style is None);cr,sp,gm=crown(sk,style,broken) if style is not None else (None,)*3;H=S['HM'];o={'hair':(H(h[0]),h[1])}
    if cr:o.update(crown=(H(cr[0]),cr[1]),spire=(H(sp[0]),sp[1]),gem=(H(gm[0]),gm[1]))
    return o
def bare(S,keep=None,k=1.0):
    """skin with carved muscles, one level finer"""
    v0,v,arms=S['v0'],S['v'],S['arms'];fs=faces('body') if keep is None else [f for f in faces('body') if keep(v0[f],arms[f])]
    o,_=bl.mesh('a',v0,fs);bl.mod(o,'SUBSURF',levels=2,render_levels=2);r,t=bl.ev(o);bpy.data.objects.remove(o);o,_=bl.mesh('b',v,fs);bl.mod(o,'SUBSURF',levels=2,render_levels=2);p,_=bl.ev(o);bpy.data.objects.remove(o)
    n=normals(p,t);x=np.abs(r[:,0]);Y=r[:,1];fr=1/(1+np.exp(-(r[:,2]-.25)*5));ab=sum(.13*np.exp(-((x-.42)/.29)**4-((Y-y)/.25)**4) for y in(5.15,4.5,3.85,3.2));pec=.22*np.exp(-((x-.85)/.66)**4-((Y-6.45)/.52)**4);return p+n*(k*(ab+pec)*fr)[:,None],t
EYES=lambda S:cat(*[sub(S['v'],faces(f'helper-{s}-eye'),1) for s in 'lr'])
# ------------------------------------------------------------------ Fallen King
def fallen():
    P={'spine03':[('z',-5)],'spine01':[('z',-4),('x',-6)],'neck01':[('z',4),('x',4)],'head':[('y',26),('z',8),('x',10)],
     'clavicle.R':[('z',-8)],'upperarm01.R':[('z',-50),('y',-13)],'lowerarm01.R':[('z',-4),('y',9)],
     'upperarm01.L':[('z',-20),('x',2)],'lowerarm01.L':[('x',4),('y',-84)],
     'upperleg01.L':[('x',-54),('z',9)],'lowerleg01.L':[('x',98)],'foot.L':[('x',-18)],'upperleg01.R':[('z',-10),('y',-16)],'lowerleg01.R':[('x',10)]}
    v0=shape(KINGA);P=aim_hand(v0,P,'R',(-1,.12,.10),(.12,1,0));P.update(curl(v0,'R',[(6,14,14),(8,18,16),(12,22,18),(18,28,20)],6));P=aim_hand(v0,P,'L',(-.9,-.12,-.05),(.0,1,.25));P.update(curl(v0,'L',[(16,20,14)]*4,10))
    S=setup(KINGA,P);o=armour(S);o.update(headparts(S,7,3.4,0,(1,7)));o['skin']=bare(S,lambda q,a:a.max()>.3 or np.abs(q[:,0]).max()>2.3 or q.mean(0)[1]>6.3 or(-6.9<q.mean(0)[1]<1.2),.4);o['eye']=EYES(S)
    # lie down: his back to the ground, head towards -z, the front up
    lay=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);o={k:(lay(np.asarray(x[0])),np.asarray(x[1])) for k,x in o.items()};S['J2']=lambda b,e='head':lay(S['J'](b,e)[None])[0];return S,o
# ------------------------------------------------------------------ Sentinel with a sword, both hands on it
def swordpose(T):
    v0=shape(T);A=joint(v0,'upperarm01.L');goal=np.array([.30,A[1]-2.75,A[2]+2.45])
    def mk(q):
        P={'spine01':[('x',1)],'neck01':[('x',5)],'head':[('x',14)],'upperleg01.L':[('z',2),('y',10)],'upperleg01.R':[('z',-2),('y',-10)]}
        for s,g in(('L',1),('R',-1)):P['upperarm01.'+s]=[('z',g*q[0]),('x',q[1]),('y',g*q[2])];P['lowerarm01.'+s]=[('x',q[3]),('y',g*q[4])]
        return P
    def cost(q):
        _,Q,Tr=pose(v0,mk(q));w=at(v0,Q,Tr,'wrist.L');e=at(v0,Q,Tr,'lowerarm01.L');return 9*np.sum((w-goal)**2)+1.0*(e[0]-A[0]-.95)**2+.6*max(0,e[2]-A[2]-.7)**2+.00004*np.sum(np.array(q)**2)
    q=minimize(cost,[-28,-18,0,-55,-40],method='Nelder-Mead',options=dict(maxiter=140,xatol=.4,fatol=.004)).x;P=mk(q);print('arms',q.round(),cost(q))
    for s,g in(('L',1),('R',-1)):P=aim_hand(v0,P,s,(-g*.55,-.35,.55),(g*.2,.55,.75));P.update(curl(v0,s,(48,56,36),24))
    return P,goal
def sword(c,L=14.2):
    """a broad blade standing on its point. c: where the hands hold it"""
    y0=c[1];M=[];pr=[(-.95,0,0),(-.55,0,.13),(-.16,0,.10),(0,0,.17),(.16,0,.10),(.55,0,.13),(.95,0,0),(.55,0,-.13),(.16,0,-.10),(0,0,-.17),(-.16,0,-.10),(-.55,0,-.13)];R=[]
    for y,w in((y0-1.55,1),(y0-1.56-(y0-1.6)*.45,.93),(1.6,.84),(.75,.55),(0,.04)):R.append([[c[0]+a*w,y,c[2]+b*(w**.5)] for a,_,b in pr])
    v,f=tube(np.array(R));M.append((v,tri(f)));M.append(sweep([c+[0,-1.4,0],c+[0,.2,0],c+[0,1.0,0]],[.24,.21,.24],n=12,sub=3))
    g=sweep([c+[-2.5,-1.25,0],c+[-1.2,-1.42,0],c+[0,-1.45,0],c+[1.2,-1.42,0],c+[2.5,-1.25,0]],[.36,.27,.34,.27,.36],n=10,sub=3);M+=[g,ball(c+[2.6,-1.23,0],(.42,.42,.42),8),ball(c-[2.6,1.23,0],(.42,.42,.42),8),ball(c+[0,1.3,0],(.46,.46,.46),10),ball(c+[0,-1.45,0],(.5,.5,.42),10)];return cat(*M)
def sentinel():
    P,g=swordpose(KINGC);S=setup(KINGC,P);J=S['J'];c=(grip(J,'L')+grip(J,'R'))/2;c[0]=0;o=armour(S,True);o.update(headparts(S,3,1.6,0,(4,5,8)));o['skin']=bare(S,lambda q,a:a.max()>.3 or np.abs(q[:,0]).max()>2.3 or q.mean(0)[1]>6.3 or(-6.9<q.mean(0)[1]<1.2),.4);o['eye']=EYES(S);o['sword']=sword(c);return S,o
# ------------------------------------------------------------------ the giant who turns the wheel. He pushes towards +x
def pusher():
    P={'root':[('y',62)],'spine05':[('x',16)],'spine03':[('x',12)],'spine01':[('x',10)],'neck01':[('x',-4)],'head':[('x',4)],'upperleg01.L':[('x',-62)],'lowerleg01.L':[('x',74)],'upperleg01.R':[('x',22)],'lowerleg01.R':[('x',34)],'foot.R':[('x',-20)],
     'upperarm01.L':[('z',-4),('x',-74)],'lowerarm01.L':[('x',-26)],'upperarm01.R':[('z',4),('x',-66)],'lowerarm01.R':[('x',-40)]}
    v0=shape(KINGC);
    for s in 'LR':P.update(curl(v0,s,(22,24,16),8))
    S=setup(KINGC,P);o={'skin':bare(S,None,1.0),'eye':EYES(S)};o.update(headparts(S,3,1.3,None,()))
    # a cloth round the hips
    r,p,t=K2_fine(S,[f for f in faces('helper-tights') if S['v0'][f][:,1].max()<3.4 and S['v0'][f][:,1].min()>.55]);n=normals(p,t);o['cloth']=thick(p+n*(.14+.07*np.sin(r[:,0]*9+r[:,1]*3))[:,None],t,.1);return S,o
def K2_fine(S,fs):
    K2.v0,K2.v=S['v0'],S['v'];return K2.fine(fs,1)
# ------------------------------------------------------------------ an open hand reaching out of the ground
def hand():
    v0=shape(KINGA);P={'upperarm01.L':[('z',20)]};_,Q,Tr=pose(v0,P);a,w=at(v0,Q,Tr,'lowerarm01.L'),at(v0,Q,Tr,'wrist.L');d=unit(w-a);g=unit(A3(0,0,1)-d*d[2]);P=aim_hand(v0,P,'L',d+np.cross(d,g)*.10,g);P.update(curl(v0,'L',[(8,22,20),(12,26,22),(16,30,24),(24,36,26)],10));S=setup(KINGA,P,False)
    wm=limb_mask(v0,[b for b in W if b.endswith('.L') and b.startswith(('lowerarm','wrist','finger','metacarpal'))]);fs=[f for f in faces('body') if wm[f].min()>.5];s=sub(S['v'],fs,2);J=S['J'];w=J('wrist.L');a=J('lowerarm01.L');L=np.linalg.norm(w-a);d=unit(w-a);x=np.cross(d,g);turn=lambda q:np.stack([(q-w)@x,(q-w)@d,(q-w)@g],1);R=[]
    s=(turn(s[0]),s[1])
    for y,o in((-.42,.02),(-.44,.16),(-.62,.19),(-.70,.11),(-1.75,.13),(-1.83,.22),(-2.05,.24),(-2.1,.02)):
        q=s[0][np.abs(s[0][:,1]-y)<.12];c=(q.min(0)+q.max(0))/2;k=2*np.pi*np.arange(36)/36;h=[(np.abs(((np.arctan2(q[:,0]-c[0],q[:,2]-c[2])-t+np.pi)%(2*np.pi))-np.pi)<.35) for t in k];rr=np.array([np.hypot(q[m][:,0]-c[0],q[m][:,2]-c[2]).max() if m.any() else .4 for m in h]);rr=(np.roll(rr,1)+rr*2+np.roll(rr,-1))/4+o;R.append(np.stack([c[0]+np.sin(k)*rr,np.full(36,y),c[2]+np.cos(k)*rr],1))
    v,f=tube(np.array(R));return S,{'skin':s,'cuff':(v,tri(f))}
# ------------------------------------------------------------------ the Sleeper: he sits with his arms round his knees
SLEEP={**KINGB,EX+'eyebrows-left-inner-up':.2,EX+'eyebrows-right-inner-up':.2,'macrodetails/universal-male-young-maxmuscle-averageweight':1.1}
def sleeper():
    P={'root':[('x',-14)],'spine05':[('x',12)],'spine04':[('x',10)],'spine03':[('x',14)],'spine02':[('x',10)],'spine01':[('x',14)],'neck01':[('x',2)],'head':[('x',-14),('y',8)],
     'upperleg01.L':[('x',-116),('y',10)],'lowerleg01.L':[('x',112)],'foot.L':[('x',14)],'upperleg01.R':[('x',-122),('y',-14)],'lowerleg01.R':[('x',124)],'foot.R':[('x',12)],
     'upperarm01.L':[('z',2),('x',-82),('y',-4)],'lowerarm01.L':[('x',-10),('y',-74)],'upperarm01.R':[('z',-2),('x',-80),('y',4)],'lowerarm01.R':[('x',-16),('y',66)]}
    v0=shape(SLEEP);
    for s in 'LR':P.update(curl(v0,s,(20,26,20),10))
    S=setup(SLEEP,P);o={'body':bare(S,None,1.0)};h=headparts(S,11,3.6,None,());
    r,p,t=K2_fine(S,[f for f in faces('helper-tights') if S['v0'][f][:,1].max()<3.5 and S['v0'][f][:,1].min()>.35]);n=normals(p,t);o['cloth']=thick(p+n*(.16+.08*np.sin(r[:,0]*9+r[:,1]*3))[:,None],t,.12);return S,{**o,**h,'eye':EYES(S)}
COL={'hair':'#a2a38c','crown':'#b8b8a2','spire':'#b8b8a2','gem':'#8f9a92','skin':'#b0b09a','eye':'#c0c0aa','straps':'#8f8f7c','tunic':'#9a9a86','cape':'#92937f','cloth':'#92937f'}
V={'fallen':[((0,0,-10),44,0,80,50),((0,1,-10),40,-60,22,50),((-3,2,-15),20,-20,40,50)],'sentinel':[((0,11,0),50,0,3,50),((0,11,0),50,60,3,50),((0,17,0),18,20,0,50)],'pusher':[((0,9,0),46,0,3,50),((0,9,0),46,50,3,50),((0,9,0),46,120,3,50)],'hand':[((0,0,0),12,0,5,50),((0,0,0),12,70,5,50),((0,0,0),12,160,5,50)],'sleeper':[((0,6,2),36,0,5,50),((0,6,2),36,50,8,50),((0,8,2),16,15,0,50)]}
if __name__=='__main__':
    for n in sys.argv[1:]:
        bl.reset();S,o=globals()[n]();J=S['J2'] if 'J2' in S else S['J'];info={b:J(b).tolist() for b in('head','wrist.R','wrist.L','lowerarm01.R','lowerarm01.L','lowerleg01.L','lowerleg01.R','foot.L','foot.R','neck01')};a=np.concatenate([x[0] for x in o.values()]);pickle.dump((o,info),open(n+'.pkl','wb'));print(n,sum(len(x[1]) for x in o.values()),{k:len(x[1]) for k,x in o.items()},a.min(0).round(1),a.max(0).round(1))
        view(n+'.png',[(x,COL.get(k,'#b4b49e'),k not in('crown','spire','gem','straps')) for k,x in o.items()],V[n],620,620,8)
