'use strict';
// Lamplight Radio. Metadata is available even with no audio connection.
(()=>{
 const durations=[126,122,78.12,117,129.32];
 const offline=location.protocol==='file:';
 const version=document.currentScript?.src?new URL(document.currentScript.src).search:'';
 let loading=false,failed=false;
 const titles=['山谷来风','无事发生的下午','下一站，晚霞','雨落在旧车厢','今夜有人留灯'];
 Object.assign(icons,{
  buffering:'<path d="M6 3h12M6 21h12M7 3v3q0 3 5 6 5-3 5-6V3M7 21v-3q0-3 5-6 5 3 5 6v3"/>',
  radio:'<path d="M4 7.8h16q1.8 0 1.8 2v9.1q0 1.8-2 1.8H4q-2 0-2-2V10q0-2.2 2-2.2ZM5 7.5l13-5M5.4 11h13.3M6 14.3v3.2m3-3.2v3.2m3-3.2v3.2"/><circle cx="17.4" cy="15.9" r="2.05"/>',
  play:'<path d="M7 4l12 8-12 8z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3.2"/>',
  prev:'<path d="M5 5v14M19 5 8 12l11 7Z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l11 7-11 7Z" fill="currentColor"/>',
  repeat:'<path d="M17 2l4 4-4 4m4-4H8q-5 0-5 5m4 11-4-4 4-4m-4 4h13q5 0 5-5"/>',
  one:'<path d="M17 2l4 4-4 4m4-4H8q-5 0-5 5m4 11-4-4 4-4m-4 4h13q5 0 5-5M10.5 10.5l2-1.5v6"/>'
 });
 const toggle=button('radio','留灯电台'),tray=stationTray(toggle,'radioTray'),panel=tray.panel;
 panel.innerHTML=`
 <div class="radioName"><i></i>LAMPLIGHT RADIO<span role="status">留灯电台</span></div>
 <div class="tuner" aria-hidden="true"></div>
 <button id="trackToggle" class="radioTitle" aria-haspopup="listbox" aria-controls="trackList" aria-expanded="false">
  <small aria-hidden="true"></small><strong aria-live="polite"></strong>${svg('loudness')}
 </button>
 <div id="trackList" role="listbox" aria-label="留灯电台曲目" hidden></div>

 <div class="scrub"><time>0:00</time><input type="range" min="0" step="0.1" value="0" aria-label="播放进度"><time>0:00</time></div>
 <div class="transport">
 <button id="radioLoop"></button><button id="radioPrev" title="上一首" aria-label="上一首">${svg('prev')}</button>
 <button id="radioPlay"></button>
 <button id="radioNext" title="下一首" aria-label="下一首">${svg('next')}</button><button id="radioMute"></button>
 </div>
 <div class="musicLevel"><label for="radioVolume">音乐音量</label><input type="range" id="radioVolume" min="0" max="100" value="52"><output></output></div>`;
 const el=q=>panel.querySelector(q),list=el('#trackList'),seek=el('.scrub input'),volume=el('#radioVolume');
 const picker=el('#trackToggle'),title=picker.querySelector('strong');
 const play=el('#radioPlay'),loop=el('#radioLoop'),mute=el('#radioMute');
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 let index=0,current=null,playing=false,one=false,muted=false,level=.52,lastLevel=.52,bus=null;
 // Keep track selection in the same glass panel, including on rotated screens.
 const rows=titles.map((name,i)=>{
  const row=document.createElement('button');
  row.type='button';row.setAttribute('role','option');row.tabIndex=-1;
  row.innerHTML='<span class="trackNo">0'+(i+1)+'</span><span>'+name+'</span><i aria-hidden="true"></i><time>'+clock(durations[i])+'</time>';
  row.onclick=()=>{showList(false,true);if(i!==index)select(i);else if(!playing&&!loading)start()};
  list.append(row);return row
 });
 function focusRow(i){
  rows.forEach((row,n)=>row.tabIndex=n===i?0:-1);
  rows[i].focus({preventScroll:true});
  rows[i].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function showList(open,refocus=false){
  picker.setAttribute('aria-expanded',String(open));
  panel.classList.toggle('showList',open);list.hidden=!open;
  if(open)focusRow(index);
  else{
   panel.scrollTop=0;
   if(refocus)picker.focus({preventScroll:true})
  }
 }
 picker.onclick=()=>showList(list.hidden);
 picker.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();showList(true)
  }
 };
 panel.addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target.closest('button'))e.stopPropagation();
  if(list.hidden)return;
  const n=rows.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();showList(false,true);return}
  if(n<0)return;
  const next={ArrowDown:(n+1)%rows.length,ArrowUp:(n+rows.length-1)%rows.length,Home:0,End:rows.length-1}[e.key];
  if(next!==undefined){e.preventDefault();focusRow(next)}
 });
 new MutationObserver(()=>{if(panel.hidden&&!list.hidden)showList(false)})
  .observe(panel,{attributes:true,attributeFilter:['hidden']});
 function label(b,icon,name){
  b.innerHTML=svg(icon);b.title=name;b.setAttribute('aria-label',name)
 }
 function display(){
  label(play,loading?'buffering':playing?'pause':'play',loading?'取消加载':playing?'暂停':failed?'重试播放':'播放');
  el('.radioName span').textContent=loading?'加载中…':failed?'点播放重试':'留灯电台';
  label(loop,one?'one':'repeat',one?'单曲循环 · 切换到列表循环':'列表循环 · 切换到单曲循环');
  loop.setAttribute('aria-pressed',String(one));
  toggle.classList.toggle('onAir',playing);panel.classList.toggle('onAir',playing);
  rows.forEach((row,i)=>{
   row.setAttribute('aria-selected',String(i===index));
   row.setAttribute('aria-label',titles[i]+(i===index?(playing?'，正在播放':'，当前曲目'):''))
  });
  const changed=title.textContent!==titles[index];
  if(changed){
   title.textContent=titles[index];picker.querySelector('small').textContent='0'+(index+1);
   picker.setAttribute('aria-label','选择曲目，当前为'+titles[index]);
   el('.tuner').style.setProperty('--dial',(10+20*index)+'%');
   if(!panel.hidden&&title.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    title.animate([{opacity:.25,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
  }
  toggle.title='留灯电台 · '+titles[index];
  seek.max=durations[index];
  el('.scrub time:last-child').textContent=clock(+seek.max)
 }
 function levelChange(){
  const off=muted||!level;
  label(mute,off?'silent':'speaker',off?'取消音乐静音':'音乐静音');
  mute.setAttribute('aria-pressed',String(off));
  el('output').value=off?'静音':volume.value+'%';
  if(bus)bus.music.gain.setTargetAtTime(off?0:level*.89,bus.ctx.currentTime,.039)
 }
 function progress(s){
  seek.value=s;el('.scrub time').textContent=clock(s);
  seek.style.setProperty('--elapsed',(100*s/+seek.max)+'%')
 }
 function fade(deck,to,seconds){
  const now=bus.ctx.currentTime,param=deck.gain.gain;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value,now);param.linearRampToValueAtTime(to,now+seconds)
 }
 function retire(deck){
  if(!deck)return;
  clearTimeout(deck.stop);clearTimeout(deck.timer);
  fade(deck,0,.45);
  setTimeout(()=>{
   deck.audio.pause();deck.node.disconnect();deck.gain.disconnect();
   deck.audio.removeAttribute('src');deck.audio.load();
   if(deck.url.startsWith('blob:'))URL.revokeObjectURL(deck.url)
  },490)
 }
 // Only file:// uses the embedded MP3s. A directory opened offline can load
 // the existing bundle locally without blocking creation of the controls.
 let localScript;
 function loadLocal(){
  if(!offline||typeof stationSongs!=='undefined'||localScript)return;
  localScript=document.createElement('script');
  localScript.src='radio-music.js';
  localScript.onload=localScript.onerror=()=>{
   localScript.remove();localScript=null;
   if(loading&&!current){
    if(typeof stationSongs==='undefined')fail();else start()
   }
  };
  document.head.append(localScript)
 }
 function source(){
  if(!offline)return 'music/0'+(index+1)+'.mp3'+version;
  const raw=atob(stationSongs[index].data),bytes=new Uint8Array(raw.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 }
 function state(next){
  playing=next==='playing';loading=next==='loading';failed=next==='failed';
  clearTimeout(current?.timer);
  if(loading&&current)current.timer=setTimeout(fail,18000);
  display()
 }
 function fail(){
  const deck=current;current=null;retire(deck);
  state('failed');toast('电台暂时无法播放，请点播放重试。')
 }
 function open(){
  const url=source(),audio=new Audio(),gain=bus.ctx.createGain(),node=bus.ctx.createMediaElementSource(audio);
  gain.gain.value=0;node.connect(gain).connect(bus.music);
  const deck=current={audio,node,gain,url,attempt:0,ready:false};
  audio.ontimeupdate=()=>{
   if(deck===current&&playing&&!seek.dataset.dragging&&!seek.matches(':active'))progress(audio.currentTime)
  };
  audio.onseeked=()=>{if(deck===current&&playing)fade(deck,1,.074)};
  audio.onended=()=>{if(deck===current&&(playing||loading))select(one?index:index+1)};
  audio.onerror=()=>{if(deck===current)fail()};
  audio.onwaiting=()=>{if(deck===current&&playing&&!audio.paused)state('loading')};
  audio.onplaying=()=>{
   if(deck===current&&deck.ready&&loading&&!audio.paused){state('playing');fade(deck,1,.1)}
  };
  audio.onpause=()=>{
   if(deck===current&&audio.paused&&!audio.ended&&playing)state('paused')
  };
  audio.src=url;
  if(+seek.value)audio.currentTime=+seek.value;
  return deck
 }
 function start(){
  if(offline&&typeof stationSongs==='undefined'){state('loading');loadLocal();return}
  try{
   // Both resume() and play() must be called within the same user gesture.
   bus=radioOutput();
   if(!bus){fail();return}
   const ready=bus.ready;
   levelChange();
   const deck=current||open(),attempt=++deck.attempt;
   clearTimeout(deck.stop);deck.ready=false;state('loading');
   const active=()=>deck===current&&attempt===deck.attempt;
   Promise.all([ready,deck.audio.play()]).then(()=>{
    if(!active())return;
    if(bus.ctx.state!=='running'||deck.audio.paused){fail();return}
    deck.ready=true;
    if(deck.audio.readyState>=3){state('playing');fade(deck,1,.46)}
   }).catch(()=>{if(active())fail()})
  }catch{fail()}
 }
 function pause(){
  const deck=current;
  state('paused');
  if(!deck)return;
  deck.attempt++;deck.ready=false;
  fade(deck,0,.115);
  deck.stop=setTimeout(()=>{
   if(deck===current&&!playing&&!loading){deck.audio.pause();progress(deck.audio.currentTime)}
  },130)
 }
 function select(i){
  retire(current);current=null;index=(i+titles.length)%titles.length;
  state('paused');progress(0);start()
 }
 play.onclick=()=>playing||loading?pause():start();
 el('#radioPrev').onclick=()=>select(index-1);
 el('#radioNext').onclick=()=>select(index+1);
 loop.onclick=()=>{one=!one;display()};
 bindStationRange(seek);bindStationRange(volume);
 function seekTo(){
  const t=Math.min(+seek.value,+seek.max-.08);
  progress(t);
  if(!current)return;
  try{current.audio.currentTime=t}catch{fail()}
 }
 seek.oninput=()=>{if(seek.dataset.dragging)progress(+seek.value);else seekTo()};
 if(gameView.phone)seek.onchange=seekTo;
 mute.onclick=()=>{
  if(!level){level=lastLevel;volume.value=Math.round(level*100);muted=false}
  else muted=!muted;
  levelChange()
 };
 volume.oninput=()=>{level=+volume.value/100;if(level)lastLevel=level;muted=false;levelChange()};
 display();levelChange();progress(0);loadLocal()
})();
