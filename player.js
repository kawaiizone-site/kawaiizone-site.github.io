/* KawaiiZone test player: hls.js + quality / subtitle / audio selectors + live stats. Reads window.KZ_MEDIA. */
(function(){
let C=window.KZ_MEDIA,$=s=>document.querySelector(s),SRC=null,EPI=0;
async function loadSrc(){if(SRC)return SRC;const S=window.KZ_SOURCE||{};const h={};if(S.key)h[S.keyHeader||'Authorization']=(S.keyPrefix||'')+S.key;
 try{const r=await fetch(S.url||'media/sample-source.json',{headers:h});if(!r.ok)throw 0;SRC=await r.json();SRC.custom=!!S.url}catch(e){SRC={title:'Source unavailable',note:'Could not load the connected source.',episodes:[],err:1}}return SRC}
let hls,t0,stats;
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
async function mount(host){
  destroy();const SR=await loadSrc();
  if(!SR.episodes.length){host.innerHTML='<div class="pl"><p class="pn">'+SR.note+'</p></div>';return}
  const ep=SR.episodes[EPI]||SR.episodes[0];C={title:ep.title,note:(SR.note||'')+(SR.custom?' · You are responsible for having the rights to this source.':''),hls:ep.hls,mp4:ep.mp4,poster:ep.poster||'',subtitles:ep.subtitles||[],audioLabels:ep.audio||{}};
  host.innerHTML=`<div class="pl">${SR.episodes.length>1?'<label class="epl">Episode <select id="kzep">'+SR.episodes.map((e,i)=>`<option value="${i}" ${i===EPI?'selected':''}>${e.title}</option>`).join('')+'</select></label>':''}<div class="pv"><video id="kzv" playsinline controls crossorigin="anonymous" ${C.poster?`poster="${C.poster}"`:''}></video>
  <div class="spin" id="kzs"><i></i><span id="kzst">Loading…</span></div>
  <div class="stat" id="kzstat"></div></div>
  <div class="ctl"><label>Quality<select id="kzq"><option value="-1">Auto</option></select></label>
  <label>Subtitles<select id="kzsub"></select></label>
  <label>Audio / dub<select id="kza"></select></label></div>
  ${(ep.downloads||[]).length?'<div class="dls">'+ep.downloads.map(d=>`<a class="mini" href="${d.url}" target="_blank" rel="noopener" download>⬇ ${d.label}</a>`).join('')+'</div>':''}<p class="pn">${C.note}</p></div>`;
  const eps=$('#kzep');if(eps)eps.onchange=()=>{EPI=+eps.value;mount(host)};
  const v=$('#kzv');
  C.subtitles.forEach(s=>{const t=document.createElement('track');t.kind='subtitles';t.srclang=s.lang;t.label=s.label;t.src=s.src;v.appendChild(t)});
  const sub=$('#kzsub');sub.innerHTML='<option value="-1">Off</option>'+C.subtitles.map((s,i)=>`<option value="${i}">${s.label}</option>`).join('');
  const di=Math.max(0,C.subtitles.findIndex(s=>s.default));sub.value=C.subtitles.some(s=>s.default)?di:-1;
  const setSub=()=>{const i=+sub.value;[...v.textTracks].forEach((t,k)=>t.mode=k===i?'showing':'disabled')};
  sub.onchange=setSub;v.addEventListener('loadedmetadata',setSub);setTimeout(setSub,300);
  stats={start:null,stalls:0,levelSwitches:0};t0=performance.now();
  const spin=$('#kzs'),st=$('#kzst');
  v.addEventListener('waiting',()=>{spin.hidden=false;st.textContent='Buffering…';stats.stalls++});
  v.addEventListener('playing',()=>{spin.hidden=true;if(stats.start==null)stats.start=Math.round(performance.now()-t0)});
  v.addEventListener('canplay',()=>{spin.hidden=true;if(stats.start==null)stats.start=Math.round(performance.now()-t0)});
  if(!C.hls&&C.mp4){v.src=C.mp4;$('#kzq').disabled=true;$('#kza').disabled=true}
  else if(window.Hls&&Hls.isSupported()){
    hls=new Hls({enableWorker:true,capLevelToPlayerSize:false,maxBufferLength:30});
    hls.loadSource(C.hls);hls.attachMedia(v);
    hls.on(Hls.Events.MANIFEST_PARSED,(e,d)=>{
      const q=$('#kzq');d.levels.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(l.height||'?')+'p · '+Math.round(l.bitrate/1000)+' kbps';q.appendChild(o)});
      stats.manifest=Math.round(performance.now()-t0);st.textContent='Starting…'});
    hls.on(Hls.Events.AUDIO_TRACKS_UPDATED,()=>fillAudio());hls.on(Hls.Events.AUDIO_TRACK_SWITCHED,()=>{const a=$('#kza');if(hls.audioTrack>=0)a.value=hls.audioTrack});
    hls.on(Hls.Events.LEVEL_SWITCHED,()=>stats.levelSwitches++);
    hls.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal){st.textContent='Playback error: '+d.details;spin.hidden=false}});
    $('#kzq').onchange=e=>{hls.currentLevel=+e.target.value};
    $('#kza').onchange=e=>{hls.audioTrack=+e.target.value};
  }else if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=C.hls;$('#kzq').disabled=true;$('#kza').disabled=true}
  else{st.textContent='This browser cannot play HLS'}
  function fillAudio(){const a=$('#kza');a.innerHTML=hls.audioTracks.map((t,i)=>`<option value="${i}">${C.audioLabels[t.lang]||t.name}</option>`).join('');a.value=hls.audioTrack>=0?hls.audioTrack:0}
  stats.timer=setInterval(()=>{if(!document.body.contains(v))return destroy();
    const b=v.buffered,end=b.length?b.end(b.length-1):0,buf=Math.max(0,end-v.currentTime);
    const lv=hls&&hls.levels[hls.currentLevel];
    const q=v.getVideoPlaybackQuality?v.getVideoPlaybackQuality():{};
    $('#kzstat').innerHTML=`Startup ${stats.start==null?'…':stats.start+' ms'}<br>Quality ${lv?lv.height+'p':'-'} ${$('#kzq').value==='-1'?'(auto)':''}<br>Buffer ${buf.toFixed(1)} s<br>Bandwidth ${hls&&hls.bandwidthEstimate?(hls.bandwidthEstimate/1e6).toFixed(1)+' Mbps':'-'}<br>Dropped ${q.droppedVideoFrames||0} · stalls ${stats.stalls}`},500);
}
function destroy(){if(stats&&stats.timer)clearInterval(stats.timer);if(hls){hls.destroy();hls=null}}
window.KZPlayer={mount,destroy};
})();
