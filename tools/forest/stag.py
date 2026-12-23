"""Sculpts the spirit stag and packs it for the game: python stag.py out.bin [preview.png]. Needs Blender's bpy and numpy"""
import bpy,numpy as np,sys,struct,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
z=lambda p:(p[0],-p[2],p[1])
def obj(v,f):
    m=bpy.data.meshes.new('m');m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);return o
def rod(P,R,n=14,flat=(1,1)):
    """a rod with round ends whose thickness changes; flat squashes it sideways and upward"""
    P=np.array(P,float);R=np.array(R,float);q=np.linspace(0,1,len(P));k=max(8,len(P)*6);t=np.linspace(0,1,k)
    def cr(t):
        i=min(len(P)-2,int(t*(len(P)-1)));u=t*(len(P)-1)-i;a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
    C=np.array([cr(x) for x in t]);r=np.interp(t,q,R);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    C=np.vstack([C[0]-T[0]*r[0]*.7,C,C[-1]+T[-1]*r[-1]*.7]);r=np.r_[r[0]*.55,r,r[-1]*.55];T=np.vstack([T[0],T,T[-1]]);V=[];s=np.cross(T[0],[0,0,1] if abs(T[0][2])<.8 else [0,1,0]);s=s if abs(s[0])>1e-6 else np.array([1.,0,0])
    for c,w,d in zip(C,r,T):
        s=s-d*(s@d);s/=np.linalg.norm(s);u=np.cross(s,d)
        for i in range(n):
            a=i/n*2*math.pi;V.append(z(c+s*math.cos(a)*w*flat[0]+u*math.sin(a)*w*flat[1]))
    m=len(C);F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(m-1) for j in range(n)]+[list(range(n))[::-1],[(m-1)*n+j for j in range(n)]];return obj(V,F)
def egg(c,r):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=z(c));o=bpy.context.object;o.scale=(r[0],r[2],r[1]);bpy.ops.object.transform_apply(location=True,scale=True);return o
B=[egg((0,1.24,.40),(.215,.31,.36)),egg((0,1.235,-.05),(.212,.262,.52)),egg((0,1.29,-.50),(.215,.26,.30)),rod([(0,1.40,.34),(0,1.40,0),(0,1.42,-.42)],[.135,.125,.13]),
 rod([(0,1.26,.52),(0,1.50,.74),(0,1.78,.90),(0,2.00,.98)],[.235,.175,.125,.100],flat=(.82,1)),rod([(0,1.20,.62),(0,1.42,.86)],[.13,.10]),
 egg((0,2.045,1.05),(.088,.098,.135)),rod([(0,2.035,1.08),(0,1.975,1.24),(0,1.925,1.375)],[.085,.060,.046]),egg((0,1.915,1.39),(.043,.040,.045)),rod([(0,1.955,1.10),(0,1.90,1.26)],[.05,.035]),
 rod([(0,1.42,-.74),(0,1.36,-.86),(0,1.22,-.90)],[.055,.06,.025])]
for s in(-1,1):
    B+=[egg((s*.13,1.20,.47),(.105,.24,.17)),rod([(s*.145,1.10,.47),(s*.145,.88,.45),(s*.135,.53,.50),(s*.13,.30,.50),(s*.13,.13,.48)],[.105,.074,.047,.033,.036]),rod([(s*.13,.11,.49),(s*.13,.035,.545)],[.036,.046]),
     egg((s*.125,1.18,-.50),(.12,.26,.21)),rod([(s*.145,1.08,-.47),(s*.155,.88,-.42),(s*.14,.58,-.655),(s*.135,.34,-.645),(s*.135,.13,-.615)],[.155,.100,.047,.035,.037]),rod([(s*.135,.11,-.61),(s*.135,.035,-.555)],[.037,.046]),
     rod([(s*.075,2.09,.985),(s*.19,2.155,.945),(s*.285,2.165,.925)],[.026,.052,.012],flat=(1.0,.42))]
# antlers
A=[]
for s in(-1,1):
    M=[(s*.05,2.12,1.0),(s*.13,2.30,.88),(s*.31,2.52,.74),(s*.42,2.80,.74),(s*.36,3.08,.86),(s*.27,3.20,.94)];A.append((M,[.034,.031,.027,.023,.016,.006]))
    for a,b,c in(((s*.07,2.17,.97),(s*.12,2.22,1.14),(s*.15,2.38,1.26)),((s*.20,2.40,.81),(s*.27,2.48,.99),(s*.31,2.66,1.08)),((s*.38,2.66,.73),(s*.55,2.76,.76),(s*.62,2.94,.84)),((s*.42,2.84,.75),(s*.40,2.98,.60),(s*.43,3.14,.55)),((s*.38,3.02,.82),(s*.50,3.10,.90),(s*.53,3.24,.98))):A.append(([a,b,c],[.022,.017,.005]))
def join(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();return bpy.context.object
def done(o,vox,it,ratio):
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=it;m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([(p.co.x,p.co.z,-p.co.y) for p in e.vertices]);t=np.array([tuple(q.vertices) for q in e.loop_triangles]);n=np.array([(p.normal.x,p.normal.z,-p.normal.y) for p in e.vertices]);return v,n,t
b=done(join(B),.015,13,.07);a=done(join([rod(p,r,8) for p,r in A]),.0085,2,.07)
v=np.vstack([b[0],a[0]]);n=np.vstack([b[1],a[1]]);t=np.vstack([b[2],a[2]+len(b[0])]);print('stag',len(v),len(t),len(b[2]),v.min(0),v.max(0))
open(sys.argv[1],'wb').write(struct.pack('<II',len(v),len(t))+np.round(v*8000).astype('<i2').tobytes()+np.round(n*127).astype('i1').tobytes()+(b'\0'*((4-(len(v)*9)%4)%4))+t.astype('<u2').tobytes())
if len(sys.argv)>2:
    sys.path.insert(0,'/tmp/w/sc');import bl;[bpy.data.objects.remove(o) for o in list(bpy.data.objects)];o,_=bl.mesh('s',v,t.tolist());bl.smooth(o);bl.color(o,'#8fd8e8');bl.shot(sys.argv[2],[((0,1.6,.2),6.4,90,4,55),((0,1.6,.2),6.4,30,8,55)],w=620,h=620,s=12)
