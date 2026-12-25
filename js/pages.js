/**
 * AMOHA Multi-Page Controllers (js/pages.js)
 * Activates only the controller matching <body data-page="...">.
 * All data originates from verified window.AMOHA_DATA + window.AMOHA.
 */
(function () {
  'use strict';

  const A = window.AMOHA;
  const D = window.AMOHA_DATA;
  if (!A || !D) return;

  const page = document.body.dataset.page || 'home';
  const U = (p) => A.url(p);

  const ALL_ITEMS = [];
  D.categories.forEach((c) => {
    c.items.forEach((it) => {
      ALL_ITEMS.push({ ...it, categoryId: c.id, categoryName: c.name, group: c.group });
    });
  });

  function renderDishCtrl(name, price, light = false) {
    const qty = A.getTray()[name]?.qty || 0;
    const safe = A.esc(name);
    if (qty > 0) {
      return `<div class="stepper ${light ? 'light' : ''}" data-name="${safe}" data-price="${price}">
        <button type="button" class="dec" aria-label="Decrease">−</button>
        <span>${qty}</span>
        <button type="button" class="inc" aria-label="Increase">+</button>
      </div>`;
    }
    return `<button class="row-add-btn ${light ? 'light' : ''}" type="button" data-add="${safe}" data-price="${price}">+ Add</button>`;
  }

  function renderMenuRow(item, opts = {}) {
    const safe = A.esc(item.name);
    return `
      <div class="menu-row">
        <div class="menu-row-info">
          <div class="menu-row-top">
            <h4 data-open-dish="${safe}">${safe}</h4>
            <span class="veg-mark" title="Vegetarian listing — confirm ingredients with staff"><span class="veg-box"></span></span>
            ${item.badge ? `<span class="menu-badge">${A.esc(item.badge)}</span>` : ''}
          </div>
          <p>${A.esc(item.desc)}</p>
        </div>
        <div class="menu-row-right">
          <span class="menu-row-price">₹${item.price}</span>
          ${opts.customize ? `<button class="row-add-btn" type="button" data-order-custom="${safe}" data-price="${item.price}">+ Add</button>` : renderDishCtrl(item.name, item.price)}
        </div>
      </div>
    `;
  }

  function bindDishModalClicks(container) {
    if (!container) return;
    container.addEventListener('click', (e) => {
      const h = e.target.closest('[data-open-dish]');
      if (!h) return;
      const item = ALL_ITEMS.find((x) => x.name === h.dataset.openDish);
      if (!item) return;
      const sig = A.SIGNATURES.find((s) => s.name === item.name);
      window.AMOHA_UI?.openDishModal(sig ? { ...item, ...sig } : item);
    });
  }

  // Popular times bar chart helper
  function mountPopularTimes() {
    const wrap = document.getElementById('times-bars');
    const note = document.getElementById('times-note');
    if (!wrap) return;
    wrap.innerHTML = D.popularTimes.map((pt, i) => `
      <div class="bar-col ${pt.peak ? 'is-peak' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${pt.hour} ${pt.value}%">
        <div class="bar-fill" style="height:${pt.value}%"></div>
        <label>${pt.hour}</label>
      </div>
    `).join('');
    wrap.querySelectorAll('.bar-col').forEach((col) => {
      const show = () => {
        const pt = D.popularTimes[Number(col.dataset.i)];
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

  function mountSignatureGrid(hostId, items) {
    const grid = document.getElementById(hostId);
    if (!grid) return;
    grid.innerHTML = items.map((s, idx) => `
      <article class="sig-card js-reveal">
        <div class="sig-img-wrap" data-sig-qv="${idx}" role="button" tabindex="0" aria-label="Inspect ${A.esc(s.name)}">
          <img src="${U(s.img)}" alt="${A.esc(s.alt)}" loading="lazy" decoding="async" width="800" height="600" />
        </div>
        <div class="sig-meta-row">
          <span class="sig-tag">${A.esc(s.tag)}</span>
          <span class="sig-price">₹${s.price}</span>
        </div>
        <h3>${A.esc(s.name)}</h3>
        <p>${A.esc(s.desc)}</p>
        <button class="row-add-btn light" type="button" style="align-self:flex-start;" data-add="${A.esc(s.name)}" data-price="${s.price}">+ Add to Tray</button>
      </article>
    `).join('');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-sig-qv]');
      if (card) window.AMOHA_UI?.openDishModal(items[Number(card.dataset.sigQv)]);
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-sig-qv]');
        if (card) { e.preventDefault(); window.AMOHA_UI?.openDishModal(items[Number(card.dataset.sigQv)]); }
      }
    });
  }

  // Shared Menu Explorer (used on /menu/ and /order/)
  function mountMenuExplorer(opts = {}) {
    const strip = document.getElementById('cat-strip');
    const list = document.getElementById('menu-list');
    const countEl = document.getElementById('menu-count');
    const searchEl = document.getElementById('menu-search');
    const clearEl = document.getElementById('clear-search');
    const showAllBtn = document.getElementById('show-all-btn');
    if (!strip || !list) return;

    const cats = opts.onlyCategoryIds
      ? D.categories.filter((c) => opts.onlyCategoryIds.includes(c.id))
      : D.categories;
    const pool = ALL_ITEMS.filter((it) => cats.some((c) => c.id === it.categoryId));

    const st = {
      activeCat: opts.defaultCat || 'highlights',
      showAll: !!opts.defaultShowAll,
      price: 'all',
      query: '',
    };

    const hlCount = pool.filter((x) => x.highlight).length;
    strip.innerHTML = (hlCount > 0 && !opts.hideHighlights ? `<button class="cat-tab ${st.activeCat === 'highlights' && !st.showAll ? 'active' : ''}" type="button" data-cat="highlights" role="tab">Highlights<span class="cnt">${hlCount}</span></button>` : '') +
      cats.map((c) => `<button class="cat-tab ${st.activeCat === c.id && !st.showAll ? 'active' : ''}" type="button" data-cat="${c.id}" role="tab">${A.esc(c.name)}<span class="cnt">${c.items.length}</span></button>`).join('');

    const syncBtns = () => {
      strip.querySelectorAll('.cat-tab').forEach((b) => b.classList.toggle('active', !st.showAll && b.dataset.cat === st.activeCat));
      if (showAllBtn) showAllBtn.textContent = st.showAll ? 'Compact tabbed view' : `Show all ${pool.length} items`;
    };

    const matchPrice = (p) => {
      if (st.price === 'under150') return p < 150;
      if (st.price === 'mid') return p >= 150 && p <= 260;
      if (st.price === 'above260') return p > 260;
      return true;
    };

    const render = (anim = false) => {
      const searching = st.query.length > 0;
      const sections = [];
      let shown = 0;

      if (!searching && !st.showAll && st.activeCat === 'highlights') {
        const items = pool.filter((it) => it.highlight && matchPrice(it.price));
        shown = items.length;
        if (items.length) {
          sections.push(`<div class="menu-category-block">
            <h3 class="menu-cat-title">Chef &amp; Guest Highlights <span>${items.length} items</span></h3>
            <div class="menu-rows">${items.map((it) => renderMenuRow(it, opts)).join('')}</div>
          </div>`);
        }
      } else {
        cats.forEach((c) => {
          if (!searching && !st.showAll && c.id !== st.activeCat) return;
          const items = c.items.filter((it) => {
            if (!matchPrice(it.price)) return false;
            if (searching) return `${it.name} ${it.desc} ${c.name}`.toLowerCase().includes(st.query);
            return true;
          }).map((it) => ({ ...it, categoryName: c.name }));
          if (!items.length) return;
          shown += items.length;
          sections.push(`<div class="menu-category-block">
            <h3 class="menu-cat-title">${A.esc(c.name)} <span>${items.length} ${items.length === 1 ? 'item' : 'items'}</span></h3>
            <div class="menu-rows">${items.map((it) => renderMenuRow(it, opts)).join('')}</div>
          </div>`);
        });
      }

      list.innerHTML = sections.length
        ? sections.join('')
        : `<div style="padding:36px 0;text-align:center;color:var(--ink-dark-muted);">No dishes match that filter — clear search or choose another price range.</div>`;

      if (anim && window.gsap) {
        window.gsap.fromTo(list.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.03, clearProps: 'transform,opacity' });
      }
      if (countEl) {
        countEl.textContent = searching
          ? `Found ${shown} items across ${sections.length} categories`
          : st.showAll
            ? `Showing all ${shown} of ${pool.length} items`
            : `Showing ${shown} items`;
      }
    };

    strip.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      st.activeCat = b.dataset.cat; st.showAll = false;
      syncBtns(); render(true);
    });
    document.querySelectorAll('[data-price]').forEach((b) => {
      b.addEventListener('click', () => {
        st.price = b.dataset.price;
        document.querySelectorAll('[data-price]').forEach((x) => x.classList.toggle('active', x === b));
        render(true);
      });
    });
    searchEl?.addEventListener('input', () => {
      st.query = searchEl.value.trim().toLowerCase();
      clearEl?.classList.toggle('show', st.query.length > 0);
      render(false);
    });
    clearEl?.addEventListener('click', () => {
      if (searchEl) searchEl.value = '';
      st.query = ''; clearEl.classList.remove('show'); render(true);
    });
    showAllBtn?.addEventListener('click', () => {
      st.showAll = !st.showAll; syncBtns(); render(true);
    });

    bindDishModalClicks(list);
    A.subscribe(() => render(false));
    render(false);
  }

  // ── PAGE CONTROLLERS ──
  function initHome() {
    mountPopularTimes();
    mountSignatureGrid('home-sig-grid', A.SIGNATURES.slice(0, 4));
    document.getElementById('reset-cup-btn')?.addEventListener('click', () => {
      window.resetAmohaCup?.();
      A.toast('3D Studio view reset');
    });
  }

  function initSpace() {
    const grid = document.getElementById('space-gallery');
    if (!grid) return;
    const items = A.GALLERY_ITEMS.filter((x) => x.cat === 'ambience' || x.cat === 'turf');
    grid.innerHTML = items.map((it, i) => `
      <figure class="masonry-item" data-lb="${i}">
        <img src="${U(it.src)}" alt="${A.esc(it.title)}" loading="lazy" decoding="async" />
        <figcaption class="masonry-cap"><small>${A.esc(it.label)}</small>${A.esc(it.title)}</figcaption>
      </figure>
    `).join('');
    grid.addEventListener('click', (e) => {
      const m = e.target.closest('[data-lb]');
      if (m) window.AMOHA_UI?.openLightbox(items, Number(m.dataset.lb));
    });
  }

  function initMenuPage() {
    mountMenuExplorer({ defaultCat: 'highlights', defaultShowAll: false });
  }

  function initBeveragesPage() {
    mountSignatureGrid('bev-featured-grid', A.SIGNATURES.filter((s) => ['Cold Coffee with Brownie', 'Cappuccino', 'Virgin Mojito'].includes(s.name)));
    mountMenuExplorer({
      onlyCategoryIds: ['hot-coffee', 'cold-coffee', 'iced-tea', 'shakes', 'mocktails'],
      defaultCat: 'hot-coffee',
      defaultShowAll: true,
      hideHighlights: true,
    });
  }

  function initSignaturePage() {
    mountSignatureGrid('full-sig-grid', A.SIGNATURES);
    const pairHost = document.getElementById('sig-pairings');
    if (pairHost) {
      const pairs = [
        { k: 'Dusk Brew', t: 'Cappuccino & Butter Toast', d: 'Velvety espresso foam paired with golden toasted bread.', items: [{ name: 'Cappuccino', price: 130 }, { name: 'Butter Toast', price: 80 }] },
        { k: 'Wok Duo', t: 'Schezwan & Honey Potato', d: 'Both official menu highlights together on one plate.', items: [{ name: 'Schezwan Noodles', price: 220 }, { name: 'Honey Chilli Potato (Crispy)', price: 240 }] },
        { k: 'Italian Evening', t: 'Margherita & Arrabiata', d: 'Gooey mozzarella pizza beside spicy red-sauce pasta.', items: [{ name: 'Loaded Margherita Pizza', price: 280 }, { name: 'Pasta Arrabiata (Red)', price: 280 }] },
        { k: 'Sweet Chill', t: 'Cold Coffee & Brownie', d: 'Brownie cold coffee finished with warm Brownie & Icecream.', items: [{ name: 'Cold Coffee with Brownie', price: 180 }, { name: 'Brownie with Icecream', price: 180 }] },
      ];
      pairHost.innerHTML = pairs.map((p, i) => `
        <article class="pillar-card">
          <small>${A.esc(p.k)}</small>
          <h3>${A.esc(p.t)}</h3>
          <p>${A.esc(p.d)}</p>
          <div style="margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;border-top:1px dashed var(--line-dark);">
            <strong style="font-family:var(--mono);">₹${p.items.reduce((s, x) => s + x.price, 0)}</strong>
            <button class="row-add-btn" type="button" data-add-pair="${i}">+ Add Pair</button>
          </div>
        </article>
      `).join('');
      pairHost.addEventListener('click', (e) => {
        const b = e.target.closest('[data-add-pair]');
        if (!b) return;
        const p = pairs[Number(b.dataset.addPair)];
        p.items.forEach((it) => A.addItem(it.name, it.price, 1));
        A.toast(`Added ${p.t}`);
      });
    }
  }

  function initTurfPage() {
    const comboHost = document.getElementById('turf-combos-preview');
    if (!comboHost) return;
    comboHost.innerHTML = Object.entries(A.SQUAD_COMBOS).map(([k, v]) => {
      const c = A.computeCombo(k, 4);
      return `
        <article class="pillar-card">
          <small>4-Player Estimate</small>
          <h3>${A.esc(v.label)}</h3>
          <p>${c.items.map((i) => `${i.qty}× ${i.name}`).join(' · ')}</p>
          <div style="margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;border-top:1px dashed var(--line-light);">
            <strong style="font-family:var(--mono);color:var(--gold-soft);">₹${c.total} <span style="font-size:0.65rem;color:var(--ink-light-dim);">~₹${Math.round(c.total / 4)}/pp</span></strong>
            <button class="row-add-btn light" type="button" data-turf-combo="${k}">+ Add</button>
          </div>
        </article>
      `;
    }).join('');
    comboHost.addEventListener('click', (e) => {
      const b = e.target.closest('[data-turf-combo]');
      if (!b) return;
      const c = A.computeCombo(b.dataset.turfCombo, 4);
      c.items.forEach((it) => A.addItem(it.name, it.price, it.qty));
      A.toast(`Added ${c.label} combo`);
    });
  }

  function initTurfBookingPage() {
    const st = { team: 6, dur: '1 hr', slot: '9:00 PM', vibe: 'wok' };
    const dateEl = document.getElementById('tb-date');
    if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];

    const renderSummary = () => {
      const c = A.computeCombo(st.vibe, st.team);
      document.getElementById('tb-combo-list').innerHTML = c.items.map((i) => `<li><span><strong>${i.qty}×</strong> ${A.esc(i.name)}</span><span>₹${i.qty * i.price}</span></li>`).join('');
      document.getElementById('tb-food-total').textContent = `₹${c.total.toLocaleString('en-IN')}`;
      document.getElementById('tb-pp').textContent = `~₹${Math.round(c.total / st.team)} / player (food only)`;
      document.getElementById('tb-slot-echo').textContent = `${dateEl?.value || 'Selected date'} · ${st.slot} (${st.dur}) · ${st.team} players`;
    };

    document.getElementById('tb-teams')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-team]'); if (!b) return;
      st.team = Number(b.dataset.team);
      document.querySelectorAll('[data-team]').forEach((x) => x.classList.toggle('active', x === b));
      renderSummary();
    });
    document.getElementById('tb-durs')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dur]'); if (!b) return;
      st.dur = b.dataset.dur;
      document.querySelectorAll('[data-dur]').forEach((x) => x.classList.toggle('active', x === b));
      renderSummary();
    });
    document.getElementById('tb-slots')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-slot]'); if (!b) return;
      st.slot = b.dataset.slot;
      document.querySelectorAll('[data-slot]').forEach((x) => x.classList.toggle('active', x === b));
      renderSummary();
    });
    document.getElementById('tb-vibes')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-vibe]'); if (!b) return;
      st.vibe = b.dataset.vibe;
      document.querySelectorAll('[data-vibe]').forEach((x) => x.classList.toggle('active', x === b));
      renderSummary();
    });
    dateEl?.addEventListener('change', renderSummary);

    document.getElementById('tb-add-food-btn')?.addEventListener('click', () => {
      const c = A.computeCombo(st.vibe, st.team);
      c.items.forEach((it) => A.addItem(it.name, it.price, it.qty));
      A.toast(`Added ${c.label} (${st.team} players) to tray`);
    });

    document.getElementById('tb-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('tb-name').value.trim();
      if (!name) return A.toast('Please enter your name');
      const ref = A.makeRef('TRF');
      const c = A.computeCombo(st.vibe, st.team);
      const text = `AMOHA Turf Booking (DEMO PREVIEW)\nRef: ${ref}\nName: ${name}\nDate: ${dateEl.value}\nSlot: ${st.slot} (${st.dur})\nPlayers: ${st.team}\nFood Combo: ${c.label} (est. ₹${c.total})\nTurf Court Fee: Confirm at venue (not listed online)\n${D.brand.address}`;
      const out = document.getElementById('tb-confirm');
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-ticket">
          <span class="demo-banner">DEMO BOOKING PREVIEW — NOT SENT TO VENUE</span>
          <div class="ref">${ref}</div>
          <div class="pass-grid">
            <div><small>Organizer</small>${A.esc(name)}</div>
            <div><small>Team Size</small>${st.team} players</div>
            <div><small>Date &amp; Slot</small>${A.esc(dateEl.value)} · ${A.esc(st.slot)}</div>
            <div><small>Duration</small>${A.esc(st.dur)}</div>
            <div><small>Food Estimate</small>₹${c.total.toLocaleString('en-IN')} (${A.esc(c.label)})</div>
            <div><small>Turf Fee</small>Confirm at venue</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-gold btn-sm" type="button" id="tb-copy-ref">Copy Summary</button>
            <a class="btn btn-sage btn-sm" href="${A.buildWhatsAppShareUrl(text)}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          </div>
        </div>
      `;
      document.getElementById('tb-copy-ref')?.addEventListener('click', () => A.copyText(text, 'Demo turf booking copied'));
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      A.toast(`Demo ref ${ref} generated`);
    });

    renderSummary();
  }

  function initEventsPage() {
    const dateEl = document.getElementById('ev-date');
    if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];
    document.getElementById('ev-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('ev-name').value.trim();
      const type = document.getElementById('ev-type').value;
      const guests = Number(document.getElementById('ev-guests').value || 0);
      const date = dateEl.value;
      const notes = document.getElementById('ev-notes').value.trim();
      if (!name || guests < 2) return A.toast('Enter your name and guest count (2+)');
      const ref = A.makeRef('EVT');
      const out = document.getElementById('ev-confirm');
      const summary = `AMOHA Event Enquiry (DEMO)\nRef: ${ref}\nName: ${name}\nEvent: ${type}\nGuests: ${guests}\nDate: ${date}${notes ? `\nNotes: ${notes}` : ''}\n${D.brand.address}`;
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-ticket">
          <span class="demo-banner">DEMO ENQUIRY PREVIEW — NOT SUBMITTED</span>
          <div class="ref">${ref}</div>
          <p style="font-size:0.9rem;">${A.esc(name)} · <strong>${A.esc(type)}</strong> for ${guests} guests on ${A.esc(date)}. Availability and setup options must be confirmed directly with Amoha.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-gold btn-sm" type="button" id="ev-copy">Copy Enquiry</button>
            <a class="btn btn-sage btn-sm" href="${A.buildWhatsAppShareUrl(summary)}" target="_blank" rel="noopener noreferrer">Share via WhatsApp</a>
          </div>
        </div>
      `;
      document.getElementById('ev-copy')?.addEventListener('click', () => A.copyText(summary, 'Event enquiry copied'));
      A.toast(`Demo enquiry ${ref} ready`);
    });
  }

  function initReservationPage() {
    const dateEl = document.getElementById('res-date');
    if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];

    const renderLive = () => {
      document.getElementById('res-sum-guests').textContent = `${document.getElementById('res-guests').value} guests`;
      document.getElementById('res-sum-date').textContent = dateEl.value || '—';
      document.getElementById('res-sum-time').textContent = document.getElementById('res-time').value;
      document.getElementById('res-sum-seat').textContent = document.getElementById('res-seat').value;
    };
    ['res-guests', 'res-date', 'res-time', 'res-seat'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', renderLive);
    });
    renderLive();

    document.getElementById('res-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('res-name').value.trim();
      if (!name) return A.toast('Please enter your name');
      const guests = document.getElementById('res-guests').value;
      const date = dateEl.value;
      const time = document.getElementById('res-time').value;
      const seat = document.getElementById('res-seat').value;
      const note = document.getElementById('res-note').value.trim();
      const ref = A.makeRef('RES');
      const summary = `AMOHA Reservation PREVIEW PASS (DEMO)\nRef: ${ref}\nGuest: ${name}\nParty: ${guests}\nDate & Time: ${date} · ${time}\nPreference: ${seat}${note ? `\nNotes: ${note}` : ''}\n${D.brand.address}`;

      const out = document.getElementById('res-pass-out');
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-ticket">
          <span class="demo-banner">PREVIEW PASS ONLY — NOT A CONFIRMED RESERVATION</span>
          <div class="ref">${ref}</div>
          <div class="pass-grid">
            <div><small>Guest Name</small>${A.esc(name)}</div>
            <div><small>Party Size</small>${A.esc(guests)} guests</div>
            <div><small>Date</small>${A.esc(date)}</div>
            <div><small>Time</small>${A.esc(time)}</div>
            <div><small>Seating Request</small>${A.esc(seat)}</div>
            <div><small>Location</small>Banjali Bypass Rd, Ratlam</div>
          </div>
          ${note ? `<p style="font-size:0.84rem;color:var(--ink-light-muted);">Special request: ${A.esc(note)}</p>` : ''}
          <p style="font-size:0.74rem;color:var(--ink-light-dim);">This pass has NOT been sent to the cafe. Save/print or share it directly with Amoha to confirm availability.</p>
          <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
            <button class="btn btn-gold btn-sm" type="button" id="res-print-btn">Print / Save PDF</button>
            <button class="btn btn-outline-light btn-sm" type="button" id="res-copy-btn">Copy Pass</button>
            <a class="btn btn-sage btn-sm" href="${A.buildWhatsAppShareUrl(summary)}" target="_blank" rel="noopener noreferrer">WhatsApp Share</a>
          </div>
        </div>
      `;
      document.getElementById('res-print-btn')?.addEventListener('click', () => window.print());
      document.getElementById('res-copy-btn')?.addEventListener('click', () => A.copyText(summary, 'Preview pass copied'));
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      A.toast(`Preview pass ${ref} created`);
    });
  }

  function initOrderPage() {
    mountMenuExplorer({ defaultCat: 'highlights', defaultShowAll: false, customize: true });

    // Delegate custom note addition on /order/
    document.getElementById('menu-list')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-order-custom]');
      if (!b) return;
      const pref = document.getElementById('ord-pref')?.value || '';
      A.addItem(b.dataset.orderCustom, Number(b.dataset.price), 1, pref);
      A.toast(`Added ${b.dataset.orderCustom}${pref ? ` (${pref})` : ''}`);
    });

    const renderSidebar = () => {
      const entries = A.getTrayEntries();
      const total = A.getTrayTotal();
      const qty = A.getTrayCount();
      const box = document.getElementById('ord-items');
      if (box) {
        box.innerHTML = entries.length
          ? entries.map((it) => `
              <div class="tray-row" style="border-color:var(--line-light);">
                <div>
                  <h4 style="color:var(--cream);font-size:1.05rem;">${A.esc(it.name)}</h4>
                  <small style="color:var(--ink-light-muted);">₹${it.price} × ${it.qty}${it.note ? ` · ${A.esc(it.note)}` : ''}</small>
                </div>
                <div class="stepper light" data-name="${A.esc(it.name)}" data-price="${it.price}">
                  <button type="button" class="dec">−</button><span>${it.qty}</span><button type="button" class="inc">+</button>
                </div>
              </div>
            `).join('')
          : `<p style="padding:18px 0;color:var(--ink-light-dim);font-size:0.86rem;">Your demo tray is empty. Tap + Add on any dish.</p>`;
      }
      document.getElementById('ord-count').textContent = `${qty} ${qty === 1 ? 'item' : 'items'}`;
      document.getElementById('ord-sub').textContent = `₹${total.toLocaleString('en-IN')}`;
      document.getElementById('ord-grand').textContent = `₹${total.toLocaleString('en-IN')}`;
    };

    A.subscribe(renderSidebar);
    renderSidebar();

    document.getElementById('ord-checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const entries = A.getTrayEntries();
      if (!entries.length) return A.toast('Add at least one item first');
      const name = document.getElementById('ord-name').value.trim();
      if (!name) return A.toast('Enter your name for demo summary');
      const ref = A.makeRef('ORD');
      const total = A.getTrayTotal();
      const summary = `AMOHA Demo Order Summary (NO PAYMENT)\nRef: ${ref}\nCustomer: ${name}\n${entries.map((it) => `${it.qty}× ${it.name}${it.note ? ` (${it.note})` : ''} — ₹${it.qty * it.price}`).join('\n')}\nSubtotal: ₹${total} (confirm final taxes/bill at venue)\n${D.brand.address}`;
      const out = document.getElementById('ord-confirm');
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-ticket" style="margin-top:14px;">
          <span class="demo-banner">DEMO ORDER — NO PAYMENT / NOT SENT TO CAFE</span>
          <div class="ref">${ref}</div>
          <p style="font-size:0.84rem;color:var(--ink-light-muted);">Prepared for <strong>${A.esc(name)}</strong> · ${entries.reduce((s, i) => s + i.qty, 0)} items · Subtotal ₹${total.toLocaleString('en-IN')}.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-gold btn-sm" type="button" id="ord-copy">Copy Order</button>
            <a class="btn btn-sage btn-sm" href="${A.buildWhatsAppShareUrl(summary)}" target="_blank" rel="noopener noreferrer">Share Summary</a>
          </div>
        </div>
      `;
      document.getElementById('ord-copy')?.addEventListener('click', () => A.copyText(summary, 'Demo order copied'));
      A.toast(`Demo order ${ref} created`);
    });
  }

  function initGalleryPage() {
    const grid = document.getElementById('masonry-grid');
    if (!grid) return;
    let active = 'all';
    const render = () => {
      const items = active === 'all' ? A.GALLERY_ITEMS : A.GALLERY_ITEMS.filter((it) => it.cat === active);
      grid.innerHTML = items.map((it, idx) => `
        <figure class="masonry-item" data-glb="${idx}">
          <img src="${U(it.src)}" alt="${A.esc(it.title)}" loading="lazy" decoding="async" />
          <figcaption class="masonry-cap"><small>${A.esc(it.label)}</small>${A.esc(it.title)}</figcaption>
        </figure>
      `).join('');
      grid.onclick = (e) => {
        const m = e.target.closest('[data-glb]');
        if (m) window.AMOHA_UI?.openLightbox(items, Number(m.dataset.glb));
      };
    };
    document.getElementById('gallery-filters')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-gcat]'); if (!b) return;
      active = b.dataset.gcat;
      document.querySelectorAll('[data-gcat]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    });
    render();
  }

  function initContactPage() {
    document.getElementById('ct-copy-addr')?.addEventListener('click', () => A.copyText(D.brand.address, 'Address copied'));
    document.getElementById('ct-maps')?.addEventListener('click', () => A.copyText(D.brand.mapsUrl, 'Maps link copied'));
    document.getElementById('ct-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('ct-name').value.trim();
      const msg = document.getElementById('ct-msg').value.trim();
      if (!name || !msg) return A.toast('Please enter name and message');
      const ref = A.makeRef('MSG');
      const out = document.getElementById('ct-confirm');
      const full = `AMOHA Contact Enquiry (DEMO)\nRef: ${ref}\nFrom: ${name}\nMessage: ${msg}`;
      out.style.display = 'block';
      out.innerHTML = `
        <div class="pass-ticket" style="margin-top:16px;">
          <span class="demo-banner">DEMO ENQUIRY — NO EMAIL / SERVER CONNECTED</span>
          <div class="ref">${ref}</div>
          <p style="font-size:0.86rem;color:var(--ink-light-muted);">Copy or share this note via WhatsApp or visit Amoha on Banjali Bypass Rd, Ratlam.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-gold btn-sm" type="button" id="ct-copy-msg">Copy Message</button>
            <a class="btn btn-sage btn-sm" href="${A.buildWhatsAppShareUrl(full)}" target="_blank" rel="noopener noreferrer">Share via WhatsApp</a>
          </div>
        </div>
      `;
      document.getElementById('ct-copy-msg')?.addEventListener('click', () => A.copyText(full, 'Enquiry copied'));
      A.toast(`Demo message ${ref} prepared`);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const map = {
      home: initHome,
      space: initSpace,
      menu: initMenuPage,
      beverages: initBeveragesPage,
      signature: initSignaturePage,
      turf: initTurfPage,
      'turf-booking': initTurfBookingPage,
      events: initEventsPage,
      reservation: initReservationPage,
      order: initOrderPage,
      gallery: initGalleryPage,
      contact: initContactPage,
    };
    map[page]?.();
  });
})();
