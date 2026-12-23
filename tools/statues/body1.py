from human import *;import bl,sys
F={'macrodetails/caucasian-female-young':1,'macrodetails/universal-female-young-averagemuscle-averageweight':.75,'macrodetails/universal-female-young-maxmuscle-averageweight':.25,'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions':1,'macrodetails/height/female-young-averagemuscle-averageweight-maxheight':.35,'nose/nose-greek-incr':.5,'head/head-oval':.4}
M={'macrodetails/caucasian-male-young':.75,'macrodetails/caucasian-male-old':.25,'macrodetails/universal-male-young-maxmuscle-averageweight':1,'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions':1,'macrodetails/height/male-young-maxmuscle-averageweight-maxheight':.3,'nose/nose-greek-incr':.5,'head/head-square':.4}
if __name__=='__main__':
    bl.reset()
    for n,(t,x) in {'f':(F,-7),'m':(M,7)}.items():
        v=shape(t);print(n,v[np.unique(np.concatenate(faces('body')))].min(0),v[np.unique(np.concatenate(faces('body')))].max(0));v=v+[x,0,0];o,_=bl.mesh(n,v,faces('helper-tights','body') if 0 else faces('body','helper-l-eye','helper-r-eye'));bl.smooth(o);bl.color(o,'#e0a040')
    bl.shot('b1.png',[((0,1,0),34,0,4,50)],1100,800,14)
