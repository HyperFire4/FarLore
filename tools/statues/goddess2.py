from goddess import *;from parts import *
import pickle
def build():
    s,st=pickle.load(open('skirt.pkl','rb'));out={}
    bl.reset()
    # ---- skin: finer body, only what can be seen
    vis=[f for f in body if v[f].mean(0)[1]>12.6 or arms[f].min()>.5];sv,sf=sub(v,vis,1)
    out['skin']=(sv,sf)
    # ---- bodice: the torso surface pushed out into folds. Worked out in the rest pose, then posed
    tors=[f for f in tights if arms[f].max()<.9 and v0[f][:,1].max()<7.7 and v0[f][:,1].min()>3.6]
    o,used=bl.mesh('t',v0,tors);bl.mod(o,'SUBSURF',levels=3,render_levels=3);r0,rt=bl.ev(o);o2,_=bl.mesh('t2',v,tors);bl.mod(o2,'SUBSURF',levels=3,render_levels=3);p1,_=bl.ev(o2);bpy.data.objects.remove(o);bpy.data.objects.remove(o2)
    n=normals(p1,rt);X,Y,Z=r0.T;fr=1/(1+np.exp(-(Z-.25)*6));x=np.abs(X)
    neck=6.02*fr+6.35*(1-fr)+1.0*(x/1.12)**4;neck=neck*1.0
    hole=1.72-.32*np.clip((Y-6.1)/.8,0,1);d=np.minimum(neck-Y,(hole-x)*1.0);edge=np.clip(d/.14,-1,1)
    u=Y-.30*X**2*1.0;sw=np.sin(u*13+.6*np.sin(X*3))*np.clip((Y-4.7)/.7,0,1)*np.clip(1-(x/1.5)**3,0,1)
    ga=np.sin((X+.12*np.sin(Y*3))*15)*np.clip((5.6-Y)/.7,0,1);bk=np.sin((X*1.2-Y*.3*np.sign(X))*11)
    fold=fr*(sw*.075+ga*.075)+(1-fr)*bk*.055;roll=.07*np.exp(-((d-.1)/.09)**2)
    off=np.where(edge>0,.10+.03*edge,.10+.2*edge)+fold*np.clip(d/.35,0,1)+roll+.16*np.exp(-((Y-4.45)/.35)**2)*1.0
    off=np.where(d<.02,.13,off);keep=(d[rt].max(1)>-.0);bv=p1+n*off[:,None];out['bodice']=(bv,rt[keep]);out['trim']=contour(bv,rt,d-.03,r=.075)
    # ---- belt with a flame clasp
    top=s[s[:,1]>under-.02];ce=top.mean(0);a=np.arctan2(top[:,0]-ce[0],top[:,2]-ce[2]);r=np.hypot(top[:,0]-ce[0],top[:,2]-ce[2]);i=np.argsort(a);a,r=a[i],r[i];K=72;th=2*np.pi*np.arange(K)/K-np.pi;rr_=np.interp(th,a,r,period=2*np.pi);R=[]
    for q,h in[(0,-.62),(.17,-.62),(.25,-.53),(.17,-.44),(.13,.12),(.2,.18),(.14,.25),(0,.25)]:R.append(np.stack([ce[0]+np.sin(th)*(rr_+q),np.full(K,under+h),ce[2]+np.cos(th)*(rr_+q)],1))
    bvv,bf=tube(np.array(R));zf=ce[2]+rr_[K//2]+.18;disc=lathe([(0,-.02),(.42,-.02),(.42,.1),(.34,.16),(.3,.1),(0,.13)],28);dv=disc[0][:,[0,2,1]]*[1,1,1]
    out['belt']=cat((bvv,tri(bf)),(dv+[ce[0],under-.18,zf+.05],disc[1][:,::-1]));lf=flameleaf(.4,.62,.09);out['clasp']=(lf[0]+[ce[0],under-.48,zf+.2],lf[1])
    # ---- overfold: a shorter layer of cloth over the gown
    sk,_=bl.mesh('skirtc',s,st);N=200;M=26;th=2*np.pi*np.arange(N)/N-np.pi;rb=np.interp(th,a,r,period=2*np.pi)+.1;R=[]
    from scipy.spatial import cKDTree
    for j in range(M):
        t=j/(M-1);L=3.3+.75*np.abs((th/np.pi*3.5)%1-.5)*2;y=under-t*L;R.append(np.stack([ce[0]+np.sin(th)*(rb+t*1.25+.1*np.sin(th*23)*min(1,t*4)),y,ce[2]+np.cos(th)*(rb+t*1.25+.1*np.sin(th*23)*min(1,t*4))],1))
    ov,of=tube(np.array(R))
    # start clear of the gown
    kt=cKDTree(s);cc=np.stack([np.full(len(ov),ce[0]),ov[:,1],np.full(len(ov),ce[2])],1);dirs=ov-cc;rad=np.linalg.norm(dirs,axis=1);dirs/=rad[:,None];sa=np.arctan2(s[:,0]-ce[0],s[:,2]-ce[2]);sr=np.hypot(s[:,0]-ce[0],s[:,2]-ce[2])
    for i in range(len(ov)):
        w=(np.abs(s[:,1]-ov[i,1])<.3)&(np.abs((sa-np.arctan2(dirs[i,0],dirs[i,2])+np.pi)%(2*np.pi)-np.pi)<.12)
        if w.any():rad[i]=max(rad[i],sr[w].max()+.14)
    ov=cc+dirs*rad[:,None];cl,_=bl.mesh('over',ov,of);pin=np.zeros(len(ov));pin[:N]=1
    ow=sim(cl,pin,[sk],frames=45,quality=5,self=False,wind=[((-.25,.05,-1),120)],bend=1.0,mass=.4,dist=.06);out['over']=ow
    # ---- mantle over the left forearm
    E,Wr=J('lowerarm01.L'),J('wrist.L');dr=(Wr-E);Ln=np.linalg.norm(dr);dr/=Ln;side=np.cross([0,1,0],dr);side/=np.linalg.norm(side);upv=np.cross(dr,side);nu,nv=26,110;H=7.4;g=[]
    for j in range(nv):
        t=j/(nv-1)*2-1
        for i in range(nu):
            q=i/(nu-1);p=E+dr*(Ln*(-.12+.98*q));l=t*H;ax=.52;c=min(abs(l),ax*1.4)/ (ax*1.4)*np.pi/2;p=p+upv*(np.cos(c)*ax)+side*np.sign(t)*np.sin(c)*ax+np.array([0,-1,0])*max(0,abs(l)-ax*1.4)+side*np.sign(t)*.10*np.sin(q*22+1)*min(1,abs(l));g.append(p)
    g=np.array(g);mf=[[j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i] for j in range(nv-1) for i in range(nu-1)];cl,_=bl.mesh('mantle',g,mf);pin=np.zeros(len(g));mid=nv//2
    for j in(mid-1,mid):pin[j*nu:(j+1)*nu]=1
    armc,_=bl.mesh('arm',v,[f for f in tights if limb_mask(v,ARM('L'))[f].min()>.3]);bpy.ops.mesh.primitive_plane_add(size=60);gr=bpy.context.object
    mw=sim(cl,pin,[armc,gr],frames=50,quality=6,self=False,wind=[((.15,.05,-1),150)],bend=.8,mass=.4,dist=.05);out['mantle']=thick(*mw,.09)
    # ---- jewels
    out['gold']=cat(cuff(v,Q,T,J,'upperarm02.R',.35,.05,.42),cuff(v,Q,T,J,'lowerarm02.R',.8,.05,.5),cuff(v,Q,T,J,'upperarm02.L',.3,.05,.42),cuff(v,Q,T,J,'lowerarm02.L',.86,.05,.42))
    pickle.dump(out,open('g_parts.pkl','wb'));return out
if __name__=='__main__':
    out=build();bl.reset();C={'skin':'#f0b24c','bodice':'#d98a2c','skirt':'#d98a2c','over':'#e39a34','mantle':'#c9761f','belt':'#ffc84a','clasp':'#ff9020','trim':'#ffc84a','gold':'#ffc84a'}
    out['skirt']=pickle.load(open('skirt.pkl','rb'))
    for k,(a,b) in out.items():o,_=bl.mesh(k,a,b);bl.smooth(o);bl.color(o,C[k]);print(k,len(b))
