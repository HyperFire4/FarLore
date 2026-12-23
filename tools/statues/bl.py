"""small Blender helpers. Everything is kept y-up here and turned z-up only for Blender"""
import bpy,os,numpy as np,math
from mathutils import Vector
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
z=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)
y=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1)
def mesh(name,v,f):
    used=np.unique(np.concatenate([np.array(q) for q in f]));m=-np.ones(len(v),int);m[used]=range(len(used))
    me=bpy.data.meshes.new(name);me.from_pydata(z(np.asarray(v)[used]).tolist(),[],[[int(m[i]) for i in q] for q in f]);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o['src']=0;return o,used
def ev(o):
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);m=e.to_mesh();m.calc_loop_triangles();v=np.zeros(len(m.vertices)*3);m.vertices.foreach_get('co',v);t=np.zeros(len(m.loop_triangles)*3,int);m.loop_triangles.foreach_get('vertices',t);M=np.array(o.matrix_world);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3];e.to_mesh_clear();return y(v),t.reshape(-1,3)
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items():setattr(m,a,b)
    return m
def apply(o):
    v,t=ev(o);o.modifiers.clear();old=o.data;me=bpy.data.meshes.new(o.name);me.from_pydata(z(v).tolist(),[],t.tolist());me.update();o.data=me;o.matrix_world.identity();return o
MATS={}
def mat(c):
    if c in MATS:return MATS[c]
    m=bpy.data.materials.new(c);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');h=c.lstrip('#');rgb=[int(h[i:i+2],16)/255 for i in(0,2,4)];b.inputs['Base Color'].default_value=[x**2.2 for x in rgb]+[1];b.inputs['Roughness'].default_value=.55;MATS[c]=m;return m
def color(o,c):o.data.materials.clear();o.data.materials.append(mat(c))
def shot(path,views,w=480,h=720,s=20):
    """views: (target y-up, distance, yaw deg, pitch deg, lens)"""
    MATS.clear() if False else None
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=s;sc.cycles.use_denoising=True;sc.cycles.max_bounces=2;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.view_settings.view_transform='Standard'
    if not sc.world:sc.world=bpy.data.worlds.new('w')
    sc.world.use_nodes=True;bg=sc.world.node_tree.nodes.get('Background') or sc.world.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.75,.8,.95,1);bg.inputs[1].default_value=.45
    if 'sun' not in bpy.data.objects:
        l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=.02;o=bpy.data.objects.new('sun',l);sc.collection.objects.link(o);o.rotation_euler=(.75,.12,.65)
        c=bpy.data.cameras.new('cam');co=bpy.data.objects.new('cam',c);sc.collection.objects.link(co);sc.camera=co
    from PIL import Image;ims=[];cam=sc.camera;cam.data.clip_end=5000
    for i,(t,d,ya,pi,le) in enumerate(views):
        a,p=math.radians(ya),math.radians(pi);T=Vector((t[0],-t[2],t[1]));dv=Vector((math.sin(a)*math.cos(p),-math.cos(a)*math.cos(p),math.sin(p)));cam.location=T+dv*d;cam.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler();cam.data.lens=le
        sc.render.filepath=f'/tmp/_s{os.getpid()}_{i}.png';bpy.ops.render.render(write_still=True);ims.append(Image.open(sc.render.filepath).convert('RGB'))
    W=Image.new('RGB',(w*len(ims),h))
    for i,m in enumerate(ims):W.paste(m,(i*w,0))
    W.save(path)
