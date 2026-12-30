'use strict';
// Popovers stay in the existing hideable toolbar.
let closeStationTray=null;
function stationTray(toggle,id){
 const wrap=document.createElement('div'),panel=document.createElement('div');
 wrap.className='control';panel.className='tray';panel.id=id;panel.hidden=true;
 toggle.replaceWith(wrap);wrap.append(toggle,panel);
 toggle.setAttribute('aria-controls',id);toggle.setAttribute('aria-expanded','false');
 const dismiss=()=>show(false);
 function show(open){
  if(open){closeStationTray?.();closeStationTray=dismiss}
  else if(closeStationTray===dismiss)closeStationTray=null;
  panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))
 }
 toggle.onclick=()=>show(panel.hidden);
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key.toLowerCase()==='h')show(false)});
 // Pointer and keyboard dismissal stay local to this popover.
 wrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget))show(false)});
 return {panel,close:()=>show(false)}
}
weatherFX=(()=>{
 Object.assign(icons,{
  fair:'<path d="M6 19a4 4 0 010-8 6 6 0 0111-1 4.5 4.5 0 010 9zM5 8a4 4 0 015-4M2 4l1 1M8 1v1M1 9h1"/>',
  rain:'<path d="M5 14a4 4 0 01.8-7.9 6 6 0 0111-.1A4.2 4.2 0 0119 14M9 13l-2 5m7-4-3 7m7-5-1.5 4"/>',
  snow:'<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.9-1-4M20 14l-4 .9 1 4M4 14l4 .9-1 4M20 10l-4-.9 1-4"/>',
  mist:'<path d="M3 8h11a2.5 2.5 0 10-2.5-2.6M6 12h13M2 16h14a2.5 2.5 0 11-2.5 2.6M20 16h2"/>'
 });
 const names=['晴朗','细雨','飘雪','薄雾'],keys=['fair','rain','snow','mist'];
 const toggle=button('fair','天气 · 晴朗'),tray=stationTray(toggle,'weatherTray');
 const from=new V(),target=new V();
 let progress=1;
 const opts=keys.map((k,i)=>{
  const b=document.createElement('button');b.id='wx-'+k;b.innerHTML=svg(k)+names[i];
  b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{
   if(b.getAttribute('aria-pressed')!=='true'){
    from.copy(climate);target.set(+(i===1),+(i===2),+(i===3));progress=0;
    toggle.innerHTML=svg(k);toggle.title='天气 · '+names[i];toggle.setAttribute('aria-label',toggle.title);
    opts.forEach((o,j)=>o.setAttribute('aria-pressed',i===j))
   }
   tray.close()
  };
  tray.panel.append(b);return b
 });
 const small=matchMedia('(pointer:coarse)').matches||innerWidth<730;
 const weatherUniforms={...shared,px:{value:1},car:{value:new T.Vector4()}};
 // The moving car is transformed into its own local frame for the roof test.
 const shelter=`
 uniform vec4 car;
 bool sheltered(vec3 p){
  if(p.y<3.93&&abs(p.x-11.8)<5.48&&abs(p.z+2.64)<1.94)return true;
  if(abs(p.x+.25)<5.36){
   if(p.z> -6.67&&p.z<.04&&p.y<6.19-.48*abs(p.x+.25))return true;
   if(p.z>=.0&&p.z<2.12&&p.y<3.53-.134*p.z)return true;
  }
  if(p.y<3.63&&abs(p.x-car.x)<6.){
   vec2 q=p.xz-car.xy;
   if(abs(dot(q,car.zw))<4.98&&abs(dot(q,vec2(-car.w,car.z)))<1.54)return true;
  }
  return false;
 }`;
 // Two world-locked volumes follow the eye. Wrapping is confined to their faded edges.
 const falling=common+`
 uniform float px;
 attribute vec4 seed;
 varying float opacity;
 varying vec3 place;
 varying vec2 st;
 void main(){
  float random=seed.w;
  float nearLayer=step(.56,random);
  vec3 span=mix(vec3(54.,34.,54.),vec3(16.,13.,16.),nearLayer);
  float r=fract(random*713.21);
  vec3 shift;
 #ifdef WINTER
  shift=vec3(tm*.208+sin(6.28*r+tm*.69)*.59,-tm*(.48+.547*r),.48*cos(5.*r+tm*.53)+tm*.052);
 #else
  shift=vec3(.84*tm+sin(tm*.48+seed.z*6.28)*.18,-tm*(8.1+3.65*r),tm*.12);
 #endif
  vec3 local=mod(seed.xyz*span+shift-cameraPosition,span)-.5*span;
  vec3 edge=abs(local/span);
  float dis=length(local);
  float veil=(1.-smoothstep(.396,.5,max(edge.x,max(edge.y,edge.z))))*smoothstep(.32,1.62,dis);
  place=local+cameraPosition;
  vec4 p=viewMatrix*vec4(place,1.);
  float depth=max(.1,-p.z);
 #ifdef WINTER
  opacity=weather.y*veil*(.49+.43*r)*(1.-.38*smoothstep(9.,30.,dis));
  gl_PointSize=clamp((.017+.032*r)*px/depth,1.38,7.6);
  st=vec2(0.);
 #else
  st=position.xy;
  vec3 streak=vec3(-.086,1.,-.012)*(.166+.195*r);
  vec3 tip=place+streak*st.y;
  place=tip;
  p=viewMatrix*vec4(tip,1.);
  p.x+=st.x*min(.0068,max(.0024,.63*depth/px));
  opacity=weather.x*veil*(.22+.245*r);
 #endif
  gl_Position=projectionMatrix*p;
 }`;
 const fragment=common+shelter+`
 varying float opacity;
 varying vec3 place;
 varying vec2 st;
 void main(){
  if(opacity<.006||sheltered(place))discard;
  float light=exp(-length(place-vec3(clamp(place.x,-4.,4.),2.,.1))*.52);
 #ifdef WINTER
  float d=length(gl_PointCoord-.5);
  float a=1.-smoothstep(.145,.5,d);
  vec3 color=mix(vec3(1.,.986,.967),vec3(.799,.88,1.),dusk);
 #else
  float a=(1.-abs(st.x)*.67)*(1.-st.y*.88);
  vec3 color=mix(vec3(.862,.901,.967),vec3(.586,.705,.867),dusk);
 #endif
  gl_FragColor=vec4(mix(color,vec3(1.,.82,.527),light),opacity*a);
 }`;
 function layer(winter,count){
  const g=winter?new T.BufferGeometry():new T.InstancedBufferGeometry();
  const array=new Float32Array(count*4);
  for(let i=0;i<array.length;i++)array[i]=.5+.5*hash(i,3421);
  if(winter){
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
   g.setAttribute('seed',new T.BufferAttribute(array,4))
  }else{
   g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
   g.setIndex([0,1,2,2,1,3]);g.instanceCount=count;
   g.setAttribute('seed',new T.InstancedBufferAttribute(array,4))
  }
  const m=new T.ShaderMaterial({uniforms:weatherUniforms,defines:winter?{WINTER:1}:{},vertexShader:falling,fragmentShader:fragment,transparent:true,depthWrite:false});
  const field=winter?new T.Points(g,m):new T.Mesh(g,m);
  field.visible=false;field.frustumCulled=false;field.renderOrder=4;scene.add(field);
  return field
 }
 const rain=layer(false,small?3400:5900),snow=layer(true,small?1950:3400);
 // Runoff just beyond the porch lip and on the exterior faces of the sleeper windows.
 const drips=new T.BufferGeometry(),stream=[];
 for(let i=0;i<114;i++)stream.push(hash(i,37),hash(i,43),hash(i,89));
 drips.setAttribute('position',new T.Float32BufferAttribute(stream,3));
 const runoff=new T.Points(drips,new T.ShaderMaterial({
  uniforms:weatherUniforms,transparent:true,depthWrite:false,
  vertexShader:common+`
  uniform float px;
  varying float level;
  void main(){
   float phase=fract(tm*(.485+.17*position.y)+position.x*83.);
   float u=phase*phase;
   vec3 p=vec3(-.25+position.x*5.3,3.-u*5.,2.151+.032*position.z);
   if(position.z>-.24){
    p=vec3(11.8+position.x*5.23,3.42-u*3.37,-2.64+sign(position.y)*1.982);
   }
   vec4 v=viewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(px*.055/max(.2,-v.z),1.,6.);
   level=weather.x*smoothstep(.04,.12,phase)*(1.-smoothstep(.70,.796,phase));
  }`,
  fragmentShader:`varying float level;void main(){
   float r=length((gl_PointCoord-.5)*vec2(2.,1.));
   gl_FragColor=vec4(.85,.9,1.,.594*level*(1.-smoothstep(.1,.5,r)));
  }`
 }));
 runoff.visible=false;runoff.frustumCulled=false;runoff.renderOrder=4;scene.add(runoff);
 // Beads sit on the outside plane of each actual pane, behind the interior
 // woodwork and curtains. Only show these tiny highlights near the windows.
 const drops=[],panes=new T.BufferGeometry();
 for(const s of [-1,1])for(let i=0;i<7;i++)for(let k=0;k<(small?25:35);k++){
  const seed=i*113+k;
  drops.push(6.5+(i+.5)*10.6/7+hash(seed,s)*.628,hash(seed,33+s),-2.64+s*1.807)
 }
 panes.setAttribute('position',new T.Float32BufferAttribute(drops,3));
 const beads=new T.Points(panes,new T.ShaderMaterial({
  uniforms:weatherUniforms,transparent:true,depthWrite:false,
  vertexShader:common+`
  uniform float px;
  varying vec2 detail;
  void main(){
   float id=hash(position.xz),speed=.114+id*.145;
   float phase=fract(tm*speed+position.y);
   float run=smoothstep(.44,.97,phase)*smoothstep(.52,.94,id);
   vec3 p=vec3(position.x+.012*sin(phase*11.+position.x*3.)*run,2.972-(1.22-.64*run)*(.5+.5*position.y)-run*.59,position.z);
   vec4 v=viewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(px*mix(.012,.034,id)/max(.2,-v.z),1.4,8.);
   detail=vec2(weather.x*smoothstep(0.,.1,phase)*(1.-smoothstep(.84,1.,phase))*(1.-smoothstep(4.,10.,-v.z)),id);
  }`,
  fragmentShader:`
  varying vec2 detail;
  void main(){
   vec2 q=(gl_PointCoord-.5)*vec2(1.34,1.);
   float d=length(q);
   float rim=smoothstep(.29,.401,d);
   float glint=1.-smoothstep(.04,.23,length(q-vec2(-.09,.192)));
   vec3 col=mix(vec3(.213,.282,.339),vec3(.941,.93,.89),glint+rim*.48);
   gl_FragColor=vec4(col,detail.x*(.26+.39*glint+.11*detail.y)*(1.-smoothstep(.34,.485,d)));
  }`
 }));
 beads.visible=false;beads.renderOrder=5;beads.frustumCulled=false;scene.add(beads);
 return dt=>{
  if(progress<1){
   progress=min(1,progress+dt/2.34);
   climate.lerpVectors(from,target,ease(progress))
  }
  weatherUniforms.px.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5];
  const theta=train.rotation.y;
  weatherUniforms.car.value.set(train.visible?train.position.x:500,train.position.z,cos(theta),-sin(theta));
  rain.visible=climate.x>.001;runoff.visible=rain.visible&&camera.position.lengthSq()<1450;
  beads.visible=rain.visible&&abs(camera.position.z+2.64)<9&&abs(camera.position.x-11.8)<12;
  snow.visible=climate.y>.001;
  specks.material.opacity=.92*max(0,1-climate.x-.95*climate.y-.47*climate.z)
 }
})();
