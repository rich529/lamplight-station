'use strict';
// The sleeper on the disused siding
function coach(X,Y,Z,home){
 const paint=home?'226054':'b33225',ivory='ffdea0',w=home?10.6:9.8,d=home?3.55:2.96;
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
 for(let i=0;i<=7;i++){
 let x=w*(i/7-.5);
 block(x,1.64,z,.162,1.54,.16,ivory);
 if(i<7){
 block(x+w/14,2.08,z,w/7,.06,.119,wood);
 if(!home)block(x+w/14,1.63,z,w/7,1.52,.058,i===2||i===5?'e78933':'ffce7f',1);
 else{
 for(let s of [-1,1]){
 block(x+w/14+s*(w/14-.179),1.729,z-j*.133,.164,1.42,.105,'d5925a');
 block(x+w/14+s*(w/14-.179),1.41,z-j*.133,.19,.087,.125,wood)
 }
 }
 }
 }
 let x=j*w*.5;
 block(x,.58,0,.164,1.16,d,paint);block(x,2.55,0,.164,.53,d,ivory);
 for(let s of [-1,1]){
 block(x,1.719,s*d*.446,.156,1.157,d*.126,ivory);
 block(x,1.719,s*.43,.156,1.16,.12,ivory);
 if(!home){
 block(x,1.719,s*.908,.089,1.16,.796,'58413c');
 block(x+j*.098,.714,s*.984,.072,.332,.35,bulb,1)
 }
 }
 block(x,1.68,0,.141,2.18,.763,wood);
 block(x,1.796,0,.171,.819,.625,glass,1);
 block(x,.19,0,.355,.237,d+.068,iron)
 }
 for(let i=-6;i<=6;i++){
 let z=i*d/12;
 block(0,2.97-.207*(i/6)**2,z,w+.298,.178,d/12+.05,'37414a');
 if(home)block(0,.023,z,w-.15,.076,d/12-.012,rgb('ac6a3e',rnd(.78,1.08)))
 }
 for(let i=-2;i<=2;i++)block(i*1.79,3.11,0,.666,.211,.807,'45434a')
}
coach(11.8,.646,-2.64,true);
for(let i=0;i<4;i++)box(6.05,.078+i*.152,-2.64,.19+i*.12,.127,1.05,wood);
for(let x of [8.1,11.5,14.91]){
 line([x,3.51,-2.66],[x,3.189,-2.66],.012,iron);
 ball(x,3.08,-2.66,.134,.177,.134,bulb,1,1);
 rod([x,3.109,-2.66],[x,3.227,-2.66],.21,brass,.071,10);
 glow(x,3.006,-2.59,1.81,.66)
}
// Table, camera, coffee, books
box(11.45,1.426,-1.409,3.23,.135,.897,'b57240');
for(let x of [9.984,12.9])for(let z of [-1.749,-1.084])box(x,1.015,z,.112,.812,.12,wood);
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
rod([10.172,2.063,-1.351],[10.172,2.402,-1.351],.32,'ffb447',.174,16,1);
glow(10.172,2.014,-1.54,2.59,.91);
function books(x,y,z,n){
 for(let i=0;i<n;i++){
 let h=rnd(.224,.384);
 box(x+i*.087,y+h/2,z,.079,h,.259,pick(['a63e2c','2a6068','edd497','6e342c','dda038']));
 box(x+i*.087,y+h*.714,z,.081,.022,.267,brass)
 }
}
books(12.54,1.504,-1.192,5);pot(9.37,.728,-1.377,.342);
// Sofa with pillows, rug, radio and bed
box(11.12,.727,-2.637,3.59,.018,1.651,'b14f35');
for(let z of [-3.384,-1.89])box(11.12,.741,z,3.47,.017,.059,'e8bb73');
box(11.046,.962,-3.819,2.476,.478,1.045,'863823');
box(11.046,1.316,-4.18,2.476,.84,.311,'af502c');
for(let x of [10.504,11.588])box(x,1.221,-3.753,1.061,.228,.781,'d1733c');
for(let x of [9.817,12.275])box(x,1.21,-3.81,.248,.586,1.082,'983a22');
for(let j of [-1,1])box(11.046+j*.778,1.539,-3.888,.46,.456,.234,j===1?'f8c461':'527873',0,-j*.22);
box(13.08,1.009,-3.948,1.146,.596,.669,wood);books(12.787,1.318,-4.083,6);
box(12.95,1.573,-3.778,.787,.461,.247,'c4783e');box(12.802,1.571,-3.645,.423,.301,.028,'5c3829');
for(let j=0;j<6;j++)box(12.802,1.453+j*.046,-3.624,.384,.013,.02,brass);
box(13.155,1.651,-3.649,.203,.089,.029,glass,1);
for(let x of [13.11,13.223])rod([x,1.493,-3.666],[x,1.493,-3.589],.041,iron,.042,12);
line([13.24,1.773,-3.814],[13.471,2.197,-3.852],.012,iron);
box(15.34,.965,-3.316,2.666,.481,1.816,wood);
box(15.34,1.268,-3.316,2.659,.23,1.766,'ffdfa9');
box(14.958,1.425,-3.314,1.879,.193,1.833,'527d78');
for(let j=0;j<6;j++)box(14.228+j*.28,1.533,-3.314,.057,.02,1.809,'78a594');
for(let z of [-3.751,-2.887])ball(16.232,1.482,z,.384,.177,.434,'ffe8c8',1);
pot(16.37,.735,-1.427,.43);
batch();
bake();
const train=new T.Group();scene.add(train);
coach(0,0,0,false);batch(train);
for(let s of [-1,1])for(let j of [-1,1])glow(s*5.088,.707,j*.978,2.47,.98,0xffb05a,train);
function drive(time){
 let t=(time+103)%104;
 train.visible=t<57;
 let x=-6.45+(t<21?-49*(1-t/21)**1.65:t<34?0:69*((t-34)/23)**1.58);
 train.position.set(x,.473,railZ(x));train.rotation.y=Math.atan((railZ(x-1)-railZ(x+1))*.5)
}
// Xiaoman, sitting on the boards
const fox=new T.Group();scene.add(fox);fox.position.set(1.13,.012,1.327);fox.rotation.y=.2;
const fur='eb6018',cream='fff1c3';
ball(0,.411,0,.291,.436,.32,fur,1);
ball(0,.448,.183,.216,.335,.171,cream,1);
for(let s of [-1,1]){
 ball(s*.237,.238,0,.177,.236,.252,fur,1);
 ball(s*.14,.239,.21,.079,.225,.099,fur);
 ball(s*.14,.078,.259,.091,.083,.133,dark,1)
}
batch(fox);
const head=new T.Group();fox.add(head);head.position.y=.827;
ball(0,0,0,.386,.312,.346,fur,1);
for(let s of [-1,1]){
 rod([s*.218,.142,0],[s*.325,.521,-.013],.168,fur,.019,5);
 tri([s*.148,.256,.121],[s*.288,.278,.135],[s*.316,.452,.038],'552623',1);
 ball(s*.157,-.078,.173,.214,.128,.169,cream,1);
 ball(s*.148,.022,.305,.039,.054,.032,'211522',1);
 ball(s*.141,.041,.333,.012,.013,.009,'fffadf',0,1)
}
ball(0,-.066,.323,.146,.103,.143,cream,1);ball(0,-.034,.46,.059,.042,.036,'231621',1);
batch(head);
const tail=new T.Group();fox.add(tail);
rod([.176,.174,-.132],[.688,.197,.032],.121,fur,.181,8);
rod([.688,.197,.032],[.945,.309,.228],.181,cream,.024,8);
batch(tail);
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
contact(1.18,1.36,1.58,1.09);contact(1.65,1.39,1.12,.6);
for(let s of [-1,1])contact(1.18+.136*s,1.596-.029*s,.34,.35);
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
