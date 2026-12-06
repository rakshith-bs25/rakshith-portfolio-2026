/* Homepage logic: theme, projects, chat, search, routing. Ported from the prototype. */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;

/* ---------- theme ---------- */
const SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
let saved=null;try{saved=localStorage.getItem('rs-theme')}catch(e){}
if(saved==='dark'||saved==='light')root.dataset.theme=saved;
const themeIcon=()=>{$('#theme').innerHTML=$('#themeC').innerHTML=isDark()?SUN:MOON};themeIcon();
let col={a:'#2443ff',b:'#0fb5c6',ink:'#0f1218'};
const readCol=()=>{col={a:getComputedStyle($('#probe')).color,b:getComputedStyle($('#probe2')).color,ink:getComputedStyle(document.body).color}};
$('#theme').addEventListener('click',()=>{root.dataset.theme=isDark()?'light':'dark';try{localStorage.setItem('rs-theme',root.dataset.theme)}catch(e){}themeIcon();readCol();drawCovers()});

/* ---------- content (sample) ---------- */
const XP=[
 {t:'Aug 2026 – present',r:'Software Development Engineer in Test + TypeScript engineer',at:'LabThunder · working student',b:['Building an AI-assisted test framework: tickets from Jira become Playwright tests that run in CI and report back.','End-to-end testing of the SaaS platform and Thunder AI, from user story to release sign-off.','Writing API specifications and technical documentation with the product team.'],s:['TypeScript','Playwright','Jira API','CI/CD']},
 {t:'3.5 years',r:'Full-stack Java developer',at:'Infopine · India',b:['Designed and built core modules and backend services for a platform used daily by 30+ business clients in India and the US.','Worked directly with operations, finance and supply chain teams to turn requirements into working features.','Built data workflows and operational dashboards for day-to-day decisions.'],s:['Java','Spring Boot','React','MySQL']},
 {t:'Apr 2025 – present',r:'M.Sc. Digital Engineering',at:'Otto-von-Guericke-Universität Magdeburg',b:['Machine learning, data engineering, AI systems, enterprise application development.'],s:['Python','ML','MLOps']}];
const P=[
 {id:'tradeflow',img:'/tradeflow_erp_dashboard.png',repo:'https://github.com/rakshith-bs25/TradeFlow',cat:'Full-stack',feat:1,name:'TradeFlow',k:'Full-stack system',sum:'Inventory, orders, billing and user roles behind a customer-facing shop, built as one modular system.',problem:'Small distributors run their back office and their online shop in separate tools that never agree on stock.',built:'A modular Spring Boot backend with JWT auth and role-based access, a React front end for staff and customers, and PostgreSQL in Docker.',result:'One source of truth for stock, orders and invoices, with a clean module structure to extend.',stack:['Java','Spring Boot','React','PostgreSQL','Docker','JWT'],flow:['Shop front','REST API','Orders + inventory','Billing','PostgreSQL']},
 {id:'query-engine',img:'/Smart%20ERP%20Query.png',repo:'https://github.com/rakshith-bs25/Smart-ERP-Query-Engine',cat:'AI',name:'Smart ERP query engine',k:'AI on business data',sum:'Ask TradeFlow questions in plain English and get answers from the database.',problem:'Business users need numbers from ERP data but cannot write SQL.',built:'A FastAPI service with LangChain that turns a question into SQL, checks it against the schema and returns the result with a short explanation.',result:'Non-technical users get answers without waiting for a developer.',stack:['Python','FastAPI','LangChain','OpenAI API','PostgreSQL'],flow:['Question','LLM to SQL','Schema check','PostgreSQL','Answer']},
 {id:'costiq',img:'/costiq_dashboard_white.png',repo:'https://github.com/rakshith-bs25/enterprise-cost-estimation-app',cat:'AI',name:'CostIQ',k:'Client project',sum:'Desktop app for an industrial client that reads technical documents with OCR and AI and produces cost quotes.',problem:'Estimators copied numbers from technical PDFs by hand before each quote.',built:'An Electron app with OCR and an OpenAI extraction step, KPI dashboard, quote generation, activity log and PDF export, designed for non-technical users.',result:'Quotes start from extracted data instead of retyped numbers.',stack:['Electron','React','TypeScript','PostgreSQL','oRPC','Kysely'],flow:['PDF upload','OCR','AI extraction','Cost model','Quote PDF']},
 {id:'newborn',img:'/MLops.png',repo:'https://github.com/Avijeettelkar1/stp-natality',cat:'AI',name:'Newborn weight prediction',k:'MLOps',sum:'An end-to-end MLOps pipeline that predicts birth weight from a large medical dataset.',problem:'Most ML coursework stops at a notebook; this one had to be reproducible and deployable.',built:'Preprocessing, feature engineering, training with MLflow tracking and model versioning, served through FastAPI in Docker.',result:'A reproducible pipeline from raw data to a served model.',stack:['Python','MLflow','FastAPI','Docker'],flow:['Raw data','Features','Training','MLflow registry','API']},
 {id:'chess',repo:'https://github.com/rakshith-bs25/Mars-Arena-Chess-Engine',cat:'Full-stack',name:'Mars Arena chess',k:'Real-time multiplayer',sum:'Real-time chess with a classic two-player mode and a three-player hexagonal variant.',problem:'Three-player chess needs a different board model and move validation than standard chess.',built:'A Spring Boot game server with real-time updates, a React board, PostgreSQL, Docker and SonarQube quality gates.',result:'Playable multiplayer games in both modes.',stack:['Java','Spring Boot','React','PostgreSQL','SonarQube'],flow:['Players','Game server','Move validation','Live updates','Board']},
 {id:'maritime',cat:'Simulation',name:'Multi-ship trajectory simulation',k:'OVGU research lab',sum:'Simulates several ships and their radar picture with the MMG physics model.',problem:'The maritime lab needed scenarios with several interacting ships.',built:'A Python simulation of ship dynamics with a Streamlit interface for setting up and replaying scenarios.',result:'In progress for the Applied Maritime Simulation lab.',stack:['Python','Streamlit'],flow:['Scenario','MMG model','Trajectories','Radar view']}];
const SK=[['Frontend',[['React, Next.js','CostIQ, TradeFlow'],['TypeScript','LabThunder, CostIQ'],['Electron','CostIQ']]],['Backend',[['Java, Spring Boot','Infopine, TradeFlow'],['Node.js, FastAPI','Query engine'],['PostgreSQL, Prisma','TradeFlow, CostIQ']]],['AI',[['LLM + RAG','Query engine, CostIQ'],['LangChain','Query engine'],['MLflow','Newborn weight']]],['Quality + DevOps',[['Playwright','LabThunder'],['Docker, CI/CD','Most projects'],['SonarQube','Chess']]]];
const MQ=['TypeScript','React','Next.js','Node.js','Java','Spring Boot','Python','FastAPI','PostgreSQL','Docker','Playwright','LangChain','OpenAI API','MLflow','Electron','CI/CD'];

/* ---------- home render ---------- */
const tags=a=>`<div class="tags">${a.map(t=>`<span class="chip">${esc(t)}</span>`).join('')}</div>`;
$('#mq').innerHTML=[...MQ,...MQ].map(t=>`<span>${esc(t)}</span>`).join('');
$('#xp').innerHTML=XP.map(x=>`<div class="xi"><time>${esc(x.t)}</time><div><h3>${esc(x.r)}</h3><span class="at">${esc(x.at)}</span><ul>${x.b.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${tags(x.s)}</div></div>`).join('');
function coverSVG(p,i){
 if(p.img)return `<img class="cover shot" src="${p.img}" alt="${esc(p.name)} screenshot" loading="lazy">`;
 const R=(x,y,w,h,f,rx=4,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
 const T=(x,y,s,z=9,f='var(--ink)',w=600,a='start')=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}" font-family="Instrument Sans,sans-serif">${s}</text>`;
 const A='var(--acc)',B='var(--acc2)',S='var(--soft)',L='var(--line)',M='var(--mute)',C='var(--card)';
 const url={tradeflow:'tradeflow.app/dashboard','query-engine':'tradeflow.app/ask',costiq:'CostIQ · Quote builder',newborn:'mlflow · experiments',chess:'mars-arena.app/play',maritime:'streamlit · scenario'}[p.id]||'';
 let c='';
 if(p.id==='tradeflow'){c=R(40,54,58,156,S,0)+[0,1,2,3,4].map(k=>R(48,66+k*18,42,7,k===1?A:L,3)).join('')
  +[0,1,2].map(k=>R(108+k*84,62,76,40,S,8)+T(116+k*84,78,['Orders','Revenue','Stock'][k],8,M,500)+T(116+k*84,94,['1,284','€48.2k','312'][k],13)).join('')
  +R(108,110,150,96,S,8)+[38,58,44,70,52,80,64].map((h,k)=>R(118+k*19,198-h,11,h,k===5?A:B,3,k===5?1:.55)).join('')
  +R(266,110,94,96,S,8)+[0,1,2,3,4].map(k=>R(274,120+k*17,40,6,L,3)+R(322,120+k*17,30,6,k%2?B:A,3,.7)).join('')}
 else if(p.id==='query-engine'){c=R(200,60,150,26,A,13)+T(275,77,'Top 5 products last month?',9,'#fff',500,'middle')
  +R(50,96,230,62,S,10)+T(62,112,'SELECT name, SUM(qty)',9,A,600)+T(62,126,'FROM order_items JOIN …',9,M,500)+T(62,140,'GROUP BY name LIMIT 5',9,M,500)+R(236,104,34,14,B,7,.25)+T(253,114,'valid',8,'var(--ink)',600,'middle')
  +R(50,166,300,42,S,10)+[0,1,2,3,4].map(k=>R(62+k*56,176,44,6,L,3)+R(62+k*56,188,30-k*4,8,A,3,.8)).join('')}
 else if(p.id==='costiq'){c=R(56,60,96,140,C,6)+`<rect x="56" y="60" width="96" height="140" rx="6" fill="none" stroke="${L}"/>`+[0,1,2,3,4,5,6,7].map(k=>R(66,74+k*14,k%3?60:76,5,L,2)).join('')+R(66,128,40,8,A,2,.35)+R(66,156,52,8,A,2,.35)
  +`<path d="M164 130h34m-8-7 8 7-8 7" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round"/>`
  +R(210,60,150,140,S,10)+T(222,80,'Quote #2041',11)+[0,1,2].map(k=>T(222,104+k*18,['Material','Machining','Coating'][k],9,M,500)+T(348,104+k*18,['€1,240','€860','€310'][k],9,'var(--ink)',600,'end')).join('')+`<line x1="222" x2="348" y1="160" y2="160" stroke="${L}"/>`+T(222,182,'Total',10,M,500)+T(348,184,'€2,410',15,A,700,'end')}
 else if(p.id==='newborn'){const pts=[[60,180],[100,150],[140,138],[180,120],[220,112],[260,104],[300,100],[340,97]];
  c=R(50,58,300,150,S,10)+[0,1,2,3].map(k=>`<line x1="60" x2="340" y1="${80+k*30}" y2="${80+k*30}" stroke="${L}"/>`).join('')
  +`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>`
  +`<polyline points="${pts.map(q=>[q[0],q[1]+14].join(',')).join(' ')}" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray="5 4"/>`
  +R(62,64,70,18,C,9)+T(97,76,'MAE 182 g',9,'var(--ink)',600,'middle')+R(138,64,60,18,C,9)+T(168,76,'run 14',9,M,500,'middle')}
 else if(p.id==='chess'){const s=18,ox=128,oy=58;let b='';for(let r=0;r<8;r++)for(let k=0;k<8;k++)b+=R(ox+k*s,oy+r*s,s,s,(r+k)%2?A:S,0,(r+k)%2?.35:1);
  const pc=[[1,0,0],[4,0,0],[6,1,0],[3,3,0],[2,6,1],[5,7,1],[7,6,1],[4,4,1]];
  c=b+pc.map(([k,r,w])=>`<circle cx="${ox+k*s+9}" cy="${oy+r*s+9}" r="6" fill="${w?'var(--ink)':C}" stroke="var(--ink)" stroke-width="1.5"/>`).join('')
  +R(56,70,60,46,S,8)+T(64,86,'White',9,M,500)+T(64,104,'04:12',13)+R(284,140,60,46,S,8)+T(292,156,'Black',9,M,500)+T(292,174,'03:58',13)}
 else{const cx=200,cy=134;c=R(50,56,300,154,'#06131c',10)+[60,40,20].map(r=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1f8f7a" stroke-opacity=".6"/>`).join('')
  +`<path d="M${cx} ${cy}L${cx+60} ${cy-14}A62 62 0 0 0 ${cx+52} ${cy-34}Z" fill="#3ddc97" opacity=".25"/>`
  +[[150,100,175,120],[250,170,228,150],[160,180,182,160]].map(([a,b2,c2,d])=>`<path d="M${a} ${b2}L${c2} ${d}" stroke="#ffcf5c" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${c2}" cy="${d}" r="4" fill="#ffcf5c"/>`).join('')
  +T(60,74,'3 ships · MMG model',9,'#9fe3cf',500)}
 return `<svg class="cover" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="cg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col.a}" stop-opacity=".28"/><stop offset="1" stop-color="${col.b}" stop-opacity=".2"/></linearGradient></defs><rect width="400" height="220" fill="url(#cg${i})"/>
 <g><rect x="30" y="24" width="340" height="210" rx="12" fill="${C}" stroke="${L}"/>${R(30,24,340,22,S,12)}${R(30,36,340,10,S,0)}${[0,1,2].map(k=>`<circle cx="${44+k*11}" cy="35" r="3.2" fill="${L}"/>`).join('')}${R(150,29,100,12,C,6)}${T(200,38,url,7.5,M,500,'middle')}${c}</g></svg>`}
const cats=['All','Full-stack','AI','Simulation'];let cat='All';
function renderGrid(){$('#filt').innerHTML=cats.map(c=>`<button aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join('');
 $('#grid').innerHTML=P.filter(p=>cat==='All'||p.cat===cat).map(p=>`<button class="pc${p.feat&&cat==='All'?' feat':''}" data-go="${p.id}">${coverSVG(p,P.indexOf(p))}<span class="pb"><span class="k">${esc(p.k)}</span><h3>${esc(p.name)}</h3><p>${esc(p.sum)}</p>${tags(p.stack.slice(0,4))}</span></button>`).join('')}
function drawCovers(){renderGrid();const h=location.hash.slice(1);if(h.startsWith('project-'))show()}
$('#filt').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){cat=b.dataset.c;renderGrid()}});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)location.hash='project-'+b.dataset.go});
$('#grid').addEventListener('pointermove',e=>{const c=e.target.closest('.pc');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',(e.clientX-r.left)+'px');c.style.setProperty('--y',(e.clientY-r.top)+'px')});
$('#skills').innerHTML=SK.map(([h,l])=>`<div class="sk"><h3>${h}</h3><ul>${l.map(([a,b])=>`<li>${esc(a)}<span>${esc(b)}</span></li>`).join('')}</ul></div>`).join('');
$('#cvXp').innerHTML=XP.slice(0,2).map(x=>`<li><b>${esc(x.at)}</b>, ${esc(x.r)} (${esc(x.t)})</li>`).join('');
$('#cvPr').innerHTML=P.slice(0,4).map(p=>`<li><b>${esc(p.name)}</b>: ${esc(p.sum)}</li>`).join('');
$('#cvCopy').addEventListener('click',()=>{const t=$('#cvV .cv').innerText;navigator.clipboard?.writeText(t).then(()=>$('#cvCopy').textContent='Copied',()=>$('#cvCopy').textContent='Copy failed').catch(()=>{})});

/* count-up */
if(!reduce)document.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,suf=el.dataset.suf,dec=to%1?1:0,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1400),v=to*(1-(1-k)**3);el.textContent=v.toFixed(dec)+suf;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});

/* hero network */
const cv=$('#net'),ctx=cv.getContext('2d');let W=0,H=0,N=[],mx=-999,my=-999,vis=true,raf=0;
function sizeNet(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
 const n=Math.min(70,Math.round(W*H/15000));let s=7;const rr=()=>{s=s*16807%2147483647;return s/2147483647};N=Array.from({length:n},()=>({x:rr()*W,y:rr()*H,vx:(rr()-.5)*.35,vy:(rr()-.5)*.35}))}
function frame(){ctx.clearRect(0,0,W,H);for(const p of N){if(!reduce){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}}
 ctx.lineWidth=1;for(let i=0;i<N.length;i++){const a=N[i];for(let j=i+1;j<N.length;j++){const b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<16000){ctx.strokeStyle=col.a;ctx.globalAlpha=.22*(1-d/16000);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
  const mdx=a.x-mx,mdy=a.y-my,md=mdx*mdx+mdy*mdy;if(md<30000){ctx.strokeStyle=col.b;ctx.globalAlpha=.5*(1-md/30000);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke()}}
 ctx.globalAlpha=.55;ctx.fillStyle=col.a;for(const p of N){ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,7);ctx.fill()}ctx.globalAlpha=1;
 if(!reduce&&vis&&!document.hidden)raf=requestAnimationFrame(frame)}
const heroEl=$('.herob');
heroEl.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(reduce)frame()});
heroEl.addEventListener('pointerleave',()=>{mx=my=-999});
const netRO=new ResizeObserver(()=>{sizeNet();cancelAnimationFrame(raf);frame()});netRO.observe(cv);
const netIO=new IntersectionObserver(es=>{vis=es[0].isIntersecting;cancelAnimationFrame(raf);if(vis)frame()});netIO.observe(heroEl);
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden&&vis)frame()});

/* quality: real results from the last Playwright + Lighthouse run */
const Q={data:null,ff:'mobile',running:false};
const REPO='https://github.com/rakshith-bs25/rakshith-portfolio-2026';
const ago=iso=>{const s=Math.max(0,(Date.now()-new Date(iso))/1000);if(s<90)return 'just now';const m=s/60;if(m<60)return Math.round(m)+' minutes ago';const h=m/60;if(h<36)return Math.round(h)+' hour'+(Math.round(h)===1?'':'s')+' ago';const d=h/24;return Math.round(d)+' day'+(Math.round(d)===1?'':'s')+' ago'};
const ms=n=>n>=1000?(n/1000).toFixed(1)+'s':n+'ms';
const gCol=v=>v>=90?'#1fbf6a':v>=50?'#ffa31a':'#ff4e42';
function qGauges(){const lh=Q.data.lighthouse[Q.ff];if(!lh){$('#gauges').innerHTML='';return}
 const N={performance:'Performance',accessibility:'Accessibility','best-practices':'Best practices',seo:'SEO'};const c=2*Math.PI*25;
 $('#gauges').innerHTML=Object.entries(N).map(([k,n])=>{const v=lh.scores[k];return `<div class="g"><svg viewBox="0 0 60 60" role="img" aria-label="${n} ${v} out of 100"><circle cx="30" cy="30" r="25" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="30" cy="30" r="25" fill="none" stroke="${gCol(v)}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*v/100} ${c}" transform="rotate(-90 30 30)"/><text x="30" y="35" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${v}</text></svg><span><b>${n}</b><span class="small">Lighthouse, ${Q.ff}</span></span></div>`}).join('');
 const M=lh.metrics;$('#qMet').innerHTML=[['Largest paint',M.lcp],['Layout shift',M.cls],['Blocking time',M.tbt]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b||'–')}</dd></div>`).join('')}
function qLine(t){const ok=t.status==='passed'||t.status==='flaky',sk=t.status==='skipped';
 return `<div class="tl"><span class="${sk?'dim':ok?'ok':'bad'}">${sk?'–':ok?'✓':'✗'}</span> <span class="dim">${esc(t.group)} ›</span> ${esc(t.title)} <span class="dim">(${sk?'skipped':ms(t.ms)}${t.status==='flaky'?', passed on retry':''})</span>${t.error?`<div class="bad tl-err">${esc(t.error)}</div>`:''}</div>`}
function qEnd(){const T=Q.data.tests;return `<div class="tl-sum"><span class="${T.failed?'bad':'ok'}">${T.passed+T.flaky} passed</span>${T.failed?`, <span class="bad">${T.failed} failed</span>`:''}${T.skipped?`, <span class="dim">${T.skipped} skipped</span>`:''} <span class="dim">(${ms(T.durationMs)})</span></div>`}
function qTerm(animate){const term=$('#term'),T=Q.data.tests;
 const head=`<div class="dim">$ npx playwright test</div><div class="dim">Running ${T.total} tests against ${esc(Q.data.url.replace(/^https?:\/\//,''))}</div>`;
 if(!animate||reduce){term.innerHTML=head+T.list.map(qLine).join('')+qEnd();return}
 if(Q.running)return;Q.running=true;term.innerHTML=head;term.scrollTop=0;let i=0;
 const step=()=>{if(i>=T.list.length){term.insertAdjacentHTML('beforeend',qEnd());term.scrollTop=term.scrollHeight;Q.running=false;return}term.insertAdjacentHTML('beforeend',qLine(T.list[i++]));term.scrollTop=term.scrollHeight;setTimeout(step,90)};step()}
function qSummary(){const d=Q.data,T=d.tests,lm=d.lighthouse.mobile?.scores.performance,ld=d.lighthouse.desktop?.scores.performance,ok=!T.failed;
 const where=d.source==='ci'?'against the live site':'on a local production build';
 const links=[`<a href="${REPO}/tree/main/tests/e2e" target="_blank" rel="noopener">Test code</a>`,d.runUrl?`<a href="${esc(d.runUrl)}" target="_blank" rel="noopener">Run log</a>`:''].filter(Boolean).join('');
 $('#qSum').innerHTML=`<span class="q-badge ${ok?'pass':'fail'}">${ok?'✓':'✗'} ${ok?`All ${T.total-T.skipped} tests passed`:`${T.failed} of ${T.total} tests failed`}</span><span>Lighthouse performance ${lm} mobile, ${ld} desktop</span><span>Tested ${where} ${ago(d.generatedAt)}${d.source==='ci'?` <span class="dim">· commit <code>${esc(d.commit.slice(0,7))}</code></span>`:''}</span><span class="q-links">${links}</span>`}
function qRender(){if(!Q.data)return;qSummary();qGauges();qTerm(false)}
function qEmpty(){$('#qSum').innerHTML='<span class="q-badge">No test run published yet</span><span class="dim">Results appear here after the first run of the test workflow.</span>';$('#gauges').innerHTML='';$('#term').innerHTML='<div class="dim">$ npx playwright test</div><div class="dim">Waiting for the first run.</div>';$('#runT').disabled=true}
const getJSON=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok||r.status===204)throw new Error(r.status);return r.json()});
getJSON('/api/quality').catch(()=>getJSON('/quality.json')).then(d=>{Q.data=d;qRender()}).catch(qEmpty);
document.querySelector('.q-seg').addEventListener('click',e=>{const b=e.target.closest('[data-ff]');if(!b||!Q.data)return;Q.ff=b.dataset.ff;document.querySelectorAll('.q-seg [data-ff]').forEach(x=>x.setAttribute('aria-selected',x===b));qGauges()});
$('#runT').addEventListener('click',()=>{if(Q.data)qTerm(true)});
setInterval(()=>{if(Q.data)qSummary()},60000);

/* ---------- Rakshith AI (scripted for the prototype) ---------- */
const KB=[
 {id:'about',clip:108,k:['yourself','introduce','who are you','background','about you'],a:"I'm Rakshith, a full-stack engineer with 3.5 years of production experience. I started at Infopine in India, building Java and Spring Boot modules for a platform used daily by more than 30 business clients. In 2025 I moved to Germany for an M.Sc. in Digital Engineering, and since 2026 I've worked at LabThunder, building AI-assisted test automation in TypeScript. Next, I want a full-stack role where I build web and mobile products and bring AI into them.",src:'CV',n:['3.5 yrs production full-stack (Java, Spring Boot) at Infopine','M.Sc. Digital Engineering, OVGU, since 2025','Now SDET + TypeScript engineer at LabThunder','Wants a full-stack + AI product role'],sk:['Java','Spring Boot','TypeScript']},
 {id:'tradeflow',clip:96,k:['tradeflow','proud','walk me through','favourite project','favorite project','project you'],a:"TradeFlow is a system I built to connect a distributor's back office with its online shop. The backend is modular Spring Boot with JWT auth and role-based access, the front end is React, and everything runs on PostgreSQL in Docker. Stock, orders and invoices live in one place, so the shop and the warehouse always agree. I later added an AI query layer on top of it.",src:'TradeFlow case study',n:['TradeFlow: modular Spring Boot + React + PostgreSQL system','Designed role-based auth and module boundaries himself'],sk:['Spring Boot','React','PostgreSQL','Docker']},
 {id:'why',clip:74,k:['why did you','why that','why this project','why build','motivation for'],a:"I built the query engine because at Infopine I kept seeing the same thing: managers needed a number from the ERP and had to wait for a developer to write SQL. I wanted to see if an LLM could safely close that gap. The interesting part wasn't generating SQL, it was checking it against the schema so it can't touch the wrong data.",src:'Query engine case study',n:['Builds from real user pain seen at Infopine','Thinks about safety of AI output (schema validation)'],sk:['LLM','SQL']},
 {id:'ai',clip:82,k:['llm','ai','gpt','openai','rag','langchain','machine learning','agent'],a:"I use LLMs in three places: the ERP query engine turns questions into validated SQL, CostIQ extracts data from technical documents with OCR and OpenAI, and at LabThunder I'm building agents that turn Jira tickets into Playwright tests. I also built an MLOps pipeline with MLflow during my master's.",src:'CostIQ, query engine, LabThunder',n:['Hands-on LLM work: text-to-SQL, document extraction, test agents','MLOps experience with MLflow'],sk:['LLM','LangChain','MLflow']},
 {id:'costiq',clip:70,k:['costiq','ocr','client','electron','desktop'],a:"CostIQ is a desktop app I built for an industrial client in Germany. Estimators used to retype numbers from technical PDFs. Now they drop in a document, OCR and OpenAI extract the values, and the app builds a quote with a KPI dashboard and PDF export. I designed the UI for people who aren't technical.",src:'CostIQ case study',n:['CostIQ: delivered for a real industrial client in Germany','Electron + React + TypeScript; UX for non-technical users'],sk:['Electron','TypeScript','OpenAI']},
 {id:'testing',clip:65,k:['test','playwright','quality','labthunder','sdet','working on','current job','current role'],a:"At LabThunder I'm the SDET and I write TypeScript. I test the SaaS platform and Thunder AI end to end, and I'm building a framework where a Jira ticket becomes Playwright tests that run in CI and report back to the ticket. It means testing starts from the requirement itself.",src:'Experience',n:['Current: Playwright + Jira test automation in TypeScript','Owns end-to-end testing for release sign-off'],sk:['Playwright','TypeScript','CI/CD']},
 {id:'next',clip:58,k:['why are you looking','why do you want','next role','what are you looking','career goal','why leave','change'],a:"I'm finishing my master's and want to move from a working-student role into a full-time engineering role. I enjoy owning a feature end to end, from the database to the UI, and I want to work on a product where AI is part of the experience, not a demo on the side.",src:'About',n:['Seeks full-time role after master\'s','Wants end-to-end ownership on an AI-enabled product'],sk:[]},
 {id:'avail',clip:40,k:['available','start','start date','notice','location','relocat','remote','where are you','visa','permit','work authori'],a:"I'm based in Berlin and open to roles across Germany, on-site, hybrid or remote. I'm a working student right now. For an exact start date and paperwork details, I'll confirm directly with HR.",src:'About',n:['Based in Berlin; open to on-site, hybrid, remote in Germany','Start date and paperwork: confirm with Rakshith directly'],sk:[]},
 {id:'salary',clip:22,k:['salary','compensation','pay','expectation'],a:"Good question. I'd rather discuss compensation directly with you or HR once we know the role is a fit, so I've added it to the follow-ups.",src:'Policy',n:[],f:'Salary expectations',sk:[]},
 {id:'german',clip:30,k:['german','deutsch','language'],a:"My working language is English. I'm learning German and attend classes, so I can follow day-to-day conversation and I'm improving steadily.",src:'About',n:['English working language; German in progress (attends classes)'],sk:[]},
 {id:'team',clip:62,k:['team','conflict','stakeholder','agile','scrum','collaborat'],a:"At Infopine I worked directly with operations, finance and supply chain teams, so I learned to ask what problem they actually have before building anything. At LabThunder I work in Agile sprints, and part of my job is turning business requirements into user stories and acceptance criteria the team can build against.",src:'Experience',n:['Worked directly with business stakeholders','Writes user stories and acceptance criteria in Agile teams'],sk:['Agile']},
 {id:'weak',clip:48,k:['weakness','improve','mistake','fail'],a:"Earlier in my career I tended to over-engineer before shipping. Working as an SDET changed that: I now ship small pieces with tests around them and improve them based on what users actually do.",src:'Sample answer',n:['Moved from over-engineering to small, tested increments'],sk:[]}];
function match(q){const l=q.toLowerCase();let best=null,bs=0;for(const e of KB){const s=e.k.filter(k=>new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(l)).length;if(s>bs){bs=s;best=e}}return best}
const SKILLMAP={'TypeScript':['typescript'],'React':['react'],'Next.js':['next.js','nextjs'],'Node.js':['node'],'Java':['java','spring'],'Python':['python','fastapi'],'PostgreSQL':['postgres','sql'],'Docker':['docker'],'Kubernetes':['kubernetes','k8s'],'CI/CD':['ci/cd','github actions','pipeline'],'LLM / RAG':['llm','rag','genai','openai','agent'],'Playwright':['playwright','e2e'],'Mobile':['react native','mobile','ios','android'],'German':['german','deutsch']};
const HAVE={'TypeScript':'LabThunder, CostIQ','React':'TradeFlow, CostIQ','Next.js':'previous portfolio','Node.js':'TypeScript backends','Java':'3.5 yrs at Infopine, TradeFlow','Python':'Query engine, MLOps','PostgreSQL':'TradeFlow, CostIQ','Docker':'most projects','CI/CD':'LabThunder','LLM / RAG':'Query engine, CostIQ, test agents','Playwright':'LabThunder','German':'learning, attends classes'};
const SRC={'CV':'#cv','TradeFlow case study':'#project-tradeflow','Query engine case study':'#project-query-engine','CostIQ case study':'#project-costiq','Experience':'#experience','About':'#about'};
const EXTRA=[
 {k:['summary','summarize','summarise','hiring manager','pitch','why should we hire','why hire','5 bullets','five bullets'],a:"Here's a summary you can forward:\n- Full-stack engineer, 3.5 years in production (Java, Spring Boot, React) at Infopine, serving 30+ business clients.\n- Now SDET + TypeScript engineer at LabThunder, building AI-assisted Playwright test automation.\n- Hands-on with LLMs: text-to-SQL query engine, document extraction in CostIQ, test agents.\n- Delivered CostIQ, a desktop app for an industrial client in Germany.\n- Based in Berlin, M.Sc. Digital Engineering at OVGU, open to full-stack and AI roles in Germany.",src:['CV','Experience']},
 {k:['contact','email','reach','linkedin','call him','talk to him'],a:"The fastest way is email: rakshith.bs25@gmail.com. You can also leave your email right here in the chat and Rakshith will get back to you.",src:['About']}];
const UNKNOWN="I don't have that in Rakshith's notes, so I won't guess. I've passed the question to him. If you'd like a reply, just type your email here.";
let chats=[],curC=null,busy=false;
try{chats=JSON.parse(localStorage.getItem('rs-chats')||'[]')}catch(e){chats=[]}
const saveChats=()=>{try{localStorage.setItem('rs-chats',JSON.stringify(chats.slice(0,20)))}catch(e){}};
function fit(t){const l=' '+t.toLowerCase()+' ';const asked=Object.keys(SKILLMAP).filter(k=>SKILLMAP[k].some(w=>l.includes(w)));
 if(!asked.length)return null;const yes=asked.filter(k=>HAVE[k]),no=asked.filter(k=>!HAVE[k]);const pct=Math.round(yes.length/asked.length*100);
 return {a:`Rakshith matches ${yes.length} of the ${asked.length} skills this ad names (about ${pct}%).\n${yes.map(k=>`- ${k}: yes, from ${HAVE[k]}`).join('\n')}${no.length?'\n'+no.map(k=>`- ${k}: not in his experience yet; flagged for him to answer`).join('\n'):''}\nWant a short summary for the hiring manager based on this ad?`,src:['CV','Experience'],follow:no}}
/* Answers about any skill or sentence on the page, built from the same data the page shows. */
const caseName=p=>p.name+' case study';
P.forEach(p=>{SRC[caseName(p)]='#project-'+p.id});
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const TERMS=(()=>{const t=new Set();P.forEach(p=>p.stack.forEach(x=>t.add(x)));XP.forEach(x=>x.s.forEach(y=>t.add(y)));SK.forEach(([,items])=>items.forEach(([n])=>n.split(/,\s*/).forEach(y=>t.add(y.replace(/\s*\+.*$/,'')))));['LLM','RAG','OCR','MLOps','JWT','Jira','Streamlit','Electron'].forEach(y=>t.add(y));return [...t].filter(x=>x.length>1).sort((a,b)=>b.length-a.length)})();
function lookup(q){
 const l=q.toLowerCase();
 const term=TERMS.find(t=>new RegExp('(^|[^a-z0-9])'+reEsc(t.toLowerCase())+'($|[^a-z0-9])').test(l));
 if(term){
  const has=s=>new RegExp('(^|[^a-z0-9])'+reEsc(term.toLowerCase())+'($|[^a-z0-9])').test(s.toLowerCase());
  const jobs=XP.filter(x=>x.s.some(has)||x.b.some(has));
  const projs=P.filter(p=>p.stack.some(has)||has(p.built));
  if(jobs.length||projs.length){
   const lines=[...jobs.map(x=>`- ${x.at.split(' · ')[0]} (${x.t}): ${x.r}. ${x.b[0]}`),...projs.map(p=>`- ${p.name}: ${p.built}`)];
   return {a:`Rakshith has used ${term} in ${jobs.length+projs.length} place${jobs.length+projs.length>1?'s':''}:\n${lines.join('\n')}\nWant me to go deeper on one of these?`,src:[...(jobs.length?['Experience']:[]),...projs.slice(0,3).map(caseName)]};
  }
 }
 const words=(l.match(/[a-z0-9äöüß+#.]{4,}/g)||[]).filter(w=>!['what','about','this','that','with','more','tell','rakshith','have','from','your','does','done'].includes(w));
 if(words.length<2)return null;
 const C=[...P.map(p=>({t:[p.sum,p.problem,p.built,p.result].join(' '),a:`That's from ${p.name}. ${p.problem} ${p.built} ${p.result}`,src:[caseName(p)]})),
  ...XP.map(x=>({t:x.b.join(' ')+' '+x.r,a:`That's from his role as ${x.r} at ${x.at.split(' · ')[0]}:\n${x.b.map(b=>'- '+b).join('\n')}`,src:['Experience']})),
  ...KB.map(e=>({t:e.a,a:e.a,src:[e.src]}))];
 let best=null,bs=0;for(const c of C){const t=c.t.toLowerCase();const s=words.filter(w=>t.includes(w)).length;if(s>bs){bs=s;best=c}}
 return bs>=Math.min(3,words.length)?{a:best.a,src:best.src}:null;
}
function reply(q){const l=q.toLowerCase();
 if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.trim()))return {a:`Thanks. Rakshith will reply to ${q.trim()}. (Prototype: nothing was sent.)`,src:[]};
 if(q.length>220||/m\/w\/d|requirements|responsibilities|we are looking|you will|your profile/i.test(q)){const f=fit(q);if(f)return f}
 for(const e of EXTRA)if(e.k.some(k=>l.includes(k)))return {a:e.a,src:e.src};
 const e=match(q);if(e)return {a:e.a,src:[e.src]};
 const k=lookup(q);if(k)return k;
 return {a:UNKNOWN,src:[],follow:[q]}}
function fmt(t){const out=[];let ul=null;for(const line of t.split('\n')){if(line.startsWith('- ')){if(!ul){ul=document.createElement('ul');out.push(ul)}const li=document.createElement('li');li.textContent=line.slice(2);ul.appendChild(li)}else{ul=null;const p=document.createElement('p');p.textContent=line;out.push(p)}}return out}
function srcHTML(s){return s.length?`<div class="srcs">${s.map(x=>`<a href="${SRC[x]||'#'}">${esc(x)}</a>`).join('')}</div>`:''}
function row(m){const d=document.createElement('div');d.className='row '+m.r;
 if(m.r==='u'){d.innerHTML='<div class="bub"></div>';d.firstChild.textContent=m.t}
 else{d.innerHTML=`<span class="av"><img src="/images/rakshith-avatar.jpg" alt=""></span><div class="body"><div class="txt"></div>${srcHTML(m.src||[])}<div class="acts"><button data-copy>Copy</button><button data-good>Helpful</button></div></div>`;fmt(m.t).forEach(n=>d.querySelector('.txt').appendChild(n))}
 return d}
const STARTERS=[['Summarize Rakshith in 5 bullets','for my hiring manager'],['Walk me through TradeFlow','his main full-stack project'],['Paste a job ad','and see how he fits'],['What is he working on now?','his current role at LabThunder']];
function renderThread(){const th=$('#thread');th.innerHTML='';const c=chats.find(x=>x.id===curC);
 if(!c||!c.msgs.length){th.innerHTML=`<div class="empty"><span class="av"><img src="/images/rakshith-avatar.jpg" alt=""></span><h1>${window.RS_FOR?'Hi '+esc(window.RS_FOR)+' team, ask Rakshith AI anything':'Ask Rakshith AI anything'}</h1><p>I'm an AI trained on his CV, projects and experience. Ask a question, or paste a job ad to check the fit.</p><div class="starters">${STARTERS.map(s=>`<button data-st="${esc(s[0])}"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></button>`).join('')}</div></div>`;return}
 c.msgs.forEach(m=>th.appendChild(row(m)));$('#cscroll').scrollTop=1e9}
function renderHist(){const h=$('#hist');h.innerHTML=chats.length?'<div class="lab">Recent</div>'+chats.map(c=>`<button data-id="${esc(c.id)}" aria-current="${c.id===curC}">${esc(c.title)}</button>`).join(''):'<div class="lab">Your chats appear here</div>'}
function newChat(){curC=null;renderThread();renderHist();$('#cin').focus();$('#chatV').classList.remove('side')}
function send(text){text=text.trim();if(!text||busy)return;busy=true;$('#sendC').disabled=true;
 let c=chats.find(x=>x.id===curC);if(!c){c={id:'c'+Date.now(),title:text.slice(0,42),msgs:[]};chats.unshift(c);curC=c.id}
 c.msgs.push({r:'u',t:text});if(c.msgs.length===1)renderThread();else $('#thread').appendChild(row(c.msgs[c.msgs.length-1]));renderHist();
 const r=reply(text);const m={r:'a',t:r.a,src:r.src};
 const d=document.createElement('div');d.className='row a';d.innerHTML='<span class="av"><img src="/images/rakshith-avatar.jpg" alt=""></span><div class="body"><div class="txt"><span class="caret"></span></div></div>';$('#thread').appendChild(d);$('#cscroll').scrollTop=1e9;
 const done=()=>{c.msgs.push(m);saveChats();d.replaceWith(row(m));$('#cscroll').scrollTop=1e9;busy=false;$('#sendC').disabled=!$('#cin').value.trim()};
 if(reduce){setTimeout(done,200);return}
 const words=r.a.split(/(\s+)/);let i=0;setTimeout(()=>{const tm=setInterval(()=>{i+=2;const part=words.slice(0,i).join('');const t=d.querySelector('.txt');t.innerHTML='';fmt(part).forEach(n=>t.appendChild(n));t.lastChild&&t.lastChild.insertAdjacentHTML('beforeend','<span class="caret"></span>');$('#cscroll').scrollTop=1e9;if(i>=words.length){clearInterval(tm);done()}},28)},450)}
const cin=$('#cin');
const grow=()=>{cin.style.height='auto';cin.style.height=Math.min(200,cin.scrollHeight)+'px';$('#sendC').disabled=busy||!cin.value.trim()};
cin.addEventListener('input',grow);
cin.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const v=cin.value;cin.value='';grow();send(v)}});
$('#cform').addEventListener('submit',e=>{e.preventDefault();const v=cin.value;cin.value='';grow();send(v)});
$('#thread').addEventListener('click',e=>{const s=e.target.closest('[data-st]');if(s){if(s.dataset.st==='Paste a job ad'){$('#jdB').click()}else send(s.dataset.st);return}
 const cp=e.target.closest('[data-copy]');if(cp){const t=cp.closest('.body').querySelector('.txt').innerText;navigator.clipboard?.writeText(t).then(()=>cp.textContent='Copied',()=>cp.textContent='Copy failed').catch(()=>{});return}
 const g=e.target.closest('[data-good]');if(g)g.textContent='Thanks'});
$('#jdB').addEventListener('click',()=>{cin.value='We are looking for a Full-Stack Developer (m/w/d) in Berlin. You build features end to end with TypeScript, React and Node.js, deploy with Docker and CI/CD on Kubernetes, and work with PostgreSQL. Experience integrating LLMs or RAG is a plus. Playwright testing and German at B1 level are nice to have.';grow();cin.focus()});
$('#micC').addEventListener('click',()=>{$('#disc').textContent='Voice input works in the real build through your microphone. The prototype can\'t use it.'});
$('#newC').addEventListener('click',newChat);
$('#hist').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b){curC=b.dataset.id;renderThread();renderHist();$('#chatV').classList.remove('side')}});
$('#sideT').addEventListener('click',()=>$('#chatV').classList.toggle('side'));
$('#ov2').addEventListener('click',()=>$('#chatV').classList.remove('side'));
$('#themeC').addEventListener('click',()=>$('#theme').click());
renderHist();renderThread();

document.addEventListener('click',e=>{if(e.target.closest('[data-bh]')){e.preventDefault();window.Arcade&&Arcade.bughunt()}});
window.RS={projects:P,ask:v=>{location.hash='chat';setTimeout(()=>send(v),120)}};
/* ---------- routing ---------- */
function caseHTML(p){const i=P.indexOf(p),n=P[(i+1)%P.length],pv=P[(i-1+P.length)%P.length];
 const AR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
 const AN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
 return `<div class="cs-head"><a class="btn" href="#projects" data-back="${p.id}">${AR}Back to projects</a><span class="small">Project ${i+1} of ${P.length}</span></div>
 <nav class="cs-switch" aria-label="All projects">${P.map(x=>`<a href="#project-${x.id}"${x.id===p.id?' aria-current="page"':''}>${esc(x.name)}</a>`).join('')}</nav>
 ${coverSVG(p,i)}<h1>${esc(p.name)}</h1><p class="lead">${esc(p.sum)}</p>
 <div class="flow">${p.flow.map(f=>`<span>${esc(f)}</span>`).join('<i></i>')}</div>
 <h3>The problem</h3><p>${esc(p.problem)}</p><h3>What I built</h3><p>${esc(p.built)}</p><h3>Result</h3><p>${esc(p.result)}</p><h3>Stack</h3>${tags(p.stack)}
 <div class="cs-acts"><a class="btn pri" href="#chat">Ask my AI about it</a>${p.repo?`<a class="btn" href="${p.repo}" target="_blank" rel="noopener">View the code on GitHub</a>`:''}</div>
 <div class="csbar"><a class="cs-pn" href="#project-${pv.id}">${AR}<span><small>Previous</small>${esc(pv.name)}</span></a><a class="cs-pn nx" href="#project-${n.id}"><span><small>Next</small>${esc(n.name)}</span>${AN}</a></div>`}
let lastCase=null;
function show(){const h=location.hash.slice(1);if(!h.startsWith('arcade-')){window.Arcade&&Arcade.leave()}const home=$('#home');
 ['#caseV','#cvV','#chatV','#impV','#dsV'].forEach(v=>$(v).classList.remove('on'));home.style.display='';document.body.style.overflow='';
 if(h.startsWith('project-')){const p=P.find(x=>x.id===h.slice(8));if(p){lastCase=p.id;home.style.display='none';$('#csBody').innerHTML=caseHTML(p);$('#caseV').classList.add('on');scrollTo(0,0)}}
 else if(h==='cv'){home.style.display='none';$('#cvV').classList.add('on');scrollTo(0,0)}
 else if(h==='impressum'||h==='datenschutz'){home.style.display='none';$(h==='impressum'?'#impV':'#dsV').classList.add('on');scrollTo(0,0)}
 else if(h.startsWith('arcade-')){window.Arcade&&Arcade.route(h);return}
 else if(h==='chat'){$('#chatV').classList.add('on');document.body.style.overflow='hidden';setTimeout(()=>$('#cin').focus(),50)}
 else if(h){const t=document.getElementById(h);if(t&&home.contains(t))requestAnimationFrame(()=>{t.scrollIntoView({block:'start'});
  if(h==='projects'&&lastCase){if(cat!=='All'){cat='All';renderGrid()}const c=document.querySelector(`#grid [data-go="${lastCase}"]`);if(c){c.scrollIntoView({block:'center'});c.classList.add('flash');setTimeout(()=>c.classList.remove('flash'),1600)}lastCase=null}})}}
addEventListener('hashchange',show);

/* ---------- search palette ---------- */
const ov=$('#ov'),pIn=$('#pIn'),pList=$('#pList');let sel=0,cur=[];
const go=h=>()=>{location.hash=h};
const cmds=[{t:'Ask my AI',h:'Rakshith AI',f:go('chat')},...P.map(p=>({t:p.name,h:'Project · '+p.stack.slice(0,2).join(', '),f:go('project-'+p.id)})),
 {t:'Experience',h:'Section',f:go('experience')},{t:'About',h:'Section',f:go('about')},{t:'One-page CV',h:'CV',f:go('cv')},
 {t:'Replay the last test run',h:'Quality',f:()=>{location.hash='quality';setTimeout(()=>$('#runT').click(),200)}},{t:'Contact',h:'Section',f:go('contact')},
 {t:'Arcade: all games',h:'Section',f:go('arcade')},{t:'Bug Hunt 2.0',h:'Game',f:go('arcade-bughunt')},{t:'Spot the Bug',h:'Game',f:go('arcade-spotbug')},{t:'Deploy Runner',h:'Game',f:go('arcade-runner')},{t:'SQL Golf',h:'Game',f:go('arcade-sqlgolf')},{t:'Merge Conflict',h:'Game',f:go('arcade-merge')},{t:'API Tetris',h:'Game',f:go('arcade-apitetris')},{t:'Regex Hunter',h:'Game',f:go('arcade-regex')},{t:'Memory Leak',h:'Game',f:go('arcade-memleak')},{t:'Switch light or dark mode',h:'Theme',f:()=>$('#theme').click()},{t:'Switch language',h:'EN / DE',f:()=>$('#lang').click()},{t:'Impressum',h:'Legal',f:go('impressum')},{t:'Datenschutz',h:'Legal',f:go('datenschutz')},...['cobalt','forest','plum','ink'].map(id=>({t:'Colour theme: '+id[0].toUpperCase()+id.slice(1),h:'Theme',f:()=>window.RSTheme&&RSTheme.set(id)}))];
function renderP(){const q=pIn.value.trim().toLowerCase();cur=cmds.filter(c=>(c.t+' '+c.h).toLowerCase().includes(q));
 if(q){const v=pIn.value.trim();cur.push({t:'Ask my AI: '+v,h:'Rakshith AI',f:()=>{location.hash='chat';setTimeout(()=>send(v),80)}})}
 if(sel>=cur.length)sel=0;pList.innerHTML=cur.map((c,i)=>`<li role="option" aria-selected="${i===sel}" data-i="${i}"><span>${esc(c.t)}</span><span>${esc(c.h)}</span></li>`).join('')}
function openP(){ov.classList.add('on');pIn.value='';sel=0;renderP();pIn.focus()}
function closeP(){ov.classList.remove('on')}
function runP(i){const c=cur[i];if(!c)return;closeP();c.f()}
$('#kOpen').addEventListener('click',openP);
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();ov.classList.contains('on')?closeP():openP()}else if(e.key==='Escape')closeP()});
pIn.addEventListener('input',()=>{sel=0;renderP()});
pIn.addEventListener('keydown',e=>{if(!cur.length)return;if(e.key==='ArrowDown'){e.preventDefault();sel=(sel+1)%cur.length;renderP()}else if(e.key==='ArrowUp'){e.preventDefault();sel=(sel-1+cur.length)%cur.length;renderP()}else if(e.key==='Enter'){e.preventDefault();runP(sel)}});
pList.addEventListener('click',e=>{const li=e.target.closest('li');if(li)runP(+li.dataset.i)});
ov.addEventListener('click',e=>{if(e.target===ov)closeP()});

/* ---------- language ---------- */
const D={en:{},de:{nA:'Über mich',nE:'Erfahrung',nP:'Projekte',nQ:'Qualität',nC:'Kontakt',nS:'Suche',nI:'Mit meiner KI chatten',st:'Offen für Full-Stack- und KI-Rollen in Deutschland',h1a:'Full-Stack-Entwickler für',h1b:'Web, Mobile und KI-Produkte.',lead:'Ich bin Rakshith. 3,5 Jahre Produktionssoftware mit Java und TypeScript, aktuell KI-gestützte Testautomatisierung bei LabThunder neben meinem M.Sc. in Magdeburg.',c1:'Meine KI fragen',c2:'Lebenslauf ansehen',aT:'Über mich',eT:'Erfahrung',pT:'Projekte',sT:'Skills und wo ich sie eingesetzt habe',qT:'Diese Seite wird wie ein Produkt getestet',rT:'Letzten Testlauf abspielen',iT:'Überspringen Sie das erste Screening'}};
document.querySelectorAll('[data-i18n]').forEach(e=>D.en[e.dataset.i18n]=e.textContent);
let lang='en';
$('#lang').addEventListener('click',()=>{lang=lang==='en'?'de':'en';root.lang=lang;$('#lang').textContent=lang==='en'?'DE':'EN';document.querySelectorAll('[data-i18n]').forEach(e=>{const v=D[lang][e.dataset.i18n];if(v)e.textContent=v})});

/* viewer theme changes */
const themeMO=new MutationObserver(()=>{themeIcon();readCol();renderGrid()});themeMO.observe(root,{attributes:true,attributeFilter:['data-theme','data-scheme']});
readCol();renderGrid();show();
}
