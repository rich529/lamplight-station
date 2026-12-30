'use strict';
// Original procedural ambience. A small white-noise source feeds independent,
// continuously modulated resonators. Discrete sounds have their own envelopes.
// The radio and ambience have separate faders upstream of one peak limiter.
let radioOutput;
// Keep native styling and keyboard input. Map the screen axis to the rotated game axis.
function bindStationRange(input){
 if(!gameView.phone||!window.PointerEvent)return;
 let id=null,rotated;
 function setValue(e){
  const r=input.getBoundingClientRect(),p=gameView.point(e);
  const origin=gameView.point({clientX:r.left,clientY:r.top}).x;
  const width=rotated?r.height:r.width;
  if(width<=14)return;
  const ratio=Math.max(0,Math.min(1,(p.x-origin-7)/(width-14)));
  input.value=+input.min+ratio*(input.max-input.min);
  input.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function finish(e){
  if(id===null||e.pointerId!==id)return;
  e.stopPropagation();
  if(e.type==='pointerup'&&rotated===gameView.rotated)setValue(e);
  const old=id;id=null;delete input.dataset.dragging;
  if(input.hasPointerCapture(old))input.releasePointerCapture(old);
  input.dispatchEvent(new Event('change',{bubbles:true}))
 }
 input.addEventListener('pointerdown',e=>{
  if(id!==null||e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  id=e.pointerId;rotated=gameView.rotated;input.setPointerCapture(id);
  input.dataset.dragging='1';setValue(e)
 });
 input.addEventListener('pointermove',e=>{
  if(e.pointerId!==id)return;
  e.stopPropagation();
  if(rotated!==gameView.rotated)finish(e);else setValue(e)
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])input.addEventListener(name,finish);
 // Some Android WebViews also drag the native thumb after pointerdown.
 input.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
}
ambientFX=(()=>{
 Object.assign(icons,{
  speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 010 8m3-11a10 10 0 010 14"/>',
  silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  loudness:'<path d="M6 9l6 6 6-6"/>'
 });
 const settings=button('speaker','环境声音'),tray=stationTray(settings,'soundTray');
 tray.panel.innerHTML='<button id="ambientMute"></button><label for="ambientVolume">环境音</label><input id="ambientVolume" type="range" min="0" max="100" step="1" value="53" aria-label="环境音量"><output>53%</output>';
 const speaker=tray.panel.firstChild,slider=tray.panel.querySelector('input'),readout=tray.panel.lastChild;
 let music,glass,brook,breeze,nextInsect=0,nextGlass=0,lastStep=null,lastAir=false,nextStep=0;
 let ctx,master,outdoor,air,water,rustle,rainL,rainR,roof,wheels,rumble;
 let volume=.53,muted=false,started=false,saved=.53,inside=0;
 let previousX=null,railDistance=0,nextBird=6,nextDrop=0,nextSplash=0,nextTwig=1;
 const pickFloat=(a,b)=>a+Math.random()*(b-a);
 function ramp(param,to,release=.22){param.setTargetAtTime(to,ctx.currentTime,release)}
 function updateLevel(){
  const off=!started||muted||volume===0;
  settings.innerHTML=svg(muted||volume===0?'silent':'speaker');
  speaker.innerHTML=svg(off?'silent':'speaker');
  speaker.title=!started?'开启环境声音':off?'取消静音':'一键静音';
  speaker.setAttribute('aria-label',speaker.title);
  speaker.setAttribute('aria-pressed',!off);
  readout.value=Math.round(volume*100)+'%';
  if(master)ramp(master.gain,off||document.hidden?0:volume*.88,.034)
 }
 function panNode(where){
  if(!ctx.createStereoPanner)return ctx.createGain();
  const p=ctx.createStereoPanner();p.pan.value=where;return p
 }
 function filter(type,hz,q){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;return f
 }
 let source;
 function bed(type,hz,q,where,rate,dest=outdoor){
  const node=ctx.createBufferSource();node.buffer=source;node.loop=true;node.playbackRate.value=rate;
  const f=filter(type,hz,q),gain=ctx.createGain(),pan=panNode(where);gain.gain.value=0;
  node.connect(f).connect(gain).connect(pan).connect(dest);node.start(0,Math.random()*source.duration);
  return {gain:gain.gain,freq:f.frequency,pan:pan.pan}
 }
 function build(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)throw Error('Web Audio unavailable');
  ctx=new Context();
  master=ctx.createGain();master.gain.value=0;
  const safety=ctx.createDynamicsCompressor();
  safety.threshold.value=-11;safety.knee.value=8;safety.ratio.value=5;
  master.connect(safety).connect(ctx.destination);
  music=ctx.createGain();music.gain.value=0;music.connect(safety);
  safety.attack.value=.006;safety.release.value=.29;
  outdoor=filter('lowpass',12600,-2);outdoor.connect(master);
  // Uncorrelated samples at both ends of the buffer are statistically continuous.
  // The filters keep their history, including at the wrap point.
  source=ctx.createBuffer(1,90377,24000);
  const data=source.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  air=bed('bandpass',274,.53,-.09,.86);
  rustle=bed('bandpass',2280,.72,.38,.937);
  water=bed('bandpass',1190,.59,-.52,1.03);
  rainL=bed('bandpass',1950,.49,-.69,.817);
  rainR=bed('bandpass',3120,.56,.69,1.13);
  roof=bed('bandpass',837,.6,0,.72,master);
  wheels=bed('bandpass',630,1,0,1.17);
  rumble=bed('bandpass',107,1.35,0,.65);
  breeze=bed('bandpass',485,.41,-.44,1.095);
  brook=bed('bandpass',430,.58,.35,.697);
  glass=bed('bandpass',2120,.92,.3,1.219,master);
  nextBird=elapsed+pickFloat(2.7,5.1)
 }
 function enable(){
  if(!ctx)try{build()}catch{toast('当前浏览器无法启用环境声音');return}
  const ready=Promise.resolve(ctx.state==='running'?undefined:ctx.resume());
  ready.catch(()=>{started=false;updateLevel()});
  started=true;updateLevel();
  return ready
 }
 radioOutput=()=>{
  const ready=(!started||ctx?.state!=='running')?enable():Promise.resolve();
  return ctx&&music&&ready?{ctx,music,ready}:null
 };
 function gesture(e){
  if(speaker.contains(e.target)||e.type==='keydown'&&(e.repeat||e.ctrlKey||e.altKey||e.metaKey))return;
  if(!started||ctx?.state==='suspended'||ctx?.state==='interrupted')enable()
 }
 for(const name of ['pointerdown','touchend','keydown'])window.addEventListener(name,gesture,{capture:true,passive:true});
 speaker.onclick=()=>{
  if(!started){enable();return}
  if(volume===0){volume=saved;slider.value=Math.round(saved*100);muted=false}
  else muted=!muted;
  if(!muted&&ctx.state!=='running')enable();
  updateLevel()
 };
 bindStationRange(slider);
 slider.oninput=()=>{
  volume=Number(slider.value)/100;
  if(volume>0)saved=volume;
  muted=false;if(!started)enable();updateLevel()
 };
 document.addEventListener('visibilitychange',()=>{
  previousX=null;updateLevel();
  if(ctx&&!document.hidden&&started&&ctx.state==='suspended')ctx.resume().catch(()=>{})
 });
 updateLevel();
 // Individual transients are short-lived. Stops are scheduled on the audio clock.
 function transient(node,env,at,attack,hold,length,amp,pan,dest){
  const gain=ctx.createGain(),spatial=panNode(pan);
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(amp,at+attack);
  gain.gain.exponentialRampToValueAtTime(amp*.79,at+attack+hold);
  gain.gain.exponentialRampToValueAtTime(.000001,at+length);
  node.connect(env).connect(gain).connect(spatial).connect(dest);
  if(node.buffer)node.start(at,Math.random()*source.duration);
  else node.start(at);
  node.stop(at+length+.02)
 }
 function burst(hz,q,amp,pan,len,delay=0,dest=outdoor){
  let src=ctx.createBufferSource();src.buffer=source;src.playbackRate.value=pickFloat(.7,1.12);
  src.loop=true;src.loopStart=0;src.loopEnd=source.duration;
  const f=filter('bandpass',hz,q),at=ctx.currentTime+delay;
  transient(src,f,at,.004,0,len,amp,pan,dest)
 }
 function call(hz,bend,amp,pan,len,attack,delay=0,hold=0,dest=outdoor){
  const osc=ctx.createOscillator(),at=ctx.currentTime+delay;
  osc.frequency.setValueAtTime(hz,at);
  osc.frequency.exponentialRampToValueAtTime(bend,at+len*.34);
  osc.frequency.exponentialRampToValueAtTime(bend*.962,at+len);
  transient(osc,filter('lowpass',5300,-2),at,attack,hold,len,amp,pan,dest)
 }
 // A soft, breathy double yip through the same master and mute control.
 foxChirp=p=>{
  if(!started||muted||!ctx||!volume)return;
  const pan=direction(p.x-camera.position.x,p.z-camera.position.z);
  const gain=.032*foxLevel(p),hz=pickFloat(483,544);
  call(hz,hz*1.64,gain,pan,.254,.029,0,.023,master);
  call(hz*2.03,hz*3.21,gain*.23,pan,.204,.024,0,.02,master);
  burst(1750,1.86,gain*1.94,pan,.224,.011,master);
  call(hz*1.41,hz*.93,gain*.73,pan,.28,.025,.121,.012,master)
 };
 function foxLevel(p){
  const room=p.x>6.5&&p.x<17.15&&p.z> -4.48&&p.z<-.78;
  return (1-.62*abs(inside-Number(room)))/(1+(p.distanceTo(camera.position)/8)**1.45)
 }
 function pawSounds(t,p,audible){
  if(!foxLife)return;
  const step=foxLife.footfall,{air,surface,stance}=foxLife.status;
  const landed=lastAir&&!air,contact=step!==null&&step!==lastStep;
  lastStep=step;lastAir=air;
  if(!audible||(!landed&&(!contact||t<nextStep)))return;
  const f=fox.position,g=foxLevel(f)*(landed?1.3:stance==='run'?.87:.68);
  if(g<.074)return;
  nextStep=t+(landed?.23:.117);
  const pan=direction(f.x-p.x,f.z-p.z),soft=surface==='bed'||surface==='sofa';
  const grass=surface==='ground';
  burst(pickFloat(153,248),1.2,g*(soft?.047:.107),pan,.16,0,master);
  burst(pickFloat(840,1600),.68,g*(soft?.01:grass?.045:.032),pan,.11,.009,master);
  if(!soft&&!grass)call(218,131,.013*g,pan,.114,.009,0,.006,master)
 }
 function whistle(gain,pan){
  for(const [hz,amp] of [[356,.053],[448,.026],[711,.008]]){
   call(hz*.976,hz,amp*gain,pan,1.74,.19,0,.465);
   call(hz*.97,hz*.99,amp*gain*.18,-pan*.64,2.12,.32,.325,.32)
  }
  burst(740,1.4,.026*gain,pan,1.3)
 }
 function mixBed(b,gain,hz,pan,tau=.23){
  ramp(b.gain,gain,tau);ramp(b.freq,hz,tau);
  if(b.pan)ramp(b.pan,pan,tau)
 }
 // A brief glassy shimmer at the first glow and the turn into the sky.
 // Inharmonic resonances share the existing master, mute and interior filter.
 let glintBus=null,lastStarTime=0;
 function glint(pan,g){
  burst(1860,.65,.024*g,pan,1.82,0,glintBus);
  call(671,679,.009*g,-pan*.64,3.12,.28,.15,.07,glintBus);
  for(const [hz,weight,tail] of [[1271,1,2.7],[2118,.38,2.12],[3167,.19,1.43],[1280,.27,1.82]]){
   call(hz,hz*1.004,.009*g*weight,pan,tail,.14,(1-weight)*.33,.03,glintBus)
  }
 }
 const right=new V();
 function direction(x,z){return .86*(x*right.x+z*right.z)/max(1,Math.hypot(x,z))}
 return dt=>{
  if(!started||!ctx||ctx.state!=='running'||document.hidden)return;
  const t=elapsed,p=camera.position;
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  const rain=climate.x,snow=climate.y,mist=climate.z;
  const indoors=ease((min(p.x-6.36,17.23-p.x,p.z+4.5,-.77-p.z,p.y-.55,3.78-p.y)+.24)/.5);
  inside=mix(inside,indoors,1-Math.exp(-dt*3));
  const open=1-.66*inside,hush=(1-.62*snow-.18*mist)*(1-.23*night.value);
  ramp(outdoor.frequency,13400-12000*inside,.28);
  const gust=.86+.146*sin(.396*t)+.109*sin(.923*t+2)+.045*sin(2.08*t);
  mixBed(air,.191*gust*open*hush,164+69*gust,.31*sin(t*.113),.61);
  mixBed(breeze,.054*(1.13+.16*sin(t*.612)-.13*cos(t*.244))*open*hush,
   392+91*sin(t*.385),-.57*cos(t*.161),.54);
  const treeDist=min(Math.hypot(p.x-5.85,p.z+5.6),Math.hypot(p.x+10.8,p.z+1));
  const leafGain=open*hush*(1-.73*rain)*(.37+.63/(1+treeDist*.086));
  mixBed(rustle,.044*leafGain*gust*gust,1570+730*gust,direction(5.85-p.x,-5.6-p.z));
  // Short coarse search for the closest point on the existing stream.
  let d2=Infinity,rx=0,rz=0;
  for(let i=-24;i<=24;i+=3){
   let dx=river(p.z+i)-p.x,m=dx*dx+i*i;
   if(m<d2){d2=m;rx=dx;rz=i}
  }
  const streamPan=direction(rx,rz),streamGain=open*hush/(1+sqrt(d2+(p.y+1.98)**2)*.095);
  mixBed(water,.107*streamGain*(1+.083*sin(t*.66)),1070+114*sin(t*1.48),streamPan);
  mixBed(brook,.119*streamGain,441+55*sin(t*.87),streamPan*.66+.14*sin(t*.43));
  const roofDistance=Math.hypot(p.x-clamp(p.x,-5,5),p.y-2.9,p.z-2.06);
  const eaves=1/(1+.24*roofDistance);
  const windowPan=direction(0,(p.z<-2.64?-4.4:-.86)-p.z);
  const glassNear=1/(1+.58*Math.hypot(p.x-clamp(p.x,6.6,17),p.y-1.9,min(abs(p.z+4.38),abs(p.z+.85))));
  mixBed(glass,rain*glassNear*(.019+.028*inside),2140-740*inside,windowPan*.69);
  mixBed(rainL,.122*rain*(1-.49*inside),1850+129*gust,-.69);
  mixBed(rainR,.098*rain*(1-.53*inside),3040+233*gust,.69);
  mixBed(roof,rain*(.084*eaves+.091*inside),1087-481*inside,mix(direction(-p.x,2-p.z),windowPan*.4,inside));
  const tx=train.position.x,dx=tx-p.x,dz=train.position.z-p.z;
  const trainPan=direction(dx,dz)*ease(Math.hypot(dx,dz)/5);
  const range=Math.hypot(max(0,abs(dx)-4.6),p.y-1,dz);
  const near=train.visible?ease((61-abs(tx))/14)/(1+(range/12.5)**1.72):0;
  const delta=previousX===null?0:tx-previousX;
  const continuous=abs(delta)<1.95&&dt>0;
  const speed=continuous?min(5.6,abs(delta)/dt):0;
  const rolling=ease(speed/1.28)*(.51+.49*sat(speed/4))*near*(1-.6*inside);
  const audible=!muted&&volume>.001;
  const passage=starFX?.active?starFX:null;
  const pos=passage?.car.position;
  const distance=pos?pos.distanceTo(p):0;
  const away=passage?passage.level*open/(1+(distance/19)**1.6):0;
  const pan=pos?direction(pos.x-p.x,pos.z-p.z):trainPan;
  const regular=rolling*(1-(passage?.level||0));
  pawSounds(t,p,audible);
  const fade=passage?.level||0,railPan=mix(trainPan,pan,fade);
  mixBed(wheels,.225*regular+.078*away,mix(396+speed*92,473,fade),railPan,.225);
  mixBed(rumble,.856*regular+.357*away,mix(73+speed*12,92,fade),railPan,.236);
  if(passage&&!passage.leaving){
   if(!glintBus){glintBus=ctx.createGain();glintBus.connect(outdoor)}
   ramp(glintBus.gain,1,.14);
   const age=passage.age;
   if(audible&&lastStarTime<1.31&&age>=1.31)glint(-.39,.71*open);
   if(audible&&lastStarTime<passage.liftTime&&age>=passage.liftTime)glint(pan,open);
   lastStarTime=age
  }else{
   if(glintBus&&lastStarTime)ramp(glintBus.gain,0,.12);
   lastStarTime=0
  }
  if(continuous&&train.visible&&!passage){
   if(previousX< -27&&tx>=-27&&audible)whistle((.31+near*.69)*open,trainPan);
   railDistance+=abs(delta);
   if(railDistance>=3.95){
    railDistance%=3.95;
    if(rolling>.012&&audible)for(let j=0;j<2;j++){
     let delay=j*min(.182,.391/max(.7,speed));
     burst(421,1.12,.51*rolling,trainPan,.19,delay);
     burst(1580,.71,.188*rolling,trainPan,.112,delay)
    }
   }
  }else railDistance=0;
  previousX=tx;
  if(!audible)return;
  // Distinct glass ticks, muted roof knocks and scattered drops on leaves.
  if(t>nextGlass&&rain>.025){
   nextGlass=t+pickFloat(.14,.63)/max(.26,rain);
   const side=Math.random()<.52?-1:1;
   const pan=direction(pickFloat(-1,1),(side<0?-4.43:-.85)-p.z);
   const intensity=rain*glassNear*pickFloat(.42,.92);
   burst(pickFloat(1790,2990),1.3,.052*intensity,pan,.087,0,master);
   const f=pickFloat(1060,1670);
   call(f,f*.91,.008*intensity,pan,.118,.005,.004,0,master)
  }
  if(t>nextDrop&&rain>.02){
   nextDrop=t+pickFloat(.056,.223)/max(.29,rain);
   const g=rain*(eaves*.71+inside*.56+.15),pan=mix(direction(-p.x,2-p.z),windowPan*.69,inside);
   burst(pickFloat(541,1170),.84,.086*g,pan,.154,0,master);
   if(Math.random()<.56)burst(pickFloat(2250,4060),.68,.059*rain*leafGain,pickFloat(-.84,.84),.16);
   else if(Math.random()<.35){
    const f=pickFloat(612,930);call(f,f*1.29,.013*g,pan,.147,.009,.012,0,master)
   }
  }
  if(t>nextSplash){
   nextSplash=t+pickFloat(.21,.63);
   burst(pickFloat(559,2010),1.3,.087*streamGain,streamPan,.26)
  }
  if(t>nextTwig){
   nextTwig=t+pickFloat(.51,1.71);
   burst(pickFloat(2700,4200),.63,.034*leafGain,pickFloat(-.9,.9),.61)
  }
  if(t>nextInsect&&night.value>.1){
   nextInsect=t+pickFloat(2.3,7.5);
   const level=night.value*open*(1-.94*snow-.85*rain);
   const hz=pickFloat(3120,3910),pan=pickFloat(-.86,.86);
   if(level>.12){
    const notes=Math.floor(pickFloat(2,5)),gap=pickFloat(.083,.122);
    for(let n=0;n<notes;n++){
     const g=.0057*level*sin(pi*(n+1)/(notes+1));
     call(hz,hz*1.022,g,pan,.103,.021,n*gap,.01);
     burst(hz,8,g*2.4,pan,.114,n*gap)
    }
   }
  }
  if(t>nextBird){
   nextBird=t+pickFloat(12,28);
   let gain=(1-night.value*.94)*(1-.93*rain-.7*snow)*open;
   if(gain>.13){
    const f=pickFloat(1790,2530),pan=pickFloat(-.8,.8);
    call(f,f*pickFloat(1.12,1.32),.019*gain,pan,pickFloat(.21,.36),.047);
    if(Math.random()<.8)call(f*1.18,f*pickFloat(.8,1.03),.014*gain,pan,.243,.037,pickFloat(.165,.315));
    if(Math.random()<.32)call(f*.94,f*1.08,.009*gain,-pan,.27,.043,pickFloat(.72,1.18))
   }
  }
 }
})();
