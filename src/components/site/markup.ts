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
  <div class="tp"><button class="btn ico tp-btn" id="tpBtn" aria-haspopup="true" aria-expanded="false" aria-controls="tpPop" aria-label="Colour theme"><span class="tp-dot" aria-hidden="true"></span></button><div class="tp-pop" id="tpPop" hidden></div></div>
  <button class="btn ico" id="theme" aria-label="Switch light or dark mode"></button>
  <button class="btn ico" id="lang" aria-label="Switch language">DE</button>
  <a class="btn pri" href="#chat" data-i18n="c1">Ask my AI</a>
</div></nav>

<main id="home">

<section class="band herob"><canvas id="net" aria-hidden="true"></canvas><div class="wrap hero">
  <div>
    <span class="status" data-i18n="st">Open to full-stack and AI roles in Germany</span>
    <h1><span data-i18n="h1a">Full-stack engineer building</span> <span class="gr" data-i18n="h1b">web, mobile and AI products.</span></h1>
    <p class="lead" data-i18n="lead">I'm Rakshith. 3.5 years shipping production software in Java and TypeScript, now building AI-driven test automation at LabThunder while finishing my M.Sc. in Magdeburg.</p>
    <div class="cta"><a class="btn pri" href="#chat" data-i18n="c1">Ask my AI</a><a class="btn" href="/Rakshith_CV.pdf" target="_blank" rel="noopener" data-i18n="c2">Download CV</a></div>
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


<section class="band" id="skillsec" style="background:var(--soft)"><div class="wrap">
  <div class="sec-h"><h2 data-i18n="sT">Skills, with where I used them</h2></div>
  <div class="skills" id="skills"></div>
</div></section>


<section class="band" id="quality"><div class="wrap">
  <div class="sec-h"><div><h2 data-i18n="qT">This site is tested like a product</h2><p>I work as an SDET, so this site has its own Playwright tests and Lighthouse checks. They run against the live site after every deploy, and everything below comes from the latest run.</p></div><div class="q-acts"><button class="btn" data-bh>Play Bug Hunt</button><button class="btn pri" id="runT" data-i18n="rT">Replay the last run</button></div></div>
  <div class="q-sum" id="qSum" aria-live="polite"><span class="dim">Loading the latest results…</span></div>
  <div class="q">
    <div class="q-left">
      <div class="q-seg" role="tablist" aria-label="Lighthouse device"><button type="button" role="tab" aria-selected="true" data-ff="mobile">Mobile</button><button type="button" role="tab" aria-selected="false" data-ff="desktop">Desktop</button></div>
      <div class="gauges" id="gauges"></div>
      <dl class="q-metrics" id="qMet"></dl>
    </div>
    <div class="term" id="term" tabindex="0" aria-label="Test results"></div>
  </div>
</div></section>


<section class="band" id="arcade" style="background:var(--soft)"><div class="wrap" id="arcRoot"></div></section>

<section class="ctaband" style="padding-top:clamp(48px,7vw,100px)"><div class="ctain">
  <div><h2 data-i18n="iT">Skip the first screening call</h2><p>Ask my AI anything about my experience, paste a job ad to check the fit, or get a summary for your hiring manager.</p></div>
  <a class="btn" href="#chat" data-i18n="c1">Ask my AI</a>
</div></section>
<footer class="band" id="contact"><div class="wrap ft">
  <div class="ft-top">
    <div class="ft-id">
      <a class="logo" href="#"><i>R</i>Rakshith</a>
      <p class="ft-tag">Full-stack engineer building web, mobile and AI products. Based in Berlin, open to roles across Germany.</p>
      <div class="ft-mail"><a href="mailto:rakshith.bs25@gmail.com">rakshith.bs25@gmail.com</a><button type="button" class="ft-copy" data-copy="rakshith.bs25@gmail.com"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><span>Copy</span></button></div>
    </div>
    <nav class="ft-cols" aria-label="Footer">
      <div><h3>Explore</h3><ul><li><a href="#about">About</a></li><li><a href="#experience">Experience</a></li><li><a href="#projects">Projects</a></li><li><a href="#quality">Quality</a></li><li><a href="#arcade">Arcade</a></li></ul></div>
      <div><h3>Connect</h3><ul class="ft-social"><li><a href="https://linkedin.com/in/rakshithgowdaa" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z"/></svg>LinkedIn</a></li><li><a href="https://github.com/rakshith-bs25" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>GitHub</a></li><li><a href="mailto:rakshith.bs25@gmail.com"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>Email</a></li></ul></div>
      <div><h3>More</h3><ul><li><a href="#chat">Ask my AI</a></li><li><a href="#cv">One-page CV</a></li><li><a href="#" data-bh>Play Bug Hunt</a></li><li><button type="button" class="ft-link" data-search>Search <kbd>⌘K</kbd></button></li></ul></div>
    </nav>
  </div>
  <div class="ft-bot">
    <p class="ft-legal"><span>© <span data-year>2026</span> Rakshith Shivananjegowda</span><span aria-hidden="true">·</span><a href="#impressum">Impressum</a><span aria-hidden="true">·</span><a href="#datenschutz">Datenschutz</a></p>
    <p class="ft-built">Built with Next.js, hosted on Vercel, tested with Playwright</p>
    <button type="button" class="ft-up" data-top><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span>Back to top</span></button>
  </div>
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



<section class="view band" id="impV"><div class="cv legal">
  <a class="btn" href="#">Back</a>
  <h1>Impressum</h1>
  <p>Angaben gemäß § 5 DDG</p>
  <h3>Verantwortlich</h3>
  <p>Rakshith Shivananjegowda<br>Johann-Gottlob-Nathusius-Ring 8<br>39106 Magdeburg<br>Deutschland</p>
  <h3>Kontakt</h3>
  <p>E-Mail: <a href="mailto:rakshith.bs25@gmail.com">rakshith.bs25@gmail.com</a></p>
  <h3>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h3>
  <p>Rakshith Shivananjegowda, Anschrift wie oben</p>
</div></section>
<section class="view band" id="dsV"><div class="cv legal">
  <a class="btn" href="#">Back</a>
  <p class="draft">Draft. Check this against what the live site really does, ideally with a German privacy generator or a lawyer.</p>
  <h1>Datenschutzerklärung</h1>
  <h3>1. Verantwortlicher</h3>
  <p>Rakshith Shivananjegowda, Anschrift siehe <a href="#impressum">Impressum</a>, <a href="mailto:rakshith.bs25@gmail.com">rakshith.bs25@gmail.com</a></p>
  <h3>2. Hosting</h3>
  <p>Diese Website wird bei Vercel Inc. gehostet. Beim Aufruf verarbeitet Vercel technisch notwendige Daten wie IP-Adresse, Datum und Uhrzeit sowie den aufgerufenen Pfad (Art. 6 Abs. 1 lit. f DSGVO).</p>
  <h3>3. Reichweitenmessung mit Vercel Web Analytics</h3>
  <p>Um zu verstehen, wie die Website genutzt wird, verwende ich Vercel Web Analytics. Es werden keine Cookies gesetzt und keine Nutzerprofile gebildet. Erfasst werden aufgerufene Seiten, die verweisende Website, Land, Gerätetyp, Betriebssystem und Browser. Besucher werden nur über einen täglich wechselnden, nicht umkehrbaren Hash erkannt (Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse an einer einfachen Reichweitenmessung).</p>
  <h3>4. Schriftarten</h3>
  <p>Die Schriftarten werden von dieser Website selbst ausgeliefert. Es findet keine Verbindung zu Google Fonts statt.</p>
  <h3>5. Speicherung im Browser</h3>
  <p>Die Website speichert Einstellungen nur lokal in Ihrem Browser: Farbschema, Hell- oder Dunkelmodus, Ihre Chats mit Rakshith AI und Ihre Spielstände. Diese Daten verlassen Ihr Gerät nicht. Sie können sie jederzeit in den Browsereinstellungen löschen.</p>
  <h3>6. Bestenliste der Spiele</h3>
  <p>Wenn Sie freiwillig einen Namen für die Bestenliste eingeben, werden Name und Punktzahl bei Upstash (Redis) gespeichert und öffentlich angezeigt. <mark>Speicherdauer und Löschung ergänzen.</mark></p>
  <h3>7. Kontakt per E-Mail</h3>
  <p>Wenn Sie mir schreiben, verwende ich Ihre Angaben nur, um Ihre Anfrage zu beantworten.</p>
  <h3>8. Ihre Rechte</h3>
  <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde.</p>
  <p class="small"><mark>Stand: Monat Jahr</mark></p>
</div></section>
<section id="chatV" aria-label="Rakshith AI">
  <aside class="cside" id="cside">
    <div class="top"><a class="brand" href="#"><span class="av"><img src="/images/rakshith-avatar.jpg" alt=""></span>Rakshith AI</a></div>
    <button class="btn newc" id="newC"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>New chat</button>
    <div class="hist" id="hist"></div>
    <div class="foot"><a class="btn" href="#cv">One-page CV</a><a class="btn" href="#">Back to portfolio</a></div>
  </aside>
  <div class="ov2" id="ov2"></div>
  <div class="cmain">
    <div class="cbar"><button class="btn ico" id="sideT" aria-label="Show chats"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><b>Rakshith AI</b><button class="btn ico" id="themeC" aria-label="Switch light or dark mode"></button><a class="btn" href="#">Close</a></div>
    <div class="cscroll" id="cscroll"><div class="thread" id="thread"></div></div>
    <div class="composer">
      <form class="cbox" id="cform">
        <textarea id="cin" rows="1" placeholder="Ask Rakshith AI, or paste a job ad" aria-label="Message"></textarea>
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
