from dress import *;from body1 import M as MR
from parts import grip
v0=shape(MR)
P={'root':[('y',6),('z',-3)],'spine05':[('z',3)],'spine03':[('z',3),('x',-2)],'spine01':[('x',-4),('y',-5)],'neck01':[('x',2)],'head':[('y',14),('x',-2),('z',-2)],
 'upperleg01.L':[('x',-15),('y',14),('z',-2)],'lowerleg01.L':[('x',22)],'foot.L':[('x',-5)],'upperleg01.R':[('z',6),('y',-8)],
 'clavicle.L':[('z',5)],'upperarm01.L':[('z',-2),('x',-34),('y',6)],'lowerarm01.L':[('x',-72),('z',10)],
 'clavicle.R':[('z',-2)],'upperarm01.R':[('z',6),('x',-20),('y',-14)],'lowerarm01.R':[('x',-52)]}
P=aim_hand(v0,P,'R',(.25,-.1,.96),(0,1,.1));P.update(curl(v0,'R',(56,64,42),20));P=aim_hand(v0,P,'L',(.25,.35,.9),(.92,.05,-.3));P.update(curl(v0,'L',[(14,18,12),(12,16,12),(14,18,12),(20,22,14)],6))
P=wrap_thumb(v0,P,'R',(0,1,0))
v,Q,T=pose(v0,P);body=faces('body','helper-l-eye','helper-r-eye');tights=faces('helper-tights');bi=np.unique(np.concatenate(faces('body')))
fl=v[bi][:,1].min();v[:,1]-=fl;J=lambda b,e='head':at(v0,Q,T,b,e)-[0,fl,0];arms=limb_mask(v,ARM('L')+ARM('R'));legm=lambda s:limb_mask(v,[b for b in W if b.endswith('.'+s) and b.startswith(('upperleg','lowerleg','foot','toe'))])
if __name__=='__main__':
    bl.reset();o,_=bl.mesh('a',v,body);bl.smooth(o);bl.color(o,'#e0a040');g=grip(J,'R');bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=22,location=(g[0],-g[2],11));
    for b in('spine05','spine03','spine01','neck01','head','upperarm01.L','upperleg01.L','lowerleg01.L','foot.L'):print(b,joint(v0,b).round(2),J(b).round(2))
    q=v0[bi]
    for y in(-1,0,1,2,3,4,5,6,6.5,7,7.5):
        w=q[(abs(q[:,1]-y)<.2)&(arms[bi]<.3)];print(y,w[:,0].max().round(2),w[:,2].min().round(2),w[:,2].max().round(2))
    h=limb_mask(v0,['head'])[bi]>.5;print('head',q[h].min(0),q[h].max(0));print('grip',g,grip(J,'L'),J('wrist.L'))
    bl.shot('k0.png',[((0,9.8,0),42,a,3,50) for a in(0,60)]+[(g,8,-30,5,50),(g,8,60,5,50),(grip(J,'L'),8,10,20,50)],520,800,8)
