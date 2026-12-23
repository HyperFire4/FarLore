import bpy,bl,numpy as np
from human import *
from scipy.spatial import cKDTree
def curl(v,s,deg,thumb=20,spread=0):
    """close the fingers of one hand"""
    w=joint(v,'wrist.'+s);a=joint(v,'finger2-1.'+s);b=joint(v,'finger5-1.'+s);n=np.cross(a-w,b-w);n/=np.linalg.norm(n)
    c=joint(v,'finger3-3.'+s,'tail')-joint(v,'finger3-1.'+s)
    # the palm side is the one the relaxed fingers already bend to
    d1=joint(v,'finger3-1.'+s,'tail')-joint(v,'finger3-1.'+s);d3=joint(v,'finger3-3.'+s,'tail')-joint(v,'finger3-3.'+s)
    if np.dot(d3/np.linalg.norm(d3)-d1/np.linalg.norm(d1),n)<0:n=-n
    P={}
    for f in range(2,6):
        for j in(1,2,3):
            b=f'finger{f}-{j}.{s}';d=joint(v,b,'tail')-joint(v,b);ax=np.cross(d,n);k=deg[j-1] if not isinstance(deg[0],(list,tuple)) else deg[f-2][j-1];P[b]=[(ax,k)]
    for j in(1,2,3):
        b=f'finger1-{j}.{s}';d=joint(v,b,'tail')-joint(v,b);ax=np.cross(d,n);P[b]=[(ax,thumb if j>1 else thumb*.4)]
    return P
def limb_mask(v,bones):
    m=np.zeros(len(v))
    for b in bones:
        a=np.array(W[b]);m[a[:,0].astype(int)]+=a[:,1]
    return m
ARM=lambda s:[b for b in W if b.endswith('.'+s) and b.split('0')[0].split('1')[0].split('-')[0].rstrip('12345') in('upperarm','lowerarm','wrist','finger','metacarpal')]
def sub(v,f,n=1):
    """subdivided copy, for finer sculpting"""
    o,_=bl.mesh('t',v,f);bl.mod(o,'SUBSURF',levels=n,render_levels=n);r=bl.ev(o);bpy.data.objects.remove(o);return r
def normals(v,t):
    n=np.zeros_like(v);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3):np.add.at(n,t[:,i],c)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
def tube(rings,close=True):
    """grid of rings (M,N,3) to quads"""
    M,N,_=rings.shape;f=[]
    for j in range(M-1):
        for i in range(N if close else N-1):
            k=(i+1)%N;f.append([j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i])
    return rings.reshape(-1,3),f
def sim(cloth,pin,cols,frames=90,g=60,wind=None,mass=.4,bend=.6,tension=25,quality=8,self=True,dist=.05,press=0,damp=2):
    sc=bpy.context.scene;sc.gravity=(0,0,-g);sc.frame_start=1;sc.frame_end=frames
    for c in cols:
        m=c.modifiers.get('Collision') or c.modifiers.new('Collision','COLLISION');c.collision.thickness_outer=dist;c.collision.cloth_friction=8;c.collision.use_culling=False
    vg=cloth.vertex_groups.new(name='pin')
    for i in np.nonzero(pin>0)[0]:vg.add([int(i)],float(pin[i]),'REPLACE')
    m=cloth.modifiers.new('Cloth','CLOTH');s=m.settings;s.quality=quality;s.mass=mass;s.tension_stiffness=tension;s.compression_stiffness=tension;s.shear_stiffness=8;s.bending_stiffness=bend;s.tension_damping=s.compression_damping=5;s.air_damping=damp;s.vertex_group_mass='pin'
    if press:s.use_pressure=True;s.uniform_pressure_force=press
    m.collision_settings.collision_quality=3;m.collision_settings.distance_min=dist;m.collision_settings.use_self_collision=self;m.collision_settings.self_distance_min=dist*.8
    m.point_cache.frame_start=1;m.point_cache.frame_end=frames;W_=[]
    if wind:
        for d,st in wind:
            e=bpy.data.objects.new('wind',None);sc.collection.objects.link(e)
            [o.select_set(False) for o in bpy.context.selected_objects];bpy.context.view_layer.objects.active=e;e.select_set(True)
            if e.field is None or e.field.type=='NONE':bpy.ops.object.forcefield_toggle()
            e.field.type='WIND';e.field.strength=st;e.field.noise=1.5;e.field.flow=.3
            from mathutils import Vector
            e.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('Z','Y').to_euler();W_.append(e)
    import time;t0=time.time()
    for f in range(1,frames+1):
        sc.frame_set(f)
        if f in(5,20):print('frame',f,round(time.time()-t0,1),flush=True)
    v,t=bl.ev(cloth)
    for e in W_:bpy.data.objects.remove(e)
    cloth.modifiers.clear();bpy.data.objects.remove(cloth);sc.frame_set(1);return v,t
def aim_hand(v0,P,s,H,G,share=.5):
    """turn a hand so that it points along H with the index side along G. Part of the twist goes to the forearm"""
    P=dict(P);_,Q,T=pose(v0,P);J=lambda b,e='head':at(v0,Q,T,b,e);h=J('finger3-1.'+s)-J('wrist.'+s);g=J('finger2-1.'+s)-J('finger5-1.'+s)
    def fr(a,b):
        a=a/np.linalg.norm(a);b=b-a*(a@b);b/=np.linalg.norm(b);return np.stack([a,b,np.cross(a,b)],1)
    Rw=Ro.from_matrix(fr(np.array(H,float),np.array(G,float))@fr(h,g).T);par='lowerarm02.'+s;ax=J('wrist.'+s)-J(par);ax/=np.linalg.norm(ax)
    q=Rw.as_quat();tw=np.array([*(ax*(q[:3]@ax)),q[3]]);tw=Ro.from_quat(tw/np.linalg.norm(tw)).as_rotvec();a=tw@ax;a=(np.degrees(a)+180)%360-180
    def loc(b,R):p=Q[B[b]['parent']];return p.inv()*R*p
    def add(b,R):
        rv=R.as_rotvec();n=np.linalg.norm(rv)
        if n>1e-6:P[b]=P.get(b,[])+[(rv/n,np.degrees(n))]
    add('lowerarm01.'+s,loc('lowerarm01.'+s,Ro.from_rotvec(ax*np.radians(a*share*.4))));add(par,(Q[B[par]['parent']].inv()*Ro.from_rotvec(ax*np.radians(a*share*.6))*Q[B[par]['parent']]))
    _,Q2,T2=pose(v0,P);J2=lambda b:at(v0,Q2,T2,b);h=J2('finger3-1.'+s)-J2('wrist.'+s);g=J2('finger2-1.'+s)-J2('finger5-1.'+s);R=Ro.from_matrix(fr(np.array(H,float),np.array(G,float))@fr(h,g).T);p=Q2[par];add('wrist.'+s,p.inv()*R*p);return P
def grip(J,s):
    c=[]
    for f in range(2,6):
        a,b,d=J(f'finger{f}-1.{s}'),J(f'finger{f}-2.{s}'),J(f'finger{f}-3.{s}','tail');c.append((a+b+d)/3)
    return np.mean(c,0)
def wrap_thumb(v0,P,s,ax,r=.2):
    """close the thumb round a shaft with direction ax, held in the hand"""
    from scipy.optimize import minimize
    P=dict(P);ax=np.array(ax,float);ax/=np.linalg.norm(ax);base={k:list(P.get(k,[])) for k in(f'finger1-1.{s}',f'finger1-2.{s}',f'finger1-3.{s}')}
    _,Q,T=pose(v0,P);J=lambda b,e='head':at(v0,Q,T,b,e);g=grip(J,s);ix=(J('finger2-2.'+s)+J('finger2-3.'+s))/2;c=B[f'finger1-1.{s}']['parent'];pts={}
    # only the three thumb bones move: chain them by hand
    j=[J(f'finger1-{k}.{s}') for k in(1,2,3)]+[J(f'finger1-3.{s}','tail')]
    def chain(p):
        R1=Ro.from_rotvec(p[:3]);R2=R1*Ro.from_rotvec(p[3:6]);R3=R2*Ro.from_rotvec(p[6:9]);a=j[0];b=a+R1.apply(j[1]-j[0]);d=b+R2.apply(j[2]-j[1]);e=d+R3.apply(j[3]-j[2]);return a,b,d,e,(R1,R2,R3)
    dist=lambda q:np.linalg.norm((q-g)-ax*((q-g)@ax))
    def cost(p):
        a,b,d,e,_=chain(p);return 6*(dist(d)-r-.12)**2+8*(dist(e)-r-.1)**2+3*max(0,r+.1-dist(b))**2+2.0*np.sum((e-(ix+ax*.18))**2)+.12*np.sum(p**2)
    m=minimize(cost,np.zeros(9),method='Powell');*_,Rs=chain(m.x);prev=None
    # world turns to turns inside each bone's parent
    Rw=Rs;par=Q[c]
    for k,b in enumerate(base):
        # wanted absolute orientation = Rw[k]*Q[b]; parent wanted = Rw[k-1]*Q[parent]
        up=(Rw[k-1]*Q[B[b]['parent']]) if k else par;need=up.inv()*Rw[k]*Q[b];rv=need.as_rotvec();n=np.linalg.norm(rv);P[b]=[(rv/n,np.degrees(n))] if n>1e-6 else []
    return P
