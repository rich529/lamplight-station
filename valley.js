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
 let c=abs(x-river(z))<4.5?'90765b':grass>.33?'b7a452':grass<-.28?'687532':'8b913e';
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
function pine(x,y,z,h,detail){
 let tone=rgb(pick(['1b3937','284138','284639','23383b','394a36']),rnd(.86,1.14));
 rod([x,y-1.4,z],[x,y+h*.84,z],h*.03,'483333',.026,5);
 let count=detail?6:3,N=detail?9:5;
 for(let j=0;j<count;j++){
 let t=j/count,r=h*(.21-.131*t)*rnd(.84,1.12),base=y+h*(.15+.68*t),top=[x,min(y+h,base+h*(.49-.21*t)),z],p;
 if(j===count-1)top[1]=y+h;
 let a0=rnd(0,6),c=rgb(tone,.86+t*.5);
 for(let i=0;i<=N;i++){
 let a=a0+i*tau/N,b=[x+cos(a)*r,base+rnd(-.048,.028)*h,z+sin(a)*r];
 if(i)tri(p,top,b,c);p=b
 }
 }
}
for(let i=0;i<1780;i++){
 let r=rnd(19,88),a=rnd(0,tau),x=cos(a)*r,z=sin(a)*r;
 if(abs(z-railZ(x))<3||abs(x-river(z))<4||noise(.103*x,.103*z)<-.17||(z<-9&&z>-45&&x<1&&x>-34)||z>5&&z<23&&x>-15)continue;
 if(x<-14&&z<4&&z>-44&&rnd()<.76)continue;
 pine(x,land(x,z)-.62,z,rnd(2.4,7.3)*(x<-14&&z<4&&z>-58?.54:1),r<34)
}
batch();
for(let [x,z,h] of [[-10,-5,5],[-8,-7,7],[-6,-9,6],[-13,-9,6],[1,-10,11],[15,-6,9],[17,-7,11],[18,3,8],[20,8,8],[14,15,13],[20,13,11],[6,19,8],[-24,0,3.4],[-28,-2,4.1],[-23,1,2.9],[-31,10,6]]){
 pine(x,land(x,z),z,h,true)
}
function stone(x,z,r){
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
function meadow(x,z,h,flower){
 let y=land(x,z)-.05,c=rgb(pick(['779436','a0af43','b4b542','809143','c1a740','527035']),rnd(.71,1.05));
 for(let i=0;i<5;i++){
 let a=rnd(0,tau),u=x+cos(a)*.12,v=z+sin(a)*.12,b=h*rnd(.57,1.25),dx=sin(a)*.042,dz=cos(a)*.042;
 tri([u-dx,y,v+dz],[u+cos(a)*b*.5,y+b,v+sin(a)*b*.5],[u+dx,y,v-dz],[rgb(c,.45),rgb(c,1.47),rgb(c,.61)],2)
 }
 if(flower){
 let H=h*1.46;tri([x-.02,y,z],[x+.04,y+H,z],[x+.025,y,z+.015],'859435',2);
 let clr=pick(['fff1c9','ffe9b7','ffb61b','ff8133','ffb71f','f99686']);
 for(let j=0;j<4;j++){
 let a=j*1.57,b=a+1.72,r=H*.146;
 tri([x+.04,y+H,z],[x+.04+r*cos(b),y+H+r*.58,z+r*sin(b)],[x+.04+r*cos(a),y+H+r*.69,z+r*sin(a)],clr,2)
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
 rod([x,y-.3,z],[x-.28,y+h*.62,z],h*.068,stem,h*.033,10);
 for(let j=0;j<8;j++){
 let a=j*2.4,u=cos(a),v=sin(a);
 rod([x,y+.53,z],[x+u*.95,y-.07,z+v*.98],.3,stem,.09);
 let p=[x-.18,y+h*rnd(.24,.46),z],b=[x+u*h*.22,y+h*rnd(.51,.67),z+v*h*.21];
 rod(p,b,h*.031,stem,.12);
 for(let k=0;k<3;k++){
 let t=a+rnd(-1.1,1.1),X=b[0]+cos(t)*h*.137,Y=b[1]+h*rnd(.13,.33),Z=b[2]+sin(t)*h*.148;
 rod(b,[X,Y,Z],.14,stem,.03,5);
 let c=pick(['c94416','de5519','ed7819','fb9b1e','bf3b12','ef6716']);
 ball(X,Y,Z,h*.214,h*.15,h*.185,c,1,0,.23);
 for(let l=0;l<14;l++){
 let a=rnd(0,tau),r=h*rnd(.13,.23);
 ball(X+cos(a)*r,Y+rnd(-.11,.13)*h,Z+sin(a)*r,h*.071,h*.055,h*.07,rgb(c,rnd(.85,1.21)),0,2,.25)
 }
 }
 }
 ball(x,y+h*.93,z,h*.33,h*.23,h*.28,'e76b17',1,0,.2)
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
