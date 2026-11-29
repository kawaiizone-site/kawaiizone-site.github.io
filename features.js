/* KawaiiZone extras: list, filters, schedule, similar, random, characters, alerts, translate, PWA, comments */
const GISCUS={repo:'kawaiizone-site/kawaiizone-site.github.io',repoId:'R_kgDOWAPsLw',category:'General',categoryId:'DIC_kwDOWAPsL84DMPcg'};
const tr=(e,a)=>S.lang==='ar'?a:e;
const GQL=async(query,variables)=>{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query,variables})});if(!r.ok)throw new Error('AniList '+r.status);const j=await r.json();if(j.errors)throw new Error(j.errors[0].message);return j.data};
const FA=F+' isAdult';
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const jset=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
Object.assign(T.en,{mList:'My list',mSearch:'Advanced search',mSched:'Airing schedule',mRandom:'Random anime',mInstall:'Install app'});
Object.assign(T.ar,{mList:'قائمتي',mSearch:'بحث متقدم',mSched:'جدول العرض',mRandom:'أنمي عشوائي',mInstall:'تثبيت التطبيق'});
const ul=document.querySelector('#drawer ul');
ul.querySelector('[data-nav=cats]').parentElement.insertAdjacentHTML('afterend',['list','search','sched','random'].map(k=>`<li><a href="#" data-nav="${k}" data-i18n="m${k[0].toUpperCase()+k.slice(1)}"></a></li>`).join(''));
ul.insertAdjacentHTML('beforeend','<li id="inst" hidden><a href="#" data-nav="install" data-i18n="mInstall"></a></li>');
document.getElementById('plTest').insertAdjacentHTML('beforebegin','<a class="plink" href="#" data-nav="random" id="rndBtn" data-i18n="mRandom">Random</a>');
/* ---- my list ---- */
const LS=()=>jget('kzl',{}),saveL=o=>jset('kzl',o);
const slim=m=>({...m,description:(m.description||'').slice(0,700)});
function setList(m,patch){const L=LS();const it=L[m.id]||{m:slim(m),s:'',f:false};Object.assign(it,patch);it.m=slim(m);if(!it.s&&!it.f)delete L[m.id];else L[m.id]=it;saveL(L)}
const ST=()=>({plan:tr('Plan to watch','سأشاهد'),watching:tr('Watching','أشاهد الآن'),watched:tr('Watched','شاهدته')});
function actions(m){const it=LS()[m.id]||{};const r=jget('kzr',{})[m.id]||0;
 return `<div class="where"><h4>${tr('My list','قائمتي')}</h4><div class="links xa" data-xid="${m.id}">${Object.entries(ST()).map(([k,v])=>`<a href="#" class="${it.s===k?'':'alt'}" data-ls="${k}">${v}</a>`).join('')}<a href="#" class="${it.f?'':'alt'}" data-fav>♥ ${tr('Favorite','المفضلة')}</a><a href="#" class="alt" data-tr>${tr('Translate description to Arabic','ترجمة الوصف للعربية')}</a></div>
 <div class="stars" data-xid="${m.id}"><span>${tr('Your rating','تقييمك')}:</span>${[1,2,3,4,5].map(i=>`<button data-star="${i}" class="${i<=r?'on':''}" aria-label="${i}">★</button>`).join('')}<small>${tr('saved on this device','محفوظ على هذا الجهاز')}</small></div><div id="trout"></div></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ls],[data-fav],[data-star],[data-tr],[data-nav]');if(!t)return;const box=t.closest('[data-xid]');const m=box&&byId[box.dataset.xid];
 if(t.dataset.ls!==undefined&&m){e.preventDefault();const it=LS()[m.id]||{};setList(m,{s:it.s===t.dataset.ls?'':t.dataset.ls});refreshActs(m);if(Notification.permission==='default'&&LS()[m.id])toast(tr('Tip: open My list to enable new-episode alerts','نصيحة: افتح قائمتي لتفعيل تنبيهات الحلقات الجديدة'))}
 else if(t.dataset.fav!==undefined&&m){e.preventDefault();const it=LS()[m.id]||{};setList(m,{f:!it.f});refreshActs(m)}
 else if(t.dataset.star&&m){const r=jget('kzr',{});r[m.id]=r[m.id]==t.dataset.star?0:+t.dataset.star;jset('kzr',r);refreshActs(m)}
 else if(t.dataset.tr!==undefined){e.preventDefault();translate(curM)}});
function refreshActs(m){const h=document.querySelector('#xtra .where');if(h)h.outerHTML=actions(m)}
function toast(s){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=s;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),5000)}
/* ---- detail enrichment ---- */
const DQ=`query($id:Int){Media(id:$id){nextAiringEpisode{episode airingAt} characters(perPage:12,sort:[ROLE,RELEVANCE]){edges{role node{name{full} image{medium}} ja:voiceActors(language:JAPANESE){name{full} image{medium}} en:voiceActors(language:ENGLISH){name{full}}}} recommendations(perPage:12,sort:RATING_DESC){nodes{mediaRecommendation{${FA}}}}}}`;
const _open=open;open=function(id){_open(id);enh(id)};
async function enh(id){const m=byId[id];const host=document.querySelector('#detail .body>div');if(!m||!host)return;
 const x=document.createElement('div');x.id='xtra';x.innerHTML=actions(m)+'<div id="xwm"></div><div id="xnext"></div><div id="xchars"></div><div id="xrecs"></div><div id="xcom"></div>';host.appendChild(x);
 try{const d=(await GQL(DQ,{id:+id})).Media;if(document.getElementById('xtra')!==x)return;
  const n=d.nextAiringEpisode;if(n){const dt=new Date(n.airingAt*1000);x.querySelector('#xnext').innerHTML=`<div class="where"><h4>${tr('Next episode','الحلقة القادمة')}</h4><p class="syn">${tr('Episode','الحلقة')} ${n.episode} · ${esc(dt.toLocaleString(S.lang==='ar'?'ar':'en',{dateStyle:'medium',timeStyle:'short'}))} <a class="mini" href="${icsUrl(m,n)}" download="${esc(title(m)).replace(/[^\w]+/g,'-')}-ep${n.episode}.ics">＋ ${tr('Add to calendar','أضف للتقويم')}</a></p></div>`}
  const ch=d.characters.edges.filter(c=>c.node);if(ch.length)x.querySelector('#xchars').innerHTML=`<div class="where"><h4>${tr('Characters & voice actors','الشخصيات والممثلون الصوتيون')}</h4><div class="chars">${ch.map(c=>{const v=c.ja[0],e=c.en[0];return `<div class="ch"><img src="${esc(c.node.image.medium)}" alt="" loading="lazy"><b>${esc(c.node.name.full)}</b><small>${esc(c.role)}</small>${v?`<span class="va"><img src="${esc(v.image.medium)}" alt="" loading="lazy">${esc(v.name.full)}<small>JA</small></span>`:''}${e?`<span class="va2">${esc(e.name.full)} <small>EN</small></span>`:''}</div>`}).join('')}</div></div>`;
  const rec=d.recommendations.nodes.map(r=>r.mediaRecommendation).filter(r=>r&&!r.isAdult);if(rec.length)x.querySelector('#xrecs').innerHTML=`<div class="where"><h4>${tr('Similar & recommended','مشابه ومقترح')}</h4><div class="rail recs">${rec.map(card).join('')}</div></div>`;
 }catch(e){}
 rp(m,x.querySelector('#xwm'));comments(m,x.querySelector('#xcom'))}
function icsUrl(m,n){const z=s=>new Date(s*1000).toISOString().replace(/[-:]|\.\d+/g,'');const t=(title(m)+' episode '+n.episode).replace(/[,;\n]/g,' ');
 return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KawaiiZone//EN\r\nBEGIN:VEVENT\r\nUID:kz-${m.id}-${n.episode}@kawaiizone\r\nDTSTAMP:${z(Date.now()/1000)}\r\nDTSTART:${z(n.airingAt)}\r\nDTEND:${z(n.airingAt+1800)}\r\nSUMMARY:${t}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`)}
/* ---- Arabic translation (MyMemory free API, machine translation) ---- */
async function translate(m){const o=document.getElementById('trout');if(!m||!o)return;const key='kztr'+m.id;const c=localStorage.getItem(key);
 const show=t=>o.innerHTML=`<p class="syn tr" dir="rtl" lang="ar">${esc(t)}</p><p class="sub">${tr('Machine translation via MyMemory. May be imperfect.','ترجمة آلية عبر MyMemory وقد لا تكون دقيقة.')}</p>`;
 if(c)return show(c);o.innerHTML=`<p class="sub">${tr('Translating…','جارٍ الترجمة…')}</p>`;
 const src=clean(m.description).replace(/\s+/g,' ');const parts=[];let cur='';for(const s of src.match(/[^.!?]+[.!?]*\s*/g)||[src]){if((cur+s).length>420){if(cur)parts.push(cur);cur=s.slice(0,420)}else cur+=s}if(cur)parts.push(cur);
 try{const out=[];for(const p of parts.slice(0,6)){const r=await fetch('https://api.mymemory.translated.net/get?langpair=en|ar&q='+encodeURIComponent(p.trim()));const j=await r.json();if(j.quotaFinished||j.responseStatus!=200)throw new Error('quota');out.push(j.responseData.translatedText)}
  const t=out.join(' ')+(parts.length>6?' …':'');localStorage.setItem(key,t);show(t)}catch(e){o.innerHTML=`<p class="sub">${tr('Free translation quota is used up for now. Try again later.','انتهت حصة الترجمة المجانية حالياً. حاول لاحقاً.')}</p>`}}
/* ---- comments (Giscus on GitHub Discussions) ---- */
function comments(m,host){if(!host)return;if(!GISCUS.repoId){host.innerHTML=`<div class="where"><h4>${tr('Comments','التعليقات')}</h4><p class="sub">${tr('Comments are not enabled yet.','التعليقات غير مفعّلة بعد.')}</p></div>`;return}
 host.innerHTML=`<div class="where"><h4>${tr('Comments','التعليقات')}</h4><p class="sub">${tr('Sign in with GitHub to comment. Comments are public.','سجّل الدخول عبر GitHub للتعليق. التعليقات عامة.')}</p><div id="gc"></div></div>`;
 const s=document.createElement('script');s.src='https://giscus.app/client.js';s.async=true;s.crossOrigin='anonymous';const a={repo:GISCUS.repo,'repo-id':GISCUS.repoId,category:GISCUS.category,'category-id':GISCUS.categoryId,mapping:'specific',term:'anime-'+m.id,strict:'0','reactions-enabled':'1','emit-metadata':'0','input-position':'top',theme:document.body.classList.contains('light')?'light':'dark',lang:S.lang==='ar'?'ar':'en',loading:'lazy'};
 for(const k in a)s.setAttribute('data-'+k,a[k]);host.querySelector('#gc').appendChild(s)}
/* ---- results on the main page ---- */
function showCards(label,list,extra){close();const s=$('#results');s.hidden=false;$('#rows').hidden=true;$('#rt').textContent=label;let ex=document.getElementById('rx');if(!ex){ex=document.createElement('div');ex.id='rx';$('#rt').after(ex)}ex.innerHTML=extra||'';$('#rg').className='grid';$('#rg').innerHTML=list.length?list.map(card).join(''):`<p class="none">${tr('Nothing found.','لا نتائج.')}</p>`;chips.querySelectorAll('.chip').forEach((c,i)=>c.classList.toggle('on',false));s.scrollIntoView({behavior:'smooth'})}
/* ---- my list view + alerts ---- */
let lTab='watching';
function showList(tab){lTab=tab||lTab;const L=Object.values(LS());const f=lTab==='fav'?L.filter(i=>i.f):L.filter(i=>i.s===lTab);const inbox=jget('kzn',[]);
 const tabs=Object.entries({...ST(),fav:'♥ '+tr('Favorites','المفضلة')}).map(([k,v])=>`<button class="chip ${lTab===k?'on':''}" data-ltab="${k}">${v} (${k==='fav'?L.filter(i=>i.f).length:L.filter(i=>i.s===k).length})</button>`).join('');
 const nb=inbox.length?`<div class="inbox"><b>${tr('New episodes','حلقات جديدة')}</b>${inbox.slice(0,8).map(n=>`<span>${esc(n.t)} · ${tr('Ep','ح')} ${n.ep}</span>`).join('')}<button class="mini" data-clearn>${tr('Clear','مسح')}</button></div>`:'';
 const al=('Notification' in window)?(Notification.permission==='granted'?`<span class="sub">${tr('Alerts on. Checked while the site is open or installed.','التنبيهات مفعّلة. يتم الفحص أثناء فتح الموقع أو تثبيته.')}</span>`:Notification.permission==='denied'?`<span class="sub">${tr('Notifications are blocked in your browser settings.','الإشعارات محظورة في إعدادات المتصفح.')}</span>`:`<button class="mini" data-enable>${tr('Enable new-episode alerts','فعّل تنبيهات الحلقات الجديدة')}</button>`):'';
 showCards(tr('My list','قائمتي'),f.map(i=>i.m),`<div class="chips ltabs">${tabs}</div>${nb}<div class="alrt">${al}</div>`)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ltab],[data-clearn],[data-enable]');if(!t)return;if(t.dataset.ltab)showList(t.dataset.ltab);else if(t.dataset.clearn!==undefined){jset('kzn',[]);showList()}else{Notification.requestPermission().then(()=>{showList();checkAlerts()})}});
async function notify(t,body){try{const r=await navigator.serviceWorker.getRegistration();if(r&&Notification.permission==='granted')return r.showNotification(t,{body,icon:'icon.svg',tag:t+body});}catch(e){}try{if(Notification.permission==='granted')new Notification(t,{body,icon:'icon.svg'})}catch(e){}}
async function checkAlerts(){const ids=Object.keys(LS()).map(Number);if(!ids.length)return;const now=Math.floor(Date.now()/1000);const since=+localStorage.getItem('kzc')||now-7*86400;
 try{const d=await GQL(`query($i:[Int],$a:Int,$b:Int){Page(perPage:30){airingSchedules(mediaId_in:$i,airingAt_greater:$a,airingAt_lesser:$b,sort:TIME_DESC){episode airingAt media{title{romaji english}}}}}`,{i:ids,a:since,b:now});
  const inbox=jget('kzn',[]);for(const s of d.Page.airingSchedules){const t=s.media.title.english||s.media.title.romaji;inbox.unshift({t,ep:s.episode,at:s.airingAt});notify(tr('New episode','حلقة جديدة'),`${t} · ${tr('Episode','الحلقة')} ${s.episode}`)}
  jset('kzn',inbox.slice(0,30));localStorage.setItem('kzc',now);if(d.Page.airingSchedules.length)toast(tr('New episodes aired for your list','حلقات جديدة من قائمتك'))}catch(e){}}
setTimeout(checkAlerts,4000);setInterval(checkAlerts,600000);
/* ---- advanced search ---- */
function searchPanel(){const y=new Date().getFullYear();const o=(a,f)=>a.map(f).join('');
 panel(`<h3>${tr('Advanced search','بحث متقدم')}</h3><form class="adv" id="adv"><label>${tr('Title','العنوان')}<input name="q" type="search"></label><label>${tr('Studio','الاستوديو')}<input name="st" placeholder="MAPPA, Ufotable…"></label>
 <label>${tr('Genre','التصنيف')}<select name="g"><option value="">${tr('Any','الكل')}</option>${o(ALLG,g=>`<option>${g}</option>`)}</select></label>
 <label>${tr('Year','السنة')}<select name="y"><option value="">${tr('Any','الكل')}</option>${o(Array.from({length:y-1989},(_,i)=>y+1-i),v=>`<option>${v}</option>`)}</select></label>
 <label>${tr('Season','الموسم')}<select name="s"><option value="">${tr('Any','الكل')}</option>${o(['WINTER','SPRING','SUMMER','FALL'],v=>`<option value="${v}">${{WINTER:tr('Winter','شتاء'),SPRING:tr('Spring','ربيع'),SUMMER:tr('Summer','صيف'),FALL:tr('Fall','خريف')}[v]}</option>`)}</select></label>
 <label>${tr('Minimum score','أدنى تقييم')}<select name="sc"><option value="">${tr('Any','الكل')}</option>${o([90,80,70,60,50],v=>`<option value="${v}">${v/10}+</option>`)}</select></label>
 <label>${tr('Format','النوع')}<select name="f"><option value="">${tr('Any','الكل')}</option>${o(['TV','MOVIE','OVA','ONA','SPECIAL'],v=>`<option>${v}</option>`)}</select></label>
 <label>${tr('Sort','الترتيب')}<select name="o"><option value="POPULARITY_DESC">${tr('Popularity','الشعبية')}</option><option value="SCORE_DESC">${tr('Score','التقييم')}</option><option value="START_DATE_DESC">${tr('Newest','الأحدث')}</option></select></label>
 <button class="reset adv-go" type="submit">${tr('Search','بحث')}</button></form>`)}
document.addEventListener('submit',async e=>{if(e.target.id!=='adv')return;e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const lab=tr('Search results','نتائج البحث');
 try{let list;if(f.st){const d=await GQL(`query($s:String){Studio(search:$s){name media(sort:POPULARITY_DESC,perPage:50){nodes{${FA}}}}}`,{s:f.st});list=(d.Studio?d.Studio.media.nodes:[]).filter(m=>!m.isAdult&&(!f.y||m.seasonYear==f.y)&&(!f.g||m.genres.includes(f.g))&&(!f.sc||m.averageScore>f.sc)&&(!f.f||m.format===f.f)&&(!f.q||title(m).toLowerCase().includes(f.q.toLowerCase())))}
  else{const d=await GQL(`query($q:String,$g:String,$y:Int,$s:MediaSeason,$sc:Int,$f:MediaFormat,$o:[MediaSort]){Page(perPage:30){media(type:ANIME,isAdult:false,search:$q,genre:$g,seasonYear:$y,season:$s,averageScore_greater:$sc,format:$f,sort:$o){${FA}}}}`,{q:f.q||undefined,g:f.g||undefined,y:f.y?+f.y:undefined,s:f.s||undefined,sc:f.sc?+f.sc:undefined,f:f.f||undefined,o:[f.q?'SEARCH_MATCH':f.o]});list=d.Page.media}
  showCards(lab,list)}catch(er){showErr(er)}});
/* ---- schedule ---- */
let schedDay=0;
async function schedule(day){schedDay=day||0;const base=new Date();base.setHours(0,0,0,0);const days=Array.from({length:7},(_,i)=>new Date(base.getTime()+i*86400000));
 const tabs=days.map((d,i)=>`<button class="chip ${i===schedDay?'on':''}" data-sday="${i}">${esc(d.toLocaleDateString(S.lang==='ar'?'ar':'en',{weekday:'short',day:'numeric'}))}</button>`).join('');
 showCards(tr('Airing schedule','جدول العرض'),[],`<div class="chips ltabs">${tabs}</div><p class="sub">${tr('Times are shown in your local time zone.','الأوقات بتوقيت جهازك المحلي.')}</p>`);$('#rg').innerHTML=skel(8);
 const a=Math.floor(days[schedDay].getTime()/1000),b=a+86400;
 try{const q=p=>GQL(`query($a:Int,$b:Int,$p:Int){Page(page:$p,perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){episode airingAt media{${FA}}}}}`,{a,b,p});const rs=(await Promise.all([q(1),q(2)])).flatMap(d=>d.Page.airingSchedules).filter(s=>s.media&&!s.media.isAdult);
  if(schedDay!==(days.findIndex(d=>d.getTime()/1000===a)))return;rs.forEach(s=>byId[s.media.id]=s.media);
  $('#rg').className='sched';$('#rg').innerHTML=rs.length?rs.map(s=>`<button class="si card-lite" data-sopen="${s.media.id}"><time>${new Date(s.airingAt*1000).toLocaleTimeString(S.lang==='ar'?'ar':'en',{hour:'2-digit',minute:'2-digit'})}</time><img src="${esc(s.media.coverImage.large)}" alt="" loading="lazy"><span><b>${esc(title(s.media))}</b><small>${tr('Episode','الحلقة')} ${s.episode}${s.media.averageScore?' · ★ '+(s.media.averageScore/10).toFixed(1):''}</small></span></button>`).join(''):`<p class="none">${tr('No episodes listed for this day.','لا حلقات في هذا اليوم.')}</p>`}catch(er){showErr(er)}}
document.addEventListener('click',e=>{const d=e.target.closest('[data-sday]');if(d)return schedule(+d.dataset.sday);const s=e.target.closest('[data-sopen]');if(s)open(s.dataset.sopen)});
/* ---- random ---- */
async function random(){toast(tr('Picking something for you…','نختار لك شيئاً…'));try{const d=await GQL(`query($p:Int){Page(page:$p,perPage:1){media(type:ANIME,isAdult:false,sort:POPULARITY_DESC,averageScore_greater:65){${FA}}}}`,{p:1+Math.floor(Math.random()*800)});const m=d.Page.media[0];if(m){byId[m.id]=m;open(m.id)}}catch(e){showErr(e)}}
/* ---- nav hook ---- */
let defer=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();defer=e;document.getElementById('inst').hidden=false});
const _nav=nav;nav=function(k){const M={list:()=>showList('watching'),search:searchPanel,sched:()=>schedule(0),random,install:async()=>{if(defer){defer.prompt();defer=null}else toast(tr('Use your browser menu: Add to Home screen / Install app','استخدم قائمة المتصفح: إضافة إلى الشاشة الرئيسية / تثبيت التطبيق'))}};if(M[k]){drawer(false);return M[k]()}_nav(k)};
/* ---- PWA ---- */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(!defer)document.getElementById('inst').hidden=false;
applySettings();

/* ---- Watchmode: official where-to-watch by region (key is public in a static site; free plan, cached) ---- */
const WMR=['US','GB','CA'];
const wmReg=()=>{let r=localStorage.getItem('kzreg');if(!WMR.includes(r)){const l=(navigator.language||'').split('-')[1];r=WMR.includes((l||'').toUpperCase())?l.toUpperCase():'US'}return r};
async function wmGet(m,reg){const ck='kzw'+m.id+reg;const c=jget(ck,null);if(c&&Date.now()-c.t<6048e5)return c.d;
 if(typeof WM_KEY==='undefined'||!WM_KEY||WM_KEY.startsWith('YOUR_'))throw new Error('nokey');
 const nm=m.title.english||m.title.romaji;const j=async u=>{const r=await fetch(u);if(r.status===429||r.status===402)throw new Error('limit');if(!r.ok)throw new Error('wm '+r.status);return r.json()};
 let res=[];for(const q of [m.title.english,m.title.romaji].filter(Boolean)){res=(await j(`https://api.watchmode.com/v1/search/?apiKey=${WM_KEY}&search_field=name&search_value=${encodeURIComponent(q)}&types=${m.format==='MOVIE'?'movie':'tv'}`)).title_results||[];if(res.length)break}
 const hit=res.find(r=>m.seasonYear&&Math.abs(r.year-m.seasonYear)<=1)||res[0];let d=[];
 if(hit){const src=await j(`https://api.watchmode.com/v1/title/${hit.id}/sources/?apiKey=${WM_KEY}&regions=${reg}`);const seen={};d=src.filter(x=>x.web_url&&/^https?:/.test(x.web_url)).filter(x=>{const k=x.name+x.type;return seen[k]?false:seen[k]=1}).map(x=>({n:x.name,t:x.type,u:x.web_url,f:x.format,p:x.price}))}
 jset(ck,{t:Date.now(),d});return d}
async function wm(m,host){if(!host)return;const reg=wmReg();
 host.innerHTML=`<div class="where"><h4>${tr('Official streaming by region','المشاهدة الرسمية حسب المنطقة')}</h4><div class="wmreg" data-wmid="${m.id}">${WMR.map(r=>`<button class="mini ${r===reg?'on':''}" data-wmr="${r}">${r}</button>`).join('')}</div><div class="links" id="wmout"><span class="none">${tr('Loading…','جارٍ التحميل…')}</span></div><p class="sub">${tr('Availability data by Watchmode. A subscription may be required. KawaiiZone hosts no video.','بيانات التوفر من Watchmode. قد يلزم اشتراك. الموقع لا يستضيف أي فيديو.')}</p></div>`;
 const out=host.querySelector('#wmout');
 try{const d=await wmGet(m,reg);if(!document.body.contains(out))return;const T2={sub:tr('Subscription','اشتراك'),free:tr('Free','مجاني'),rent:tr('Rent','إيجار'),buy:tr('Buy','شراء')};
  out.innerHTML=d.length?d.slice(0,14).map(x=>`<a class="${x.t==='sub'||x.t==='free'?'':'alt'}" href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)} · ${T2[x.t]||esc(x.t)}</a>`).join(''):`<span class="none">${tr('Not listed in this region.','غير متوفر في هذه المنطقة.')}</span>`}
 catch(e){if(document.body.contains(out))out.innerHTML=`<span class="none">${e.message==='limit'?tr('Watchmode daily/monthly limit reached. Use the AniList links above.','تم بلوغ حد Watchmode. استخدم روابط AniList أعلاه.'):tr('Regional data is unavailable right now.','بيانات المنطقة غير متاحة حالياً.')}</span>`}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wmr]');if(!b)return;localStorage.setItem('kzreg',b.dataset.wmr);const m=byId[b.closest('[data-wmid]').dataset.wmid];wm(m,document.getElementById('xwm'))});

/* ---- RapidAPI "Streaming Availability" (Movie of the Night): official where-to-watch in 65 countries ---- */
const RP_COUNTRIES=['ae','ar','at','au','az','be','bg','bo','br','ca','ch','cl','co','cr','cy','cz','de','dk','ec','ee','es','fi','fr','gb','gr','gt','hk','hn','hr','hu','id','ie','il','in','is','it','jp','kr','lt','md','mk','mx','my','nl','no','nz','pa','pe','ph','pl','pt','ro','rs','se','sg','si','sk','sv','th','tr','ua','us','ve','vn','za'];
const rpCC=()=>{let r=localStorage.getItem('kzcc');if(!RP_COUNTRIES.includes(r)){const l=((navigator.language||'').split('-')[1]||'').toLowerCase();r=RP_COUNTRIES.includes(l)?l:'us'}return r};
const cname=c=>{try{return new Intl.DisplayNames([S.lang==='ar'?'ar':'en'],{type:'region'}).of(c.toUpperCase())}catch{return c.toUpperCase()}};
async function rpGet(m,cc){const ck='kzr2'+m.id+cc;const c=jget(ck,null);if(c&&Date.now()-c.t<6048e5)return c.d;
 if(typeof RAPID_KEY==='undefined'||!RAPID_KEY||RAPID_KEY.startsWith('YOUR_'))throw new Error('nokey');
 let res=[];for(const q of [m.title.english,m.title.romaji].filter(Boolean)){const r=await fetch(`https://streaming-availability.p.rapidapi.com/shows/search/title?country=${cc}&output_language=en&title=${encodeURIComponent(q)}`,{headers:{'x-rapidapi-key':RAPID_KEY,'x-rapidapi-host':'streaming-availability.p.rapidapi.com'}});
  if(r.status===429||r.status===403)throw new Error('limit');if(!r.ok)throw new Error('rp '+r.status);res=await r.json();if(res.length)break}
 const mv=m.format==='MOVIE';const ok=res.filter(x=>mv?x.showType==='movie':x.showType==='series');const y=x=>x.firstAirYear||x.releaseYear;
 const hit=ok.find(x=>m.seasonYear&&Math.abs(y(x)-m.seasonYear)<=1)||ok[0]||res[0];
 const d=hit?((hit.streamingOptions||{})[cc]||[]).map(o=>({n:o.service.name,t:o.type,u:o.link,q:o.quality,a:(o.audios||[]).map(a=>a.language).filter((v,i,A)=>A.indexOf(v)===i).slice(0,6),s:(o.subtitles||[]).map(a=>a.locale&&a.locale.language).filter((v,i,A)=>v&&A.indexOf(v)===i).slice(0,8)})).filter(o=>/^https?:/.test(o.u||'')):[];
 const seen={};const out=d.filter(o=>{const k=o.n+o.t;return seen[k]?false:seen[k]=1});jset(ck,{t:Date.now(),d:out});return out}
async function rp(m,host){if(!host)return;const cc=rpCC();
 host.innerHTML=`<div class="where"><h4>${tr('Official streaming by country','المشاهدة الرسمية حسب الدولة')}</h4><div class="wmreg"><select class="ccsel" data-cc aria-label="Country">${RP_COUNTRIES.map(c=>`<option value="${c}" ${c===cc?'selected':''}>${esc(cname(c))}</option>`).join('')}</select></div><div class="links" id="wmout"><span class="none">${tr('Loading…','جارٍ التحميل…')}</span></div><p class="sub">${tr('Availability data by Movie of the Night (65 countries). A subscription may be required. KawaiiZone hosts no video.','بيانات التوفر من Movie of the Night (65 دولة). قد يلزم اشتراك. الموقع لا يستضيف أي فيديو.')}</p></div>`;
 const out=host.querySelector('#wmout');
 try{const d=await rpGet(m,cc);if(!document.body.contains(out))return;const T2={subscription:tr('Subscription','اشتراك'),free:tr('Free','مجاني'),rent:tr('Rent','إيجار'),buy:tr('Buy','شراء'),addon:tr('Add-on','إضافة')};
  out.innerHTML=d.length?d.slice(0,16).map(x=>`<a class="${x.t==='subscription'||x.t==='free'?'':'alt'}" href="${esc(x.u)}" target="_blank" rel="noopener" title="${esc('Audio: '+(x.a.join(', ')||'-')+' | Subs: '+(x.s.join(', ')||'-'))}">${esc(x.n)} · ${T2[x.t]||esc(x.t)}${x.s.includes('ara')?' · AR':''}</a>`).join(''):`<span class="none">${tr('Not listed in this country.','غير متوفر في هذه الدولة.')}</span>`}
 catch(e){if(typeof wm==='function'&&typeof WM_KEY!=='undefined'&&e.message!=='x'){return wm(m,host)}if(document.body.contains(out))out.innerHTML=`<span class="none">${e.message==='limit'?tr('Monthly limit of the free plan reached. Use the AniList links above.','تم بلوغ الحد الشهري. استخدم روابط AniList أعلاه.'):tr('Country data is unavailable right now.','بيانات الدولة غير متاحة حالياً.')}</span>`}}
document.addEventListener('change',e=>{const s=e.target.closest('[data-cc]');if(!s)return;localStorage.setItem('kzcc',s.value);if(curM)rp(curM,document.getElementById('xwm'))});
