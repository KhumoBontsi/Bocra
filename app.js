// ============================================================
// BOCRA Digital Platform — Core App Logic
// ============================================================

const App = (() => {
  // ---- Toast Notifications ----
  function toast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.setAttribute('role', 'alert');
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    t.innerHTML = `<span class="toast-icon-${type}">${icon}</span> ${message}`;
    container.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(12px)'; t.style.transition = '0.3s'; setTimeout(() => t.remove(), 300); }, 3200);
  }

  // ---- Scroll Reveal Animation ----
  function initScrollReveal() {
    const els = document.querySelectorAll('[data-animate]');
    if (!els.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => observer.observe(el));
  }

  // ---- Navbar scroll effect ----
  function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 30);
    });

    // Mobile hamburger
    const hamburger = document.querySelector('.hamburger');
    const mobileNav = document.querySelector('.nav-mobile');
    if (hamburger && mobileNav) {
      hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileNav.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
      });
    }
  }

  // ---- Animated Counters ----
  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1800;
    const start = performance.now();
    const isDecimal = target % 1 !== 0;

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      el.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => observer.observe(c));
  }

  // ---- Particles ----
  function initParticles() {
    const container = document.querySelector('.particles');
    if (!container) return;
    const count = window.innerWidth < 768 ? 12 : 25;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        animation-duration:${Math.random() * 15 + 10}s;
        animation-delay:${Math.random() * 10}s;
        opacity:0;
      `;
      container.appendChild(p);
    }
  }

  // ---- Tab System ----
  function initTabs() {
    document.querySelectorAll('.tab-bar').forEach(tabBar => {
      const parent = tabBar.closest('[data-tabs]') || tabBar.parentElement;
      tabBar.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          tabBar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          parent.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === target);
          });
        });
      });
    });
  }

  // ---- Modal System ----
  function openModal(id) {
    const overlay = document.getElementById(id);
    if (overlay) {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      const closeBtn = overlay.querySelector('.modal-close, [data-modal-close]');
      if (closeBtn) closeBtn.focus();
    }
  }

  function closeModal(id) {
    const overlay = document.getElementById(id);
    if (overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function initModals() {
    document.querySelectorAll('[data-modal-open]').forEach(btn => {
      btn.addEventListener('click', () => openModal(btn.dataset.modalOpen));
    });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal(overlay.id);
      });
      const closeBtn = overlay.querySelector('.modal-close, [data-modal-close]');
      if (closeBtn) closeBtn.addEventListener('click', () => closeModal(overlay.id));
    });
    // Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(o => closeModal(o.id));
      }
    });
  }

  // ---- News Rendering ----
  async function loadNews() {
    const grid = document.getElementById('news-grid');
    if (!grid) return;
    const { data: news } = await db.getNews();
    grid.innerHTML = '';
    news.slice(0, 6).forEach((item, i) => {
      const card = document.createElement('article');
      card.className = 'card news-card';
      card.setAttribute('data-animate', '');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `News: ${item.title}`);
      card.style.animationDelay = `${i * 0.1}s`;
      card.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="news-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80'">
        <div class="news-meta">
          <span class="news-tag">${item.category}</span>
          ${item.featured ? '<span class="news-featured-badge">⭐ Featured</span>' : ''}
          <span class="news-date">${new Date(item.date).toLocaleDateString('en-BW', { day:'numeric', month:'short', year:'numeric' })}</span>
        </div>
        <h3>${item.title}</h3>
        <p>${item.excerpt}</p>
        <div class="news-views">👁 ${item.views.toLocaleString()} views</div>
      `;
      card.addEventListener('click', () => showNewsArticle(item));
      card.addEventListener('keydown', e => { if (e.key === 'Enter') showNewsArticle(item); });
      grid.appendChild(card);
    });
    initScrollReveal();
  }

  function showNewsArticle(item) {
    const modal = document.getElementById('news-modal');
    if (!modal) return;
    document.getElementById('modal-news-title').textContent = item.title;
    document.getElementById('modal-news-img').src = item.image;
    document.getElementById('modal-news-img').alt = item.title;
    document.getElementById('modal-news-date').textContent = new Date(item.date).toLocaleDateString('en-BW', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
    document.getElementById('modal-news-author').textContent = item.author;
    document.getElementById('modal-news-category').textContent = item.category;
    document.getElementById('modal-news-body').innerHTML = item.content.replace(/\n/g, '<br>');
    openModal('news-modal');
  }

  // ---- Complaint Form ----
  function initComplaintForm() {
    const form = document.getElementById('complaint-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const session = db.getSession();
      if (!session) {
        toast('Please sign in to file a complaint.', 'error');
        setTimeout(() => window.location.href = 'auth.html', 1500);
        return;
      }

      const btn = form.querySelector('[type="submit"]');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="loading-spinner"></span> Submitting...';

      const data = {
        user_id: session.user.id,
        category: form.querySelector('#complaint-category').value,
        operator: form.querySelector('#complaint-operator').value,
        description: form.querySelector('#complaint-desc').value,
        priority: form.querySelector('#complaint-priority')?.value || 'medium'
      };

      await new Promise(r => setTimeout(r, 1000));
      const { data: result, error } = await db.createComplaint(data);

      btn.disabled = false;
      btn.innerHTML = originalText;

      if (error) {
        toast(error.message, 'error');
      } else {
        const successMsg = document.querySelector('.form-success-msg');
        if (successMsg) {
          successMsg.innerHTML = `✅ Complaint <strong>${result.id}</strong> filed successfully! We'll respond within 5-7 business days.`;
          successMsg.style.display = 'block';
        }
        form.reset();
        toast(`Complaint ${result.id} submitted!`, 'success');
      }
    });
  }

  // ---- License Verification ----
  function initLicenseVerify() {
    const form = document.getElementById('verify-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('#verify-input').value.trim();
      const resultEl = document.getElementById('verify-result');
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = '<span class="loading-spinner"></span>';

      await new Promise(r => setTimeout(r, 900));
      const { data } = await db.verifyLicense(input);
      btn.disabled = false;
      btn.innerHTML = '🔍 Verify';

      resultEl.className = 'verify-result';
      if (data) {
        const statusColor = data.status === 'active' ? 'var(--success)' : data.status === 'expiring_soon' ? 'var(--warning)' : 'var(--danger)';
        resultEl.innerHTML = `
          <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;">
            <span style="color:${statusColor};font-size:1.5rem;">✅</span>
            <strong style="font-size:1rem;">License Found</strong>
          </div>
          <div class="verify-row"><span class="key">License ID</span><span class="val">${data.id}</span></div>
          <div class="verify-row"><span class="key">Holder</span><span class="val">${data.holder}</span></div>
          <div class="verify-row"><span class="key">Type</span><span class="val">${data.type}</span></div>
          <div class="verify-row"><span class="key">Status</span><span class="val" style="color:${statusColor}">${data.status.replace('_', ' ').toUpperCase()}</span></div>
          <div class="verify-row"><span class="key">Issued</span><span class="val">${data.issued}</span></div>
          <div class="verify-row"><span class="key">Expires</span><span class="val">${data.expires}</span></div>
          <div class="verify-row"><span class="key">Coverage</span><span class="val">${data.coverage}</span></div>
        `;
        resultEl.classList.add('show');
      } else {
        resultEl.className = 'verify-result not-found show';
        resultEl.innerHTML = `<div style="color:var(--danger);">❌ No license found for "<strong>${input}</strong>". This entity may not be licensed by BOCRA. <a href="tel:+2673957755">Contact us</a> if you believe this is an error.</div>`;
      }
    });
  }

  // ---- Password Strength ----
  function initPasswordStrength() {
    const pwInput = document.getElementById('password');
    const strengthBar = document.getElementById('pw-strength');
    if (!pwInput || !strengthBar) return;
    pwInput.addEventListener('input', () => {
      const val = pwInput.value;
      let score = 0;
      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;
      const pct = (score / 4) * 100;
      const color = score <= 1 ? 'var(--danger)' : score <= 2 ? 'var(--warning)' : 'var(--success)';
      strengthBar.innerHTML = `<div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${color}"></div></div>`;
    });
  }

  // ---- Cookie Banner ----
  function initCookieBanner() {
    if (localStorage.getItem('bocra_cookies_accepted')) return;
    const banner = document.querySelector('.cookie-banner');
    if (!banner) return;
    setTimeout(() => banner.classList.add('show'), 2000);
    document.getElementById('accept-cookies')?.addEventListener('click', () => {
      localStorage.setItem('bocra_cookies_accepted', '1');
      banner.classList.remove('show');
      toast('Cookie preferences saved.', 'success');
    });
    document.getElementById('reject-cookies')?.addEventListener('click', () => {
      localStorage.setItem('bocra_cookies_accepted', '0');
      banner.classList.remove('show');
    });
  }

  // ---- Accessibility Panel ----
  function initAccessibility() {
    const toggles = {
      'toggle-high-contrast': () => document.body.classList.toggle('high-contrast'),
      'toggle-large-text': () => document.body.classList.toggle('large-text'),
      'toggle-dyslexia': () => document.body.classList.toggle('dyslexia-font'),
      'toggle-reduce-motion': () => document.body.classList.toggle('reduce-motion')
    };
    Object.entries(toggles).forEach(([id, fn]) => {
      document.getElementById(id)?.addEventListener('change', fn);
    });

    const a11yBtn = document.getElementById('a11y-btn');
    const a11yPanel = document.getElementById('a11y-panel');
    if (a11yBtn && a11yPanel) {
      a11yBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        a11yPanel.classList.toggle('open');
      });
      document.addEventListener('click', () => a11yPanel.classList.remove('open'));
    }

    // Font size controls with persistence
    const savedSize = localStorage.getItem('bocra_font_size') || '16';
    document.documentElement.style.fontSize = savedSize + 'px';

    document.getElementById('font-increase')?.addEventListener('click', () => {
      const current = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const newSize = Math.min(current + 2, 24);
      document.documentElement.style.fontSize = newSize + 'px';
      localStorage.setItem('bocra_font_size', newSize);
    });
    document.getElementById('font-decrease')?.addEventListener('click', () => {
      const current = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const newSize = Math.max(current - 2, 12);
      document.documentElement.style.fontSize = newSize + 'px';
      localStorage.setItem('bocra_font_size', newSize);
    });
  }

  // ---- Scroll to top ----
  function initScrollTop() {
    const btn = document.querySelector('.scroll-top');
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400));
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ---- Auth State ----
  function updateAuthUI() {
    const session = db.getSession();
    const loginBtn = document.getElementById('nav-login');
    const signupBtn = document.getElementById('nav-signup');
    const userMenu = document.getElementById('nav-user-menu');
    const userName = document.getElementById('nav-user-name');

    if (session) {
      if (loginBtn) loginBtn.style.display = 'none';
      if (signupBtn) signupBtn.style.display = 'none';
      if (userMenu) userMenu.style.display = 'flex';
      if (userName) userName.textContent = session.user.full_name.split(' ')[0];
    } else {
      if (loginBtn) loginBtn.style.display = '';
      if (signupBtn) signupBtn.style.display = '';
      if (userMenu) userMenu.style.display = 'none';
    }
  }

  // ---- Chart Bars Animation ----
  function initCharts() {
    document.querySelectorAll('.chart-placeholder').forEach(chart => {
      chart.querySelectorAll('.chart-bar').forEach(bar => {
        const height = bar.dataset.height || '50%';
        bar.style.height = '0%';
        setTimeout(() => { bar.style.height = height; }, 200);
      });
    });
  }

  // ---- Command Palette ----
  function initCommandPalette() {
    const palette = document.getElementById('command-palette');
    if (!palette) return;

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        palette.classList.toggle('open');
        if (palette.classList.contains('open')) {
          document.getElementById('palette-input')?.focus();
        }
      }
      if (e.key === 'Escape') palette.classList.remove('open');
    });

    const searchBtn = document.getElementById('search-trigger');
    if (searchBtn) searchBtn.addEventListener('click', () => {
      palette.classList.toggle('open');
      document.getElementById('palette-input')?.focus();
    });

    palette.addEventListener('click', e => {
      if (e.target === palette) palette.classList.remove('open');
    });
  }

  // ---- Global Init ----
  async function init() {
    initNavbar();
    initScrollReveal();
    initCounters();
    initParticles();
    initTabs();
    initModals();
    initComplaintForm();
    initLicenseVerify();
    initPasswordStrength();
    initCookieBanner();
    initAccessibility();
    initScrollTop();
    updateAuthUI();
    initCharts();
    initCommandPalette();
    await loadNews();
  }

  return { init, toast, openModal, closeModal, updateAuthUI };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;
