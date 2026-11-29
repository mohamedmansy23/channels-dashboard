let D,lang=localStorage.getItem('lang')||'ar';
const T={ar:{title:'لوحة القنوات',ch:'القنوات',hit:'اللي نجح',miss:'اللي ماحصلش',next:'الجاي',now:'دلوقتي',target:'الهدف',asof:'بتاريخ',na:'لسه مفيش رقم',
 pw:'اختيار صاحب القناة',pnone:'لسه ما اتحددش',adv:'التصويت استشاري، وصاحب القناة هو اللي بيختار الفيديو.',pn:'صوتك محفوظ على جهازك بس. غيّر اختيارك في أي وقت.',reset:'امسح التصويت',foot:'الأرقام من صفحات القنوات العامة أو من صاحب القناة. مفيش أرقام مختلقة.',lang:'English',subs:'مشترك',views:'مشاهدات',recent:'آخر الفيديوهات',wk:'اتحسب من أول الأسبوع'},
 en:{title:'Channel Dashboard',ch:'Channels',hit:'What hit',miss:'What didn\'t',next:"What's coming",now:'Now',target:'Target',asof:'as of',na:'no number yet',
 pw:'Owner\'s pick',pnone:'not picked yet',adv:'Voting is advisory. The channel owner picks the video.',pn:'Your vote is saved on this device only. Change it any time.',reset:'Clear vote',foot:'Numbers come from public channel pages or from the channel owner. Nothing is made up.',lang:'العربية',subs:'subscribers',views:'views',recent:'Latest videos',wk:'counted from the start of the week'}};
Object.assign(T.ar,{tap:'اضغط على الفيديو اللي عايزه',mine:'صوتك',likes:'لايكات',comments:'كومنتات',vids:'عدد الفيديوهات',man:'رقم يدوي من صاحب القناة',auto:'تلقائي من YouTube',reach:'وصلنا للهدف',notyet:'لسه ماوصلناش',notarget:'الهدف لسه متحددش',pv:'الفيديوهات',nov:'مفيش بيانات فيديوهات لسه',nonum:'لسه مفيش رقم'});
Object.assign(T.en,{tap:'Tap the video you want',mine:'Your vote',likes:'likes',comments:'comments',vids:'videos',man:'manual number from the channel owner',auto:'automatic from YouTube',reach:'Target reached',notyet:'Not reached yet',notarget:'No target set yet',pv:'Videos',nov:'No video data yet',nonum:'no number yet'});
const OWNER_HASH='f9df3ac588b3382963fb8328f73039abeab5af0a04898826ffcdf713c503fe53';
const isOwner=()=>localStorage.getItem('owner')==='1';
async function initOwner(){try{const p=new URLSearchParams(location.search).get('owner');if(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p));const hx=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');if(hx===OWNER_HASH)localStorage.setItem('owner','1');history.replaceState(null,'',location.pathname)}}catch(e){}}
const fmt=x=>x==null?'—':x;
const entry=x=>{if(!x.title_ar&&!x.title_en&&!x.title)return `<li>${x[lang]}</li>`;
 const ti=lang==='ar'?(x.title_ar||x.title_en||x.title):(x.title_en||x.title_ar||x.title);
 const st=(x.views!=null||x.likes!=null||x.comments!=null)?`<div class="stats"><span>👁 ${fmt(x.views)} ${T[lang].views}</span><span>👍 ${fmt(x.likes)} ${T[lang].likes}</span><span>💬 ${fmt(x.comments)} ${T[lang].comments}</span></div>`:'';
 return `<li class="ent"><div class="et">${ti}</div><div class="em"><b>${x.platform||''}</b>${x.time?' · '+(typeof x.time==='string'?x.time:(x.time[lang]||'')):''}</div>${st}${x.why?`<p class="why">${x.why[lang]}</p>`:''}</li>`};
const $=id=>document.getElementById(id);
const pg=document.body.dataset.page;
const key='vote';
const NAV={ar:['الرئيسية','عن القنوات','المالك'],en:['Home','About','Owner']};
function render(){
  const t=T[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $('title').textContent=t.title;$('lang').textContent=t.lang;
  $('nav').innerHTML=`<a href="index.html">${NAV[lang][0]}</a><a href="about.html">${NAV[lang][1]}</a>`+(isOwner()?`<a href="owner.html">${NAV[lang][2]}</a>`:'')+D.channels.map(c=>`<a href="channel-${c.id}.html">${c.short}</a>`).join('');
  $('foot').textContent=t.foot+' · '+D.updated;
  if(pg==='owner'&&!isOwner()){$('ownT').textContent=lang==='ar'?'الصفحة مش موجودة':'Page not found';$('ownB').innerHTML='';return}
  if(pg==='owner'){const R=D.owner.repo,E=f=>R+'/edit/main/'+f;
   $('ownT').textContent=NAV[lang][2];
   $('ownB').innerHTML=(lang==='ar'?`<p>الصفحة دي للمالك بس. مفيش تسجيل دخول على الموقع نفسه. الدخول بيتم عن طريق GitHub (حساب المالك)، وGitHub هو اللي بيحمي التعديل. الزوار بيشوفوا الموقع بس.</p>`:`<p>This area is for the owner. The site itself has no login. Signing in happens on GitHub (the owner's account), and GitHub protects editing. Visitors can only view.</p>`)
    +`<p><a class="btn" href="${E('data.json')}" target="_blank" rel="noopener">${lang==='ar'?'عدّل الأرقام والاختيار (data.json)':'Edit numbers and pick (data.json)'}</a></p>`
    +`<h3>${lang==='ar'?'اختار الفيديو الجاي':'Pick the next video'}</h3><div id="pick"></div><p class="muted" id="pickOut"></p>`
    +`<p><button class="ghost" id="ownOff" type="button">${lang==='ar'?'اخفي صفحة المالك من الجهاز ده':'Hide owner page on this device'}</button></p>`+`<p class="muted">${lang==='ar'?'اضغط على اختيار، انسخ السطر، والصقه في data.json في خانة winner.':'Tap an option, copy the line, paste it into data.json at the winner field.'}</p>`;
   $('pick').innerHTML=D.poll.options.map(o=>`<button class="opt" data-w="${o.id}"><span>${o[lang]}</span></button>`).join('');
   if($('ownOff'))$('ownOff').onclick=()=>{localStorage.removeItem('owner');location.href='index.html'};document.querySelectorAll('#pick .opt').forEach(b=>b.onclick=()=>{$('pickOut').textContent='"winner": "'+b.dataset.w+'"'});
   return}
  if(pg==='about'){$('aboutT').textContent=NAV[lang][1];$('aboutB').innerHTML=D.about[lang].map(x=>`<p>${x}</p>`).join('');return}
  if(pg.startsWith('channel:')){const c=D.channels.find(x=>x.id===pg.slice(8)),yt=c.platform==='YouTube';
   const src=yt?t.auto+' · '+t.asof+' '+(c.asof||''):t.man+' · '+(c.asof||'');const kv=(c.recent||[]).filter(v=>v.views!=null);const tv=c.views!=null?c.views:(kv.length?kv.reduce((s,v)=>s+v.views,0):null);
   const prog=c.target&&c.subs!=null?`<div class="bar"><div style="width:${Math.min(100,c.subs/c.target*100)}%"></div></div><p>${c.subs} / ${c.target} · <b>${c.subs>=c.target?t.reach:t.notyet}</b></p>`:`<p class="muted">${c.target?t.target+': '+c.target:t.notarget}</p>`;
   const vl=(c.recent||[]).map(v=>`<li>${v.id?`<a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${v.title}</a>`:v.title} <span class="muted">· 👁 ${fmt(v.views)} ${t.views} · 👍 ${fmt(v.likes)} ${t.likes} · 💬 ${fmt(v.comments)} ${t.comments}${v.published?' · '+v.published:''}</span></li>`).join('');
   $('chDetail').innerHTML=`<div class="pf">${c.platform}</div><h2>${c['name_'+lang]}</h2><p>${c.blurb[lang]}</p><a href="${c.url}" target="_blank" rel="noopener">${c.handle}</a><p><a class="btn" href="${c.url}" target="_blank" rel="noopener">${lang==='ar'?'افتح القناة':'Open channel'} ↗</a></p><div class="n big">${fmt(c.subs)} <small>${t.subs}</small></div><p class="muted">${c.subs==null?t.nonum:src}</p>`+prog+`<p>${t.vids}: <b>${fmt(c.videos)}</b> · ${t.views}: <b>${tv==null?'—':tv}</b>${c.likes_total!=null?' · '+t.likes+': <b>'+c.likes_total+'</b>':''}</p>${c.partial?`<p class="muted">⚠ ${c.partial[lang]}</p>`:''}<h3>${t.pv}</h3>`+(vl?`<ul>${vl}</ul>`:`<p class="muted">${t.nov}</p>`);return}
  const w=D.week,subs=D.channels.reduce((a,c)=>a+(c.subs||0),0),gained=Math.max(0,subs-w.baseline);
  $('weekTitle').textContent=w['label_'+lang];$('weekNow').textContent=gained;$('weekGoal').textContent=w.goal;
  $('weekUnit').textContent=w['unit_'+lang];$('weekBar').style.width=Math.min(100,gained/w.goal*100)+'%';
  $('weekNote').textContent=w['note_'+lang]+' ('+t.wk+': '+w.baseline+' '+t.subs+')';
  $('chTitle').textContent=t.ch;
  $('channels').innerHTML=D.channels.map(c=>`<div class="card ch"><div class="pf">${c.platform}</div><h3><a href="channel-${c.id}.html">${c['name_'+lang]}</a></h3><a href="${c.url}" target="_blank" rel="noopener">${c.handle}</a><p><a class="btn" href="${c.url}" target="_blank" rel="noopener">${lang==='ar'?'افتح القناة':'Open channel'} ↗</a></p>
   <div class="n">${c.subs==null?'—':c.subs} <small class="muted">${t.subs}</small></div>
   <div class="muted">${c.views!=null?t.views+': '+c.views+' · ':''}${c.subs==null?t.na:(c.platform==='YouTube'?t.asof+' '+c.asof:t.man+' · '+c.asof)}${c.target?' · '+t.target+': '+c.target:''}</div></div>`).join('');
  [['hit','hitT','hit'],['missed','missT','miss'],['next','nextT','next']].forEach(([a,b,k])=>{$(b).textContent=t[k];$(a).innerHTML=D[a].map(entry).join('')});
  $('pollQ').textContent='🗳 '+D.poll['question_'+lang];
  const v=localStorage.getItem(key);
  const wo=D.poll.options.find(o=>o.id===D.poll.winner);
  $('pollHint').textContent=t.tap;
  $('options').innerHTML=D.poll.options.map((o,i)=>`<button class="opt ${v===o.id?'me':''} ${wo&&wo.id===o.id?'win':''}" data-id="${o.id}"><b class="no">${i+1}</b><span class="tx">${o[lang]}</span>${wo&&wo.id===o.id?`<em class="tag">${t.pw}</em>`:''}${v===o.id?`<em class="tag mine">✓ ${t.mine}</em>`:''}</button>`).join('');
  document.querySelectorAll('#options .opt').forEach(b=>b.onclick=()=>{localStorage.setItem(key,b.dataset.id);render()});
  $('pollNote').innerHTML=`<b>${t.pw}:</b> ${wo?wo[lang]:t.pnone}<br>${t.adv}<br>${t.pn}`;$('reset').textContent=t.reset;
}
$('lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);render()};
if($('reset'))$('reset').onclick=()=>{localStorage.removeItem(key);render()};
initOwner().then(()=>fetch('data.json')).then(r=>r.json()).then(d=>{D=d;render()});

(function(){const k='theme',r=document.documentElement;
 function apply(t){r.dataset.theme=t;const b=document.getElementById('theme');if(b)b.textContent=t==='dark'?'☀':'☾'}
 const saved=localStorage.getItem(k)||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');apply(saved);
 document.addEventListener('DOMContentLoaded',()=>{apply(r.dataset.theme);document.getElementById('theme').onclick=()=>{const t=r.dataset.theme==='dark'?'light':'dark';localStorage.setItem(k,t);apply(t)}});
})();
