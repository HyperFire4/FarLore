from goddess import *;from hair import *
import pickle
b=np.unique(np.concatenate(faces('body')));HM,HR=head_map(v0,v,b);sk=Skull(v0,b,[0,9.7,.45]);rng=np.random.default_rng(4)
def strand(a,k,sag,o0,o1,r,wave,ph,n=11,tail=None):
    P=[]
    for i in range(n):
        u=i/(n-1);w=(1-u)*a+u*k+sag*np.sin(np.pi*u);w/=np.linalg.norm(w);side=np.cross(w,k-a);side/=np.linalg.norm(side)+1e-6;w=w+side*.075*wave*np.sin(u*13+ph)*min(1,u*4)
        P.append(sk(w,o0+(o1-o0)*u+.04*np.sin(u*13+ph+1)))
    if tail is not None:P+=list(tail)
    return P
def hair():
    M=[];K=np.array([0,-.12,-1.])
    for s in(1,-1):
        # front hair: from the parting over the temples to the knot
        for i in range(15):
            q=i/14;a=D(s*3,41+q*104);sg=np.array([s*np.interp(q,[0,.5,1],[1.08,1.12,.6]),np.interp(q,[0,.35,1],[.02,.38,.55]),np.interp(q,[0,.4,1],[.62,.16,-.3])]);kk=K+np.array([s*.12,.22*(q-.3),0]);r=.125
            P=strand(a,kk,sg,.05+.09*(i%2),.10+.09*(i%2),r,1,rng.random()*1+i*.5);M.append(sweep(P,[r*.7]+[r]*(len(P)-2)+[r*.7],n=7,sub=3))
        # sides and nape, swept up to the knot
        for i in range(8):
            q=i/7;a=D(s*np.interp(q,[0,.3,1],[84,112,172]),np.interp(q,[0,.3,1],[24,-12,-38]));P=strand(a,K+np.array([s*.1,-.05,0]),np.array([s*.12,.02,-.1])*(1-q),.05,.13,.1,.6,i,n=7);M.append(sweep(P,[.05]+[.1]*(len(P)-2)+[.07],n=7,sub=3))
    # base so no scalp shows
    n1,n2=20,30;R=[]
    for j in range(n1):
        row=[]
        for i in range(n2):
            az=i/n2*360-180;lo=np.interp(abs(az),[0,40,70,88,105,140,180],[43,38,24,17,-8,-32,-36]);el=lo+(89-lo)*(j/(n1-1))**.9;row.append(sk(D(az,el),-.03+.1*min(1,j/3)))
        R.append(row)
    v_,f=tube(np.array(R));M.append((v_,tri(f)))
    # the knot at the back, coiled
    c=sk(K,.42)
    for j in range(4):
        t=np.linspace(0,2*np.pi*1.05,14);rad=.5-.11*j;M.append(sweep(np.stack([c[0]+np.cos(t+j)*rad,c[1]+np.sin(t+j)*rad*.9,c[2]-.10-.13*j+.05*np.sin(t*3)],1),[.16]*14,n=8,sub=2))
    vs=cat(*M);vs=(HM(vs[0]),vs[1]);L=[]
    # long loose locks, blown back like flames. Worked out on the posed figure
    c=HM(c);up=J('spine01');
    for i in range(17):
        x=(i/16-.5)*2;ln=5.6-1.7*abs(x)+.7*rng.random();p0=c+np.array([x*.42,-.30-.1*(i%2),-.02-.12*(i%3)]);ph=i*1.7;P=[]
        for k in range(12):
            u=k/11;back=J('spine01')[2]-1.05;P.append(p0+np.array([x*1.15*u**.8+.17*np.sin(u*9+ph)*u-.55*u*u,-ln*u*(1-.10*u),-.95*u-.75*u*u+.16*np.sin(u*8+ph+1)*u-.1*(i%3)]))
        r=.17+.05*rng.random();L.append(sweep(P,np.interp(np.linspace(0,1,12),[0,.15,.55,.85,1],[r*.6,r,r*.85,r*.45,.015]),n=7,sub=3))
    # two locks falling in front of the shoulders
    for s in(1,-1):
        for j in range(2):
            p=[HM(sk(D(s*(100+j*12),-6),.06)),HM(sk(D(s*(98+j*10),-30),.12))];q=J('clavicle.'+('L' if s>0 else 'R'),'tail');n0=J('neck01');a=p[-1]
            for u in np.linspace(.2,1,8):p.append(a+np.array([s*(.42*np.sin(u*2.2)+.1*np.sin(u*10+j)),-2.5*u,.15+1.15*np.sin(min(u*1.4,1.57))+.05*np.sin(u*10+j*2)+j*.05]))
            L.append(sweep(p,np.interp(np.linspace(0,1,10),[0,.2,.7,1],[.07,.13,.1,.01]),n=7,sub=3))
    return fuse([vs]+L,.03,1,.4)
def crown():
    R=[];n=60
    for o,h in[(.13,-.1),(.27,-.1),(.31,-.04),(.25,.0),(.25,.12),(.31,.16),(.27,.23),(.13,.23)]:
        row=[]
        for i in range(n):
            az=i/n*360-180;el=np.interp(abs(az),[0,60,110,180],[53,43,26,16]);row.append(sk(D(az,el),.06+o)+np.array([0,h,0]))
        R.append(row)
    v_,f=tube(np.array(R));M=[(v_,tri(f))];lv=[]
    for i in range(-5,6):
        az=i*17;el=np.interp(abs(az),[0,60,110,180],[53,43,26,16]);p=sk(D(az,el),.3)+np.array([0,.12,0]);h=[2.0,1.25,1.65,1.05,1.3,.8][abs(i)];w=D(az,58-abs(i)*1.5);l=flameleaf(.42 if i%2==0 else .32,h,.11,lean=.35*np.sign(i));lv.append((frame(l[0],p,w,D(az,0)),l[1]))
    gem=lathe([(0,-.05),(.17,0),(.13,.09),(0,.13)],10);p=sk(D(0,53),.31)+np.array([0,.07,0]);g=(frame(gem[0],p,D(0,20),[0,1,0]),gem[1])
    a=cat(*M);bb=cat(*lv,g);return (HM(a[0]),a[1]),(HM(bb[0]),bb[1])
def torch():
    g=grip(J,'R');ax=np.array([-.10,.98,.02]);ax/=np.linalg.norm(ax);P=[(0,-1.5),(.14,-1.48),(.24,-1.32),(.13,-1.15),(.15,-1.05),(.17,-.8),(.17,.7),(.22,.78),(.32,.86),(.22,.95),(.25,1.05),(.42,1.35),(.78,1.75),(.95,2.1),(1.02,2.16),(1.02,2.28),(.88,2.3),(.72,2.1),(0,2.0)];h=lathe(P,28);M=[h]
    for i in range(10):
        a=2*np.pi*i/10;l=flameleaf(.5,1.05,.09);d=np.array([np.sin(a),0,np.cos(a)]);M.append((frame(l[0],d*.86+[0,1.75,0],d*.42+[0,1,0],d),l[1]))
    vv,f=cat(*M);print('torch top',frame(np.array([[0,2.2,0]]),g,ax),'grip',g);return frame(vv,g,ax),f
def brooches():
    M=[]
    return M
def wings():
    o=[]
    for s in(1,-1):
        S=J('spine02')+[s*.75,1.0,-.95];w=wing(S,S+[s*2.1,2.0,-1.0],S+[s*5.2,5.6,-1.5],S+[s*8.4,8.6,-1.2],(0,-.15,1),8.6,5.2,(s*.35,-1,-.12),m=s);o.append(w)
    return cat(*o)
if __name__=='__main__':
    out=pickle.load(open('g_parts.pkl','rb'));out['skirt']=pickle.load(open('skirt.pkl','rb'));bl.reset();out['hair']=hair();out['band'],out['rays']=crown();out['torch']=torch();out['wings']=wings();pickle.dump(out,open('g_all.pkl','wb'));bl.reset()
    C={'skin':'#f0b24c','bodice':'#d98a2c','skirt':'#d98a2c','over':'#e39a34','mantle':'#c9761f','belt':'#ffc84a','clasp':'#ff9020','trim':'#ffc84a','gold':'#ffc84a','hair':'#c4701c','band':'#ffc84a','rays':'#ffb030','torch':'#ffc84a','wings':'#e8a038'}
    for k,(a,bb) in out.items():o,_=bl.mesh(k,a,bb);bl.smooth(o) if k not in('wings','rays') else 0;bl.color(o,C[k]);print(k,len(bb))
    import sys
    bl.shot('g3.png',[((0,12.5,0),62,a,4,50) for a in(0,)]+[((.3,17.5,0),13,18,4,50),(J('wrist.R')+[.2,.6,.4],6,20,4,50)],600,800,10)
