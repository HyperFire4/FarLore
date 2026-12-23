import sys,time,pickle
from dress import *;from body1 import F
v0=shape(F)
P={'root':[('y',-8),('z',2.5)],'spine05':[('z',-3),('y',3)],'spine03':[('z',-4),('x',-3)],'spine01':[('y',5),('x',-4)],
 'neck01':[('z',-2)],'head':[('y',-12),('x',-2),('z',5)],
 'upperleg01.R':[('x',-26),('z',3)],'lowerleg01.R':[('x',40)],'foot.R':[('x',4)],'upperleg01.L':[('z',-5)],
 'clavicle.R':[('z',-18)],'upperarm01.R':[('z',-104),('x',-8)],'lowerarm01.R':[('z',-6),('x',-16)],
 'clavicle.L':[('z',-3)],'upperarm01.L':[('z',16),('y',8)],'lowerarm01.L':[('x',4),('y',16)],'wrist.L':[('x',-14),('z',14)]}
P.update(curl(v0,'R',(52,62,40),50));P=aim_hand(v0,P,'R',(.12,.42,.9),(0,.9,-.42));P.update(curl(v0,'L',[(4,6,4),(8,10,6),(14,14,8),(18,16,8)],6))
P=wrap_thumb(v0,P,'R',(-.10,.98,.02));v,Q,T=pose(v0,P);body=faces('body','helper-l-eye','helper-r-eye');tights=faces('helper-tights')
fl=v[np.unique(np.concatenate(faces('body')))][:,1].min();v[:,1]-=fl;J=lambda b,e='head':at(v0,Q,T,b,e)-[0,fl,0]
arms=limb_mask(v,ARM('L')+ARM('R'))
under=J('spine02')[1]+.35   # belt just under the bust
if __name__=='__main__':
    bl.reset();t0=time.time()
    print('belt',under,'shoulder',J('upperarm01.L'),J('upperarm01.R'),'hand',J('wrist.R'),J('wrist.L'),'head',J('head'))
    tf=[f for f in tights if arms[f].max()<.35];legs,_=bl.mesh('col',v,tf);bl.mod(legs,'SUBSURF',levels=0)
    # torso outline at the belt
    tv,tt=sub(v,tf,1);c=tv[abs(tv[:,1]-under)<.22];cx=c.mean(0);N=230;M=84
    def ring(y,pad):
        q=tv[abs(tv[:,1]-y)<.25];ce=q.mean(0);a=np.arctan2(q[:,0]-ce[0],q[:,2]-ce[2]);r=np.hypot(q[:,0]-ce[0],q[:,2]-ce[2]);o=[]
        for i in range(N):
            th=2*np.pi*i/N-np.pi;d=np.abs((a-th+np.pi)%(2*np.pi)-np.pi);o.append(r[d<.14].max() if (d<.14).any() else r.mean())
        o=np.array(o);k=np.ones(9)/9;o=np.convolve(np.r_[o[-4:],o,o[:4]],k,'valid')+pad;return ce,o
    th=2*np.pi*np.arange(N)/N-np.pi;ce,r0=ring(under,.1);rings=[];run=np.zeros(N);hip=J('upperleg01.L')[1]
    _,rh=ring(hip+.3,.35)
    L=under+.35
    for j in range(M):
        s=j/(M-1);y=under-s*L;k=min(1,s*L/(under-hip));base=r0*(1-k)+np.maximum(rh,r0)*k+max(0,s*L-(under-hip))*.24
        h=ring(max(y,.3),.3)[1] if y<hip+1 else r0;q=tv[abs(tv[:,1]-max(y,.3))<.25].mean(0) if y<hip+1 else ce
        if y<hip+1:
            # keep clear of both legs, whatever way they bend
            pp=tv[abs(tv[:,1]-max(y,.3))<.3]-ce;pa=np.arctan2(pp[:,0],pp[:,2]);pr=np.hypot(pp[:,0],pp[:,2]);h=np.array([ (pr*np.cos(np.clip((pa-t+np.pi)%(2*np.pi)-np.pi,-1.5,1.5))).max() for t in th])+.3;run=np.maximum(run,h);base=np.maximum(base,run)
        amp=.05+.62*s**.7;pl=np.sin(th*21+.7*np.sin(th*5))*amp*.55+np.sin(th*11+1)*amp*.3
        r=base+pl*(s>0)*min(1,s*8);rings.append(np.stack([ce[0]+np.sin(th)*r,np.full(N,max(y,.06+.0*s)) if y>.08 else np.full(N,.08),ce[2]+np.cos(th)*(r+ (0 if y>.08 else (.08-y)))],1))
    rings=np.array(rings);cv,cf=tube(rings);cl,_=bl.mesh('skirt',cv,cf);pin=np.zeros(len(cv));pin[:N]=1;pin[N:2*N]=.6
    bpy.ops.mesh.primitive_plane_add(size=60);gr=bpy.context.object
    s,st=sim(cl,pin,[legs,gr],frames=56,quality=5,self=False,wind=[((-.25,.05,-1),260)],bend=1.2,mass=.5)
    print('skirt',s.min(0),s.max(0),round(time.time()-t0));pickle.dump((s,st),open('skirt.pkl','wb'))
