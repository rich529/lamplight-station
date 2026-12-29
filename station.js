'use strict';
const wood='643d2a',dark='38252a',trim='985332',iron='302b32',brass='c08b43',glass='ffbf59',bulb='fff2bd',tile='394152',plaster='f3c588';
const signs=[];
function sign(x,y,z,w,h,draw,angle=0){
 const map=canvasMap(768,Math.round(768*h/w),draw);
 let m=new T.MeshBasicMaterial({map,side:T.DoubleSide});
 let o=new T.Mesh(new T.PlaneGeometry(w,h),m);
 o.position.set(x,y,z);o.rotation.y=angle;scene.add(o);signs.push(m);return o
}
function placard(c,w,h){
 c.fillStyle='#ffeece';c.fillRect(0,0,w,h);c.strokeStyle='#543721';c.lineWidth=9;c.strokeRect(14,14,w-28,h-28);
 c.fillStyle='#412a26';c.textAlign='center';c.font='bold '+h*.54+'px Songti SC, SimSun, serif';c.fillText('留  灯  站',w/2,h*.61);
 c.font='bold '+h*.126+'px Georgia';c.fillText('L A M P L I G H T   S T A T I O N',w/2,h*.85)
}
function dial(c,w,h){
 c.fillStyle='#ffebbd';c.beginPath();c.arc(w/2,h/2,w*.48,0,tau);c.fill();
 c.translate(w/2,h/2);c.fillStyle='#442727';
 for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-9,265,18,65)}
 c.rotate(-pi*.58);c.fillRect(-11,-280,22,305);c.rotate(-1.90);c.fillRect(-16,-201,32,240)
}
function pot(x,y,z,r){
 rod([x,y,z],[x,y+r*1.6,z],r*.71,'b04b29',r,10);
 rod([x,y+r*1.28,z],[x,y+r*1.62,z],r*1.09,'dc7340',r*1.09,10);
 for(let i=0;i<13;i++){
 let a=rnd(0,tau),h=r*rnd(2.1,3.7);
 let b=[x+r*cos(a),y+h,z+r*sin(a)];
 rod([x,y+r*1.45,z],b,r*.21,pick(['427933','7fa634','a1a431']),.015,4);
 if(i%3==0)ball(...b,r*.39,r*.32,r*.38,pick(['fa9937','fff1a8','ea4f33']))
 }
}
// Railway, sleepers, trestle and telegraph line
for(let i=-105;i<106;i++){
 let x=i*.65,z=railZ(x),a=Math.atan2(railZ(x-.01)-railZ(x+.01),.02);
 box(x,-.579,z,.241,.186,2.48,rgb('583d34',rnd(.7,1.12)),0,0,a);
 if(abs(x)<23)for(let s of [-1,1]){
 box(x,-.467,z+.735*s,.24,.05,.35,iron);
 for(let j of [-1,1])box(x,-.411,z+.735*s+j*.116,.072,.06,.064,'88634f')
 }
}
for(let i=-70;i<70;i++){
 let z=railZ(i),z2=railZ(i+1),a=Math.atan(z-z2),l=Math.hypot(1,z-z2)+.023;
 for(let s of [-1,1]){
 let u=(z+z2)/2+s*.735;
 box(i+.5,-.39,u,l,.154,.092,'6a5046',0,0,a);
 box(i+.5,-.305,u,l,.044,.136,'b7a591',4,0,a)
 }
}
for(let i=0;i<1280;i++){
 let x=rnd(-13,19),z=rnd(3.39,6.54);
 box(x,-.673,z,rnd(.03,.21),rnd(.035,.146),rnd(.042,.17),pick(['685851','7e716b','9d8c78','413637']),0,rnd(-.4,.4),rnd(0,3))
}
for(let s of [-1,1]){
 box(-17,-.84,5+s,11,.45,.3,dark);
 for(let x=-22;x<-12;x+=2){
 box(x,-1.75,5+s,.28,2.25,.26,wood);
 line([x,-1.96,5+s],[x+2,-.8,5+s],.117,trim)
 }
}
batch();
for(let i=-3;i<=3;i++){
 let x=-10.9+i*10,z=railZ(x)-2.48;
 if(i>0)continue;
 rod([x,-.74,z],[x,5.81,z],.128,wood,.09,8);
 box(x,5.43,z,.135,.13,1.63,dark);
 for(let j of [-1,1]){
 let Z=z+j*.63;
 rod([x,5.41,Z],[x,5.72,Z],.074,'889688',.055);
 let len=i===0?30:10;
 if(i===0)continue;
 function wire(k){return [x+len*k,5.7-len*.06*sin(k*pi),Z+(railZ(x+len)-railZ(x))*k]}
 for(let n=0;n<18;n++)line(wire(n/18),wire((n+1)/18),.014,iron)
 }
}
// Raised platform, granite edge and inlaid safety line
box(3,-.42,-.69,30,.79,7.68,'746057');
for(let i=-12;i<18;i++){
 box(i+.495,-.086,3.052,.979,.186,.382,rgb('d5b596',rnd(.75,1.08)));
 box(i+.495,.015,2.87,.94,.017,.095,'edb84c')
}
for(let i=0;i<96;i++)box(-11.85+i*.3125,-.028,-.61,.302,.07,6.88,rgb('a37351',rnd(.8,1.01)));
for(let x of [-12.1,18.1])for(let k=0;k<4;k++)box(x+Math.sign(x)*k*.32,-.12-k*.166,1,.34,.17,2.61,wood);
for(let i=-11;i<=17;i+=2){
 if(i>-6&&i<16)continue;
 box(i,.51,-.56,.13,1.12,.13,wood);
 for(let h of [.38,.92])box(i+1,h,-.56,2,.12,.095,trim)
}
batch();
function lamp(x,z){
 let base=[x,0,z];
 rod(base,[x,.45,z],.21,iron,.14,10);
 rod(base,[x,2.89,z],.087,iron,.049,9);
 for(let h of [.16,.48,2.56,2.75])rod([x,h,z],[x,h+.049,z],.107,brass,.105,10);
 rod([x,2.78,z],[x,2.93,z],.105,iron,.246,6);
 rod([x,2.93,z],[x,3.45,z],.175,bulb,.24,6,1);
 for(let i=0;i<6;i++)line([x+.18*cos(i*pi/3),2.93,z+.18*sin(i*pi/3)],[x+.247*cos(i*pi/3),3.46,z+.247*sin(i*pi/3)],.019,iron);
 rod([x,3.45,z],[x,3.69,z],.356,iron,.05,6);
 ball(x,3.72,z,.06,.103,.06,brass);
 glow(x,3.18,z+.24,3.4,.92);glow(x,3.22,z-.25,2.6,.67)
}
for(let x of [-10,-2.79,8,17])lamp(x,2.38);
function bench(x,z){
 for(let j=0;j<4;j++)box(x,.486,z+j*.142-.21,2.43,.084,.127,'c4773f');
 for(let j=0;j<3;j++)box(x,.723+j*.16,z-.27,2.43,.132,.075,'ba6839');
 for(let s of [-1,1]){
 let X=x+s*.964;
 box(X,.717,z-.317,.072,.87,.076,iron);
 box(X,.399,z,.114,.13,.65,iron);
 for(let j of [-1,1])box(X,.22,z+j*.205,.096,.43,.11,iron)
 }
}
bench(-6.71,.16);bench(2.72,.07);
for(let x of [-7.66,-5.72])box(x,1.48,-.28,.1,2.98,.115,dark);
box(-6.69,2.39,-.28,2.47,1.1,.12,wood);
sign(-6.69,2.39,-.205,2.35,.98,placard);
pot(-8.35,.01,.36,.272);pot(-5.1,.01,.112,.19);
// Cedar ticket office
box(-.25,1.69,-3.36,8.75,3.38,5.0,plaster);
for(let i=0;i<13;i++){
 let y=.142+i*.257;
 box(-.25,y,-.818,8.79,.245,.105,rgb('c9834e',rnd(.89,1.1)));
 for(let s of [-1,1])box(-.25+s*4.393,y,-3.36,.075,.245,5,rgb('aa6741',rnd(.87,1.07)))
}
for(let x of [-4.66,-1.63,.87,4.16])box(x,1.68,-.7,.194,3.35,.233,dark);
for(let h of [.16,.63,2.94,3.28])box(-.25,h,-.705,9.02,.143,.23,wood);
function lattice(x,y,z,w,h,n){
 box(x,y,z,w+.22,h+.24,.173,wood);
 box(x,y,z+.095,w,h,.065,glass,1);
 for(let i=0;i<=n;i++)box(x-w/2+i*w/n,y,z+.166,.059,h+.063,.096,dark);
 for(let i of [-.5,.21,.5])box(x,y+i*h,z+.15,w+.078,.068,.109,dark);
 box(x,y-h/2-.093,z+.2,w+.43,.106,.36,trim);
 glow(x,y,z+.26,3.95,.52)
}
lattice(-3.12,1.73,-.652,2.24,1.66,4);lattice(2.5,1.756,-.652,2.39,1.65,4);
box(-.38,1.37,-.621,2.08,2.74,.216,dark);
for(let x of [-.85,.09]){
 box(x,1.33,-.471,.903,2.6,.102,trim);
 lattice(x,1.768,-.425,.68,1.56,2);
 box(x,.459,-.4,.65,.55,.065,wood)
}
for(let x of [-.51,-.25])rod([x,.93,-.281],[x,1.27,-.281],.036,brass);
for(let x of [-4.78,4.28])for(let i=0;i<3;i++){
 box(x,1.715,-4.89+i*1.6,.075,1.46,1.122,glass,1);
 box(x,1.718,-4.89+i*1.6,.105,1.55,.06,dark);
 box(x,2,-4.89+i*1.6,.128,.07,1.15,dark)
}
// Tall front gable above a broad tiled awning
function gable(x,z,w,y,rise,d){
 let slope=Math.atan2(rise,w),l=Math.hypot(w,rise);
 for(let s of [-1,1]){
 let Z=z+s*(d*.5-.43);
 tri([x-w,y,Z],[x+w,y,Z],[x,y+rise,Z],plaster);
 box(x,y+rise*.46,Z,.145,rise,.17,dark);
 for(let j=1;j<4;j++)for(let v of [-1,1])box(x+v*j*w*.218,y+rise*(1-j*.218)*.5,Z,.106,rise*(1-j*.218),.153,wood);
 box(x,y-.023,Z,w*2,.19,.22,dark);
 box(x+s*w/2,y+rise/2,z,l+.2,.223,d,tile,0,-s*slope);
 for(let i=0;i<d/.29;i++)box(x+s*w/2,y+rise/2+.117,z-d*.5+i*.29,l+.18,.07,.069,'4d5058',0,-s*slope);
 for(let j of [-1,1])box(x+s*w/2,y+rise/2-.032,z+j*d*.5,l+.23,.218,.14,wood,0,-s*slope)
 }
 box(x,y+rise+.112,z,.26,.194,d+.2,'292e39')
}
gable(-.25,-3.32,5.14,3.38,2.53,6.54);
for(let x of [-4.71,4.2]){
 box(x,1.612,1.55,.19,3.25,.188,wood);
 box(x,.26,1.55,.28,.5,.286,'776056');
 for(let j of [-1,1])line([x,2.29,1.55],[x+j*.79,3.02,1.55],.089,wood)
}
box(-.25,3.028,1.55,10.34,.181,.18,wood);
for(let i=0;i<43;i++){
 let x=-5.39+i*.245;
 line([x,3.537,-.98],[x,3.109,1.991],.151,tile);
 if(i%4===0)line([x,3.347,-.98],[x,2.967,1.981],.079,trim)
}
box(-.25,3.059,1.996,10.73,.166,.146,dark);
for(let x of [-3.16,2.56]){
 line([x,3.09,.78],[x,2.75,.78],.018,iron);
 ball(x,2.59,.78,.17,.241,.17,bulb,1,1);
 rod([x,2.71,.78],[x,2.89,.78],.302,iron,.063,10);
 glow(x,2.49,.98,2.66,.78)
}
box(-.25,2.931,2.12,2.716,.942,.132,dark);
sign(-.25,2.931,2.195,2.587,.832,placard);
rod([-.25,4.38,-.49],[-.25,4.38,-.244],.614,wood,.614,32);
let face=sign(-.25,4.38,-.228,1.135,1.135,dial);face.material.alphaTest=.5;
box(2.37,5.1,-4.88,.66,2.24,.765,'713e32');box(2.37,6.19,-4.88,.85,.2,.966,wood);
// Postbox, parcels, flowers
rod([-4.33,0,1.98],[-4.33,1.44,1.98],.118,iron);
rod([-4.33,.59,1.98],[-4.33,1.49,1.98],.295,'c32919',.295,14);
ball(-4.33,1.5,1.98,.33,.155,.33,'ec4023',1);
box(-4.33,1.28,2.275,.36,.088,.06,dark);
for(let i of [.97,1.05])box(-4.33,i,2.286,.215,.035,.031,bulb);
box(-4.33,.9,2.285,.035,.151,.028,bulb);
for(let x of [-3.78,-3.09,-2.48,1.36,4.74,5.39])pot(x,.025,.22,rnd(.2,.31));
for(let i=0;i<2;i++){
 box(-2.06,.214+i*.39,1.2,.777,.38,.474,i?wood:'b0682b');
 for(let j of [-1,1])box(-2.06+j*.247,.214+i*.39,1.2,.078,.395,.489,dark);
 box(-2.06,.83,1.2,.23,.087,.056,brass)
}
batch();
