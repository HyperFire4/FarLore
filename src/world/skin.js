/* An unseen walking surface laid over a huge statue. The statue is many shapes that overlap and has steep rims,
   so feet would slip between them. This takes the highest point of every cell, fills the ground in front of
   rims until the slope can be walked, and never fills more than `most` metres. Gives back a function that
   tells the height of the surface at a point and how far it is above the stone. */
import * as T from 'three';
import {cos,sin,floor,min,max} from './palette.js';
import {bodies} from './solids.js';

const ceil=Math.ceil;
export const skin=(parts,x,y,z,s,ry,{cell=.8,slope=1.05,most=6,low=0}={})=>{
 const c=cos(ry)*s,q=sin(ry)*s,sets=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const[g]of parts){const a=g.attributes.position.array,w=new Float32Array(a.length);for(let i=0;i<a.length;i+=3){const X=w[i]=x+a[i]*c+a[i+2]*q,Z=w[i+2]=z-a[i]*q+a[i+2]*c;w[i+1]=y+a[i+1]*s;x0=min(x0,X);x1=max(x1,X);z0=min(z0,Z);z1=max(z1,Z)}sets.push([w,g.index.array])}
 const nx=ceil((x1-x0)/cell)+1,nz=ceil((z1-z0)/cell)+1,h=new Float32Array(nx*nz).fill(-1e4);
 /* highest point round each corner of the grid, looked for on a grid four times finer so that thin rims count */
 const Q=4,fine=cell/Q;
 for(const[w,ix]of sets)for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,d=ix[t+2]*3,ax=(w[a]-x0)/fine,az=(w[a+2]-z0)/fine,bx=(w[b]-x0)/fine,bz=(w[b+2]-z0)/fine,dx=(w[d]-x0)/fine,dz=(w[d+2]-z0)/fine,D=(bx-ax)*(dz-az)-(dx-ax)*(bz-az);if(Math.abs(D)<1e-9)continue;
  for(let j=max(0,ceil(min(az,bz,dz)));j<=floor(max(az,bz,dz));j++)for(let i=max(0,ceil(min(ax,bx,dx)));i<=floor(max(ax,bx,dx));i++){const u=((i-ax)*(dz-az)-(dx-ax)*(j-az))/D,v=((bx-ax)*(j-az)-(i-ax)*(bz-az))/D;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const y=w[a+1]+(w[b+1]-w[a+1])*u+(w[d+1]-w[a+1])*v;
   for(let J=ceil(j/Q-.5);J<=floor(j/Q+.5);J++)for(let I=ceil(i/Q-.5);I<=floor(i/Q+.5);I++){const k=J*nx+I;if(I>=0&&J>=0&&I<nx&&J<nz&&y>h[k])h[k]=y}}}
 for(let k=0;k<h.length;k++)if(h[k]<low)h[k]=-1e4;
 /* two sweeps spread every height outwards, going down by the slope */
 const f=h.slice(),e=cell*slope,g=e*Math.SQRT2,go=(k,o,d)=>{if(f[o]-d>f[k])f[k]=f[o]-d},lim=k=>{f[k]=min(f[k],h[k]+most)};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(h[k]<-1e3)continue;if(i)go(k,k-1,e);if(j){go(k,k-nx,e);if(i)go(k,k-nx-1,g);if(i<nx-1)go(k,k-nx+1,g)}lim(k)}
 for(let j=nz-1;j>=0;j--)for(let i=nx-1;i>=0;i--){const k=j*nx+i;if(h[k]<-1e3)continue;if(i<nx-1)go(k,k+1,e);if(j<nz-1){go(k,k+nx,e);if(i<nx-1)go(k,k+nx+1,g);if(i)go(k,k+nx-1,g)}lim(k)}
 const id=new Int32Array(nx*nz).fill(-1),P=[],I=[];for(let k=0;k<f.length;k++)if(h[k]>-1e3){id[k]=P.length/3;P.push(x0+k%nx*cell,f[k]+.03,z0+floor(k/nx)*cell)}
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i,a=id[k],b=id[k+1],c=id[k+nx],d=id[k+nx+1];if(a>=0&&b>=0&&c>=0)I.push(a,c,b);if(b>=0&&c>=0&&d>=0)I.push(b,c,d)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setIndex(I);o.computeBoundingSphere();bodies.push({g:o});
 return(X,Z)=>{const k=Math.round((Z-z0)/cell)*nx+Math.round((X-x0)/cell);return h[k]>-1e3?[f[k],f[k]-h[k]]:[-1e4,0]}};
