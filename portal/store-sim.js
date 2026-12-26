const SIM_KEY = 'velora_sim_store_v1';

function defaultState(seedProducts = []) {
  return {
    storeName: 'VELORA',
    products: (seedProducts.length ? seedProducts.slice(0, 8) : [
      { id: 'vlr-001', title: 'VELORA Classic Oversized Tee', category: 'Tops', collection: 'Essentials', price: 38, stock: 42 },
      { id: 'vlr-002', title: 'VELORA Double-Breasted Wool Trench', category: 'Outerwear', collection: 'Outerwear', price: 240, stock: 4 },
      { id: 'vlr-003', title: 'VELORA Minimalist Leather Sneaker', category: 'Footwear', collection: 'Footwear', price: 145, stock: 18 },
    ]).map((p) => ({ ...p })),
    collections: ['New Arrivals', 'Outerwear', 'Essentials', 'Footwear', 'Accessories'],
    orders: [
      { id: '#1001', customer: 'Ayesha Khan', total: 278.0, status: 'Unfulfilled' },
      { id: '#1002', customer: 'Marcus Taylor', total: 145.0, status: 'Fulfilled' },
    ],
    discounts: [{ code: 'WELCOME10', percent: 10 }],
    theme: {
      announcement: 'Free shipping on orders over $100 · Use code WELCOME10',
      heroHeading: 'Effortless Form. Everyday Luxury.',
      heroSubtext: 'Minimalist wardrobe essentials crafted for modern silhouettes.',
      ctaText: 'Shop New Arrivals',
      accentColor: '#008060',
    },
  };
}

export function loadSimStore(seedProducts) {
  try {
    const raw = localStorage.getItem(SIM_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = defaultState(seedProducts);
  saveSimStore(init);
  return init;
}

export function saveSimStore(state) {
  try {
    localStorage.setItem(SIM_KEY, JSON.stringify(state));
  } catch {}
}

export function renderStoreLab(container, seedProducts = []) {
  let state = loadSimStore(seedProducts);
  let activeTab = 'home';
  let previewWidth = '100%';

  container.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'lesson-header';
  const h1 = document.createElement('h1');
  h1.textContent = 'VELORA Shopify Practice Lab (Simulated Admin + Storefront)';
  const sub = document.createElement('p');
  sub.textContent = 'Practice creating products, updating inventory, creating discounts, fulfilling orders, and customizing the Horizon Theme Editor. All changes update the Storefront Preview live.';
  header.append(h1, sub);
  container.appendChild(header);

  const shell = document.createElement('div');
  shell.className = 'sim-shell';
  const nav = document.createElement('aside');
  nav.className = 'sim-nav';
  const main = document.createElement('div');
  main.className = 'sim-main';
  shell.append(nav, main);
  container.appendChild(shell);

  const tabs = [
    ['home', 'Home & Verify'],
    ['products', 'Products'],
    ['collections', 'Collections'],
    ['inventory', 'Inventory'],
    ['orders', 'Orders'],
    ['discounts', 'Discounts'],
    ['theme', 'Theme Editor (Horizon)'],
    ['storefront', 'Live Storefront Preview'],
  ];

  function renderNav() {
    nav.innerHTML = '';
    for (const [id, label] of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sim-nav-btn${activeTab === id ? ' active' : ''}`;
      b.textContent = label;
      b.addEventListener('click', () => {
        activeTab = id;
        renderNav();
        renderMain();
      });
      nav.appendChild(b);
    }
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'sim-nav-btn';
    reset.textContent = '↺ Reset Practice Store';
    reset.addEventListener('click', () => {
      state = defaultState(seedProducts);
      saveSimStore(state);
      renderMain();
    });
    nav.appendChild(reset);
  }

  function renderStorefrontBox(targetEl) {
    const controls = document.createElement('div');
    controls.className = 'playground-toolbar';
    controls.style.marginBottom = '0.75rem';
    for (const [lbl, w] of [['Desktop (100%)', '100%'], ['Tablet (768px)', '768px'], ['Mobile (375px)', '375px']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.textContent = lbl;
      b.addEventListener('click', () => {
        previewWidth = w;
        sf.style.width = w;
      });
      controls.appendChild(b);
    }

    const sf = document.createElement('div');
    sf.className = 'sim-storefront';
    sf.style.width = previewWidth;

    const bar = document.createElement('div');
    bar.style.cssText = 'background:#111;color:#fff;text-align:center;padding:6px;font-size:12px;border-radius:6px;margin-bottom:10px;';
    bar.textContent = state.theme.announcement;

    const hero = document.createElement('div');
    hero.className = 'sim-sf-hero';
    const h2 = document.createElement('h2');
    h2.style.margin = '0 0 6px';
    h2.textContent = state.theme.heroHeading;
    const p = document.createElement('p');
    p.style.cssText = 'margin:0 0 12px;font-size:13px;color:#555;';
    p.textContent = state.theme.heroSubtext;
    const cta = document.createElement('span');
    cta.style.cssText = `display:inline-block;padding:8px 16px;border-radius:6px;color:#fff;font-size:13px;font-weight:600;background:${state.theme.accentColor};`;
    cta.textContent = state.theme.ctaText;
    hero.append(h2, p, cta);

    const grid = document.createElement('div');
    grid.className = 'sim-sf-grid';
    for (const prod of state.products) {
      const card = document.createElement('div');
      card.className = 'sim-sf-card';
      const title = document.createElement('strong');
      title.textContent = prod.title;
      const price = document.createElement('div');
      price.textContent = `$${Number(prod.price).toFixed(2)}`;
      const stock = document.createElement('small');
      stock.style.color = prod.stock === 0 ? '#dc2626' : prod.stock <= 5 ? '#ca8a04' : '#15803d';
      stock.textContent = prod.stock === 0 ? 'Sold Out' : prod.stock <= 5 ? `Only ${prod.stock} left` : 'In Stock';
      card.append(title, price, stock);
      grid.appendChild(card);
    }

    sf.append(bar, hero, grid);
    targetEl.append(controls, sf);
  }

  function renderMain() {
    main.innerHTML = '';

    if (activeTab === 'home') {
      const totalSales = state.orders.reduce((s, o) => s + o.total, 0);
      const kpis = document.createElement('div');
      kpis.className = 'sim-kpi-grid';
      for (const [k, v] of [
        ['Total Sales', `$${totalSales.toFixed(2)}`],
        ['Orders', String(state.orders.length)],
        ['Products', String(state.products.length)],
        ['Active Discounts', String(state.discounts.length)],
      ]) {
        const box = document.createElement('div');
        box.className = 'sim-kpi';
        const sm = document.createElement('small');
        sm.textContent = k;
        const st = document.createElement('strong');
        st.textContent = v;
        box.append(sm, st);
        kpis.appendChild(box);
      }
      main.appendChild(kpis);

      const verify = document.createElement('div');
      verify.className = 'sim-verify-box';
      const vh = document.createElement('strong');
      vh.textContent = 'Day 1–7 Practice Task Checker';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn primary-pill';
      btn.style.marginLeft = '10px';
      btn.textContent = 'Check My Practice Store';
      const res = document.createElement('div');
      res.style.marginTop = '8px';
      btn.addEventListener('click', () => {
        const checks = [
          [`Products >= 4 (${state.products.length})`, state.products.length >= 4],
          [`Collections >= 5 (${state.collections.length})`, state.collections.length >= 5],
          [`At least 1 fulfilled order`, state.orders.some((o) => o.status === 'Fulfilled')],
          [`At least 1 discount code`, state.discounts.length >= 1],
        ];
        res.innerHTML = '';
        for (const [label, ok] of checks) {
          const d = document.createElement('div');
          d.textContent = `${ok ? '✓' : '✗'} ${label}`;
          d.style.color = ok ? 'var(--success)' : '#ef4444';
          res.appendChild(d);
        }
      });
      verify.append(vh, btn, res);
      main.appendChild(verify);
    } else if (activeTab === 'products') {
      const form = document.createElement('form');
      form.className = 'sim-form-row';
      const tIn = document.createElement('input');
      tIn.placeholder = 'Product title (e.g. VELORA Linen Blazer)';
      tIn.required = true;
      const pIn = document.createElement('input');
      pIn.type = 'number';
      pIn.placeholder = 'Price ($)';
      pIn.required = true;
      const sIn = document.createElement('input');
      sIn.type = 'number';
      sIn.placeholder = 'Stock';
      sIn.value = '15';
      const addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.className = 'pill-btn primary-pill';
      addBtn.textContent = '+ Add Product';
      form.append(tIn, pIn, sIn, addBtn);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.products.unshift({
          id: `vlr-${Date.now()}`,
          title: tIn.value.trim(),
          category: 'Apparel',
          collection: 'New Arrivals',
          price: Number(pIn.value) || 45,
          stock: Number(sIn.value) || 0,
        });
        saveSimStore(state);
        renderMain();
      });
      main.appendChild(form);

      for (const prod of state.products) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        const info = document.createElement('span');
        info.textContent = `${prod.title} — $${Number(prod.price).toFixed(2)} (Stock: ${prod.stock})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pill-btn';
        del.textContent = 'Delete';
        del.addEventListener('click', () => {
          state.products = state.products.filter((x) => x.id !== prod.id);
          saveSimStore(state);
          renderMain();
        });
        row.append(info, del);
        main.appendChild(row);
      }
    } else if (activeTab === 'collections') {
      const form = document.createElement('form');
      form.className = 'sim-form-row';
      const cIn = document.createElement('input');
      cIn.placeholder = 'New collection name';
      cIn.required = true;
      const b = document.createElement('button');
      b.type = 'submit';
      b.className = 'pill-btn primary-pill';
      b.textContent = '+ Add Collection';
      form.append(cIn, b);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.collections.push(cIn.value.trim());
        saveSimStore(state);
        renderMain();
      });
      main.appendChild(form);
      for (const col of state.collections) {
        const d = document.createElement('div');
        d.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        d.textContent = `Collection: ${col}`;
        main.appendChild(d);
      }
    } else if (activeTab === 'inventory') {
      for (const prod of state.products) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        const lbl = document.createElement('span');
        lbl.textContent = prod.title;
        const qty = document.createElement('input');
        qty.type = 'number';
        qty.value = String(prod.stock);
        qty.style.width = '80px';
        qty.addEventListener('change', () => {
          prod.stock = Math.max(0, Number(qty.value) || 0);
          saveSimStore(state);
        });
        row.append(lbl, qty);
        main.appendChild(row);
      }
    } else if (activeTab === 'orders') {
      for (const ord of state.orders) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        const lbl = document.createElement('span');
        lbl.textContent = `${ord.id} · ${ord.customer} · $${ord.total.toFixed(2)} · ${ord.status}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        btn.textContent = ord.status === 'Fulfilled' ? 'Fulfilled ✓' : 'Mark Fulfilled';
        btn.disabled = ord.status === 'Fulfilled';
        btn.addEventListener('click', () => {
          ord.status = 'Fulfilled';
          saveSimStore(state);
          renderMain();
        });
        row.append(lbl, btn);
        main.appendChild(row);
      }
    } else if (activeTab === 'discounts') {
      const form = document.createElement('form');
      form.className = 'sim-form-row';
      const codeIn = document.createElement('input');
      codeIn.placeholder = 'Code (e.g. SUMMER20)';
      codeIn.required = true;
      const pctIn = document.createElement('input');
      pctIn.type = 'number';
      pctIn.placeholder = '% Off';
      pctIn.value = '15';
      const b = document.createElement('button');
      b.type = 'submit';
      b.className = 'pill-btn primary-pill';
      b.textContent = '+ Create Discount';
      form.append(codeIn, pctIn, b);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.discounts.push({ code: codeIn.value.trim().toUpperCase(), percent: Number(pctIn.value) || 10 });
        saveSimStore(state);
        renderMain();
      });
      main.appendChild(form);
      for (const disc of state.discounts) {
        const d = document.createElement('div');
        d.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        d.textContent = `Code: ${disc.code} — ${disc.percent}% off`;
        main.appendChild(d);
      }
    } else if (activeTab === 'theme') {
      const row = document.createElement('div');
      row.className = 'sim-form-row';
      for (const [key, label] of [
        ['announcement', 'Announcement Text'],
        ['heroHeading', 'Hero Heading'],
        ['heroSubtext', 'Hero Subtext'],
        ['ctaText', 'Button Text'],
        ['accentColor', 'Button Color'],
      ]) {
        const inp = document.createElement('input');
        inp.value = state.theme[key];
        inp.title = label;
        inp.placeholder = label;
        if (key === 'accentColor') inp.type = 'color';
        inp.addEventListener('input', () => {
          state.theme[key] = inp.value;
          saveSimStore(state);
          sfHost.innerHTML = '';
          renderStorefrontBox(sfHost);
        });
        row.appendChild(inp);
      }
      const sfHost = document.createElement('div');
      renderStorefrontBox(sfHost);
      main.append(row, sfHost);
    } else if (activeTab === 'storefront') {
      renderStorefrontBox(main);
    }
  }

  renderNav();
  renderMain();
}
