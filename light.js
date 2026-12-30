'use strict';
// The palette is authored in display space. All lighting, haze and glow share one clock.
const T=THREE, V=T.Vector3, pi=Math.PI, tau=2*pi, {sin,cos,max,min,abs,pow,sqrt}=Math;
let seed=934731;
function rnd(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=a=>a[Math.floor(rnd(0,a.length))],sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,k)=>a+(b-a)*k;
function hash(x,z){let n=Math.imul(x,1597334677)^Math.imul(z,3812015801);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/2147483648-1}
function noise(x,z){let i=Math.floor(x),j=Math.floor(z),a=ease(x-i),b=ease(z-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.06,560);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
document.querySelector('#world').append(renderer.domElement);
const sunDir=new V(-.848,.151,-.53).normalize(), clock={value:0}, night={value:0};
const shadowCamera=new T.OrthographicCamera(-24,24,18,-18,.1,130);
shadowCamera.position.set(-43,26,-27);shadowCamera.lookAt(0,0,0);shadowCamera.updateMatrixWorld();
const res=matchMedia('(pointer:coarse)').matches?1024:2048;
const depthTarget=new T.WebGLRenderTarget(res,res,{depthTexture:new T.DepthTexture(res,res)});
const shared={tm:clock,dusk:night,sund:{value:sunDir},shadowTex:{value:depthTarget.depthTexture},
 lightMatrix:{value:new T.Matrix4().multiplyMatrices(shadowCamera.projectionMatrix,shadowCamera.matrixWorldInverse)}};
// Three independent weights for precipitation and valley mist. Zero is the original clear sky.
const climate=new T.Vector3();
shared.weather={value:climate};
const common=`
uniform float tm,dusk;
uniform vec3 weather;
uniform vec3 sund;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 haze(vec3 rd){
 float g=pow(max(0.,dot(rd,sund)),5.);
 return mix(mix(vec3(.81,.59,.64),vec3(1.13,.775,.515),g),mix(vec3(.19,.245,.40),vec3(.32,.39,.55),g),dusk);
}
`;
const sky=new T.Mesh(new T.SphereGeometry(460,48,24),new T.ShaderMaterial({
 uniforms:shared,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:common+`
 varying vec3 ray;
 float field(vec2 p){
 float h=noise(p)*.5+noise(p*2.17)*.255+noise(p*4.51)*.13+noise(p*9.3)*.07+noise(p*20.)*.04+noise(p*44.)*.019;return h;}
 void main(){
 vec3 d=normalize(ray);
 float y=max(d.y,0.),s=length(d-sund),a=max(0.,dot(d,sund));
 vec3 base=mix(haze(d),vec3(.99,.55,.405),smoothstep(.0,.155,y));
 base=mix(base,vec3(.46,.435,.645),smoothstep(.11,.385,y));
 base=mix(base,vec3(.115,.265,.485),smoothstep(.30,.74,y));
 base+=vec3(.27,.21,.09)*pow(a,9.)+vec3(.08,.18,.09)*exp(-s*7.);
 vec3 c=mix(base,mix(haze(d),vec3(.025,.045,.145),smoothstep(.02,.5,y)),dusk);
 vec2 star=vec2(atan(d.z,d.x),asin(d.y))*245.;
 float id=hash(floor(star));
 c+=step(.949,id)*smoothstep(.05,.26,y)*dusk*(1.24+.43*sin(id*415.+tm))*exp(-length(fract(star)-.5)*8.);
 vec3 orb=mix(vec3(1.,.77,.36),vec3(.7,.84,1.),dusk);
 c+=orb*(.30*exp(-s*14.)+.26*exp(-s*32.));
 c=mix(c,vec3(1.4,1.31,1.04),1.-smoothstep(.033,.0345,s));
 if(d.y>.012){
 vec2 p=d.xz/(y+.035)*vec2(1.2,1.75)+vec2(tm*.004,0.);
 float f=field(p)+.12*noise(p*.35)-.08;
 float cloud=smoothstep(.45,.525,f)*smoothstep(.02,.115,y);
 vec3 top=mix(vec3(.95,.566,.47),vec3(.45,.388,.57),smoothstep(.06,.42,y));
 vec3 edge=mix(vec3(1.12,.74,.47),vec3(1.1,.63,.52),smoothstep(.15,.45,y));
 vec3 cc=mix(edge,top,smoothstep(.46,.59,f))+.17*a*a*a;
 c=mix(c,mix(cc,vec3(.14,.175,.295)+.06*a,dusk),cloud*(.87-.35*exp(-s*7.)));
 }
 float cloudCover=weather.x*.82+weather.y*.63+weather.z*.27;
 if(cloudCover>.001){
  float horizon=exp(-4.*y);
  vec3 clouds=mix(vec3(.38,.456,.585),vec3(.078,.117,.211),dusk);
  clouds+=mix(vec3(.51,.376,.255),vec3(.208,.219,.275),dusk)*horizon;
  clouds+=vec3(.092,.095,.096)*noise(d.xz*8.+vec2(tm*.008,0.));
  clouds+=vec3(.106,.074,.052)*exp(-s*5.);
  c=mix(c,clouds,cloudCover);
 }
 c+=.008*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(c,1.);
 }`}));
sky.renderOrder=3;scene.add(sky);
// xyz is the sight line to the orbit centre, w is local foliage obstruction.
shared.sight={value:new T.Vector4(0,0,-1,0)};
shared.focusDepth={value:1};
shared.needles={value:null};
// Use hardware multisampling for fine coverage when available. The same fixed
// dither functions as the full fallback on devices without an MSAA buffer.
const glView=renderer.getContext(),sampleCount=max(1,glView.getParameter(glView.SAMPLES));
const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:shared,alphaToCoverage:sampleCount>1,
 vertexShader:common+`
 attribute vec3 tint;
 attribute float mode;
 uniform mat4 lightMatrix;
 varying vec3 col,wp,nrm;
 varying vec4 sh;
 varying float kind;
 varying vec2 twig;
 void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 if(mode>1.9&&mode<2.5) p.x+=.054*(sin(tm*1.55+p.x*.75+p.z*.4)+.54*sin(tm*2.3+p.z*1.1));
 if(mode>5.5&&mode<7.5){
  float wind=sin(tm*.77+p.x*.43+p.z*.32)+.36*sin(tm*1.52+p.z*1.7+p.y);
  p.x+=wind*.033;
  p.z+=.017*sin(tm*.63+p.x*.67+p.y*.29);
 }
 twig=mode>7.5?vec2(abs(position.x)>4.7?position.z:position.x,position.y):uv;
 wp=p;col=tint;nrm=mat3(modelMatrix)*normal;kind=mode;
 sh=lightMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:common+`
 varying vec3 col,wp,nrm;
 varying vec4 sh;
 varying float kind;
 varying vec2 twig;
 uniform sampler2D needles;
 uniform sampler2D shadowTex;
 uniform vec4 sight;
 uniform float focusDepth;
 // Screen-locked coverage, shared by every overlapping branch. No time noise,
 // transparent draw order, or object-centre test. Distance uses the displaced surface.
 float leafCoverage(vec3 v,float dist){
  float cover=smoothstep(1.24,4.65,dist);
  float depth=dot(v,sight.xyz);
  float axis=length(v-depth*sight.xyz);
  float clear=(1.-smoothstep(.21,.7,axis/max(.2,depth)))*(1.-smoothstep(4.45,8.6,depth));
  return cover*(1.-clear*sight.w*smoothstep(0.,.85,focusDepth-depth));
 }
 float shade(){
 vec3 p=sh.xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.497)return 1.;
 float r=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 r+=step(p.z-.00055,textureLod(shadowTex,p.xy+vec2(float(i),float(j))*.00058,0.).r);
 return r/9.;
 }
 float pool(vec3 v){return 1./(1.+dot(v,v));}
 float cabinLight(vec3 v,vec3 n){
  return pool(v*.65)*(.38+.62*max(dot(n,normalize(v)),0.));
 }
 void main(){
 vec3 v=wp-cameraPosition;
 float dist=length(v);
 float cutout=1.;
 bool leaves=kind>5.5&&kind<7.5;
 if(kind>6.2&&kind<6.45&&texture2D(needles,twig).a<.38)discard;
 if(leaves&&dist<10.){
  float coverage=leafCoverage(v,dist);
  float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  const float samples=float(${sampleCount});
  float count=coverage*samples;
  cutout=(floor(count)+step(threshold,fract(count)))/samples;
  if(cutout<=0.)discard;
 }
 vec3 d=v/dist,n=normalize(nrm);
 float sun=max(0.,dot(n,vec3(-.802,.49,-.32)));
 float lit=dist<68.?shade():1.;
 float up=n.y*.5+.5;
 vec3 c=col*(vec3(.53,.49,.59)+up*vec3(.30,.27,.24)+lit*sun*vec3(.75,.48,.185));
 c+=lit*sun*vec3(.115,.057,.018);
 c=mix(c,col*vec3(.28,.36,.60)*(.46+.48*up+sun*.35),dusk);
 if(dist<58.){
 vec3 p=wp;
 float lam=pool((p-vec3(clamp(p.x,-4.,4.),1.5,-.82))*vec3(.75,.87,1.3))
 +pool((p-vec3(clamp(p.x,7.,15.),2.1,-1.))*vec3(1.,.78,.86))
 +pool((p-vec3(clamp(p.x,7.,15.),2.3,-2.9))*.59);
 float x=clamp(floor((p.x+10.+4.5)/9.),0.,3.)*9.-10.;if(x<0.&&x>-9.)x=-2.79;
 lam+=pool((p-vec3(x,2.74,2.38))*.84)*1.65;
 c+=lam*(vec3(.068,.025,.008)+col*vec3(.61,.31,.11))*(.65+.68*dusk);
 }
 // Local finish on the cabin and Xiaoman. Negative modes are confined to home.js.
 if(kind<-.5){
  if(kind< -7.5){
   float fill=clamp(.4+.42*n.y+.23*n.z-.24*n.x,0.,1.);
   vec3 key=mix(vec3(.71,.652,.676),vec3(.52,.483,.535),dusk);
   c=col*(key+fill*vec3(.409,.381,.344));
   float collar=wp.y-.565;
   c*=.87+.13*smoothstep(.0,.22,abs(collar));
   c*=.79+.21*smoothstep(.01,.29,wp.y);
   float rim=pow(1.-abs(clamp(dot(d,n),-1.,1.)),3.);
   c+=rim*vec3(.16,.096,.042)*(.3+.7*fill);
   if(kind< -8.5){
    float rib=sin(wp.y*316.+2.5*sin(wp.x*28.))*cos(wp.x*185.);
    c*=vec3(.94,1.04,1.03)*(.98+rib*.045);
   }
  }else{
   vec3 overhead=vec3(11.5,3.04,-2.66)-wp;
   vec3 desk=vec3(10.172,2.085,-1.35)-wp;
   float ceiling=.86*(cabinLight(overhead,n)+cabinLight(overhead-vec3(3.4,0.,0.),n)+cabinLight(overhead+vec3(3.41,0.,0.),n));
   float task=pool(desk*1.69)*(.27+.73*max(dot(n,normalize(desk)),0.));
   float warm=ceiling*.87+task*1.08;
   float edge=abs(wp.z+2.64);
   float ambient=.77+.23*up;
   vec3 fill=mix(vec3(.855,.783,.737),vec3(.42,.414,.526),dusk)*ambient;
   fill+=vec3(.23,.16,.081)*sun*lit*(1.-dusk);
   fill+=vec3(.08,.093,.12)*smoothstep(.5,1.78,edge)*dusk;
   c=col*(fill+vec3(1.,.68,.36)*warm*(.68+.49*dusk));
   c+=vec3(.066,.038,.014)*warm;
   if(kind< -1.5&&dist<14.){
    float fade=1.-smoothstep(5.,14.,dist);
    if(kind> -2.5){
     // Elongated, slightly wavy growth rings along the boards.
     vec2 uv=vec2(wp.x+wp.z*.24,wp.z+wp.y*.93);
     float bend=noise(uv*vec2(1.8,6.));
     float grain=noise(vec2(uv.x*2.4,uv.y*82.+bend*3.5));
     c*=1.+fade*((grain-.5)*.245+(bend-.5)*.14);
    }else if(kind> -5.5){
     vec2 uv=vec2(wp.x+wp.z*.49,wp.y+wp.z);
     float weave=sin(uv.x*390.)*cos(uv.y*420.);
     c*=1.+fade*(weave*.048*(1.-smoothstep(1.,3.,dist))+(noise(uv*117.)-.5)*.106);
     if(kind< -3.5&&kind> -4.5)c+=vec3(.064,.036,.018)*(.9-.5*dusk);
     if(kind< -4.5){
      vec2 q=abs(wp.xz-vec2(11.12,-2.637));
      float line=abs(fract(q.x*4.)-.5)*.24+abs(q.y-.635);
      c=mix(c,vec3(.92,.717,.465)*fill,fade*.86*(1.-smoothstep(.009,.016,abs(line-.083))));
     }
    }
   }
   c*=1.-.22*smoothstep(1.25,1.72,edge)*(1.-smoothstep(.72,1.38,wp.y));
   c-=.63*max(c-.82,vec3(0.));
   if(kind< -5.5)c=col*(.93+.06*up)+vec3(.03,.026,.01);
  }
 }
 if(kind>.5&&kind<1.5){
 c=col;
 if(wp.z>-.61&&wp.z<-.25&&wp.y<2.69&&wp.y>.73){
 float g=1.-smoothstep(.07,1.48,abs(wp.y-1.68));
 c*=mix(vec3(.92,.54,.4),vec3(1.1,1.12,1.06),g);
 c+=vec3(.045,.05,.08)*sin(wp.x*4.);
 }
 }
 if(kind>2.5&&kind<3.5){
 vec2 uv=wp.xz*vec2(2.,4.);
 float rip=noise(uv+tm*.43)*.65+noise(uv*3.-tm*.61)*.35;
 float k=abs(dot(normalize(vec2(d.x,d.z)),normalize(sund.xz)) - 1.);
 float refl=exp(-k*17.);
 c=mix(vec3(.21,.32,.43),vec3(.85,.56,.46),refl)*(.68+rip*.53);
 c=mix(c,c*vec3(.16,.32,.59),dusk);
 c+=mix(vec3(1.,.72,.32),vec3(.52,.72,.97),dusk)*smoothstep(.61,.76,rip)*exp(-k*95.)*1.65;
 }
 if(kind>3.5&&kind<4.5)c+=vec3(1.,.68,.37)*pow(max(0.,dot(d,sund)),8.)*.46*(1.-dusk);
 if(leaves){
  float through=pow(max(dot(d,sund),0.),4.);
  float edge=.4+.6*(1.-abs(dot(n,d)));
  vec3 scatter=kind<6.5?vec3(.115,.127,.064):vec3(.202,.121,.041);
  c=mix(c,col*vec3(.79,.742,.72)*mix(1.,.38,dusk),.21);
  c+=scatter*(.14+through*.96)*edge*(1.-dusk);
 }
 // Train glass, dark mullions and lamps stay independent of the village lights.
 if(kind>7.5&&kind<8.5){
  float rim=smoothstep(1.19,1.63,twig.y);
  float warmth=.82+.15*dusk;
  c=col*mix(vec3(.58,.46,.43),vec3(1.,.97,.94),rim)*warmth;
  if(abs(twig.x)<2.65){
   float pane=fract((twig.x+.533)/1.066)-.5;
   float seat=1.-smoothstep(1.37,1.41,twig.y+.42*pow(abs(pane),2.));
   c*=1.-.27*seat;
  }
  c+=vec3(.084,.075,.062)*pow(1.-abs(dot(n,d)),2.);
 }
 if(kind>8.5&&kind<9.5)c=col*vec3(1.,.984,.93);
 if(kind>9.5){
  // Soft sky reflection across the cab glass, with a dim dashboard below.
  float height=twig.y+d.y*.34;
  float band=abs(fract((twig.x-.73*twig.y)*.793)-.46);
  c=mix(vec3(.41,.265,.196),vec3(.415,.391,.474),smoothstep(1.34,2.07,height));
  c+=vec3(.13,.112,.085)*(1.-smoothstep(.065,.12,band));
  c+=vec3(.255,.134,.063)*exp(-abs(twig.y-1.43)*8.);
  c*=mix(vec3(1.),vec3(.63,.62,.74),dusk);
 }
 if(kind>4.5&&kind<5.5){
 float k=fract(floor(wp.x*.24)*.51+floor(wp.z*.22)*.33)*.76;
 c=mix(col*.25,col*1.51,smoothstep(k,k+.2,dusk));
 }
 // Surface effects only during precipitation. Leave sheltered wood and the cabin dry.
 bool bank=kind>2.5&&kind<3.5;
 float wet=weather.x,flakes=weather.y;
 bool outside=kind>=0.&&!(abs(wp.x+.25)<5.38&&wp.z> -6.6&&wp.z<2.04&&wp.y<3.01)
    &&!(wp.x>6.34&&wp.x<17.26&&abs(wp.z+2.64)<1.91&&wp.y<3.42);
 if(wet>.001&&bank&&dist<62.){
  vec2 cell=wp.xz*1.27;
  float seed=hash(floor(cell)),age=fract(tm*(1.42+.43*seed)+seed*17.);
  float r=length(fract(cell)-.5+vec2(seed-.5,hash(floor(cell)+8.)-.5)*.22);
  float radius=r-.382*age;
  float edge=1.-smoothstep(.008,.029+dist*.00063,abs(radius));
  c=mix(c,c*vec3(.7,.818,.94),wet*.71);
  c+=wet*vec3(.36,.411,.43)*edge*(1.-age)*smoothstep(.0,.091,age);
 }
 if(outside&&!bank&&(wet+flakes)>.001&&dist<86.&&(kind<.5||leaves||abs(kind-4.)<.25)){
  float blot=noise(wp.xz*1.82+wp.y*.46);
  float faceUp=smoothstep(.17,.85,n.y+.31*(blot-.5));
  if(wet>.001){
   c*=1.-wet*(.07+.155*faceUp);
   float sheen=faceUp*pow(1.-abs(dot(d,n)),2.);
   c+=vec3(.119,.14,.18)*sheen*wet*(.6+blot);
   if(wp.y>-.1&&wp.y<.09&&abs(wp.z-2.51)<.69){
    float lampX=wp.x< -6.?-10.:(wp.x<2.61?-2.79:(wp.x<12.5?8.:17.));
    c+=vec3(.39,.219,.07)*wet*blot*exp(-abs(wp.x-lampX)*1.58);
   }
  }
  if(flakes>.001){
   float stick=faceUp*smoothstep(.15,.72,blot+.18*noise(wp.xz*.46));
   vec3 frost=mix(vec3(.94,.907,.897),vec3(.504,.579,.71),dusk);
   c=mix(c,frost,flakes*stick*(leaves?.63:.73));
  }
 }
 float fog=1.-exp(-max(dist-9.,0.)*.0116);
 fog+=.18*exp(-max(wp.y,0.)*.17)*smoothstep(26.,85.,dist);
 float a=max(0.,dot(d,sund));
 vec3 mist=mix(mix(vec3(.50,.39,.56),vec3(.81,.5,.43),pow(a,6.)),vec3(.125,.169,.315),dusk);
 c=mix(c,mix(mist,haze(d),smoothstep(35.,196.,dist)),min(fog,.965));
 c+=vec3(.22,.097,.026)*pow(a,14.)*(1.-dusk)*smoothstep(5.,57.,dist);
 if(weather.x+weather.y+weather.z>.001){
  // Soft, height-dependent veils: stronger in hollows than above the ridgelines.
  float ground=exp(-max(wp.y-1.,0.)*.088);
  float farView=smoothstep(6.,64.,dist);
  bool litWindow=(kind>.5&&kind<1.5)||(kind>4.5&&kind<5.5)||kind>7.5;
  vec3 air=mix(vec3(.742,.749,.84),vec3(.265,.345,.486),dusk);
  float veil=(wet*.228+flakes*.246)*(.32+.68*ground)*farView;
  if(weather.z>.001){
   float layer=noise(wp.xz*.042+vec2(tm*.009,wp.y*.083));
   float low=exp(-abs(wp.y-2.5-layer*4.)*.168);
   veil+=weather.z*(.083*farView+(.27+.265*layer)*low*smoothstep(4.,43.,dist));
   air+=vec3(.086,.038,.045)*weather.z;
  }
  if(kind>=0.&&!litWindow){
   vec3 cool=mix(vec3(.717,.865,1.02),vec3(.872,.941,1.044),dusk);
   c*=mix(vec3(1.),cool,(wet+.53*flakes)*(.61+.39*farView));
  }
  c=mix(c,air,veil*(litWindow?.29:1.));
 }
 gl_FragColor=vec4(c,cutout);
 }`});
const colors=new Map();
function rgb(c,m=1){
 if(typeof c==='string'){if(!colors.has(c)){let n=parseInt(c,16);colors.set(c,[n>>16,(n>>8)&255,n&255])}c=colors.get(c)}
 return m===1?c:[c[0]*m,c[1]*m,c[2]*m]
}
let positions=[],tints=[],modes=[];
function tri(a,b,c,t,f=0){
 positions.push(...a,...b,...c);
 if(Array.isArray(t[0])) tints.push(...t[0],...t[1],...t[2]);else{t=rgb(t);tints.push(...t,...t,...t)}
 modes.push(f,f,f)
}
function quad(a,b,c,d,t,f=0){tri(a,b,c,t,f);tri(a,c,d,t,f)}
function batch(parent=scene){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('tint',new T.Uint8BufferAttribute(tints.map(x=>min(255,max(0,x))),3,true));
 g.setAttribute('mode',new T.Float32BufferAttribute(modes,1));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,mat);parent.add(mesh);
 positions=[];tints=[];modes=[];return mesh
}
function box(x,y,z,w,h,d,t,f=0,rz=0,ry=0){
 let a=cos(rz),b=sin(rz),s=sin(ry),c=cos(ry);
 function pt(i,j,k){let u=i*w*a-j*h*b;return [x+(u*c+k*d*s)*.5,y+(i*w*b+j*h*a)*.5,z+(k*d*c-u*s)*.5]}
 let A=pt(-1,-1,1),B=pt(1,-1,1),C=pt(1,1,1),D=pt(-1,1,1),E=pt(-1,-1,-1),F=pt(1,-1,-1),G=pt(1,1,-1),H=pt(-1,1,-1);
 quad(A,B,C,D,t,f);quad(F,E,H,G,t,f);quad(D,C,G,H,t,f);quad(E,F,B,A,t,f);quad(B,F,G,C,t,f);quad(E,A,D,H,t,f)
}
function rod(a,b,r,t,r2=r,N=7,f=0){
 let v=new V(...b).sub(new V(...a)).normalize(),u=new V(0,1,0);
 if(abs(v.y)>.96)u.set(1,0,0);
 u.cross(v).normalize();let w=v.clone().cross(u),A,B;
 for(let i=0;i<=N;i++){
 let o=u.clone().multiplyScalar(cos(i*tau/N)).addScaledVector(w,sin(i*tau/N));
 let C=[a[0]+o.x*r,a[1]+o.y*r,a[2]+o.z*r],D=[b[0]+o.x*r2,b[1]+o.y*r2,b[2]+o.z*r2];
 if(i){tri(A,C,D,t,f);if(r2){tri(A,D,B,t,f);tri(b,B,D,t,f)}}
 A=C;B=D
 }
}
const shapes=[0,1,2].map(i=>new T.IcosahedronGeometry(1,i).attributes.position.array);
function ball(x,y,z,rx,ry,rz,t,detail=0,f=0,rough=0){
 let arr=shapes[detail];
 function p(i){let m=1+rough*sin(39*arr[i]+17*arr[i+1]+23*arr[i+2]+x);return [x+rx*arr[i]*m,y+ry*arr[i+1]*m,z+rz*arr[i+2]*m]}
 for(let i=0;i<arr.length;i+=9)tri(p(i),p(i+3),p(i+6),t,f)
}
function line(a,b,r,t,f=0){rod(a,b,r,t,r,5,f)}
function canvasMap(w,h,draw){
 let e=document.createElement('canvas');e.width=w;e.height=h;draw(e.getContext('2d'),w,h);
 const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const haloTex=canvasMap(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.59,.33,.18,.1,.053,.026,.012,0].forEach((v,i)=>g.addColorStop(i/8,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,128,128)});
const halos=[];
function glow(x,y,z,size,str=.55,color=0xff8935,parent=scene){
 let m=new T.SpriteMaterial({map:haloTex,transparent:true,color,opacity:str,depthWrite:false,blending:T.AdditiveBlending});
 let o=new T.Sprite(m);o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);halos.push([o,str]);return o
}
function bake(){
 const old=scene.overrideMaterial;
 scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});
 const hide=[];scene.traverse(o=>{if(o.material&&o.material!==mat){hide.push(o);o.visible=false}});
 renderer.setRenderTarget(depthTarget);renderer.render(scene,shadowCamera);renderer.setRenderTarget(null);
 hide.forEach(o=>o.visible=true);scene.overrideMaterial.dispose();scene.overrideMaterial=old
}
