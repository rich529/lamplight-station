'use strict';
// One rig, one ground solver and one set of action locks. Autonomy supplies
// a desired direction just like the keyboard or thumb stick.
foxLife=(()=>{
 const p=fox.position,ui=document.getElementById('foxControls');
 const enter=document.getElementById('foxEnter'),exit=document.getElementById('foxExit');
 const spin=document.getElementById('foxRoll'),nap=document.getElementById('foxNap');
 const stick=document.getElementById('foxStick'),run=document.getElementById('foxRun');
 const random=(lo,hi)=>lo+Math.random()*(hi-lo);
 const approach=(a,b,s,dt)=>mix(a,b,1-Math.exp(-dt*s));
 const wrap=a=>Math.atan2(sin(a),cos(a));
 const radius=.322,deck=.011,floor=.711,doorZ=-2.64;
 const inRoom=(x,z)=>x>6.5&&x<17.15&&z> -4.48&&z<-.78;
 const porch=(x,z)=>x> -4.56&&x<4.09&&z>-.41&&z<1.8;
 const flat=(id,x0,x1,z0,z1,y)=>({id,x0,x1,z0,z1,y});
 const furniture=[
  flat('bed',14,16.69,-4.24,-2.396,1.545),
  flat('sofa',9.737,12.36,-4.29,-3.34,1.336),
  flat('desk',9.833,13.067,-1.857,-.96,1.497)
 ];
 const blocks=[],pillars=[];
 function wall(x0,x1,z0,z1,top=8){blocks.push(flat('wall',x0,x1,z0,z1,top))}
 function pillar(x,z,r,h=3.3){pillars.push({x,z,r,h})}
 // Solid station, porch fittings, fencing and ends of the sleeper.
 wall(-4.86,4.38,-6,-.395,5.7);
 wall(-11,-5.09,-.634,-.49,1.13);wall(16.96,19,-.635,-.49,1.13);
 wall(-7.98,-5.43,-.35,.53,1.19);wall(1.47,3.98,-.32,.44,1.2);
 wall(-2.46,-1.656,.941,1.461,.89);wall(4.405,6.16,.832,1.43,2.44);
 for(let x of [-10,-2.79,8,17])pillar(x,2.38,.187,3.78);
 for(let x of [-4.71,4.2])pillar(x,1.55,.149);
 pillar(-4.33,1.98,.294,1.64);
 for(let [x,z] of [[-8.35,.36],[-5.1,.112],[-3.78,.22],[-3.09,.22],[-2.48,.22],[1.36,.22],[4.74,.22],[5.39,.22]])pillar(x,z,.271,1.03);
 for(let x of [-10.9,-20.9])pillar(x,railZ(x)-2.48,.127,5.9);
 wall(6.4,17.21,-4.528,-4.276,3.72);wall(6.4,17.21,-1.001,-.775,3.72);
 wall(16.896,17.235,-4.49,-.78,3.72);
 wall(6.381,6.77,-4.49,-3.219,3.72);wall(6.381,6.77,-2.061,-.78,3.72);
 wall(12.5,13.665,-4.294,-3.532,2.23);
 pillar(9.37,-1.377,.34,1.94);pillar(16.37,-1.427,.42,2.09);
 // Objects sitting on furniture. The central seat, writing mat and quilt stay usable.
 wall(9.71,12.4,-4.269,-3.915,2.12);
 wall(9.69,10.04,-4.16,-3.285,1.53);wall(12.07,12.417,-4.16,-3.285,1.53);
 wall(10.04,10.47,-4.04,-3.65,1.813);wall(11.62,12.07,-4.04,-3.65,1.813);
 wall(15.886,16.8,-4.18,-2.412,1.687);
 pillar(10.172,-1.351,.266,2.44);pillar(10.736,-1.59,.137,1.755);
 wall(11.951,12.363,-1.57,-1.16,1.89);wall(12.46,13,-1.365,-1.06,1.91);
 const sq=(x,z)=>x*x+z*z;
 function touches(b,x,z,r){
  return sq(x-clamp(x,b.x0,b.x1),z-clamp(z,b.z0,b.z1))<r*r
 }
 function baseHeight(x,z){
  if(inRoom(x,z))return x>9.3&&x<12.91&&z> -3.46&&z< -1.8?.742:floor;
  if(abs(z-doorZ)<.594&&x>=5.305&&x<=6.5)return min(.72,.144*(1+Math.floor((x-5.305)/.265)));
  if(x>=-12&&x<=18&&z>=-4.525&&z<=3.15)return deck;
  const end=max(-12-x,x-18);
  if(end>0&&end<1.23&&abs(z-1)<1.30)return -.035-.166*min(3,Math.floor((end+.06)/.32));
  const ballast=abs(z-railZ(x));
  if(ballast<1.94)return mix(-.319,land(x,z),ease((ballast-1.04)/.9));
  return land(x,z)
 }
 function topAt(b,x,z){
  if(b.id==='bed')return x>15.564?1.586:b.y;
  if(b.id==='desk'&&x>10.96&&x<11.94&&z> -1.75)return 1.547;
  return b.y
 }
 function support(x,z,y){
  let h=baseHeight(x,z);
  for(let b of furniture)if(touches(b,x,z,.083)&&y>=b.y-.098)h=max(h,topAt(b,x,z));
  return h
 }
 function surfaceId(){
  for(let b of furniture)if(touches(b,p.x,p.z,.086)&&p.y>=b.y-.098)return b.id;
  if(inRoom(p.x,p.z))return 'room';
  return baseHeight(p.x,p.z)===deck?'platform':'ground'
 }
 function bankSafe(x,z){
  return x>-27&&x<26&&z>-17&&z<16&&x-river(z)>4.39&&land(x,z)>-1.48
 }
 const lights=[8.1,11.5,14.91];
 function underLight(x,z){return abs(z+2.66)<.31&&lights.some(X=>abs(x-X)<.34)}
 function hits(x,z,y,r,cam=false){
  for(let b of blocks)if((!cam||y<b.y+.015)&&touches(b,x,z,r))return true;
  for(let b of furniture)if((cam||walkOff!==b)&&y<b.y-.065&&touches(b,x,z,r))return true;
  for(let q of pillars)if((!cam||y<q.h)&&sq(x-q.x,z-q.z)<(r+q.r)**2)return true;
  let stems=stemCells.get(treeCell(x,z));
  if(stems)for(let s of stems)if(y<s.y+s.h&&sq(x-s.x,z-s.z)<(s.r+r)**2)return true;
  if(cam){
   if(x> -5.59&&x<5.1&&z>-.8&&z<2.19&&y>2.81&&y<3.7)return true;
   if(x>6.25&&x<17.35&&z> -4.64&&z<-.64&&y>3.255)return true;
   if(abs(x-6.66)<.135&&abs(z-westDoor.position.z)<.677&&y<3.12)return true;
   if(x>6.29&&x<17.35&&z> -4.58&&z<-.7&&y<.794)return true;
   if(inRoom(x,z)&&y>2.816&&underLight(x,z))return true
  }
  return false
 }
 function obstacle(x,z,y,r){
  if(!bankSafe(x,z)||hits(x,z,y,r))return true;
  if(x-river(z)<5.94||z>6.76){
   for(let q of bankStones)if(sq(x-q.x,z-q.z)<(q.r*.79+r)**2)return true
  }
  return false
 }
 // Keep clear of both real and special trains. Yield before the nose reaches
 // the crossing and permit an animal already on the track to move away.
 function hazard(x,range=13.8){
  return (train.visible&&abs(train.position.x-x)<range)||
   (starFX?.active&&starFX.car.visible&&starFX.car.position.y<3.2&&abs(starFX.car.position.x-x)<range+.6)
 }
 function onLine(x,z){return abs(z-railZ(x))<2.18}
 function canMove(x,z,y){
  if(obstacle(x,z,y,radius))return false;
  if(abs(x-6.66)<.322&&abs(z-westDoor.position.z)<.859)return false;
  if(!crossSide&&hazard(x)&&onLine(x,z)&&abs(z-railZ(x))<=abs(p.z-railZ(p.x))+.000001)return false;
  const h=baseHeight(x,z);
  return h<=y+.195
 }
 // Short-range path finding for autonomous walks. Only run on a new destination.
 const cell=.22,cols=249,rows=158;
 const routeMap=new Int32Array(cols*rows),queue=new Int32Array(cols*rows);
 function findPath(x,z){
  const id=(x,z)=>Math.round((x+27)/cell)+cols*Math.round((z+17)/cell);
  const start=id(p.x,p.z),goal=id(x,z);
  const X=k=>(k%cols)*cell-27,Z=k=>Math.floor(k/cols)*cell-17;
  routeMap.fill(-1);queue[0]=start;routeMap[start]=start;
  let first=0,last=1,best=start,cost=Infinity;
  while(first<last){
   const k=queue[first++],u=X(k),v=Z(k),h=baseHeight(u,v),d=sq(x-u,z-v);
   if(d<cost){best=k;cost=d}
   if(k===goal||d<.051)break;
   for(let step of [1,-1,cols,-cols,cols-1,cols+1,-cols-1,-cols+1]){
    const next=k+step;
    if(routeMap[next]!==-1)continue;
    const a=X(next),b=Z(next),q=baseHeight(a,b);
    if(q-h>.203||obstacle(a,b,q,.365))continue;
    if(abs(step)>1&&abs(step)!==cols&&obstacle((a+u)/2,(b+v)/2,q,.36))continue;
    routeMap[next]=k;queue[last++]=next
   }
  }
  const path=[];
  if(cost<.145&&!obstacle(x,z,baseHeight(x,z),radius))path.push([x,z]);
  for(let k=best;k!==start;k=routeMap[k])path.push([X(k),Z(k)]);
  return path.reverse()
 }
 let controlled=false,saved=null,blend=0,portraitLock=false;
 const keys=new Set(),stickAxis=new T.Vector2(),velocity=new T.Vector2(),wish=new T.Vector2();
 let yaw=0,pitch=.345,distance=3.75,boost=false;
 let stance='sit',air=false,vy=0,landing=0,rolling=0,sleeping=false;
 let curl=0,sitting=1,gait=0,cycle=0,response=0,blink=0,twitch=0,twitchSide=1;
 let runBlend=0,flightPose=0,strideLength=.89;
 let nextBlink=2,nextEar=4,nextWag=2,wag=0,tailYaw=0,tailSpeed=0,door=0;
 let idleUntil=elapsed+random(8,13),intent='idle',route=[],blocked=0,lastInteraction=-20;
 let crossSide=0,exitPending=false,watch=0,walkOff=null,restYaw=0;
 const lastSafe=p.clone(),rescue=[];
 let lastTrail=0,showUntil=0,standUntil=0,tailTuck=0;
 function restingSpot(){
  const s=surfaceId();
  return s==='bed'||s==='sofa'||s==='desk'
 }
 function secure(){
  return !air&&!onLine(p.x,p.z)&&(abs(p.x-6.52)>.55||abs(p.z-doorZ)>1)
 }
 function interruptible(){return !air&&!rolling&&landing<.046&&secure()}
 function tuck(){
  if(!controlled||!interruptible()||curl>.02&&!sleeping)return;
  sleeping=!sleeping;
  if(sleeping)restYaw=yaw-.32;
  velocity.set(0,0);keys.clear()
 }
 function jump(){
  if(!controlled||exitPending||air||rolling||sleeping||curl>.075||landing>.05)return;
  air=true;vy=5.28;landing=0;stance='jump'
 }
 function roll(){
  if(!controlled||exitPending||!interruptible()||sleeping||curl>.045)return;
  if(obstacle(p.x,p.z,p.y,restingSpot()?radius:.39)||[[-.28,0],[.28,0],[0,.204],[0,-.204]].some(([dx,dz])=>abs(support(p.x+dx,p.z+dz,p.y)-p.y)>.113)){
   toast('这里有点窄，往中间挪一挪吧。');return
  }
  rolling=.001;stance='roll';velocity.set(0,0)
 }
 function react(isHead){
  response=2.7;idleUntil=max(idleUntil,elapsed+3.45);
  if(!controlled&&!rolling&&!air){
   route=[];sleeping=false;intent='respond'
  }
  if(elapsed-lastInteraction>.54)foxChirp?.(p);
  lastInteraction=elapsed;
  if(!controlled&&isHead)showUntil=elapsed+7;
  else if(!isHead)showUntil=0;
  if(!isHead&&!controlled)toast('小满把尾巴往你身边挪了挪。')
 }
 function travel(kind,x,z){
  intent=kind;route=findPath(x,z);blocked=0
 }
 function decide(dt){
  wish.set(0,0);
  const rail=railZ(p.x),track=abs(p.z-rail),indoors=inRoom(p.x,p.z);
  const alert=hazard(p.x);
  if(track>2.19)crossSide=0;
  if(!crossSide&&alert&&track<2.19)crossSide=p.z>=rail?1:-1;
  if(crossSide>0&&!bankSafe(p.x,rail+2.45))crossSide=-1;
  if(crossSide){
   if(crossSide<0&&!air&&p.z<3.88&&p.y<-.1&&p.x> -12.35&&p.x<18.35){air=true;vy=4.25}
   wish.y=crossSide;return 4.35
  }
  if(rolling)return 0;
  if(controlled){
   const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stickAxis.x;
   const z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+stickAxis.y;
   wish.set(x*cos(yaw)+z*sin(yaw),-x*sin(yaw)+z*cos(yaw));
   if(wish.lengthSq()>.012){
    sleeping=false;response=0;
    if(wish.lengthSq()>1)wish.normalize();
    if(curl>.26)return 0
   }else wish.set(0,0);
   return boost||keys.has('ShiftLeft')||keys.has('ShiftRight')?(indoors?3.28:4.94):(indoors?1.85:2.52)
  }
  if(air)return 0;
  if(response>.04){stance='respond';return 0}
  const nightRest=night.value>.63,wet=climate.x>.28;
  const safeHome=indoors||porch(p.x,p.z);
  if(nightRest&&safeHome&&secure()){
   route=[];intent='sleep';sleeping=true;restYaw=indoors?-pi*.45:.13;return 0
  }
  sleeping=false;
  if(curl>.21)return 0;
  if(restingSpot()){
   if(elapsed<idleUntil)return 0;
   wish.y=surfaceId()==='desk'?-1:1;return 1.16
  }
  if(wet||nightRest){
   if(safeHome&&secure()){
    route=[];intent='shelter';return 0
   }
   if(intent!=='shelter'||!route.length&&elapsed>idleUntil){
    travel('shelter',1.16,1.31);idleUntil=elapsed+2.6
   }
  }else{
   if(intent==='sleep'||intent==='shelter'||intent==='respond'){
    route=[];intent='idle';idleUntil=elapsed+random(1.5,4)
   }
   if(watch>.2&&track>2.3&&abs(train.position.x-p.x)<10)return 0;
   if(!route.length&&elapsed>=idleUntil){
    if(Math.random()<.21&&p.x>-7&&p.x<5&&abs(p.z-1.3)<1.2){
     intent='idle';idleUntil=elapsed+random(3,7)
    }else{
     const places=[[1.13,1.327],[2.89,1.41],[-.81,1.09],[-2.75,1.21],[.25,2.22],[3.57,2.26],[-5.9,1.24]];
     const dest=places[Math.floor(Math.random()*places.length)];
     travel('wander',...dest);idleUntil=elapsed+random(4,10)
    }
   }
  }
  while(route.length&&sq(route[0][0]-p.x,route[0][1]-p.z)<.017)route.shift();
  if(!route.length){
   if(intent==='wander'||intent==='backtrack'){
    intent='idle';standUntil=elapsed+random(.7,6.1);idleUntil=elapsed+random(5,13)
   }
   if(!secure()&&onLine(p.x,p.z)){wish.y=p.z>rail?1:-1;return 1.64}
   return 0
  }
  const target=route[0];
  wish.set(target[0]-p.x,target[1]-p.z).normalize();
  if(onLine(p.x+wish.x*.52,p.z+wish.y*.52)&&alert&&track>=2.18){wish.set(0,0);return 0}
  return wet?1.39:1.03
 }
 function motion(dt){
  const speed=decide(dt),moving=wish.lengthSq()>.004&&speed>.01;
  if(!air&&!rolling){
   stance=sleeping?'sleep':landing>.02?'land':moving?(speed>3?'run':'walk'):
    controlled?'stand':response>.01?'respond':elapsed<standUntil?'stand':'sit'
  }
  const damping=air?9:moving?15:23;
  velocity.x=approach(velocity.x,wish.x*speed,damping,dt);
  velocity.y=approach(velocity.y,wish.y*speed,damping,dt);
  if(!moving&&velocity.lengthSq()<.0005)velocity.set(0,0);
  if(rolling||sleeping)velocity.set(0,0);
  const oldX=p.x,oldZ=p.z;
  const n=max(1,Math.ceil(dt/.011)),h=dt/n;
  for(let i=0;i<n;i++){
   const nearDoor=abs(p.x-6.55)<1.99&&abs(p.z-doorZ)<1.25;
   door=clamp(door+(nearDoor?3.7:-1.8)*h,0,1);
   westDoor.position.z=doorZ-ease(door)*1.175;
   const oldY=p.y;
   if(air){
    vy-=13.75*h;p.y+=vy*h;
    const limit=inRoom(p.x,p.z)?(underLight(p.x,p.z)?1.689:2.012):porch(p.x,p.z)?1.59:10;
    if(p.y>limit&&vy>0){p.y=limit;vy=0}
   }
   let dx=velocity.x*h,dz=velocity.y*h;
   if(walkOff){
    const b=walkOff,nx=p.x-clamp(p.x,b.x0,b.x1),nz=p.z-clamp(p.z,b.z0,b.z1);
    const k=Math.hypot(nx,nz);
    if(k>0&&k<radius+.018){
     const push=max(0,h*1.13-(dx*nx+dz*nz)/k);
     dx+=nx*push/k;dz+=nz*push/k
    }
   }
   if(abs(dx)>abs(dz)*2&&abs(p.z-doorZ)<.51&&abs(p.x-6.53)<1.41)dz+=clamp(doorZ-p.z,-h*1.05,h*1.05);
   if(dx&&canMove(p.x+dx,p.z,p.y))p.x+=dx;
   if(dz&&canMove(p.x,p.z+dz,p.y))p.z+=dz;
   if(walkOff&&!touches(walkOff,p.x,p.z,radius+.018))walkOff=null;
   const floorY=support(p.x,p.z,max(oldY,p.y));
   // A missed landing slides off the lip. Never leave the character
   // embedded in a vertical side when a jump falls just short.
   if(air&&!walkOff&&vy<0&&floorY<p.y-.12){
    walkOff=furniture.find(b=>oldY>=b.y-.028&&p.y<b.y-.028&&touches(b,p.x,p.z,radius))||null
   }
   if(!air&&floorY<p.y-.201){
    walkOff=furniture.find(b=>touches(b,p.x,p.z,radius)&&p.y>=b.y-.077)||null;
    air=true;vy=-.34
   }
   if(!air||p.y<=floorY&&vy<=0){
    if(air){landing=.235;air=false;stance='land'}
    p.y=floorY;vy=0;walkOff=null
   }
  }
  const moved=Math.hypot(p.x-oldX,p.z-oldZ);
  blocked=moving&&moved<dt*.094?blocked+dt:0;
  if(blocked>.79&&!controlled){
   route=[];intent='idle';idleUntil=elapsed+.084;blocked=0;
   if(rescue.length>2){route=rescue.slice(-7).reverse();intent='backtrack'}
  }
  // Ordinary pressure against a wall is not a trap. Recover only from an
  // actual overlap or a pocket with no free step, using the recent safe trail.
  if(controlled&&!air&&blocked>.72&&!rolling&&secure()&&rescue.length){
   const trapped=obstacle(p.x,p.z,p.y,radius-.002)||
    [[.055,0],[-.055,0],[0,.055],[0,-.055]].every(([x,z])=>!canMove(p.x+x,p.z+z,p.y));
   if(trapped){
    const back=rescue.slice(-6).reverse().find(([x,z])=>sq(x-p.x,z-p.z)>.013&&
     sq(x-p.x,z-p.z)<.89&&!obstacle(x,z,p.y,radius));
    if(back){
     const step=min(1,dt*3/Math.hypot(back[0]-p.x,back[1]-p.z));
     p.x=mix(p.x,back[0],step);p.z=mix(p.z,back[1],step);velocity.set(0,0)
    }
   }
  }
  if(!air&&secure()&&!obstacle(p.x,p.z,p.y,radius)){
   lastSafe.copy(p);
   if(controlled&&elapsed>lastTrail){
    const prev=rescue.at(-1);
    if(!prev||sq(prev[0]-p.x,prev[1]-p.z)>.052){
     rescue.push([p.x,p.z]);if(rescue.length>56)rescue.shift()
    }
    lastTrail=elapsed+.07
   }
  }
  if(!Number.isFinite(p.lengthSq())||p.y< -1.85||p.x-river(p.z)<4.1){
   p.copy(lastSafe);air=false;vy=0;velocity.set(0,0);route=[]
  }
  const pace=moved/max(dt,.0001);
  if(moving&&!rolling&&curl<.35){
   const desired=Math.atan2(wish.x,wish.y);
   fox.rotation.y+=wrap(desired-fox.rotation.y)*(1-Math.exp(-dt*(controlled?15:8)))
  }else if(!rolling&&!air&&restingSpot()&&surfaceId()!=='bed'&&!response){
   // Turn inward to settle on the narrow seat or desk, clear of the glass.
   const facing=surfaceId()==='sofa'?0:pi;
   fox.rotation.y+=wrap(facing-fox.rotation.y)*(1-Math.exp(-dt*4.8))
  }else if(sleeping){
   fox.rotation.y+=wrap(restYaw-fox.rotation.y)*(1-Math.exp(-dt*4.9))
  }else if(!controlled&&!rolling){
   let desired=inRoom(p.x,p.z)?-pi*.53:.18;
   if(watch>.12&&!response)desired=Math.atan2(train.position.x-p.x,train.position.z-p.z);
   if(response>0)desired=Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
   fox.rotation.y+=wrap(desired-fox.rotation.y)*(1-Math.exp(-dt*2.87))
  }
  runBlend=approach(runBlend,ease((pace-2.52)/1.84),10,dt);
  strideLength=mix(.89,1.31,runBlend);
  cycle+=moved*tau/strideLength;
  gait=approach(gait,air?0:sat(pace/.52),18,dt);
  flightPose=approach(flightPose,air?1:0,air?15:22,dt);
  if(rolling){rolling+=dt;if(rolling>=1.234){rolling=0;stance='stand'}}
 }
 // The original seated shape is the rest pose. Blend its joints into a
 // four-paw gait, a compact sleeping pose and a single grounded side roll.
 const rigMeshes=[];
 foxRig.traverse(node=>{if(node.isMesh)rigMeshes.push(node)});
 function groundedRoll(){
  fox.updateMatrixWorld(true);
  let low=Infinity;
  for(const m of rigMeshes){
   const a=m.geometry.attributes.position.array,e=m.matrixWorld.elements;
   for(let i=0;i<a.length;i+=15)low=min(low,e[1]*a[i]+e[5]*a[i+1]+e[9]*a[i+2]+e[13])
  }
  return p.y-low
 }
 // The seated haunch and paw share a mesh. Unfold the same rings into
 // thigh, forward knee, hock and pad. Keep an untouched seated rest pose.
 for(const leg of paws){
  const {node,rear,s}=leg,attr=node.geometry.attributes.position;
  const rest=attr.array.slice(),offset=new Float32Array(rest.length);
  const weights=new Float32Array(rest.length);
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2];
   if(rear){
    // Both rounded parts have identical tessellation, with the paw last.
    if(i>=rest.length/2){
     offset[i]=-s*.002;offset[i+1]=-.038;offset[i+2]=-.12;
     weights[i]=weights[i+1]=1;
    }else{
     const h=(y+.101)*cos(.21)+s*x*sin(.21);
     const u=sat(.5-h/.407),lower=ease((u-.4)/.39);
     const knee=ease((u-.18)/.37)-ease((u-.55)/.28);
     const hock=ease((u-.53)/.29)-ease((u-.82)/.18);
     const side=x*cos(.21)-s*(y+.101)*sin(.21);
     offset[i]=side*(1-.38*lower)+s*.011*lower-x;
     offset[i+1]=.592-.551*u-.347-y;
     offset[i+2]=z*(-.25-.36*lower)+.065*knee-.064*hock;
     weights[i]=ease((u-.17)/.74);
     weights[i+1]=ease((u-.38)/.56);
     weights[i+2]=knee*.38-hock*.22
    }
   }else{
    const pad=ease((-y-.025)/.251);
    offset[i+1]=.046*(1-pad);
    offset[i+2]=.002*pad;
    weights[i]=weights[i+1]=pad
   }
  }
  leg.pose={rest,offset,weights,attr}
 }
 function plant(leg,extension,reach,lift,bob){
  const {rest,offset,weights,attr}=leg.pose,out=attr.array;
  if(!extension&&!leg.extended)return;
  leg.extended=extension>0;
  for(let i=0;i<out.length;i+=3){
   const foot=weights[i+1];
   out[i]=rest[i]+extension*offset[i];
   out[i+1]=rest[i+1]+extension*(offset[i+1]+bob*(1-foot)+lift*foot);
   out[i+2]=rest[i+2]+extension*(offset[i+2]+reach*weights[i]+lift*weights[i+2])
  }
  attr.needsUpdate=true
 }
 function animate(dt){
  const t=elapsed;
  if(t>=nextBlink){blink=.201;nextBlink=t+random(2.4,6.8)}
  if(t>=nextEar){twitch=.42;twitchSide=Math.random()<.5?-1:1;nextEar=t+random(2.7,8)}
  if(t>=nextWag){wag=random(.87,1.88);nextWag=t+random(3,7)}
  blink=max(0,blink-dt);twitch=max(0,twitch-dt);wag=max(0,wag-dt);
  const reply=ease(response/.63)*ease((2.7-response)/.38);
  const tuckRoll=rolling?ease(rolling/.27)*ease((1.234-rolling)/.32):0;
  curl=approach(curl,sleeping?1:0,sleeping?4.8:8.5,dt);
  sitting=approach(sitting,stance==='sit'||stance==='respond'||sleeping?1:0,air?16:gait>.05?12:7.1,dt);
  const folded=max(curl,tuckRoll),stand=(1-sitting)*(1-tuckRoll);
  const breath=.012*sin(t*2.32)+.004*sin(t*3.61),hop=air?clamp(vy/5,-1,1):0;
  const extension=stand<.01?0:ease(stand)*(1-flightPose);
  const spring=gait*(.023+.029*runBlend)*sin(cycle)**2-.048*sin(landing/.235*pi);
  const sway=.033*sin(cycle)*gait;
  const rotation=rolling?tau*ease((rolling-.108)/1.008):0;
  foxRig.position.set(.326*sin(rotation),0,0);foxRig.rotation.set(0,0,rotation);
  torso.position.set(0,.343+.098*stand+.052*extension+spring+breath,-.065*stand-.079*folded);
  torso.rotation.set(stand*.997+.474*extension+.41*folded-hop*.17,0,sway);
  torso.scale.set(1-.076*stand,1+.36*stand+breath-.09*folded,1+.085*folded);
  for(const leg of paws){
   const {s,rear,node}=leg;
   // Diagonal pairs. During support the pad travels back one unit per
   // unit of ground covered. Only the returning paw clears the ground.
   const phase=(cycle/tau+((s>0)===rear ? .5 : 0)+(rear?.036*(1-runBlend):0))%1;
   const contact=.445/strideLength,swing=sat((phase-contact)/(1-contact));
   // Match ground speed at toe-off and touch-down, limiting overshoot
   // where the front and rear paws pass each other at running speed.
   const turn=swing*(1-swing)*(1-2*swing)**7;
   const reach=gait*(phase<=contact ? .2225-strideLength*phase :
    .445*(ease(swing)-.5)-(strideLength-.445)*turn);
   const lift=(.099+.057*runBlend)*sin(pi*swing)**2*gait;
   plant(leg,extension,reach,lift,spring+breath);
   node.position.set(s*(rear?.229-.065*stand+.018*extension:.144)*(1-.29*folded),
     (rear?.313+.034*stand:.417)+spring*.28*(1-extension)+.028*folded,
     (rear?-.02-.256*stand-.08*extension:.192+.048*stand)-folded*.098);
   node.rotation.x=(rear?.14:0)*(stand-extension)+(rear?.62:-.46)*max(flightPose,folded);
   node.scale.set(1-.12*stand,1-.22*folded,1-.22*folded)
  }
  scarf.position.set(-.055*folded,.492+.056*stand+spring+breath-.135*folded,.028+.168*stand+.035*folded);
  scarf.rotation.set(.48*stand+.11*folded+.076*sin(cycle-.46)*gait-.14*hop,0,sway*1.9+.034*sin(t*2.25));
  scarf.scale.y=1-.37*folded;
  head.position.set(-.154*folded,.827-.105*stand+breath+spring+.031*reply-.462*folded,.307*stand+.206*folded);
  let gaze=0;
  if(!controlled&&(response||watch>.02)){
   const target=response?camera.position:train.position;
   gaze=clamp(wrap(Math.atan2(target.x-p.x,target.z-p.z)-fox.rotation.y),-.81,.81)*(response?reply:watch)
  }
  head.rotation.set(.034*sin(t*1.41)-.245*reply-.117*hop+.2*folded,
    gaze+.12*sin(t*.73)*(1-stand)*(1-folded)-.051*sin(cycle)*gait+.53*folded,
    .047*sin(t*1.5)+.204*reply-sway-.185*folded);
  const lid=1-.92*max(curl,sin(pi*blink/.201)**2,tuckRoll);
  for(const m of foxEyes)m.scale.y=lid;
  for(const {node,s} of foxEars){
   const flick=s===twitchSide?.32*sin(twitch*17)*sin(pi*twitch/.42):0;
   node.rotation.set(-.91*folded-.18*gait+.092*sin(cycle-.46)*gait+flick-.21*abs(hop),0,
     s*(flick-.33*folded+.12*reply))
  }
  const swish=(.105+.27*max(reply,sin(pi*sat(wag))))*sin(t*3.94)+.078*sin(t*1.58);
  const perch=surfaceId();
  tailTuck=approach(tailTuck,!air&&(perch==='desk'||perch==='sofa')?1:0,7,dt);
  const trail=2.061+.209*sin(cycle-.68)*gait+.091*sin(t*2);
  const desired=mix(mix(swish,mix(trail,3.37+.066*sin(t*2),tailTuck),stand),-.811+.043*sin(t*2),folded);
  tailSpeed=(tailSpeed+(desired-tailYaw)*126*dt)*Math.exp(-dt*12);
  tailYaw+=tailSpeed*dt;
  tail.position.set(.13-.13*stand,.18+.189*stand+.117*extension+.08*folded+spring,-.146-(.171-.215*tailTuck)*stand);
  tail.rotation.set(.11*hop,tailYaw,.078*sin(t*2.6)*stand+.16*gait*sin(cycle-.5)-.37*folded,'YXZ');
  tail.scale.setScalar(1-.195*folded-(.088+.263*tailTuck)*stand);
  if(rolling)foxRig.position.y=groundedRoll()*tuckRoll;
  const shadeY=support(p.x,p.z,p.y);
  foxShadow.position.set(p.x,shadeY+.008,p.z);
  foxShadow.material.opacity=.69/(1+max(0,p.y-shadeY)*2.4);
  foxShadow.rotation.z=fox.rotation.y;
  foxShadow.scale.set(1-.22*stand,1+.26*stand,1)
 }
 // A swept camera boom shortens under the roof and lifts above obstacles.
 const aim=new V(),dir=new V(),probe=new V(),tag=new V(),focus=new V();
 let boom=3.75,tilt=.34,groundY=p.y;
 function clearance(angle,length){
  dir.set(cos(angle)*sin(yaw),sin(angle),cos(angle)*cos(yaw));
  for(let d=.12;d<length+.08;d+=.083){
   probe.copy(aim).addScaledVector(dir,d);
   const {x,y,z}=probe;
   if(hits(x,z,y,.108,true)||y<baseHeight(x,z)+.12||
    y<3.96&&abs(z-railZ(x))<1.66&&hazard(x,5.62))return max(.12,d-.097)
  }
  return length
 }
 function defaultOrbit(){
  yaw=fox.rotation.y+pi;pitch=.345;distance=3.75
 }
 function portrait(){
  const {x,y,z}=p;
  if(inRoom(x,z))return pose([x+(x>11?-2.1:2.1),min(3,y+1.19),-2.65],[x,y+.57,z],54);
  return pose([x+1.33,y+1.108,z+2.597],[x+.079,y+.558,z+.011],44)
 }
 function driveView(dt){
  if(!saved){
   if(portraitLock&&cameraMode===3&&!flight){
    const a=portrait(),inside=inRoom(p.x,p.z);
    if(inCabin===inside){
     for(let i=0;i<3;i++)state[i]=approach(state[i],a[i],7,dt)
    }else if(inside&&p.x>7.03||!inside&&p.x<6.14){
     inCabin=inside;state=a;eyeValid=false
    }
   }
   return false
  }
  blend=clamp(blend+dt*(controlled?.83:-1.1),0,1);
  if(!controlled&&!blend){
   state=saved.pose;inCabin=saved.inside;mark(saved.mode);
   eye.copy(saved.eye);eyeValid=true;saved=null;lastView=performance.now();return false
  }
  groundY=approach(groundY,p.y,air?8:14,dt);
  aim.set(p.x,groundY+.569-.184*curl,p.z);
  let targetPitch=pitch,best=0;
  for(let a=pitch;a<1.56;a+=.106){
   const space=clearance(a,2.18);
   const score=space-(a-pitch)*.37;
   if(score>best){targetPitch=a;best=score}
   if(space>=2.07)break
  }
  tilt=approach(tilt,targetPitch,targetPitch>tilt?17:7,dt);
  if(clearance(tilt,1.15)<1.06)tilt=targetPitch;
  const cap=clearance(tilt,distance);
  boom=min(cap,approach(boom,cap,5,dt));
  const k=ease(blend);
  focus.set(saved.pose[0],saved.pose[1],saved.pose[2]).lerp(aim,k);
  if(k<1){
   const a=saved.pose[3]+wrap(yaw-saved.pose[3])*k,b=mix(saved.pose[4],tilt,k);
   dir.set(cos(b)*sin(a),sin(b),cos(b)*cos(a))
  }
  const len=mix(Math.exp(saved.pose[5]),boom,k);
  eye.copy(focus).addScaledVector(dir,len);
  camera.position.copy(eye);camera.lookAt(focus);
  const close=25*ease((2.77-boom)/1.43)+14*ease((1.68-boom)/.68)+10*ease((tilt-.79)/.54);
  camera.fov=mix(saved.pose[6],min(108,(gameView.width<gameView.height?74:57)+close),k);
  camera.updateProjectionMatrix();sky.position.copy(eye);
  viewAxis.copy(dir).negate();sightClearance(viewAxis,len);lastView=performance.now();
  return true
 }
 const toolsBar=document.getElementById('actions'),header=toolsBar.parentElement;
 const viewTabs=document.querySelector('#ui nav');
 function overlay(){
  if(saved||elapsed>=showUntil){enter.hidden=true;return}
  camera.updateMatrixWorld();fox.updateMatrixWorld(true);
  tag.copy(p);tag.y+=1.39-.48*curl;tag.project(camera);
  enter.hidden=abs(tag.x)>.985||abs(tag.y)>1.23||abs(tag.z)>1;
  if(!enter.hidden){
   let x=clamp((tag.x+1)*gameView.width*.5,25,gameView.width-25);
   let y=clamp((1-tag.y)*gameView.height*.5-29,28,gameView.height-29);
   if(gameView.phone){
    // Use layout offsets, not screen-space rectangles, in the rotated HUD.
    const left=header.offsetLeft;
    x=clamp(x,left+22,left+header.offsetWidth-22);
    const overTools=x+24>left+toolsBar.offsetLeft;
    const overLogo=x-24<left+header.firstElementChild.offsetWidth;
    const clearTop=header.offsetTop+(overTools||overLogo?header.offsetHeight+25:22);
    y=clamp(y,clearTop,viewTabs.offsetTop-30)
   }
   enter.style.left=x+'px';enter.style.top=y+'px'
  }
 }
 function clearInput(){
  keys.clear();boost=false;stickAxis.set(0,0);
  stick.firstElementChild.style.transform='';run.setAttribute('aria-pressed','false')
 }
 function begin(){
  if(saved||elapsed>=showUntil)return;
  saved={pose:state.slice(),eye:camera.position.clone(),inside:inCabin,mode:cameraMode};
  crossing++;starFX?.release();flight=follow=lastTap=tap=null;clearTimeout(pendingTap);wheelMotion=0;
  portraitLock=false;points.clear();controlled=true;rowControls(true);
  defaultOrbit();tilt=pitch;boom=distance;groundY=p.y;showUntil=response=0;
  clearTimeout(toastTimer);document.getElementById('toast').style.opacity=0;
  sleeping=false;route=[];intent='player';rescue.length=0;velocity.set(0,0);
  enter.hidden=true
 }
 function rowControls(on){
  document.body.classList.toggle('piloting',on);ui.hidden=!on;clearInput()
 }
 function leave(){
  if(!controlled)return;
  clearInput();exitPending=true;
  if(air||rolling||onLine(p.x,p.z)){
   if(onLine(p.x,p.z))crossSide=p.z>=railZ(p.x)?1:-1;
   return
  }
  exitPending=controlled=false;velocity.set(0,0);
  idleUntil=elapsed+random(4,8);intent='idle';rowControls(false)
 }
 function drag(dx,dy,from,to){
  if(points.size===2){
   const other=[...points.values()].find(a=>a!==from);
   zoomBy(Math.log(max(2,from.distanceTo(other))/max(2,to.distanceTo(other))))
  }else{
   yaw-=dx*3.25/gameView.height;pitch=clamp(pitch+dy*3.25/gameView.height,-.145,1.42)
  }
 }
 function zoomBy(n){distance=clamp(distance*Math.exp(n),2.07,6.18)}
 enter.onclick=begin;exit.onclick=leave;
 // Secondary touches do not generate a click while the left thumb is held.
 function action(button,fn){
  let touchAt=-Infinity;
  button.onpointerdown=e=>{
   if(e.pointerType==='touch'&&!button.disabled){
    touchAt=e.timeStamp;e.preventDefault();fn()
   }
  };
  button.onclick=e=>{if(e.detail===0||e.timeStamp-touchAt>720)fn()}
 }
 action(spin,roll);action(nap,tuck);
 action(document.getElementById('foxJump'),jump);
 action(run,()=>{boost=!boost;run.setAttribute('aria-pressed',String(boost))});
 let finger=null;
 function releaseStick(){
  if(finger!==null&&stick.hasPointerCapture(finger))stick.releasePointerCapture(finger);
  finger=null;stickAxis.set(0,0);stick.firstElementChild.style.transform=''
 }
 function steer(e){
  if(finger!==e.pointerId)return;
  const box=stick.getBoundingClientRect(),r=box.width*.321;
  const dx=e.clientX-box.left-box.width*.5,dy=e.clientY-box.top-box.height*.5;
  if(gameView.rotated)stickAxis.set(dy/r,-dx/r);
  else stickAxis.set(dx/r,dy/r);
  stickAxis.clampLength(0,1);
  stick.firstElementChild.style.transform='translate('+r*stickAxis.x+'px,'+r*stickAxis.y+'px)'
 }
 stick.onpointerdown=e=>{
  if(finger!==null)return;
  finger=e.pointerId;stick.setPointerCapture(finger);steer(e)
 };
 stick.onpointermove=steer;
 stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
  if(e.pointerId===finger){finger=null;stickAxis.set(0,0);stick.firstElementChild.style.transform=''}
 };
 window.addEventListener('blur',clearInput);
 window.addEventListener('keydown',e=>{
  if(!controlled||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='Escape'){leave();return}
  if(!/^(Key[WASD]|ShiftLeft|ShiftRight|Space)$/.test(e.code))return;
  e.preventDefault();if(e.repeat||exitPending)return;
  if(e.code==='Space')jump();else keys.add(e.code)
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 function tick(dt){
  response=max(0,response-dt);landing=max(0,landing-dt);
  watch=approach(watch,!controlled&&train.visible&&!sleeping&&!response?ease((17-abs(train.position.x-p.x))/5):0,4,dt);
  motion(dt);animate(dt);
  if(exitPending)leave();
  if(controlled){
   nap.setAttribute('aria-pressed',String(sleeping));
   spin.disabled=air||!!rolling||sleeping||curl>.045;
   nap.disabled=air||!!rolling
  }
 }
 return {releaseStick,tick,driveView,overlay,react,drag,zoomBy,portrait,defaultOrbit,
  observe(i){portraitLock=i===3;showUntil=0},
  unpin(){portraitLock=false},
  get inside(){return inRoom(p.x,p.z)},
  get active(){return controlled},
  get footfall(){return !air&&!rolling&&gait>.28?Math.floor(cycle/pi):null},
  get transitioning(){return !!saved},
  get status(){return {controlled,stance,action:intent,surface:surfaceId(),yaw,watch,air,rolling,curl,door,blocked}}
 }
})();
