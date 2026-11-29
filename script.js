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
 if(d){heroList=d;heroTop=d[0];$('#stack').innerHTML=d.slice(0,3).map(card).join('');startHero()}
 fill('#r-pop',{s:['POPULARITY_DESC'],n:20});fill('#r-top',{s:['SCORE_DESC'],n:20});
})();

/* ---------- hero auto-rotation ---------- */
let heroList=[],heroIdx=3,heroTimer=null;
function setCard(el,m){byId[m.id]=m;const tmp=document.createElement('div');tmp.innerHTML=card(m);const n=tmp.firstChild;el.dataset.id=m.id;el.style.backgroundColor=n.style.backgroundColor;el.innerHTML=n.innerHTML}
function rotateHero(){const cs=[...document.querySelectorAll('#stack .card')];if(!cs.length||heroList.length<4||document.hidden)return;
 cs.forEach((c,i)=>{setTimeout(()=>{c.classList.add('flip');setTimeout(()=>{setCard(c,heroList[(heroIdx+i)%heroList.length]);c.classList.remove('flip')},450)},i*220)});
 heroIdx=(heroIdx+3)%heroList.length;heroTop=heroList[heroIdx%heroList.length]}
function startHero(){stopHero();if(S.motion)heroTimer=setInterval(rotateHero,4500)}
function stopHero(){clearInterval(heroTimer);heroTimer=null}
/* ---------- settings + i18n ---------- */
const T={en:{search:'Search anime…',playerTest:'Player test',eyebrow:'Trending this week',h1a:'Stories worth',h1b:'staying up',h1c:'for.',lead:'Real ratings, posters and trailers for thousands of anime. Pick one, watch the official trailer, then find where to stream it legally.',trailer:'Watch the trailer',trending:'Trending now',popular:'Most popular',top:'Top rated',mHome:'Home',mCats:'Categories',mSet:'Settings',mAbout:'About',mPlayer:'Player test'},
ar:{search:'ابحث عن أنمي…',playerTest:'تجربة المشغّل',eyebrow:'الأكثر رواجاً هذا الأسبوع',h1a:'قصص تستحق',h1b:'السهر',h1c:'من أجلها.',lead:'تقييمات وملصقات وإعلانات حقيقية لآلاف الأنميات. اختر عملاً، شاهد الإعلان الرسمي، ثم اعرف أين تشاهده بشكل قانوني.',trailer:'شاهد الإعلان',trending:'الأكثر رواجاً الآن',popular:'الأكثر شعبية',top:'الأعلى تقييماً',mHome:'الرئيسية',mCats:'التصنيفات',mSet:'الإعدادات',mAbout:'حول الموقع',mPlayer:'تجربة المشغّل'}};
const ACC={sunset:'#ff8a65',sakura:'#ff6fa5',ocean:'#4cc3ff',matcha:'#7ed08a',violet:'#a78bfa'};
const S=Object.assign({lang:'en',theme:'dark',accent:'sunset',motion:true},JSON.parse(localStorage.getItem('kz')||'{}'));
function applySettings(){document.body.classList.toggle('light',S.theme==='light');document.body.classList.toggle('black',S.theme==='black');document.documentElement.style.setProperty('--ac',ACC[S.accent]||ACC.sunset);document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
 const t=T[S.lang];document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t[e.dataset.i18n]);document.querySelectorAll('[data-i18n-ph]').forEach(e=>e.placeholder=t[e.dataset.i18nPh]);
 S.motion?startHero():stopHero();localStorage.setItem('kz',JSON.stringify(S))}
function panel(html){$('#detail').innerHTML=`<div class="panel">${html}</div>`;$('#modal').hidden=false;document.body.style.overflow='hidden';$('.sheet').scrollTop=0}
const ALLG=['Action','Adventure','Comedy','Drama','Ecchi','Fantasy','Horror','Mahou Shoujo','Mecha','Music','Mystery','Psychological','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'];
function nav(k){drawer(false);if(k==='home'){close();chips.querySelectorAll('.chip').forEach((c,i)=>c.classList.toggle('on',i===0));home();$('#q').value='';scrollTo({top:0,behavior:'smooth'})}
 else if(k==='cats'){const ar=S.lang==='ar';panel(`<h3>${ar?'التصنيفات':'Categories'}</h3><p class="sub">${ar?'اختر تصنيفاً لعرض الأعمال الأكثر شعبية فيه.':'Pick a genre to see its most popular anime.'}</p><div class="gl">${ALLG.map(g=>`<button class="gb" data-genre="${g}">${g}</button>`).join('')}</div>`)}
 else if(k==='player'){close();playSample(null)}
 else if(k==='settings'){const ar=S.lang==='ar';panel(`<h3>${ar?'الإعدادات':'Settings'}</h3>
 <div class="set"><div><b>${ar?'اللغة':'Language'}</b><small>${ar?'لغة واجهة الموقع':'Interface language'}</small></div><div class="seg" data-set="lang"><button class="${S.lang==='en'?'on':''}" data-v="en">English</button><button class="${S.lang==='ar'?'on':''}" data-v="ar">العربية</button></div></div>
 <div class="set"><div><b>${ar?'المظهر':'Theme'}</b><small>${ar?'داكن أو فاتح أو أسود':'Dark, light or black'}</small></div><div class="seg" data-set="theme"><button class="${S.theme==='dark'?'on':''}" data-v="dark">${ar?'داكن':'Dark'}</button><button class="${S.theme==='light'?'on':''}" data-v="light">${ar?'فاتح':'Light'}</button><button class="${S.theme==='black'?'on':''}" data-v="black">${ar?'أسود':'Black'}</button></div></div>
 <div class="set"><div><b>${ar?'لون التمييز':'Accent color'}</b><small>${ar?'لون الأزرار والعناوين':'Buttons and highlights'}</small></div><div class="sw" data-set="accent">${Object.entries(ACC).map(([k,v])=>`<button style="--c:${v}" class="${S.accent===k?'on':''}" data-v="${k}" aria-label="${k}"></button>`).join('')}</div></div>
 <div class="set"><div><b>${ar?'حركة الملصقات':'Poster animation'}</b><small>${ar?'تدوير الملصقات تلقائياً':'Auto-rotate hero posters'}</small></div><div class="seg" data-set="motion"><button class="${S.motion?'on':''}" data-v="1">${ar?'تشغيل':'On'}</button><button class="${!S.motion?'on':''}" data-v="0">${ar?'إيقاف':'Off'}</button></div></div>
 <p class="sub">${ar?'يتم حفظ الإعدادات على هذا الجهاز.':'Settings are saved on this device.'}</p><button class="reset" data-reset>${ar?'إعادة الضبط':'Reset to defaults'}</button>`)}
 else if(k==='about'){const ar=S.lang==='ar';panel(`<h3>${ar?'حول KawaiiZone':'About KawaiiZone'}</h3><p class="syn">${ar?'KawaiiZone دليل لاكتشاف الأنمي: ملصقات وتقييمات وملخصات وإعلانات رسمية، مع روابط للمشاهدة القانونية فقط.':'KawaiiZone is an anime discovery guide: posters, ratings, synopses and official trailers, with links to legal streaming services only.'}</p><div class="where"><h4>${ar?'المصادر':'Sources'}</h4><div class="links"><a href="https://anilist.co" target="_blank" rel="noopener">AniList</a><a class="alt" href="https://www.youtube.com" target="_blank" rel="noopener">YouTube</a></div></div><p class="sub">${ar?'الموقع لا يستضيف أي فيديو. مشغّل التجربة يستخدم فيلم Tears of Steel المفتوح الترخيص (CC BY 3.0).':'The site hosts no video. The player test uses the open-licensed film Tears of Steel (CC BY 3.0).'}</p>`)}}
function drawer(open){const d=$('#drawer');d.classList.toggle('open',open);d.setAttribute('aria-hidden',!open);$('#burger').setAttribute('aria-expanded',open)}
$('#burger').onclick=()=>drawer(!$('#drawer').classList.contains('open'));
document.addEventListener('click',e=>{
 if(e.target.closest('[data-dclose]'))drawer(false);
 const n=e.target.closest('[data-nav]');if(n){e.preventDefault();nav(n.dataset.nav)}
 const g=e.target.closest('[data-genre]');if(g){close();chips.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.g===g.dataset.genre));showResults(g.dataset.genre+' anime',{s:['POPULARITY_DESC'],g:g.dataset.genre,n:24});$('#results').scrollIntoView({behavior:'smooth'})}
 if(e.target.closest('[data-reset]')){Object.assign(S,{lang:'en',theme:'dark',accent:'sunset',motion:true});applySettings();return nav('settings')}
 const b=e.target.closest('.seg button,.sw button');if(b){const k=b.parentElement.dataset.set;S[k]=k==='motion'?b.dataset.v==='1':b.dataset.v;applySettings();nav('settings')}});
addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
applySettings();
