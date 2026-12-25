/**
 * AMOHA Shared Layout Shell
 * Injects consistent Header (with Menu & Experiences dropdowns + Mobile Drawer),
 * Footer (all 13 routes), Slide-over Order Tray, Dish Quick-View Modal,
 * Full-Screen Lightbox, Floating Quick-Tray Bar & Floating WhatsApp Share Button.
 */
(function () {
  'use strict';

  const A = window.AMOHA;
  const D = window.AMOHA_DATA;
  if (!A || !D) return;

  const page = document.body.dataset.page || 'home';
  const isActive = (keys) => keys.includes(page) ? 'active' : '';
  const ddActive = (keys) => keys.includes(page) ? 'is-active' : '';
  const U = (p) => A.url(p);

  function mountShell() {
    // Grain overlay
    if (!document.querySelector('.grain')) {
      const g = document.createElement('div');
      g.className = 'grain';
      g.setAttribute('aria-hidden', 'true');
      document.body.prepend(g);
    }

    // Header
    const headerHost = document.getElementById('site-header-host');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header" id="site-header">
          <div class="header-inner">
            <a class="brand" href="${U('')}">
              <span class="brand-mark" aria-hidden="true">A</span>
              <span class="brand-text">
                <strong>AMOHA</strong>
                <span>Cafe &amp; Turf</span>
              </span>
            </a>

            <nav class="desk-nav" aria-label="Primary navigation">
              <a href="${U('')}" class="${isActive(['home'])}">Home</a>
              <a href="${U('about/')}" class="${isActive(['about'])}">About</a>

              <div class="nav-dd ${ddActive(['menu', 'beverages', 'signature', 'order'])}">
                <button class="nav-dd-trigger" type="button" aria-haspopup="true">
                  Menu <span class="nav-dd-caret">▾</span>
                </button>
                <div class="nav-dd-panel" role="menu">
                  <a href="${U('menu/')}" class="${isActive(['menu'])}"><strong>Food Menu</strong><span>All 23 categories · 102 dishes</span></a>
                  <a href="${U('beverages/')}" class="${isActive(['beverages'])}"><strong>Coffee &amp; Beverages</strong><span>Hot, Cold, Shakes &amp; Mocktails</span></a>
                  <a href="${U('signature/')}" class="${isActive(['signature'])}"><strong>Signature Collection</strong><span>Highlights &amp; chef pairings</span></a>
                  <a href="${U('order/')}" class="${isActive(['order'])}"><strong>Order Online (Demo)</strong><span>Digital tray &amp; demo checkout</span></a>
                </div>
              </div>

              <div class="nav-dd ${ddActive(['space', 'turf', 'turf-booking', 'events'])}">
                <button class="nav-dd-trigger" type="button" aria-haspopup="true">
                  Experiences <span class="nav-dd-caret">▾</span>
                </button>
                <div class="nav-dd-panel" role="menu">
                  <a href="${U('space/')}" class="${isActive(['space'])}"><strong>Our Space</strong><span>Ambience &amp; seating moods</span></a>
                  <a href="${U('turf/')}" class="${isActive(['turf'])}"><strong>Amoha Turf</strong><span>Evening play &amp; squad rules</span></a>
                  <a href="${U('turf-booking/')}" class="${isActive(['turf-booking'])}"><strong>Turf Booking (Demo)</strong><span>Slots &amp; combo estimator</span></a>
                  <a href="${U('events/')}" class="${isActive(['events'])}"><strong>Events &amp; Celebrations</strong><span>Gatherings &amp; demo enquiry</span></a>
                </div>
              </div>

              <a href="${U('reservation/')}" class="${isActive(['reservation'])}">Reservations</a>
              <a href="${U('gallery/')}" class="${isActive(['gallery'])}">Gallery</a>
              <a href="${U('contact/')}" class="${isActive(['contact'])}">Contact</a>
            </nav>

            <div class="header-actions">
              <button class="pill-btn" id="open-tray-btn" type="button" aria-label="Open order tray">
                <span>Tray</span>
                <span class="tray-badge" id="hdr-tray-count">0</span>
              </button>
              <a class="pill-btn solid hide-xs magnetic" href="${U('order/')}">Order</a>
              <button class="menu-toggle" id="open-mobile-nav" type="button" aria-label="Open navigation menu">≡</button>
            </div>
          </div>
          <div class="scroll-thread" id="scroll-thread" aria-hidden="true"></div>
        </header>

        <div class="mobile-nav" id="mobile-nav" aria-hidden="true">
          <div class="mobile-nav-head">
            <a class="brand" href="${U('')}">
              <span class="brand-mark">A</span>
              <span class="brand-text"><strong>AMOHA</strong><span>Cafe &amp; Turf</span></span>
            </a>
            <button class="mobile-nav-close" id="close-mobile-nav" type="button" aria-label="Close navigation menu">×</button>
          </div>
          <div class="mobile-nav-groups">
            <div class="mobile-nav-group">
              <small>Discover</small>
              <div class="mobile-nav-links">
                <a href="${U('')}" class="${isActive(['home'])}">Home</a>
                <a href="${U('about/')}" class="${isActive(['about'])}">About Amoha</a>
                <a href="${U('space/')}" class="${isActive(['space'])}">Our Space</a>
                <a href="${U('gallery/')}" class="${isActive(['gallery'])}">Gallery &amp; Reviews</a>
              </div>
            </div>
            <div class="mobile-nav-group">
              <small>Culinary</small>
              <div class="mobile-nav-links">
                <a href="${U('menu/')}" class="${isActive(['menu'])}">Food Menu</a>
                <a href="${U('beverages/')}" class="${isActive(['beverages'])}">Beverages</a>
                <a href="${U('signature/')}" class="${isActive(['signature'])}">Signatures</a>
                <a href="${U('order/')}" class="${isActive(['order'])}">Order Online</a>
              </div>
            </div>
            <div class="mobile-nav-group">
              <small>Turf, Events &amp; Visit</small>
              <div class="mobile-nav-links">
                <a href="${U('turf/')}" class="${isActive(['turf'])}">Amoha Turf</a>
                <a href="${U('turf-booking/')}" class="${isActive(['turf-booking'])}">Turf Booking</a>
                <a href="${U('events/')}" class="${isActive(['events'])}">Events</a>
                <a href="${U('contact/')}" class="${isActive(['contact'])}">Contact</a>
              </div>
            </div>
          </div>
          <div class="mobile-nav-ctas">
            <a class="btn btn-gold btn-sm" href="${U('reservation/')}">Reserve Table</a>
            <a class="btn btn-outline-light btn-sm" href="${U('order/')}">Order Tray</a>
          </div>
        </div>
      `;
    }

    // Footer
    const footerHost = document.getElementById('site-footer-host');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a class="brand" href="${U('')}">
                  <span class="brand-mark">A</span>
                  <span class="brand-text"><strong>AMOHA</strong><span>Cafe &amp; Turf · Ratlam</span></span>
                </a>
                <p style="margin-top:14px;font-size:0.88rem;color:var(--ink-light-muted);max-width:320px;">
                  Aesthetic cafe with a recreational turf serving handcrafted coffee and international cuisine.
                </p>
                <p style="margin-top:12px;font-family:var(--mono);font-size:0.68rem;color:var(--ink-light-dim);">
                  ${A.esc(D.brand.address)}<br />
                  Opens 2:00 PM · Peak 9:00 PM · 4.3★ (349 Google Reviews)
                </p>
              </div>
              <div class="footer-col">
                <h4>Explore</h4>
                <ul>
                  <li><a href="${U('')}">Home</a></li>
                  <li><a href="${U('about/')}">About Amoha</a></li>
                  <li><a href="${U('space/')}">Our Space</a></li>
                  <li><a href="${U('gallery/')}">Gallery &amp; Reviews</a></li>
                  <li><a href="${U('contact/')}">Contact &amp; Visit</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Culinary</h4>
                <ul>
                  <li><a href="${U('menu/')}">Food Menu (102)</a></li>
                  <li><a href="${U('beverages/')}">Coffee &amp; Beverages</a></li>
                  <li><a href="${U('signature/')}">Signature Collection</a></li>
                  <li><a href="${U('order/')}">Order Online (Demo)</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Experiences</h4>
                <ul>
                  <li><a href="${U('turf/')}">Amoha Turf</a></li>
                  <li><a href="${U('turf-booking/')}">Turf Booking (Demo)</a></li>
                  <li><a href="${U('events/')}">Events &amp; Celebrations</a></li>
                  <li><a href="${U('reservation/')}">Table Reservations</a></li>
                </ul>
              </div>
            </div>
            <div class="footer-giant" aria-hidden="true">AMOHA</div>
            <div class="footer-bottom">
              <span>© ${new Date().getFullYear()} Amoha cafe and turf · Ratlam, Madhya Pradesh 457001</span>
              <span>Demo showcase · Frontend-only interactive experience</span>
            </div>
          </div>
        </footer>
      `;
    }

    // Shared Interactive Overlays (Tray Drawer, Quick-View, Lightbox, Quick-Tray Bar, WhatsApp Share FAB)
    const waText = `Hi! Sharing Amoha cafe and turf (Banjali Bypass Rd, Ratlam 457001) — ${window.location.href}`;
    const overlays = document.createElement('div');
    overlays.innerHTML = `
      <div class="quick-tray-bar" id="quick-tray-bar" aria-live="polite">
        <span id="quick-tray-text">0 items · ₹0</span>
        <button class="btn btn-gold btn-sm" id="quick-tray-open" type="button" style="padding:6px 13px;">View Tray</button>
      </div>

      <a class="wa-fab" href="${A.buildWhatsAppShareUrl(waText)}" target="_blank" rel="noopener noreferrer" aria-label="Share Amoha via WhatsApp" title="Share via WhatsApp (pick contact)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      </a>

      <div class="backdrop" id="global-backdrop"></div>

      <aside class="tray-drawer" id="tray-drawer" aria-hidden="true" aria-label="Order tray">
        <div class="drawer-head">
          <h3>Your Tray</h3>
          <button class="x-btn" id="close-tray-btn" type="button" aria-label="Close tray">×</button>
        </div>
        <div class="drawer-body" id="drawer-tray-list"></div>
        <div class="drawer-foot">
          <div class="summary-line">
            <span>Subtotal (<span id="drawer-tray-qty">0</span> items)</span>
            <strong id="drawer-tray-total" style="font-size:1.05rem;">₹0</strong>
          </div>
          <div class="summary-line">
            <span>Split for
              <select id="drawer-split-sel" aria-label="Guests to split bill" style="background:var(--paper);color:var(--ink-dark);border:1px solid rgba(22,17,13,0.22);border-radius:6px;padding:2px 6px;">
                <option value="1">1</option><option value="2" selected>2</option><option value="4">4</option><option value="6">6</option><option value="8">8</option>
              </select> guests
            </span>
            <strong id="drawer-tray-pp">₹0 / person</strong>
          </div>
          <div id="drawer-tray-hint" style="font-size:0.74rem;color:var(--ink-dark-muted);">Add items to estimate your visit.</div>
          <div style="display:flex;gap:8px;">
            <a class="btn btn-ink btn-sm" href="${U('order/')}" style="flex:1;">Demo Checkout</a>
            <button class="btn btn-gold btn-sm" id="drawer-copy-btn" type="button" style="flex:1;">Copy List</button>
          </div>
          <button class="row-add-btn" id="drawer-clear-btn" type="button" style="width:100%;">Clear Tray</button>
        </div>
      </aside>

      <div class="modal" id="dish-modal" role="dialog" aria-modal="true" aria-labelledby="dish-modal-title" aria-hidden="true">
        <div class="modal-head">
          <h3 id="dish-modal-title">Dish Details</h3>
          <button class="x-btn" id="close-dish-modal" type="button" aria-label="Close dish modal">×</button>
        </div>
        <div class="modal-body" id="dish-modal-body"></div>
      </div>

      <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Full screen photo viewer" aria-hidden="true">
        <button class="lightbox-ctrl lightbox-close" id="lb-close" type="button" aria-label="Close viewer">×</button>
        <button class="lightbox-ctrl lightbox-prev" id="lb-prev" type="button" aria-label="Previous photo">‹</button>
        <img id="lb-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" />
        <div class="lightbox-caption" id="lb-cap"></div>
        <button class="lightbox-ctrl lightbox-next" id="lb-next" type="button" aria-label="Next photo">›</button>
      </div>
    `;
    document.body.appendChild(overlays);
  }

  function bindGlobalEvents() {
    const backdrop = document.getElementById('global-backdrop');
    const drawer = document.getElementById('tray-drawer');
    const dishModal = document.getElementById('dish-modal');
    const mobileNav = document.getElementById('mobile-nav');
    const lb = document.getElementById('lightbox');

    const closeAll = () => {
      backdrop?.classList.remove('open');
      drawer?.classList.remove('open');
      drawer?.setAttribute('aria-hidden', 'true');
      dishModal?.classList.remove('open');
      dishModal?.setAttribute('aria-hidden', 'true');
      mobileNav?.classList.remove('is-open');
      mobileNav?.setAttribute('aria-hidden', 'true');
      lb?.classList.remove('open');
      lb?.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('locked');
    };
    const openTray = () => {
      closeAll();
      backdrop?.classList.add('open');
      drawer?.classList.add('open');
      drawer?.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
    };

    window.AMOHA_UI = {
      closeAll,
      openTray,
      openDishModal(item) {
        closeAll();
        document.getElementById('dish-modal-title').textContent = item.name;
        document.getElementById('dish-modal-body').innerHTML = `
          ${item.img ? `<img class="dish-modal-img" src="${U(item.img)}" alt="${A.esc(item.alt || item.name)}" />` : ''}
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
            <span style="font-family:var(--mono);font-size:0.66rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold-deep);">${A.esc(item.tag || item.categoryName || 'Amoha Menu')}</span>
            <strong style="font-family:var(--mono);font-size:1.1rem;">₹${item.price}</strong>
          </div>
          <p style="font-size:0.94rem;color:var(--ink-dark-muted);">${A.esc(item.desc)}</p>
          ${item.pair ? `<div style="margin-top:12px;padding:10px 12px;border-radius:8px;background:rgba(207,158,87,0.12);font-size:0.82rem;color:#734d1d;">✦ ${A.esc(item.pair)}</div>` : ''}
          <button class="btn btn-gold" type="button" style="width:100%;margin-top:16px;" data-add="${A.esc(item.name)}" data-price="${item.price}" id="modal-add-close">+ Add to Tray · ₹${item.price}</button>
        `;
        backdrop?.classList.add('open');
        dishModal?.classList.add('open');
        dishModal?.setAttribute('aria-hidden', 'false');
        document.body.classList.add('locked');
        document.getElementById('modal-add-close')?.addEventListener('click', closeAll);
      },
      openLightbox(items, startIdx = 0) {
        if (!items?.length) return;
        let idx = startIdx;
        const show = () => {
          const it = items[idx];
          document.getElementById('lb-img').src = U(it.src);
          document.getElementById('lb-img').alt = it.title;
          document.getElementById('lb-cap').innerHTML = `${A.esc(it.title)} <span style="display:block;font-family:var(--mono);font-size:0.66rem;color:var(--gold-soft);letter-spacing:0.12em;">${A.esc(it.label)} · ${idx + 1} / ${items.length}</span>`;
        };
        closeAll();
        show();
        lb?.classList.add('open');
        lb?.setAttribute('aria-hidden', 'false');
        document.body.classList.add('locked');
        document.getElementById('lb-prev').onclick = () => { idx = (idx - 1 + items.length) % items.length; show(); };
        document.getElementById('lb-next').onclick = () => { idx = (idx + 1) % items.length; show(); };
      },
    };

    document.getElementById('open-tray-btn')?.addEventListener('click', openTray);
    document.getElementById('quick-tray-open')?.addEventListener('click', openTray);
    document.getElementById('close-tray-btn')?.addEventListener('click', closeAll);
    document.getElementById('close-dish-modal')?.addEventListener('click', closeAll);
    document.getElementById('lb-close')?.addEventListener('click', closeAll);
    backdrop?.addEventListener('click', closeAll);

    document.getElementById('open-mobile-nav')?.addEventListener('click', () => {
      mobileNav?.classList.add('is-open');
      mobileNav?.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
    });
    document.getElementById('close-mobile-nav')?.addEventListener('click', closeAll);
    mobileNav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeAll));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
      if (lb?.classList.contains('open')) {
        if (e.key === 'ArrowRight') document.getElementById('lb-next')?.click();
        if (e.key === 'ArrowLeft') document.getElementById('lb-prev')?.click();
      }
    });

    // Global Add / Qty Delegation
    document.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      if (add) {
        A.addItem(add.dataset.add, Number(add.dataset.price), 1);
        A.toast(`Added ${add.dataset.add}`);
        return;
      }
      const inc = e.target.closest('.stepper .inc');
      if (inc) {
        const b = inc.closest('.stepper');
        A.addItem(b.dataset.name, Number(b.dataset.price), 1);
        return;
      }
      const dec = e.target.closest('.stepper .dec');
      if (dec) {
        const b = dec.closest('.stepper');
        A.addItem(b.dataset.name, Number(b.dataset.price), -1);
      }
    });

    document.getElementById('drawer-split-sel')?.addEventListener('change', syncTrayUI);
    document.getElementById('drawer-clear-btn')?.addEventListener('click', () => {
      A.clearTray();
      A.toast('Tray cleared');
    });
    document.getElementById('drawer-copy-btn')?.addEventListener('click', () => {
      const entries = A.getTrayEntries();
      if (!entries.length) return A.toast('Tray is empty');
      const total = A.getTrayTotal();
      A.copyText([
        'Amoha cafe and turf — Tray Summary (Demo)',
        ...entries.map((it) => `${it.qty}× ${it.name} — ₹${it.qty * it.price}`),
        `Subtotal: ₹${total}`,
      ].join('\n'), 'Order summary copied');
    });

    A.subscribe(syncTrayUI);
    syncTrayUI();
  }

  function syncTrayUI() {
    const entries = A.getTrayEntries();
    const qty = A.getTrayCount();
    const total = A.getTrayTotal();

    const hc = document.getElementById('hdr-tray-count');
    if (hc) hc.textContent = qty;
    const dq = document.getElementById('drawer-tray-qty');
    if (dq) dq.textContent = qty;
    const dt = document.getElementById('drawer-tray-total');
    if (dt) dt.textContent = `₹${total.toLocaleString('en-IN')}`;

    const qbar = document.getElementById('quick-tray-bar');
    const qtxt = document.getElementById('quick-tray-text');
    if (qbar && qtxt) {
      qtxt.textContent = `${qty} ${qty === 1 ? 'item' : 'items'} · ₹${total.toLocaleString('en-IN')}`;
      // Hide floating bar on /order/ where sticky tray already sits
      qbar.classList.toggle('show', qty > 0 && page !== 'order');
    }

    const split = Number(document.getElementById('drawer-split-sel')?.value || 2);
    const pp = split > 0 ? Math.round(total / split) : total;
    const dpp = document.getElementById('drawer-tray-pp');
    if (dpp) dpp.textContent = `₹${pp.toLocaleString('en-IN')} / person`;

    const hint = document.getElementById('drawer-tray-hint');
    if (hint) {
      if (!qty) hint.textContent = 'Add items from the menu to estimate your visit.';
      else if (pp >= 200 && pp <= 400) hint.textContent = 'Inside Amoha’s ₹200–400/person average.';
      else if (pp < 200) hint.textContent = 'Under ₹200/person — room for coffee or dessert.';
      else hint.textContent = 'Generous spread — ideal for sharing!';
    }

    const list = document.getElementById('drawer-tray-list');
    if (!list) return;
    if (!entries.length) {
      list.innerHTML = `<p style="padding:34px 0;text-align:center;color:var(--ink-dark-muted);">Your tray is empty.<br/><a href="${U('menu/')}" style="color:var(--gold-deep);font-weight:600;">Explore Food Menu →</a></p>`;
      return;
    }
    list.innerHTML = entries.map((it) => `
      <div class="tray-row">
        <div>
          <h4>${A.esc(it.name)}</h4>
          <small>₹${it.price} × ${it.qty} = ₹${it.price * it.qty}${it.note ? ` · ${A.esc(it.note)}` : ''}</small>
        </div>
        <div class="stepper" data-name="${A.esc(it.name)}" data-price="${it.price}">
          <button type="button" class="dec" aria-label="Decrease">−</button>
          <span>${it.qty}</span>
          <button type="button" class="inc" aria-label="Increase">+</button>
        </div>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountShell();
    bindGlobalEvents();
  });
})();
