const DATA = window.VELORA_CURRICULUM;
const COMPLETED_KEY = 'velora_completed_days_v1';
const CHECKLIST_KEY = 'velora_checklist_v1';
const BOOKMARKS_KEY = 'velora_bookmarks_v1';
const NOTES_KEY = 'velora_daily_notes_v1';
const THEME_KEY = 'velora-color-scheme';

let currentDayNum = 1;
const allDays = DATA.weeks.flatMap((w) => w.days);

function loadSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
}
function saveSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {}
}

let completedDays = loadSet(COMPLETED_KEY);
let checkedItems = loadSet(CHECKLIST_KEY);
let bookmarkedDays = loadSet(BOOKMARKS_KEY);

/* Safe inline markdown renderer supporting nested **bold with `code`** and links */
function appendInline(parent, text) {
  const tokenRe = /(`[^`]+`|\*\*[\s\S]+?\*\*|\*[^*\n]+\*|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  for (const m of text.matchAll(tokenRe)) {
    if (m.index > last) {
      parent.appendChild(document.createTextNode(text.slice(last, m.index)));
    }
    const tok = m[0];
    if (tok.startsWith('`')) {
      const code = document.createElement('code');
      code.textContent = tok.slice(1, -1);
      parent.appendChild(code);
    } else if (tok.startsWith('**')) {
      const strong = document.createElement('strong');
      appendInline(strong, tok.slice(2, -2));
      parent.appendChild(strong);
    } else if (tok.startsWith('*')) {
      const em = document.createElement('em');
      appendInline(em, tok.slice(1, -1));
      parent.appendChild(em);
    } else if (m[2] && m[3]) {
      const href = m[3];
      if (/^https?:\/\//i.test(href)) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = m[2];
        parent.appendChild(a);
      } else {
        const code = document.createElement('code');
        code.textContent = m[2];
        parent.appendChild(code);
      }
    }
    last = m.index + tok.length;
  }
  if (last < text.length) {
    parent.appendChild(document.createTextNode(text.slice(last)));
  }
}

/* Safe token-based syntax highlighter using DOM text/span nodes */
function appendHighlightedCode(codeEl, text) {
  const tokenRe =
    /(\/\/[^\n]*|#[^\n]*|<!--[\s\S]*?-->|\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|async|await|return|import|export|from|if|else|for|while|try|catch|throw|new|class|extends|type|interface|SELECT|FROM|WHERE|JOIN|ORDER BY|INSERT|INTO|VALUES|UPDATE|SET|CREATE|TABLE)\b|\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  for (const m of text.matchAll(tokenRe)) {
    if (m.index > last) {
      codeEl.appendChild(document.createTextNode(text.slice(last, m.index)));
    }
    const tok = m[0];
    const span = document.createElement('span');
    if (tok.startsWith('//') || tok.startsWith('#') || tok.startsWith('<!--')) {
      span.className = 'tok-comment';
    } else if (tok.startsWith('{{') || tok.startsWith('{%')) {
      span.className = 'tok-liquid';
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) {
      span.className = 'tok-string';
    } else if (/^\d/.test(tok)) {
      span.className = 'tok-number';
    } else {
      span.className = 'tok-keyword';
    }
    span.textContent = tok;
    codeEl.appendChild(span);
    last = m.index + tok.length;
  }
  if (last < text.length) {
    codeEl.appendChild(document.createTextNode(text.slice(last)));
  }
}

function buildCodeBlock(lang, codeText) {
  const wrap = document.createElement('div');
  wrap.className = 'code-wrap';

  const bar = document.createElement('div');
  bar.className = 'code-bar';

  const langSpan = document.createElement('span');
  langSpan.textContent = lang || 'text';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'copy-btn';
  copyBtn.textContent = 'Copy';
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
    } catch {
      copyBtn.textContent = 'Press Ctrl+C';
    }
  });
  bar.append(langSpan, copyBtn);

  const pre = document.createElement('pre');
  const code = document.createElement('code');
  appendHighlightedCode(code, codeText);
  pre.appendChild(code);
  wrap.append(bar, pre);
  return wrap;
}

function renderMarkdownInto(container, md, dayNum) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let checkIdx = 0;
  let currentContainer = container;
  const detailsStack = [];

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '<details>') {
      const det = document.createElement('details');
      currentContainer.appendChild(det);
      detailsStack.push(currentContainer);
      currentContainer = det;
      i++;
      continue;
    }
    if (trimmed === '</details>') {
      currentContainer = detailsStack.pop() || container;
      i++;
      continue;
    }
    const sumMatch = trimmed.match(/^<summary>(.*)<\/summary>$/);
    if (sumMatch) {
      const sum = document.createElement('summary');
      sum.textContent = sumMatch[1];
      currentContainer.appendChild(sum);
      i++;
      continue;
    }

    const fenceMatch = line.match(/^(\s*)```(.*)$/);
    if (fenceMatch) {
      const indentLen = fenceMatch[1].length;
      const lang = fenceMatch[2].trim() || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        const rawLine = lines[i];
        codeLines.push(
          indentLen > 0 && rawLine.startsWith(' '.repeat(indentLen))
            ? rawLine.slice(indentLen)
            : rawLine
        );
        i++;
      }
      i++;
      currentContainer.appendChild(buildCodeBlock(lang, codeLines.join('\n')));
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().includes('---')) {
      const tableWrap = document.createElement('div');
      tableWrap.className = 'table-wrap';
      const table = document.createElement('table');
      const thead = document.createElement('thead');
      const tbody = document.createElement('tbody');

      const headerCells = trimmed.split('|').slice(1, -1).map((c) => c.trim());
      const tr = document.createElement('tr');
      for (const h of headerCells) {
        const th = document.createElement('th');
        appendInline(th, h);
        tr.appendChild(th);
      }
      thead.appendChild(tr);
      i += 2;

      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowCells = lines[i].trim().split('|').slice(1, -1).map((c) => c.trim());
        const rtr = document.createElement('tr');
        for (const c of rowCells) {
          const td = document.createElement('td');
          appendInline(td, c);
          rtr.appendChild(td);
        }
        tbody.appendChild(rtr);
        i++;
      }
      table.append(thead, tbody);
      tableWrap.appendChild(table);
      currentContainer.appendChild(tableWrap);
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = Math.min(4, Math.max(2, hMatch[1].length));
      const h = document.createElement(`h${level}`);
      if (level === 4) {
        h.id = hMatch[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      }
      appendInline(h, hMatch[2]);
      currentContainer.appendChild(h);
      i++;
      continue;
    }

    const cbMatch = trimmed.match(/^- \[ \]\s+(.+)$/);
    if (cbMatch) {
      const id = `d${dayNum}-c${checkIdx++}`;
      const label = document.createElement('label');
      label.className = 'checklist-item';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checkedItems.has(id);
      input.addEventListener('change', () => {
        if (input.checked) checkedItems.add(id);
        else checkedItems.delete(id);
        saveSet(CHECKLIST_KEY, checkedItems);
      });
      const span = document.createElement('span');
      appendInline(span, cbMatch[1]);
      label.append(input, span);
      currentContainer.appendChild(label);
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const list = document.createElement(ordered ? 'ol' : 'ul');
      while (i < lines.length) {
        const curTrim = lines[i].trim();
        if (/^\s*```/.test(lines[i])) break;
        if (curTrim.startsWith('<details>') || curTrim.startsWith('</details>')) break;
        const isIndentedSub = /^\s{2,}[-*]\s+/.test(lines[i]);
        const isTopItem = ordered ? /^\d+\.\s+/.test(curTrim) : /^[-*]\s+/.test(curTrim);
        if (!isTopItem && !isIndentedSub) break;

        if (isIndentedSub && list.lastElementChild) {
          let subUl = list.lastElementChild.querySelector('ul');
          if (!subUl) {
            subUl = document.createElement('ul');
            list.lastElementChild.appendChild(subUl);
          }
          const subLi = document.createElement('li');
          appendInline(subLi, curTrim.replace(/^[-*]\s+/, ''));
          subUl.appendChild(subLi);
        } else {
          const li = document.createElement('li');
          appendInline(li, curTrim.replace(ordered ? /^\d+\.\s+/ : /^[-*]\s+/, ''));
          list.appendChild(li);
        }
        i++;
      }
      if (list.children.length === 0) {
        i++;
      } else {
        currentContainer.appendChild(list);
      }
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const bq = document.createElement('blockquote');
      appendInline(bq, trimmed.slice(2));
      currentContainer.appendChild(bq);
      i++;
      continue;
    }

    if (trimmed === '' || trimmed === '---') {
      i++;
      continue;
    }

    const p = document.createElement('p');
    appendInline(p, trimmed);
    currentContainer.appendChild(p);
    i++;
  }
}

function updateProgressUI() {
  const pct = Math.round((completedDays.size / DATA.totalDays) * 100);
  document.getElementById('progress-pct').textContent = `${pct}%`;
  document.getElementById('progress-fill').style.width = `${pct}%`;
  document.getElementById('progress-sub').textContent = `${completedDays.size} of ${DATA.totalDays} days completed`;
}

function renderSidebar(targetEl) {
  targetEl.innerHTML = '';
  for (const phase of DATA.phases) {
    const det = document.createElement('details');
    det.className = 'phase-group';
    const phaseDays = DATA.weeks.filter((w) => w.phase === phase.id).flatMap((w) => w.days);
    if (phaseDays.some((d) => d.day === currentDayNum)) det.open = true;

    const sum = document.createElement('summary');
    sum.textContent = `Phase ${String(phase.id).padStart(2, '0')} · ${phase.title}`;
    det.appendChild(sum);

    for (const wNum of phase.weeks) {
      const weekObj = DATA.weeks.find((w) => w.week === wNum);
      if (!weekObj) continue;
      const wb = document.createElement('div');
      wb.className = 'week-block';
      const wl = document.createElement('div');
      wl.className = 'week-label';
      wl.textContent = `Week ${String(wNum).padStart(2, '0')}`;
      wb.appendChild(wl);

      for (const d of weekObj.days) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `day-link${d.day === currentDayNum ? ' active' : ''}`;
        const label = document.createElement('span');
        label.textContent = `Day ${d.day}: ${d.title}`;
        btn.appendChild(label);
        if (bookmarkedDays.has(d.day)) {
          const star = document.createElement('span');
          star.textContent = '★';
          btn.appendChild(star);
        }
        if (completedDays.has(d.day)) {
          const dot = document.createElement('span');
          dot.className = 'day-done-dot';
          dot.textContent = '✓';
          btn.appendChild(dot);
        }
        btn.addEventListener('click', () => {
          selectDay(d.day);
          const drawer = document.getElementById('mobile-drawer');
          if (drawer.open) drawer.close();
        });
        wb.appendChild(btn);
      }
      det.appendChild(wb);
    }
    targetEl.appendChild(det);
  }
}

/* 12-Phase Visual Dashboard */
function showDashboard() {
  const article = document.getElementById('lesson-article');
  article.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'lesson-header';
  const h1 = document.createElement('h1');
  h1.textContent = '12-Phase Career & Progress Dashboard';
  const sub = document.createElement('p');
  sub.textContent = `${completedDays.size} of ${DATA.totalDays} days completed (${Math.round((completedDays.size / DATA.totalDays) * 100)}%). Click any phase to jump in.`;
  header.append(h1, sub);
  article.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'dashboard-grid';

  for (const p of DATA.phases) {
    const pDays = allDays.filter((d) => d.phase === p.id);
    const done = pDays.filter((d) => completedDays.has(d.day)).length;
    const pct = pDays.length ? Math.round((done / pDays.length) * 100) : 0;
    const nextDay = pDays.find((d) => !completedDays.has(d.day)) || pDays[0];

    const card = document.createElement('div');
    card.className = 'phase-card';

    const top = document.createElement('div');
    top.className = 'phase-card-top';
    const tag = document.createElement('span');
    tag.textContent = `Phase ${String(p.id).padStart(2, '0')} · Weeks ${p.weeks[0]}–${p.weeks[p.weeks.length - 1]}`;
    const price = document.createElement('span');
    price.className = 'phase-price';
    price.textContent = p.pricing || '';
    top.append(tag, price);

    const title = document.createElement('h3');
    title.textContent = p.title;

    const svc = document.createElement('p');
    svc.className = 'phase-service';
    svc.textContent = `Service: ${p.service || p.level}`;

    const track = document.createElement('div');
    track.className = 'progress-track';
    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    const stat = document.createElement('small');
    stat.textContent = `${done}/${pDays.length} days (${pct}%)`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phase-card-btn';
    btn.textContent = done === pDays.length ? 'Review Phase →' : `Continue Day ${nextDay.day} →`;
    btn.addEventListener('click', () => selectDay(nextDay.day));

    card.append(top, title, svc, track, stat, btn);
    grid.appendChild(card);
  }

  article.appendChild(grid);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* 30-Product Catalog & Nano Banana Prompt Copier */
function openCatalogModal() {
  const extraModal = document.getElementById('extra-modal');
  const extraTitle = document.getElementById('extra-modal-title');
  const extraBody = document.getElementById('extra-modal-body');

  extraTitle.textContent = `VELORA 30-Product Catalog & Nano Banana Prompts (${(DATA.products || []).length} items)`;
  extraBody.innerHTML = '';

  const controls = document.createElement('div');
  controls.className = 'catalog-controls';
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Filter products (e.g. trench, tee, Footwear, low-stock)...';
  const select = document.createElement('select');
  for (const col of ['All', 'New Arrivals', 'Outerwear', 'Essentials', 'Footwear', 'Accessories']) {
    const opt = document.createElement('option');
    opt.value = col;
    opt.textContent = col;
    select.appendChild(opt);
  }
  controls.append(search, select);

  const grid = document.createElement('div');
  grid.className = 'catalog-grid';

  function renderProducts() {
    const q = search.value.trim().toLowerCase();
    const col = select.value;
    grid.innerHTML = '';
    const items = (DATA.products || []).filter((p) => {
      const colOk = col === 'All' || p.collection === col;
      const qOk = !q || `${p.title} ${p.collection} ${p.category} ${p.skuPrefix} ${p.tags.join(' ')}`.toLowerCase().includes(q);
      return colOk && qOk;
    });

    for (const p of items) {
      const card = document.createElement('div');
      card.className = 'catalog-card';

      const h4 = document.createElement('h4');
      h4.textContent = p.title;

      const meta = document.createElement('div');
      const stockClass = p.stock === 0 ? 'stock-out' : p.stock <= 5 ? 'stock-low' : 'stock-ok';
      const stockLabel = p.stock === 0 ? 'Sold Out (0)' : p.stock <= 5 ? `Low Stock (${p.stock})` : `In Stock (${p.stock})`;
      const pill = document.createElement('span');
      pill.className = `stock-pill ${stockClass}`;
      pill.textContent = stockLabel;
      const priceText = document.createTextNode(`  $${p.price.toFixed(2)} · ${p.collection} · ${p.skuPrefix}`);
      meta.append(pill, priceText);

      const specs = document.createElement('div');
      specs.textContent = `Colors: ${p.colors.join(', ')} | Sizes: ${p.sizes.join(', ')}`;

      const promptBox = document.createElement('div');
      promptBox.className = 'prompt-box';
      promptBox.textContent = p.nanoBananaPrompt;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'phase-card-btn';
      copyBtn.textContent = 'Copy Nano Banana Prompt';
      copyBtn.addEventListener('click', async () => {
        await navigator.clipboard.writeText(p.nanoBananaPrompt);
        copyBtn.textContent = '✓ Prompt Copied!';
        setTimeout(() => (copyBtn.textContent = 'Copy Nano Banana Prompt'), 1500);
      });

      card.append(h4, meta, specs, promptBox, copyBtn);
      grid.appendChild(card);
    }
  }

  search.addEventListener('input', renderProducts);
  select.addEventListener('change', renderProducts);
  renderProducts();

  extraBody.append(controls, grid);
  if (mobileDrawer.open) mobileDrawer.close();
  extraModal.showModal();
}

function selectDay(dayNum) {
  const dayObj = allDays.find((d) => d.day === dayNum) || allDays[0];
  currentDayNum = dayObj.day;
  window.location.hash = `day-${dayObj.day}`;

  const phaseObj = DATA.phases.find((p) => p.id === dayObj.phase);
  const article = document.getElementById('lesson-article');
  article.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'lesson-header';
  const badges = document.createElement('div');
  badges.className = 'lesson-badges';
  for (const txt of [
    `Phase ${String(dayObj.phase).padStart(2, '0')}`,
    `Week ${String(dayObj.week).padStart(2, '0')}`,
    `Day ${dayObj.day} of ${DATA.totalDays}`,
    phaseObj?.level || '',
  ]) {
    if (!txt) continue;
    const b = document.createElement('span');
    b.className = 'badge';
    b.textContent = txt;
    badges.appendChild(b);
  }
  const headerRow = document.createElement('div');
  headerRow.className = 'lesson-header-row';
  const h1 = document.createElement('h1');
  h1.textContent = `Day ${dayObj.day} — ${dayObj.title}`;
  const bmBtn = document.createElement('button');
  bmBtn.type = 'button';
  bmBtn.className = `bookmark-btn${bookmarkedDays.has(dayObj.day) ? ' saved' : ''}`;
  bmBtn.textContent = bookmarkedDays.has(dayObj.day) ? '★ Bookmarked' : '☆ Bookmark';
  bmBtn.addEventListener('click', () => {
    if (bookmarkedDays.has(dayObj.day)) bookmarkedDays.delete(dayObj.day);
    else bookmarkedDays.add(dayObj.day);
    saveSet(BOOKMARKS_KEY, bookmarkedDays);
    selectDay(dayObj.day);
  });
  headerRow.append(h1, bmBtn);
  header.append(badges, headerRow);
  article.appendChild(header);

  renderMarkdownInto(article, dayObj.markdown, dayObj.day);

  /* Personal Daily Notes (persisted in localStorage) */
  const notesCard = document.createElement('section');
  notesCard.className = 'notes-card';
  const notesTitle = document.createElement('h4');
  notesTitle.textContent = `My Notes for Day ${dayObj.day}`;
  const textarea = document.createElement('textarea');
  textarea.placeholder = 'Write your key takeaways, Git commit hash, or questions for today...';
  let allNotes = {};
  try { allNotes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch {}
  textarea.value = allNotes[dayObj.day] || '';
  const status = document.createElement('div');
  status.className = 'notes-status';
  status.textContent = textarea.value ? 'Saved locally' : 'Auto-saves as you type';
  textarea.addEventListener('input', () => {
    try {
      const latest = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
      latest[dayObj.day] = textarea.value;
      localStorage.setItem(NOTES_KEY, JSON.stringify(latest));
      status.textContent = '✓ Saved locally';
    } catch {}
  });
  notesCard.append(notesTitle, textarea, status);
  article.appendChild(notesCard);

  const headings = [...article.querySelectorAll('h4[id]')];
  if (headings.length > 0) {
    const toc = document.createElement('nav');
    toc.className = 'lesson-toc';
    toc.setAttribute('aria-label', 'Lesson sections');
    for (const h of headings) {
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.className = 'toc-pill';
      a.textContent = h.textContent.replace(/^\d+[a-z]?\.\s*/, '');
      a.addEventListener('click', (e) => {
        e.preventDefault();
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      toc.appendChild(a);
    }
    header.after(toc);
  }

  const prevBtn = document.getElementById('prev-day-btn');
  const nextBtn = document.getElementById('next-day-btn');
  const compBtn = document.getElementById('complete-day-btn');
  prevBtn.disabled = dayObj.day <= 1;
  nextBtn.disabled = dayObj.day >= DATA.totalDays;
  const isDone = completedDays.has(dayObj.day);
  compBtn.textContent = isDone ? '✓ Day Completed' : 'Mark Day Complete';
  compBtn.classList.toggle('completed', isDone);

  renderSidebar(document.getElementById('curriculum-nav'));
  renderSidebar(document.getElementById('mobile-nav-mount'));
  updateProgressUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* Color-scheme 2-state toggle per modern-web-guidance */
const themeToggle = document.getElementById('theme-toggle');
const metaScheme = document.querySelector('meta[name="color-scheme"]');
const osDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

themeToggle.addEventListener('click', () => {
  const osDark = osDarkQuery.matches;
  const current = metaScheme.content === 'dark' ? 'dark' : metaScheme.content === 'light' ? 'light' : osDark ? 'dark' : 'light';
  const target = current === 'dark' ? 'light' : 'dark';
  const osCurrent = osDark ? 'dark' : 'light';

  if (target === osCurrent) {
    try { localStorage.removeItem(THEME_KEY); } catch {}
    metaScheme.content = 'light dark';
  } else {
    try { localStorage.setItem(THEME_KEY, target); } catch {}
    metaScheme.content = target;
  }
});

/* Search */
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchResults.hidden = true;
    return;
  }
  const hits = allDays
    .filter((d) => `day ${d.day} ${d.title} ${d.markdown}`.toLowerCase().includes(q))
    .slice(0, 12);

  searchResults.innerHTML = '';
  if (hits.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'search-item';
    empty.textContent = 'No matching days found.';
    searchResults.appendChild(empty);
  } else {
    for (const h of hits) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'search-item';
      const strong = document.createElement('strong');
      strong.textContent = `Day ${h.day} — ${h.title}`;
      const small = document.createElement('small');
      small.textContent = `Phase ${h.phase} · Week ${h.week}`;
      item.append(strong, small);
      item.addEventListener('click', () => {
        selectDay(h.day);
        searchResults.hidden = true;
        searchInput.value = '';
      });
      searchResults.appendChild(item);
    }
  }
  searchResults.hidden = false;
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.topbar-search')) searchResults.hidden = true;
});

/* Pager & Complete button */
document.getElementById('prev-day-btn').addEventListener('click', () => selectDay(currentDayNum - 1));
document.getElementById('next-day-btn').addEventListener('click', () => selectDay(currentDayNum + 1));
document.getElementById('complete-day-btn').addEventListener('click', () => {
  if (completedDays.has(currentDayNum)) completedDays.delete(currentDayNum);
  else completedDays.add(currentDayNum);
  saveSet(COMPLETED_KEY, completedDays);
  selectDay(currentDayNum);
});

/* Continue Learning & Live Code Playground */
document.getElementById('continue-btn')?.addEventListener('click', () => {
  const next = allDays.find((d) => !completedDays.has(d.day)) || allDays[0];
  selectDay(next.day);
});

function openPlaygroundModal() {
  const extraModal = document.getElementById('extra-modal');
  const extraTitle = document.getElementById('extra-modal-title');
  const extraBody = document.getElementById('extra-modal-body');

  extraTitle.textContent = 'VELORA Live Code Playground (HTML / CSS / JS)';
  extraBody.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = 'playground-grid';

  const editors = document.createElement('div');
  editors.className = 'playground-editors';

  const htmlLbl = document.createElement('label');
  htmlLbl.textContent = 'HTML';
  const htmlBox = document.createElement('textarea');
  htmlBox.value = '<div class="card">\n  <h2>VELORA Oversized Tee</h2>\n  <p>$38.00 · 280gsm Organic Cotton</p>\n  <button id="btn">Add to Bag</button>\n</div>';

  const cssLbl = document.createElement('label');
  cssLbl.textContent = 'CSS';
  const cssBox = document.createElement('textarea');
  cssBox.value = 'body { font-family: system-ui; padding: 20px; background: #f6f4ef; }\n.card { background: #fff; padding: 18px; border-radius: 10px; border: 1px solid #e0dbd0; }\nbutton { background: #111; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; cursor: pointer; }';

  const jsLbl = document.createElement('label');
  jsLbl.textContent = 'JavaScript';
  const jsBox = document.createElement('textarea');
  jsBox.value = 'document.getElementById("btn").addEventListener("click", () => alert("Added to VELORA Bag!"));';

  editors.append(htmlLbl, htmlBox, cssLbl, cssBox, jsLbl, jsBox);

  const previewWrap = document.createElement('div');
  previewWrap.className = 'playground-preview-wrap';
  const toolbar = document.createElement('div');
  toolbar.className = 'playground-toolbar';

  const frame = document.createElement('iframe');
  frame.className = 'playground-frame';
  frame.setAttribute('sandbox', 'allow-scripts allow-modals');

  for (const [label, width] of [['Desktop (100%)', '100%'], ['Tablet (768px)', '768px'], ['Mobile (375px)', '375px']]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill-btn';
    b.textContent = label;
    b.addEventListener('click', () => (frame.style.width = width));
    toolbar.appendChild(b);
  }

  function runPreview() {
    frame.srcdoc = `<!doctype html><html><head><style>${cssBox.value}</style></head><body>${htmlBox.value}<script>${jsBox.value}<\/script></body></html>`;
  }

  htmlBox.addEventListener('input', runPreview);
  cssBox.addEventListener('input', runPreview);
  jsBox.addEventListener('input', runPreview);
  runPreview();

  previewWrap.append(toolbar, frame);
  grid.append(editors, previewWrap);
  extraBody.appendChild(grid);
  if (mobileDrawer.open) mobileDrawer.close();
  extraModal.showModal();
}

document.getElementById('playground-btn')?.addEventListener('click', openPlaygroundModal);

/* Dashboard & Catalog triggers */
document.getElementById('dashboard-btn').addEventListener('click', showDashboard);
document.getElementById('catalog-btn').addEventListener('click', openCatalogModal);

/* Keyboard shortcuts: / for Search, Left/Right Arrow for Prev/Next Day, Esc to close */
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.key === 'Escape') {
    searchResults.hidden = true;
    return;
  }
  if (typing) return;
  if (e.key === '/') {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === 'ArrowLeft' && currentDayNum > 1) {
    selectDay(currentDayNum - 1);
  } else if (e.key === 'ArrowRight' && currentDayNum < DATA.totalDays) {
    selectDay(currentDayNum + 1);
  }
});

/* Mobile drawer & Reference modals */
const mobileDrawer = document.getElementById('mobile-drawer');
document.getElementById('mobile-menu-btn').addEventListener('click', () => mobileDrawer.showModal());
document.getElementById('close-drawer-btn').addEventListener('click', () => mobileDrawer.close());

const extraModal = document.getElementById('extra-modal');
const extraTitle = document.getElementById('extra-modal-title');
const extraBody = document.getElementById('extra-modal-body');
const extraTitles = {
  setup: 'Zero-to-Setup Windows Guide',
  cheatsheet: '2026 Quick Reference Cheatsheet',
  troubleshooting: 'Beginner Troubleshooting & Error Dictionary',
  freelance: 'Freelance, Outreach & Interview Playbook',
};

function openExtraModal(key) {
  extraTitle.textContent = extraTitles[key] || 'Reference Guide';
  extraBody.innerHTML = '';
  renderMarkdownInto(extraBody, DATA.extras[key] || '', 0);
  if (mobileDrawer.open) mobileDrawer.close();
  extraModal.showModal();
}

document.querySelectorAll('[data-extra]').forEach((btn) => {
  btn.addEventListener('click', () => openExtraModal(btn.dataset.extra));
});
document.getElementById('close-extra-btn').addEventListener('click', () => extraModal.close());

/* Add Dashboard, 30 Products, and Reference guide pills inside mobile drawer */
const mobileNavMount = document.getElementById('mobile-nav-mount');
const mobileQuick = document.createElement('div');
mobileQuick.className = 'mobile-quick-guides';

const mobDash = document.createElement('button');
mobDash.type = 'button';
mobDash.className = 'pill-btn';
mobDash.textContent = '12-Phase Dashboard';
mobDash.addEventListener('click', () => {
  if (mobileDrawer.open) mobileDrawer.close();
  showDashboard();
});
mobileQuick.appendChild(mobDash);

const mobCat = document.createElement('button');
mobCat.type = 'button';
mobCat.className = 'pill-btn';
mobCat.textContent = '30 Products';
mobCat.addEventListener('click', openCatalogModal);
mobileQuick.appendChild(mobCat);

for (const [key, title] of Object.entries(extraTitles)) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pill-btn';
  b.textContent = title;
  b.addEventListener('click', () => openExtraModal(key));
  mobileQuick.appendChild(b);
}
mobileNavMount.before(mobileQuick);

/* Initial boot from URL hash (#day-42) */
const hashMatch = window.location.hash.match(/^#day-(\d+)$/);
selectDay(hashMatch ? Number(hashMatch[1]) : 1);

/* 4-Hour Daily Block Timer (40m -> 20m -> 100m -> 40m -> 25m -> 15m) */
const TIMER_BLOCKS = [
  { name: 'Learn', mins: 40 },
  { name: 'Docs', mins: 20 },
  { name: 'Build', mins: 100 },
  { name: 'Practice', mins: 40 },
  { name: 'Debug', mins: 25 },
  { name: 'Commit', mins: 15 },
];
let blockIdx = 0;
let remainingSec = TIMER_BLOCKS[0].mins * 60;
let timerId = null;

function renderTimer() {
  const lbl = document.getElementById('timer-label');
  const disp = document.getElementById('timer-display');
  const btn = document.getElementById('timer-toggle');
  if (!lbl || !disp || !btn) return;
  lbl.textContent = TIMER_BLOCKS[blockIdx].name;
  const m = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const s = String(remainingSec % 60).padStart(2, '0');
  disp.textContent = `${m}:${s}`;
  btn.textContent = timerId ? '⏸' : '▶';
}

document.getElementById('timer-toggle')?.addEventListener('click', () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  } else {
    timerId = setInterval(() => {
      if (remainingSec > 0) {
        remainingSec--;
      } else {
        blockIdx = (blockIdx + 1) % TIMER_BLOCKS.length;
        remainingSec = TIMER_BLOCKS[blockIdx].mins * 60;
      }
      renderTimer();
    }, 1000);
  }
  renderTimer();
});

document.getElementById('timer-next')?.addEventListener('click', () => {
  blockIdx = (blockIdx + 1) % TIMER_BLOCKS.length;
  remainingSec = TIMER_BLOCKS[blockIdx].mins * 60;
  renderTimer();
});
renderTimer();

/* Export / Import Progress JSON Backup */
document.getElementById('export-btn')?.addEventListener('click', () => {
  const backup = {
    exportedAt: new Date().toISOString(),
    completedDays: [...completedDays],
    checkedItems: [...checkedItems],
    notes: JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'),
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `velora-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
});

const importFile = document.getElementById('import-file');
document.getElementById('import-btn')?.addEventListener('click', () => importFile?.click());
importFile?.addEventListener('change', async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (Array.isArray(data.completedDays)) {
      completedDays = new Set(data.completedDays);
      saveSet(COMPLETED_KEY, completedDays);
    }
    if (Array.isArray(data.checkedItems)) {
      checkedItems = new Set(data.checkedItems);
      saveSet(CHECKLIST_KEY, checkedItems);
    }
    if (data.notes && typeof data.notes === 'object') {
      localStorage.setItem(NOTES_KEY, JSON.stringify(data.notes));
    }
    selectDay(currentDayNum);
  } catch {}
});
