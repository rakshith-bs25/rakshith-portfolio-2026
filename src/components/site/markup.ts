// Homepage markup (ported from the prototype). site.js and arcade.js attach behaviour to these ids.
export const MARKUP = `
<span id="probe" style="color:var(--acc);display:none"></span><span id="probe2" style="color:var(--acc2);display:none"></span>


<nav class="nav"><div class="wrap">
  <a class="logo" href="#"><i>R</i>Rakshith</a>
  <a class="l" href="#about" data-i18n="nA">About</a>
  <a class="l" href="#experience" data-i18n="nE">Experience</a>
  <a class="l" href="#projects" data-i18n="nP">Projects</a>
  <a class="l" href="#quality" data-i18n="nQ">Quality</a>
  <a class="l" href="#arcade">Arcade</a>
  <a class="l" href="#contact" data-i18n="nC">Contact</a>
  <button class="btn" id="kOpen" aria-label="Search"><span class="t" data-i18n="nS">Search</span><span class="kbd">⌘K</span></button>
  <button class="btn ico" id="theme" aria-label="Switch light or dark mode"></button>
  <button class="btn ico" id="lang" aria-label="Switch language">DE</button>
  <a class="btn pri" href="#chat" data-i18n="nI">Chat with my AI</a>
</div></nav>

<main id="home">

<section class="band herob"><canvas id="net" aria-hidden="true"></canvas><div class="wrap hero">
  <div>
    <span class="status" data-i18n="st">Open to full-stack and AI roles in Germany</span>
    <h1><span data-i18n="h1a">Full-stack engineer building</span> <span class="gr" data-i18n="h1b">web, mobile and AI products.</span></h1>
    <p class="lead" data-i18n="lead">I'm Rakshith. 3.5 years shipping production software in Java and TypeScript, now building AI-driven test automation at LabThunder while finishing my M.Sc. in Magdeburg.</p>
    <div class="cta"><a class="btn pri" href="#chat" data-i18n="c1">Ask my AI anything</a><a class="btn" href="/Rakshith_CV.pdf" target="_blank" rel="noopener" data-i18n="c2">Download CV</a></div>
    <div class="facts"><div><b data-count="3.5" data-suf=" yrs">3.5 yrs</b><span>in production</span></div><div><b data-count="30" data-suf="+">30+</b><span>business clients served</span></div><div><b data-count="6" data-suf="">6</b><span>projects shipped or in progress</span></div></div>
  </div>
  <div class="me-card">
    <div class="ring"><div><img class="ava-img" src="/images/rakshith-circle.jpg" alt="Rakshith Shivananjegowda" width="640" height="640" fetchpriority="high"></div></div>
    <div class="me-meta"><b>Rakshith</b><span>Full-stack engineer</span><span class="loc"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Berlin, Germany</span></div>
  </div>
</div></section>


<div class="marq" aria-label="Technologies"><div id="mq"></div></div>


<section class="band" id="about"><div class="wrap">
  <div class="sec-h"><h2 data-i18n="aT">About</h2></div>
  <div class="about">
    <div class="ab-intro">
      <p class="ab-lead">I build software end to end, from the database to the UI, and I make it smarter with AI.</p>
      <p>I started as a full-stack Java developer in India, shipping features for a platform used every day by more than 30 business clients. In 2025 I moved to Germany for my master's, and today I build AI-driven test automation at LabThunder. Next, I want a full-stack role where AI is part of the product, not a demo on the side.</p>
    </div>
    <div class="kv">
      <div><span>Based in</span><span>Berlin, Germany</span></div>
      <div><span>Looking for</span><span>Full-stack or AI engineering roles</span></div>
      <div><span>Work style</span><span>On-site, hybrid or remote</span></div>
      <div><span>Languages</span><span>English, German (learning), Kannada</span></div>
      <div><span>Core stack</span><span>TypeScript, React, Node.js, Java, Spring Boot, Python, PostgreSQL</span></div>
    </div>
  </div>
  <div class="ab-cards">
    <div class="ab-c"><span class="ab-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg></span><h3>Full-stack delivery</h3><p>3.5 years shipping production features in Java, Spring Boot, React and TypeScript, from schema to screen.</p></div>
    <div class="ab-c"><span class="ab-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/></svg></span><h3>AI that's actually useful</h3><p>LLM features people use: plain-English questions to SQL, data extraction from documents, test agents.</p></div>
    <div class="ab-c"><span class="ab-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><h3>Quality built in</h3><p>As an SDET I test what I build: Playwright, CI pipelines, and tests generated straight from tickets.</p></div>
  </div>
  <ol class="journey" aria-label="Career journey">
    <li><span class="j-when">India</span><b>Infopine</b><span>Full-stack Java developer, 3.5 years</span></li>
    <li><span class="j-when">2025</span><b>Moved to Germany</b><span>M.Sc. Digital Engineering, OVGU</span></li>
    <li><span class="j-when">2026</span><b>LabThunder</b><span>SDET + TypeScript engineer</span></li>
    <li class="next"><span class="j-when">Next</span><b>Your team?</b><span>Full-stack + AI role</span></li>
  </ol>
</div></section>


<section class="band" id="experience" style="background:var(--soft)"><div class="wrap">
  <div class="sec-h"><h2 data-i18n="eT">Experience</h2><a class="btn" href="#cv">One-page CV</a></div>
  <div class="xp" id="xp"></div>
</div></section>


<section class="band" id="projects"><div class="wrap">
  <div class="sec-h"><div><h2 data-i18n="pT">Projects</h2><p>Click a project for the case study, or ask my AI about it.</p></div><div class="filters" id="filt"></div></div>
  <div class="grid" id="grid"></div>
</div></section>


<section class="band" style="background:var(--soft)"><div class="wrap">
  <div class="sec-h"><h2 data-i18n="sT">Skills, with where I used them</h2></div>
  <div class="skills" id="skills"></div>
</div></section>


<section class="band" id="quality"><div class="wrap">
  <div class="sec-h"><div><h2 data-i18n="qT">This site is tested like a product</h2><p>I work as an SDET, so this portfolio ships with its own Playwright suite and Lighthouse checks on every deploy.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-bh>Play Bug Hunt</button><button class="btn pri" id="runT" data-i18n="rT">Run the test suite</button></div></div>
  <div class="q"><div class="gauges" id="gauges"></div><div class="term" id="term" aria-live="polite"><span class="dim">$ npx playwright test</span><br><span class="dim">Press "Run the test suite" to start.</span></div></div>
  <p class="small">Scores are targets for the real build.</p>
</div></section>


<section class="band" id="arcade" style="background:var(--soft)"><div class="wrap" id="arcRoot"></div></section>

<section class="ctaband" style="padding-top:clamp(48px,7vw,100px)"><div class="ctain">
  <div><h2 data-i18n="iT">Skip the first screening call</h2><p>Ask my AI anything about my experience, paste a job ad to check the fit, or get a summary for your hiring manager.</p></div>
  <a class="btn" href="#chat">Open the chat</a>
</div></section>
<footer class="band" id="contact" style="padding-block:40px"><div class="wrap">
  <div><b style="font-size:20px">Rakshith Shivananjegowda</b><p class="small" style="margin:6px 0 0">Full-stack engineer · Berlin, Germany</p></div>
  <ul><li><a href="mailto:rakshith.bs25@gmail.com">rakshith.bs25@gmail.com</a></li><li><a href="https://linkedin.com/in/rakshithgowdaa">LinkedIn</a></li><li><a href="https://github.com/rakshith-bs25">GitHub</a></li><li><a href="/Rakshith_CV.pdf" target="_blank" rel="noopener">CV (PDF)</a></li><li><a href="#cv">CV</a></li><li><a href="#" data-bh>Play Bug Hunt</a></li><li><a href="#arcade">Arcade</a></li></ul>
  <p class="small" style="flex-basis:100%;margin:0">Redesign in progress. Some text is still draft content.</p>
</div></footer>
</main>


<section class="view band" id="caseV"><div class="cs" id="csBody"></div></section>
<section class="view band" id="cvV"><div class="cv">
  <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><a class="btn" href="#">Back</a><span style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn pri" href="/Rakshith_CV.pdf" target="_blank" rel="noopener">Download PDF</a><button class="btn" id="cvCopy">Copy as text</button></span></div>
  <h1 style="margin-top:20px">Rakshith Shivananjegowda</h1>
  <p style="margin:6px 0 0">Full-stack engineer · Berlin, Germany · rakshith.bs25@gmail.com</p>
  <h3>Summary</h3><p>Full-stack engineer with 3.5 years of production experience in Java and TypeScript. Builds web products, AI features and test automation.</p>
  <h3>Experience</h3><ul id="cvXp"></ul>
  <h3>Projects</h3><ul id="cvPr"></ul>
  <h3>Education</h3><p>M.Sc. Digital Engineering, Otto-von-Guericke-Universität Magdeburg, 2025 – present</p>
  <h3>Skills</h3><p>TypeScript, React, Next.js, Node.js, Java, Spring Boot, Python, FastAPI, PostgreSQL, Docker, CI/CD, Playwright, LLM / RAG</p>
  <p class="small" style="margin-top:20px">Sample content.</p>
</div></section>


<section id="chatV" aria-label="Chat with Rakshith's AI">
  <aside class="cside" id="cside">
    <div class="top"><a class="brand" href="#"><span class="av"><img src="/images/rakshith-avatar.jpg" alt=""></span>Ask Rakshith</a></div>
    <button class="btn newc" id="newC"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>New chat</button>
    <div class="hist" id="hist"></div>
    <div class="foot"><a class="btn" href="#cv">One-page CV</a><a class="btn" href="#">Back to portfolio</a></div>
  </aside>
  <div class="ov2" id="ov2"></div>
  <div class="cmain">
    <div class="cbar"><button class="btn ico" id="sideT" aria-label="Show chats"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><b>Rakshith's AI</b><button class="btn ico" id="themeC" aria-label="Switch light or dark mode"></button><a class="btn" href="#">Close</a></div>
    <div class="cscroll" id="cscroll"><div class="thread" id="thread"></div></div>
    <div class="composer">
      <form class="cbox" id="cform">
        <textarea id="cin" rows="1" placeholder="Ask anything about Rakshith, or paste a job ad" aria-label="Message"></textarea>
        <div class="ctools">
          <button type="button" class="tb" id="jdB"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>Paste a job ad</button>
          <button type="button" class="tb" id="micC" aria-label="Voice input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
          <span class="sp"></span>
          <button class="send" id="sendC" aria-label="Send" disabled><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </div>
      </form>
      <p class="disc" id="disc">AI version of Rakshith. Answers come from his CV and projects and can be wrong. Prototype: answers are scripted.</p>
    </div>
  </div>
</section>


<div class="ov" id="ov" role="dialog" aria-modal="true" aria-label="Search"><div class="pal"><input id="pIn" placeholder="Search projects, sections, or ask a question…" aria-label="Search"><ul id="pList" role="listbox"></ul></div></div>
`;
