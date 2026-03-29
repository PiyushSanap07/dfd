/* ============================================================
   MAIN.JS — Shared behaviour across all user pages
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ---- 1. NAVBAR ---- */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const hero      = document.querySelector('.hero');

  // Mobile overlay
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  const openNav  = () => { navLinks.classList.add('show'); overlay.classList.add('show'); document.body.style.overflow = 'hidden'; if (navToggle) navToggle.innerHTML = '✕'; };
  const closeNav = () => { navLinks.classList.remove('show'); overlay.classList.remove('show'); document.body.style.overflow = ''; if (navToggle) navToggle.innerHTML = '☰'; };

  navToggle && navToggle.addEventListener('click', () => navLinks.classList.contains('show') ? closeNav() : openNav());
  overlay.addEventListener('click', closeNav);
  navLinks && navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));

  // Smart scroll behaviour
  let lastY = 0, ticking = false;
  function updateNav() {
    const y = window.scrollY;
    if (hero) {
      const boundary = hero.offsetHeight - 100;
      navbar.classList.toggle('hero-top', y < boundary);
    }
    navbar.classList.toggle('scrolled', y > 50);
    if (y > 100) {
      navbar.classList.toggle('hidden', y > lastY + 8);
      if (y < lastY - 4) navbar.classList.remove('hidden');
    } else {
      navbar.classList.remove('hidden');
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateNav); ticking = true; } }, { passive: true });
  updateNav();


  /* ---- 2. PACKAGE FILTERING ---- */
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const pkgCards     = document.querySelectorAll('.package-card');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;
        pkgCards.forEach((c, i) => {
          const show = f === 'all' || c.dataset.category === f;
          c.style.display = show ? 'flex' : 'none';
          if (show) { c.style.animation = 'none'; c.offsetHeight; c.style.animation = `scaleIn 0.35s ease ${i * 0.05}s both`; }
        });
      });
    });
  }


  /* ---- 3. LIVE PRICE CALCULATOR ---- */
  const pkgSel     = document.getElementById('packageSelect');
  const guestsInp  = document.getElementById('guestsCount');
  const elSub      = document.getElementById('totalPrice');
  const elPer      = document.getElementById('perHeadPrice');
  const elTax      = document.getElementById('taxAmount');
  const elGrand    = document.getElementById('grandTotal');

  function animVal(el, txt) {
    if (!el) return;
    el.style.opacity = '0'; el.style.transform = 'translateY(-5px)';
    setTimeout(() => { el.textContent = txt; el.style.opacity = '1'; el.style.transform = 'none'; el.style.transition = 'opacity 0.2s, transform 0.2s'; }, 160);
  }

  function recalc() {
    if (!pkgSel || !guestsInp) return;
    // Get price from actual packages
    let pricePerHead = 500;
    if (typeof getPackages === 'function') {
      const pkgs = getPackages();
      const matched = pkgs.find(p => p.type === pkgSel.value);
      if (matched) pricePerHead = matched.price;
    } else {
      const prices = { veg: 500, nonveg: 800, premium: 1500 };
      pricePerHead = prices[pkgSel.value] || 500;
    }
    const guests   = Math.max(10, parseInt(guestsInp.value) || 50);
    const subtotal = pricePerHead * guests;
    const tax      = Math.round(subtotal * 0.18);
    const grand    = subtotal + tax;
    animVal(elPer,   '₹' + pricePerHead.toLocaleString('en-IN') + ' / person');
    animVal(elSub,   '₹' + subtotal.toLocaleString('en-IN'));
    animVal(elTax,   '₹' + tax.toLocaleString('en-IN'));
    animVal(elGrand, '₹' + grand.toLocaleString('en-IN'));
    // Store for form submission
    if (window._bookingCalc) window._bookingCalc = { pricePerHead, guests, subtotal, tax, grand };
    window._bookingCalc = { pricePerHead, guests, subtotal, tax, grand };
  }

  if (pkgSel && guestsInp) {
    pkgSel.addEventListener('change', recalc);
    guestsInp.addEventListener('input', () => {
      const el = document.getElementById('summaryGuests');
      if (el) el.textContent = (guestsInp.value || 50) + ' Guests';
      recalc();
    });
    recalc();
  }


  /* ---- 4. SCROLL REVEAL ---- */
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('.reveal, .stagger-ch').forEach(el => ro.observe(el));

  // Auto-add reveal to common elements
  ['.section-title', '.section-subtitle', '.why-card', '.t-card', '.kpi-card', '.package-card'].forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        el.style.transitionDelay = `${i * 0.06}s`;
        ro.observe(el);
      }
    });
  });
  ['.why-grid', '.testimonials-grid', '.chips-wrap', '.kpi-grid'].forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      if (!el.classList.contains('stagger-ch')) { el.classList.add('stagger-ch'); ro.observe(el); }
    });
  });


  /* ---- 5. COUNTER ANIMATIONS ---- */
  const co = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = parseFloat(e.target.dataset.count || '0');
        const suffix = e.target.dataset.suffix || '';
        const dur = 1400, steps = 55, inc = target / steps;
        let cur = 0;
        const t = setInterval(() => {
          cur += inc;
          if (cur >= target) { cur = target; clearInterval(t); }
          e.target.textContent = Math.floor(cur).toLocaleString('en-IN') + suffix;
        }, dur / steps);
        co.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => co.observe(el));

});
