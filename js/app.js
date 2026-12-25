(function () {
  'use strict';

  const DATA = window.AMOHA_DATA;
  if (!DATA) return;

  const ALL_ITEMS = [];
  DATA.categories.forEach((c) => {
    c.items.forEach((it) => {
      ALL_ITEMS.push({ ...it, categoryId: c.id, categoryName: c.name });
    });
  });

  // 8 Real-Photo Signature Cards (100% matched to verified downloaded images!)
  const SIGNATURES = [
    {
      name: 'Schezwan Noodles', price: 220, tag: 'Menu Highlight · Noodles',
      img: 'assets/noodles.jpg',
      alt: 'Wok-tossed Schezwan Noodles with vegetables and chopsticks',
      desc: 'Fiery noodles tossed with our special Schezwan sauce and crisp wok vegetables.',
      pair: 'Pairs effortlessly with Virgin Mojito (₹120) or Honey Chilli Potato Crispy (₹240).',
    },
    {
      name: 'Loaded Margherita Pizza', price: 280, tag: 'Guest Favorite · Pizza',
      img: 'assets/pizza.jpg',
      alt: 'Wood-fired Loaded Margherita Pizza with melted mozzarella and fresh basil',
      desc: 'Classic cheese pizza topped with extra mozzarella and fragrant basil on a blistered crust.',
      pair: 'Pairs best with Cold Coffee with Brownie (₹180) for two.',
    },
    {
      name: 'Cold Coffee with Brownie', price: 180, tag: 'Signature Brew · Cold',
      img: 'assets/cold-coffee.jpg',
      alt: 'Swirling chilled Cold Coffee over ice on a warm cafe counter',
      desc: 'A decadent blend of chilled coffee, rich chocolate, and fudgy brownie goodness.',
      pair: 'Ideal alongside Peri Peri Fries (₹160) or Veg Cheese Grilled Sandwich (₹160).',
    },
    {
      name: 'Cappuccino', price: 130, tag: 'Handcrafted · Hot Coffee',
      img: 'assets/espresso-moody.jpg',
      alt: 'Hot Cappuccino with glossy latte art surrounded by golden evening lights',
      desc: 'Rich espresso crowned with velvety steamed milk and silky micro-foam art.',
      pair: 'Classic pairing with Butter Toast (₹80) or Tomato Bruschetta (₹180).',
    },
    {
      name: 'Pasta Arrabiata (Red)', price: 280, tag: 'Italian · Continental',
      img: 'assets/pasta.jpg',
      alt: 'Bowl of spicy red-sauce Pasta Arrabiata dusted with herbs',
      desc: 'Spicy tomato-based Italian sauce crafted for diners who love a gentle fiery kick.',
      pair: 'Balance the heat with Peach Lemon Iced Tea (₹120) or Cheese Bruschetta (₹170).',
    },
    {
      name: 'Amoha Special Crunchy Maggi', price: 160, tag: 'House Special · Maggi',
      img: 'assets/spicy-noodles.jpg',
      alt: 'Spiced crunchy Maggi plate garnished with fresh herbs and lime',
      desc: 'Our house-special Maggi tossed with Amoha’s secret crunchy spice blend.',
      pair: 'Upgrade evening cravings with Masala Lemonade (₹100).',
    },
    {
      name: 'Virgin Mojito', price: 120, tag: 'Turf Cooler · Mocktails',
      img: 'assets/mojito.jpg',
      alt: 'Chilled Virgin Mojito with crushed ice, fresh mint leaves, and bamboo straw',
      desc: 'A crisp refresher of muddled mint, tangy lime, and sparkling fizz — post-turf staple.',
      pair: 'Great refresher right alongside Schezwan Noodles (₹220) or Paneer Tikka Frankie (₹140).',
    },
    {
      name: 'Brownie with Icecream', price: 180, tag: 'Sweet Finale · Dessert',
      img: 'assets/brownie.jpg',
      alt: 'Warm chocolate brownie with vanilla ice cream scoop and caramel drizzle',
      desc: 'Warm, gooey chocolate brownie served beside a scoop of creamy vanilla ice cream.',
      pair: 'Top off your 9 PM visit with a bold Espresso Shot (₹100).',
    },
  ];

  // Curated One-Tap Pairings (real menu items & exact prices)
  const PAIRINGS = [
    {
      kicker: 'Dusk Sip', title: 'Cappuccino & Butter Toast',
      desc: 'Velvety espresso foam paired with golden toasted bread and smooth butter.',
      items: [{ name: 'Cappuccino', price: 130 }, { name: 'Butter Toast', price: 80 }],
    },
    {
      kicker: 'Wok Duo', title: 'Schezwan & Honey Potato',
      desc: 'Both official menu highlights together — fiery noodles & sweet-spicy crunch.',
      items: [{ name: 'Schezwan Noodles', price: 220 }, { name: 'Honey Chilli Potato (Crispy)', price: 240 }],
    },
    {
      kicker: 'Italian Night', title: 'Margherita & Arrabiata',
      desc: 'Gooey mozzarella pizza beside classic spicy red-sauce pasta.',
      items: [{ name: 'Loaded Margherita Pizza', price: 280 }, { name: 'Pasta Arrabiata (Red)', price: 280 }],
    },
    {
      kicker: 'Sweet Chill', title: 'Cold Coffee & Brownie',
      desc: 'Decadent brownie cold coffee finished with warm Brownie & Icecream.',
      items: [{ name: 'Cold Coffee with Brownie', price: 180 }, { name: 'Brownie with Icecream', price: 180 }],
    },
  ];

  const state = {
    activeCat: 'highlights',
    showAll: false,
    price: 'all',
    query: '',
    tray: loadTray(),
    squad: 4,
    vibe: 'wok',
    lastComboTotal: 0,
  };

  function loadTray() {
    try { return JSON.parse(localStorage.getItem('amoha_tray_v3') || '{}') || {}; }
    catch { return {}; }
  }
  function saveTray() {
    try { localStorage.setItem('amoha_tray_v3', JSON.stringify(state.tray)); } catch {}
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function toast(msg) {
    const wrap = document.getElementById('toasts');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s, transform 0.25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 280);
    }, 2200);
  }

  function copyText(text, msg) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => fallbackCopy(text, msg));
    } else fallbackCopy(text, msg);
  }
  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(msg); } catch { toast('Please copy manually'); }
    ta.remove();
  }

  // ── Preloader ──
  function initPreloader() {
    const el = document.getElementById('preloader');
    if (!el) return;
    setTimeout(() => {
      el.classList.add('is-done');
      setTimeout(() => { el.style.display = 'none'; }, 550);
    }, 450);
  }

  // ── Render Curated Pairings & 8-Card Signature Gallery ──
  function initPairings() {
    const grid = document.getElementById('pairings-grid');
    if (!grid) return;
    grid.innerHTML = PAIRINGS.map((p, i) => {
      const sum = p.items.reduce((s, x) => s + x.price, 0);
      return `
        <article class="pair-card">
          <div>
            <small>${esc(p.kicker)}</small>
            <h4 style="margin-top:6px;">${esc(p.title)}</h4>
            <p style="margin-top:6px;">${esc(p.desc)}</p>
          </div>
          <div class="pair-foot">
            <strong>₹${sum}</strong>
            <button class="row-add-btn" type="button" data-pair-idx="${i}">+ Add Pair</button>
          </div>
        </article>
      `;
    }).join('');
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pair-idx]');
      if (!b) return;
      const p = PAIRINGS[Number(b.dataset.pairIdx)];
      if (!p) return;
      p.items.forEach((it) => {
        if (!state.tray[it.name]) state.tray[it.name] = { name: it.name, price: it.price, qty: 0 };
        state.tray[it.name].qty += 1;
      });
      saveTray(); renderTray(); renderMenu();
      toast(`Added ${p.title} pair!`);
    });
  }

  function initSignatures() {
    const grid = document.getElementById('sig-grid');
    if (!grid) return;
    grid.innerHTML = SIGNATURES.map((s, idx) => `
      <article class="sig-card js-reveal">
        <div class="sig-img-wrap" data-quickview="${idx}" role="button" tabindex="0" aria-label="View details for ${esc(s.name)}">
          <img src="${s.img}" alt="${esc(s.alt)}" loading="lazy" />
          <span class="sig-zoom-hint">Quick View</span>
        </div>
        <div class="sig-meta-row">
          <span class="sig-tag">${esc(s.tag)}</span>
          <span class="sig-price">₹${s.price}</span>
        </div>
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.desc)}</p>
        <button class="row-add-btn light sig-add" type="button" data-add="${esc(s.name)}" data-price="${s.price}">+ Add to Tray</button>
      </article>
    `).join('');

    const openQV = (idx) => {
      const s = SIGNATURES[idx];
      if (!s) return;
      document.getElementById('dish-modal-title').textContent = s.name;
      document.getElementById('dish-modal-body').innerHTML = `
        <img class="dish-modal-img" src="${s.img}" alt="${esc(s.alt)}" />
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
          <span style="font-family:var(--mono);font-size:0.68rem;letter-spacing:0.1em;text-transform:uppercase;color:#8c5c26;">${esc(s.tag)}</span>
          <strong style="font-family:var(--mono);font-size:1.1rem;color:var(--ink-dark);">₹${s.price}</strong>
        </div>
        <p style="font-size:0.94rem;color:var(--ink-muted);line-height:1.55;">${esc(s.desc)}</p>
        <div class="pair-pill-note">✦ ${esc(s.pair)}</div>
        <button class="btn btn-amber" type="button" style="width:100%;margin-top:16px;" data-add="${esc(s.name)}" data-price="${s.price}" id="qv-add-btn">+ Add ${esc(s.name)} · ₹${s.price}</button>
      `;
      closeAll();
      backdrop.classList.add('open');
      dishModal.classList.add('open');
      dishModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
      document.getElementById('qv-add-btn')?.addEventListener('click', () => closeAll());
    };

    grid.addEventListener('click', (e) => {
      const qv = e.target.closest('[data-quickview]');
      if (qv) openQV(Number(qv.dataset.quickview));
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const qv = e.target.closest('[data-quickview]');
        if (qv) { e.preventDefault(); openQV(Number(qv.dataset.quickview)); }
      }
    });
  }

  // ── Motion Graphics Engine (GSAP + ScrollTrigger + Magnetic + Counters + Scroll Thread) ──
  function initMotion() {
    const header = document.getElementById('header');
    const thread = document.getElementById('scroll-thread');
    const navLinks = document.querySelectorAll('#primary-nav a');
    const sectionIds = ['story', 'signatures', 'menu', 'turf', 'reviews', 'visit'];

    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle('is-scrolled', y > 36);
      const maxH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (thread) thread.style.width = `${Math.min(100, (y / maxH) * 100).toFixed(2)}%`;

      let active = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) active = id;
      }
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + active));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Magnetic button pull (desktop fine pointer only)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.24;
          btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
      });
    }

    if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

      // Masked split-line hero reveal
      window.gsap.from('.hero-title .mask-word', {
        yPercent: 112,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power4.out',
        delay: 0.35,
        clearProps: 'transform',
      });
      window.gsap.from('.hero-fade', {
        y: 22, opacity: 0, duration: 0.85, stagger: 0.08,
        ease: 'power3.out', delay: 0.48, clearProps: 'transform,opacity',
      });
      window.gsap.from('.hero-3d-frame', {
        scale: 0.95, opacity: 0, duration: 1.05,
        ease: 'power3.out', delay: 0.52, clearProps: 'transform,opacity',
      });

      // Section reveals
      document.querySelectorAll('.js-reveal').forEach((node) => {
        window.gsap.from(node, {
          y: 28, opacity: 0, duration: 0.82, ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: window.ScrollTrigger ? { trigger: node, start: 'top 92%', once: true } : undefined,
        });
      });

      if (window.ScrollTrigger) {
        // Horizontal parallax serif watermarks
        document.querySelectorAll('.kinetic-word').forEach((kw) => {
          const shift = Number(kw.dataset.parallaxX || -100);
          window.gsap.to(kw, {
            x: shift,
            ease: 'none',
            scrollTrigger: { trigger: kw.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // Photo subtle parallax zoom
        document.querySelectorAll('.photo-frame img, .turf-photo-wrap img').forEach((img) => {
          window.gsap.fromTo(img,
            { scale: 1.09, yPercent: -4 },
            {
              scale: 1.0, yPercent: 4, ease: 'none',
              scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        });
      }

      // Rolling numeric counters
      const counterIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          counterIO.unobserve(el);
          const target = parseFloat(el.dataset.count);
          const dec = parseInt(el.dataset.decimals || '0', 10);
          const proxy = { v: 0 };
          window.gsap.to(proxy, {
            v: target, duration: 1.15, ease: 'power2.out',
            onUpdate: () => { el.textContent = proxy.v.toFixed(dec); },
          });
        });
      }, { threshold: 0.5 });
      document.querySelectorAll('.count-num').forEach((n) => counterIO.observe(n));
    }
  }

  // ── Live IST Status ──
  function initStatus() {
    const chip = document.getElementById('status-chip');
    const txt = document.getElementById('status-text');
    try {
      const hh = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour12: false, hour: '2-digit' }), 10);
      const open = hh >= 14 && hh < 24;
      chip?.classList.toggle('is-open', open);
      if (txt) txt.textContent = open ? 'Open now · IST' : 'Closed · Opens 2 PM';
    } catch {}
    document.getElementById('reset-cup-btn')?.addEventListener('click', () => {
      window.resetAmohaCup?.();
      toast('3D Studio view reset');
    });
  }

  // ── Popular Times Chart ──
  function initPopularTimes() {
    const wrap = document.getElementById('times-bars');
    const note = document.getElementById('times-note');
    if (!wrap) return;
    wrap.innerHTML = DATA.popularTimes.map((pt, i) => `
      <div class="bar-col ${pt.peak ? 'is-peak' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${pt.hour} ${pt.value}%">
        <div class="bar-fill" style="height:${pt.value}%"></div>
        <label>${pt.hour}</label>
      </div>
    `).join('');
    wrap.querySelectorAll('.bar-col').forEach((col) => {
      const show = () => {
        const pt = DATA.popularTimes[Number(col.dataset.i)];
        if (note && pt) {
          note.textContent = pt.peak
            ? `${pt.hour}M — Usually a little busy (peak cafe & turf energy).`
            : `${pt.hour}M — Typical crowd ~${pt.value}%${pt.note ? ` · ${pt.note}` : ''}.`;
        }
      };
      col.addEventListener('pointerenter', show);
      col.addEventListener('click', show);
      col.addEventListener('focus', show);
    });
  }

  // ── Complete Tabbed Menu (23 Categories / 102 Exact Dishes) ──
  function initMenu() {
    const strip = document.getElementById('cat-strip');
    const hlCount = ALL_ITEMS.filter((it) => it.highlight).length;

    strip.innerHTML = `<button class="cat-tab active" type="button" data-cat="highlights" role="tab">Highlights<span class="cnt">${hlCount}</span></button>` +
      DATA.categories.map((c) => `
        <button class="cat-tab" type="button" data-cat="${c.id}" role="tab">${esc(c.name)}<span class="cnt">${c.items.length}</span></button>
      `).join('');

    strip.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.activeCat = btn.dataset.cat;
      state.showAll = false;
      syncMenuButtons();
      renderMenu(true);
    });

    document.querySelectorAll('[data-price]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.price = btn.dataset.price;
        document.querySelectorAll('[data-price]').forEach((b) => b.classList.toggle('active', b === btn));
        renderMenu(true);
      });
    });

    const input = document.getElementById('menu-search');
    const clear = document.getElementById('clear-search');
    input.addEventListener('input', () => {
      state.query = input.value.trim().toLowerCase();
      clear.classList.toggle('show', state.query.length > 0);
      renderMenu(false);
    });
    clear.addEventListener('click', () => {
      input.value = ''; state.query = ''; clear.classList.remove('show'); renderMenu(true);
    });

    document.getElementById('show-all-btn')?.addEventListener('click', () => {
      state.showAll = !state.showAll;
      syncMenuButtons();
      renderMenu(true);
    });

    renderMenu(false);
  }

  function syncMenuButtons() {
    document.querySelectorAll('.cat-tab').forEach((b) => b.classList.toggle('active', !state.showAll && b.dataset.cat === state.activeCat));
    const allBtn = document.getElementById('show-all-btn');
    if (allBtn) {
      allBtn.textContent = state.showAll ? 'Compact tabbed view' : `Show all ${ALL_ITEMS.length} dishes`;
      allBtn.classList.toggle('active', state.showAll);
    }
  }

  function matchPrice(p) {
    if (state.price === 'under150') return p < 150;
    if (state.price === 'mid') return p >= 150 && p <= 260;
    if (state.price === 'above260') return p > 260;
    return true;
  }

  function renderRow(item) {
    const qty = state.tray[item.name]?.qty || 0;
    const safe = esc(item.name);
    const ctrl = qty > 0
      ? `<div class="stepper" data-name="${safe}" data-price="${item.price}">
           <button type="button" class="dec" aria-label="Decrease">−</button>
           <span>${qty}</span>
           <button type="button" class="inc" aria-label="Increase">+</button>
         </div>`
      : `<button class="row-add-btn" type="button" data-add="${safe}" data-price="${item.price}">+ Add</button>`;

    return `
      <div class="menu-row">
        <div class="menu-row-info">
          <div class="menu-row-top">
            <h4>${safe}</h4>
            ${item.badge ? `<span class="menu-badge">${esc(item.badge)}</span>` : ''}
          </div>
          <p>${esc(item.desc)}</p>
        </div>
        <div class="menu-row-right">
          <span class="menu-row-price">₹${item.price}</span>
          ${ctrl}
        </div>
      </div>
    `;
  }

  function renderMenu(animate) {
    const list = document.getElementById('menu-list');
    const count = document.getElementById('menu-count');
    if (!list) return;

    const searching = state.query.length > 0;
    const sections = [];
    let totalShown = 0;

    if (!searching && !state.showAll && state.activeCat === 'highlights') {
      const items = ALL_ITEMS.filter((it) => it.highlight && matchPrice(it.price));
      totalShown = items.length;
      if (items.length) {
        sections.push(`<div class="menu-category-block">
          <h3 class="menu-cat-title">Chef &amp; Guest Highlights <span>${items.length} items</span></h3>
          <div class="menu-rows">${items.map(renderRow).join('')}</div>
        </div>`);
      }
    } else {
      DATA.categories.forEach((cat) => {
        if (!searching && !state.showAll && cat.id !== state.activeCat) return;
        const items = cat.items.filter((it) => {
          if (!matchPrice(it.price)) return false;
          if (searching) return `${it.name} ${it.desc} ${cat.name}`.toLowerCase().includes(state.query);
          return true;
        });
        if (!items.length) return;
        totalShown += items.length;
        sections.push(`<div class="menu-category-block">
          <h3 class="menu-cat-title">${esc(cat.name)} <span>${items.length} ${items.length === 1 ? 'item' : 'items'}</span></h3>
          <div class="menu-rows">${items.map(renderRow).join('')}</div>
        </div>`);
      });
    }

    list.innerHTML = sections.length
      ? sections.join('')
      : `<div style="padding:36px 0;text-align:center;color:var(--ink-muted);">No dishes match that filter — try clearing search or price.</div>`;

    if (animate && window.gsap) {
      window.gsap.fromTo(list.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.42, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    if (count) {
      count.textContent = searching
        ? `Found ${totalShown} matching dishes across ${sections.length} categories`
        : state.showAll
          ? `Showing all ${totalShown} of ${ALL_ITEMS.length} dishes`
          : `Showing ${totalShown} items · Tap any tab above or “Show all 102”`;
    }
  }

  // ── Tray State + Floating Bottom Quick-Bar ──
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      updateTray(add.dataset.add, Number(add.dataset.price), 1);
      toast(`Added ${add.dataset.add}`);
      return;
    }
    const inc = e.target.closest('.stepper .inc');
    if (inc) { const b = inc.closest('.stepper'); updateTray(b.dataset.name, Number(b.dataset.price), 1); return; }
    const dec = e.target.closest('.stepper .dec');
    if (dec) { const b = dec.closest('.stepper'); updateTray(b.dataset.name, Number(b.dataset.price), -1); }
  });

  function updateTray(name, price, delta) {
    if (!state.tray[name]) { if (delta <= 0) return; state.tray[name] = { name, price, qty: 0 }; }
    state.tray[name].qty += delta;
    if (state.tray[name].qty <= 0) delete state.tray[name];
    saveTray(); renderTray(); renderMenu(false);
  }

  function renderTray() {
    const entries = Object.values(state.tray);
    const qty = entries.reduce((s, it) => s + it.qty, 0);
    const sum = entries.reduce((s, it) => s + it.qty * it.price, 0);

    document.getElementById('tray-count').textContent = qty;
    document.getElementById('tray-qty').textContent = qty;
    document.getElementById('tray-total').textContent = `₹${sum.toLocaleString('en-IN')}`;

    const qBar = document.getElementById('quick-tray-bar');
    const qTxt = document.getElementById('quick-tray-text');
    if (qBar && qTxt) {
      qTxt.textContent = `${qty} ${qty === 1 ? 'item' : 'items'} · ₹${sum.toLocaleString('en-IN')}`;
      qBar.classList.toggle('show', qty > 0);
    }

    const split = Number(document.getElementById('split-sel')?.value || 2);
    const pp = split > 0 ? Math.round(sum / split) : sum;
    document.getElementById('tray-pp').textContent = `₹${pp.toLocaleString('en-IN')} / person`;

    const hint = document.getElementById('tray-hint');
    if (hint) {
      if (!qty) hint.textContent = 'Add items to estimate your visit.';
      else if (pp >= 200 && pp <= 400) hint.textContent = 'Fits right inside Amoha’s ₹200–400/person average.';
      else if (pp < 200) hint.textContent = 'Under ₹200/person — room for a coffee or brownie.';
      else hint.textContent = 'Generous feast spread — ideal for sharing!';
    }

    const wrap = document.getElementById('tray-list');
    if (!wrap) return;
    if (!entries.length) {
      wrap.innerHTML = `<p style="padding:36px 0;text-align:center;color:var(--ink-muted);">Your tray is empty.<br/>Tap <strong>+ Add</strong> on any signature or menu item.</p>`;
      return;
    }
    wrap.innerHTML = entries.map((it) => `
      <div class="tray-row">
        <div>
          <h4>${esc(it.name)}</h4>
          <small>₹${it.price} × ${it.qty} = ₹${it.price * it.qty}</small>
        </div>
        <div class="stepper" data-name="${esc(it.name)}" data-price="${it.price}">
          <button type="button" class="dec" aria-label="Decrease">−</button>
          <span>${it.qty}</span>
          <button type="button" class="inc" aria-label="Increase">+</button>
        </div>
      </div>
    `).join('');
  }

  // ── Squad Combo Builder (with Animated Total!) ──
  const COMBOS = {
    wok: [
      { name: 'Schezwan Noodles', price: 220, r: 0.5 },
      { name: 'Honey Chilli Potato (Crispy)', price: 240, r: 0.25 },
      { name: 'Virgin Mojito', price: 120, r: 1 },
    ],
    pizza: [
      { name: 'Loaded Margherita Pizza', price: 280, r: 0.5 },
      { name: 'Pasta Arrabiata (Red)', price: 280, r: 0.25 },
      { name: 'Cold Coffee with Brownie', price: 180, r: 0.5 },
      { name: 'Lemon Iced Tea', price: 120, r: 0.5 },
    ],
    sizzle: [
      { name: 'Veg Sizzler', price: 410, r: 0.25 },
      { name: 'Chinese Platter (4 Items)', price: 350, r: 0.25 },
      { name: 'Brownie with Icecream', price: 180, r: 0.5 },
      { name: 'Blue Lagoon', price: 140, r: 0.5 },
    ],
  };

  function getCombo() {
    const items = COMBOS[state.vibe].map((it) => ({ ...it, qty: Math.max(1, Math.round(state.squad * it.r)) }));
    return { items, total: items.reduce((s, it) => s + it.qty * it.price, 0) };
  }
  function renderCombo() {
    const c = getCombo();
    document.getElementById('combo-list').innerHTML = c.items.map((it) => `
      <li><span><strong>${it.qty}×</strong> ${esc(it.name)}</span><span>₹${it.qty * it.price}</span></li>
    `).join('');
    const totalEl = document.getElementById('combo-total');
    if (window.gsap && state.lastComboTotal > 0 && totalEl) {
      const p = { v: state.lastComboTotal };
      window.gsap.to(p, {
        v: c.total, duration: 0.45, ease: 'power2.out',
        onUpdate: () => { totalEl.textContent = `₹${Math.round(p.v).toLocaleString('en-IN')}`; },
      });
    } else if (totalEl) {
      totalEl.textContent = `₹${c.total.toLocaleString('en-IN')}`;
    }
    state.lastComboTotal = c.total;
    document.getElementById('combo-pp').textContent = `~₹${Math.round(c.total / state.squad)} / person`;
  }
  function initSquad() {
    document.getElementById('squad-btns')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-squad]'); if (!b) return;
      state.squad = Number(b.dataset.squad);
      document.querySelectorAll('[data-squad]').forEach((x) => x.classList.toggle('active', x === b));
      renderCombo();
    });
    document.getElementById('vibe-btns')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-vibe]'); if (!b) return;
      state.vibe = b.dataset.vibe;
      document.querySelectorAll('[data-vibe]').forEach((x) => x.classList.toggle('active', x === b));
      renderCombo();
    });
    document.getElementById('add-combo-btn')?.addEventListener('click', () => {
      const c = getCombo();
      c.items.forEach((it) => {
        if (!state.tray[it.name]) state.tray[it.name] = { name: it.name, price: it.price, qty: 0 };
        state.tray[it.name].qty += it.qty;
      });
      saveTray();
      const split = document.getElementById('split-sel');
      if (split) split.value = String(state.squad);
      renderTray(); renderMenu(false); openTray();
      toast('Squad combo added to tray');
    });
    renderCombo();
  }

  // ── Overlays, Lightbox & Pass Generator ──
  const backdrop = document.getElementById('backdrop');
  const trayDrawer = document.getElementById('tray-drawer');
  const bookModal = document.getElementById('book-modal');
  const dishModal = document.getElementById('dish-modal');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeAll() {
    backdrop.classList.remove('open');
    [trayDrawer, bookModal, dishModal].forEach((el) => {
      el?.classList.remove('open');
      el?.setAttribute('aria-hidden', 'true');
    });
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  }
  function openTray() {
    closeAll();
    backdrop.classList.add('open');
    trayDrawer.classList.add('open');
    trayDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }
  function openBook(attachTray) {
    closeAll();
    const d = document.getElementById('b-date');
    if (d && !d.value) d.value = new Date().toISOString().split('T')[0];
    if (attachTray) {
      const e = Object.values(state.tray);
      if (e.length) document.getElementById('b-note').value = 'Pre-order: ' + e.map((x) => `${x.qty}x ${x.name}`).join(', ');
    }
    document.getElementById('book-form').style.display = 'block';
    document.getElementById('pass-out').style.display = 'none';
    backdrop.classList.add('open');
    bookModal.classList.add('open');
    bookModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }

  function initOverlays() {
    document.getElementById('open-tray')?.addEventListener('click', openTray);
    document.getElementById('quick-tray-open')?.addEventListener('click', openTray);
    document.getElementById('close-tray')?.addEventListener('click', closeAll);
    document.getElementById('close-book')?.addEventListener('click', closeAll);
    document.getElementById('close-dish')?.addEventListener('click', closeAll);
    backdrop?.addEventListener('click', closeAll);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    ['open-book-top', 'hero-book-btn', 'turf-book-btn', 'visit-book-btn', 'mobile-book'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => openBook(false));
    });
    document.getElementById('attach-pass-btn')?.addEventListener('click', () => openBook(true));

    document.getElementById('menu-toggle')?.addEventListener('click', () => {
      mobileDrawer.classList.add('is-open');
      mobileDrawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
    });
    document.getElementById('mobile-close')?.addEventListener('click', closeAll);
    mobileDrawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeAll));

    document.getElementById('split-sel')?.addEventListener('change', renderTray);
    document.getElementById('clear-tray-btn')?.addEventListener('click', () => {
      state.tray = {}; saveTray(); renderTray(); renderMenu(false); toast('Tray cleared');
    });
    document.getElementById('copy-tray-btn')?.addEventListener('click', () => {
      const entries = Object.values(state.tray);
      if (!entries.length) return toast('Tray is empty');
      const total = entries.reduce((s, it) => s + it.qty * it.price, 0);
      copyText([
        'Amoha cafe and turf — Tray Summary',
        ...entries.map((it) => `${it.qty}× ${it.name} — ₹${it.qty * it.price}`),
        `Total: ₹${total}`,
      ].join('\n'), 'Order summary copied');
    });
    document.getElementById('copy-addr-btn')?.addEventListener('click', () => copyText(DATA.brand.address, 'Address copied'));
    document.getElementById('maps-link')?.addEventListener('click', () => copyText(DATA.brand.mapsUrl, 'Maps link copied'));
    document.getElementById('share-btn')?.addEventListener('click', () => {
      copyText(`Amoha cafe and turf (4.3★ · 349 reviews) — Banjali Bypass Rd, Ratlam, MP 457001. Maps: ${DATA.brand.mapsUrl}`, 'Share details copied');
    });

    document.getElementById('book-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('b-name').value.trim() || 'Guest';
      const guests = document.getElementById('b-guests').value;
      const date = document.getElementById('b-date').value;
      const slot = document.getElementById('b-slot').value;
      const exp = document.getElementById('b-exp').value;
      const note = document.getElementById('b-note').value.trim();
      const code = 'AMH-' + Math.floor(1000 + Math.random() * 9000);
      const passText = `Amoha cafe and turf — Pass Preview\nRef: ${code}\nName: ${name}\nExperience: ${exp}\nDate & Time: ${date} · ${slot}\nGuests: ${guests}${note ? `\nNotes: ${note}` : ''}\n${DATA.brand.address}`;

      const out = document.getElementById('pass-out');
      document.getElementById('book-form').style.display = 'none';
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-card">
          <small style="font-family:var(--mono);font-size:0.62rem;letter-spacing:0.14em;color:var(--sage-soft);">LOCAL PASS PREVIEW</small>
          <div class="code">${code}</div>
          <p style="font-size:0.9rem;line-height:1.55;">
            <strong>${esc(name)}</strong> · ${esc(guests)} Guests<br />
            ${esc(exp)}<br />
            <span style="color:var(--amber-soft);">${esc(date)} · ${esc(slot)}</span>
            ${note ? `<br /><span style="color:var(--ink-light-muted);font-size:0.82rem;">${esc(note)}</span>` : ''}
          </p>
          <small style="color:var(--ink-light-muted);font-size:0.72rem;">Preview pass — copy and share with Amoha on Banjali Bypass Rd, Ratlam to confirm your slot.</small>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button class="btn btn-amber btn-sm" id="copy-pass" type="button" style="flex:1;">Copy Pass</button>
            <button class="btn btn-outline-light btn-sm" id="edit-pass" type="button">Edit</button>
          </div>
        </div>
      `;
      document.getElementById('copy-pass')?.addEventListener('click', () => copyText(passText, 'Pass details copied'));
      document.getElementById('edit-pass')?.addEventListener('click', () => {
        out.style.display = 'none';
        document.getElementById('book-form').style.display = 'block';
      });
      toast(`Pass ${code} ready`);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initStatus();
    initPopularTimes();
    initPairings();
    initSignatures();
    initMenu();
    initSquad();
    renderTray();
    initOverlays();
    initMotion();
    const yr = document.getElementById('yr');
    if (yr) yr.textContent = String(new Date().getFullYear());
  });
})();
