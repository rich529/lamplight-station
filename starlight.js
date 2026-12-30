'use strict';
// A working station notice, with the lettering shared by the board and the paper.
starFX=(()=>{
 const paper=document.getElementById('schedule'),button=document.getElementById('waitStars');
 const fair=document.getElementById('wx-fair');
 const openPaper=()=>{if(!paper.open)paper.showModal()};
 document.getElementById('foldPaper').onclick=()=>paper.close();
 paper.addEventListener('click',event=>{
  const r=paper.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)paper.close()
 });
 const notice=new T.Group();
 for(let s of [-1,1]){
  box(s*.754,1.142,0,.116,2.28,.136,'683d29');
  box(s*.754,.107,0,.187,.208,.364,'533326');
  box(s*.754,.247,0,.134,.084,.159,'b38c4c');
  for(let y of [.794,2.193])ball(s*.753,y,.105,.033,.032,.026,'e5b569',1)
 }
 box(0,1.49,0,1.461,1.591,.104,'553021');
 for(let h of [.759,2.213])box(0,h,.018,1.676,.115,.146,'8a5233');
 box(0,2.301,0,1.822,.111,.369,'442e2a');
 box(0,2.375,0,1.747,.063,.308,'674232');
 box(0,2.245,.132,1.32,.023,.026,'ffde8c',1);
 const frame=batch(notice);
 const board=sign(0,1.486,.067,1.37,1.325,(c,w,h)=>{
  c.fillStyle='#f2d9a5';c.fillRect(0,0,w,h);
  c.strokeStyle='#935933';c.lineWidth=5;c.strokeRect(20,20,w-40,h-40);
  c.fillStyle='#75361d';c.textAlign='center';c.font='bold 92px SimSun,serif';c.fillText('列车时刻表',w/2,134);
  c.textAlign='left';
  [...paper.querySelectorAll('tr')].forEach((tr,i)=>{
   let y=245+i*98;c.fillStyle=i?'#492f1b':'#8d482c';c.font='bold 41px SimSun,serif';
   c.fillText(tr.cells[0].textContent,70,y);c.fillText(tr.cells[1].textContent,374,y);
   c.fillRect(50,y-66,w-100,2)
  })
 },0);
 // Keep the timber backing in the standard scene raycast, even through the painted face.
 notice.add(board);notice.position.set(5.285,.015,1.14);notice.rotation.y=.29;
 notice.updateMatrixWorld(true);frame.geometry.applyMatrix4(notice.matrixWorld);
 scene.add(frame,notice);frame.userData.schedule=true;

 const magic=new T.Group();magic.visible=false;scene.add(magic);
 const car=train.clone(true);magic.add(car);car.visible=true;
 const phase={value:0},lead={value:-30},clockStar={value:0},intensity={value:0};
 const uniforms={...shared,starAlpha:phase,lead,starTime:clockStar,shine:intensity};
 // A depth-writing dissolve avoids drawing the back wall through the windows.
 const dissolve=`
 uniform float starAlpha;
 void fadePixel(float opacity){
  float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(d>=opacity)discard;
 }`;
 const livery=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`attribute vec3 tint;
  attribute float mode;
  varying vec3 rgb,normalW,local,world;
  varying float part;
  void main(){
   rgb=tint;part=mode;normalW=mat3(modelMatrix)*normal;local=position;
   world=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,
  fragmentShader:dissolve+`
  varying vec3 rgb,normalW,local,world;
  varying float part;
  uniform float starTime;
  void main(){
   fadePixel(starAlpha);
   vec3 n=normalize(normalW),v=normalize(cameraPosition-world);
   float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.3);
   float top=clamp(n.y*.54+.56,0.,1.);
   float h=local.y;
   vec3 c=vec3(.043,.075,.158)+vec3(.06,.107,.174)*top;
   bool rimGold=h>1.15&&h<2.5&&rgb.r<.455&&rgb.g<.34;
   if(h<.035)c=rgb*vec3(.37,.422,.566);
   if(h>2.65)c=vec3(.105,.158,.253)+top*vec3(.112,.141,.176);
   if(h>1.05&&h<2.63)c+=vec3(.027,.052,.089);
   if(rimGold||part>10.5||abs(h-.15)<.018||abs(h-1.018)<.026||
     (rgb.r>.76&&rgb.g>.56&&rgb.b<.48))
      c=vec3(.902,.689,.347)*(.91+.12*top);
   if(part>7.5&&part<8.5)c=vec3(1.,.74,.366)+vec3(0.,.108,.179)*smoothstep(1.24,2.053,h);
   if(part>8.5&&part<9.5)c=local.x<0.?vec3(.974,.448,.267):vec3(1.,.944,.768);
   if(abs(abs(local.x)-3.28)<.54&&abs(local.z)>1.485&&h<1.15)c+=vec3(.037,.048,.079);
   if(part>9.5&&part<10.5)c=mix(vec3(.154,.19,.274),vec3(.828,.557,.263),(1.-smoothstep(1.27,2.27,h)));
   c+=vec3(.082,.168,.242)*rim;
   c+=vec3(.05,.072,.098)*pow(max(0.,cos(local.x*.75+starTime*.19)),9.);
   float far=smoothstep(43.,155.,length(world-cameraPosition));
   c=mix(c,vec3(.451,.639,.894),far*.49);
   gl_FragColor=vec4(c,1.);
  }`
 });
 // During the passage only the ordinary car's presentation changes; drive() keeps running.
 const normalFade={value:1};
 const ordinaryMat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{...shared,normalFade},vertexShader:mat.vertexShader,
  fragmentShader:mat.fragmentShader.replace('void main(){',dissolve+'\nuniform float normalFade;\nvoid main(){fadePixel(normalFade);')
 });
 const regular=[],extraLights=[];
 train.traverse(o=>{if(o.material)regular.push([o,o.material])});
 const nameMap=canvasMap(512,128,(ctx,w,h)=>{
  ctx.fillStyle='#132846';ctx.fillRect(0,0,w,h);ctx.textAlign='center';
  ctx.fillStyle='#ffdd97';ctx.font='bold 85px SimSun,serif';ctx.fillText('星　夜',w/2,94);
  ctx.fillRect(18,8,w-36,3);ctx.fillRect(18,h-11,w-36,3)
 });
 car.traverse(o=>{
  if(!o.material)return;
  if(o.material===mat)o.material=livery;
  else if(o.isSprite){
   o.material=o.material.clone();o.material.color.setHex(0xffcd81);
   if(o.position.x<0)o.material.color.setHex(0xff6e43);
   extraLights.push([o,o.position.x<0?.39:.81])
  }else{
   o.material=new T.MeshBasicMaterial({map:nameMap,side:T.DoubleSide,transparent:true,depthWrite:false});
   extraLights.push([o,1])
  }
 });
 for(const s of [-1,1]){
  for(let i=-2;i<=2;i++){
   const light=new T.Sprite(new T.SpriteMaterial({map:haloTex,color:0xffb765,depthWrite:false,blending:T.AdditiveBlending}));
   light.position.set(i*1.066,1.733,1.567*s);light.scale.set(2.25,2.35,1);car.add(light);
   extraLights.push([light,.28])
  }
  for(let x of [-1.86,-.84,0,.84,1.86]){
   const size=x===0?.284:abs(x)<1?.12:.081;
   for(let i=0;i<8;i++){
    const point=j=>[x+cos(j*pi/4)*size*(j%2?.254:1),.56+sin(j*pi/4)*size*(j%2?.254:1),1.48*s];
    tri([x,.56,1.48*s],point(i),point(i+1),'ffda89',11)
   }
  }
  for(let y of [.51,.61])for(let x of [-1.35,1.35])box(x,y,s*1.479,1.924,.015,.016,'ffd69c',11)
 }
 batch(car).material=livery;
 const carTrucks=bogies.map(b=>({offset:b.offset,group:car.children[train.children.indexOf(b.group)]}));
 function blendOrdinary(weight){
  normalFade.value=weight;
  if(weight<=0)train.visible=false;
  for(const [o,original] of regular){
   if(original===mat)o.material=weight>0&&weight<1?ordinaryMat:original;
   else if(o.isSprite)o.material.opacity*=weight;
   else o.visible=weight>=.5
  }
 }
 // Position is parameterized by distance along one continuous centreline.
 // The sky curve begins tangent to the actual straight track beyond the bridge.
 const skyPath=new T.Curve();
 skyPath.getPoint=(t,out=new V())=>out.set(-18-96*t+13*t*t,.473+56*t*t-21*t*t*t,5-32*t*t-60*t*t*t);
 const skyLength=skyPath.getLength(),takeoff=56,end=takeoff+skyLength;
 const speed=3.55,depart=2.5,liftTime=depart+takeoff/speed;
 const distanceAt=t=>(t-depart)*speed+.112*max(0,t-liftTime)**2;
 const finish=liftTime+(sqrt(speed*speed+.448*skyLength)-speed)/.224;
 const duration=finish+4.6;
 function path(distance,out=new V()){
  if(distance<=takeoff){
   const x=38-distance;
   return out.set(x,.473,railZ(x))
  }
  return skyPath.getPointAt(sat((distance-takeoff)/skyLength),out)
 }
 const tangent=new V(),lateral=new V(),upright=new V(),basis=new T.Matrix4();
 const front=new V(),rear=new V(),a=new V(),b=new V();
 function align(q,start,stop){
  tangent.subVectors(stop,start).normalize();
  lateral.set(-tangent.z,0,tangent.x).normalize();upright.crossVectors(lateral,tangent);
  q.setFromRotationMatrix(basis.makeBasis(tangent,upright,lateral))
 }
 function moveStar(s){
  path(s-3.144,rear);path(s+3.144,front);
  car.position.lerpVectors(rear,front,.5);align(car.quaternion,rear,front);
  for(const {offset,group} of carTrucks){
   path(s+offset-.544,a);path(s+offset+.544,b);
   align(group.quaternion,a,b);
   group.position.lerpVectors(a,b,.5).addScaledVector(upright,-.383).sub(car.position);
   const inverse=group.userData.inverse||(group.userData.inverse=new T.Quaternion());
   inverse.copy(car.quaternion).invert();group.position.applyQuaternion(inverse);
   group.quaternion.premultiply(inverse);
   group.scale.z=s+offset<takeoff?abs(tangent.x):1
  }
 }
 const rails=[],railUV=[],indices=[],railQ=new T.Quaternion();
 function trackVertex(p,across,s){rails.push(...p.toArray());railUV.push(across,s)}
 function strip(i){indices.push(i,i+1,i+2,i+2,i+1,i+3)}
 for(let side of [-1,1]){
  const N=284;
  for(let i=0;i<=N;i++){
   const s=mix(-12,end,i/N),p=path(s);
   align(railQ,path(s-.085),path(s+.085));
   if(s<takeoff){lateral.set(0,0,-1);upright.set(0,1,0)}
   for(let j of [-1,1]){
    trackVertex(p.clone().addScaledVector(upright,-.718).addScaledVector(lateral,.735*side+j*.456),j,s)
   }
   if(i)strip(rails.length/3-4)
  }
 }
 for(let s=takeoff+.56;s<end;s+=1.71){
  let p=path(s);
  align(railQ,path(s-.12),path(s+.12));
  for(const side of [-1,1])for(const j of [-1,1]){
   trackVertex(p.clone().addScaledVector(upright,-.736).addScaledVector(lateral,side*.845).addScaledVector(tangent,j*.126),j*1.001,s)
  }
  strip(rails.length/3-4)
 }
 const trail=new T.BufferGeometry();
 trail.setAttribute('position',new T.Float32BufferAttribute(rails,3));
 trail.setAttribute('uv',new T.Float32BufferAttribute(railUV,2));trail.setIndex(indices);
 const glowMat=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 rail;void main(){rail=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`
  uniform float lead,starTime,shine;
  varying vec2 rail;
  void main(){
   float h=abs(rail.x),s=rail.y;
   float wave=smoothstep(-.6,2.8,starTime-abs(s-37.)*.033);
   float sky=smoothstep(55.,65.,s);
   float glow=wave*(1.-smoothstep(lead+9.,lead+30.,s));
   float alpha=mix(wave*.49,glow,sky);
   float core=exp(-h*11.)+.23*exp(-h*2.9);
   float fade=1.-smoothstep(46.,112.,lead-s);
   float flicker=.91+.09*sin(s*1.3-starTime*.94);
   gl_FragColor=vec4(mix(vec3(.295,.627,1.),vec3(.863,.957,1.),core*.76),
     alpha*core*shine*fade*flicker*(1.-smoothstep(180.,199.,s)));
  }`
 });
 magic.add(new T.Mesh(trail,glowMat));
 // One draw for the forest lights, tiny travelling sparks and dust over the rail.
 const dustG=new T.BufferGeometry(),sites=[],metadata=[];
 function mote(x,y,z,group,distance){
  let i=sites.length;sites.push(x,y,z);metadata.push(group,distance,.5+.5*hash(i,27))
 }
 for(let i=0;i<66;i++){
  const x=-15+13*hash(i,21),z=-4.6+6.14*hash(i,12);
  mote(x,land(x,z)+1.95+1.655*hash(i,13),z,0,0)
 }
 for(let i=0;i<36;i++){
  const x=22+6.7*hash(i,76),z=1.34+4.11*hash(i,16);
  mote(x,land(x,z)+2.45+1.671*hash(i,11),z,0,0)
 }
 for(let i=0;i<53;i++)mote(6.6*hash(i,82),1.987+2.02*hash(i,51),1.95*hash(i,97),1,0);
 for(let i=0;i<235;i++){
  const s=mix(takeoff-1,end,i/235),p=path(s);
  mote(p.x+1.04*hash(i,29),p.y-.71+.52*hash(i,31),p.z+1.23*hash(i,53),2,s)
 }
 dustG.setAttribute('position',new T.Float32BufferAttribute(sites,3));
 dustG.setAttribute('data',new T.Float32BufferAttribute(metadata,3));
 const sparkMat=new T.ShaderMaterial({
  uniforms:{...uniforms,carMatrix:{value:car.matrixWorld}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float starTime,starAlpha,lead,shine;
   uniform mat4 carMatrix;
   attribute vec3 data;
   varying float strength,hue;
   void main(){
    float q=data.z,t=starTime;
    vec3 p=position;
    hue=q;
    float alive=shine*smoothstep(q*2.6,q*2.6+2.1,t);
    float size=13.;
    if(data.x<.5){
     p.x+=sin(t*.32+46.*q)*.72;
     p.y+=.46*cos(.59*t+25.*q);hue=.9;
    }else if(data.x<1.5){
     p.y+=.44*sin(t*.93+q*83.);p.x+=.65*cos(t*.66+q*124.);
     p=(carMatrix*vec4(p,1.)).xyz;alive*=starAlpha;
     size=10.;
    }else{
     float age=lead-data.y;
     alive*=smoothstep(-27.,-9.,age)*(1.-smoothstep(34.,109.,age));
     p.y+=clamp(age*.046,0.,3.)*q+.22*sin(t+q*21.);
     p.z+=sin(t*.38+q*8.)*.38;hue=.26*q;size=12.;
    }
    vec4 v=viewMatrix*vec4(p,1.);
    strength=alive*(.18+.82*pow(.5+.5*sin(t*(1.2+q)+q*266.),3.))*smoothstep(.42,2.,-v.z);
    gl_PointSize=clamp(size*(.84+.54*q)*22./max(6.,-v.z),4.,24.);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying float strength,hue;
   void main(){
    vec2 p=gl_PointCoord-.5;float r=length(p);
    float glow=exp(-r*22.)+.34*exp(-r*8.)+.22*exp(-min(abs(p.x),abs(p.y))*77.-r*6.);
    gl_FragColor=vec4(mix(vec3(.448,.756,1.),vec3(1.,.809,.371),hue),strength*glow);
   }`
 });
 const sparks=new T.Points(dustG,sparkMat);sparks.frustumCulled=false;magic.add(sparks);
 const api={tick,release,openPaper,active:false,car,level:0,age:0,liftTime,get leaving(){return restoring}};
 let guide=false,outro=0,restoring=false,opacity=0,previous=0;
 function eligible(){return darkMode&&night.value>=.999&&fair.getAttribute('aria-pressed')==='true'&&climate.lengthSq()<1e-8}
 function release(){guide=false}
 surface.addEventListener('pointerdown',release);
 surface.addEventListener('wheel',release,{passive:true});
 button.onclick=()=>{
  if(!eligible()||api.active)return;
  api.active=true;api.age=0;button.hidden=true;
  restoring=false;outro=0;previous=0;clockStar.value=0;
  intensity.value=0;phase.value=0;car.visible=false;magic.visible=true;
  if(!foxLife?.transitioning){visit(0);guide=true}else guide=false
 };
 // The original overlook is the pivot. Ease its aim across the valley, handing
 // back control permanently on the first gesture or preset choice.
 function framePassage(t,blend){
  if(!guide||flight||inCabin||t<1.8)return;
  const base=preset(0),narrow=camera.aspect<1;
  const approach=ease((t-1.8)/4.87)*(1-ease((t-6.85)/9.66));
  const climb=ease((t-13.8)/9.5)*(1-ease((t-26)/13));
  const lookUp=ease((t-liftTime)/20);
  const aim=narrow?Math.atan2(8-car.position.x,23-car.position.z):0;
  if(narrow){
   const weight=ease((t-2.5)/3.5);
   base[3]=mix(base[3],aim,weight*blend*.88)
  }else{
   base[3]+=blend*(-.986*approach+.247*climb+.067*lookUp);
   base[6]+=4.3*blend*approach
  }
  base[4]+=blend*(.071*approach-.037*climb-.188*lookUp);
  const start=preset(0),p=orbitPosition(start,a),r=Math.exp(base[5]);
  base[0]=p.x-r*cos(base[4])*sin(base[3]);base[1]=p.y-r*sin(base[4]);base[2]=p.z-r*cos(base[4])*cos(base[3]);
  state=base
 }
 function tick(dt){
  const available=eligible();
  button.hidden=api.active||!available;
  if(!api.active)return;
  if(!available&&!restoring){
   restoring=true;previous=intensity.value;opacity=phase.value;
  }
  if(restoring)outro=min(1,outro+dt/.94);
  const t=api.age+=dt,s=distanceAt(t);
  clockStar.value=t;lead.value=s;
  const finishFade=ease((duration-t)/4.6);
  const sceneMix=restoring?previous*(1-ease(outro)):ease(t/1.78)*finishFade;
  intensity.value=sceneMix;
  phase.value=restoring?opacity*(1-ease(outro)):ease((t-2.52)/2.3)*ease((finish-t)/4.93);
  api.level=phase.value;
  blendOrdinary(1-sceneMix);
  car.visible=phase.value>.001;
  moveStar(clamp(s,-6,end-3.8));
  for(const [obj,scale] of extraLights)obj.material.opacity=scale*phase.value;
  framePassage(t,sceneMix);
  if(outro>=1||t>=duration){
   magic.visible=false;car.visible=false;api.active=false;
   intensity.value=phase.value=api.level=0;
   guide=false;button.hidden=!available;
   blendOrdinary(1)
  }
 }
 return api
})();
