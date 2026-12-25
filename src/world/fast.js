/* The steps that every shape of the game goes through while a place is built, written out over plain number arrays.
   They give the same numbers as the ones of three.js, in a fraction of the time */
import * as T from 'three';

/* corners of loose triangles that lie within a millimetre become one. Gives the shape with an index and normals */
let room=0,slots=null,X,Y,Z;
export const weld=(a,smooth=true)=>{const n=a.length/3,ix=new Uint32Array(n);let size=1024;while(size<n*2)size*=2;if(size>room){room=size;slots=new Int32Array(size)}slots.fill(0,0,size);if(!X||X.length<n){X=new Int32Array(n*1.3|0);Y=new Int32Array(X.length);Z=new Int32Array(X.length)}
 const mask=size-1,p=new Float32Array(a.length);let m=0;
 for(let i=0,j=0;i<n;i++,j+=3){const x=a[j]*1000+.5|0,y=a[j+1]*1000+.5|0,z=a[j+2]*1000+.5|0;let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=(h^h>>>15)&mask;let s;
  while((s=slots[h])&&!(X[s-1]===x&&Y[s-1]===y&&Z[s-1]===z))h=h+1&mask;
  if(!s){X[m]=x;Y[m]=y;Z[m]=z;p[m*3]=a[j];p[m*3+1]=a[j+1];p[m*3+2]=a[j+2];slots[h]=s=++m}ix[i]=s-1}
 const P=p.slice(0,m*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));if(smooth)g.setAttribute('normal',new T.BufferAttribute(smoothN(P,ix),3));
 g.setIndex(new T.BufferAttribute(m>65535?ix:Uint16Array.from(ix),1));return g};
const unit=N=>{for(let i=0;i<N.length;i+=3){const x=N[i],y=N[i+1],z=N[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);N[i]=x*k;N[i+1]=y*k;N[i+2]=z*k}return N};
const smoothN=(P,I)=>{const N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,bx=P[b],by=P[b+1],bz=P[b+2],ux=P[c]-bx,uy=P[c+1]-by,uz=P[c+2]-bz,vx=P[a]-bx,vy=P[a+1]-by,vz=P[a+2]-bz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  N[a]+=x;N[a+1]+=y;N[a+2]+=z;N[b]+=x;N[b+1]+=y;N[b+2]+=z;N[c]+=x;N[c+1]+=y;N[c+2]+=z}return unit(N)};

const spread=(t,I)=>{const a=t.array,k=t.itemSize,n=I.length,o=new Float32Array(n*k);for(let i=0,q=0;i<n;i++){const s=I[i]*k;for(let j=0;j<k;j++)o[q++]=a[s+j]}return o};
const m3=new T.Matrix3();
const move=(p,n,m)=>{const e=m.elements;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);p[i]=(e[0]*x+e[4]*y+e[8]*z+e[12])*w;p[i+1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;p[i+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*w}
 if(n){const f=m3.getNormalMatrix(m).elements;for(let i=0;i<n.length;i+=3){const x=n[i],y=n[i+1],z=n[i+2],a=f[0]*x+f[3]*y+f[6]*z,b=f[1]*x+f[4]*y+f[7]*z,c=f[2]*x+f[5]*y+f[8]*z,k=1/(Math.sqrt(a*a+b*b+c*c)||1);n[i]=a*k;n[i+1]=b*k;n[i+2]=c*k}}};
/* a copy of a shape in loose triangles, with only place, normal and texture place, moved by two matrices one after the other */
export const loose=(g,m,base)=>{const h=new T.BufferGeometry(),I=g.index?.array,A={};for(const k of['position','normal','uv']){const t=g.attributes[k];if(!t)continue;if(!(t.array instanceof Float32Array)||t.isInterleavedBufferAttribute)return null;A[k]=I?spread(t,I):t.array.slice(0,t.count*t.itemSize);h.setAttribute(k,new T.BufferAttribute(A[k],t.itemSize))}
 move(A.position,A.normal,m);move(A.position,A.normal,base);return h};
