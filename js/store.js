/**
 * AMOHA Shared Store & Utilities
 * Preserves existing localStorage tray across all 13 pages (amoha_tray_v3).
 */
(function () {
  'use strict';

  const TRAY_KEY = 'amoha_tray_v3';

  function loadTray() {
    try {
      const raw = localStorage.getItem(TRAY_KEY);
      if (raw) return JSON.parse(raw) || {};
      const legacy = localStorage.getItem('amoha_tray_v2') || localStorage.getItem('amoha_tray_v1');
      return legacy ? (JSON.parse(legacy) || {}) : {};
    } catch {
      return {};
    }
  }

  let tray = loadTray();
  const listeners = new Set();

  function save() {
    try { localStorage.setItem(TRAY_KEY, JSON.stringify(tray)); } catch {}
    listeners.forEach((fn) => fn(tray));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function toast(msg) {
    let wrap = document.getElementById('toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toasts';
      wrap.className = 'toasts';
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.24s, transform 0.24s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 260);
    }, 2300);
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

  function getRoot() {
    return document.body?.dataset?.root || './';
  }

  function url(path) {
    const r = getRoot();
    if (!path || path === '/') return r;
    return r + path.replace(/^\/+/, '');
  }

  function isOpenIST() {
    try {
      const hh = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour12: false, hour: '2-digit' }), 10);
      return hh >= 14 && hh < 24;
    } catch {
      return false;
    }
  }

  // Verified signature & photo metadata shared across Home, Signatures, Beverages, Space, Gallery
  const SIGNATURES = [
    {
      name: 'Schezwan Noodles', price: 220, tag: 'Menu Highlight · Noodles',
      img: 'assets/noodles.jpg',
      alt: 'Wok-tossed Schezwan Noodles with crisp vegetables and chopsticks',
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
      alt: 'Swirling chilled Cold Coffee over ice on a warm wooden counter',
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
      alt: 'Spiced crunchy Maggi plate garnished with lime, chili, and fresh herbs',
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

  const GALLERY_ITEMS = [
    { src: 'assets/espresso-moody.jpg', title: 'Evening Cappuccino Pour', cat: 'coffee', label: 'Coffee & Drinks' },
    { src: 'assets/coffee-table.jpg', title: 'Latte & Cold Brew Table', cat: 'ambience', label: 'Ambience' },
    { src: 'assets/turf-night.jpg', title: 'Floodlit Night Turf Arena', cat: 'turf', label: 'Turf' },
    { src: 'assets/noodles.jpg', title: 'Schezwan Wok Noodles', cat: 'food', label: 'Food' },
    { src: 'assets/dining-warm.jpg', title: 'Candlelit Evening Gatherings', cat: 'ambience', label: 'Events' },
    { src: 'assets/cold-coffee.jpg', title: 'Iced Cold Coffee Swirl', cat: 'coffee', label: 'Coffee & Drinks' },
    { src: 'assets/pizza.jpg', title: 'Wood-Fired Margherita Pizza', cat: 'food', label: 'Food' },
    { src: 'assets/roast-mood.jpg', title: 'Handcrafted Pour-Over Bar', cat: 'coffee', label: 'Coffee & Drinks' },
    { src: 'assets/celebration-table.jpg', title: 'Signature Dining Tables', cat: 'ambience', label: 'Space' },
    { src: 'assets/mojito.jpg', title: 'Mint & Lime Virgin Mojito', cat: 'coffee', label: 'Coffee & Drinks' },
    { src: 'assets/pasta.jpg', title: 'Pasta Arrabiata (Red)', cat: 'food', label: 'Food' },
    { src: 'assets/spicy-noodles.jpg', title: 'Amoha Special Crunchy Maggi', cat: 'food', label: 'Food' },
    { src: 'assets/coffee-cup.jpg', title: 'Botanical Espresso Corner', cat: 'ambience', label: 'Space' },
    { src: 'assets/potato-fries.jpg', title: 'Crispy Seasoned Potato Starter', cat: 'food', label: 'Food' },
    { src: 'assets/brownie.jpg', title: 'Brownie with Icecream', cat: 'food', label: 'Dessert' },
  ];

  const SQUAD_COMBOS = {
    wok: {
      label: 'Wok & Coolers',
      items: [
        { name: 'Schezwan Noodles', price: 220, r: 0.5 },
        { name: 'Honey Chilli Potato (Crispy)', price: 240, r: 0.25 },
        { name: 'Virgin Mojito', price: 120, r: 1 },
      ],
    },
    pizza: {
      label: 'Pizza & Cold Coffee',
      items: [
        { name: 'Loaded Margherita Pizza', price: 280, r: 0.5 },
        { name: 'Pasta Arrabiata (Red)', price: 280, r: 0.25 },
        { name: 'Cold Coffee with Brownie', price: 180, r: 0.5 },
        { name: 'Lemon Iced Tea', price: 120, r: 0.5 },
      ],
    },
    sizzle: {
      label: 'Sizzler Feast',
      items: [
        { name: 'Veg Sizzler', price: 410, r: 0.25 },
        { name: 'Chinese Platter (4 Items)', price: 350, r: 0.25 },
        { name: 'Brownie with Icecream', price: 180, r: 0.5 },
        { name: 'Blue Lagoon', price: 140, r: 0.5 },
      ],
    },
  };

  window.AMOHA = {
    esc, toast, copyText, getRoot, url, isOpenIST,
    SIGNATURES, GALLERY_ITEMS, SQUAD_COMBOS,
    getTray: () => tray,
    getTrayEntries: () => Object.values(tray),
    getTrayCount: () => Object.values(tray).reduce((s, it) => s + it.qty, 0),
    getTrayTotal: () => Object.values(tray).reduce((s, it) => s + it.qty * it.price, 0),
    addItem(name, price, delta = 1, note = '') {
      if (!tray[name]) {
        if (delta <= 0) return;
        tray[name] = { name, price, qty: 0, note: note || '' };
      }
      tray[name].qty += delta;
      if (note) tray[name].note = note;
      if (tray[name].qty <= 0) delete tray[name];
      save();
    },
    clearTray() { tray = {}; save(); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    computeCombo(vibeKey, size) {
      const rec = SQUAD_COMBOS[vibeKey] || SQUAD_COMBOS.wok;
      const items = rec.items.map((it) => ({ ...it, qty: Math.max(1, Math.round(size * it.r)) }));
      return { label: rec.label, items, total: items.reduce((s, it) => s + it.qty * it.price, 0) };
    },
    makeRef(prefix) {
      return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    },
    buildWhatsAppShareUrl(msg) {
      // No phone number fabricated — opens WhatsApp message composer so user picks contact
      return `https://wa.me/?text=${encodeURIComponent(msg)}`;
    },
  };
})();
