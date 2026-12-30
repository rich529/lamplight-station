'use strict';
// Curved patches share normals within a piece, then join the existing triangle batch.
const smoothParts=[];
function skin(cols,rows,point,paint,mode,closed=true){
 const coords=[],idx=[],stride=closed?cols:cols+1;
 for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++)coords.push(point(i/cols,j/rows,j,i));
 const start=modes.length;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let a=j*stride+i,b=j*stride+(i+1)%stride;
  let t=typeof paint==='function'?paint(i,j):paint;
  quad(coords[a],coords[b],coords[b+stride],coords[a+stride],t,mode);
  idx.push(a,b,b+stride,a,b+stride,a+stride)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));
 g.setIndex(idx);g.computeVertexNormals();
 smoothParts.push({start,idx,n:g.attributes.normal.array})
}
function softBatch(parent,baseMode){
 for(let i=0;i<modes.length;i++)if(modes[i]===0)modes[i]=baseMode;
 const obj=batch(parent),normal=obj.geometry.attributes.normal;
 for(let {start,idx,n} of smoothParts){
  for(let i=0;i<idx.length;i++){
   let j=idx[i]*3;
   normal.setXYZ(start+i,n[j],n[j+1],n[j+2])
  }
 }
 smoothParts.length=0;return obj
}
function curvePower(x,k){return Math.sign(x)*pow(abs(x),k)}
// Rounded upholstery and small organic shapes. The exponent controls fullness.
function plush(x,y,z,w,h,d,t,k,mode,rz=0,rx=0,cols=16,rows=10){
 skin(cols,rows,(u,v)=>{
  const a=tau*u,b=pi*(v-.5),r=curvePower(cos(b),k);
  const X=w*.5*r*curvePower(sin(a),k),Y=h*.5*curvePower(sin(b),k),Z=d*.5*r*curvePower(cos(a),k);
  const q=Y*cos(rx)-Z*sin(rx);
  return [x+X*cos(rz)-q*sin(rz),y+X*sin(rz)+q*cos(rz),z+Z*cos(rx)+Y*sin(rx)]
 },t,mode)
}
// Gathered linen. The upper and lower hems flare away from the tie.
function curtain(x,y,z,side,wall){
 const levels=[.94,.98,1.18,1.364,1.45,1.88,2.34,2.403];
 skin(12,7,(u,v,j)=>{
  let t=levels[j],a=u*6*pi+.38,wide=[.267,.259,.192,.105,.107,.203,.244,.242][j];
  let fold=.021*cos(a)*(wide/.205),s=(u-.5)*wide*wall;
  return [x+side*(wide*.5+.01)-s,y+t+.012*sin(a)*(1-v),z-wall*(.148+fold+.022*sin(pi*v*2))]
 },(i,j)=>j===3?'997043':j===0||j===6?'c9aa83':'e5cda6',-4,false)
}
// The sleeper on the disused siding
function coach(X,Y,Z,home){
 const paint=home?'346558':'b33225',ivory=home?'e0c297':'ffdea0',w=home?10.6:9.8,d=home?3.55:2.96;
 function block(x,y,z,a,b,c,t,f=0){box(X+x,Y+y,Z+z,a,b,c,t,f)}
 block(0,-.18,0,w,.348,d,iron);
 for(let j of [-1,1]){
 for(let i of [-1,1]){
 let x=j*(w*.32+i*.55);
 rod([X+x,Y-.42,Z-d*.45],[X+x,Y-.42,Z+d*.45],.385,iron,.385,12);
 for(let s of [-1,1])block(x,-.396,d*.441*s,.46,.24,.183,'514546')
 }
 let z=j*d*.5;
 block(0,.453,z,w,.916,.15,paint);
 block(0,.813,z,w,.103,.164,ivory);
 block(0,.182,z,w,.047,.169,brass);
 block(0,2.598,z,w,.399,.15,ivory);
 block(0,2.788,z,w,.081,.187,paint);
 if(home){
  block(0,.899,z-j*.099,w,.065,.158,'a36b42',-2);
  block(0,2.454,z-j*.105,w,.114,.09,'99613b',-2);
  block(0,.536,z-j*.074,w,.63,.035,'855537',-2);
  block(0,.739,z-j*.099,w,.043,.048,'b17f4f',-2);
  block(0,.216,z-j*.088,w,.081,.07,'694531',-2);
  line([X-w*.5,Y+2.394,Z+z-j*.142],[X+w*.5,Y+2.394,Z+z-j*.142],.023,brass)
 }
 for(let i=0;i<=7;i++){
 let x=w*(i/7-.5);
 block(x,1.64,z,.162,1.54,.16,ivory);
 if(i<7){
 block(x+w/14,2.08,z,w/7,.06,.119,wood);
 if(!home)block(x+w/14,1.63,z,w/7,1.52,.058,i===2||i===5?'e78933':'ffce7f',1);
 else{
 for(let s of [-1,1]){
 curtain(X+x+w/14+s*(w/14-.082),Y,Z+z,-s,j)
 }
 }
 }
 }
 let x=j*w*.5;
 // The sleeper's west door slides clear of the end wall above the steps.
 const entrance=home&&j===-1;
 if(entrance){
  for(let side of [-1,1])block(x,.58,side*1.186,.164,1.16,1.177,paint)
 }else block(x,.58,0,.164,1.16,d,paint);
 block(x,2.55,0,.164,.53,d,ivory);
 for(let s of [-1,1]){
 block(x,1.719,s*d*.446,.156,1.157,d*.126,ivory);
 if(entrance)block(x,1.19,s*.637,.17,2.31,.107,ivory);
 else block(x,1.719,s*.43,.156,1.16,.12,ivory);
 if(!home){
 block(x,1.719,s*.908,.089,1.16,.796,'58413c');
 block(x+j*.098,.714,s*.984,.072,.332,.35,bulb,1)
 }
 }
 if(entrance){
  for(let side of [-1,1])block(x,.19,side*1.205,.355,.237,1.205,iron);
  block(x,.037,0,.307,.076,1.18,wood)
 }else{
  block(x,1.68,0,.141,2.18,.763,wood);
  block(x,1.796,0,.171,.819,.625,glass,1);
  block(x,.19,0,.355,.237,d+.068,iron)
 }
 }
 for(let i=-6;i<=6;i++){
 let z=i*d/12;
 block(0,2.97-.207*(i/6)**2,z,w+.298,.178,d/12+.05,'37414a');
 if(home){
  block(0,.023,z,w-.15,.076,d/12-.012,rgb('9c6548',rnd(.82,1.08)),-2);
  block(0,2.859-.207*(i/6)**2,z,w-.15,.067,d/12-.009,rgb('986748',.95+.06*cos(4*i)),-2)
 }
 }
 for(let i=-2;i<=2;i++)block(i*1.79,3.11,0,.666,.211,.807,'45434a')
}
coach(11.8,.646,-2.64,true);
for(let i=0;i<4;i++)box(5.438+i*.265,.072*(i+1),-2.64,.271,.144*(i+1),1.18,wood,-2);
for(let x of [8.1,11.5,14.91]){
 line([x,3.51,-2.66],[x,3.189,-2.66],.012,iron);
 plush(x,3.08,-2.66,.288,.321,.288,'ffe4aa',.81,-6,0,0,12,8);
 rod([x,3.109,-2.66],[x,3.227,-2.66],.21,brass,.071,10);
 glow(x,2.956,-2.59,1.56,.39,0xffbd78)
}
// Table, camera, coffee, books
plush(11.45,1.426,-1.409,3.23,.135,.897,'ae734a',.128,-2,0,0,24,8);
box(11.45,1.309,-1.472,3.034,.127,.692,'7e4d30',-2);
for(let x of [9.984,12.9])for(let z of [-1.749,-1.084]){
 box(x,1.015,z,.112,.812,.12,'72412d',-2);
 box(x,.764,z,.116,.103,.124,brass)
}
for(let x of [10.423,12.466]){
 box(x,1.287,-1.818,.818,.163,.046,'976043',-2);
 rod([x,1.295,-1.839],[x,1.295,-1.888],.022,brass,.035,8)
}
box(11.44,1.512,-1.44,.92,.018,.576,'356052');
for(let i=0;i<2;i++)box(11.25+i*.334,1.532,-1.45,.319,.027,.453,'ffe7b5',0,0,i*.16-.08);
box(12.147,1.657,-1.302,.394,.283,.227,iron);box(12.147,1.713,-1.302,.405,.061,.239,'b89969');
box(12.187,1.828,-1.306,.153,.076,.12,iron);
rod([12.147,1.647,-1.363],[12.147,1.647,-1.552],.119,iron,.135,16);
rod([12.147,1.647,-1.553],[12.147,1.647,-1.566],.098,'436475',.098,16);
rod([10.736,1.5,-1.59],[10.736,1.718,-1.59],.107,'ffdfa5',.131,16);
rod([10.736,1.718,-1.59],[10.736,1.726,-1.59],.109,'51251b',.108,16);
for(let i=0;i<8;i++){
 let p=a=>[10.602-.087*sin(a),1.61+.082*cos(a),-1.59];
 line(p(i*pi/8),p((i+1)*pi/8),.019,'ffdea1')
}
rod([10.172,1.506,-1.351],[10.172,1.576,-1.351],.211,brass,.172,15);
line([10.172,1.54,-1.351],[10.172,2.148,-1.351],.033,brass);
skin(40,3,(u,v)=>{
 const r=mix(.32,.174,v)+.007*cos(tau*u*20);
 return [10.172+r*sin(tau*u),2.063+.339*v,-1.351+r*cos(tau*u)]
},(i,j)=>rgb('ffe3ad',.957+.043*cos(i*pi)+.042*(1-j)),-6);
for(let [y,r] of [[2.063,.325],[2.395,.181]])rod([10.172,y,-1.351],[10.172,y+.015,-1.351],r,'bc8752',r,32);
glow(10.172,2.014,-1.54,2.13,.51,0xffbc71);
function books(x,y,z,n){
 for(let i=0;i<n;i++){
 let h=rnd(.224,.384);
 box(x+i*.087,y+h/2,z,.079,h,.259,pick(['a63e2c','2a6068','edd497','6e342c','dda038']));
 box(x+i*.087,y+h*.714,z,.081,.022,.267,brass)
 }
}
books(12.54,1.504,-1.192,5);pot(9.37,.728,-1.377,.342);
// Sofa with pillows, rug, radio and bed
box(11.12,.727,-2.637,3.59,.018,1.651,'975446',-5);
for(let z of [-3.384,-1.89])box(11.12,.74,z,3.54,.01,.029,'debd8f',-3);
for(let j of [-1,1])for(let i=0;i<41;i++){
 let z=-3.425+.039*i,x=11.12+j*1.79;
 tri([x,.727,z],[x,.727,z+.022],[x+j*(.078+.012*sin(i*18)),.717,z+.012],'dac2a0',-3)
}
box(11.046,.878,-3.819,2.397,.235,.952,'6c3f30',-2);
plush(11.046,1.036,-3.819,2.476,.288,1.045,'945342',.26,-3);
plush(11.046,1.316,-4.18,2.476,.84,.311,'a4614b',.28,-3);
for(let x of [10.504,11.588]){
 plush(x,1.221,-3.753,1.079,.237,.804,'c37b58',.31,-3);
 plush(x,1.557,-4.032,1.07,.61,.303,'b76e53',.4,-3,0,-.124);
 line([x-.473,1.228,-3.355],[x+.473,1.228,-3.355],.009,'e19e73',-3)
}
for(let x of [9.817,12.275])plush(x,1.21,-3.81,.278,.6,1.082,'a05d46',.344,-3);
for(let j of [-1,1]){
 // Puffed throws, edged with double woven stripes.
 const fabric=j===1?'dfad62':'629188';
 plush(11.046+j*.778,1.543,-3.798,.474,.47,.27,
 (i,k)=>k===3||k===5||k===11||k===9?'f6ddb4':fabric,.55,-3,-j*.19,-.24,20,15)
}
box(13.08,1.009,-3.948,1.146,.596,.669,wood,-2);books(12.787,1.318,-4.083,6);
box(12.95,1.573,-3.778,.787,.461,.247,'c4783e');box(12.802,1.571,-3.645,.423,.301,.028,'5c3829');
for(let j=0;j<6;j++)box(12.802,1.453+j*.046,-3.624,.384,.013,.02,brass);
box(13.155,1.651,-3.649,.203,.089,.029,glass,1);
for(let x of [13.11,13.223])rod([x,1.493,-3.666],[x,1.493,-3.589],.041,iron,.042,12);
line([13.24,1.773,-3.814],[13.471,2.197,-3.852],.012,iron);
box(15.34,.965,-3.316,2.666,.481,1.816,wood,-2);
plush(15.34,1.268,-3.316,2.659,.25,1.766,'f2dabc',.235,-3);
plush(14.958,1.425,-3.314,1.923,.235,1.842,'527d78',.28,-3);
plush(15.72,1.53,-3.314,.298,.134,1.837,'94afa1',.324,-3);
for(let z of [-3.751,-2.887])plush(16.232,1.493,z,.783,.348,.859,'ffebce',.58,-3,.07);
pot(16.37,.735,-1.427,.43);
const cabinMesh=softBatch(scene,-1);
bake();
box(0,1.136,0,.075,2.25,1.17,wood,-2);
box(0,1.613,0,.081,.918,.827,'5c3524');
box(0,1.613,0,.085,.815,.731,glass,1);
for(let s of [-1,1])box(.048*s,.906,.429,.065,.24,.041,brass);
const westDoor=softBatch(scene,-1);westDoor.position.set(6.658,.701,-2.64);
const train=new T.Group();scene.add(train);
// The running railcar has its own shell. The stationary sleeper above is unchanged.
function railcar(){
 const red='b4362e',wine='802c2b',enamel='f5d9a7',rubber='312e35',steel='565562',gold='dcad65';
 // Rounded plan corners, rolled waist mouldings and arched roof shoulders.
 const rings=[
  [-.13,4.57,1.28,.28],[-.065,4.81,1.421,.332],[.025,4.895,1.469,.364],
  [.133,4.91,1.47,.364],[.166,4.908,1.469,.36],[.951,4.903,1.469,.36],
  [.992,4.92,1.482,.37],[1.043,4.92,1.482,.37],[1.075,4.898,1.456,.35],
  [2.522,4.867,1.443,.343],[2.584,4.851,1.439,.35],[2.64,4.861,1.458,.35],
  [2.675,4.908,1.506,.37],[2.731,4.908,1.506,.37],[2.824,4.881,1.463,.365],
  [2.957,4.786,1.258,.315],[3.083,4.689,.832,.23],[3.147,4.596,.378,.14],[3.159,4.554,.004,.003]
 ];
 const band=[rubber,wine,red,gold,red,wine,enamel,gold,enamel,enamel,red,wine,rubber,'434654','525560','575b64','565963','565963'];
 skin(32,rings.length-1,(u,v,j,i)=>{
  let [y,x,z,r]=rings[j],q=Math.floor(i/8),a=(q+(i%8)/7)*pi/2;
  return [(q<2?1:-1)*(x-r)+r*sin(a),y,(q===0||q===3?1:-1)*(z-r)+r*cos(a)]
 },(i,j)=>band[j],0);
 box(0,3.144,0,9.11,.031,.044,'565963');
 box(0,-.105,0,9.38,.181,2.58,rubber);
 for(let i=-2;i<=2;i++){
  plush(i*1.879,3.176,0,.762,.194,.714,'414450',.32,0,0,0,12,6);
  for(let z of [-.215,0,.215])box(i*1.879,3.269,z,.513,.026,.048,'777879')
 }
 // Inset panels and windows are layered flush on the two sides and the cab ends.
 function panel(s,end,x,y,z,w,h,r,c,mode=0){
  const point=(u,v)=>end?[s*z,v,u]:[u,v,s*z];
  let center=point(x,y),prev;
  for(let i=0;i<=16;i++){
   const k=i%16,q=Math.floor(k/4),a=(q+(k%4)/3)*pi/2;
   let p=point(x+(q===0||q===3?1:-1)*(w*.5-r)+r*cos(a),y+(q<2?1:-1)*(h*.5-r)+r*sin(a));
   if(prev){
    if((s===1)!==end)tri(center,prev,p,c,mode);else tri(center,p,prev,c,mode)
   }
   prev=p
  }
 }
 for(let s of [-1,1]){
  for(let i=-2;i<=2;i++){
   const x=i*1.066,z=s*1.483;
   panel(s,false,x,1.801,1.466,.987,1.191,.102,wine);
   panel(s,false,x,1.807,1.478,.923,1.13,.081,rubber);
   panel(s,false,x,1.812,1.486,.841,1.029,.058,i%2?'ffd591':'ffdeaa',8);
   box(x,2.146,z,.875,.043,.061,steel);
   box(x,1.21,z,.973,.043,.081,gold);
   box(x,2.257,s*1.492,.81,.112,.014,'d8ae75',8);
   if(i%2===0)box(x+.337,1.78,s*1.493,.124,.946,.018,'bd8551',8)
  }
  for(let m of [-1,1]){
   const x=3.28*m,z=s*1.503;
   panel(s,false,x,1.274,1.49,1.094,2.326,.077,wine);
   panel(s,false,x,1.284,1.502,1.018,2.243,.061,'c14936');
   panel(s,false,x,1.784,1.512,.83,1.174,.063,enamel);
   panel(s,false,x,1.784,1.52,.739,1.073,.047,rubber);
   panel(s,false,x,1.784,1.527,.661,.994,.044,'ffd68d',8);
   box(x,.631,z,.775,.717,.04,wine);
   box(x,.636,s*1.529,.691,.638,.016,red);
   line([x+.332,1.004,s*1.565],[x+.332,1.282,s*1.565],.025,gold);
   box(x,.011,s*1.477,1.13,.081,.257,steel);
   box(x,-.169,s*1.427,.937,.071,.246,rubber);
   panel(s,false,m*4.17,1.839,1.464,.578,1.096,.099,rubber);
   panel(s,false,m*4.17,1.839,1.475,.494,.997,.064,'ac8c75',10);
   line([m*3.892,.36,s*1.515],[m*3.892,1.422,s*1.515],.018,gold)
  }
  // Twin cab windows, wipers, headlamps and enamel destination board.
  for(let j of [-1,1]){
   const z=j*.564;
   panel(s,true,z,1.816,4.901,1.044,1.165,.12,'6b4740');
   panel(s,true,z,1.816,4.919,.986,1.108,.097,rubber);
   panel(s,true,z,1.819,4.931,.898,1.018,.072,'ba9980',10);
   panel(s,true,z,2.213,4.936,.866,.19,.041,'715c51',8);
   line([4.95*s,1.308,z+j*.222],[4.95*s,1.86,z-j*.215],.016,rubber);
   line([4.951*s,1.86,z-j*.345],[4.951*s,1.86,z+j*.052],.023,rubber);
   const lightZ=j*.919;
   for(let [a,b,r,t,f] of [[4.878,4.993,.194,wine,0],[4.992,5.024,.163,gold,0],[5.021,5.044,.128,'ffedbc',9]]){
    rod([a*s,.673,lightZ],[b*s,.673,lightZ],r,t,r,18,f)
   }
   glow(5.098*s,.674,lightZ,1.939,.83,0xffb061,train);
   rod([4.691*s,-.084,lightZ],[5.013*s,-.084,lightZ],.084,rubber,.113,9);
   rod([5.01*s,-.084,lightZ],[5.09*s,-.084,lightZ],.155,steel,.155,12)
  }
  panel(s,true,0,2.523,4.91,1.124,.344,.078,rubber);
  train.add(sign(s*4.92,2.522,0,1.008,.25,(ctx,w,h)=>{
   ctx.fillStyle='#ffdda0';ctx.fillRect(0,0,w,h);ctx.textAlign='center';
   ctx.fillStyle='#492e2a';ctx.font='bold '+h*.72+'px SimSun,serif';ctx.fillText('山 谷 线',w*.5,h*.76)
  },s*pi/2));
  panel(s,true,0,.691,4.922,.566,.295,.082,wine);
  for(let i=0;i<4;i++)box(s*4.938,.593+i*.065,0,.048,.024,.403,gold);
  box(s*4.91,.123,0,.157,.168,2.519,rubber);
  box(s*5.044,-.132,0,.551,.191,.217,steel);
  box(s*5.306,-.113,0,.183,.225,.323,rubber);
  box(0,-.257,s*.934,2.941,.281,.42,rubber);
  for(let x of [-1.15,-.39,.39,1.15])box(x,-.292,s*1.136,.614,.212,.108,steel);
  line([-4.55,-.184,s*1.227],[4.55,-.184,s*1.227],.037,'704838')
 }
 softBatch(train,0)
}
railcar();
// The wheel centres follow the track chord at each bogie instead of the car midpoint.
const bogies=[-3.144,3.144].map(offset=>{
 const group=new T.Group();train.add(group);
 for(let side of [-1,1]){
  const z=side*.735;
  box(0,.136,z*1.36,1.796,.172,.164,'403738');
  box(0,.128,z*1.48,.389,.298,.166,'67524a');
  for(let x of [-.544,.544]){
   rod([x,0,0],[x,0,z],.088,'453939',.091,8);
   rod([x,0,z-side*.122],[x,0,z+side*.126],.373,'362e33',.373,20);
   rod([x,0,z+side*.127],[x,0,z+side*.171],.279,'67554c',.231,16);
   rod([x,0,z+side*.169],[x,0,z+side*.354],.126,'302b30',.118,12);
   rod([x,0,z+side*.351],[x,0,z+side*.432],.077,'a7764d',.073,10)
  }
 }
 batch(group);
 return {offset,group}
});
function drive(time){
 let t=(time+103)%104;
 train.visible=t<57;
 let x=-6.45+(t<21?-49*(1-t/21)**1.65:t<34?0:69*((t-34)/23)**1.58);
 train.position.set(x,.473,railZ(x));train.rotation.y=Math.atan((railZ(x-1)-railZ(x+1))*.5);
 const yaw=train.rotation.y,c=cos(yaw),s=sin(yaw);
 for(let {offset,group} of bogies){
  let dx=offset*c;
  for(let n=0;n<2;n++)dx+=c*(offset-dx*c+(railZ(x+dx)-railZ(x))*s);
  const dz=railZ(x+dx)-railZ(x);
  const angle=Math.atan(railZ(x+dx-.5)-railZ(x+dx+.5));
  group.position.set(dx*c-dz*s,-.383,dx*s+dz*c);
  group.rotation.y=angle-yaw;
  group.scale.z=cos(angle)
 }
}
// Xiaoman, sitting on the boards
const fox=new T.Group();scene.add(fox);fox.position.set(1.13,.012,1.327);fox.rotation.y=.2;
const fur='ed6827',cream='fff0d1',boot='593531',sage='88a895',knit='759988';
const foxRig=new T.Group(),paws=[],foxEars=[],foxEyes=[];
fox.add(foxRig);
function foxJoint(parent,x,y,z){
 const m=softBatch(parent,-8);
 m.geometry.translate(-x,-y,-z);m.position.set(x,y,z);
 return m
}
function foxForm(x,y,z,w,h,d,t,k=.95,rz=0,cols=14,rows=9){
 plush(x,y,z,w,h,d,t,k,-8,rz,0,cols,rows)
}
// Pear-shaped chest with a continuous cream bib.
skin(24,12,(u,v)=>{
 const a=u*tau,b=(v-.5)*pi,r=cos(b)*(.328-.093*v);
 return [sin(a)*r,.343+.352*sin(b),cos(a)*r+.035*v]
},(i,j)=>min(i,23-i)<(j<3?2:3)&&j<10?cream:fur,-8);
const torso=foxJoint(foxRig,0,.343,0);
for(let s of [-1,1]){
 foxForm(s*.229,.212,-.02,.324,.407,.473,'db5420',.91,-s*.21);
 foxForm(s*.261,.077,.116,.192,.144,.238,boot,.83);
 paws.push({s,rear:true,node:foxJoint(foxRig,s*.229,.313,-.02)});
 const rings=[[.046,.056,.252],[.096,.078,.253],[.17,.074,.237],[.255,.082,.222],[.36,.097,.186],[.43,.074,.146],[.465,.018,.133]];
 skin(12,6,(u,v,j)=>{
  let [y,r,z]=rings[j];
  return [s*(.113+.046*v)+r*sin(tau*u),y,z+r*cos(tau*u)]
 },(i,j)=>j<2?boot:fur,-8);
 foxForm(s*.114,.072,.288,.181,.143,.21,boot,.84);
 paws.push({s,rear:false,node:foxJoint(foxRig,s*.144,.417,.192)})
}
// Overlapping wool folds follow the neck. The hanging end curves over the chest.
const collar=[[.438,.251],[.441,.292],[.464,.327],[.493,.334],[.52,.319],[.54,.33],[.571,.316],[.583,.28],[.57,.226]];
skin(32,collar.length-1,(u,v,j)=>{
 let a=tau*u,[y,r]=collar[j];
 return [r*sin(a),y-.023*cos(a)+.031*sin(a)+.009*sin(2*a+v*2),.03+r*cos(a)]
},(i,j)=>[knit,sage,sage,knit,'6d917f','95b19e',sage,knit][j],-9);
const drape=[[.228,-.289,.312,.054],[.235,-.289,.313,.076],[.254,-.286,.316,.077],[.268,-.284,.317,.076],[.284,-.28,.319,.074],[.3,-.275,.321,.076],[.349,-.25,.324,.073],[.423,-.213,.325,.073],[.485,-.175,.316,.057]];
skin(12,drape.length-1,(u,v,j)=>{
 let [y,x,z,w]=drape[j],a=tau*u;
 return [x+w*sin(a),y-.021*sin(a),z+.031*cos(a)+sin(a)*.032]
},(i,j)=>j===2||j===4?'d9d9b8':knit,-9);
for(let i=-2;i<=2;i++)line([-.29+i*.024,.233-i*.006,.312+i*.01],[-.305+i*.025,.191-i*.007,.317+i*.011],.009,sage,-9);
plush(-.191,.454,.306,.148,.117,.107,'93b29e',.71,-9,.32,0,12,8);
const scarf=foxJoint(foxRig,0,.492,.028);
const head=new T.Group();foxRig.add(head);head.position.y=.827;
// A single curved surface runs from chin to crown. The white mask sweeps up at the cheeks.
const faceRings=[
 [-.251,.008,.008,.052],[-.239,.138,.152,.061],[-.206,.259,.263,.053],
 [-.149,.361,.324,.037],[-.096,.403,.339,.026],[-.055,.409,.351,.017],
 [.006,.39,.349,.006],[.083,.371,.327,0],[.16,.337,.289,-.005],
 [.226,.274,.234,-.01],[.274,.19,.153,-.013],[.303,.096,.078,-.014],[.31,.002,.002,-.014]
];
skin(40,faceRings.length-1,(u,v,j)=>{
 let [y,w,d,z]=faceRings[j],a=tau*u,q=cos(a),s=sin(a);
 let rise=.054*pow(abs(s),2)-.042*pow(max(q,0),14);
 return [s*w,y+rise*max(0,1-abs(j-5)*.31),z+d*q]
},(i,j)=>j<5&&min(i,39-i)<12?cream:j<3?'df5820':fur,-8);
softBatch(head,-8);
for(let s of [-1,1]){
 // Tapered rounded ears with a recessed velvet centre and a darker rim.
 const ear=[[.147,.216,.161,.116],[.218,.236,.151,.114],[.265,.255,.13,.106],[.33,.278,.103,.084],[.406,.306,.068,.056],[.455,.322,.04,.036],[.483,.328,.018,.018],[.489,.328,.002,.002]];
 skin(20,ear.length-1,(u,v,j)=>{
  let [y,x,w,d]=ear[j],a=tau*u;
  return [s*x+w*sin(a),y-s*.025*sin(a)*(1-v),-.018+.055*v+d*cos(a)-.028*pow(max(cos(a),0),4)*sin(v*pi)]
 },(i,j)=>{
  let k=min(i,19-i);
  if(k<3&&j>0&&j<5)return k<2&&j<4?'da8370':'87433b';
  return j>4?'a84729':fur
 },-8);
 foxEars.push({s,node:foxJoint(head,s*.233,.193,0)});
 // Expressive eyes with double catchlights.
 foxForm(s*.153,.021,.328,.078,.101,.051,'311f25',.92,-s*.06,16,10);
 foxForm(s*.15-.009,.039,.352,.024,.026,.012,'fff7e4',1,0,8,6);
 foxForm(s*.15+.013,.002,.35,.011,.012,.008,'e5b98c',1,0,8,6);
 foxEyes.push(foxJoint(head,s*.153,.021,.328));
 foxForm(s*.167,.112,.286,.068,.024,.024,'ffd39b',.9,-s*.2,10,6);
 skin(12,6,(u,v)=>{
  const a=u*tau,b=(v-.5)*pi,dx=.037*sin(a)*cos(b);
  return [s*.236+dx,-.088+.014*sin(b)+s*dx*.25,.308-s*.64*dx+.009*cos(a)*cos(b)]
 },'f3b498',-8);
 softBatch(head,-8)
}
foxForm(0,-.099,.336,.259,.155,.184,cream,.93,0,20,10);
foxForm(0,-.054,.423,.102,.067,.061,'3d2524',.78);
foxForm(-.012,-.041,.45,.035,.012,.009,'b78068',.9,0,8,5);
for(let s of [-1,1]){
 line([0,-.086,.428],[0,-.112,.428],.0048,boot,-8);
 line([0,-.112,.428],[.022*s,-.121,.424],.0048,boot,-8);
 line([.022*s,-.121,.424],[.044*s,-.114,.422],.0042,boot,-8)
}
softBatch(head,-8);
const tail=new T.Group();foxRig.add(tail);
const brush=[[.13,.18,-.146,.04],[.29,.173,-.143,.111],[.41,.168,-.112,.144],
 [.516,.182,-.05,.17],[.628,.206,.025,.181],[.718,.241,.105,.181],[.787,.286,.173,.168],
 [.837,.343,.218,.145],[.86,.404,.253,.116],[.862,.475,.274,.078],[.848,.536,.294,.037],[.821,.579,.304,.003]];
skin(16,brush.length-1,(u,v,j)=>{
 const [x,y,z,r]=brush[j],a=-u*tau,b=v*1.55,tilt=v*v*1.27;
 const q=r*cos(a),p=r*sin(a),tip=j===7?.013*cos(5*a):0;
 return [x-q*sin(b)-p*cos(b)*sin(tilt),y+p*cos(tilt)+tip,z+q*cos(b)-p*sin(b)*sin(tilt)]
},(i,j)=>j<7?fur:cream,-8);
const brushMesh=softBatch(tail,-8);
brushMesh.position.set(-.13,-.18,.146);
tail.position.set(.13,.18,-.146);
// Soft contact shadows, shared by the platform and cabin.
const contactMap=canvasMap(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [s,a] of [[0,.84],[.36,.68],[.65,.31],[1,0]])g.addColorStop(s,'rgba(34,12,19,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
const shadows=[],texcoords=[];
function contact(x,z,w,d,y=.013){
 let a=x-w*.5,b=x+w*.5,l=z-d*.5,r=z+d*.5;
 shadows.push(a,y,l,a,y,r,b,y,r,a,y,l,b,y,r,b,y,l);
 texcoords.push(0,0,0,1,1,1,0,0,1,1,1,0)
}
// The contact patch travels with the animated fox.
const foxShadow=new T.Mesh(new T.PlaneGeometry(1.31,1.14),new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.68}));
foxShadow.rotation.x=-pi/2;scene.add(foxShadow);
contact(2.75,.16,3.97,1.24);contact(-6.71,.18,3.96,1.42);
contact(-2.06,1.2,1.75,.96);contact(-4.33,1.98,1.23,.8);
for(let x of [-4.72,4.2])contact(x,1.55,1.21,.97);
for(let x of [-10,-2.79,8,17])contact(x,2.38,1.36,1.01);
for(let x of [-3.78,-3.09,-2.48,1.36,4.74,5.39,-5.1,-8.35])contact(x,.22,1.22,.9);
contact(11.02,-3.78,4.21,1.83,.758);
contact(11.6,-1.42,5,1.58,.749);
contact(10.73,-1.59,.58,.42,1.504);
contact(10.17,-1.35,.78,.586,1.504);
contact(12.13,-1.35,.919,.61,1.504);
const contacts=new T.BufferGeometry();
contacts.setAttribute('position',new T.Float32BufferAttribute(shadows,3));
contacts.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));
scene.add(new T.Mesh(contacts,new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.8})));
