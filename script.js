const API='https://graphql.anilist.co';
const F=`id title{romaji english} coverImage{large extraLarge color} bannerImage averageScore genres format episodes seasonYear status description(asHtml:false) trailer{id site} studios(isMain:true){nodes{name}} externalLinks{site url type} siteUrl`;
const Q=`query($s:[MediaSort],$g:String,$q:String,$n:Int){Page(perPage:$n){media(type:ANIME,sort:$s,genre:$g,search:$q,isAdult:false){${F}}}}`;
const $=s=>document.querySelector(s);
const GENRES=['Action','Adventure','Comedy','Drama','Fantasy','Romance','Sci-Fi','Slice of Life','Horror','Mystery'];
const cache={};
async function load(vars){const k=JSON.stringify(vars);if(cache[k])return cache[k];
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:Q,variables:vars})});
 if(!r.ok)throw new Error('AniList '+r.status);const j=await r.json();if(j.errors)throw new Error(j.errors[0].message);return cache[k]=j.data.Page.media}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=m=>m.title.english||m.title.romaji;
const clean=h=>(h||'No synopsis available.').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').trim();
const byId={};
function card(m){byId[m.id]=m;const sc=m.averageScore?`<span class="sc">★ ${(m.averageScore/10).toFixed(1)}</span>`:'';
 return `<button class="card" data-id="${m.id}" style="background-color:${esc(m.coverImage.color||'#2a1d19')}"><img src="${esc(m.coverImage.large)}" alt="${esc(title(m))} poster" loading="lazy">${sc}<span class="meta"><span class="t">${esc(title(m))}</span><span class="s">${esc([m.format,m.seasonYear].filter(Boolean).join(' · '))}</span></span></button>`}
const skel=n=>Array.from({length:n},()=>'<div class="card sk"></div>').join('');
async function fill(sel,vars){const el=$(sel);el.innerHTML=skel(8);try{const d=await load(vars);el.innerHTML=d.map(card).join('');return d}catch(e){showErr(e);el.innerHTML=''}}
function showErr(e){const x=$('#err');x.hidden=false;x.textContent='Could not load data right now ('+e.message+'). Please try again in a minute.'}
function open(id){const m=byId[id];if(!m)return;curM=m;
 const t=m.trailer&&m.trailer.site==='youtube'?m.trailer.id:null;
 const stream=m.externalLinks.filter(l=>l.type==='STREAMING');
 const official=m.externalLinks.find(l=>l.site==='Official Site');
 const studio=(m.studios.nodes[0]||{}).name;
 const vid=t?`<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(t)}?rel=0" title="${esc(title(m))} trailer" allow="accelerometer;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe></div>`:`<div class="vid" style="background-image:url(${esc(m.bannerImage||m.coverImage.extraLarge)})"><div class="novid">No official trailer listed for this title</div></div>`;
 $('#detail').innerHTML=`${vid}<div class="body"><img class="pos" src="${esc(m.coverImage.extraLarge||m.coverImage.large)}" alt=""><div><h3>${esc(title(m))}</h3>
 <p class="sub">${m.averageScore?`<b>★ ${(m.averageScore/10).toFixed(1)}</b> · `:''}${esc([m.format,m.seasonYear,m.episodes?m.episodes+' episodes':'',studio].filter(Boolean).join(' · '))}</p>
 <div class="tags">${m.genres.map(g=>`<span>${esc(g)}</span>`).join('')}</div>
 <p class="syn">${esc(clean(m.description))}</p>
 <div class="where"><h4>Player</h4><div class="links"><a href="#" class="alt" id="playSample">▶ Play sample episode (player test)</a></div></div><div class="where"><h4>Where to watch (official)</h4><div class="links">${stream.length?stream.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.site)}</a>`).join(''):'<span class="none">No official streaming link listed yet.</span>'}${official?`<a class="alt" href="${esc(official.url)}" target="_blank" rel="noopener">Official site</a>`:''}<a class="alt" href="${esc(m.siteUrl)}" target="_blank" rel="noopener">AniList page</a></div></div></div></div>`;
 $('#modal').hidden=false;document.body.style.overflow='hidden';$('.sheet').scrollTop=0}
function close(){if(window.KZPlayer)KZPlayer.destroy();$('#modal').hidden=true;$('#detail').innerHTML='';document.body.style.overflow=''}
function playSample(m){$('#detail').innerHTML=`<div class="ph"><h3>${m?esc(title(m))+' · ':''}Player test</h3></div><div id="pmount"></div>`;KZPlayer.mount($('#pmount'));$('#modal').hidden=false;document.body.style.overflow='hidden'}
let curM=null;
document.addEventListener('click',e=>{if(e.target.closest('#playSample')){e.preventDefault();return playSample(curM)}if(e.target.closest('#plTest')){e.preventDefault();curM=null;return playSample(null)}const c=e.target.closest('.card[data-id]');if(c)return open(c.dataset.id);if(e.target.closest('[data-close]'))close()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let heroTop;
$('#heroBtn').onclick=()=>heroTop&&open(heroTop.id);
const chips=$('#chips');chips.innerHTML=['All',...GENRES].map((g,i)=>`<button class="chip${i?'':' on'}" data-g="${g}">${g}</button>`).join('');
async function showResults(label,vars){const s=$('#results');s.hidden=false;$('#rows').hidden=true;$('#rt').textContent=label;$('#rg').innerHTML=skel(12);
 try{const d=await load(vars);$('#rg').innerHTML=d.length?d.map(card).join(''):'<p class="none">Nothing found.</p>'}catch(e){showErr(e)}}
function home(){$('#results').hidden=true;$('#rows').hidden=false}
chips.onclick=e=>{const g=e.target.dataset.g;if(!g)return;chips.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===e.target));$('#q').value='';
 g==='All'?home():showResults(g+' anime',{s:['POPULARITY_DESC'],g,n:24})};
$('#sf').onsubmit=e=>{e.preventDefault();const q=$('#q').value.trim();chips.querySelectorAll('.chip').forEach((c,i)=>c.classList.toggle('on',i===0));q?showResults('Results for “'+q+'”',{s:['SEARCH_MATCH'],q,n:24}):home()};
(async()=>{
 const d=await fill('#r-trend',{s:['TRENDING_DESC'],n:20});
 if(d){heroTop=d[0];$('#stack').innerHTML=d.slice(0,3).map(card).join('')}
 fill('#r-pop',{s:['POPULARITY_DESC'],n:20});fill('#r-top',{s:['SCORE_DESC'],n:20});
})();
