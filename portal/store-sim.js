const SIM_KEY = 'velora_sim_store_v2';

export function getProductImageUri(title = '', category = 'Tops', color = '#18181b') {
  const t = title.toLowerCase();
  const fill = color.startsWith('#') ? color : '#1f2937';
  let shape = `<path d="M75 55 L105 40 L135 40 L165 55 L185 85 L162 98 L152 80 L152 195 L88 195 L88 80 L78 98 L55 85 Z" fill="${fill}" stroke="#111" stroke-width="2"/>`;
  if (t.includes('trench') || t.includes('parka') || t.includes('blazer') || t.includes('jacket') || t.includes('bomber') || category === 'Outerwear') {
    shape = `<path d="M72 48 L104 35 L136 35 L168 48 L188 110 L164 118 L154 84 L158 210 L82 210 L86 84 L76 118 L52 110 Z" fill="${fill}" stroke="#111" stroke-width="2"/><line x1="120" y1="45" x2="120" y2="210" stroke="#e5e2dc" stroke-width="2"/>`;
  } else if (t.includes('sneaker') || t.includes('boot') || t.includes('loafer') || t.includes('slide') || category === 'Footwear') {
    shape = `<path d="M55 155 Q70 110 105 115 L145 135 Q185 140 190 165 L190 180 L55 180 Z" fill="${fill}" stroke="#111" stroke-width="2"/><rect x="53" y="175" width="139" height="12" rx="4" fill="#ffffff" stroke="#111" stroke-width="1.5"/>`;
  } else if (t.includes('trouser') || t.includes('jean') || t.includes('skirt') || category === 'Bottoms') {
    shape = `<path d="M84 45 L156 45 L164 205 L128 205 L120 115 L112 205 L76 205 Z" fill="${fill}" stroke="#111" stroke-width="2"/>`;
  } else if (category === 'Accessories') {
    shape = `<rect x="76" y="85" width="88" height="100" rx="10" fill="${fill}" stroke="#111" stroke-width="2"/><path d="M95 85 C95 52, 145 52, 145 85" fill="none" stroke="#111" stroke-width="4"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260"><rect width="240" height="260" fill="#f2efe9"/><text x="120" y="24" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" letter-spacing="2" fill="#6b6b6b">VELORA STUDIO</text>${shape}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function colorToHex(name = '') {
  const n = name.toLowerCase();
  if (n.includes('camel') || n.includes('sand') || n.includes('taupe')) return '#c2a882';
  if (n.includes('ivory') || n.includes('white') || n.includes('ecru') || n.includes('oat')) return '#ebe7df';
  if (n.includes('olive') || n.includes('sage') || n.includes('forest')) return '#4a5d4e';
  if (n.includes('espresso') || n.includes('cognac') || n.includes('brown')) return '#5c4033';
  if (n.includes('indigo') || n.includes('navy') || n.includes('sky')) return '#2b4162';
  if (n.includes('charcoal') || n.includes('slate') || n.includes('grey')) return '#4b5563';
  return '#18181b';
}

function defaultState(seedProducts = []) {
  const initialProducts = (seedProducts.length ? seedProducts.slice(0, 6) : [
    { id: 'vlr-001', title: 'VELORA Classic Oversized Tee', category: 'Tops', collection: 'Essentials', price: 38, compareAtPrice: 48, skuPrefix: 'VLR-TEE', colors: ['Black', 'Ivory'], sizes: ['S', 'M', 'L'], stock: 42, fabric: '280gsm Organic Cotton' },
    { id: 'vlr-002', title: 'VELORA Double-Breasted Wool Trench', category: 'Outerwear', collection: 'Outerwear', price: 240, compareAtPrice: 295, skuPrefix: 'VLR-TRC', colors: ['Camel', 'Charcoal'], sizes: ['S', 'M', 'L'], stock: 4, fabric: '80% Virgin Wool, 20% Cashmere' },
    { id: 'vlr-003', title: 'VELORA Minimalist Leather Sneaker', category: 'Footwear', collection: 'Footwear', price: 145, compareAtPrice: null, skuPrefix: 'VLR-SNK', colors: ['White', 'Espresso'], sizes: ['41', '42', '43'], stock: 18, fabric: 'Italian Calfskin' },
  ]).map((p) => ({
    ...p,
    image: getProductImageUri(p.title, p.category, colorToHex(p.colors?.[0] || '')),
    description: p.fabric || 'Crafted for modern minimalist wardrobes.',
  }));

  return {
    storeName: 'VELORA',
    products: initialProducts,
    collections: ['New Arrivals', 'Outerwear', 'Essentials', 'Footwear', 'Accessories'],
    orders: [
      { id: '#1001', customer: 'Ayesha Khan', total: 278.0, status: 'Unfulfilled', items: ['VELORA Double-Breasted Wool Trench (M)'] },
    ],
    discounts: [{ code: 'WELCOME10', percent: 10 }],
    cart: [],
    appliedDiscount: null,
    theme: {
      announcement: 'Free shipping on orders over $100 · Use code WELCOME10',
      heroHeading: 'Effortless Form. Everyday Luxury.',
      heroSubtext: 'Minimalist wardrobe essentials crafted for modern silhouettes.',
      ctaText: 'Shop New Arrivals',
      accentColor: '#008060',
      sectionsOrder: ['announcement', 'hero', 'featured', 'footer'],
      showAnnouncement: true,
      showFeatured: true,
    },
    /* Tracks REAL actions performed by the learner (fixes false-positive checker!) */
    learnerActions: {
      productsCreated: 0,
      variantsConfigured: 0,
      collectionsCreated: 0,
      inventoryUpdated: 0,
      discountsCreated: 0,
      ordersFulfilled: 0,
      themeEdited: 0,
      testOrdersPlaced: 0,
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
  let selectedProduct = null;
  let storefrontCollection = 'All';
  let cartOpen = false;
  let showThemeCode = false;

  container.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'lesson-header';
  const h1 = document.createElement('h1');
  h1.textContent = 'VELORA Shopify Practice Lab (Admin + Theme Editor + Live Storefront)';
  const sub = document.createElement('p');
  sub.textContent = 'Create real products with SKUs & variants, customize Horizon sections, and test the full customer checkout flow. All actions are tracked for verification.';
  header.append(h1, sub);
  container.appendChild(header);

  /* Interactive Guided Tour Bar (Show Me -> Guide Me -> Let Me Try) */
  const tourBar = document.createElement('div');
  tourBar.className = 'sim-tour-bar';
  const tourText = document.createElement('span');
  const tourBtn = document.createElement('button');
  tourBtn.type = 'button';
  tourBtn.className = 'pill-btn primary-pill';
  tourBtn.textContent = 'Guide Me →';
  tourBar.append(tourText, tourBtn);
  container.appendChild(tourBar);

  function updateTourBar() {
    const a = state.learnerActions;
    if (a.productsCreated === 0) {
      tourText.textContent = 'Guided Tour (1/4): Open "Products & Variants" and create 1 VELORA product with SKU, Sizes & Colors.';
      tourBtn.onclick = () => { activeTab = 'products'; renderNav(); renderMain(); };
    } else if (a.collectionsCreated + a.inventoryUpdated === 0) {
      tourText.textContent = 'Guided Tour (2/4): Open "Collections" or "Inventory & SKUs" and add a collection or update stock.';
      tourBtn.onclick = () => { activeTab = 'inventory'; renderNav(); renderMain(); };
    } else if (a.themeEdited === 0) {
      tourText.textContent = 'Guided Tour (3/4): Open "Theme Editor (3-Panel)" and customize the Hero Heading or Button Color.';
      tourBtn.onclick = () => { activeTab = 'theme'; renderNav(); renderMain(); };
    } else if (a.testOrdersPlaced === 0 || a.ordersFulfilled === 0) {
      tourText.textContent = 'Guided Tour (4/4): Open "Live VELORA Storefront", Add to Bag → Complete Order, then fulfill it in Orders!';
      tourBtn.onclick = () => { activeTab = a.testOrdersPlaced === 0 ? 'storefront' : 'orders'; renderNav(); renderMain(); };
    } else {
      tourText.textContent = '🎉 Guided Tour Complete! You built products, updated inventory, customized Horizon, and fulfilled a test order.';
      tourBtn.textContent = 'View Task Verifier';
      tourBtn.onclick = () => { activeTab = 'home'; renderNav(); renderMain(); };
    }
  }

  const shell = document.createElement('div');
  shell.className = 'sim-shell';
  const nav = document.createElement('aside');
  nav.className = 'sim-nav';
  const main = document.createElement('div');
  main.className = 'sim-main';
  shell.append(nav, main);
  container.appendChild(shell);

  const tabs = [
    ['home', 'Home & Task Verifier'],
    ['products', 'Products & Variants'],
    ['collections', 'Collections'],
    ['inventory', 'Inventory & SKUs'],
    ['orders', 'Orders & Fulfillment'],
    ['discounts', 'Discounts'],
    ['theme', 'Theme Editor (3-Panel)'],
    ['storefront', 'Live VELORA Storefront'],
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
        selectedProduct = null;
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
      selectedProduct = null;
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

    const cartBtn = document.createElement('button');
    cartBtn.type = 'button';
    cartBtn.className = 'pill-btn primary-pill';
    const cartCount = state.cart.reduce((s, c) => s + c.qty, 0);
    cartBtn.textContent = `Bag (${cartCount})`;
    cartBtn.addEventListener('click', () => {
      cartOpen = !cartOpen;
      renderMain();
    });
    controls.appendChild(cartBtn);

    const sf = document.createElement('div');
    sf.className = 'sim-storefront';
    sf.style.width = previewWidth;

    if (state.theme.showAnnouncement) {
      const bar = document.createElement('div');
      bar.style.cssText = 'background:#111;color:#fff;text-align:center;padding:6px;font-size:12px;border-radius:6px;margin-bottom:10px;';
      bar.textContent = state.theme.announcement;
      sf.appendChild(bar);
    }

    /* Cart Drawer Panel */
    if (cartOpen) {
      const drawer = document.createElement('div');
      drawer.style.cssText = 'background:#fff;border:1px solid #d4d0c7;border-radius:8px;padding:12px;margin-bottom:12px;';
      const dHead = document.createElement('div');
      dHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;';
      dHead.innerHTML = '<strong>Shopping Bag</strong>';
      const closeD = document.createElement('button');
      closeD.type = 'button';
      closeD.textContent = '✕';
      closeD.style.cssText = 'border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;padding:2px 6px;';
      closeD.addEventListener('click', () => { cartOpen = false; renderMain(); });
      dHead.appendChild(closeD);
      drawer.appendChild(dHead);

      const subtotal = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
      const freeThreshold = 100;
      const pct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
      const shipBar = document.createElement('div');
      shipBar.style.cssText = 'font-size:12px;margin-bottom:8px;';
      shipBar.textContent = subtotal >= freeThreshold
        ? '🎉 You unlocked FREE shipping!'
        : `Add $${(freeThreshold - subtotal).toFixed(2)} more for FREE shipping (${pct}%)`;
      drawer.appendChild(shipBar);

      if (state.cart.length === 0) {
        const empty = document.createElement('p');
        empty.style.fontSize = '12px';
        empty.textContent = 'Your bag is empty. Click any product below to add it.';
        drawer.appendChild(empty);
      } else {
        for (const item of state.cart) {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #eee;font-size:12px;';
          row.textContent = `${item.title} (${item.size}/${item.color}) × ${item.qty} — $${(item.price * item.qty).toFixed(2)}`;
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.textContent = 'Remove';
          rm.style.cssText = 'border:0;background:transparent;color:#dc2626;cursor:pointer;font-size:11px;';
          rm.addEventListener('click', () => {
            state.cart = state.cart.filter((x) => x.key !== item.key);
            saveSimStore(state);
            renderMain();
          });
          row.appendChild(rm);
          drawer.appendChild(row);
        }

        const discRow = document.createElement('div');
        discRow.style.cssText = 'display:flex;gap:6px;margin-top:8px;';
        const dIn = document.createElement('input');
        dIn.placeholder = 'Discount code (WELCOME10)';
        dIn.style.cssText = 'flex:1;padding:4px 8px;border:1px solid #ccc;border-radius:4px;font-size:12px;';
        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.textContent = 'Apply';
        applyBtn.style.cssText = 'padding:4px 10px;background:#111;color:#fff;border:0;border-radius:4px;font-size:12px;cursor:pointer;';
        applyBtn.addEventListener('click', () => {
          const found = state.discounts.find((d) => d.code === dIn.value.trim().toUpperCase());
          state.appliedDiscount = found || null;
          saveSimStore(state);
          renderMain();
        });
        discRow.append(dIn, applyBtn);
        drawer.appendChild(discRow);

        const discAmt = state.appliedDiscount ? (subtotal * state.appliedDiscount.percent) / 100 : 0;
        const finalTotal = Math.max(0, subtotal - discAmt);
        const tot = document.createElement('div');
        tot.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-weight:700;font-size:13px;';
        tot.textContent = `Total: $${finalTotal.toFixed(2)}${state.appliedDiscount ? ` (${state.appliedDiscount.code} -${state.appliedDiscount.percent}%)` : ''}`;

        const checkoutBtn = document.createElement('button');
        checkoutBtn.type = 'button';
        checkoutBtn.textContent = 'Complete Simulated Order →';
        checkoutBtn.style.cssText = `margin-top:8px;width:100%;padding:8px;border:0;border-radius:6px;color:#fff;font-weight:600;cursor:pointer;background:${state.theme.accentColor};`;
        checkoutBtn.addEventListener('click', () => {
          const newId = `#${1001 + state.orders.length}`;
          state.orders.unshift({
            id: newId,
            customer: 'Practice Shopper',
            total: finalTotal,
            status: 'Unfulfilled',
            items: state.cart.map((c) => `${c.title} (${c.size}) × ${c.qty}`),
          });
          state.cart = [];
          state.appliedDiscount = null;
          state.learnerActions.testOrdersPlaced += 1;
          saveSimStore(state);
          cartOpen = false;
          alert(`Order ${newId} placed! Check Admin -> Orders to fulfill it.`);
          renderMain();
        });
        drawer.append(tot, checkoutBtn);
      }
      sf.appendChild(drawer);
    }

    /* Product Detail View (PDP) with Clickable Color Swatches, Size Pills, Quantity & Variant Image */
    if (selectedProduct) {
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = '← Back to Catalog';
      back.style.cssText = 'border:1px solid #ccc;background:#fff;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:12px;margin-bottom:10px;';
      back.addEventListener('click', () => { selectedProduct = null; renderMain(); });
      sf.appendChild(back);

      const pdp = document.createElement('div');
      pdp.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px;background:#fff;padding:14px;border-radius:8px;border:1px solid #e5e2dc;';

      const colors = selectedProduct.colors?.length ? selectedProduct.colors : ['Black', 'Ivory'];
      const sizes = selectedProduct.sizes?.length ? selectedProduct.sizes : ['S', 'M', 'L'];
      let chosenColor = colors[0];
      let chosenSize = sizes[0];
      let chosenQty = 1;

      const img = document.createElement('img');
      img.src = selectedProduct.image || getProductImageUri(selectedProduct.title, selectedProduct.category, colorToHex(chosenColor));
      img.alt = selectedProduct.title;
      img.style.cssText = 'width:100%;border-radius:6px;aspect-ratio:3/4;object-fit:cover;';

      const info = document.createElement('div');
      const titleEl = document.createElement('h3');
      titleEl.style.margin = '0 0 6px';
      titleEl.textContent = selectedProduct.title;

      const priceEl = document.createElement('div');
      priceEl.style.cssText = 'font-weight:700;font-size:16px;margin-bottom:6px;';
      priceEl.textContent = `$${Number(selectedProduct.price).toFixed(2)}`;
      if (selectedProduct.compareAtPrice) {
        const comp = document.createElement('s');
        comp.style.cssText = 'margin-left:8px;color:#888;font-weight:400;font-size:13px;';
        comp.textContent = `$${Number(selectedProduct.compareAtPrice).toFixed(2)}`;
        priceEl.appendChild(comp);
      }

      const skuStockEl = document.createElement('div');
      skuStockEl.style.cssText = 'font-size:12px;margin-bottom:10px;color:#555;';

      const colorLbl = document.createElement('div');
      colorLbl.style.cssText = 'font-size:12px;font-weight:600;margin-bottom:4px;';
      const swatchRow = document.createElement('div');
      swatchRow.style.cssText = 'display:flex;gap:8px;margin-bottom:10px;';

      const sizeLbl = document.createElement('div');
      sizeLbl.style.cssText = 'font-size:12px;font-weight:600;margin-bottom:4px;';
      const sizeRow = document.createElement('div');
      sizeRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;';

      function refreshPdpSelection() {
        const sku = `${selectedProduct.skuPrefix || 'VLR'}-${chosenColor.slice(0, 3).toUpperCase()}-${chosenSize}`;
        const stockTxt = selectedProduct.stock === 0 ? 'Sold Out' : selectedProduct.stock <= 5 ? `Only ${selectedProduct.stock} left` : `In Stock (${selectedProduct.stock})`;
        skuStockEl.textContent = `SKU: ${sku} · ${stockTxt}`;
        colorLbl.textContent = `Color: ${chosenColor}`;
        sizeLbl.textContent = `Size: ${chosenSize}`;
        if (!selectedProduct.customImage) {
          img.src = getProductImageUri(selectedProduct.title, selectedProduct.category, colorToHex(chosenColor));
        }

        swatchRow.innerHTML = '';
        for (const c of colors) {
          const sw = document.createElement('button');
          sw.type = 'button';
          sw.title = c;
          sw.ariaLabel = `Color ${c}`;
          sw.style.cssText = `width:24px;height:24px;border-radius:999px;cursor:pointer;background:${colorToHex(c)};border:${c === chosenColor ? '2px solid #008060' : '1px solid #ccc'};outline:${c === chosenColor ? '2px solid #fff' : 'none'};outline-offset:-3px;`;
          sw.addEventListener('click', () => { chosenColor = c; refreshPdpSelection(); });
          swatchRow.appendChild(sw);
        }

        sizeRow.innerHTML = '';
        for (const s of sizes) {
          const sb = document.createElement('button');
          sb.type = 'button';
          sb.textContent = s;
          sb.disabled = selectedProduct.stock === 0;
          sb.style.cssText = `padding:5px 11px;border-radius:6px;font-size:12px;cursor:pointer;border:1px solid ${s === chosenSize ? '#111' : '#ccc'};background:${s === chosenSize ? '#111' : '#fff'};color:${s === chosenSize ? '#fff' : '#111'};opacity:${selectedProduct.stock === 0 ? '0.45' : '1'};`;
          sb.addEventListener('click', () => { chosenSize = s; refreshPdpSelection(); });
          sizeRow.appendChild(sb);
        }
      }
      refreshPdpSelection();

      const qtyRow = document.createElement('div');
      qtyRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:12px;';
      const qMinus = document.createElement('button');
      qMinus.type = 'button';
      qMinus.textContent = '−';
      qMinus.style.cssText = 'width:26px;height:26px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;';
      const qVal = document.createElement('span');
      qVal.textContent = '1';
      const qPlus = document.createElement('button');
      qPlus.type = 'button';
      qPlus.textContent = '+';
      qPlus.style.cssText = 'width:26px;height:26px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;';
      qMinus.addEventListener('click', () => { chosenQty = Math.max(1, chosenQty - 1); qVal.textContent = String(chosenQty); });
      qPlus.addEventListener('click', () => { chosenQty = Math.min(Math.max(1, selectedProduct.stock), chosenQty + 1); qVal.textContent = String(chosenQty); });
      qtyRow.append(document.createTextNode('Qty:'), qMinus, qVal, qPlus);

      const desc = document.createElement('p');
      desc.style.cssText = 'font-size:12px;color:#555;margin:0 0 8px;';
      desc.textContent = selectedProduct.description || '';

      const addPdp = document.createElement('button');
      addPdp.type = 'button';
      addPdp.textContent = selectedProduct.stock === 0 ? 'Sold Out' : 'Add to Bag';
      addPdp.disabled = selectedProduct.stock === 0;
      addPdp.style.cssText = `width:100%;padding:9px;border:0;border-radius:6px;color:#fff;font-weight:600;cursor:pointer;background:${selectedProduct.stock === 0 ? '#9ca3af' : state.theme.accentColor};`;
      addPdp.addEventListener('click', () => {
        const key = `${selectedProduct.id}-${chosenSize}-${chosenColor}`;
        const existing = state.cart.find((c) => c.key === key);
        if (existing) existing.qty += chosenQty;
        else state.cart.push({ key, id: selectedProduct.id, title: selectedProduct.title, price: Number(selectedProduct.price), size: chosenSize, color: chosenColor, qty: chosenQty });
        cartOpen = true;
        saveSimStore(state);
        renderMain();
      });

      info.append(titleEl, priceEl, skuStockEl, colorLbl, swatchRow, sizeLbl, sizeRow, qtyRow, desc, addPdp);
      pdp.append(img, info);
      sf.appendChild(pdp);
    } else {
      const hero = document.createElement('div');
      hero.className = 'sim-sf-hero';
      const h2 = document.createElement('h2');
      h2.style.margin = '0 0 6px';
      h2.textContent = state.theme.heroHeading;
      const p = document.createElement('p');
      p.style.cssText = 'margin:0 0 12px;font-size:13px;color:#555;';
      p.textContent = state.theme.heroSubtext;
      const cta = document.createElement('a');
      cta.href = '#sim-catalog';
      cta.style.cssText = `display:inline-block;padding:8px 16px;border-radius:6px;color:#fff;font-size:13px;font-weight:600;text-decoration:none;background:${state.theme.accentColor};`;
      cta.textContent = state.theme.ctaText;
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        storefrontCollection = 'New Arrivals';
        renderMain();
      });
      hero.append(h2, p, cta);
      sf.appendChild(hero);

      if (state.theme.showFeatured) {
        const filterRow = document.createElement('div');
        filterRow.id = 'sim-catalog';
        filterRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;';
        for (const col of ['All', ...state.collections]) {
          const fb = document.createElement('button');
          fb.type = 'button';
          fb.textContent = col;
          fb.style.cssText = `padding:4px 10px;border-radius:999px;font-size:11px;cursor:pointer;border:1px solid #d4d0c7;background:${storefrontCollection === col ? '#111' : '#fff'};color:${storefrontCollection === col ? '#fff' : '#111'};`;
          fb.addEventListener('click', () => { storefrontCollection = col; renderMain(); });
          filterRow.appendChild(fb);
        }
        sf.appendChild(filterRow);

        const grid = document.createElement('div');
        grid.className = 'sim-sf-grid';
        const visible = storefrontCollection === 'All'
          ? state.products
          : state.products.filter((pr) => pr.collection === storefrontCollection);

        for (const prod of visible) {
          const card = document.createElement('div');
          card.className = 'sim-sf-card';
          card.style.cursor = 'pointer';
          const img = document.createElement('img');
          img.src = prod.image || getProductImageUri(prod.title, prod.category);
          img.alt = prod.title;
          img.style.cssText = 'width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:6px;margin-bottom:6px;';
          const title = document.createElement('strong');
          title.textContent = prod.title;
          const price = document.createElement('div');
          price.textContent = `$${Number(prod.price).toFixed(2)}`;
          const stock = document.createElement('small');
          stock.style.color = prod.stock === 0 ? '#dc2626' : prod.stock <= 5 ? '#ca8a04' : '#15803d';
          stock.textContent = prod.stock === 0 ? 'Sold Out' : prod.stock <= 5 ? `Only ${prod.stock} left` : 'In Stock';
          card.append(img, title, price, stock);
          card.addEventListener('click', () => {
            selectedProduct = prod;
            renderMain();
          });
          grid.appendChild(card);
        }
        sf.appendChild(grid);
      }
    }

    targetEl.append(controls, sf);
  }

  function renderMain() {
    updateTourBar();
    main.innerHTML = '';

    if (activeTab === 'home') {
      const totalSales = state.orders.reduce((s, o) => s + o.total, 0);
      const kpis = document.createElement('div');
      kpis.className = 'sim-kpi-grid';
      for (const [k, v] of [
        ['Total Sales', `$${totalSales.toFixed(2)}`],
        ['Orders', String(state.orders.length)],
        ['Products', String(state.products.length)],
        ['Your Actions Logged', String(Object.values(state.learnerActions).reduce((a, b) => a + b, 0))],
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
      vh.textContent = 'Strict Practice Verifier (Tracks YOUR Real Actions)';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn primary-pill';
      btn.style.marginLeft = '10px';
      btn.textContent = 'Check My Practice Tasks';
      const res = document.createElement('div');
      res.style.marginTop = '8px';
      btn.addEventListener('click', () => {
        const a = state.learnerActions;
        const checks = [
          [`Beginner — Create 1 new product with SKU & variants (${a.productsCreated}/1)`, a.productsCreated >= 1 && a.variantsConfigured >= 1],
          [`Intermediate — Create 5 new products with variants (${a.productsCreated}/5)`, a.productsCreated >= 5 && a.variantsConfigured >= 5],
          [`Complete (Day 2 Goal) — Create all 15 new products (${a.productsCreated}/15)`, a.productsCreated >= 15],
          [`Advanced — Customize Horizon Theme + Place & Fulfill a Test Order`, a.themeEdited >= 1 && a.testOrdersPlaced >= 1 && a.ordersFulfilled >= 1],
        ];
        res.innerHTML = '';
        for (const [label, ok] of checks) {
          const d = document.createElement('div');
          d.textContent = `${ok ? '✓' : '○'} ${label}`;
          d.style.color = ok ? 'var(--success)' : 'var(--muted)';
          res.appendChild(d);
        }
      });
      verify.append(vh, btn, res);
      main.appendChild(verify);
    } else if (activeTab === 'products') {
      const form = document.createElement('form');
      form.className = 'sim-form-row sim-tour-highlight';
      const tIn = document.createElement('input');
      tIn.placeholder = 'Product title (e.g. VELORA Linen Blazer)';
      tIn.required = true;
      const pIn = document.createElement('input');
      pIn.type = 'number';
      pIn.placeholder = 'Price ($)';
      pIn.required = true;
      const skuIn = document.createElement('input');
      skuIn.placeholder = 'SKU (e.g. VLR-BLZ-BLK-M)';
      skuIn.required = true;
      const colSel = document.createElement('select');
      for (const c of state.collections) {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        colSel.appendChild(o);
      }
      const sizesIn = document.createElement('input');
      sizesIn.placeholder = 'Sizes (S,M,L)';
      sizesIn.value = 'S, M, L';
      const colorsIn = document.createElement('input');
      colorsIn.placeholder = 'Colors (Black,Camel)';
      colorsIn.value = 'Black, Camel';
      const sIn = document.createElement('input');
      sIn.type = 'number';
      sIn.placeholder = 'Stock';
      sIn.value = '15';
      const addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.className = 'pill-btn primary-pill';
      addBtn.textContent = '+ Save Product';
      form.append(tIn, pIn, skuIn, colSel, sizesIn, colorsIn, sIn, addBtn);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const colors = colorsIn.value.split(',').map((x) => x.trim()).filter(Boolean);
        const sizes = sizesIn.value.split(',').map((x) => x.trim()).filter(Boolean);
        state.products.unshift({
          id: `vlr-${Date.now()}`,
          title: tIn.value.trim(),
          category: colSel.value === 'Footwear' ? 'Footwear' : colSel.value === 'Outerwear' ? 'Outerwear' : 'Tops',
          collection: colSel.value,
          price: Number(pIn.value) || 45,
          skuPrefix: skuIn.value.trim(),
          colors: colors.length ? colors : ['Black'],
          sizes: sizes.length ? sizes : ['M'],
          stock: Number(sIn.value) || 0,
          image: getProductImageUri(tIn.value.trim(), colSel.value, colorToHex(colors[0] || '')),
        });
        state.learnerActions.productsCreated += 1;
        if (colors.length > 0 && sizes.length > 0) state.learnerActions.variantsConfigured += 1;
        saveSimStore(state);
        renderMain();
      });
      main.appendChild(form);

      for (const prod of state.products) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;';
        const left = document.createElement('div');
        left.style.cssText = 'display:flex;align-items:center;gap:10px;';
        const thumb = document.createElement('img');
        thumb.src = prod.image || getProductImageUri(prod.title, prod.category);
        thumb.alt = prod.title;
        thumb.style.cssText = 'width:36px;height:48px;object-fit:cover;border-radius:4px;';
        const info = document.createElement('span');
        info.textContent = `${prod.title} · $${Number(prod.price).toFixed(2)} · SKU: ${prod.skuPrefix || 'N/A'} · Stock: ${prod.stock}`;
        left.append(thumb, info);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pill-btn';
        del.textContent = 'Delete';
        del.addEventListener('click', () => {
          state.products = state.products.filter((x) => x.id !== prod.id);
          saveSimStore(state);
          renderMain();
        });
        row.append(left, del);
        main.appendChild(row);
      }
    } else if (activeTab === 'collections') {
      const form = document.createElement('form');
      form.className = 'sim-form-row sim-tour-highlight';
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
        state.learnerActions.collectionsCreated += 1;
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
        lbl.textContent = `${prod.title} (${prod.skuPrefix || 'SKU'})`;
        const qty = document.createElement('input');
        qty.type = 'number';
        qty.value = String(prod.stock);
        qty.style.width = '80px';
        qty.addEventListener('change', () => {
          prod.stock = Math.max(0, Number(qty.value) || 0);
          state.learnerActions.inventoryUpdated += 1;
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
          state.learnerActions.ordersFulfilled += 1;
          saveSimStore(state);
          renderMain();
        });
        row.append(lbl, btn);
        main.appendChild(row);
      }
    } else if (activeTab === 'discounts') {
      const form = document.createElement('form');
      form.className = 'sim-form-row sim-tour-highlight';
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
        state.learnerActions.discountsCreated += 1;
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
      const topBar = document.createElement('div');
      topBar.className = 'sim-form-row';
      const codeBtn = document.createElement('button');
      codeBtn.type = 'button';
      codeBtn.className = 'pill-btn';
      codeBtn.textContent = showThemeCode ? 'Hide Liquid & JSON Schema' : 'View Liquid & JSON Schema';
      codeBtn.addEventListener('click', () => {
        showThemeCode = !showThemeCode;
        renderMain();
      });
      topBar.appendChild(codeBtn);
      main.appendChild(topBar);

      if (showThemeCode) {
        const pre = document.createElement('pre');
        pre.style.cssText = 'background:#12141a;color:#e6edf3;padding:12px;border-radius:8px;overflow:auto;font-size:12px;margin-bottom:12px;';
        pre.textContent = `<section class="velora-hero">\n  <h1>{{ section.settings.heading }}</h1>\n  <p>{{ section.settings.subtext }}</p>\n  {% content_for 'blocks' %}\n</section>\n{% schema %}\n{\n  "name": "VELORA Hero",\n  "blocks": [{ "type": "@theme" }],\n  "settings": [\n    { "type": "text", "id": "heading", "default": "${state.theme.heroHeading}" }\n  ]\n}\n{% endschema %}`;
        main.appendChild(pre);
      }

      const editorGrid = document.createElement('div');
      editorGrid.style.cssText = 'display:grid;grid-template-columns:180px 1fr 220px;gap:10px;';

      const leftSec = document.createElement('div');
      leftSec.style.cssText = 'border:1px solid var(--border);border-radius:8px;padding:8px;font-size:12px;';
      leftSec.innerHTML = '<strong>Sections</strong>';
      for (const [label, key] of [['Announcement Bar', 'showAnnouncement'], ['Featured Grid', 'showFeatured']]) {
        const lbl = document.createElement('label');
        lbl.style.cssText = 'display:flex;align-items:center;gap:6px;margin-top:8px;cursor:pointer;';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = state.theme[key];
        cb.addEventListener('change', () => {
          state.theme[key] = cb.checked;
          state.learnerActions.themeEdited += 1;
          saveSimStore(state);
          centerSf.innerHTML = '';
          renderStorefrontBox(centerSf);
        });
        lbl.append(cb, document.createTextNode(label));
        leftSec.appendChild(lbl);
      }

      const centerSf = document.createElement('div');
      renderStorefrontBox(centerSf);

      const rightSet = document.createElement('div');
      rightSet.style.cssText = 'border:1px solid var(--border);border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:8px;font-size:12px;';
      rightSet.innerHTML = '<strong>Section Settings</strong>';
      for (const [key, label] of [
        ['announcement', 'Announcement'],
        ['heroHeading', 'Hero Heading'],
        ['heroSubtext', 'Hero Subtext'],
        ['ctaText', 'Button Text'],
        ['accentColor', 'Button Color'],
      ]) {
        const l = document.createElement('label');
        l.textContent = label;
        const inp = document.createElement('input');
        inp.value = state.theme[key];
        if (key === 'accentColor') inp.type = 'color';
        inp.style.cssText = 'width:100%;padding:4px 6px;border:1px solid var(--border);border-radius:6px;background:var(--surface-2);color:var(--text);';
        inp.addEventListener('input', () => {
          state.theme[key] = inp.value;
          state.learnerActions.themeEdited += 1;
          saveSimStore(state);
          centerSf.innerHTML = '';
          renderStorefrontBox(centerSf);
        });
        rightSet.append(l, inp);
      }

      editorGrid.append(leftSec, centerSf, rightSet);
      main.appendChild(editorGrid);
    } else if (activeTab === 'storefront') {
      renderStorefrontBox(main);
    }
  }

  renderNav();
  renderMain();
}
