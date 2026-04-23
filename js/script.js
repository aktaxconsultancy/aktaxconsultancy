/* =========================================================
   AK Firms — Chartered Accountants
   Global JavaScript
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Navbar scroll effect ---------- */
  const navbar = document.querySelector('.navbar');
  const onScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 20) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    const st = document.querySelector('.scroll-top');
    if (st) {
      if (window.scrollY > 300) st.classList.add('visible');
      else st.classList.remove('visible');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const overlay = document.querySelector('.overlay');

  const closeMenu = () => {
    if (!hamburger || !navMenu) return;
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isActive = navMenu.classList.toggle('active');
      hamburger.classList.toggle('active', isActive);
      if (overlay) overlay.classList.toggle('active', isActive);
      hamburger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      document.body.style.overflow = isActive ? 'hidden' : '';
    });
  }
  if (overlay) overlay.addEventListener('click', closeMenu);

  // Handle clicks inside nav (mobile toggle, and auto-close on navigation)
  document.querySelectorAll('.nav-menu a').forEach(a => {
    a.addEventListener('click', (e) => {
      const isMobile = window.innerWidth <= 980;
      const parent = a.parentElement;
      const isTopLevelDropdownToggle =
        parent && parent.classList.contains('has-dropdown') &&
        (a.dataset.toggle === 'dropdown' || a.getAttribute('aria-haspopup') === 'true');

      if (isMobile && isTopLevelDropdownToggle) {
        e.preventDefault();
        const isOpen = parent.classList.toggle('open');
        a.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        return;
      }

      // Any other link tapped on mobile — navigate + close the drawer
      if (isMobile) closeMenu();
    });
  });

  // Close menu & reset dropdown state when resizing up to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) {
      closeMenu();
      document.querySelectorAll('.has-dropdown.open').forEach(d => {
        d.classList.remove('open');
        const a = d.querySelector(':scope > a');
        if (a) a.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* ---------- Scroll to top ---------- */
  const scrollTopBtn = document.querySelector('.scroll-top');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Intersection Observer reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => revealObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if ('IntersectionObserver' in window && counters.length) {
    const runCounter = (el) => {
      const target = parseFloat(el.dataset.target);
      const duration = 1800;
      const start = performance.now();
      const suffix = el.dataset.suffix || '';
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = (Number.isInteger(target) ? Math.floor(current) : current.toFixed(1)) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          countObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => countObs.observe(c));
  }

  /* ---------- Testimonials slider ---------- */
  const slider = document.querySelector('.slider');
  if (slider) {
    const slidesEl = slider.querySelector('.slides');
    const slides = slider.querySelectorAll('.slide');
    const prev = slider.querySelector('.prev');
    const next = slider.querySelector('.next');
    const dotsWrap = slider.querySelector('.slider-dots');
    let idx = 0;
    let timer = null;

    // Build dots
    if (dotsWrap) {
      slides.forEach((_, i) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `Go to slide ${i + 1}`);
        if (i === 0) b.classList.add('active');
        b.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(b);
      });
    }

    const goTo = (i) => {
      idx = (i + slides.length) % slides.length;
      slidesEl.style.transform = `translateX(-${idx * 100}%)`;
      if (dotsWrap) {
        dotsWrap.querySelectorAll('button').forEach((b, k) => b.classList.toggle('active', k === idx));
      }
      restart();
    };
    const nextSlide = () => goTo(idx + 1);
    const prevSlide = () => goTo(idx - 1);
    const start = () => { timer = setInterval(nextSlide, 5000); };
    const stop = () => { if (timer) clearInterval(timer); };
    const restart = () => { stop(); start(); };

    if (next) next.addEventListener('click', nextSlide);
    if (prev) prev.addEventListener('click', prevSlide);
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    start();
  }

  /* ---------- Accordion FAQ ---------- */
  document.querySelectorAll('.accordion').forEach(acc => {
    const items = acc.querySelectorAll('.accordion-item');
    items.forEach(item => {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        items.forEach(i => i.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    });
  });

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const success = form.querySelector('.form-success');
    const showError = (group, show) => {
      if (show) group.classList.add('invalid');
      else group.classList.remove('invalid');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const groups = form.querySelectorAll('.form-group[data-validate]');
      groups.forEach(g => {
        const input = g.querySelector('input, select, textarea');
        if (!input) return;
        const rule = g.dataset.validate;
        const value = input.value.trim();
        let ok = true;
        if (rule === 'required') ok = value.length > 0;
        if (rule === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        if (rule === 'phone') ok = /^[+0-9\s\-()]{7,20}$/.test(value);
        showError(g, !ok);
        if (!ok) valid = false;
      });

      if (valid) {
        if (success) {
          success.classList.add('show');
          setTimeout(() => success.classList.remove('show'), 5000);
        }
        form.reset();
      }
    });

    // Live validation clears error state
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => {
        const g = el.closest('.form-group');
        if (g) g.classList.remove('invalid');
      });
    });
  }

  /* ---------- Set active nav link based on current page ---------- */
  const currentPath = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    const file = href.split('/').pop();
    if (file === currentPath) {
      a.classList.add('active');
      // If link is inside a dropdown, highlight the dropdown trigger too
      const parentDrop = a.closest('.has-dropdown');
      if (parentDrop) {
        const topLink = parentDrop.querySelector(':scope > a');
        if (topLink) topLink.classList.add('active');
      }
    }
  });

  /* ---------- Set current year in footer ---------- */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

})();
