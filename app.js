let D,lang=localStorage.getItem('lang')||'ar';
const T={ar:{title:'لوحة القنوات',ch:'القنوات',hit:'اللي نجح',miss:'اللي ماحصلش',next:'الجاي',now:'دلوقتي',target:'الهدف',asof:'بتاريخ',na:'لسه مفيش رقم',
 pw:'اختيار صاحب القناة',pnone:'لسه ما اتحددش',adv:'التصويت استشاري، وصاحب القناة هو اللي بيختار الفيديو.',pn:'صوتك محفوظ على جهازك بس. غيّر اختيارك في أي وقت.',reset:'امسح التصويت',foot:'الأرقام من صفحات القنوات العامة أو من صاحب القناة. مفيش أرقام مختلقة.',lang:'English',subs:'مشترك',wk:'اتحسب من أول الأسبوع'},
 en:{title:'Channel Dashboard',ch:'Channels',hit:'What hit',miss:'What didn\'t',next:"What's coming",now:'Now',target:'Target',asof:'as of',na:'no number yet',
 pw:'Owner\'s pick',pnone:'not picked yet',adv:'Voting is advisory. The channel owner picks the video.',pn:'Your vote is saved on this device only. Change it any time.',reset:'Clear vote',foot:'Numbers come from public channel pages or from the channel owner. Nothing is made up.',lang:'العربية',subs:'subscribers',wk:'counted from the start of the week'}};
const $=id=>document.getElementById(id);
const pg=document.body.dataset.page;
const key='vote';
const NAV={ar:['الرئيسية','عن القنوات'],en:['Home','About']};
function render(){
  const t=T[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $('title').textContent=t.title;$('lang').textContent=t.lang;
  $('nav').innerHTML=`<a href="index.html">${NAV[lang][0]}</a><a href="about.html">${NAV[lang][1]}</a>`+D.channels.map(c=>`<a href="channel-${c.id}.html">${c.platform==='YouTube'?'YT ':''}${c.id==='yt-ar'?'AR':c.id==='yt-en'?'EN':'TikTok'}</a>`).join('');
  $('foot').textContent=t.foot+' · '+D.updated;
  if(pg==='about'){$('aboutT').textContent=NAV[lang][1];$('aboutB').innerHTML=D.about[lang].map(x=>`<p>${x}</p>`).join('');return}
  if(pg.startsWith('channel:')){const c=D.channels.find(x=>x.id===pg.slice(8));
   $('chDetail').innerHTML=`<div class="pf">${c.platform}</div><h2>${c['name_'+lang]}</h2><p>${c.blurb[lang]}</p><a href="${c.url}" target="_blank" rel="noopener">${c.handle}</a><div class="n big">${c.subs==null?'—':c.subs} <small>${t.subs}</small></div><div class="muted">${c.subs==null?t.na:t.asof+' '+c.asof}${c.target?' · '+t.target+': '+c.target:''}</div>`+(c.target&&c.subs!=null?`<div class="bar"><div style="width:${Math.min(100,c.subs/c.target*100)}%"></div></div>`:'');return}
  const w=D.week,subs=D.channels.reduce((a,c)=>a+(c.subs||0),0),gained=Math.max(0,subs-w.baseline);
  $('weekTitle').textContent=w['label_'+lang];$('weekNow').textContent=gained;$('weekGoal').textContent=w.goal;
  $('weekUnit').textContent=w['unit_'+lang];$('weekBar').style.width=Math.min(100,gained/w.goal*100)+'%';
  $('weekNote').textContent=w['note_'+lang]+' ('+t.wk+': '+w.baseline+' '+t.subs+')';
  $('chTitle').textContent=t.ch;
  $('channels').innerHTML=D.channels.map(c=>`<div class="card ch"><div class="pf">${c.platform}</div><h3><a href="channel-${c.id}.html">${c['name_'+lang]}</a></h3><a href="${c.url}" target="_blank" rel="noopener">${c.handle}</a>
   <div class="n">${c.subs==null?'—':c.subs} <small class="muted">${t.subs}</small></div>
   <div class="muted">${c.subs==null?t.na:t.asof+' '+c.asof}${c.target?' · '+t.target+': '+c.target:''}</div></div>`).join('');
  [['hit','hitT','hit'],['missed','missT','miss'],['next','nextT','next']].forEach(([a,b,k])=>{$(b).textContent=t[k];$(a).innerHTML=D[a].map(x=>`<li>${x[lang]}</li>`).join('')});
  $('pollQ').textContent=D.poll['question_'+lang];
  const v=localStorage.getItem(key);
  $('options').innerHTML=D.poll.options.map(o=>`<button class="opt ${v===o.id?'me':''}" data-id="${o.id}"><div class="fill" style="width:${v===o.id?100:0}%"></div><span>${v===o.id?'✓ ':''}${o[lang]}</span></button>`).join('');
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{localStorage.setItem(key,b.dataset.id);render()});
  const wo=D.poll.options.find(o=>o.id===D.poll.winner);$('pollNote').textContent=t.pw+': '+(wo?wo[lang]:t.pnone)+' · '+t.adv+' '+t.pn;$('reset').textContent=t.reset;
}
$('lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);render()};
$('reset').onclick=()=>{localStorage.removeItem(key);render()};
fetch('data.json').then(r=>r.json()).then(d=>{D=d;render()});
