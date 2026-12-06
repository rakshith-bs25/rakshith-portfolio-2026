/* Colour themes: picker in the nav, saved per visitor, page-wide reveal on change. */
(()=>{
const SCHEMES=[
  {id:'cobalt',name:'Cobalt',note:'Deep blue with amber',sw:['#16259a','#eff2ff','#ffa31a']},
  {id:'forest',name:'Forest',note:'Deep green with coral',sw:['#0c4634','#edf8f2','#ff6f5e']},
  {id:'plum',name:'Plum',note:'Deep purple with lime',sw:['#36126e','#f5f0ff','#b9f04c']},
  {id:'ink',name:'Ink',note:'Near-black with orange',sw:['#16181f','#f4f4f6','#ff7a1a']}
];
const KEY='rs-scheme',root=document.documentElement;
const byId=id=>SCHEMES.find(s=>s.id===id)||SCHEMES[0];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=byId(root.dataset.scheme||(()=>{try{return localStorage.getItem(KEY)}catch(e){return null}})()).id;

const tp=document.querySelector('.tp');
if(!tp)return;
const btn=tp.querySelector('.tp-btn'),pop=tp.querySelector('.tp-pop');
pop.innerHTML='<span class="tp-h" id="tpTitle">Colour theme</span>'
 +'<div class="tp-list" role="radiogroup" aria-labelledby="tpTitle">'
 +SCHEMES.map(s=>`<button type="button" class="tp-o" role="radio" data-s="${s.id}" aria-checked="false" aria-label="${s.name}: ${s.note}" tabindex="-1"><span class="tp-sw" style="--d:${s.sw[0]};--h:${s.sw[2]}" aria-hidden="true"></span>${s.name}</button>`).join('')
 +'</div>';
const opts=[...pop.querySelectorAll('.tp-o')];

function paint(id){
  cur=id;root.dataset.scheme=id;
  try{localStorage.setItem(KEY,id)}catch(e){}
  const s=byId(id);
  opts.forEach(o=>{const on=o.dataset.s===id;o.setAttribute('aria-checked',on);o.tabIndex=on?0:-1});
  btn.setAttribute('aria-label','Colour theme: '+s.name);btn.title='Colour theme: '+s.name;
  let m=document.querySelector('meta[name=theme-color]');
  if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}
  m.content=s.sw[0];
  window.dispatchEvent(new CustomEvent('schemechange',{detail:{id}}));
}
function set(id,from,after){
  id=byId(id).id;
  const done=()=>{if(after)after()};
  if(id===cur){done();return}
  if(!document.startViewTransition||reduce()){paint(id);done();return}
  const r=(from||btn).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  const rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  root.style.setProperty('--tp-x',x+'px');root.style.setProperty('--tp-y',y+'px');root.style.setProperty('--tp-r',rad+'px');
  /* the card closes in the same frame the new colours land, so the reveal sweeps it away */
  document.startViewTransition(()=>{paint(id);done()});
}

function open(){gen++;clearTimeout(closing);closing=0;pop.classList.remove('out');pop.hidden=false;btn.setAttribute('aria-expanded','true');(opts.find(o=>o.dataset.s===cur)||opts[0]).focus()}
let closing=0,gen=0;
function close(focus,fade){
  if(pop.hidden)return;
  const end=()=>{clearTimeout(closing);closing=0;pop.classList.remove('out');pop.hidden=true;btn.setAttribute('aria-expanded','false');if(focus)btn.focus()};
  if(!fade||reduce()){end();return}
  pop.classList.add('out');closing=setTimeout(end,180);
}
btn.addEventListener('click',()=>pop.hidden?open():close(false));
/* a click (or Enter / Space) picks the theme and closes the card; the reveal sweeps it away */
opts.forEach(o=>o.addEventListener('click',()=>set(o.dataset.s,o,()=>close(true))));
pop.addEventListener('keydown',e=>{
  const i=opts.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();close(true);return}
  if(i<0)return;
  const n={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
  if(n){e.preventDefault();const t=opts[(i+n+opts.length)%opts.length];opts.forEach(o=>o.tabIndex=-1);t.tabIndex=0;t.focus();set(t.dataset.s,t)}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();const t=opts[e.key==='Home'?0:opts.length-1];t.focus();set(t.dataset.s,t)}
});
document.addEventListener('pointerdown',e=>{if(!tp.contains(e.target))close(false)});
tp.addEventListener('focusout',e=>{if(e.relatedTarget&&!tp.contains(e.relatedTarget))close(false)});
window.addEventListener('hashchange',()=>close(false));

paint(cur);
window.RSTheme={list:SCHEMES,get:()=>cur,set:id=>set(id)};
})();
