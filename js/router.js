/* Hash routing, mobile drawer, back-to-top. */

const Router = (() => {
  const TITLES = {
    home: 'BudgetBasics · Learn to budget, the simple way',
    basics: 'Budgeting Basics · BudgetBasics',
    'needs-wants': 'Needs vs Wants · BudgetBasics',
    'split-503020': '50-30-20 Budget Rule · BudgetBasics',
    'savings-goals': 'Savings Goals · BudgetBasics',
    'expense-planner': 'Expense Planner · BudgetBasics',
    'money-mistakes': 'Common Money Mistakes · BudgetBasics',
    infographics: 'Infographics Gallery · BudgetBasics',
    about: 'About Us · BudgetBasics',
    contact: 'Feedback & Contact · BudgetBasics'
  };

  let views = [];
  let navLinks = [];
  let navToggle = null;
  let mainNav = null;
  let overlay = null;
  let lastFocused = null;
  let navTicket = 0;
  let scrollLockY = 0;

  function lockScroll() {
    scrollLockY = window.scrollY;
    document.body.style.top = (-scrollLockY) + 'px';
    document.body.classList.add('scroll-locked');
  }
  function unlockScroll() {
    if (!document.body.classList.contains('scroll-locked')) return;
    document.body.classList.remove('scroll-locked');
    document.body.style.top = '';
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, scrollLockY);
    root.style.scrollBehavior = prev;
  }

  function focusables() {
    return Array.from(mainNav.querySelectorAll('a[href], button:not([disabled]), input, select'))
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
  }

  function openDrawer() {
    lastFocused = document.activeElement;
    mainNav.classList.add('is-open');
    overlay.hidden = false;
    document.body.classList.add('nav-open');
    lockScroll();
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    const first = focusables()[0];
    if (first) first.focus({ preventScroll: true });
  }

  function closeDrawer(returnFocus) {
    if (!mainNav.classList.contains('is-open')) return;
    mainNav.classList.remove('is-open');
    overlay.hidden = true;
    document.body.classList.remove('nav-open');
    unlockScroll();
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    if (returnFocus && lastFocused && document.contains(lastFocused)) lastFocused.focus({ preventScroll: true });
  }

  function showRoute() {
    const raw = (window.location.hash || '#home').replace('#', '');
    const validIds = views.map((v) => v.id);
    const targetId = validIds.includes(raw) ? raw : 'home';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const current = document.querySelector('.page-view.is-active');

    if (current && current.id !== targetId && !reduce) {
      const ticket = ++navTicket;
      current.classList.add('is-leaving');
      closeDrawer(false);
      if (raw !== 'sitemap') window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(() => {
        if (ticket !== navTicket) return;
        current.classList.remove('is-leaving');
        swap();
      }, 150);
      return;
    }
    swap();

    function swap() {
    views.forEach((v) => v.classList.toggle('is-active', v.id === targetId));
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('is-active', href.replace('#', '') === targetId);
    });

    document.title = TITLES[targetId] || TITLES.home;

    if (raw === 'sitemap') {
      const footer = document.getElementById('sitemap');
      if (footer) setTimeout(() => footer.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    closeDrawer(false);
    document.dispatchEvent(new CustomEvent('route:changed', { detail: { id: targetId } }));
    }
  }

  function init() {
    views = Array.from(document.querySelectorAll('.page-view'));
    navLinks = Array.from(document.querySelectorAll('[data-nav]'));
    navToggle = document.getElementById('navToggle');
    mainNav = document.getElementById('mainNav');
    overlay = document.getElementById('navOverlay');

    window.addEventListener('hashchange', showRoute);

    navToggle.addEventListener('click', () => {
      const open = mainNav.classList.contains('is-open');
      if (open) closeDrawer(true);
      else openDrawer();
    });
    const drawerClose = document.getElementById('drawerClose');
    if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer(true));
    overlay.addEventListener('click', () => closeDrawer(true));

    mainNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (!mainNav.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeDrawer(true); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    window.matchMedia('(min-width: 921px)').addEventListener('change', () => closeDrawer(false));

    const backToTop = document.getElementById('backToTop');
    const onScroll = () => backToTop.classList.toggle('is-visible', window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    showRoute();
  }

  return { init, closeDrawer };
})();
