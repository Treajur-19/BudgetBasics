/* Shared site behaviour: clock, theme, gallery, ticker, search, forms. */

function initClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleString('en-NG', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }
  tick();
  setInterval(tick, 1000);
}

function initVisitorCounter() {
  const KEY = 'budgetbasics_visits';
  try {
    let count = parseInt(localStorage.getItem(KEY) || '0', 10);
    count += 1;
    localStorage.setItem(KEY, String(count));
    document.getElementById('visitor-count').textContent = count.toLocaleString('en-NG');
  } catch (e) {
    document.getElementById('visitor-count').textContent = '1';
  }
}

function initTheme() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const KEY = 'budgetbasics_theme';

  function apply(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    if (persist) {
      try { localStorage.setItem(KEY, theme); } catch (e) {}
    }
  }

  let current = document.documentElement.getAttribute('data-theme') || 'light';
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'dark' || saved === 'light') current = saved;
  } catch (e) {}
  apply(current, false);

  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next, true);
    btn.classList.toggle('flip');
  });
}

async function initQuickFact() {
  const data = await DataStore.loadContent();
  const tips = data.savingsTips || [];
  const el = document.getElementById('quick-fact');
  if (tips.length && el) {
    el.textContent = tips[Math.floor(Math.random() * tips.length)];
  }
}

async function initMistakesAccordion() {
  const data = await DataStore.loadContent();
  const container = document.getElementById('mistakes-accordion');
  if (!container) return;
  const mistakes = data.moneyMistakes || [];

  mistakes.forEach((m, i) => {
    const item = document.createElement('div');
    item.className = 'accordion-item';
    const num = String(i + 1).padStart(2, '0');
    item.innerHTML =
      '<button type="button" class="accordion-trigger" aria-expanded="false">' +
        '<span class="acc-num" aria-hidden="true">' + num + '</span>' +
        '<span class="acc-title">' + m.title + '</span>' +
        '<span class="accordion-icon" aria-hidden="true">+</span>' +
      '</button>' +
      '<div class="accordion-panel"><div class="accordion-inner">' +
        '<p><strong>Scenario:</strong> ' + m.scenario + '</p>' +
        '<p><strong>Fix:</strong> ' + m.fix + '</p>' +
      '</div></div>';
    container.appendChild(item);
  });

  container.addEventListener('click', (e) => {
    const trigger = e.target.closest('.accordion-trigger');
    if (!trigger) return;
    const item = trigger.closest('.accordion-item');
    const isOpen = item.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });
}

function initGallery() {
  const items = [
    {
      topic: 'needs-wants', badge: 'Needs vs Wants',
      title: 'Needs vs Wants decision guide',
      src: 'img/infographic-needs-wants.png',
      alt: 'Infographic flowchart asking "Is it essential right now?" with Yes leading to Needs such as shelter, food, transportation and education, and No leading to Wants such as entertainment, fashion, gaming and accessories',
      caption: 'One question that settles almost every purchase debate.'
    },
    {
      topic: '503020', badge: '50-30-20 split',
      title: 'The 50-30-20 split',
      src: 'img/infographic-503020.png',
      alt: 'Donut chart infographic showing 50 percent for needs like rent, food and transport, 30 percent for wants like fun, dining and style, and 20 percent for savings, with a sample of 60,000 naira split into 30,000, 18,000 and 12,000',
      caption: 'See the classic split on a ₦60,000 sample income.'
    },
    {
      topic: 'cycle', badge: 'Budget cycle',
      title: 'Monthly budget cycle',
      src: 'img/infographic-budget-cycle.png',
      alt: 'Circular four-step infographic: plan by splitting income into needs, wants and savings; track by logging every expense; review with a weekly check-in; adjust and save by moving leftover money to goals',
      caption: 'Plan, track, review, adjust. Repeat monthly.'
    },
    {
      topic: 'saving', badge: 'Saving challenge',
      title: '30-day savings challenge',
      src: 'img/infographic-savings-challenge.png',
      alt: 'Thirty-day calendar infographic with daily savings amounts growing from 100 naira on day one toward larger amounts each day, ending with a finish-strong banner',
      caption: 'Small daily amounts that snowball by day 30.'
    }
  ];

  const grid = document.getElementById('gallery-grid');
  const filter = document.getElementById('gallery-filter');
  const count = document.getElementById('gallery-count');
  if (!grid || !filter) return;

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCap');
  const lightboxClose = document.getElementById('lightboxClose');
  let lightboxTrigger = null;

  function openLightbox(item, trigger) {
    lightboxTrigger = trigger || null;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    const fig = lightboxImg.closest('.lightbox-figure');
    fig.classList.remove('is-loaded');
    fig.classList.add('is-loading');
    lightboxImg.onload = () => { fig.classList.remove('is-loading'); fig.classList.add('is-loaded'); };
    lightboxImg.onerror = lightboxImg.onload;
    lightboxCap.textContent = item.title + ': ' + item.caption;
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    lightboxImg.src = '';
    if (lightboxTrigger && document.contains(lightboxTrigger)) {
      lightboxTrigger.focus({ preventScroll: true });
    }
  }

  function render() {
    const value = filter.value;
    const visible = items.filter((it) => value === 'all' || it.topic === value);
    grid.innerHTML = '';
    visible.forEach((it) => {
      const card = document.createElement('article');
      card.className = 'g-card reveal in';
      card.innerHTML =
        '<div class="g-media is-loading">' +
          '<img src="' + it.src + '" alt="' + it.alt + '" loading="lazy" width="720" height="1290">' +
          '<span class="g-badge">' + it.badge + '</span>' +
          '<button type="button" class="g-zoom" aria-label="View ' + it.title + ' at full size">' +
            '<svg class="ic" aria-hidden="true"><use href="#i-eye"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="g-body"><h2>' + it.title + '</h2><p class="hint">' + it.caption + '</p></div>';
      card.querySelector('.g-zoom').addEventListener('click', (e) => openLightbox(it, e.currentTarget));
      const media = card.querySelector('.g-media');
      const art = media.querySelector('img');
      const reveal = () => { media.classList.remove('is-loading'); media.classList.add('is-loaded'); };
      if (art.complete && art.naturalWidth > 0) { reveal(); }
      else {
        art.addEventListener('load', reveal, { once: true });
        art.addEventListener('error', reveal, { once: true });
      }
      grid.appendChild(card);
    });
    if (count) {
      count.textContent = visible.length === 1 ? 'Showing 1 infographic' : 'Showing ' + visible.length + ' infographics';
    }
  }

  filter.addEventListener('change', render);

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.querySelector('[data-lightbox-close]').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
  lightbox.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    lightboxClose.focus();
  });

  render();
}

async function initTicker() {
  const track = document.getElementById('tipsTicker');
  if (!track) return;
  const data = await DataStore.loadContent();
  const tips = data.savingsTips || [];
  if (!tips.length) { track.textContent = 'Track your spending, small habits add up.'; return; }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    track.innerHTML = '<span>' + tips[0] + '</span>';
    return;
  }

  let index = 0;
  function show() {
    track.innerHTML = '<span>' + tips[index] + '</span>';
    index = (index + 1) % tips.length;
  }
  show();
  setInterval(() => {
    track.classList.add('swap');
    setTimeout(() => { show(); track.classList.remove('swap'); }, 320);
  }, 5000);
}

async function initSearch() {
  const input = document.getElementById('siteSearch');
  const resultsBox = document.getElementById('searchResults');
  if (!input || !resultsBox) return;
  const data = await DataStore.loadContent();

  const basicsTopics = [
    { label: 'Income', hint: 'Budgeting Basics' },
    { label: 'Fixed expenses', hint: 'Budgeting Basics' },
    { label: 'Variable expenses', hint: 'Budgeting Basics' },
    { label: 'Needs', hint: 'Budgeting Basics' },
    { label: 'Wants', hint: 'Budgeting Basics' },
    { label: 'Savings', hint: 'Budgeting Basics' }
  ];

  const index = [
    ...basicsTopics.map((t) => ({ type: t.hint, label: t.label, target: '#basics' })),
    { type: 'Module', label: 'Savings goals', target: '#savings-goals' },
    ...(data.needsVsWants || []).map((i) => ({ type: 'Needs vs Wants', label: i.item, target: '#needs-wants' })),
    ...(data.moneyMistakes || []).map((m) => ({ type: 'Money Mistake', label: m.title, target: '#money-mistakes' })),
    ...(data.savingsTips || []).map((t) => ({ type: 'Savings Tip', label: t, target: '#savings-goals' }))
  ];

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    if (!q) { resultsBox.hidden = true; resultsBox.innerHTML = ''; return; }

    const matches = index.filter((entry) => entry.label.toLowerCase().includes(q)).slice(0, 8);

    if (matches.length === 0) {
      resultsBox.innerHTML = '<div class="search-empty">No matching content found.</div>';
    } else {
      resultsBox.innerHTML = matches.map((m) =>
        '<a href="' + m.target + '"><span class="result-type">' + escapeHtml(m.type) + '</span>' + escapeHtml(m.label) + '</a>'
      ).join('');
    }
    resultsBox.hidden = false;
    
  }

  input.addEventListener('input', () => renderResults(input.value));
  input.addEventListener('focus', () => { if (input.value) renderResults(input.value); });

  resultsBox.addEventListener('click', () => {
    resultsBox.hidden = true;
    input.value = '';
    
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) {
      resultsBox.hidden = true;
      
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { resultsBox.hidden = true; input.blur(); }
  });
}

function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  if (!form) return;
  const confirmation = document.getElementById('feedback-confirmation');

  function validateField(input) {
    const field = input.closest('.field');
    const valid = input.checkValidity();
    if (field) field.classList.toggle('has-error', !valid);
    return valid;
  }

  form.querySelectorAll('input, select, textarea').forEach((input) => {
    input.addEventListener('input', () => {
      const field = input.closest('.field');
      if (field && input.checkValidity()) field.classList.remove('has-error');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = form.querySelectorAll('input, select, textarea');
    let allValid = true;
    let firstInvalid = null;
    inputs.forEach((input) => {
      if (!validateField(input)) { allValid = false; if (!firstInvalid) firstInvalid = input; }
    });

    if (allValid) {
      confirmation.style.display = 'flex';
      form.reset();
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      confirmation.style.display = 'none';
      if (firstInvalid) firstInvalid.focus();
    }
  });
}

function initReveal() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  function observeAll() {
    document.querySelectorAll('.page-view.is-active .reveal:not(.in), .site-footer .reveal:not(.in)').forEach((el) => io.observe(el));
  }
  observeAll();
  document.addEventListener('route:changed', observeAll);
}

function initShowScrollbars() {
  function pulse(el) {
    el.classList.add('is-scrolling');
    clearTimeout(el._bbScrollT);
    el._bbScrollT = setTimeout(() => el.classList.remove('is-scrolling'), 900);
  }
  window.addEventListener('scroll', () => pulse(document.documentElement), { passive: true });
  document.querySelectorAll('.chatbot-messages, .search-results, .main-nav, .table-scroll').forEach((el) => {
    el.addEventListener('scroll', () => pulse(el), { passive: true });
  });
}

function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initVisitorCounter();
  initTheme();
  initQuickFact();
  initMistakesAccordion();
  initGallery();
  initFeedbackForm();
  initTicker();
  initSearch();
  initYear();

  Router.init();
  Calculators.init();
  Chatbot.init();

  initReveal();
  initShowScrollbars();
});

