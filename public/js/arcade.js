/* Rakshith Arcade · prototype */
(()=>{
/* Arcade core: helpers, sound, storage, leaderboard, result screen, menu */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('rs-arc-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('rs-arc-'+k,JSON.stringify(v))}catch(e){}}};
const rnd=(a,b)=>a+Math.random()*(b-a);
const css=n=>getComputedStyle(document.body).getPropertyValue(n).trim();
const colorOf=v=>{const s=document.createElement('span');s.style.color=`var(${v})`;document.body.appendChild(s);const c=getComputedStyle(s).color;s.remove();return c};

/* ---- sound ---- */
let muted=store.get('muted',false),actx=null;
function tone(type,f1,f2,dur,vol,delay=0){const t=actx.currentTime+delay;const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+dur+.02)}
function sfx(k,p=0){if(muted)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
 const S={squash:['square',520,140,.11,.07],crit:['square',900,200,.16,.08],combo:['triangle',440+p*110,700+p*110,.14,.09],power:['sine',420,1200,.32,.1],fail:['sawtooth',230,70,.32,.06],boss:['sawtooth',140,80,.14,.08],jump:['sine',320,640,.12,.07],point:['triangle',880,1320,.09,.06],clear:['triangle',660,990,.25,.09],tick:['square',1300,1300,.025,.03],wrong:['square',190,110,.22,.07],type:['square',1700,1700,.012,.02],move:['square',600,600,.02,.025]}[k];
 if(S)tone(...S);
 if(k==='win')[523,659,784,1046].forEach((f,i)=>tone('triangle',f,f,.22,.08,i*.11));
 if(k==='over')[392,330,262].forEach((f,i)=>tone('triangle',f,f*.97,.25,.08,i*.16));
 if(k==='level')[440,660].forEach((f,i)=>tone('sine',f,f,.18,.08,i*.12));
}catch(e){}}
function muteBtn(){const b=document.createElement('button');b.className='btn arc-mute';const set=()=>{b.textContent=muted?'Sound off':'Sound on';b.setAttribute('aria-pressed',!muted)};set();b.onclick=()=>{muted=!muted;store.set('muted',muted);document.querySelectorAll('.arc-mute').forEach(x=>{x.textContent=muted?'Sound off':'Sound on'});if(!muted)sfx('point')};return b}

/* ---- games registry ---- */
const GAMES=[
 {id:'bughunt',name:'Bug Hunt 2.0',tag:'Squash bugs across Dev, Staging and Production, then beat the outage boss. Combos, power-ups, sound.',unit:'pts',high:true,target:320},
 {id:'spotbug',name:'Spot the Bug',tag:'Real code, one buggy line. Find it before the timer runs out.',unit:'pts',high:true,target:130},
 {id:'runner',name:'Deploy Runner',tag:'Jump over failing builds and ship your release to production.',unit:'pts',high:true,target:220},
 {id:'sqlgolf',name:'SQL Golf',tag:'Answer data questions with the shortest SQL you can write.',unit:'strokes',high:false,target:null},
];
const G=id=>GAMES.find(g=>g.id===id);
const RANKS={bughunt:[[0,'Intern'],[80,'Junior Tester'],[180,'SDET'],[300,'Senior SDET'],[450,'QA Legend']],spotbug:[[0,'Code Skimmer'],[50,'Reviewer'],[100,'Senior Reviewer'],[140,'Bug Whisperer']],runner:[[0,'Local build'],[60,'Staging'],[150,'Production'],[300,'Release Captain']],stack:[[0,'Hello World'],[400,'MVP'],[1500,'Scale-up'],[4000,'Unicorn']]};
const rankOf=(id,s)=>{const r=RANKS[id];if(!r)return '';let n=r[0][1];for(const [t,l] of r)if(s>=t)n=l;return n};
const TOP=3,API='/api/leaderboard';
const localBoard=id=>store.get('board-'+id,[]);
function localAdd(id,name,sc){const g=G(id);const b=localBoard(id);b.push({n:name.slice(0,16)||'Anonymous',s:sc});b.sort((x,y)=>g.high?y.s-x.s:x.s-y.s);store.set('board-'+id,b.slice(0,TOP))}
function recordBest(id,sc){const g=G(id);const b=store.get('best-'+id,null);if(b==null||(g.high?sc>b:sc<b))store.set('best-'+id,sc)}
const best=id=>store.get('best-'+id,null);
async function fetchTop(id){try{const r=await fetch(`${API}?game=${encodeURIComponent(id)}`,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(!Array.isArray(j.top))throw 0;return {top:j.top,shared:true}}catch(e){return {top:localBoard(id),shared:false}}}
async function submitTop(id,name,sc){try{const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game:id,name,score:sc})});const j=await r.json().catch(()=>({}));
 if(r.ok&&Array.isArray(j.top))return {top:j.top,shared:true};if(r.status===400||r.status===429)return {top:null,shared:true,error:j.error||'Score not accepted'};throw 0}catch(e){localAdd(id,name,sc);return {top:localBoard(id),shared:false}}}
const qual=(id,top,sc)=>{const g=G(id);if(g.high&&sc<=0)return false;if(top.length<TOP)return true;const w=top[top.length-1].s;return g.high?sc>w:sc<w};

/* ---- result screen ---- */
function result(id,o,again){const g=G(id);const ov=document.createElement('div');ov.className='arc-res';
 const rank=o.rank||rankOf(id,o.score);recordBest(id,o.score);refreshCards&&refreshCards();
 const tgt=o.target!=null?o.target:g.target;
 const beat=tgt!=null?(g.high?o.score>=tgt:o.score<=tgt):null;
 ov.innerHTML=`<div class="arc-rc" role="dialog" aria-modal="true" aria-label="${esc(g.name)} result">
  <span class="small">${esc(g.name)}</span><h2>${esc(o.title)}</h2>
  <div class="arc-big"><b class="num">0</b><span>${esc(g.unit)}</span></div>
  ${rank?`<span class="arc-badge">${esc(rank)}</span>`:''}
  ${tgt!=null?`<p class="arc-ghost ${beat?'win':''}">${beat?'You beat Rakshith\'s target of '+tgt+'.':'Rakshith\'s target: '+tgt+' '+esc(g.unit)+'. '+(g.high?'Can you beat it?':'Can you get under it?')}</p>`:''}
  ${o.lines&&o.lines.length?`<ul class="arc-lines">${o.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}
  ${o.verdict?`<p>${esc(o.verdict)}</p>`:''}
  <div class="arc-slot"></div>
  <div class="arc-lb"><b>Top 3</b><ol><li class="small">Loading the leaderboard…</li></ol></div>
  <div class="arc-acts"><button class="btn pri" data-a="again">Play again</button><button class="btn" data-a="copy">Copy result</button><button class="btn" data-a="close">Close</button></div></div>`;
 document.body.appendChild(ov);sfx(beat||o.good?'win':'over');
 const num=ov.querySelector('.num'),to=o.score,t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/900);num.textContent=Math.round(to*(1-(1-k)**3));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);
 const close=()=>{ov.remove()};
 const lb=ov.querySelector('.arc-lb'),slot=ov.querySelector('.arc-slot');
 const medal=['1st','2nd','3rd'];
 const drawLb=(top,shared,me)=>{lb.innerHTML=`<b>Top 3 · ${shared?'all players':'this browser'}</b><ol>${top.length?top.map((r,i)=>`<li class="${me&&r.n===me.n&&r.s===me.s?'me':''}"><span>${medal[i]||i+1+'.'} ${esc(r.n)}</span><b>${esc(r.s)}</b></li>`).join(''):'<li class="small">No scores yet. Be the first.</li>'}</ol>${shared?'':'<span class="small">Scores are saved in this browser until the shared leaderboard is connected.</span>'}`};
 fetchTop(id).then(({top,shared})=>{if(!ov.isConnected)return;drawLb(top,shared);
  if(!qual(id,top,o.score))return;
  slot.innerHTML=`<form class="arc-name"><label for="arcNm">You made the top 3! Enter your name to save it.</label><div><input id="arcNm" maxlength="16" placeholder="Your name" autocomplete="nickname" required><button class="btn pri">Save</button></div><span class="small arc-err" role="status"></span></form>`;
  const f=slot.querySelector('form'),inp=f.querySelector('input');inp.value=store.get('name','');setTimeout(()=>inp.focus(),60);
  f.onsubmit=async e=>{e.preventDefault();const n=inp.value.trim().slice(0,16);if(!n){inp.focus();return}store.set('name',n);f.querySelector('button').disabled=true;
   const res=await submitTop(id,n,o.score);if(res.error){f.querySelector('.arc-err').textContent=res.error;f.querySelector('button').disabled=false;return}
   f.remove();drawLb(res.top,res.shared,{n,s:o.score});sfx('point')}});
 ov.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;
  if(a.dataset.a==='again'){close();again&&again()}else if(a.dataset.a==='close')close();
  else{navigator.clipboard?.writeText(`${g.name} on Rakshith's portfolio: ${o.score} ${g.unit}${rank?' ('+rank+')':''}. Can you beat it?`).then(()=>a.textContent='Copied',()=>a.textContent='Copy failed').catch(()=>{})}});
 ov.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}

/* ---- art for cards ---- */
const ART={
 bughunt:`<svg viewBox="0 0 200 100"><g transform="translate(70 52) rotate(-20) scale(1.5)">${''}<g stroke="#1d2230" stroke-width="2.4" stroke-linecap="round"><line x1="-6" y1="-8" x2="-17" y2="-12"/><line x1="6" y1="-8" x2="17" y2="-12"/><line x1="-6" y1="0" x2="-17" y2="0"/><line x1="6" y1="0" x2="17" y2="0"/><line x1="-6" y1="8" x2="-17" y2="12"/><line x1="6" y1="8" x2="17" y2="12"/></g><ellipse cy="3" rx="10" ry="13" fill="#e5484d"/><circle cy="-12" r="6" fill="#b8282d"/></g><g transform="translate(140 40) rotate(25)"><ellipse cy="3" rx="8" ry="10" fill="#f5a524"/><circle cy="-8" r="5" fill="#a86b00"/></g><g transform="translate(150 75) rotate(60)"><ellipse cy="2" rx="6" ry="8" fill="#0fb5c6"/><circle cy="-7" r="4" fill="#0a7f8b"/></g><circle cx="115" cy="62" r="9" fill="#3ddc84" opacity=".8"/></svg>`,
 spotbug:`<svg viewBox="0 0 200 100"><rect x="30" y="14" width="140" height="72" rx="8" fill="#0d1117"/>${[0,1,2,3,4].map(i=>`<rect x="44" y="${24+i*12}" width="${[80,100,64,110,70][i]}" height="5" rx="2" fill="${i===2?'#ff6b5a':'#3a4356'}"/>`).join('')}<rect x="34" y="45" width="132" height="12" rx="3" fill="#ff6b5a" opacity=".18"/><circle cx="160" cy="51" r="10" fill="none" stroke="#ff6b5a" stroke-width="2.5"/></svg>`,
 runner:`<svg viewBox="0 0 200 100"><line x1="0" y1="80" x2="200" y2="80" stroke="currentColor" stroke-opacity=".3" stroke-width="2"/><g transform="translate(60 52)"><rect x="-12" y="-14" width="24" height="28" rx="10" fill="var(--acc)"/><circle cy="-3" r="5" fill="#fff"/><path d="M-6 14 0 26 6 14Z" fill="#f5a524"/></g><rect x="120" y="58" width="22" height="22" rx="4" fill="#e5484d"/><path d="M126 64l10 10m0-10-10 10" stroke="#fff" stroke-width="2.5"/><circle cx="168" cy="40" r="9" fill="#1fbf6a"/><path d="M164 40l3 3 6-6" stroke="#fff" stroke-width="2.5" fill="none"/></svg>`,
 sqlgolf:`<svg viewBox="0 0 200 100"><text x="22" y="46" font-family="JetBrains Mono,monospace" font-size="17" font-weight="600" fill="var(--acc)">SELECT</text><text x="22" y="70" font-family="JetBrains Mono,monospace" font-size="14" fill="currentColor" opacity=".6">count(*) …</text><circle cx="160" cy="58" r="6" fill="currentColor"/><line x1="160" y1="20" x2="160" y2="58" stroke="currentColor" stroke-width="2"/><path d="M160 20l18 7-18 7Z" fill="#e5484d"/><ellipse cx="160" cy="80" rx="22" ry="4" fill="#1fbf6a" opacity=".6"/></svg>`,
 terminal:`<svg viewBox="0 0 200 100"><rect x="24" y="14" width="152" height="72" rx="8" fill="#050a06"/><text x="36" y="40" font-family="JetBrains Mono,monospace" font-size="12" fill="#3ddc84">$ sudo hire rakshith</text><text x="36" y="58" font-family="JetBrains Mono,monospace" font-size="12" fill="#3ddc84" opacity=".7">permission granted</text><rect x="36" y="66" width="8" height="12" fill="#3ddc84"/></svg>`,
 stack:`<svg viewBox="0 0 200 100">${[[60,70,'#2443ff'],[80,70,'#2443ff'],[100,70,'#0fb5c6'],[120,70,'#0fb5c6'],[60,50,'#f5a524'],[80,50,'#1fbf6a'],[100,50,'#1fbf6a'],[100,30,'#1fbf6a'],[140,70,'#e5484d'],[140,50,'#e5484d']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="19" height="19" rx="3" fill="${c}"/>`).join('')}</svg>`};

/* ---- styles ---- */
const style=document.createElement('style');style.textContent=`
.arc-head{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.arc-head h1{font-size:clamp(36px,5vw,56px)}
.arc-head p{margin:10px 0 0;color:var(--mute);max-width:56ch}
.arc-ctrl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.arc-ctrl select{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 14px;font-size:16px;cursor:pointer}
.arc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.arc-card{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;cursor:pointer;text-align:left;padding:0;display:flex;flex-direction:column;transition:transform .2s,border-color .2s;color:var(--ink)}
.arc-card:hover{transform:translateY(-3px);border-color:var(--acc)}
.arc-art{height:116px;background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 16%,transparent),color-mix(in srgb,var(--acc2) 14%,transparent));display:grid;place-items:center;color:var(--ink)}
.arc-art svg{height:100%;width:100%}
.arc-cb{padding:16px 18px 18px;display:grid;gap:6px}
.arc-cb h3{font-size:20px}
.arc-cb p{margin:0;color:var(--mute);font-size:15px}
.arc-meta{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:var(--mute);margin-top:6px}
.arc-meta b{color:var(--ink)}
.arc-stage{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:clamp(14px,2.5vw,24px);margin-bottom:28px}
.arc-stage[hidden]{display:none}
.st-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.st-h h2{font-size:clamp(24px,3vw,32px)}
.st-h div{display:flex;gap:8px;flex-wrap:wrap}
.arc-res{position:fixed;inset:0;z-index:90;background:rgba(5,7,12,.55);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px;overflow-y:auto}
.arc-rc{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:24px;padding:clamp(20px,4vw,32px);width:min(460px,100%);display:grid;gap:12px;text-align:center;animation:rcin .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes rcin{from{opacity:0;transform:scale(.85) translateY(20px)}}
.arc-rc h2{font-size:clamp(24px,3vw,30px)}
.arc-big{display:flex;align-items:baseline;justify-content:center;gap:8px}
.arc-big b{font-size:clamp(56px,10vw,80px);line-height:1;background:linear-gradient(135deg,var(--acc),var(--acc2));-webkit-background-clip:text;background-clip:text;color:transparent;font-variant-numeric:tabular-nums}
.arc-big span{color:var(--mute)}
.arc-badge{justify-self:center;padding:6px 14px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:600;animation:bdg .5s .5s both cubic-bezier(.2,1.6,.4,1)}
@keyframes bdg{from{opacity:0;transform:scale(.3) rotate(-8deg)}}
.arc-ghost{margin:0;padding:10px;border-radius:12px;background:var(--soft);font-size:15px}
.arc-ghost.win{background:color-mix(in srgb,#1fbf6a 16%,transparent)}
.arc-lines{list-style:none;padding:0;margin:0;display:grid;gap:4px;font-size:15px;color:var(--mute)}
.arc-rc p{margin:0}
.arc-name{display:grid;gap:6px;text-align:left;font-size:14px}
.arc-name div{display:flex;gap:8px}
.arc-name input{flex:1;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);padding:0 12px;font-size:16px}
.arc-lb{text-align:left;background:var(--soft);border-radius:14px;padding:12px 14px}
.arc-lb ol{margin:8px 0;padding-left:22px}
.arc-lb li{padding:3px 0}
.arc-lb li span{display:inline-block;min-width:9em}
.arc-lb li.me{color:var(--acc);font-weight:600}
.arc-lb li{display:flex;justify-content:space-between;gap:12px}
.arc-lb ol{list-style:none;padding-left:0}
.arc-err{color:#e5484d}
.arc-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
@media(max-width:1000px){.arc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.arc-grid{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(style);

/* ---- home section + game window ---- */
const wstyle=document.createElement('style');wstyle.textContent=`
.arc-win{position:fixed;inset:0;z-index:85;background:rgba(5,7,12,.45);backdrop-filter:blur(6px);display:grid;place-items:center;padding:clamp(8px,3vw,32px);animation:awin .25s ease-out}
@keyframes awin{from{opacity:0}}
.arc-wc{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:24px;width:min(1080px,100%);max-height:100%;overflow-y:auto;padding:clamp(14px,2.5vw,24px);box-shadow:0 30px 80px rgba(0,0,0,.35);animation:rcin .35s cubic-bezier(.2,1.3,.4,1)}
.arc-feat{grid-column:1/-1;flex-direction:row}
.arc-feat .arc-art{height:auto;min-height:200px;flex:1.3}
.arc-feat .arc-cb{flex:1;align-content:center;padding:24px}
.arc-feat h3{font-size:clamp(24px,3vw,32px)}
`;document.head.appendChild(wstyle);
let root=null,current=null,win=null;
function refreshCards(){if(!root)return;GAMES.forEach(g=>{const m=root.querySelector(`[data-best="${g.id}"]`);if(m){const b=best(g.id);m.textContent=b==null?'No score yet':b+' '+g.unit}})}
function buildHome(){root=$('#arcRoot');if(!root||root.dataset.ready)return;root.dataset.ready=1;
 root.innerHTML=`<div class="arc-head"><div><h2>Arcade</h2><p>Small games built around the work I do. They open right here on the page. Set a high score and try to beat my target.</p></div><div class="arc-ctrl"><select id="arcSel" aria-label="Choose a game"><option value="">Choose a game…</option>${GAMES.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></div></div>
 <div class="arc-grid">${GAMES.map((g,i)=>`<button class="arc-card" data-g="${g.id}"><span class="arc-art">${ART[g.id]}</span><span class="arc-cb"><h3>${esc(g.name)}</h3><p>${esc(g.tag)}</p><span class="arc-meta"><span>Your best: <b data-best="${g.id}"></b></span><span>${g.id==='bughunt'?'Plays on this page':'Play'}</span></span></span></button>`).join('')}</div>`;
 root.addEventListener('click',e=>{const c=e.target.closest('[data-g]');if(c)location.hash='arcade-'+c.dataset.g});
 root.querySelector('#arcSel').addEventListener('change',e=>{if(e.target.value){location.hash='arcade-'+e.target.value;e.target.value=''}});
 refreshCards()}
function closeWin(){if(current&&current.stop)current.stop();current=null;if(win){win.remove();win=null;document.documentElement.style.overflow=''}}
function stop(){closeWin();document.querySelectorAll('.arc-res').forEach(x=>x.remove())}
function backToArcade(){history.replaceState(null,'','#arcade')}
function route(h){buildHome();const id=h.startsWith('arcade-')?h.slice(7):'';stop();
 if(!id||!G(id))return;
 if(id==='bughunt'){BugHunt.open();return}
 win=document.createElement('div');win.className='arc-win';
 win.innerHTML=`<div class="arc-wc" role="dialog" aria-modal="true" aria-label="${esc(G(id).name)}"><div class="st-h"><h2>${esc(G(id).name)}</h2><div id="arcTools"><button class="btn" id="arcClose">Close game</button></div></div><div id="arcMount"></div></div>`;
 document.body.appendChild(win);document.documentElement.style.overflow='hidden';
 win.querySelector('#arcTools').prepend(muteBtn());
 const close=()=>{stop();backToArcade()};
 win.querySelector('#arcClose').onclick=close;win.addEventListener('click',e=>{if(e.target===win)close()});
 win.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.arc-res'))close()});
 current=GAMEMOD[id](win.querySelector('#arcMount'));win.querySelector('#arcClose').focus({preventScroll:true})}
/* Bug Hunt 2.0 · calm 2-minute version
   Warm-up 20s → Dev 25s → Staging 25s → Production 25s → Boss 25s (max 2:00)
   One new thing per stage, announced by a toast. Max one power-up on screen. One golden bug per stage. */
const BugHunt=(()=>{
 const TYPES={bug:{c:'#2b3142',d:'#1d2230',pts:1,v:85,n:'Bug'},crit:{c:'#e5484d',d:'#8c1d20',pts:3,v:165,n:'Critical'},leak:{c:'#f5a524',d:'#8a5a00',pts:2,v:55,n:'Memory leak'},race:{c:'#0fb5c6',d:'#07707a',pts:1,v:105,n:'Race condition'},flaky:{c:'#8a93a6',d:'#4a5163',pts:2,v:90,n:'Flaky test'},heisen:{c:'#6f86ff',d:'#2a3a9a',pts:4,v:95,n:'Heisenbug'},gold:{c:'#f5b800',d:'#8a6500',pts:15,v:230,n:'Golden bug'}};
 const DESC={bug:'Regular bug',crit:'Fast. Hard to catch',leak:'Grows bigger. Too big and the server crashes',race:'Splits into two small bugs when hit',flaky:'Jumps to a random spot',heisen:'Fades out when your mouse gets close',gold:'Rare. Crosses the screen once per stage'};
 const STAGES=[
  {n:'Warm-up',t:20,sp:1.25,max:3,vm:.7,ty:['bug'],msg:'Click bugs to squash them. Don\'t let them escape.'},
  {n:'Dev',t:25,sp:1.0,max:5,vm:.85,ty:['bug','bug','leak'],msg:'New: Memory leak (grows, then crashes). Green buttons are power-ups: click them.'},
  {n:'Staging',t:25,sp:.85,max:7,vm:.95,ty:['bug','bug','leak','race','flaky'],msg:'New: Race condition (splits in two) and Flaky test (teleports).'},
  {n:'Production',t:25,sp:.7,max:9,vm:1.05,ty:['bug','crit','leak','race','flaky','heisen'],msg:'New: Critical (fast, 3 pts) and Heisenbug (fades near your mouse).'},
  {n:'Boss',t:25,sp:1.5,max:4,vm:1,ty:['bug','crit'],msg:'Production outage! Hit the big bug 12 times.'}];
 const POW={hotfix:{n:'Hotfix',d:'squashes every bug on screen'},slow:{n:'CI pause',d:'slows all bugs for 4 seconds'},review:{n:'Code review',d:'shows hidden bugs, double points for 5 s'}};
 const svg=(t,big)=>{const T=TYPES[t];return `<svg viewBox="-26 -26 52 52" aria-hidden="true"><g stroke="${T.d}" stroke-width="2.4" stroke-linecap="round">${[-8,0,8].map((y,k)=>`<line class="lg${k%2?' b':''}" x1="-6" y1="${y}" x2="-17" y2="${y+(k-1)*4}"/><line class="lg${k%2?'':' b'}" x1="6" y1="${y}" x2="17" y2="${y+(k-1)*4}"/>`).join('')}<line x1="-3" y1="-15" x2="-8" y2="-22"/><line x1="3" y1="-15" x2="8" y2="-22"/></g><ellipse cx="0" cy="3" rx="10" ry="13" fill="${T.c}"${t==='flaky'?' stroke="'+T.d+'" stroke-dasharray="3 2" stroke-width="1.5"':''}/><line x1="0" y1="-9" x2="0" y2="15" stroke="${T.d}" stroke-width="1.6"/><circle cx="0" cy="-12" r="6" fill="${T.d}"/>${big?'<circle cx="-2.5" cy="-13" r="1.6" fill="#fff"/><circle cx="2.5" cy="-13" r="1.6" fill="#fff"/>':''}<circle cx="-4" cy="0" r="2" fill="#fff" opacity=".35"/><circle cx="4" cy="7" r="2" fill="#fff" opacity=".35"/></svg>`};
 const st=document.createElement('style');st.textContent=`
#bh2{position:fixed;inset:0;z-index:80;pointer-events:none}
#bh2[hidden],#bh2 [hidden]{display:none!important}
.b2-block{position:fixed;inset:0;pointer-events:auto;cursor:crosshair;background:transparent}
.b2-hud{pointer-events:auto;position:fixed;top:74px;left:50%;transform:translateX(-50%);display:flex;gap:12px;align-items:center;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 10px;box-shadow:0 10px 30px rgba(10,13,20,.2);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:15px;z-index:3;max-width:calc(100vw - 16px);overflow-x:auto}
.b2-hud b{font-size:17px}
.b2-lv{padding:3px 10px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:600;font-size:13px}
.b2-prog{display:flex;gap:3px}
.b2-prog i{width:14px;height:6px;border-radius:3px;background:var(--soft);position:relative;overflow:hidden}
.b2-prog i.done{background:var(--acc)}
.b2-prog i.cur::after{content:"";position:absolute;inset:0;width:var(--p,0%);background:var(--acc)}
.b2-t.low{color:#e5484d}
.b2-cmb{display:flex;align-items:center;gap:6px}
.b2-cmb b{color:var(--acc);display:inline-block}
.b2-cmb b.pop{animation:b2pop .35s}
@keyframes b2pop{50%{transform:scale(1.5)}}
.b2-bar{width:48px;height:6px;border-radius:3px;background:var(--soft);overflow:hidden}
.b2-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--acc2));width:0}
.b2-pw{font-size:13px;padding:3px 10px;border-radius:999px;background:#1fbf6a;color:#fff}
.b2-hud .btn{min-height:38px;padding:0 12px}
.b2-hud .end{background:#e5484d;border-color:#e5484d;color:#fff}
.b2-boss{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);width:min(420px,90vw);background:var(--card);border:1px solid #e5484d;border-radius:12px;padding:8px 12px;display:grid;gap:6px;font-weight:600;color:#e5484d;z-index:3}
.b2-boss .hp{height:10px;border-radius:5px;background:var(--soft);overflow:hidden}
.b2-boss .hp i{display:block;height:100%;background:#e5484d;transition:width .15s}
.b2toasts{position:fixed;top:130px;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;width:min(560px,92vw);display:grid;justify-items:center}
.b2toast{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:12px 20px;box-shadow:0 16px 40px rgba(10,13,20,.22);text-align:center;animation:b2t var(--d,2.6s) ease both}
.b2toast b{display:block;font-size:19px}
.b2toast span{color:var(--mute);font-size:14px;line-height:1.4;display:block;margin-top:2px}
.b2toast.gold{border-color:#f5b800}
.b2toast.good{border-color:#1fbf6a}
@keyframes b2t{0%{opacity:0;transform:translateY(-12px)}10%,85%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-8px)}}
.b2bug{position:fixed;left:0;top:0;width:48px;height:48px;margin:-24px 0 0 -24px;pointer-events:auto;cursor:crosshair;border:0;background:none;padding:0;touch-action:manipulation;z-index:1}
.b2bug svg{width:100%;height:100%;overflow:visible}
.b2bug .lg{transform-box:fill-box;transform-origin:center;animation:b2leg .16s linear infinite alternate}
.b2bug .lg.b{animation-direction:alternate-reverse}
@keyframes b2leg{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
#bh2.rv .b2bug{outline:2px dashed #ffcf5c;outline-offset:4px;border-radius:50%}
.b2bug.boss{width:150px;height:150px;margin:-75px 0 0 -75px}
.b2bug.gold{width:72px;height:72px;margin:-36px 0 0 -36px}
.b2bug.gold::before{content:"";position:absolute;inset:-10px;border-radius:50%;background:radial-gradient(circle,rgba(245,184,0,.45),transparent 70%)}
.b2bug.hit svg{animation:b2hit .15s}
@keyframes b2hit{50%{transform:scale(.88)}}
.b2pow{position:fixed;left:0;top:0;pointer-events:auto;z-index:2;border:0;border-radius:14px;padding:8px 14px;display:grid;text-align:left;line-height:1.25;font-weight:700;color:#fff;background:linear-gradient(135deg,#1fbf6a,#0fb5c6);box-shadow:0 6px 18px rgba(31,191,106,.45);cursor:pointer;animation:b2pp 1s ease-in-out infinite alternate;white-space:nowrap;font-size:14px}
.b2pow small{font-weight:500;font-size:12px;opacity:.92}
@keyframes b2pp{to{box-shadow:0 6px 28px rgba(31,191,106,.8)}}
.b2fx{position:fixed;left:0;top:0;pointer-events:none;animation:b2fade 1.1s ease-out forwards}
@keyframes b2fade{0%{opacity:1;transform:var(--p) scale(.6)}15%{transform:var(--p) scale(1.1)}100%{opacity:0;transform:var(--p) scale(1)}}
.b2pl{position:fixed;left:0;top:0;pointer-events:none;font-weight:700;font-size:16px;color:var(--acc);animation:b2up .8s ease-out forwards;white-space:nowrap;text-shadow:0 1px 0 var(--bg)}
@keyframes b2up{to{opacity:0;transform:var(--p) translateY(-40px)}}
.b2edge{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 0 6px #e5484d;animation:b2edge .5s ease-out forwards}
@keyframes b2edge{to{opacity:0}}
.b2flash{position:fixed;inset:0;pointer-events:none;background:#fff;animation:b2edge .35s ease-out forwards}
.b2intro{z-index:6;pointer-events:auto;position:fixed;inset:0;background:rgba(5,7,12,.55);backdrop-filter:blur(3px);display:grid;place-items:center;padding:16px;overflow-y:auto}
.b2card{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:24px;padding:clamp(20px,4vw,30px);width:min(580px,100%);display:grid;gap:12px;animation:rcin .4s cubic-bezier(.2,1.4,.4,1);max-height:calc(100svh - 32px);overflow-y:auto}
.b2card h2{font-size:clamp(26px,4vw,34px)}
.b2card p{margin:0;color:var(--mute)}
.b2steps{margin:0;padding-left:22px;display:grid;gap:6px;color:var(--ink)}
.b2tl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:0;padding:0;list-style:none}
.b2tl li{background:var(--soft);border-radius:10px;padding:6px 8px;font-size:12px;color:var(--mute);line-height:1.3}
.b2tl li b{display:block;color:var(--ink);font-size:13px}
.b2tl li.boss{background:#e5484d;color:#fff}.b2tl li.boss b{color:#fff}
.b2h{font-size:16px;margin:4px 0 0}
.b2sub{font-size:14px;margin:0!important}
.b2leg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.b2leg div{display:flex;gap:8px;align-items:center;font-size:14px;background:var(--soft);border-radius:12px;padding:6px 10px}
.b2leg svg{width:34px;height:34px;flex:none}
.b2leg b{display:block;font-size:14px}
.b2leg span{color:var(--mute);font-size:13px;line-height:1.3}
.b2pows{display:flex;flex-wrap:wrap;gap:8px}
.b2pow.demo{position:static;animation:none;cursor:default;pointer-events:none}
@media(max-width:560px){.b2leg{grid-template-columns:minmax(0,1fr)}.b2tl{grid-template-columns:repeat(2,minmax(0,1fr))}.b2-bar,.b2-prog{display:none}}`;
 document.head.appendChild(st);

 let el,S=null,raf=0,mx=-999,my=-999;
 const $b=s=>el.querySelector(s);
 function ensure(){if(el)return;el=document.createElement('div');el.id='bh2';el.hidden=true;
  el.innerHTML=`<div class="b2-hud" id="b2H" hidden><span class="b2-lv" id="b2L">Warm-up</span><span class="b2-prog" id="b2Pg">${STAGES.map(()=>'<i></i>').join('')}</span><span class="b2-t" id="b2T">0:20</span><span>Score <b id="b2S">0</b></span><span class="b2-cmb">Combo <b id="b2C">×1</b><span class="b2-bar"><i id="b2CB"></i></span></span><span class="b2-pw" id="b2P" hidden></span><span id="b2Mu"></span><button class="btn" id="b2Hp" aria-label="Pause and show rules">?</button><button class="btn end" id="b2Q">End game</button></div><div class="b2-boss" id="b2B" hidden><span>Boss: Production outage</span><span class="hp"><i id="b2HP"></i></span></div><div class="b2toasts" id="b2Ts"></div><div class="b2-block" id="b2K"></div><div id="b2F"></div>`;
  document.body.appendChild(el);$b('#b2Mu').replaceWith(muteBtn());
  $b('#b2Q').onclick=()=>{if(S)S.quit=true};$b('#b2Hp').onclick=help;
  $b('#b2K').addEventListener('pointerdown',e=>{e.preventDefault();if(S&&S.on&&!S.paused)S.miss++});
  el.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  el.addEventListener('touchmove',e=>{if(!e.target.closest('.b2intro,.b2-hud'))e.preventDefault()},{passive:false});
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
  addEventListener('keydown',e=>{if(!S||!S.on)return;if(e.key==='Escape'){S.quit=true;return}if(e.key==='?'||e.key==='p'||e.key==='P'){e.preventDefault();const h=document.getElementById('b2Pause');if(h)h.querySelector('#b2Res').click();else help()}})}
 const F=()=>$b('#b2F');

 /* one toast at a time */
 let tq=[],tBusy=false;
 function toast(title,sub,kind,ms=2600){tq.push({title,sub,kind,ms});if(!tBusy)nextToast()}
 function nextToast(){const t=tq.shift();if(!t||!el){tBusy=false;return}tBusy=true;const d=document.createElement('div');d.className='b2toast'+(t.kind?' '+t.kind:'');d.style.setProperty('--d',t.ms+'ms');d.innerHTML=`<b>${esc(t.title)}</b>${t.sub?`<span>${esc(t.sub)}</span>`:''}`;$b('#b2Ts').appendChild(d);setTimeout(()=>{d.remove();nextToast()},t.ms)}
 function clearToasts(){tq=[];tBusy=false;if(el)$b('#b2Ts').innerHTML=''}
 function fx(cls,html,x,y,ms=1100){const d=document.createElement('div');d.className=cls;d.style.setProperty('--p',`translate(${x}px,${y}px)`);d.style.transform=`translate(${x}px,${y}px)`;d.innerHTML=html;F().appendChild(d);setTimeout(()=>d.remove(),ms)}
 function flash(c){const d=document.createElement('div');d.className=c;F().appendChild(d);setTimeout(()=>d.remove(),550)}
 const splat=(c,k)=>`<svg width="${54*k}" height="${54*k}" viewBox="-27 -27 54 54"><g fill="${c}" opacity=".8"><circle r="11"/><circle cx="-14" cy="-6" r="4"/><circle cx="13" cy="-9" r="3"/><circle cx="10" cy="13" r="5"/><circle cx="-10" cy="14" r="3"/></g></svg>`;

 /* rules */
 const powPill=k=>`<span class="b2pow demo"><b>${POW[k].n}</b><small>${POW[k].d}</small></span>`;
 function rulesHTML(){return `<ol class="b2steps"><li><b>Click the bugs</b> to squash them.</li><li><b>Be quick:</b> squash bugs one after another to build a <b>combo</b>. Every 3 in a row raises the multiplier: ×2, ×3, up to ×5.</li><li><b>Don't let bugs escape</b> off the screen. An escape resets your combo.</li></ol>
  <ol class="b2tl">${STAGES.map((s,i)=>`<li class="${i===4?'boss':''}"><b>${s.n}</b>${s.t}s</li>`).join('')}</ol><p class="b2sub">Max 2 minutes. Each stage adds one new kind of bug, and it's announced when the stage starts.</p>
  <h3 class="b2h">Bugs</h3><div class="b2leg">${Object.keys(TYPES).map(k=>`<div>${svg(k)}<span><b>${TYPES[k].n} · ${TYPES[k].pts} pt${TYPES[k].pts>1?'s':''}</b><span>${DESC[k]}</span></span></div>`).join('')}</div>
  <h3 class="b2h">Power-ups</h3><p class="b2sub">From the Dev stage, a green button appears now and then. Click it to use it.</p><div class="b2pows">${Object.keys(POW).map(powPill).join('')}</div>`}
 function open(){ensure();stopLoop();clearToasts();el.hidden=false;document.documentElement.style.overflow='hidden';$b('#b2H').hidden=true;$b('#b2B').hidden=true;F().innerHTML='';
  const intro=document.createElement('div');intro.className='b2intro';
  intro.innerHTML=`<div class="b2card" role="dialog" aria-modal="true" aria-label="How to play Bug Hunt"><h2>How to play Bug Hunt</h2>${rulesHTML()}
  <div class="arc-acts" style="justify-content:flex-start"><button class="btn pri" id="b2Go">Start hunting</button><button class="btn" id="b2X">Not now</button></div><p class="b2sub">Press <b>?</b> during the game to pause and see these rules again.</p></div>`;
  F().appendChild(intro);intro.querySelector('#b2Go').onclick=()=>{intro.remove();start()};intro.querySelector('#b2X').onclick=close;intro.querySelector('#b2Go').focus()}
 function help(){if(!S||!S.on||S.paused)return;S.paused=true;const h=document.createElement('div');h.className='b2intro';h.id='b2Pause';
  h.innerHTML=`<div class="b2card" role="dialog" aria-modal="true" aria-label="Paused"><h2>Paused</h2>${rulesHTML()}<div class="arc-acts" style="justify-content:flex-start"><button class="btn pri" id="b2Res">Resume</button><button class="btn" id="b2End">End game</button></div></div>`;
  F().appendChild(h);h.querySelector('#b2Res').onclick=()=>{h.remove();S.paused=false;S.tPrev=performance.now()};h.querySelector('#b2End').onclick=()=>{h.remove();S.paused=false;S.quit=true};h.querySelector('#b2Res').focus()}
 function close(){stopLoop();clearToasts();if(el){el.hidden=true;F().innerHTML=''}S=null;document.documentElement.style.overflow='';if(location.hash==='#arcade-bughunt')history.replaceState(null,'','#arcade')}
 function stopLoop(){cancelAnimationFrame(raf);if(S)S.on=false}

 /* game */
 function start(){F().innerHTML='';clearToasts();S={on:true,stage:-1,t:0,se:0,el:0,score:0,fixed:0,crit:0,esc:0,combo:0,maxc:0,mult:1,last:0,bugs:[],pw:null,pwT:0,powEl:null,nextPow:99,acc:.6,boss:null,bossDone:false,powers:0,miss:0,golds:0,goldAt:99,goldDone:true,quit:false,paused:false,tPrev:performance.now()};
  $b('#b2H').hidden=false;nextStage();raf=requestAnimationFrame(loop)}
 function nextStage(){S.stage++;const g=STAGES[S.stage];S.t=g.t;S.se=0;S.acc=.8;
  if(S.stage>=1&&S.stage<4){S.goldAt=rnd(7,g.t-6);S.goldDone=false}else S.goldDone=true;
  if(S.stage===1)S.nextPow=6;
  toast(`${g.n} · ${g.t}s`,g.msg,S.stage===4?'':null,3200);sfx('level');
  if(S.stage===4)startBoss();
  hud()}
 function hud(){const g=STAGES[S.stage];$b('#b2L').textContent=g.n;const tl=Math.max(0,S.t);$b('#b2T').textContent='0:'+String(Math.ceil(tl)).padStart(2,'0');$b('#b2T').classList.toggle('low',tl<=5);$b('#b2S').textContent=S.score;$b('#b2C').textContent='×'+S.mult;
  $b('#b2Pg').querySelectorAll('i').forEach((x,i)=>{x.className=i<S.stage?'done':i===S.stage?'cur':'';if(i===S.stage)x.style.setProperty('--p',Math.min(100,(1-S.t/g.t)*100)+'%')});
  const p=$b('#b2P');if(S.pw){p.hidden=false;p.textContent=POW[S.pw].n+' '+Math.ceil(S.pwT)+'s'}else p.hidden=true}
 function spawn(type,x,y,a,small){const W=innerWidth,H=innerHeight,m=30,g=STAGES[S.stage];
  if(x==null){const side=Math.floor(Math.random()*4);if(side===0){x=rnd(0,W);y=-m}else if(side===1){x=W+m;y=rnd(120,H)}else if(side===2){x=rnd(0,W);y=H+m}else{x=-m;y=rnd(120,H)}const tx=W*rnd(.25,.75),ty=H*rnd(.3,.75);a=Math.atan2(ty-y,tx-x)}
  const T=TYPES[type];const b={type,x,y,a,v:T.v*g.vm*rnd(.9,1.1),seed:rnd(0,10),inside:!!small,s:small?.7:type==='leak'?.8:1,tele:1.3,e:document.createElement('button')};
  b.e.className='b2bug';b.e.setAttribute('aria-label',T.n);b.e.innerHTML=svg(type);
  b.e.addEventListener('pointerdown',ev=>{ev.preventDefault();hit(b)});
  F().appendChild(b.e);S.bugs.push(b);return b}
 function spawnGold(){const W=innerWidth,H=innerHeight,fromLeft=Math.random()<.5;
  const b={type:'gold',gold:true,x:fromLeft?-50:W+50,y:H*rnd(.3,.7),a:fromLeft?0:Math.PI,v:TYPES.gold.v,seed:0,inside:false,s:1,e:document.createElement('button')};
  b.e.className='b2bug gold';b.e.setAttribute('aria-label','Golden bug');b.e.innerHTML=svg('gold',true);b.e.addEventListener('pointerdown',ev=>{ev.preventDefault();hit(b)});
  F().appendChild(b.e);S.bugs.push(b);S.goldDone=true;sfx('power');toast('Golden bug!','Catch it for +15 × combo','gold',1800)}
 function addCombo(now){S.combo=now-S.last<1300?S.combo+1:1;S.last=now;S.maxc=Math.max(S.maxc,S.combo);const m=Math.min(5,1+Math.floor((S.combo-1)/3));
  if(m>S.mult){sfx('combo',m);const c=$b('#b2C');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}S.mult=m}
 const pts=p=>p*S.mult*(S.pw==='review'?2:1);
 function hit(b,quiet){if(!S||!S.on||S.paused||b.dead)return 0;const now=performance.now();
  if(b.boss){b.hp--;sfx('boss');b.e.classList.remove('hit');void b.e.offsetWidth;b.e.classList.add('hit');$b('#b2HP').style.width=(b.hp/b.max*100)+'%';addCombo(now);
   if(b.hp<=0){b.dead=true;b.e.remove();S.bossDone=true;const bonus=pts(30);S.score+=bonus;S.fixed++;fx('b2fx',splat('#e5484d',2),b.x-60,b.y-60);flash('b2flash');sfx('win');toast('Outage resolved',`+${bonus} bonus`,'good',2000);S.t=Math.min(S.t,1.8)}hud();return 0}
  b.dead=true;b.e.remove();S.fixed++;if(b.type==='crit')S.crit++;if(b.gold)S.golds++;if(!quiet)addCombo(now);const p=pts(TYPES[b.type].pts);S.score+=p;
  if(!quiet){sfx(b.gold?'win':b.type==='crit'||b.type==='heisen'?'crit':'squash');fx('b2fx',splat(TYPES[b.type].c,b.gold?1.6:1),b.x-27,b.y-27);fx('b2pl','+'+p+(S.mult>1?' ×'+S.mult:''),b.x+14,b.y-24,800)}
  if(b.gold&&!quiet)toast('Golden bug caught!','+'+p,'gold',1600);
  if(b.type==='race'&&!quiet)for(let i=0;i<2;i++)spawn('bug',b.x,b.y,rnd(0,Math.PI*2),true);hud();return p}
 function escape(b,msg){b.dead=true;b.e.remove();if(b.gold)return;S.esc++;S.combo=0;S.mult=1;sfx('fail');flash('b2edge');if(msg)fx('b2pl',msg,Math.min(innerWidth-200,Math.max(10,b.x)),Math.min(innerHeight-40,Math.max(140,b.y)),1000);hud()}
 function powerUp(){const k=['hotfix','slow','review'][Math.floor(Math.random()*3)];const p=document.createElement('button');p.className='b2pow';p.innerHTML=`<b>${POW[k].n}</b><small>Click: ${POW[k].d}</small>`;
  const x=rnd(40,innerWidth-300),y=rnd(170,innerHeight-110);p.style.transform=`translate(${x}px,${y}px)`;
  const life=setTimeout(()=>{p.remove();if(S)S.powEl=null},7000);p.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(life);p.remove();S.powEl=null;activate(k)});F().appendChild(p);S.powEl=p}
 function activate(k){S.powers++;sfx('power');
  if(k==='hotfix'){flash('b2flash');let n=0,sum=0;S.bugs.filter(b=>!b.dead&&!b.boss&&!b.gold).forEach(b=>{fx('b2fx',splat(TYPES[b.type].c,.8),b.x-22,b.y-22,700);sum+=hit(b,true);n++});toast('Hotfix',n?`${n} bugs squashed · +${sum}`:'No bugs on screen','good',1800)}
  else{S.pw=k;S.pwT=k==='slow'?4:5;el.classList.toggle('rv',k==='review');toast(POW[k].n,POW[k].d,'good',1600)}hud()}
 function startBoss(){$b('#b2B').hidden=false;$b('#b2HP').style.width='100%';
  const b={boss:true,type:'crit',x:innerWidth/2,y:innerHeight*.58,a:rnd(0,6.28),v:120,hp:12,max:12,seed:0,inside:true,s:1,e:document.createElement('button')};
  b.e.className='b2bug boss';b.e.setAttribute('aria-label','Boss: production outage');b.e.innerHTML=svg('crit',true);b.e.addEventListener('pointerdown',ev=>{ev.preventDefault();hit(b)});F().appendChild(b.e);S.bugs.push(b);S.boss=b}
 function loop(now){if(!S||!S.on)return;if(S.paused){S.tPrev=now;raf=requestAnimationFrame(loop);return}
  const dt=Math.min(.05,(now-S.tPrev)/1000);S.tPrev=now;const W=innerWidth,H=innerHeight;if(S.quit){end();return}
  const g=STAGES[S.stage];S.t-=dt;S.se+=dt;S.el+=dt;S.acc-=dt;const prog=Math.min(1,S.se/g.t);
  const live=S.bugs.filter(b=>!b.dead&&!b.boss&&!b.gold).length;
  if(S.acc<=0&&live<g.max){spawn(g.ty[Math.floor(Math.random()*g.ty.length)]);S.acc=g.sp*rnd(.8,1.2)*(1-.25*prog)}
  if(S.stage>=1){S.nextPow-=dt;if(S.nextPow<=0&&!S.powEl&&S.stage<4){powerUp();S.nextPow=14}}
  if(!S.goldDone&&S.se>=S.goldAt)spawnGold();
  if(S.pw){S.pwT-=dt;if(S.pwT<=0){S.pw=null;el.classList.remove('rv')}}
  const slow=S.pw==='slow'?.35:1,ramp=1+.25*prog;
  for(const b of S.bugs){if(b.dead)continue;const sp=b.gold?1:slow*ramp;if(!b.gold)b.a+=Math.sin(now/400+b.seed)*1.2*dt;
   b.x+=Math.cos(b.a)*b.v*sp*dt;b.y+=Math.sin(b.a)*b.v*sp*dt;
   if(b.boss){if(b.x<90||b.x>W-90)b.a=Math.PI-b.a;if(b.y<200||b.y>H-110)b.a=-b.a;b.x=Math.max(90,Math.min(W-90,b.x));b.y=Math.max(200,Math.min(H-110,b.y))}
   const inside=b.x>0&&b.x<W&&b.y>0&&b.y<H;if(inside)b.inside=true;
   if(b.type==='leak'){b.s+=dt*.07*slow;if(b.s>2.2){escape(b,'Memory leak crashed the server');continue}}
   if(b.type==='flaky'&&inside){b.tele-=dt;if(b.tele<=0){b.tele=rnd(1.1,1.8);b.x=rnd(60,W-60);b.y=rnd(170,H-60);sfx('tick')}}
   if(b.type==='heisen'){const d=Math.hypot(b.x-mx,b.y-my);b.e.style.opacity=S.pw==='review'?1:Math.max(.08,Math.min(1,(d-50)/170))}
   if(!b.boss){if(b.inside&&!inside&&(b.x<-50||b.x>W+50||b.y<-50||b.y>H+50)){escape(b,b.gold?'':'Escaped to production');continue}
    if(!b.inside&&(b.x<-260||b.x>W+260||b.y<-260||b.y>H+260)){b.dead=true;b.e.remove();continue}}
   b.e.style.transform=`translate(${b.x}px,${b.y}px) rotate(${b.a+Math.PI/2}rad) scale(${b.s})`}
  S.bugs=S.bugs.filter(b=>!b.dead);
  const win=Math.max(0,1-(now-S.last)/1300);$b('#b2CB').style.width=(S.combo>0?win*100:0)+'%';if(win===0&&S.combo>0){S.combo=0;S.mult=1}
  if(S.t<=0){if(S.stage<STAGES.length-1)nextStage();else{end();return}}
  hud();raf=requestAnimationFrame(loop)}
 function end(){S.on=false;cancelAnimationFrame(raf);clearToasts();const openBugs=S.bugs.filter(b=>!b.boss&&!b.gold).length;S.bugs.forEach(b=>b.e.remove());S.bugs=[];el.classList.remove('rv');
  $b('#b2H').hidden=true;$b('#b2B').hidden=true;F().innerHTML='';el.hidden=true;document.documentElement.style.overflow='';if(location.hash==='#arcade-bughunt')history.replaceState(null,'','#arcade');
  const acc=S.fixed+S.miss?Math.round(S.fixed/(S.fixed+S.miss)*100):0;const ok=S.esc<=3&&!S.quit&&S.bossDone;const reached=STAGES[S.stage].n;
  result('bughunt',{title:S.quit?'Game ended':ok?'Release approved':'Release blocked',score:S.score,good:ok,
   lines:[`Reached: ${reached} · ${Math.round(S.el)} seconds`,`${S.fixed} bugs fixed · ${S.esc} escaped · accuracy ${acc}%`,`Best combo: ${S.maxc} in a row · golden bugs: ${S.golds}`,`Boss: ${S.bossDone?'outage resolved':S.stage===4?'outage not resolved':'not reached'}${openBugs?' · '+openBugs+' bugs still open':''}`],
   verdict:ok?'Clean release. You\'d make a good SDET.':S.quit?'':!S.bossDone?'Beat the boss to approve the release.':'Too many bugs reached production.'},()=>{el.hidden=false;document.documentElement.style.overflow='hidden';start()})}
 return {open}})();
/* Spot the Bug */
const SNIPS=[
 {lang:'JavaScript',title:'Sum the cart',code:'function cartTotal(items) {\n  let total = 0;\n  for (let i = 0; i <= items.length; i++) {\n    total += items[i].price * items[i].qty;\n  }\n  return total;\n}',bug:2,why:'Off by one: i <= items.length reads one item past the end, so items[i] is undefined and the code crashes. Use i < items.length.'},
 {lang:'TypeScript',title:'Save all orders',code:'async function saveAll(orders: Order[]) {\n  orders.forEach(async (o) => {\n    await db.save(o);\n  });\n  console.log("All orders saved");\n}',bug:1,why:'forEach does not wait for async callbacks, so "All orders saved" logs before anything is saved. Use for...of with await, or await Promise.all(orders.map(...)).'},
 {lang:'Java',title:'Admin check',code:'public boolean isAdmin(User user) {\n  String role = user.getRole();\n  if (role == "admin") {\n    return true;\n  }\n  return false;\n}',bug:2,why:'== compares object references in Java, not the text. Two equal strings can be different objects. Use "admin".equals(role).'},
 {lang:'SQL',title:'Find active users',code:'SELECT id, email\nFROM users\nWHERE deleted_at = NULL\nORDER BY id;',bug:2,why:'Nothing is ever equal to NULL in SQL, so this returns no rows. Use WHERE deleted_at IS NULL.'},
 {lang:'React',title:'Page view counter',code:'function Counter() {\n  const [views, setViews] = useState(0);\n  useEffect(() => {\n    setViews(views + 1);\n  });\n  return <p>{views} views</p>;\n}',bug:2,why:'useEffect has no dependency array, so it runs after every render, and setViews causes another render: an infinite loop. Add [] so it runs once.'},
 {lang:'Python',title:'Shopping list',code:'def add_item(item, items=[]):\n    items.append(item)\n    return items\n\nmine = add_item("milk")\nyours = add_item("bread")',bug:0,why:'The default list is created once and shared between calls, so "yours" also contains "milk". Use items=None and create a new list inside the function.'},
 {lang:'TypeScript',title:'Retry a request',code:'async function fetchWithRetry(url: string, tries = 3) {\n  try {\n    return await fetch(url);\n  } catch (e) {\n    return fetchWithRetry(url, tries);\n  }\n}',bug:4,why:'tries never goes down, so a failing request retries forever. Pass tries - 1 and stop at 0.'},
 {lang:'Java',title:'Average rating',code:'public double average(int[] ratings) {\n  int sum = 0;\n  for (int r : ratings) {\n    sum += r;\n  }\n  return sum / ratings.length;\n}',bug:5,why:'Integer division: sum / ratings.length drops the decimals before converting to double, so 4.5 becomes 4.0. Cast first: (double) sum / ratings.length.'}];
const KW=/\b(function|const|let|var|for|return|async|await|if|else|try|catch|public|boolean|String|int|double|def|SELECT|FROM|WHERE|ORDER|BY|NULL|new|true|false)\b/g;
const hl=l=>esc(l).replace(/(&quot;.*?&quot;)/g,'<span class="s">$1</span>').replace(KW,'<span class="k">$1</span>');
function SpotBug(m){const st=document.createElement('style');st.textContent=`
.sb-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums}
.sb-top b{font-size:18px}
.sb-tbar{flex:1;min-width:120px;height:8px;border-radius:4px;background:var(--soft);overflow:hidden}
.sb-tbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--acc2));transition:width .1s linear}
.sb-tbar.low i{background:#e5484d}
.sb-code{background:#0d1117;color:#d6dbe4;border-radius:16px;padding:10px 0;font:15px/1.6 "JetBrains Mono",ui-monospace,monospace;overflow-x:auto}
.sb-code button{display:flex;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;padding:3px 16px 3px 0;cursor:pointer;white-space:pre;min-height:32px;align-items:center}
.sb-code button:hover{background:rgba(111,134,255,.12)}
.sb-code .n{width:3em;flex:none;text-align:right;padding-right:16px;color:#5d6678;user-select:none}
.sb-code .k{color:#ff8fa3}.sb-code .s{color:#9ee493}
.sb-code button.ok{background:rgba(31,191,106,.22)}
.sb-code button.bad{background:rgba(229,72,77,.25)}
.sb-code button.ans{box-shadow:inset 3px 0 0 #1fbf6a}
.sb-code.done button{cursor:default}
.sb-why{margin-top:12px;padding:14px 16px;border-radius:14px;background:var(--soft);display:grid;gap:6px}
.sb-why b{font-size:16px}
.sb-why p{margin:0}
.sb-acts{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}`;m.appendChild(st);
 const box=document.createElement('div');m.appendChild(box);
 let round=0,score=0,correct=0,t=20,timer=null,set=[],answered=false,stopped=false;
 function startGame(){set=SNIPS.slice().sort(()=>Math.random()-.5).slice(0,6);round=0;score=0;correct=0;show()}
 function show(){answered=false;t=20;const s=set[round];
  box.innerHTML=`<div class="sb-top"><span>Round <b>${round+1}</b> / ${set.length}</span><span>Score <b id="sbS">${score}</b></span><span class="sb-tbar" id="sbBar"><i id="sbT" style="width:100%"></i></span><span id="sbSec">20s</span></div>
  <p style="margin:0 0 10px"><b>${esc(s.lang)}:</b> ${esc(s.title)}. Click the line with the bug.</p>
  <div class="sb-code" id="sbC">${s.code.split('\n').map((l,i)=>`<button data-l="${i}"><span class="n">${i+1}</span><span>${hl(l)||' '}</span></button>`).join('')}</div><div id="sbW"></div>`;
  box.querySelector('#sbC').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)pick(+b.dataset.l)});
  clearInterval(timer);timer=setInterval(()=>{if(answered||stopped)return;t-=.1;const k=Math.max(0,t/20);const bar=box.querySelector('#sbT');if(!bar)return;bar.style.width=k*100+'%';box.querySelector('#sbBar').classList.toggle('low',t<5);box.querySelector('#sbSec').textContent=Math.ceil(Math.max(0,t))+'s';if(t<=0)pick(-1)},100)}
 function pick(i){if(answered)return;answered=true;clearInterval(timer);const s=set[round];const c=box.querySelector('#sbC');c.classList.add('done');const ok=i===s.bug;
  const btns=c.querySelectorAll('button');btns[s.bug].classList.add(ok?'ok':'ans');if(i>=0&&!ok)btns[i].classList.add('bad');btns[s.bug].classList.add('ans');
  let gained=0;if(ok){gained=10+Math.ceil(Math.max(0,t));score+=gained;correct++;sfx('point')}else sfx('wrong');
  box.querySelector('#sbS').textContent=score;
  box.querySelector('#sbW').innerHTML=`<div class="sb-why"><b>${ok?'Correct, +'+gained:i<0?'Time is up':'Not that one'}. The bug is on line ${s.bug+1}.</b><p>${esc(s.why)}</p><span class="small">Rakshith's note</span></div><div class="sb-acts"><span class="small">${correct} of ${round+1} found</span><button class="btn pri" id="sbN">${round<set.length-1?'Next round':'See result'}</button></div>`;
  box.querySelector('#sbN').onclick=()=>{round++;if(round<set.length)show();else finish()};box.querySelector('#sbN').focus()}
 function finish(){box.innerHTML=`<p class="small">Round over. Press Play again for new snippets.</p><button class="btn pri" id="sbAgain">Play again</button>`;box.querySelector('#sbAgain').onclick=startGame;
  result('spotbug',{title:correct===set.length?'Perfect review':correct>=4?'Sharp eyes':'Keep reviewing',score,good:correct>=4,lines:[`${correct} of ${set.length} bugs found`,`Fast answers earn up to 30 points per round`],verdict:correct>=4?'You\'d pass a code review interview.':'Tip: look at loops, async code and comparisons first.'},startGame)}
 box.innerHTML=`<p>Six rounds of real code in JavaScript, TypeScript, Java, SQL, React and Python. Each has exactly one buggy line. You get 20 seconds per round; faster answers score more.</p><button class="btn pri" id="sbGo">Start</button>`;box.querySelector('#sbGo').onclick=startGame;
 return {stop(){stopped=true;clearInterval(timer)}}}

/* Deploy Runner */
function Runner(m){const st=document.createElement('style');st.textContent=`
.rn-wrap{position:relative;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:manipulation;user-select:none}
.rn-wrap canvas{display:block;width:100%;height:340px;cursor:pointer}
.rn-msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;pointer-events:none}
.rn-msg div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 22px;display:grid;gap:6px;box-shadow:0 10px 30px rgba(10,13,20,.12)}
.rn-msg b{font-size:20px}
.rn-help{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px}`;m.appendChild(st);
 const w=document.createElement('div');w.className='rn-wrap';w.innerHTML=`<canvas aria-label="Deploy Runner game"></canvas><div class="rn-msg" id="rnM"><div><b>Deploy Runner</b><span>Space, ↑ or tap to jump. Double jump works.</span><span class="small">Avoid failing builds, grab green checks, reach Shipped to win.</span></div></div>`;m.appendChild(w);
 const help=document.createElement('div');help.className='rn-help';help.innerHTML=`<span class="small">Stages: Build, Test, Staging, Production, Shipped</span><span class="small">Best: <b>${best('runner')??'none yet'}</b></span>`;m.appendChild(help);
 const cv=w.querySelector('canvas'),ctx=cv.getContext('2d');let W=0,H=0,raf=0,stopped=false,S=null;const STAGES=[[0,'Build'],[600,'Test'],[1400,'Staging'],[2400,'Production'],[3600,'Shipped']];
 const ro=new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);if(!S||!S.on)draw()});ro.observe(cv);
 let C={};const cols=()=>{C={acc:colorOf('--acc'),acc2:colorOf('--acc2'),ink:colorOf('--ink'),mute:colorOf('--mute'),soft:colorOf('--soft'),line:colorOf('--line')}};cols();
 function reset(){S={on:true,y:0,vy:0,jumps:0,speed:280,dist:0,checks:0,obs:[],next:400,t:0,dead:false,tPrev:performance.now(),stage:0}}
 function jump(){if(!S||!S.on){if(!S||S.dead||!S.on){start()}return}if(S.jumps<2){S.vy=-640;S.jumps++;sfx('jump')}}
 function start(){reset();w.querySelector('#rnM').style.display='none';cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 const gY=()=>H-46;
 function loop(now){if(stopped||!S.on)return;const dt=Math.min(.04,(now-S.tPrev)/1000);S.tPrev=now;S.t+=dt;
  S.speed=Math.min(720,280+S.t*9);const dx=S.speed*dt;S.dist+=dx/4;
  S.vy+=1900*dt;S.y+=S.vy*dt;if(S.y>0){S.y=0;S.vy=0;S.jumps=0}
  S.next-=dx;if(S.next<=0){const r=Math.random();if(r<.7){const h=rnd(26,S.t>20?62:48),wd=rnd(24,S.t>25?54:36);S.obs.push({x:W+20,w:wd,h,k:'fail'});if(Math.random()<.35)S.obs.push({x:W+20+wd/2-12,y:gY()-h-70,w:24,h:24,k:'check'})}else S.obs.push({x:W+20,y:gY()-rnd(70,130),w:24,h:24,k:'check'});S.next=rnd(260,520)*(1+S.t/60)}
  const px=W*.18,py=gY()+S.y-36,pw=28,ph=36;
  for(const o of S.obs){o.x-=dx;const oy=o.k==='fail'?gY()-o.h:o.y;
   if(!o.gone&&px+5<o.x+o.w&&px+pw-5>o.x&&py+6<oy+o.h&&py+ph>oy+4){if(o.k==='check'){o.gone=true;S.checks++;sfx('point')}else{die();return}}}
  S.obs=S.obs.filter(o=>o.x>-80&&!o.gone);
  const sg=STAGES.filter(s=>S.dist>=s[0]).length-1;if(sg>S.stage){S.stage=sg;sfx('level')}
  if(S.dist>=STAGES[4][0]){shipped();return}
  draw();raf=requestAnimationFrame(loop)}
 function score(){return Math.floor(S.dist/10)+S.checks*15+(S.won?100:0)}
 function shipped(){S.on=false;S.won=true;draw();const sc=score();w.querySelector('#rnM').style.display='';w.querySelector('#rnM').innerHTML=`<div><b>Shipped!</b><span>Press space or tap to deploy again</span></div>`;
  result('runner',{title:'Shipped to production',score:sc,good:true,lines:[`All 4 stages passed`,`${S.checks} green checks collected (+${S.checks*15})`,`Release bonus +100`],verdict:'Clean deploy. Next time, collect more checks for a higher score.'},start)}
 function die(){S.on=false;S.dead=true;sfx('fail');draw(true);const sc=score();
  w.querySelector('#rnM').style.display='';w.querySelector('#rnM').innerHTML=`<div><b>Build failed</b><span>Press space or tap to redeploy</span></div>`;
  result('runner',{title:'Deployment failed at '+STAGES[S.stage][1],score:sc,good:false,lines:[`Reached stage: ${STAGES[S.stage][1]} (${Math.round(S.dist/STAGES[4][0]*100)}% of the pipeline)`,`${S.checks} green checks collected`],verdict:'Reach the end of Production to ship and earn the +100 release bonus.'},start)}
 function draw(dead){if(!W)return;cols();ctx.clearRect(0,0,W,H);const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,C.soft);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const sg=S?S.stage:0;ctx.fillStyle=C.mute;ctx.globalAlpha=.16;ctx.font=`700 ${Math.min(90,W/7)}px Instrument Sans,sans-serif`;ctx.textAlign='center';ctx.fillText(STAGES[sg][1],W/2,H*.42);ctx.globalAlpha=1;
  ctx.textAlign='left';ctx.font='600 13px Instrument Sans,sans-serif';STAGES.forEach((s,i)=>{const x=16+i*Math.min(110,(W-32)/5);ctx.fillStyle=i<=sg?C.acc:C.line;ctx.beginPath();ctx.arc(x+5,20,5,0,7);ctx.fill();ctx.fillStyle=i<=sg?C.ink:C.mute;ctx.fillText(s[1],x+15,25)});
  ctx.strokeStyle=C.line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,gY());ctx.lineTo(W,gY());ctx.stroke();
  const off=S?(S.dist*4)%40:0;ctx.strokeStyle=C.mute;ctx.globalAlpha=.35;ctx.setLineDash([14,26]);ctx.lineDashOffset=off;ctx.beginPath();ctx.moveTo(0,gY()+18);ctx.lineTo(W,gY()+18);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  if(S)for(const o of S.obs){if(o.k==='fail'){const y=gY()-o.h;ctx.fillStyle='#e5484d';rr(o.x,y,o.w,o.h,5);ctx.strokeStyle='#fff';ctx.lineWidth=2.5;const cx=o.x+o.w/2,cy=y+Math.min(16,o.h/2);ctx.beginPath();ctx.moveTo(cx-5,cy-5);ctx.lineTo(cx+5,cy+5);ctx.moveTo(cx+5,cy-5);ctx.lineTo(cx-5,cy+5);ctx.stroke()}
   else{ctx.fillStyle='#1fbf6a';ctx.beginPath();ctx.arc(o.x+12,o.y+12,12,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(o.x+6,o.y+12);ctx.lineTo(o.x+10.5,o.y+16.5);ctx.lineTo(o.x+18,o.y+8);ctx.stroke()}}
  const px=W*.18,py=gY()+(S?S.y:0)-36;
  if(!dead&&S&&S.on){ctx.fillStyle='#f5a524';ctx.beginPath();const fl=6+Math.random()*8;ctx.moveTo(px+8,py+34);ctx.lineTo(px+14,py+34+fl);ctx.lineTo(px+20,py+34);ctx.fill()}
  ctx.fillStyle=dead?'#e5484d':C.acc;rr(px,py,28,36,11);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px+14,py+14,5.5,0,7);ctx.fill();
  if(S){ctx.fillStyle=C.ink;ctx.font='700 18px Instrument Sans,sans-serif';ctx.textAlign='right';ctx.fillText(String(score()),W-16,26);ctx.textAlign='left'}}
 function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill()}
 const key=e=>{if(e.target.closest('input,textarea,select'))return;if(document.querySelector('.arc-res'))return;if(e.code==='Space'||e.key==='ArrowUp'||e.key==='w'){e.preventDefault();jump()}};
 addEventListener('keydown',key);cv.addEventListener('pointerdown',e=>{e.preventDefault();jump()});
 return {stop(){stopped=true;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',key)}}}
/* SQL Golf */
const SQLJS='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
let sqlP=null;
function loadSQL(){if(sqlP)return sqlP;sqlP=new Promise((res,rej)=>{if(window.initSqlJs)return window.initSqlJs().then(res,rej);const s=document.createElement('script');s.src=SQLJS;s.onload=()=>window.initSqlJs().then(res,rej);s.onerror=()=>{sqlP=null;rej(new Error('load'))};document.head.appendChild(s)});return sqlP}
const SEED=`CREATE TABLE products(id INTEGER, name TEXT, category TEXT, price REAL);
INSERT INTO products VALUES(1,'Pipette','Lab',24.5),(2,'Centrifuge','Lab',899),(3,'Microscope','Lab',459),(4,'Laptop','Office',1099),(5,'Monitor','Office',229),(6,'Desk lamp','Office',39),(7,'Gloves','Safety',12),(8,'Goggles','Safety',58);
CREATE TABLE orders(id INTEGER, product_id INTEGER, qty INTEGER, country TEXT, month TEXT);
INSERT INTO orders VALUES(1,1,40,'DE','Jan'),(2,2,2,'DE','Jan'),(3,7,120,'IN','Jan'),(4,3,3,'US','Feb'),(5,1,25,'IN','Feb'),(6,5,6,'DE','Feb'),(7,4,4,'US','Mar'),(8,7,80,'DE','Mar'),(9,8,15,'IN','Mar'),(10,6,10,'US','Mar'),(11,1,30,'US','Apr'),(12,2,1,'IN','Apr'),(13,7,60,'US','Apr'),(14,5,3,'IN','Apr'),(15,8,20,'DE','May'),(16,3,2,'DE','May');`;
const HOLES=[
 {q:'How many orders are there?',ref:'select count(*) from orders'},
 {q:'Names of products that cost more than 50.',ref:'select name from products where price>50'},
 {q:'Total quantity sold per country, biggest total first.',ref:'select country,sum(qty) from orders group by 1 order by 2 desc',ordered:true},
 {q:'The name of the product that sold the most units.',ref:'select name from products join orders on products.id=product_id group by name order by sum(qty) desc limit 1'},
 {q:'Countries with more than 5 orders.',ref:'select country from orders group by 1 having count(*)>5'}];
const strokes=q=>q.replace(/\s+/g,' ').trim().replace(/;$/,'').length;
function SqlGolf(m){const st=document.createElement('style');st.textContent=`
.sg{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px}
.sg-card{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.sg-card span{min-width:64px;padding:6px 10px;border-radius:10px;background:var(--soft);font-size:13px;text-align:center;font-variant-numeric:tabular-nums}
.sg-card span.on{outline:2px solid var(--acc)}
.sg-card span.done{background:color-mix(in srgb,#1fbf6a 18%,transparent)}
.sg-task{font-size:19px;font-weight:600;margin:0 0 8px}
.sg-schema{display:grid;gap:6px;margin-bottom:10px;font:13px/1.5 "JetBrains Mono",ui-monospace,monospace;color:var(--mute)}
.sg-schema b{color:var(--ink)}
.sg textarea{width:100%;min-height:120px;border:1px solid var(--line);border-radius:12px;background:#0d1117;color:#e6e7ea;padding:12px;font:15px/1.55 "JetBrains Mono",ui-monospace,monospace;resize:vertical}
.sg-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
.sg-row .cnt{margin-left:auto;font-variant-numeric:tabular-nums;color:var(--mute)}
.sg-out{background:var(--soft);border-radius:14px;padding:12px;min-height:160px;overflow-x:auto}
.sg-out table{border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
.sg-out td,.sg-out th{padding:4px 12px 4px 0;text-align:left;border-bottom:1px solid var(--line)}
.sg-msg{margin:0 0 8px;font-weight:600}
.sg-msg.ok{color:#1fbf6a}.sg-msg.bad{color:#e5484d}
@media(max-width:760px){.sg{grid-template-columns:minmax(0,1fr)}}`;m.appendChild(st);
 const box=document.createElement('div');m.appendChild(box);box.innerHTML='<p>Loading the SQL engine…</p>';
 let db=null,hole=0,cards=[],stopped=false;
 loadSQL().then(SQL=>{if(stopped)return;db=new SQL.Database();db.run(SEED);HOLES.forEach(h=>h.par=strokes(h.ref));begin()},()=>{box.innerHTML='<p>The SQL engine could not load here. In the real build it ships with the site.</p>'});
 function run(q){const r=db.exec(q);return r.length?r[r.length-1]:{columns:[],values:[]}}
 const norm=(v,ord)=>{const rows=v.map(r=>JSON.stringify(r.map(x=>typeof x==='number'?Math.round(x*100)/100:x)));return ord?rows:rows.sort()};
 function begin(){hole=0;cards=HOLES.map(()=>null);show()}
 function card(){return `<div class="sg-card">${HOLES.map((h,i)=>`<span class="${i===hole?'on':''} ${cards[i]!=null?'done':''}">Hole ${i+1}<br><b>${cards[i]!=null?cards[i]:'–'}</b> / par ${h.par}</span>`).join('')}</div>`}
 function show(){const h=HOLES[hole];
  box.innerHTML=`${card()}<div class="sg"><div><p class="sg-task">${esc(h.q)}</p><div class="sg-schema"><span><b>products</b>(id, name, category, price)</span><span><b>orders</b>(id, product_id, qty, country, month)</span></div>
  <textarea id="sgQ" spellcheck="false" aria-label="Your SQL" placeholder="select …"></textarea>
  <div class="sg-row"><button class="btn pri" id="sgRun">Run (Ctrl+Enter)</button><button class="btn" id="sgSkip">Give up (+20)</button><span class="cnt" id="sgCnt">0 strokes · par ${h.par}</span></div></div>
  <div class="sg-out" id="sgOut"><p class="small">Results show here. Every character counts as a stroke; spaces in a row count once.</p></div></div>`;
  const ta=box.querySelector('#sgQ');ta.focus();
  ta.addEventListener('input',()=>{box.querySelector('#sgCnt').textContent=strokes(ta.value)+' strokes · par '+h.par});
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();check()}});
  box.querySelector('#sgRun').onclick=check;
  box.querySelector('#sgSkip').onclick=()=>{cards[hole]=h.par+20;sfx('wrong');box.querySelector('#sgOut').innerHTML=`<p class="sg-msg bad">Hole skipped, par + 20.</p><p class="small">One solution:</p><code>${esc(h.ref)}</code><div class="sg-row"><button class="btn pri" id="sgNext">${hole<HOLES.length-1?'Next hole':'Finish'}</button></div>`;box.querySelector('#sgNext').onclick=next}}
 function table(r){return r.columns.length?`<table><thead><tr>${r.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0,12).map(v=>`<tr>${v.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${r.values.length>12?`<p class="small">${r.values.length-12} more rows</p>`:''}`:'<p class="small">No rows.</p>'}
 function check(){const h=HOLES[hole];const q=box.querySelector('#sgQ').value;if(!q.trim())return;const out=box.querySelector('#sgOut');
  if(/\b(drop|delete|update|insert|alter|create)\b/i.test(q)){out.innerHTML='<p class="sg-msg bad">Only SELECT queries in this game.</p>';sfx('wrong');return}
  let r;try{r=run(q)}catch(e){out.innerHTML=`<p class="sg-msg bad">SQL error</p><p class="small">${esc(e.message)}</p>`;sfx('wrong');return}
  const want=run(h.ref);const ok=JSON.stringify(norm(r.values,h.ordered))===JSON.stringify(norm(want.values,h.ordered));
  if(ok){const s=strokes(q);cards[hole]=s;sfx(s<=h.par?'win':'point');const d=s-h.par;
   out.innerHTML=`<p class="sg-msg ok">Correct in ${s} strokes. ${d<0?Math.abs(d)+' under par!':d===0?'Exactly par.':d+' over par.'}</p>${table(r)}<div class="sg-row"><button class="btn pri" id="sgNext">${hole<HOLES.length-1?'Next hole':'Finish'}</button><button class="btn" id="sgRetry">Try shorter</button></div>`;
   out.querySelector('#sgNext').onclick=next;out.querySelector('#sgRetry').onclick=()=>{cards[hole]=null;box.querySelector('#sgQ').focus()};box.querySelector('.sg-card').outerHTML=card()}
  else{sfx('wrong');out.innerHTML=`<p class="sg-msg bad">Runs, but the answer is different.</p>${table(r)}`}}
 function next(){hole++;if(hole<HOLES.length)show();else finish()}
 function finish(){const tot=cards.reduce((a,b)=>a+b,0),par=HOLES.reduce((a,h)=>a+h.par,0),d=tot-par;
  box.innerHTML=`${card()}<p>Round complete: ${tot} strokes against par ${par}.</p><button class="btn pri" id="sgAgain">Play again</button>`;box.querySelector('#sgAgain').onclick=begin;
  result('sqlgolf',{title:d<0?Math.abs(d)+' under par':d===0?'Level par':d+' over par',score:tot,target:par,good:d<=0,rank:d<=-20?'SQL Wizard':d<=0?'Query Pro':d<=30?'Analyst':'Learning SQL',lines:HOLES.map((h,i)=>`Hole ${i+1}: ${cards[i]} (par ${h.par})`),verdict:'Lower is better. Aliases and short functions are your friends.'},begin)}
 return {stop(){stopped=true}}}

const GAMEMOD={spotbug:SpotBug,runner:Runner,sqlgolf:SqlGolf};
/* ===== Merge Conflict ===== */
const CONFLICTS=[
 {t:'Requests should time out after 30 seconds.',f:'config.ts',o:'const TIMEOUT_MS = 3000;',h:'const TIMEOUT_MS = 30000;',a:'theirs',why:'30 seconds is 30000 ms. Ours says 3 seconds.'},
 {t:'Add both new API routes.',f:'routes.ts',o:"app.get('/orders', listOrders);",h:"app.get('/invoices', listInvoices);",a:'both',why:'Each branch added a different route. Keeping both keeps both features.'},
 {t:'Use the new structured logger everywhere.',f:'save.ts',o:'logger.info({ event: "order_saved", id });',h:'console.log("saved", id);',a:'ours',why:'Ours uses the structured logger. console.log is what the ticket removes.'},
 {t:'Free shipping on orders over €50.',f:'shipping.ts',o:'if (total > 50) shipping = 0;',h:'if (total >= 500) shipping = 0;',a:'ours',why:'Theirs has a typo: 500 instead of 50.'},
 {t:'The app must support German and English.',f:'i18n.ts',o:"locales: ['en'],",h:"locales: ['en', 'de'],",a:'theirs',why:'Only theirs includes German.'},
 {t:'Keep the null check and add email validation.',f:'signup.ts',o:'if (!user) return error("missing user");',h:'if (!isValidEmail(user.email)) return error("bad email");',a:'both',why:'They guard different things. The null check must come first, then the email check.'},
 {t:'Passwords must never be stored in plain text.',f:'users.ts',o:'await db.users.insert({ email, password });',h:'await db.users.insert({ email, password: await hash(password) });',a:'theirs',why:'Ours stores the raw password. Theirs hashes it.'},
 {t:'Failed payments should retry 3 times.',f:'payments.ts',o:'await retry(charge, { times: 3 });',h:'await retry(charge, { times: 0 });',a:'ours',why:'times: 0 means no retries at all.'},
 {t:'The service needs both new environment variables.',f:'.env.example',o:'DATABASE_URL=postgres://localhost/app',h:'REDIS_URL=redis://localhost:6379',a:'both',why:'Different variables from different features. Both are needed.'},
 {t:'Dates must be shown in the user\'s timezone.',f:'format.ts',o:"date.toLocaleString('de-DE', { timeZone: user.tz })",h:"date.toISOString()",a:'ours',why:'toISOString always shows UTC. Ours respects the user\'s timezone.'}];
function MergeConflict(m){const st=document.createElement('style');st.textContent=`
.mc-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums}
.mc-top b{font-size:18px}
.mc-tbar{flex:1;min-width:120px;height:8px;border-radius:4px;background:var(--soft);overflow:hidden}
.mc-tbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--acc2))}
.mc-ticket{display:flex;gap:10px;align-items:baseline;padding:12px 14px;border-radius:12px;background:var(--soft);margin-bottom:10px;flex-wrap:wrap}
.mc-ticket span{font-size:13px;padding:2px 8px;border-radius:6px;background:var(--ink);color:var(--bg);font-weight:600}
.mc-code{background:#0d1117;color:#d6dbe4;border-radius:16px;padding:12px 0;font:15px/1.7 "JetBrains Mono",ui-monospace,monospace;overflow-x:auto}
.mc-code div{padding:0 16px;white-space:pre}
.mc-code .mk{color:#8b949e}
.mc-code .ou{background:rgba(31,191,106,.14)}
.mc-code .th{background:rgba(111,134,255,.18)}
.mc-pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.mc-pick button{min-height:56px;border-radius:14px;border:1px solid var(--line);background:var(--card);font-weight:600;cursor:pointer;font-size:16px}
.mc-pick button:hover{border-color:var(--acc)}
.mc-pick small{display:block;font-weight:400;color:var(--mute);font-size:12px}
.mc-pick button.ok{background:color-mix(in srgb,#1fbf6a 22%,var(--card));border-color:#1fbf6a}
.mc-pick button.bad{background:color-mix(in srgb,#e5484d 18%,var(--card));border-color:#e5484d}
.mc-why{margin-top:10px;font-size:15px;min-height:24px}
@media(max-width:520px){.mc-pick{grid-template-columns:minmax(0,1fr)}}`;m.appendChild(st);
 const box=document.createElement('div');m.appendChild(box);let set=[],i=0,score=0,streak=0,best=0,right=0,t=12,tm=null,locked=false,stopped=false;
 function start(){set=CONFLICTS.slice().sort(()=>Math.random()-.5).slice(0,8);i=0;score=0;streak=0;best=0;right=0;show()}
 function show(){const c=set[i];locked=false;t=12;
  box.innerHTML=`<div class="mc-top"><span>Conflict <b>${i+1}</b> / ${set.length}</span><span>Score <b id="mcS">${score}</b></span><span>Streak <b id="mcK">${streak}</b></span><span class="mc-tbar"><i id="mcT" style="width:100%"></i></span></div>
  <div class="mc-ticket"><span>Ticket</span>${esc(c.t)}</div>
  <div class="mc-code"><div class="mk">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (ours) · ${esc(c.f)}</div><div class="ou">${esc(c.o)}</div><div class="mk">=======</div><div class="th">${esc(c.h)}</div><div class="mk">&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature (theirs)</div></div>
  <div class="mc-pick"><button data-p="ours">Keep ours<small>key 1</small></button><button data-p="theirs">Keep theirs<small>key 2</small></button><button data-p="both">Keep both<small>key 3</small></button></div><div class="mc-why" id="mcW"></div>`;
  clearInterval(tm);tm=setInterval(()=>{if(locked||stopped)return;t-=.1;const b=box.querySelector('#mcT');if(b)b.style.width=Math.max(0,t/12*100)+'%';if(t<=0)pick(null)},100)}
 function pick(p){if(locked)return;locked=true;clearInterval(tm);const c=set[i];const ok=p===c.a;
  box.querySelectorAll('[data-p]').forEach(b=>{if(b.dataset.p===c.a)b.classList.add('ok');else if(b.dataset.p===p)b.classList.add('bad')});
  if(ok){streak++;best=Math.max(best,streak);right++;const g=Math.round((10+t*2)*(1+Math.min(4,streak-1)*.25));score+=g;sfx('point');box.querySelector('#mcW').innerHTML=`<b style="color:#1fbf6a">Merged cleanly, +${g}.</b> ${esc(c.why)}`}
  else{streak=0;sfx('wrong');box.querySelector('#mcW').innerHTML=`<b style="color:#e5484d">${p?'Broken build.':'Too slow, the build timed out.'}</b> ${esc(c.why)}`}
  box.querySelector('#mcS').textContent=score;box.querySelector('#mcK').textContent=streak;
  setTimeout(()=>{if(stopped)return;i++;if(i<set.length)show();else end()},ok?1300:2400)}
 function end(){box.innerHTML='<button class="btn pri" id="mcA">Play again</button>';box.querySelector('#mcA').onclick=start;
  result('merge',{title:right===set.length?'Zero conflicts left':right>=6?'Branch merged':'Build is red',score,good:right>=6,lines:[`${right} of ${set.length} conflicts resolved correctly`,`Best streak: ${best}`],verdict:'Read the ticket first. It tells you which side is right.'},start)}
 box.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)pick(b.dataset.p)});
 const key=e=>{if(e.target.closest('input,textarea')||document.querySelector('.arc-res'))return;const k={'1':'ours','2':'theirs','3':'both'}[e.key];if(k&&box.querySelector('[data-p]'))pick(k)};addEventListener('keydown',key);
 box.innerHTML=`<p>Eight git merge conflicts. Read the ticket, then keep ours, theirs or both. Fast answers and streaks score more. You have 12 seconds each.</p><button class="btn pri" id="mcGo">Start merging</button>`;box.querySelector('#mcGo').onclick=start;
 return {stop(){stopped=true;clearInterval(tm);removeEventListener('keydown',key)}}}

/* ===== API Tetris ===== */
function ApiTetris(m){const st=document.createElement('style');st.textContent=`
.at-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums}
.at-top b{font-size:18px}
.at-lives{color:#e5484d;letter-spacing:2px;font-size:18px}
.at{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr);gap:16px}
.at-q{background:var(--soft);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:360px}
.at-q h4{margin:0 0 4px;font-size:14px;color:var(--mute);font-weight:600}
.req{border-radius:10px;padding:8px 10px;color:#fff;font:600 14px/1.3 "JetBrains Mono",ui-monospace,monospace;position:relative;overflow:hidden}
.req small{display:block;font-weight:400;opacity:.85}
.req i{position:absolute;left:0;bottom:0;height:4px;background:rgba(255,255,255,.7)}
.req.cur{outline:3px solid var(--ink);outline-offset:2px}
.at-srv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.srv{border:2px solid var(--line);border-radius:16px;background:var(--card);cursor:pointer;display:flex;flex-direction:column;padding:8px;min-height:360px;text-align:left;font:inherit;color:inherit}
.srv:hover{border-color:var(--acc)}
.srv h4{margin:0;font-size:15px;display:flex;justify-content:space-between}
.srv h4 span{color:var(--mute);font-weight:500;font-size:13px}
.col{flex:1;margin-top:8px;border-radius:10px;background:var(--soft);position:relative;display:flex;flex-direction:column-reverse;gap:3px;padding:3px;overflow:hidden}
.col .blk{border-radius:6px;color:#fff;font:600 11px "JetBrains Mono",monospace;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:height .2s}
.col .cap{position:absolute;left:0;right:0;top:0;border-top:2px dashed #e5484d}
.srv.hot{border-color:#e5484d;animation:b2shake .3s}
@media(max-width:700px){.at{grid-template-columns:minmax(0,1fr)}.at-q{min-height:0;flex-direction:row;flex-wrap:wrap}.srv{min-height:300px}}`;m.appendChild(st);
 const KINDS=[{m:'GET',p:'/orders',l:1,d:4,c:'#1fbf6a'},{m:'GET',p:'/users/42',l:1,d:3,c:'#1fbf6a'},{m:'POST',p:'/checkout',l:2,d:5,c:'#2443ff'},{m:'PUT',p:'/profile',l:2,d:4,c:'#0fb5c6'},{m:'POST',p:'/upload',l:3,d:6,c:'#f5a524'},{m:'GET',p:'/report.pdf',l:4,d:7,c:'#e5484d'}];
 const CAP=8,SRV=['eu-1','eu-2','us-1'];
 const box=document.createElement('div');m.appendChild(box);let S=null,raf=0,stopped=false;
 box.innerHTML=`<p>Requests arrive in the queue. Route each one to a server by clicking it or pressing 1, 2 or 3. Bigger requests take more capacity and run longer. A server over capacity returns 500, and a request waiting too long times out with 504. Three errors and you're down.</p><button class="btn pri" id="atGo">Start traffic</button>`;
 box.querySelector('#atGo').onclick=start;
 function start(){S={q:[],srv:SRV.map(()=>[]),score:0,served:0,lives:3,t:0,spawn:0,on:true,prev:performance.now(),errs:{500:0,504:0}};
  box.innerHTML=`<div class="at-top"><span>Served <b id="atN">0</b></span><span>Score <b id="atS">0</b></span><span>Errors <span class="at-lives" id="atL">♥♥♥</span></span><span class="small" id="atR"></span></div>
  <div class="at"><div class="at-q" id="atQ"><h4>Queue</h4></div><div class="at-srv">${SRV.map((s,i)=>`<button class="srv" data-s="${i}"><h4>${s}<span>key ${i+1}</span></h4><div class="col" id="col${i}"><span class="cap"></span></div></button>`).join('')}</div></div>`;
  box.querySelector('.at-srv').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)route(+b.dataset.s)});
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function mk(){const k=KINDS[Math.floor(Math.random()*KINDS.length)];return {...k,wait:0,ttl:Math.max(3.5,7-S.t/25),rem:k.d,id:Math.random()}}
 const load=i=>S.srv[i].reduce((a,r)=>a+r.l,0);
 function err(code,i){S.lives--;S.errs[code]++;sfx('fail');if(i!=null){const el=box.querySelector(`[data-s="${i}"]`);el.classList.remove('hot');void el.offsetWidth;el.classList.add('hot')}box.querySelector('#atR').textContent=code===500?`500 on ${SRV[i]}: server overloaded`:'504: a request waited too long';if(S.lives<=0)over()}
 function route(i){if(!S||!S.on||!S.q.length)return;const r=S.q.shift();if(load(i)+r.l>CAP){err(500,i);draw();return}S.srv[i].push(r);S.served++;const g=10*r.l+(r.wait<1.5?5:0);S.score+=g;sfx(r.l>=3?'clear':'point');draw()}
 function loop(now){if(stopped||!S.on)return;const dt=Math.min(.05,(now-S.prev)/1000);S.prev=now;S.t+=dt;
  S.spawn-=dt;if(S.spawn<=0){S.q.push(mk());S.spawn=Math.max(.55,1.6-S.t/40)}
  for(const r of S.q){r.wait+=dt}const late=S.q.filter(r=>r.wait>r.ttl);if(late.length){S.q=S.q.filter(r=>r.wait<=r.ttl);late.forEach(()=>err(504))}
  S.srv.forEach(a=>{a.forEach(r=>r.rem-=dt*(1+S.t/90))});S.srv=S.srv.map(a=>a.filter(r=>r.rem>0));
  if(S.on){draw();raf=requestAnimationFrame(loop)}}
 function draw(){if(!S)return;box.querySelector('#atN').textContent=S.served;box.querySelector('#atS').textContent=S.score;box.querySelector('#atL').textContent='♥'.repeat(Math.max(0,S.lives))+'♡'.repeat(3-Math.max(0,S.lives));
  const q=box.querySelector('#atQ');q.innerHTML='<h4>Queue</h4>'+S.q.slice(0,6).map((r,k)=>`<div class="req${k===0?' cur':''}" style="background:${r.c}">${r.m} ${esc(r.p)}<small>size ${r.l} · ${Math.max(0,r.ttl-r.wait).toFixed(1)}s left</small><i style="width:${Math.max(0,1-r.wait/r.ttl)*100}%"></i></div>`).join('')+(S.q.length>6?`<span class="small">+${S.q.length-6} more</span>`:'');
  S.srv.forEach((a,i)=>{const col=box.querySelector('#col'+i);const h=col.clientHeight-6;col.innerHTML='<span class="cap"></span>'+a.map(r=>`<div class="blk" style="background:${r.c};height:${(r.l/CAP)*h-3}px;opacity:${.45+.55*Math.min(1,r.rem/r.d)}">${r.m}</div>`).join('')})}
 function over(){S.on=false;cancelAnimationFrame(raf);sfx('over');
  result('apitetris',{title:'Service down',score:S.score,good:S.served>=40,lines:[`${S.served} requests served in ${Math.round(S.t)} seconds`,`${S.errs[500]} × 500 overloaded, ${S.errs[504]} × 504 timed out`],verdict:'Spread big uploads and reports across servers, and keep small GETs moving.'},start)}
 const key=e=>{if(e.target.closest('input,textarea')||document.querySelector('.arc-res'))return;if(['1','2','3'].includes(e.key))route(+e.key-1)};addEventListener('keydown',key);
 return {stop(){stopped=true;cancelAnimationFrame(raf);removeEventListener('keydown',key)}}}

/* ===== Regex Hunter ===== */
const RX=[
 {q:'Match the email addresses.',y:['anna@mail.de','raks@labthunder.com','hr@nordwerk.io'],n:['anna.mail.de','@nouser.com','hello@'],ref:'\\w+@\\w+\\.\\w+'},
 {q:'Match German postcodes (exactly 5 digits).',y:['39104','10115','80331'],n:['3910','101155','ABCDE'],ref:'\\d{5}'},
 {q:'Match the error log lines.',y:['ERROR db timeout','ERROR auth failed','ERROR disk full'],n:['INFO server started','WARN slow query','error lowercase'],ref:'ERROR.*'},
 {q:'Match semantic versions.',y:['1.0.0','2.13.4','10.0.1'],n:['1.0','v1.2.3','1.2.3.4'],ref:'\\d+\\.\\d+\\.\\d+'},
 {q:'Match the hex colours.',y:['#fff','#2443ff','#0FB5C6'],n:['#ggg','2443ff','#12345'],ref:'#([\\da-f]{3}){1,2}',flags:'i'},
 {q:'Match Jira ticket keys.',y:['LT-142','TEST-9','ABC-1001'],n:['lt-142','LT142','-42'],ref:'[A-Z]+-\\d+'}];
function RegexHunter(m){const st=document.createElement('style');st.textContent=`
.rx-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums}
.rx-top b{font-size:18px}
.rx-q{font-size:19px;font-weight:600;margin:0 0 4px}
.rx-in{display:flex;align-items:center;gap:4px;background:#0d1117;border-radius:14px;padding:6px 12px;font:17px "JetBrains Mono",ui-monospace,monospace;color:#8b949e;margin:10px 0}
.rx-in input{flex:1;background:transparent;border:0;outline:0;color:#e6e7ea;font:inherit;min-height:40px;min-width:0}
.rx-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.rx-cols h4{margin:0 0 6px;font-size:14px}
.rx-cols ul{list-style:none;padding:0;margin:0;display:grid;gap:6px}
.rx-cols li{font:15px "JetBrains Mono",ui-monospace,monospace;padding:8px 12px;border-radius:10px;background:var(--soft);display:flex;justify-content:space-between;gap:8px;border:1px solid transparent}
.rx-cols li.good{border-color:#1fbf6a;background:color-mix(in srgb,#1fbf6a 14%,var(--soft))}
.rx-cols li.bad{border-color:#e5484d;background:color-mix(in srgb,#e5484d 14%,var(--soft))}
.rx-msg{margin-top:10px;min-height:24px}
@media(max-width:560px){.rx-cols{grid-template-columns:minmax(0,1fr)}}`;m.appendChild(st);
 const box=document.createElement('div');m.appendChild(box);let lv=0,score=0,t0=0,stopped=false,solved=[],tick=null;
 function start(){lv=0;score=0;solved=[];show()}
 function show(){const L=RX[lv];t0=performance.now();
  box.innerHTML=`<div class="rx-top"><span>Level <b>${lv+1}</b> / ${RX.length}</span><span>Score <b>${score}</b></span><span id="rxT" class="small"></span></div><p class="rx-q">${esc(L.q)}</p><span class="small">Your pattern must match each whole line. Shorter patterns and faster answers score more.</span>
  <div class="rx-in">/<input id="rxI" aria-label="Regular expression" spellcheck="false" autocomplete="off" placeholder="type a regex">/${L.flags||''}</div>
  <div class="rx-cols"><div><h4 style="color:#1fbf6a">Must match</h4><ul id="rxY">${L.y.map(s=>`<li>${esc(s)}<span></span></li>`).join('')}</ul></div><div><h4 style="color:#e5484d">Must not match</h4><ul id="rxN">${L.n.map(s=>`<li>${esc(s)}<span></span></li>`).join('')}</ul></div></div>
  <div class="rx-msg" id="rxM"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="rxSkip">Skip (show an answer)</button></div>`;
  const inp=box.querySelector('#rxI');inp.focus();inp.addEventListener('input',check);
  box.querySelector('#rxSkip').onclick=()=>{solved.push({lv:lv+1,s:0,p:'skipped'});sfx('wrong');box.querySelector('#rxM').innerHTML=`One answer: <code>/${esc(L.ref)}/${L.flags||''}</code>`;setTimeout(next,1800)};
  clearInterval(tick);tick=setInterval(()=>{const e=box.querySelector('#rxT');if(e)e.textContent=Math.floor((performance.now()-t0)/1000)+'s'},500)}
 function check(){const L=RX[lv];const p=box.querySelector('#rxI').value;const msg=box.querySelector('#rxM');let re;
  if(!p){msg.textContent='';mark(null);return}
  try{re=new RegExp('^(?:'+p+')$',L.flags||'')}catch(e){msg.innerHTML='<span style="color:#e5484d">Not a valid regex yet.</span>';mark(null);return}
  const res=mark(re);msg.textContent='';
  if(res){const secs=(performance.now()-t0)/1000;const g=Math.max(10,Math.round(100-p.length*2.5-secs*1.2));score+=g;solved.push({lv:lv+1,s:g,p});sfx('win');msg.innerHTML=`<b style="color:#1fbf6a">Caught them all, +${g}.</b> ${p.length} characters in ${Math.round(secs)}s.`;box.querySelector('#rxI').disabled=true;setTimeout(next,1500)}}
 function mark(re){const L=RX[lv];let ok=true;box.querySelectorAll('#rxY li').forEach((li,i)=>{const h=re?re.test(L.y[i]):null;li.className=h==null?'':h?'good':'bad';li.lastChild.textContent=h==null?'':h?'✓':'✗';if(!h)ok=false});
  box.querySelectorAll('#rxN li').forEach((li,i)=>{const h=re?re.test(L.n[i]):null;li.className=h==null?'':h?'bad':'good';li.lastChild.textContent=h==null?'':h?'✗ matched':'✓';if(h!==false)ok=false});return re&&ok}
 function next(){if(stopped)return;lv++;if(lv<RX.length)show();else end()}
 function end(){clearInterval(tick);box.innerHTML='<button class="btn pri" id="rxA">Play again</button>';box.querySelector('#rxA').onclick=start;const n=solved.filter(s=>s.s>0).length;
  result('regex',{title:n===RX.length?'Pattern master':n>=4?'Good hunting':'Keep matching',score,good:n>=4,lines:solved.map(s=>`Level ${s.lv}: ${s.s?`/${s.p}/ (+${s.s})`:'skipped'}`),verdict:'Tip: \\d for digits, \\w for letters, + for one or more, {n} for exact counts.'},start)}
 box.innerHTML=`<p>Six levels. Write a regular expression that matches every green line and none of the red ones. Lines turn green or red as you type.</p><button class="btn pri" id="rxGo">Start hunting</button>`;box.querySelector('#rxGo').onclick=start;
 return {stop(){stopped=true;clearInterval(tick)}}}

/* ===== Memory Leak ===== */
function MemoryLeak(m){const st=document.createElement('style');st.textContent=`
.ml-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums}
.ml-top b{font-size:18px}
.ml-ram{margin-bottom:14px}
.ml-ram .bar{height:26px;border-radius:13px;background:var(--soft);overflow:hidden;position:relative}
.ml-ram .bar i{display:block;height:100%;border-radius:13px;background:linear-gradient(90deg,#1fbf6a,#f5a524 70%,#e5484d);transition:width .15s}
.ml-ram .bar span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:14px;color:var(--ink)}
.ml-ram .bar.hot{animation:b2shake .3s infinite}
.ml-ps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ps{border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--card);display:grid;gap:6px;text-align:left;font:inherit;color:inherit;cursor:pointer;min-height:112px}
.ps:hover{border-color:var(--acc)}
.ps b{font:600 15px "JetBrains Mono",ui-monospace,monospace}
.ps .mb{font-variant-numeric:tabular-nums;font-size:14px;color:var(--mute)}
.ps .mlb{display:block;height:8px;border-radius:4px;background:var(--soft);overflow:hidden;padding:0}
.ps .mlb i{display:block;height:100%;background:var(--acc);transition:width .15s}
.ps.leak .mlb i{background:#e5484d}
.ps.leak{border-color:#e5484d}
.ps.restart{opacity:.45;pointer-events:none}
.ps .rt{font-size:13px}
.ps .up{color:#e5484d;font-weight:600}
.ml-log{margin-top:12px;font:13px/1.6 "JetBrains Mono",ui-monospace,monospace;color:var(--mute);background:var(--soft);border-radius:12px;padding:8px 12px;height:84px;overflow:hidden}
@media(max-width:640px){.ml-ps{grid-template-columns:repeat(2,minmax(0,1fr))}}`;m.appendChild(st);
 const NAMES=['api-gateway','auth-service','order-worker','search-index','image-resizer','email-queue','report-builder','cache-warmer','payments'];
 const box=document.createElement('div');m.appendChild(box);let S=null,raf=0,stopped=false;const TOTAL=4096,GOAL=60;
 box.innerHTML=`<p>You're on call. Nine services share 4 GB of RAM. Some start leaking memory: they keep growing and never shrink. Restart the leaking ones before total RAM hits 100%. Restarting a healthy service causes downtime and costs points. Survive ${GOAL} seconds.</p><button class="btn pri" id="mlGo">Start shift</button>`;
 box.querySelector('#mlGo').onclick=start;
 function start(){S={ps:NAMES.map(n=>({n,mb:rnd(180,300),base:rnd(180,300),leak:0,down:0})),t:0,score:0,fixed:0,wrong:0,on:true,prev:performance.now(),nextLeak:2.5,log:['shift started, all services healthy'],peak:0};
  box.innerHTML=`<div class="ml-top"><span>Time <b id="mlT">0</b> / ${GOAL}s</span><span>Score <b id="mlS">0</b></span><span>Leaks fixed <b id="mlF">0</b></span></div>
  <div class="ml-ram"><div class="bar" id="mlBar"><i id="mlR"></i><span id="mlP"></span></div></div><div class="ml-ps" id="mlPs"></div><div class="ml-log" id="mlLog"></div>`;
  box.querySelector('#mlPs').innerHTML=S.ps.map((p,i)=>`<button class="ps" data-i="${i}"><b>${p.n}</b><span class="mb"></span><span class="mlb"><i></i></span><span class="rt small">Click to restart</span></button>`).join('');
  box.querySelector('#mlPs').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)restart(+b.dataset.i)});
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 const log=s=>{S.log.unshift(`[${String(Math.floor(S.t)).padStart(2,'0')}s] ${s}`);S.log=S.log.slice(0,4)};
 function restart(i){if(!S||!S.on)return;const p=S.ps[i];if(p.down>0)return;
  if(p.leak>0){S.fixed++;const g=Math.round(20+p.leak);S.score+=g;sfx('clear');log(`${p.n} restarted, leak fixed (+${g})`)}else{S.wrong++;S.score=Math.max(0,S.score-15);sfx('wrong');log(`${p.n} was healthy. Downtime (−15)`)}
  p.leak=0;p.down=1.2;p.mb=0;p.base=rnd(160,280)}
 function loop(now){if(stopped||!S.on)return;const dt=Math.min(.05,(now-S.prev)/1000);S.prev=now;S.t+=dt;
  S.nextLeak-=dt;if(S.nextLeak<=0){const c=S.ps.filter(p=>!p.leak&&!p.down);if(c.length){const p=c[Math.floor(Math.random()*c.length)];p.leak=rnd(14,26)+S.t*.9;log(`${p.n} memory climbing…`)}S.nextLeak=Math.max(1.2,4-S.t/22)}
  for(const p of S.ps){if(p.down>0){p.down-=dt;p.mb=p.down>0?0:p.base;continue}if(p.leak)p.mb+=p.leak*dt*(1+S.t/40);else p.mb=p.base+Math.sin(now/600+p.base)*25}
  const used=S.ps.reduce((a,p)=>a+p.mb,0);const pct=used/TOTAL*100;S.peak=Math.max(S.peak,pct);S.score+=dt*2;
  draw(pct);
  if(pct>=100){end(false);return}if(S.t>=GOAL){end(true);return}
  raf=requestAnimationFrame(loop)}
 function draw(pct){box.querySelector('#mlT').textContent=Math.floor(S.t);box.querySelector('#mlS').textContent=Math.floor(S.score);box.querySelector('#mlF').textContent=S.fixed;
  box.querySelector('#mlR').style.width=Math.min(100,pct)+'%';box.querySelector('#mlP').textContent=`RAM ${Math.round(pct)}% · ${Math.round(pct/100*TOTAL)} / ${TOTAL} MB`;box.querySelector('#mlBar').classList.toggle('hot',pct>85);
  box.querySelectorAll('.ps').forEach((el,i)=>{const p=S.ps[i];el.classList.toggle('restart',p.down>0);el.classList.toggle('leak',p.leak>0&&p.mb>p.base*1.3);
   el.querySelector('.mb').innerHTML=p.down>0?'restarting…':`${Math.round(p.mb)} MB ${p.leak&&p.mb>p.base*1.25?`<span class="up">▲ +${Math.round(p.leak*(1+S.t/40))} MB/s</span>`:''}`;el.querySelector('.mlb i').style.width=Math.min(100,p.mb/1200*100)+'%'});
  box.querySelector('#mlLog').innerHTML=S.log.map(esc).join('<br>')}
 function end(won){S.on=false;cancelAnimationFrame(raf);if(won)S.score+=100;const sc=Math.floor(S.score);
  result('memleak',{title:won?'Shift survived':'Out of memory',score:sc,good:won,lines:[won?`Survived all ${GOAL} seconds (+100)`:`Crashed after ${Math.floor(S.t)} seconds`,`${S.fixed} leaks fixed, ${S.wrong} healthy restarts`,`Peak RAM: ${Math.min(100,Math.round(S.peak))}%`],verdict:won?'Pager stayed quiet. Nice on-call shift.':'Watch for services whose memory only goes up, never down.'},start)}
 return {stop(){stopped=true;cancelAnimationFrame(raf)}}}

Object.assign(GAMEMOD,{merge:MergeConflict,apitetris:ApiTetris,regex:RegexHunter,memleak:MemoryLeak});
GAMES.push(
 {id:'merge',name:'Merge Conflict',tag:'Read the ticket, then keep ours, theirs or both. Streaks score big.',unit:'pts',high:true,target:220},
 {id:'apitetris',name:'API Tetris',tag:'Route incoming requests to servers without overloading them.',unit:'pts',high:true,target:700},
 {id:'regex',name:'Regex Hunter',tag:'Write a pattern that catches the targets and dodges the decoys.',unit:'pts',high:true,target:330},
 {id:'memleak',name:'Memory Leak',tag:'On-call shift: restart leaking services before RAM hits 100%.',unit:'pts',high:true,target:420});
Object.assign(RANKS,{merge:[[0,'Merge Panic'],[80,'Committer'],[160,'Maintainer'],[240,'Git Wizard']],apitetris:[[0,'Junior Ops'],[250,'Load Balancer'],[600,'SRE'],[1000,'Traffic Controller']],regex:[[0,'Wildcard'],[150,'Pattern Spotter'],[280,'Regex Ninja'],[400,'Regex Wizard']],memleak:[[0,'Pager Panic'],[150,'On-call'],[300,'SRE'],[450,'Uptime Hero']]});
Object.assign(ART,{
 merge:`<svg viewBox="0 0 200 100"><rect x="30" y="14" width="140" height="72" rx="8" fill="#0d1117"/><rect x="30" y="30" width="140" height="16" fill="#1fbf6a" opacity=".25"/><rect x="30" y="54" width="140" height="16" fill="#6f86ff" opacity=".3"/><text x="40" y="26" font-family="JetBrains Mono,monospace" font-size="9" fill="#8b949e">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</text><text x="40" y="51" font-family="JetBrains Mono,monospace" font-size="9" fill="#8b949e">=======</text><text x="40" y="81" font-family="JetBrains Mono,monospace" font-size="9" fill="#8b949e">&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature</text><rect x="40" y="35" width="70" height="5" rx="2" fill="#9ee493"/><rect x="40" y="60" width="90" height="5" rx="2" fill="#b8c4ff"/></svg>`,
 apitetris:`<svg viewBox="0 0 200 100">${[0,1,2].map(i=>`<rect x="${52+i*36}" y="16" width="30" height="72" rx="6" fill="currentColor" opacity=".08"/>`).join('')}<rect x="54" y="68" width="26" height="18" rx="4" fill="#1fbf6a"/><rect x="54" y="48" width="26" height="18" rx="4" fill="#2443ff"/><rect x="90" y="56" width="26" height="30" rx="4" fill="#f5a524"/><rect x="126" y="76" width="26" height="10" rx="3" fill="#1fbf6a"/><rect x="126" y="40" width="26" height="34" rx="4" fill="#e5484d"/><line x1="50" y1="22" x2="156" y2="22" stroke="#e5484d" stroke-dasharray="4 3" stroke-width="2"/></svg>`,
 regex:`<svg viewBox="0 0 200 100"><text x="30" y="46" font-family="JetBrains Mono,monospace" font-size="18" font-weight="600" fill="var(--acc)">/\\d{5}/</text><rect x="30" y="58" width="56" height="16" rx="4" fill="#1fbf6a" opacity=".3"/><text x="36" y="70" font-family="JetBrains Mono,monospace" font-size="11" fill="currentColor">39104</text><rect x="96" y="58" width="56" height="16" rx="4" fill="#e5484d" opacity=".3"/><text x="102" y="70" font-family="JetBrains Mono,monospace" font-size="11" fill="currentColor">3910</text></svg>`,
 memleak:`<svg viewBox="0 0 200 100"><rect x="30" y="22" width="140" height="14" rx="7" fill="currentColor" opacity=".08"/><rect x="30" y="22" width="122" height="14" rx="7" fill="#e5484d"/>${[0,1,2].map(i=>`<rect x="${30+i*48}" y="48" width="42" height="34" rx="6" fill="currentColor" opacity=".08"/><rect x="${36+i*48}" y="70" width="${i===1?30:14}" height="5" rx="2" fill="${i===1?'#e5484d':'var(--acc)'}"/>`).join('')}<path d="M94 62l6-8 6 8" stroke="#e5484d" stroke-width="2.5" fill="none"/></svg>`});
window.Arcade={route,leave:stop,bughunt:()=>BugHunt.open(),build:buildHome};
buildHome();
if(/^#arcade-/.test(location.hash))route(location.hash.slice(1));
})();
