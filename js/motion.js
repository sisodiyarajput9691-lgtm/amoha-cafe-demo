/**
 * AMOHA Shared Cinematic Motion Engine (GSAP + ScrollTrigger)
 * Smooth, Android-friendly, respects prefers-reduced-motion.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const pre = document.getElementById('preloader');
    if (pre) {
      setTimeout(() => {
        pre.classList.add('is-done');
        setTimeout(() => { pre.style.display = 'none'; }, 550);
      }, 380);
    }

    const header = document.getElementById('site-header');
    const thread = document.getElementById('scroll-thread');
    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle('is-scrolled', y > 32);
      const maxH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (thread) thread.style.width = `${Math.min(100, (y / maxH) * 100).toFixed(2)}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Update live IST status badges anywhere on any page
    const open = window.AMOHA?.isOpenIST?.();
    document.querySelectorAll('[data-live-status]').forEach((chip) => {
      chip.classList.toggle('is-open', !!open);
      const txt = chip.querySelector('[data-live-text]') || chip;
      txt.textContent = open ? 'Open now · IST' : 'Closed · Opens 2 PM';
    });

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // Subtle magnetic buttons (desktop fine pointers)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
          btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
      });
    }

    if (!window.gsap) return;
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

    // Home hero masked words
    if (document.querySelector('.hero-title .mask-word')) {
      window.gsap.from('.hero-title .mask-word', {
        yPercent: 112, duration: 0.9, stagger: 0.1, ease: 'power4.out',
        delay: 0.28, clearProps: 'transform',
      });
    }
    if (document.querySelector('.hero-fade')) {
      window.gsap.from('.hero-fade', {
        y: 20, opacity: 0, duration: 0.78, stagger: 0.07, ease: 'power3.out',
        delay: 0.36, clearProps: 'transform,opacity',
      });
    }
    if (document.querySelector('.hero-3d-frame')) {
      window.gsap.from('.hero-3d-frame', {
        scale: 0.96, opacity: 0, duration: 0.95, ease: 'power3.out',
        delay: 0.4, clearProps: 'transform,opacity',
      });
    }

    // Section reveals
    document.querySelectorAll('.js-reveal').forEach((el) => {
      window.gsap.from(el, {
        y: 26, opacity: 0, duration: 0.78, ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: window.ScrollTrigger ? { trigger: el, start: 'top 92%', once: true } : undefined,
      });
    });

    if (window.ScrollTrigger) {
      document.querySelectorAll('.kinetic-word').forEach((kw) => {
        const shift = Number(kw.dataset.parallaxX || -100);
        window.gsap.to(kw, {
          x: shift, ease: 'none',
          scrollTrigger: { trigger: kw.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      document.querySelectorAll('.photo-frame img, .turf-photo-wrap img, .page-hero-bg img').forEach((img) => {
        window.gsap.fromTo(img,
          { scale: 1.07, yPercent: -3 },
          {
            scale: 1.0, yPercent: 3, ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      });
    }

    // Numeric roll-up counters
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        cio.unobserve(el);
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const p = { v: 0 };
        window.gsap.to(p, {
          v: target, duration: 1.1, ease: 'power2.out',
          onUpdate: () => { el.textContent = p.v.toFixed(dec); },
        });
      });
    }, { threshold: 0.45 });
    document.querySelectorAll('.count-num').forEach((el) => cio.observe(el));
  });
})();
