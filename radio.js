'use strict';
// Lamplight Radio. The MP3s are bundled for file:// playback. Decode only
// the current track, with a short overlap on the outgoing deck.
(()=>{
 const titles=['山谷来风','无事发生的下午','下一站，晚霞','雨落在旧车厢','今夜有人留灯'];
 Object.assign(icons,{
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
 <div class="radioName"><i></i>LAMPLIGHT RADIO<span>留灯电台</span></div>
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
  row.innerHTML='<span class="trackNo">0'+(i+1)+'</span><span>'+name+'</span><i aria-hidden="true"></i><time>'+clock(stationSongs[i].duration)+'</time>';
  row.onclick=()=>{showList(false,true);if(i!==index)select(i);else if(!playing)start()};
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
  label(play,playing?'pause':'play',playing?'暂停':'播放');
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
   if(!panel.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    title.animate([{opacity:.25,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
  }
  toggle.title='留灯电台 · '+titles[index];
  seek.max=stationSongs[index].duration;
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
  clearTimeout(deck.stop);
  fade(deck,0,.45);
  setTimeout(()=>{
   deck.audio.pause();deck.node.disconnect();deck.gain.disconnect();
   deck.audio.removeAttribute('src');deck.audio.load();URL.revokeObjectURL(deck.url)
  },490)
 }
 function open(){
  bus=radioOutput();if(!bus)return false;
  levelChange();
  if(current)return true;
  const raw=atob(stationSongs[index].data),bytes=new Uint8Array(raw.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
  const audio=new Audio(url),gain=bus.ctx.createGain(),node=bus.ctx.createMediaElementSource(audio);
  gain.gain.value=0;node.connect(gain).connect(bus.music);
  const deck=current={audio,node,gain,url};
  audio.ontimeupdate=()=>{if(deck===current&&playing&&!seek.matches(':active'))progress(audio.currentTime)};
  audio.onseeked=()=>{if(deck===current&&playing)fade(deck,1,.074)};
  audio.onended=()=>{if(deck===current&&playing)select(one?index:index+1)};
  return true
 }
 function start(){
  if(!open())return;
  const deck=current;
  clearTimeout(deck.stop);playing=true;display();
  deck.audio.play().then(()=>{
   if(deck===current&&playing)fade(deck,1,.46)
  }).catch(()=>{
   if(deck===current&&playing){
    playing=false;display();toast('电台暂时无法播放，请再点一次播放。')
   }
  })
 }
 function pause(){
  playing=false;display();
  const deck=current;
  fade(deck,0,.115);
  deck.stop=setTimeout(()=>{
   if(deck===current&&!playing){deck.audio.pause();progress(deck.audio.currentTime)}
  },130)
 }
 function select(i){
  retire(current);current=null;index=(i+titles.length)%titles.length;
  display();progress(0);start()
 }
 play.onclick=()=>playing?pause():start();

 el('#radioPrev').onclick=()=>select(index-1);
 el('#radioNext').onclick=()=>select(index+1);
 loop.onclick=()=>{one=!one;display()};
 seek.oninput=()=>{
  if(!open())return;
  const t=Math.min(+seek.value,+seek.max-.08);
  if(playing)fade(current,0,.012);
  current.audio.currentTime=t;progress(t)
 };
 mute.onclick=()=>{
  if(!level){level=lastLevel;volume.value=Math.round(level*100);muted=false}
  else muted=!muted;
  levelChange()
 };
 volume.oninput=()=>{level=+volume.value/100;if(level)lastLevel=level;muted=false;levelChange()};
 display();levelChange();progress(0)
})();
