'use strict';
const icons={
 reset:'<path d="M4 10a8.2 8.2 0 1 1 1.8 7M4 4v6h6"/><circle cx="12" cy="12" r="2"/>',
 hill:'<path d="M1.5 17Q6 14 9 8.5q3 4.5 6.5 6.4M12 12l3-4 3.7 4.7 1.5-.4 2.3 3.2M2 20q9-4 20-2M9 22q3-2 9-2"/><circle cx="6.4" cy="5.8" r="2.2"/>',
 stop:'<path d="M1 10 9 3l8 7M3.5 9v10m11-10v10M11 5h6l5 5H15M7 19v-6h4v6M20 10v9M2 19h20M5 22h14"/><circle cx="9" cy="8.6" r="1.35"/>',
 cup:'<path d="M5.5 18V7Q5.5 3 12 3t6.5 4v11q-6.5 2-13 0ZM6 8h12m-12 5h12m-6-5v5M8 19l-3 3m11-3 3 3M10 5.6h4"/><path stroke-width="2.2" d="M8.6 15.8h.2m6.4 0h.2"/>',
 paw:'<path d="M4 12Q2 8 3 3q4 1 6 4 3-1 6 0 2-3 6-4 1 5-1 9l2 3q-5 .8-8 5.1c-1 1.4-3 1.4-4 0Q7 16 2 15ZM3 13q5-.3 8 4m10-4q-5-.3-8 4"/><path stroke-width="2" d="M8.2 11h.1m7.4 0h.1M11 18.4h2"/>',
 moon:'<path d="M20.8 14a9 9 0 01-11-11A9 9 0 1020.8 14zM17 3v6m-3-3h6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 photo:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1z"/><circle cx="12" cy="13" r="4"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 hide:'<path d="M3 3l18 18M5 6.5Q3 8 1 12q7 11 16 6M9 5q9-2 14 7l-3 4M9 9a4 4 0 005 6"/>',
 eye:'<path d="M1 12q11-15 22 0Q12 27 1 12z"/><circle cx="12" cy="12" r="4"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24">'+icons[k]+'</svg>';
let toastTimer;
function toast(t){let el=document.querySelector('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.opacity=0,3200)}
function button(k,label,fn,tab=false){
 const b=document.createElement('button');b.innerHTML=svg(k)+(tab?label:'');b.id=k;b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;
 document.querySelector(tab?'nav':'aside').append(b);return b
}
let darkMode=false,elapsed=0,trainOffset=0;
let weatherFX=null,ambientFX=null,starFX=null,foxLife=null,foxChirp=null;
button('reset','复位到当前视角 (R)',()=>visit(cameraMode));
const modeBtn=button('moon','等夜色降临',()=>{
 darkMode=!darkMode;
 modeBtn.innerHTML=svg(darkMode?'sun':'moon');modeBtn.title=darkMode?'回到黄昏':'等夜色降临';modeBtn.setAttribute('aria-label',modeBtn.title)
});
button('photo','拍一张明信片',()=>{
 draw();renderer.domElement.toBlob(b=>{
 if(!b)return;
 const a=document.createElement('a');a.download='留灯站 · '+(darkMode?'星夜':'黄昏')+' '+Date.now()+'.png';a.href=URL.createObjectURL(b);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
});
if(gameView.phone){
 const root=document.documentElement,orientation=screen.orientation;
 const active=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const full=button('full','全屏',toggleFullscreen);
 const expand=full.innerHTML,shrink='<svg viewBox="0 0 24 24"><path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/></svg>';
 const fallback='浏览器不支持全屏，已保持横向布局。';
 let wasFull=false,requestedLock=false;
 function changed(){
  const on=!!active();
  requestLayout();
  if(wasFull===on)return;
  wasFull=on;
  full.innerHTML=on?shrink:expand;
  full.title=on?'退出全屏':'全屏';full.setAttribute('aria-label',full.title);
  if(!on){
   if(requestedLock)try{orientation.unlock?.()}catch{}
   requestedLock=false;return
  }
  const failed=()=>{if(active())toast('无法锁定屏幕方向，已保持横向布局。')};
  if(!orientation?.lock){failed();return}
  try{
   requestedLock=true;
   Promise.resolve(orientation.lock('landscape')).catch(failed)
  }catch{failed()}
 }
 async function toggleFullscreen(){
  const exiting=!!active();
  try{
   if(exiting){
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    await exit.call(document)
   }else if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen();
   else{toast(fallback);return}
   changed()
  }catch{toast(exiting?'请使用浏览器的退出全屏按钮。':'浏览器未允许全屏，已保持横向布局。')}
 }
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,changed)
}else if(document.fullscreenEnabled)button('full','全屏',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());
function quiet(){closeStationTray?.();document.body.classList.toggle('quiet');document.querySelector('#ui').inert=document.body.classList.contains('quiet')}
button('hide','隐藏界面 (H)',quiet);
let restore=document.querySelector('#restore');restore.innerHTML=svg('eye');restore.onclick=quiet;
let cameraMode=0,flight=null,follow=null,wheelMotion=0,inCabin=false;
let pendingTap=0;
function pose(p,t,fov){
 let v=new V(...p).sub(new V(...t));
 return [...t,Math.atan2(v.x,v.z),Math.asin(v.y/v.length()),Math.log(v.length()),fov]
}
function preset(i){
 let tall=gameView.width/gameView.height<1;
 return [
 tall?pose([8,6,23],[-1,3,0],65):pose([10,5.05,19],[-3.5,3.1,0],45),
 pose([6.39,1.704,2.667],[-5.32,1.85,2.09],62),
 pose([7.139,2.279,-2.86],[11.307,1.81,-2.235],74),
 foxLife?.portrait()||pose([2.46,1.12,3.924],[1.209,.57,1.338],44)
 ][i]
}
let state=preset(0);
const tabs=[['hill','远眺'],['stop','站台'],['cup','车厢'],['paw','小满']].map(([k,label],i)=>button(k,label,()=>visit(i),true));
function mark(i){cameraMode=i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j))}
function orbitPosition(s,out){
 const [x,y,z,a,b,l]=s,r=Math.exp(l);
 return out.set(x+r*cos(b)*sin(a),y+r*sin(b),z+r*cos(b)*cos(a))
}
function fly(to,duration){
 const from=state.slice();
 to[3]=from[3]+Math.atan2(sin(to[3]-from[3]),cos(to[3]-from[3]));
 // Only lift an outdoor transition when its original arc would cross a solid shell.
 let lift=0;
 if(!inCabin){
  const p=new V();
  for(let j=1;j<40;j++){
   const k=j/40;
   orbitPosition(from.map((v,i)=>mix(v,to[i],k)),p);
   for(const [x0,x1,y0,y1,z0,z1] of walls){
    if(p.x>x0-.14&&p.x<x1+.14&&p.z>z0-.14&&p.z<z1+.14){
     let top=y1;
     if(x0===-4.99)top=6.36-.49*abs(p.x+.25);
     if(p.y>y0&&p.y<top)lift=max(lift,min(8,(top+.19-p.y)/sin(pi*k)))
    }
   }
  }
 }
 flight={to,from,lift,start:performance.now(),duration}
}
let crossing=0;
function visit(i){
 if(foxLife?.transitioning){foxLife.defaultOrbit();return}
 starFX?.release();
 clearTimeout(pendingTap);follow=null;wheelMotion=0;
 const toCabin=i===2||i===3&&!!foxLife?.inside;
 const cabin=toCabin||inCabin;
 const id=++crossing;
 mark(i);
 if(cabin){
 surface.animate([{opacity:1},{opacity:0,offset:.4},{opacity:0,offset:.53},{opacity:1}],{duration:810});
 setTimeout(()=>{if(id===crossing){state=preset(i);flight=null;inCabin=toCabin;eyeValid=false}},353);
 }else fly(preset(i),1550);
 foxLife?.observe(i)
}
mark(0);
let lastRatio=0;
function resize(){
 let w=gameView.width,h=gameView.height;
 if(lastRatio&&lastRatio!==w/h)starFX?.release();
 if(lastRatio&&lastRatio<1!==w/h<1&&cameraMode>=0&&!foxLife?.transitioning){
  flight=null;follow=null;wheelMotion=0;eyeValid=false;inCabin=cameraMode===2||cameraMode===3&&!!foxLife?.inside;state=preset(cameraMode)
 }
 lastRatio=w/h;camera.aspect=lastRatio;camera.updateProjectionMatrix();
 renderer.setPixelRatio(min(devicePixelRatio,2,sqrt(2900000/(w*h))));
 renderer.setSize(w,h,false)
}
let layoutFrame=0;
function requestLayout(){
 if(layoutFrame)return;
 layoutFrame=requestAnimationFrame(()=>{
  layoutFrame=0;
  const {rotated,width,height}=gameView;
  gameView.measure();
  if(rotated!==gameView.rotated||width!==gameView.width||height!==gameView.height){
   points.clear();tap=lastTap=null;clearTimeout(pendingTap);foxLife?.releaseStick();
   resize()
  }
 })
}
if(gameView.phone){
 for(const name of ['resize','orientationchange','pageshow'])window.addEventListener(name,requestLayout);
 window.visualViewport?.addEventListener('resize',requestLayout);
 window.visualViewport?.addEventListener('scroll',requestLayout);
 screen.orientation?.addEventListener?.('change',requestLayout);
 gameView.measure()
}else window.addEventListener('resize',()=>{gameView.measure();resize()});
resize();
// Solid shells are separate from foliage. Sweep in substeps even on fast wheel or touch moves.
const eye=new V(),goal=new V(),stepEye=new V(),viewAxis=new V(),followPoint=new V();
let eyeValid=false,lastView=performance.now();
const clamp=(v,a,b)=>min(b,max(a,v));
const walls=[
 [-4.99,4.49,-.88,3.56,-6.05,-.39],       // station
 [-5.58,5.08,2.77,3.58,-.94,2.16],         // porch
 [6.14,17.46,.23,3.91,-4.67,-.59]          // sleeper exterior
];
function outsideBox(p,x0,x1,y0,y1,z0,z1){
 if(p.x<=x0||p.x>=x1||p.y<=y0||p.y>=y1||p.z<=z0||p.z>=z1)return;
 const a=min(p.x-x0,x1-p.x),b=min(p.y-y0,y1-p.y),c=min(p.z-z0,z1-p.z);
 if(a<=b&&a<=c)p.x=p.x-x0<x1-p.x?x0:x1;
 else if(b<=c)p.y=p.y-y0<y1-p.y?y0:y1;
 else p.z=p.z-z0<z1-p.z?z0:z1
}
function solidEye(p){
 if(inCabin){
  p.x=clamp(p.x,6.75,16.85);p.y=clamp(p.y,.91,3.12);p.z=clamp(p.z,-4.14,-1.13);
  return
 }
 if(p.x>-12&&p.x<18&&p.z>-4.6&&p.z<3.31)p.y=max(.19,p.y);
 if(p.y<6.4&&p.x>-6&&p.x<18&&p.z>-7&&p.z<2.4){
  for(const b of walls)outsideBox(p,...b);
  if(p.x>-5.67&&p.x<5.17&&p.z>-6.86&&p.z<.19&&p.y>=3.45){
   const gap=6.32-.49*abs(p.x+.25)-p.y;
   if(gap>0){
    if(min(p.z+6.86,.19-p.z)<gap)p.z=p.z< -3.335?-6.86:.19;
    else p.y+=gap
   }
  }
  for(let x of [-4.71,4.2])outsideBox(p,x-.236,x+.236,-.1,3.14,1.31,1.79)
 }
 const stems=stemCells.get(treeCell(p.x,p.z));
 if(stems)for(let s of stems){
  if(p.y<s.y||p.y>s.y+s.h+.12)continue;
  const dx=p.x-s.x,dz=p.z-s.z,r=s.r+.168,d=Math.hypot(dx,dz);
  if(d<r){p.x=s.x+(d?dx/d:1)*r;p.z=s.z+(d?dz/d:0)*r}
 }
}
const trial=new V();
function placeEye(radial){
 if(!eyeValid){eye.copy(goal);solidEye(eye);eyeValid=true}
 else{
  stepEye.subVectors(goal,eye);
  const n=Math.ceil(stepEye.length()/.125);
  if(n>0){
   stepEye.multiplyScalar(1/n);
   for(let i=0;i<n;i++){
    trial.copy(eye).add(stepEye);
    const x=trial.x,y=trial.y,z=trial.z;
    solidEye(trial);
    if(radial&&(trial.x!==x||trial.y!==y||trial.z!==z))break;
    eye.copy(trial)
   }
  }
 }
 const contact=eye.distanceToSquared(goal)>.000001;
 eye.y=max(eye.y,land(eye.x,eye.z)+.23,-1.69);
 camera.position.copy(eye);
 return contact
}
// Closest point on the finite observation ray in each nearby crown's ellipsoid.
// This only weights a narrow cone; depth and the final mask are per fragment.
function sightClearance(axis,len){
 const nearby=crownCells.get(treeCell(eye.x,eye.z));
 let amount=0;
 if(nearby)for(const c of nearby){
  const x=c.x-eye.x,y=c.y-eye.y,z=c.z-eye.z;
  const a=1/(c.r*c.r),b=1/(c.h*c.h);
  const t=clamp(((x*axis.x+z*axis.z)*a+y*axis.y*b)/((1-axis.y*axis.y)*a+axis.y*axis.y*b),0,min(8.6,len));
  const miss=((x-t*axis.x)**2+(z-t*axis.z)**2)*a+(y-t*axis.y)**2*b;
  amount=max(amount,ease((1.15-miss)/.85)*ease((8.6-t)/3.8))
 }
 shared.sight.value.set(axis.x,axis.y,axis.z,amount);
 shared.focusDepth.value=len
}
function moveCamera(){
 const now=performance.now(),dt=min(.1,(now-lastView)*.001);lastView=now;
 if(abs(wheelMotion)>.0001){
  const dl=wheelMotion*(1-Math.exp(-dt*16));zoom(dl);wheelMotion-=dl
 }
 if(follow){
  followPoint.copy(follow.local).applyQuaternion(train.quaternion).add(train.position);
  if(!train.visible||followPoint.distanceTo(follow.prev)>6)follow=null;
  else{
   const dest=flight?flight.to:state;
   dest[0]=followPoint.x;dest[1]=followPoint.y;dest[2]=followPoint.z;follow.prev.copy(followPoint)
  }
 }
 let lift=0;
 if(flight){
  let k=ease((now-flight.start)/flight.duration);
  lift=flight.lift*sin(k*pi);
  state=flight.from.map((v,i)=>mix(v,flight.to[i],k));
  if(k===1)flight=null
 }
 let [x,y,z,a,b,l,f]=state;
 orbitPosition(state,goal);goal.y+=lift;
 const contact=placeEye(!flight&&abs(wheelMotion)>.0001);
 viewAxis.set(x,y,z).sub(eye);
 let len=viewAxis.length();
 if(len<.075){
  viewAxis.set(-cos(b)*sin(a),-sin(b),-cos(b)*cos(a));
  len=.075;state[0]=x=eye.x+viewAxis.x*len;state[1]=y=eye.y+viewAxis.y*len;state[2]=z=eye.z+viewAxis.z*len
 }else viewAxis.multiplyScalar(1/len);
 if(!flight&&contact){
  state[3]=Math.atan2(-viewAxis.x,-viewAxis.z);
  state[4]=Math.asin(clamp(-viewAxis.y,-1,1));state[5]=Math.log(len)
 }
 camera.lookAt(x,y,z);
 sightClearance(viewAxis,len);
 camera.fov=f;camera.updateProjectionMatrix();sky.position.copy(eye)
}
const surface=renderer.domElement,points=new Map(),ray=new T.Raycaster();
let tap,lastTap;
function pan(dx,dy){
 follow=null;
 let s=2*Math.exp(state[5])*Math.tan(state[6]*pi/360)/gameView.height;
 let p=new V(-dx*s,dy*s,0).applyQuaternion(camera.quaternion);
 state[0]=max(-57,min(47,state[0]+p.x));state[1]=max(0,min(24,state[1]+p.y));state[2]=max(-48,min(48,state[2]+p.z))
}
function zoom(delta){state[5]=max(-.94,min(4.25,state[5]+delta))}
surface.oncontextmenu=e=>e.preventDefault();
surface.onpointerdown=e=>{
 surface.setPointerCapture(e.pointerId);flight=null;wheelMotion=0;
 if(points.size||e.button!==0){lastTap=null;clearTimeout(pendingTap)}
 const {x,y}=gameView.point(e);
 points.set(e.pointerId,new T.Vector2(x,y));tap=points.size===1?{x,y}:null
};
surface.onpointermove=e=>{
 let p=points.get(e.pointerId);if(!p)return;
 const {x,y}=gameView.point(e);
 let q=new T.Vector2(x,y),dx=q.x-p.x,dy=q.y-p.y;
 if(tap&&Math.hypot(tap.x-q.x,tap.y-q.y)>5){tap=null;lastTap=null;clearTimeout(pendingTap)}
 if(foxLife?.transitioning){
  if(foxLife.active)foxLife.drag(dx,dy,p,q);
  points.set(e.pointerId,q);return
 }
 if(!tap)foxLife?.unpin();
 if(points.size===2){
 let other=[...points.values()].find(x=>x!==p);
 zoom(Math.log(max(2,p.distanceTo(other))/max(2,q.distanceTo(other))));pan(dx/2,dy/2)
 }else if(e.buttons===2||e.buttons===4||e.shiftKey)pan(dx,dy);
 else{
 state[3]-=dx*3.25/gameView.height;state[4]=max(-1.35,min(1.544,state[4]+dy*3.25/gameView.height))
 }
 points.set(e.pointerId,q)
};
surface.onpointercancel=e=>{points.delete(e.pointerId);tap=null};
function pickScene(px,py){
 ray.setFromCamera({x:px/gameView.width*2-1,y:1-py/gameView.height*2},camera);
 const hits=ray.intersectObjects(scene.children.filter(c=>c.visible&&(c===fox||c===train||c.material===mat||c===cabinMesh)),true);
 for(const hit of hits){
  if(!hit.face||hit.object.material!==mat)continue;
  const mode=hit.object.geometry.attributes.mode.getX(hit.face.a);
  if(mode>=6&&mode<=7){
   if(hit.distance<3.6||hit.distance<8.6&&shared.sight.value.w>.36&&
    hit.distance<shared.focusDepth.value&&ray.ray.direction.dot(viewAxis)>.94)continue
  }
  return hit
 }
}
function belongs(o,group){
 while(o){if(o===group)return true;o=o.parent}
 return false
}
function focusHit(hit){
 const target=hit.point.clone(),moving=belongs(hit.object,train),pet=belongs(hit.object,fox);
 if(moving&&train.visible){
  if(hit.anchor)target.copy(hit.anchor).applyQuaternion(train.quaternion).add(train.position);
  follow={local:target.clone().sub(train.position).applyQuaternion(train.quaternion.clone().invert()),prev:target.clone()}
 }else follow=null;
 const delta=camera.position.clone().sub(target),range=delta.length();
 const radius=clamp(range*.72,pet?.72:1,pet?2.1:moving?6.7:4.6);
 const to=pose(delta.normalize().multiplyScalar(radius).add(target).toArray(),target.toArray(),state[6]);
 fly(to,880)
}
function activate(hit){
 const {x,y,z}=hit.point;
 if(hit.object.userData.schedule){starFX.openPaper();return}
 if(belongs(hit.object,fox)){
  foxLife?.react(belongs(hit.object,head))
 }else if(Math.hypot(x+4.33,z-1.98)<.38&&y>.42)toast('给晚归的你　·　今天就走到这里吧。');
 else if(hit.object===cabinMesh&&cameraMode!==2)visit(2);
 else if(abs(x+.25)<1.5&&z>1.95&&z<2.23&&y>2.44&&y<3.54){
  trainOffset=9-elapsed;follow=null;toast('山那边，一列慢车正向这里驶来。')
 }
}
surface.onpointerup=e=>{
 points.delete(e.pointerId);
 if(foxLife?.transitioning||!tap||e.button!==0)return;
 tap=null;
 const {x,y}=gameView.point(e);
 if(lastTap&&e.timeStamp-lastTap.time<335&&Math.hypot(lastTap.x-x,lastTap.y-y)<19){
  clearTimeout(pendingTap);
  const hit=lastTap.hit||pickScene(x,y);
  lastTap=null;if(hit){foxLife?.unpin();focusHit(hit)}return
 }
 const hit=pickScene(x,y);
 if(hit?.object.userData.schedule){lastTap=null;clearTimeout(pendingTap);activate(hit);return}
 if(hit&&belongs(hit.object,train))hit.anchor=hit.point.clone().sub(train.position).applyQuaternion(train.quaternion.clone().invert());
 lastTap={x,y,time:e.timeStamp,hit};
 clearTimeout(pendingTap);
 if(hit)pendingTap=setTimeout(()=>activate(hit),340)
};
surface.addEventListener('wheel',e=>{
 e.preventDefault();flight=null;clearTimeout(pendingTap);lastTap=null;
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?gameView.height:1);
 if(foxLife?.transitioning){foxLife.zoomBy(clamp(pixels*.00125,-.38,.38));return}
 foxLife?.unpin();wheelMotion+=clamp(pixels*.00125,-.38,.38)
},{passive:false});
window.addEventListener('keydown',e=>{
 if(document.getElementById('schedule').open)return;
 if(e.key.toLowerCase()==='h')quiet();
 if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey)visit(cameraMode);
 if(e.key==='Escape'&&document.body.classList.contains('quiet'))quiet();
 if(!foxLife?.transitioning&&/^[1-4]$/.test(e.key))visit(Number(e.key)-1)
});
// Coal smoke, rising steam and drifting seeds.
function vapor(x,y,z,n,spread,h,speed,tone){
 const group=[];
 for(let i=0;i<n;i++){
 let o=glow(x,y,z,spread,.12,tone);group.push(o)
 }
 return ()=>{
 group.forEach((o,i)=>{
 let a=(elapsed*speed+i/n)%1;
 o.position.set(x+spread*(a*a*1.16+.11*sin(a*7+elapsed)),y+a*h,z+spread*.124*sin(a*8+elapsed));
 o.scale.setScalar(spread*(.41+1.46*a));o.material.opacity=.255*sin(pi*a)
 })
 }
}
const steam=vapor(10.736,1.733,-1.59,12,.128,.59,.37,0xffefda),smoke=vapor(2.37,6.3,-4.88,17,1.64,4.5,.073,0xffddc0);
const motes=new T.BufferGeometry(),dust=new Float32Array(3*195),orig=dust.map((_,i)=>i%3===1?rnd(-.2,5.5):rnd(-15,16));
motes.setAttribute('position',new T.BufferAttribute(dust,3));
const specks=new T.Points(motes,new T.PointsMaterial({color:0xffdf75,map:haloTex,size:.143,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false}));
specks.frustumCulled=false;scene.add(specks);
const birds=[];
for(let i=0;i<8;i++){
 let o=new T.Group();scene.add(o);
 let wings=[-1,1].map(s=>{tri([0,0,-.14],[s*.56,.066,.16],[0,0,.133],'372437');return batch(o)});
 birds.push({o,wings})
}
function draw(dt=0){
 if(dt>0)starFX?.tick(dt);
 if(dt>0)foxLife?.tick(dt);
 if(!foxLife?.driveView(dt))moveCamera();
 foxLife?.overlay();
 if(dt>0){
  weatherFX?.(dt);
  ambientFX?.(dt)
 }
 renderer.render(scene,camera)
}
// Wind carries leaves from the crown across the platform.
const autumn=[];
for(let i=0;i<24;i++){
 const g=new T.BufferGeometry(),h=rnd(.065,.137);
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,-h,-h*.52,h*.23,0,0,0,h,0,0,h,h*.57,-h*.22,0,0,0,-h],3));
 let leaf=new T.Mesh(g,new T.MeshBasicMaterial({color:pick([0xffb82a,0xc24d18,0xde7721]),side:T.DoubleSide}));
 autumn.push([leaf,rnd(0,1),rnd(.044,.091),rnd(1,7),rnd(-4.4,.6),leaf.material.color.clone()]);scene.add(leaf)
}
let tick=performance.now();
function step(now){
 let dt=max(0,min((now-tick)*.001,.16));tick=now;elapsed+=dt;clock.value=elapsed;
 night.value=sat(night.value+dt*(darkMode?.45:-.45));
 for(let s of signs)s.color.setScalar(.97-night.value*.33);
 for(let [o,b] of halos)o.material.opacity=b*(.83+.34*night.value+.027*sin(elapsed*3+o.position.x))*(o.userData.window?night.value:1);
 steam();smoke();drive(elapsed+trainOffset);
 for(let [leaf,phase,speed,x,z,base] of autumn){
 let u=(phase+elapsed*speed)%1;
 leaf.position.set(x+sin(u*18+x)*.94+u*3,7.46-7.36*u+.08*cos(u*32),z+4.25*u+sin(21*u+z)*.61);
 leaf.rotation.set(u*16,z+u*24,x+u*20);
 leaf.scale.setScalar(ease((1-u)*10)*ease(u*11));leaf.material.color.copy(base).multiplyScalar(.85-.53*night.value)
 }

 for(let i=0;i<dust.length;i+=3){
 dust[i]=orig[i]+sin(elapsed*.31+i)*1.47;
 dust[i+1]=orig[i+1]+sin(elapsed*.68+i)*.42;
 dust[i+2]=orig[i+2]+cos(elapsed*.4+i)*.89
 }
 motes.attributes.position.needsUpdate=true;
 birds.forEach(({o,wings},i)=>{
 let a=elapsed*.026;
 o.position.set(-43+sin(a)*35+i*1.43,12.49+sin(i*9)*.7+sin(a*2)*1.8,-48+cos(a)*31-i*.84);
 o.rotation.y=a-pi/2;
 wings[0].rotation.z=.23+sin(elapsed*3.4+i)*.34;wings[1].rotation.z=-wings[0].rotation.z
 });
 draw(dt);requestAnimationFrame(step)
}
requestAnimationFrame(step);
