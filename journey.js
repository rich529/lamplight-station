'use strict';
const icons={
 hill:'<path d="M2 19l7-12 7 12H2zm11-5 3-5 6 10h-6"/><circle cx="15" cy="5" r="2"/>',
 stop:'<path d="M2 10l10-7 10 7M5 9v11h14V9M3 20h18M9 20v-6h6v6"/><circle cx="12" cy="9" r="2"/>',
 cup:'<path d="M4 9h13v4a6 6 0 01-6 6h-1a6 6 0 01-6-6zM17 10h2a3 3 0 010 6h-2M3 21h16M7 3q-2 2 0 3m5-3q-2 2 0 3"/>',
 paw:'<ellipse cx="5" cy="10" rx="2" ry="2.6"/><ellipse cx="9.5" cy="5.8" rx="1.8" ry="2.6"/><ellipse cx="15" cy="5.8" rx="1.8" ry="2.6"/><ellipse cx="19.5" cy="10" rx="2" ry="2.6"/><path d="M5.8 18c0-3 3.7-7 6.4-7s6.4 4 6.4 7c0 4.7-4.5 2-6.4 2s-6.4 2.7-6.4-2z"/>',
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
if(document.fullscreenEnabled)button('full','全屏',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());
function quiet(){document.body.classList.toggle('quiet');document.querySelector('#ui').inert=document.body.classList.contains('quiet')}
button('hide','隐藏界面 (H)',quiet);
let restore=document.querySelector('#restore');restore.innerHTML=svg('eye');restore.onclick=quiet;
let cameraMode=0,flight=null;
function pose(p,t,fov){
 let v=new V(...p).sub(new V(...t));
 return [...t,Math.atan2(v.x,v.z),Math.asin(v.y/v.length()),Math.log(v.length()),fov]
}
function preset(i){
 let tall=innerWidth/innerHeight<1;
 return [
 tall?pose([8,6,23],[-1,3,0],65):pose([10,5.05,19],[-3.5,3.1,0],45),
 pose([6.39,1.704,2.667],[-5.32,1.85,2.09],62),
 pose([7.139,2.279,-2.86],[11.307,1.81,-2.235],74),
 pose([2.46,1.12,3.924],[1.209,.57,1.338],44)
 ][i]
}
let state=preset(0);
const tabs=[['hill','远眺'],['stop','站台'],['cup','车厢'],['paw','小满']].map(([k,label],i)=>button(k,label,()=>visit(i),true));
function mark(i){cameraMode=i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j))}
function fly(to,duration){
 const from=state.slice();
 to[3]=from[3]+Math.atan2(sin(to[3]-from[3]),cos(to[3]-from[3]));
 flight={to,from,start:performance.now(),duration}
}
let crossing=0;
function visit(i){
 const cabin=i===2||cameraMode===2;
 const id=++crossing;
 mark(i);
 if(cabin){
 surface.animate([{opacity:1},{opacity:0,offset:.4},{opacity:0,offset:.53},{opacity:1}],{duration:810});
 setTimeout(()=>{if(id===crossing){state=preset(i);flight=null}},353);
 }else fly(preset(i),1550);
 if(i===3)petUntil=elapsed+3
}
mark(0);
let lastRatio=0;
function resize(){
 let w=innerWidth,h=innerHeight;
 if(lastRatio&&lastRatio<1!==w/h<1&&cameraMode>=0){flight=null;state=preset(cameraMode)}
 lastRatio=w/h;camera.aspect=lastRatio;
 renderer.setPixelRatio(min(devicePixelRatio,2,sqrt(2900000/(w*h))));
 renderer.setSize(w,h,false)
}
window.addEventListener('resize',resize);resize();
function moveCamera(){
 if(flight){
 let k=ease((performance.now()-flight.start)/flight.duration);
 state=flight.from.map((v,i)=>mix(v,flight.to[i],k));
 if(k===1)flight=null
 }
 let [x,y,z,a,b,l,f]=state,r=Math.exp(l);
 camera.position.set(x+r*cos(b)*sin(a),y+r*sin(b),z+r*cos(b)*cos(a));
 camera.position.y=max(camera.position.y,land(camera.position.x,camera.position.z)+.23,-1.69);
 camera.lookAt(x,y,z);
 camera.fov=f;camera.updateProjectionMatrix();sky.position.copy(camera.position)
}
const surface=renderer.domElement,points=new Map(),ray=new T.Raycaster();
let tap,petUntil=0,lastTap;
function pan(dx,dy){
 let s=2*Math.exp(state[5])*Math.tan(state[6]*pi/360)/innerHeight;
 let p=new V(-dx*s,dy*s,0).applyQuaternion(camera.quaternion);
 state[0]=max(-57,min(47,state[0]+p.x));state[1]=max(0,min(24,state[1]+p.y));state[2]=max(-48,min(48,state[2]+p.z))
}
function zoom(delta){state[5]=max(-.94,min(4.25,state[5]+delta))}
surface.oncontextmenu=e=>e.preventDefault();
surface.onpointerdown=e=>{
 surface.setPointerCapture(e.pointerId);flight=null;
 points.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));tap=points.size===1?{x:e.clientX,y:e.clientY}:null
};
surface.onpointermove=e=>{
 let p=points.get(e.pointerId);if(!p)return;
 let q=new T.Vector2(e.clientX,e.clientY),dx=q.x-p.x,dy=q.y-p.y;
 if(tap&&Math.hypot(tap.x-q.x,tap.y-q.y)>5)tap=null;
 if(points.size===2){
 let other=[...points.values()].find(x=>x!==p);
 zoom(Math.log(max(2,p.distanceTo(other))/max(2,q.distanceTo(other))));pan(dx/2,dy/2)
 }else if(e.buttons===2||e.buttons===4||e.shiftKey)pan(dx,dy);
 else{
 state[3]-=dx*3.25/innerHeight;state[4]=max(-1.35,min(1.544,state[4]+dy*3.25/innerHeight))
 }
 points.set(e.pointerId,q)
};
surface.onpointercancel=e=>{points.delete(e.pointerId);tap=null};
surface.onpointerup=e=>{
 points.delete(e.pointerId);
 if(!tap||e.button!==0)return;
 const doubleTap=lastTap&&e.timeStamp-lastTap.time<350&&Math.hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<14;
 lastTap={x:e.clientX,y:e.clientY,time:e.timeStamp};
 tap=null;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 let hit=ray.intersectObjects(scene.children.filter(c=>c.isGroup||c.material===mat),true).find(h=>h.object.parent.visible);
 if(!hit)return;
 let {x,y,z}=hit.point;
 if(Math.hypot(x-1.13,z-1.327)<1&&y>.096&&y<1.55){
 petUntil=elapsed+4;if(cameraMode!==3)visit(3);else toast('小满把尾巴往你身边挪了挪。')
 }else if(Math.hypot(x+4.33,z-1.98)<.38&&y>.42){
 toast('给晚归的你　·　今天就走到这里吧。')
 }else if(x>6&&x<18&&z<-.48&&y>.6&&cameraMode!==2)visit(2);
 else if(abs(x+.25)<1.5&&z>1.95&&z<2.23&&y>2.44&&y<3.54){
 trainOffset=9-elapsed;toast('山那边，一列慢车正向这里驶来。')
 }else if(doubleTap){
 const dir=camera.position.clone().sub(hit.point).normalize();
 fly(pose(hit.point.clone().addScaledVector(dir,3.7).toArray(),hit.point.toArray(),49),1000)
 }
};
surface.addEventListener('wheel',e=>{e.preventDefault();flight=null;zoom(max(-.38,min(.38,e.deltaY*.00125)))},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='h')quiet();
 if(e.key==='Escape'&&document.body.classList.contains('quiet'))quiet();
 if(/^[1-4]$/.test(e.key))visit(Number(e.key)-1)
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
function draw(){
 moveCamera();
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
 head.rotation.z=.05*sin(elapsed*1.5)+(elapsed<petUntil?.25:0);
 head.rotation.y=sin(elapsed*.73)*.27;
 tail.rotation.y=(elapsed<petUntil?.57*sin(elapsed*6):.21*sin(elapsed*1.34));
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
 draw();requestAnimationFrame(step)
}
requestAnimationFrame(step);
