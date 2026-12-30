'use strict';
const railZ=x=>5-.012*max(0,-x-22)**2-.008*max(0,x-24)**2;
const river=z=>-17+(z-5)*.89+sin((z-5)*.15)*3.5;
function land(x,z){
 let bank=abs(x-river(z)),r=Math.hypot(x,z),delta=abs(z-railZ(x));
 let v=noise(x*.039,z*.039)*4+noise(x*.11,z*.11)*1.05+noise(x*.36,z*.36)*.24;
 let rolling=ease((r-14)/52)*(6+v*2.45)+ease((r-50)/50)*(10+v*3);
 let clearing=ease((-x-5)/15)*ease((7-z)/12)*ease((z+65)/22);
 rolling*=mix(.57,.102,clearing);
 let h=-.69+(rolling+v*.24+.53)*ease(max((delta-1.5)/6,0))*ease(max((abs(x)-10)/6,(-z-6)/6,(z-7)/4));
 return mix(-2.82,h,ease((bank-2.1-noise(x*.4,z*.4)*.56)/3.4))
}
function mountains(radius,height,base,palette,phase){
 const count=202,rows=7;
 let prev;
 for(let i=0;i<=count;i++){
 let a=i*tau/count,dx=cos(a),dz=sin(a),k=phase;
 let jag=noise(dx*8+k,dz*8)*.36+noise(dx*19,dz*19+k)*.19+noise(dx*49,dz*49)*.057;
 let dip=pow(max(0,dx*sunDir.x+dz*sunDir.z),9);
 let h=(base+height*(1+jag-dip*.97+sin(a*5+phase)*.18)),col=[];
 for(let j=0;j<=rows;j++){
 let t=j/rows,r=radius*(.64+.36*t)+noise(dx*15+t*4,dz*15+k)*radius*.092;
 let y=mix(-9,h,t)+3*sin(t*pi)*noise(dx*27+t*3,dz*27+k);
 col.push([r*dx,y,r*dz]);
 if(i&&j){
 let c=rgb(palette,rnd(.83,1.08)*(.78+t*.24));
 if(y>radius*.235&&j==rows)c=rgb('e4bdaf',rnd(.78,1.08));
 quad(prev[j-1],prev[j],col[j],col[j-1],c)
 }
 }
 prev=col
 }
}
mountains(195,37,11,'716784',4);
mountains(145,26,7,'535075',24);
mountains(99,17,4,'374165',18);
batch();
function ground(x,z){
 let y=land(x,z),grass=noise(x*.23,z*.23)+.6*noise(x*.69,z*.69),k=ease((abs(z-railZ(x))-1.2)/1.2);
 let c=abs(x-river(z))<4.5?'90765b':grass>.33?'ae954d':grass<-.28?'607243':'85914f';
 if(z<-2&&z>-9&&x>-8&&x<19)c='655038';
 if(k<.25)c='645658';
 else if(k<.78)c='807453';
 return {p:[x,y,z],c:rgb(c,(1+grass*.1)*(.54+.46*ease((y+2.3)/1.8))*(1-.5*ease((Math.hypot(x,z)-20)/53)))}
}
const grid=[];
for(let x=-98;x<98;x+=abs(x)<24?.78:1.68)grid.push(x);
let prev;
for(let z of grid){
 let row=grid.map(x=>ground(x,z));
 if(prev)for(let i=1;i<grid.length;i++){
 let a=prev[i-1],b=prev[i],c=row[i],d=row[i-1];
 tri(a.p,d.p,b.p,[a.c,d.c,b.c]);tri(b.p,d.p,c.p,[b.c,d.c,c.c])
 }
 prev=row
}
quad([-100,-1.98,-100],[-100,-1.98,100],[100,-1.98,100],[100,-1.98,-100],'596891',3);
batch();
// A small spatial index for the camera. The mesh stays batched, even at close range.
const stemCells=new Map(),crownCells=new Map();
function treeCell(x,z){return Math.floor(x/6)*1024+Math.floor(z/6)}
function treeVolume(index,x,y,z,r,h,margin){
 const entry={x,y,z,r,h};
 for(let a=Math.floor((x-r-margin)/6);a<=Math.floor((x+r+margin)/6);a++)
 for(let b=Math.floor((z-r-margin)/6);b<=Math.floor((z+r+margin)/6);b++){
  let key=a*1024+b;
  if(!index.has(key))index.set(key,[]);
  index.get(key).push(entry)
 }
}
// A shared, mipmapped silhouette adds drooping twigs on the close boughs.
shared.needles.value=canvasMap(256,256,c=>{
 c.fillStyle='#fff';
 function lobe(x,y,X,Y,w){
  const a=Math.atan2(Y-y,X-x),dx=sin(a)*w,dy=-cos(a)*w;
  c.beginPath();c.moveTo(x+dx,y+dy);
  c.quadraticCurveTo(mix(x,X,.65)+dx,mix(y,Y,.65)+dy,X,Y);
  c.quadraticCurveTo(mix(x,X,.66)-dx,mix(y,Y,.66)-dy,x-dx,y-dy);c.fill()
 }
 lobe(-16,128,256,128,53);
 for(let j of [-1,1])for(let i=0;i<10;i++){
  let t=i/10,x=165*t+4*sin(i+j),y=128+j*13;
  let X=x+78+11*sin(i*4.4+j),Y=128+j*(118-68*t*t+7*sin(i*72));
  lobe(x,y,X,Y,22-10*t);
  for(let k=0;k<5;k++){
   let v=k*.142+.18,b=mix(x,X,v),d=mix(y,Y,v);
   lobe(b,d,b+25,d+j*11,7);lobe(b,d,b+6,d+j*24,7)
  }
 }
});
const twigMaps=[];
function forestBatch(){
 const mesh=batch(),uv=new Float32Array(mesh.geometry.attributes.position.count*2);
 for(const {first,tex} of twigMaps)uv.set(tex,first*2);
 mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));twigMaps.length=0
}
function spray(x,y,z,a,r,w,h,c,id){
 const u=cos(a),v=sin(a),skew=.18*sin(id),hang=.16+.1*cos(id*.47);
 const first=modes.length,tex=[];
 function p(t,s){
  const q=s*(.9-.22*t)+skew*t;
  const lift=.41*sin(t*2.9)+.21*t*t-.26*abs(s)-hang*t;
  return [x+u*t*r-v*q*w,y+h*lift,z+v*t*r+u*q*w]
 }
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
  let l=j*.5,b=i-1;
  let A=p(l,b),B=p(l,b+1),C=p(l+.5,b+1),D=p(l+.5,b);
  let bottom=rgb(c,.75+.28*j),top=rgb(c,1.03+.22*j);
  tri(A,B,C,[bottom,bottom,top],6.3);tri(A,C,D,[bottom,top,top],6.3);
  tex.push(l,i*.5,l,i*.5+.5,l+.5,i*.5+.5,l,i*.5,l+.5,i*.5+.5,l+.5,i*.5)
 }
 twigMaps.push({first,tex})
}
function pine(x,y,z,h,detail,landmark=false){
 const tone=rgb(pick(['24433d','2e4e45','395442','2b4246','465740']),rnd(.87,1.13));
 const site=Math.floor((x+z*51)*384),lean=hash(site,1)*.047,spread=1+.205*hash(site,2);
 const count=detail?6:3,N=detail?9:5,skirt=.155+.065*hash(site,3);
 const near=landmark||detail&&x*x+z*z<23*23;
 // Keep a modest branch silhouette on middle-distance trees beside the zoom path.
 const middle=!near&&z>16&&z<60&&abs((x+3.5)*.815-z*.579)<6.4;
 // Raise low boughs by the railway, keeping trunks and the distant tree line in place.
 const lift=near&&abs(z-railZ(x))<6?.073:0;
 treeVolume(stemCells,x+lean*h*.28,y-1.4,z,h*.026,h*.83+1.4,.42);
 treeVolume(crownCells,x+lean*h*.44,y+h*(.52+lift),z,h*.183*spread,h*.398,9);
 if(detail)rod([x,y-1.4,z],[x+lean*h*.7,y+h*.83,z],h*.023,'4e3931',.021,near?7:5);
 else{
  const r=.024*h,p=[x+lean*h*.6,y+h*.63,z];
  tri([x-r,y-1.4,z],p,[x+r,y-1.4,z],'46332e');
  tri([x,y-1.4,z-r],p,[x,y-1.4,z+r],'46332e')
 }
 for(let j=0;j<count;j++){
  const t=j/count,level=skirt+lift+(.868-skirt-lift)*t;
  const r=h*(.212-.149*t)*rnd(.84,1.12)*spread;
  const base=y+h*level,topY=j===count-1?y+h:min(y+h,base+h*((near?.269:.402)-.137*t));
  const X=x+h*lean*level,Z=z+.018*h*hash(site,j+14),a0=rnd(0,6);
  const top=[x+lean*(topY-y),topY,z];
  const c=rgb(tone,.89+t*.48),lit=rgb(c,1.18),low=rgb(c,.76);
  let last,first;
  for(let i=0;i<=N;i++){
   let a=a0+tau*i/N,dr=r*(1+.216*hash(site+j,i+24))*(near?.426:middle?.625:1);
   let p=[X+cos(a)*dr,base+rnd(-.048,.028)*h,Z+sin(a)*dr];
   if(i===0)first=p;
   if(i===N)p=first;
   if(i)tri(last,top,p,[lit,low,c],6);
   last=p
  }
  if(middle){
   for(let i=0;i<4;i++){
    const id=site+j*57+i*13;
    spray(X,base+h*(.033+.035*sin(id)),Z,a0+i*pi*.5,r*(1+.22*cos(id)),r*.72,r*.66,c,id)
   }
  }
  if(!near)continue;
  const fans=j===count-1?4:6;
  for(let i=0;i<fans;i++){
   let id=site+17*j+373*i,a=a0+tau*(i+.17*sin(id))/fans;
   let length=r*(1+.22*cos(7*id)),u=cos(a),v=sin(a);
   let Y=base+h*(.029+.038*sin(id*.43));
   if(j<3&&i%2===0){
    let fork=[X+u*length*.41,Y+.038*h,Z+v*length*.41];
    rod([X,Y+.079*h,Z],fork,h*.009,'594134',h*.005,4,6);
    rod(fork,[X+u*length*.85,Y,Z+v*length*.85],h*.005,'594134',.002,4,6)
   }
   spray(X,Y,Z,a,length,r*.58,r*.65,rgb(c,.96+.12*sin(id*2)),id);
   if(i%2===0&&j<5)spray(X+u*length*.27,Y+.021*h,Z+v*length*.27,a+.68,length*.66,r*.356,r*.41,lit,id+2);
   if(j===count-1&&i<3){
    spray(X,y+h*.907,Z,a+.5,r*.61,r*.26,r*.38,lit,id);
    spray(X,y+h*(.941+.013*sin(id)),Z,a-.41,r*.394,r*.189,r*.294,c,id)
   }
  }
 }
}
for(let i=0;i<1780;i++){
 let r=rnd(19,88),a=rnd(0,tau),x=cos(a)*r,z=sin(a)*r;
 if(abs(z-railZ(x))<3||abs(x-river(z))<4||noise(.103*x,.103*z)<-.17||(z<-9&&z>-45&&x<1&&x>-34)||z>5&&z<23&&x>-15)continue;
 if(x<-14&&z<4&&z>-44&&rnd()<.76)continue;
 // Leave a trunk-width of clearance on the last stretch of the overlook dolly.
 // The crowns can still cross it and use the same per-pixel fade.
 const lateral=((x+3.5)*19-z*13.5)/Math.hypot(19,13.5);
 if(z>44&&z<59&&abs(lateral)<.94){
  const nudge=(lateral<0?-.94:.94)-lateral;
  x+=nudge*.815;z-=nudge*.579
 }
 pine(x,land(x,z)-.62,z,rnd(2.4,7.3)*(x<-14&&z<4&&z>-58?.54:1),r<34)
}
forestBatch();
for(let [x,z,h] of [[-10,-5,5],[-8,-7,7],[-6,-9,6],[-13,-9,6],[1,-10,10.7],[15,-6,9],[17,-7,11],[18,3,8],[20,8,8],[14.85,15,12.2],[20,13,11],[5.1,19.5,7.45],[-24,0,3.4],[-28,-2,4.1],[-23,1,2.9],[-31,10,6]]){
 pine(x,land(x,z),z,h,true,true)
}
forestBatch();
const bankStones=[];
function stone(x,z,r){
 if(r>.24)bankStones.push({x,z,r});
 let y=land(x,z);
 ball(x,y,z,r,r*rnd(.48,.97),r*rnd(.61,1.3),pick(['61565a','73665f','534d53','897971']),0,0,.16)
}
for(let i=0;i<270;i++){let z=rnd(-31,26);stone(river(z)+pick([-1,1])*rnd(2,4.4),z,rnd(.12,.87))}
for(let i=0;i<75;i++)stone(rnd(-12,16),rnd(7.85,14),rnd(.14,.66));
batch();
// A cluster of farmhouses beyond the stream.
for(let i=0;i<21;i++){
 let x=rnd(-49,-16),z=rnd(-38,-21),y=land(x,z),h=rnd(2.1,3.1),w=rnd(2.3,3.65);
 if(abs(x-river(z))<5)continue;
 box(x,y+h*.5-.35,z,w,h+.7,2.3,'a97958');
 for(let s of [-1,1]){
 box(x+s*w*.27,y+h+.37,z,w*.68,.18,2.85,'593843',0,-s*.59);
 for(let f of [-1,1]){
 box(x+s*w*.24,y+h-.76,z+1.16*f,.59,.74,.08,'ffdb7d',5);
 box(x+w*.5*f,y+h-.82,z+s*.54,.078,.71,.48,'ffce69',5)
 }
 }
 tri([x-w/2,y+h,z+1.15],[x+w/2,y+h,z+1.15],[x,y+h+1,z+1.15],'cf9664');
 box(x+.77,y+h+.54,z,.33,1.66,.43,'593738');
 let o=glow(x+w*.25,y+h-.75,z+1.36,4.85,.98);o.userData.window=true
}
batch();
// Mode 1.6 anchors the two lower vertices while the tip follows the wind.
function blade(a,tip,b,color){
 tri(a,tip,b,color,2);
 modes[modes.length-3]=modes[modes.length-1]=1.6
}
function meadow(x,z,h,flower){
 const y=land(x,z)-.034,patch=noise(x*.69,z*.69),shade=noise(x*.27,z*.33);
 let palette=shade>.13?['a5a853','c6ac56','ac9143']:['80984e','88a554','738f50','57784b'];
 const c=rgb(pick(palette),rnd(.8,1.08));
 const count=patch<-.46?1:patch<-.16?3:patch<.13?4:5;
 h*=.84+.35*patch;
 for(let i=0;i<5;i++){
  const a=rnd(0,tau),b=h*rnd(.57,1.25);
  if(i>=count)continue;
  let u=x+cos(a)*.088,v=z+sin(a)*.088,w=.014+b*.047,dx=sin(a)*w,dz=cos(a)*w;
  blade([u-dx,y,v+dz],[u+(cos(a)*.47+.16)*b,y+b,v+sin(a)*b*.42],[u+dx,y,v-dz],[rgb(c,.53),rgb(c,1.29),rgb(c,.61)])
 }
 if(flower){
  let bloom=noise(x*1.06-11,z*1.06+3);
  const clr=pick(bloom>.21?['ffd67c','fff0cd','ffedb6']:['f5b24b','ffc455','ed9367','edc5ae']);
  if(bloom<-.35||patch<-.35)return;
  const H=h*(1.35+.32*abs(bloom)),r=.034+.066*H+.014*bloom;
  let u=x+H*.18,v=z+.042,heart=[u,y+H,v];
  blade([x-.012,y,z],heart,[x+.015,y,z+.007],'6c873f');
  for(let j=0;j<5;j++){
   let a=j*tau/5+x,b=a+1.22;
   tri(heart,[u+r*cos(b),y+H+r*(.42+.25*cos(b)),v+r*sin(b)],
    [u+r*cos(a),y+H+r*(.42+.25*cos(a)),v+r*sin(a)],[rgb('df892f'),rgb(clr),rgb(clr)],2)
  }
 }
}
for(let i=0;i<7900;i++){
 let x=rnd(-23,21),z=i<4450?rnd(6.48,14):rnd(-10,10);
 if(abs(x-river(z))<3.8||abs(z-railZ(x))<1.58||x>-11&&x<18&&z<3.3&&z>-5)continue;
 meadow(x,z,rnd(.19,.64),rnd()<.22)
}
batch();
// Staggered boughs and clumps of autumn foliage.
function maple(x,y,z,h){
 const stem='482c2b';
 treeVolume(stemCells,x-.12,y-.3,z,h*.059,h*.64+.3,.43);
 rod([x,y-.3,z],[x-.28,y+h*.62,z],h*.068,stem,h*.033,10);
 for(let j=0;j<8;j++){
 let a=j*2.4,u=cos(a),v=sin(a);
 rod([x,y+.53,z],[x+u*.95,y-.07,z+v*.98],.3,stem,.09);
 let p=[x-.18,y+h*rnd(.24,.46),z],b=[x+u*h*.22,y+h*rnd(.51,.67),z+v*h*.21];
 rod(p,b,h*.031,stem,.12);
 for(let k=0;k<3;k++){
 let t=a+rnd(-1.1,1.1),X=b[0]+cos(t)*h*.137,Y=b[1]+h*rnd(.13,.33),Z=b[2]+sin(t)*h*.148;
 rod(b,[X,Y,Z],.14,stem,.03,5,7);
 treeVolume(crownCells,X,Y,Z,h*.208,h*.158,9);
 const warm=sat((Y-y)/h-.29-(X-x)/h*.65),size=.94+.16*sin(X*9+Z);
 const c=pick(warm>.57?['cb672f','dc853c','e4a34c','d67b37','c86131']:['a44430','b95330','c96a37','b55533','9e4b31']);
 ball(X,Y,Z,h*.189*size,h*.134*size,h*.175*size,rgb(c,.91),1,7,.138);
 for(let l=0;l<14;l++){
 let a=rnd(0,tau),r=h*rnd(.13,.23);
 const lift=rnd(-.11,.13),light=rnd(.85,1.21),s=h*(.032+.053*(sin(a*22)*.5+.5));
 const bx=X+cos(a)*r,by=Y+lift*h,bz=Z+sin(a)*r;
 const tint=rgb(c,light*(1.05+lift));
 ball(bx,by,bz,s*1.32,s*.82,s*1.04,tint,0,7,.16);
 // Small sprays at the sunlit edge of each cluster.
 for(let j=0;j<3;j++){
  let angle=a+j*2.4,dx=cos(angle)*s,dz=sin(angle)*s;
  const p=[bx+dx*.88,by+.2*s,bz+dz*.87];
  tri([p[0]-dz*.266,p[1],p[2]+dx*.266],[p[0]+dx*.44,p[1]+s*.14*cos(3*a),p[2]+dz*.39],
      [p[0]+dz*.22,p[1]-.09*s,p[2]-dx*.22],rgb(tint,1.095),7)
 }
 }
 }
 }
 treeVolume(crownCells,x,y+h*.93,z,h*.297,h*.2,9);
 ball(x,y+h*.93,z,h*.292,h*.206,h*.277,'d6813d',1,7,.134)
}
maple(5.85,-.7,-5.6,9.3);maple(-10.8,land(-10.8,-1),-1,4.35);
for(let i=0;i<470;i++){
 let x=rnd(-60,-19),z=rnd(-23,10);
 if(abs(x-river(z))<4.6||abs(z-railZ(x))<3.4||noise(x*.14,z*.19)<.04)continue;
 let h=rnd(.9,3.36);
 pine(x,land(x,z)-.37,z,h,false)
}
for(let i=0;i<900;i++){
 let x=rnd(-10.5,13.5),z=rnd(-.29,2.9);
 if(rnd()<ease((x+8)/3)*ease((6-x)/3)*.88)continue;
 let r=rnd(.027,.097),a=rnd(0,tau),dx=r*cos(a),dz=r*sin(a),c=pick(['eb8b1b','b34814','edb93f','ba3a1f']);
 tri([x-dx,.012,z-dz],[x+dx,.017,z+dz],[x-dz*.5,.026,z+dx*.5],c);
 tri([x+dx,.017,z+dz],[x-dx,.012,z-dz],[x+dz*.5,.026,z-dx*.5],c)
}
batch();
