/* Small details: live Berlin time, highlight-to-ask, console hello. Loads after site.js. */
(()=>{
const $=s=>document.querySelector(s);

/* ---------- 0. Greeting on personal company links (/for/sap) ---------- */
if(window.RS_FOR){
  const st=$('.hero .status'),hi=document.createElement('p');
  hi.className='hello-co';
  const say=()=>{hi.textContent=document.documentElement.lang==='de'?`👋 Hallo ${window.RS_FOR}-Team, schön, dass Sie da sind`:`👋 Hi ${window.RS_FOR} team, thanks for stopping by`};
  say();st&&st.insertAdjacentElement('beforebegin',hi);
  new MutationObserver(say).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}

/* ---------- 1. Live Berlin time + what I'm probably doing ---------- */
// Edit this table to match your real week. Days: 0 = Sunday … 6 = Saturday.
const DAY=[
  {from:0, to:7,  en:'Asleep 😴',          de:'Schläft 😴',            state:'off'},
  {from:7, to:9,  en:'Morning coffee ☕',   de:'Morgenkaffee ☕',        state:'on'},
  {from:9, to:10, en:'Morning coffee ☕',   de:'Morgenkaffee ☕',        state:'on',  weekend:true},
  {from:9, to:13, en:'At LabThunder',      de:'Bei LabThunder',        state:'busy',weekdays:true},
  {from:13,to:18, en:'Studying',           de:'Im Studium',            state:'busy',weekdays:true},
  {from:10,to:18, en:'Weekend projects',   de:'Wochenendprojekte',     state:'on',  weekend:true},
  {from:18,to:20, en:'Cooking dinner 🍳',  de:'Kocht Abendessen 🍳',   state:'on'},
  {from:20,to:23, en:'Probably coding',    de:'Wahrscheinlich am Coden',state:'on'},
  {from:23,to:24, en:'Winding down',       de:'Feierabend',            state:'off'}
];
// Christmas to New Year, plus German public holidays (Easter dates are calculated).
const HOLIDAY={en:'On holiday 🎄',de:'Im Urlaub 🎄'},PUBLIC={en:'Public holiday 🇩🇪',de:'Feiertag 🇩🇪'};
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return Date.UTC(y,mo-1,da)}
function dayOff(y,mo,d){
  if((mo===12&&d>=24)||(mo===1&&d===1))return HOLIDAY;
  const fixed=['5-1','10-3','12-25','12-26'];if(fixed.includes(mo+'-'+d))return PUBLIC;
  const diff=Math.round((Date.UTC(y,mo-1,d)-easter(y))/864e5);
  return [-2,1,39,50].includes(diff)?PUBLIC:null; // Good Friday, Easter Monday, Ascension, Whit Monday
}
const loc=$('.me-meta .loc');
if(loc){
  const t=document.createElement('time');t.className='loc-t';
  const sep=document.createElement('span');sep.className='loc-sep';sep.setAttribute('aria-hidden','true');sep.textContent='·';
  loc.append(sep,t);
  const now=document.createElement('span');now.className='now';now.setAttribute('aria-live','off');
  now.innerHTML='<i></i><span></span>';
  loc.insertAdjacentElement('afterend',now);
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'});
  const tick=()=>{
    const p=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));
    const h=+p.hour,wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),weekend=wd===0||wd===6;
    const de=document.documentElement.lang==='de';
    let s=DAY.find(r=>h>=r.from&&h<r.to&&(!r.weekdays||!weekend)&&(!r.weekend||weekend))||DAY[DAY.length-1];
    const off=dayOff(+p.year,+p.month,+p.day);
    if(off&&h>=9&&h<23)s={...off,state:off===HOLIDAY?'off':'on'};
    t.textContent=p.hour+':'+p.minute;t.dateTime=p.hour+':'+p.minute;
    loc.title=now.title=de?'Meine Zeit in Berlin · ich antworte meist innerhalb eines Tages':'My time in Berlin · I usually reply within a day';
    now.dataset.state=s.state;now.lastChild.textContent=de?s.de:s.en;
  };
  new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  tick();
  // update on the minute, not on a drifting interval
  setTimeout(()=>{tick();setInterval(tick,60000)},(60-new Date().getSeconds())*1000);
}

/* ---------- 2. Select any text, ask my AI about it ---------- */
const bub=document.createElement('button');
bub.type='button';bub.className='ask-sel';bub.hidden=true;
bub.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg><span>Ask my AI</span>';
document.body.appendChild(bub);
let picked='',timer=0,chip=null;
const SKIP='input,textarea,select,button,.nav,.tp,#chatV,.arc-win,.ov,.term';
const marq=document.querySelector('.marq');
const hide=()=>{bub.hidden=true;picked='';if(chip){chip.classList.remove('on');chip=null;marq&&marq.classList.remove('hold')}};
function place(r){
  bub.lastChild.textContent=document.documentElement.lang==='de'?'Meine KI fragen':'Ask my AI';
  bub.hidden=false;
  const bw=bub.offsetWidth,bh=bub.offsetHeight,gap=10;
  let x=r.left+r.width/2-bw/2;x=Math.max(8,Math.min(x,innerWidth-bw-8));
  let y=r.top-bh-gap,below=false;
  if(y<70){y=r.bottom+gap;below=true}
  bub.style.left=x+'px';bub.style.top=y+'px';bub.classList.toggle('below',below);
}
function check(){
  if(chip){place(chip.getBoundingClientRect());return}
  const sel=getSelection();
  if(!sel||sel.isCollapsed||!sel.rangeCount){hide();return}
  const text=sel.toString().replace(/\s+/g,' ').trim();
  const node=sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement);
  if(text.length<2||text.length>180||!node||!node.closest('#home')||node.closest(SKIP)){hide();return}
  const r=sel.getRangeAt(0).getBoundingClientRect();
  if(!r.width&&!r.height){hide();return}
  picked=text;place(r);
}
document.addEventListener('selectionchange',()=>{if(chip)return;clearTimeout(timer);timer=setTimeout(check,140)});
addEventListener('scroll',()=>{if(!bub.hidden)check()},{passive:true}); // follow the text while scrolling
addEventListener('resize',hide);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bub.hidden){hide();getSelection().removeAllRanges()}});
/* skills strip: hover pauses it, a click shows the same "Ask my AI" bubble (it does not open the chat) */
if(marq){
  marq.addEventListener('click',e=>{
    const sp=e.target.closest('.marq span');if(!sp)return;
    if(chip===sp){hide();return}
    hide();getSelection().removeAllRanges();
    chip=sp;sp.classList.add('on');marq.classList.add('hold');picked=sp.textContent.trim();
    place(sp.getBoundingClientRect());
  });
  marq.addEventListener('mouseover',e=>{const sp=e.target.closest('.marq span');if(sp&&!sp.title)sp.title='Click to ask my AI about '+sp.textContent.trim()});
}
document.addEventListener('pointerdown',e=>{if(chip&&!bub.contains(e.target)&&!marq.contains(e.target))hide()});
bub.addEventListener('mousedown',e=>e.preventDefault()); // keep the selection while clicking
bub.addEventListener('click',()=>{
  if(!picked||!window.RS)return;
  const q=picked.length<=40&&!/[.?!]$/.test(picked)
    ?`What has Rakshith done with ${picked}?`
    :`Can you tell me more about this: "${picked}"`;
  hide();getSelection().removeAllRanges();RS.ask(q);
});

/* ---------- footer ---------- */
{
const y=document.querySelector('[data-year]');if(y)y.textContent=new Date().getFullYear();
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-copy]');
  if(c){const t=c.querySelector('span'),v=c.dataset.copy;
    const ok=()=>{t.textContent='Copied ✓';clearTimeout(c._t);c._t=setTimeout(()=>t.textContent='Copy',1800)};
    (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(ok,()=>{location.href='mailto:'+v});return}
  if(e.target.closest('[data-top]')){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});document.querySelector('.logo')?.focus({preventScroll:true});return}
  if(e.target.closest('[data-search]')){document.getElementById('kOpen')?.click()}
});
}

/* ---------- 3. A hello for developers who open the console ---------- */
const accent=getComputedStyle(document.documentElement).getPropertyValue('--hot').trim()||'#ffa31a';
const go=h=>{location.hash=h;return '→ opening '+h};
Object.assign(window,{
  play:()=>go('arcade-bughunt'),
  hire:()=>{location.href='mailto:rakshith.bs25@gmail.com?subject=Hi%20Rakshith%20(found%20you%20in%20the%20console)';return '→ opening your mail app'},
  cv:()=>go('cv'),
  ask:q=>{if(!q)return 'Usage: ask("What did you build with Spring Boot?")';RS.ask(String(q));return '→ asking my AI'}
});
console.log(
  '%c R %c Hey, fellow developer 👋',
  `background:${accent};color:#1d1300;font:700 14px/1.6 system-ui;padding:2px 8px;border-radius:6px`,
  'font:600 14px/1.6 system-ui'
);
console.log(
  '%cYou opened the console, so you are my kind of person.\n\n'+
  '  play()        Bug Hunt, right here\n'+
  '  ask("…")      ask my AI anything\n'+
  '  cv()          one-page CV\n'+
  '  hire()        email me\n\n'+
  'Built with Next.js, TypeScript and vanilla JS. Tested with Playwright.',
  'font:13px/1.6 ui-monospace,Menlo,monospace;color:inherit'
);
})();
