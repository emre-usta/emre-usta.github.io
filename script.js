(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const IDENTITY_KEY = 'pm-identity';
  const LANG_KEY = 'pm-lang';

  let content = null;
  let identity = localStorage.getItem(IDENTITY_KEY) === 'backend' ? 'backend' : 'game';
  let lang = localStorage.getItem(LANG_KEY) || (navigator.language && navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en');
  if (lang !== 'tr' && lang !== 'en') lang = 'en';

  // t({tr,en}) -> current-language string. Plain strings pass through untouched.
  const t = (field) => {
    if (field == null) return '';
    if (typeof field === 'string') return field;
    return field[lang] != null ? field[lang] : (field.en || field.tr || '');
  };

  /* ---------------- static chrome (nav, switches, labels) ---------------- */

  function renderChrome() {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-mode', identity);

    const ui = content.ui;

    const nav = $('siteNav');
    nav.innerHTML = '';
    [
      ['#projects', ui.nav.projects],
      ['#experience', ui.nav.experience],
      ['#skills', ui.nav.skills],
      ['#contact', ui.nav.contact]
    ].forEach(([href, label]) => {
      const a = el('a', null, t(label));
      a.href = href;
      nav.appendChild(a);
    });

    document.querySelectorAll('#langSwitch button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    const modeSwitch = $('modeSwitch');
    modeSwitch.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.textContent = ui.modeSwitch[btn.dataset.identity];
      btn.classList.toggle('active', btn.dataset.identity === identity);
    });

    $('projectsTitle').textContent = t(ui.sections.projectsTitle);
    $('projectsTag').textContent = t(ui.sections.projectsTag);
    $('experienceTitle').textContent = t(ui.sections.experienceTitle);
    $('skillsTitle').textContent = t(ui.sections.skillsTitle);
    $('featCardBackLabel').textContent = t(ui.cardBackLabel);
    $('logoBadge').textContent = t(ui.liveBadge);

    $('contactTitle').textContent = t(ui.contact.title);
    $('contactSub').textContent = t(ui.contact.sub);
    $('contactEmailLabel').textContent = t(ui.contact.emailBtn);
    $('contactGithubLabel').textContent = t(ui.contact.githubBtn);

    $('footerText').textContent = t(ui.footer);
  }

  /* ---------------- hero ---------------- */

  function renderStats(container, stats) {
    container.innerHTML = '';
    stats.forEach((s) => {
      const item = el('div', 'back-stat');
      item.appendChild(el('div', 'back-stat-value font-pixel', s.value));
      item.appendChild(el('div', 'back-stat-label', t(s.label)));
      container.appendChild(item);
    });
  }

  function renderHeroStatsRow(stats) {
    const wrap = $('heroStats');
    wrap.innerHTML = '';
    stats.forEach((s) => {
      const item = el('div');
      item.appendChild(el('div', 'stat-value font-pixel', s.value));
      item.appendChild(el('div', 'stat-label font-mono', t(s.label)));
      wrap.appendChild(item);
    });
  }

  function renderHero() {
    const face = content.hero[identity];
    const titleEl = $('heroTitle');
    const bodyEl = $('heroBody');

    titleEl.classList.add('hero-fading');
    bodyEl.classList.add('hero-fading');

    window.setTimeout(() => {
      titleEl.textContent = t(face.title);
      bodyEl.textContent = t(face.body);
      titleEl.classList.remove('hero-fading');
      bodyEl.classList.remove('hero-fading');
    }, 120);

    renderHeroStatsRow(face.stats);

    const showGame = identity === 'game';
    const faceGame = $('faceGame');
    const faceBackend = $('faceBackend');
    faceGame.hidden = !showGame;
    faceBackend.hidden = showGame;
    // restart entrance animation on the newly-shown face
    const activeFace = showGame ? faceGame : faceBackend;
    activeFace.style.animation = 'none';
    void activeFace.offsetWidth;
    activeFace.style.animation = '';
  }

  function renderHeroStatic() {
    const h = content.hero;

    $('heroLogo').src = h.logo.src;
    $('heroLogo').alt = t(h.logo.alt);
    renderStats($('logoStats'), h.game.stats);

    $('backEyebrow').textContent = t(h.serviceCard.eyebrow);
    $('backTitle').textContent = t(h.serviceCard.title);
    $('backNote').textContent = t(h.serviceCard.note);
    renderStats($('backStats'), h.backend.stats);

    const backStack = $('backStack');
    backStack.innerHTML = '';
    h.serviceCard.stack.forEach((s) => {
      const span = el('span', null, t(s));
      if (s.style === 'highlight') span.classList.add('hl');
      else if (s.style === 'dashed') span.classList.add('dash');
      backStack.appendChild(span);
    });
  }

  /* ---------------- relevance dimming ---------------- */

  function applyRelevance() {
    document.querySelectorAll('[data-tag]').forEach((node) => {
      const tag = node.dataset.tag;
      const dim = tag !== 'both' && tag !== identity;
      node.classList.toggle('is-dim', dim);
    });
  }

  /* ---------------- projects ---------------- */

  function renderTags(container, tags, tagClass) {
    container.innerHTML = '';
    tags.forEach((tag) => container.appendChild(el('span', tagClass, tag)));
  }

  function renderFeatureList(container, features) {
    container.innerHTML = '';
    features.forEach((f) => container.appendChild(el('li', null, t(f))));
  }

  function renderProjects() {
    const p = content.projects;

    const f = p.featured;
    $('featuredWrap').dataset.tag = f.tag;
    $('featStatus').textContent = t(f.status);
    $('featName').textContent = f.name;
    $('featDesc').textContent = t(f.description);
    renderTags($('featTags'), f.tags, 'tag');
    $('featStatLine').textContent = t(f.statLine);
    $('featImgMain').src = f.images.main;
    $('featImgMain').alt = t(f.images.mainAlt);
    $('featImgSecondary').src = f.images.secondary;
    $('featImgSecondary').alt = t(f.images.secondaryAlt);
    $('featCardBackNote').textContent = t(f.cardBackNote);

    const playBtn = $('featPlayBtn');
    playBtn.href = f.googlePlay.url;
    playBtn.querySelector('.play-btn-inner').textContent = t(f.googlePlay.label);

    const bloxx = p.secondary.find((s) => s.id === 'citybloxx');
    if (bloxx) {
      $('bloxxWrap').dataset.tag = bloxx.tag;
      $('bloxxStatus').textContent = t(bloxx.status);
      $('bloxxName').textContent = bloxx.name;
      $('bloxxDesc').textContent = t(bloxx.description);
      renderFeatureList($('bloxxFeatures'), bloxx.features);
      renderTags($('bloxxTags'), bloxx.tags, 'tag-ghost');
    }

    const story = p.secondary.find((s) => s.id === 'storygame');
    if (story) {
      $('storyWrap').dataset.tag = story.tag;
      $('storyStatus').textContent = t(story.status);
      $('storyName').textContent = story.name;
      $('storyDesc').textContent = t(story.description);
      renderFeatureList($('storyFeatures'), story.features);
      renderTags($('storyTags'), story.tags, 'tag-ghost');

      const mock = $('storyDialogMock');
      mock.innerHTML = '';
      story.dialogMock.forEach((line) => {
        mock.appendChild(el('div', 'bubble bubble-' + line.style, t(line)));
      });
    }

    const compactGrid = $('compactGrid');
    compactGrid.innerHTML = '';
    const accents = ['magenta', 'gold'];
    p.compact.forEach((c, i) => {
      const card = el('article', 'compact-card ' + accents[i % accents.length]);
      card.dataset.tag = c.tag;
      card.appendChild(el('div', 'compact-kicker font-mono', t(c.kicker)));
      card.appendChild(el('h3', 'compact-title font-pixel', t(c.name)));
      card.appendChild(el('p', 'compact-desc', t(c.description)));
      card.appendChild(el('div', 'compact-stack font-mono', c.stack));
      compactGrid.appendChild(card);
    });
  }

  /* ---------------- experience ---------------- */

  function renderExperience() {
    const list = $('experienceList');
    list.innerHTML = '';
    content.experience.forEach((job) => {
      const row = el('div', 'experience-row');
      row.appendChild(el('div', 'experience-period font-mono', t(job.period)));
      const body = el('div', 'experience-body');
      body.appendChild(el('h3', 'experience-role font-pixel', t(job.role)));
      body.appendChild(el('div', 'experience-org font-mono', t(job.org)));
      body.appendChild(el('p', 'experience-desc', t(job.description)));
      row.appendChild(body);
      list.appendChild(row);
    });
  }

  /* ---------------- skills ---------------- */

  function renderSkills() {
    const grid = $('skillsGrid');
    grid.innerHTML = '';
    content.skills.categories.forEach((cat) => {
      const card = el('div', 'skill-card ' + cat.accent);
      card.dataset.tag = cat.tag;
      const inner = el('div', 'skill-card-inner');
      inner.appendChild(el('h3', 'skill-title font-pixel', t(cat.title)));
      const tags = el('div', 'skill-tags');
      cat.items.forEach((item) => tags.appendChild(el('span', 'skill-tag font-mono', item)));
      inner.appendChild(tags);
      card.appendChild(inner);
      grid.appendChild(card);
    });

    const edu = content.skills.education;
    const eduRow = $('educationRow');
    eduRow.innerHTML = '';
    eduRow.appendChild(el('div', 'education-degree font-pixel', t(edu.degree)));
    eduRow.appendChild(el('div', 'education-school font-mono', t(edu.school)));
    eduRow.appendChild(el('div', 'education-gpa font-mono', edu.gpa));
  }

  /* ---------------- contact ---------------- */

  function renderContact() {
    const c = content.contact;
    const ui = content.ui.contact;

    $('contactEmailBtn').href = 'mailto:' + c.email;
    $('contactGithubBtn').href = c.github;

    const details = $('contactDetails');
    details.innerHTML = '';

    const row = (label, node) => {
      const d = el('div', 'contact-detail');
      d.appendChild(el('span', 'contact-detail-label font-mono', t(label)));
      d.appendChild(node);
      details.appendChild(d);
    };

    const emailLink = el('a', null, c.email);
    emailLink.href = 'mailto:' + c.email;
    row(ui.labels.email, emailLink);

    const phoneLink = el('a', null, c.phone);
    phoneLink.href = 'tel:' + c.phoneHref;
    row(ui.labels.phone, phoneLink);

    const linkedinLink = el('a', null, c.linkedinLabel);
    linkedinLink.href = c.linkedin;
    row(ui.labels.linkedin, linkedinLink);

    row(ui.labels.location, el('span', 'plain', t(c.location)));
  }

  /* ---------------- render-all ---------------- */

  function renderAll() {
    renderChrome();
    renderHero();
    renderProjects();
    renderExperience();
    renderSkills();
    renderContact();
    applyRelevance();
  }

  /* ---------------- interactions ---------------- */

  function setIdentity(next) {
    if (next === identity) return;
    identity = next;
    localStorage.setItem(IDENTITY_KEY, identity);
    renderAll();
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    localStorage.setItem(LANG_KEY, lang);
    renderAll();
  }

  function initSwitches() {
    $('modeSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('.mode-btn');
      if (btn) setIdentity(btn.dataset.identity);
    });
    $('langSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) setLang(btn.dataset.lang);
    });
  }

  function initTilt() {
    document.querySelectorAll('.featured-card, .secondary-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1400px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(-y * 3).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  function initCursorGlow() {
    const glow = $('cursorGlow');
    if (!glow) return;
    if (window.matchMedia('(hover: none)').matches) return;
    let raf = null;
    let px = 0;
    let py = 0;
    window.addEventListener('mousemove', (e) => {
      px = e.clientX;
      py = e.clientY;
      glow.style.opacity = '1';
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = null;
          glow.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        });
      }
    }, { passive: true });
  }

  function initParallax() {
    const scene = document.querySelector('.bloxx-scene');
    if (!scene) return;
    const layers = scene.querySelectorAll('[data-depth]');
    let raf = null;
    let mx = 0;
    let my = 0;

    scene.addEventListener('mousemove', (e) => {
      const r = scene.getBoundingClientRect();
      mx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      my = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = null;
          layers.forEach((layer) => {
            const d = parseFloat(layer.getAttribute('data-depth')) || 0;
            layer.style.transform = `translate3d(${(-mx * d).toFixed(2)}px, ${(-my * d * 0.45).toFixed(2)}px, 0)`;
          });
        });
      }
    }, { passive: true });

    scene.addEventListener('mouseleave', () => {
      layers.forEach((layer) => { layer.style.transform = ''; });
    });
  }

  /* ---------------- boot ---------------- */

  async function init() {
    const res = await fetch('content.json');
    content = await res.json();

    renderHeroStatic();
    renderAll();

    $('footerYear').textContent = new Date().getFullYear();

    initSwitches();
    initTilt();
    initCursorGlow();
    initParallax();
  }

  init();
})();
