import { renderStoreLab, getProductImageUri } from './store-sim.js';

const DATA = window.VELORA_CURRICULUM;
const COMPLETED_KEY = 'velora_completed_days_v1';
const CHECKLIST_KEY = 'velora_checklist_v1';
const BOOKMARKS_KEY = 'velora_bookmarks_v1';
const NOTES_KEY = 'velora_daily_notes_v1';
const PLAYGROUND_KEY = 'velora_playground_v2';
const LAST_DAY_KEY = 'velora_last_visited_v1';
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
      if (level === 4 && /^0\.\s+4-Hour Daily Schedule/i.test(hMatch[2])) {
        const det = document.createElement('details');
        det.className = 'schedule-collapse';
        const sum = document.createElement('summary');
        sum.textContent = '0. 4-Hour Daily Schedule & Files Needed (Click to expand)';
        det.appendChild(sum);
        currentContainer.appendChild(det);
        detailsStack.push(currentContainer);
        currentContainer = det;
        i++;
        continue;
      }
      if (level === 4 && detailsStack.length > 0 && currentContainer.classList?.contains('schedule-collapse')) {
        currentContainer = detailsStack.pop() || container;
      }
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

      const thumb = document.createElement('img');
      thumb.src = getProductImageUri(p.title, p.category);
      thumb.alt = p.title;
      thumb.style.cssText = 'width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;margin-bottom:4px;';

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

      card.append(thumb, h4, meta, specs, promptBox, copyBtn);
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
  try { localStorage.setItem(LAST_DAY_KEY, String(dayObj.day)); } catch {}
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
    .map((d) => {
      const titleLow = d.title.toLowerCase();
      const bodyLow = d.markdown.toLowerCase();
      let score = 0;
      if (`day ${d.day}` === q) score += 100;
      if (titleLow.includes(q)) score += 50;
      if (bodyLow.includes(q)) score += 10;
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.d.day - b.d.day)
    .slice(0, 50)
    .map((x) => x.d);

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

/* Continue Learning (resumes last visited day, or first incomplete day) */
document.getElementById('continue-btn')?.addEventListener('click', () => {
  let targetDay = null;
  try {
    const saved = Number(localStorage.getItem(LAST_DAY_KEY));
    if (saved >= 1 && saved <= DATA.totalDays) targetDay = saved;
  } catch {}
  if (!targetDay) {
    targetDay = (allDays.find((d) => !completedDays.has(d.day)) || allDays[0]).day;
  }
  selectDay(targetDay);
});

/* Watch VELORA Grow — 12-Milestone Visual Project Journey */
const MILESTONES = [
  { id: '01', title: 'Basic HTML Storefront', day: 8, result: 'Semantic HTML5 homepage, header, hero, and footer' },
  { id: '02', title: 'Responsive Fashion Website', day: 14, result: 'CSS Grid, Container Queries, mobile drawer, 375px–1440px' },
  { id: '03', title: 'Interactive JavaScript Store', day: 21, result: 'ES Modules, Web Components, filters & localStorage cart' },
  { id: '04', title: 'Shopify Development Store', day: 7, result: '30 VELORA products, 5 collections, Horizon, test order' },
  { id: '05', title: 'Customized Horizon Theme', day: 42, result: '10 editable sections, /blocks theme blocks, Metaobjects' },
  { id: '06', title: 'Advanced Product Page', day: 56, result: 'Swatches, size pills, <dialog> size guide, sticky ATC, FBT' },
  { id: '07', title: 'AJAX Cart & Filtering', day: 77, result: 'Zero-reload cart drawer, Section Rendering API, $100 free-shipping bar' },
  { id: '08', title: 'Automated Ecommerce Workflows', day: 112, result: 'Web Pixels, Klaviyo flows, Shopify Flow & 6 n8n automations' },
  { id: '09', title: 'Custom Embedded Shopify App', day: 140, result: 'React Router v7+, Polaris Web Components, GraphQL 2026-10, Wasm Functions' },
  { id: '10', title: 'Inventory Management & WMS', day: 154, result: 'Bulk Operations, HMAC idempotent webhooks, queue & WooCommerce migration' },
  { id: '11', title: 'AI Shopping & Merchant Assistant', day: 175, result: 'Gemini/OpenAI RAG, grounded stock/prices, Storefront MCP' },
  { id: '12', title: 'Finished Portfolio Case Study', day: 182, result: '7 case studies + demo videos live on shahzaibnawaz.dev' },
];

document.getElementById('grow-btn')?.addEventListener('click', () => {
  const article = document.getElementById('lesson-article');
  article.innerHTML = '';
  const header = document.createElement('header');
  header.className = 'lesson-header';
  const h1 = document.createElement('h1');
  h1.textContent = 'Watch VELORA Grow — 12-Milestone Project Journey';
  const sub = document.createElement('p');
  sub.textContent = 'See how VELORA evolves from a static HTML page on Day 8 into a full AI-powered Shopify ecosystem by Day 182.';
  header.append(h1, sub);
  article.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'dashboard-grid';
  for (const m of MILESTONES) {
    const card = document.createElement('div');
    card.className = 'phase-card';
    const top = document.createElement('div');
    top.className = 'phase-card-top';
    top.textContent = `Milestone ${m.id} · Day ${m.day}`;
    const h3 = document.createElement('h3');
    h3.textContent = m.title;
    const p = document.createElement('p');
    p.className = 'phase-service';
    p.textContent = m.result;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phase-card-btn';
    btn.textContent = `Open Day ${m.day} →`;
    btn.addEventListener('click', () => selectDay(m.day));
    card.append(top, h3, p, btn);
    grid.appendChild(card);
  }
  article.appendChild(grid);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function extractStarterFromDay(dayObj) {
  const blocks = [...dayObj.markdown.matchAll(/```(html|css|js|javascript)\n([\s\S]*?)```/gi)];
  const rawHtml = blocks.find((b) => /^html$/i.test(b[1]))?.[2]?.trim();
  const rawCss = blocks.find((b) => /^css$/i.test(b[1]))?.[2]?.trim();
  const rawJs = blocks.find((b) => /^(js|javascript)$/i.test(b[1]))?.[2]?.trim();

  if (rawHtml || rawCss || rawJs) {
    return {
      html: rawHtml || `<div class="velora-box"><h2>Day ${dayObj.day}: ${dayObj.title}</h2></div>`,
      css: rawCss || 'body { font-family: system-ui; padding: 20px; background: #f6f4ef; }',
      js: rawJs || '// Write your JS here',
      hint: `Focus on ${dayObj.title} and check the browser preview as you edit.`,
    };
  }

  /* Lesson-specific incomplete interactive starter so learners actually write code to pass tests */
  const imgUri = getProductImageUri('VELORA Classic Oversized Tee', 'Tops', '#18181b');
  return {
    html: `<article class="velora-pdp">\n  <img src="${imgUri}" alt="VELORA Classic Oversized Tee" />\n  <div class="info">\n    <span class="tag">VELORA · Day ${dayObj.day} Task</span>\n    <h2>VELORA Classic Oversized Tee</h2>\n    <p class="price" id="price">$38.00 <s>$48.00</s></p>\n    <label>Size: <select id="size"><option value="S">S (In Stock: 15)</option><option value="M">M (In Stock: 20)</option><option value="L">L (Low Stock: 3)</option></select></label>\n    <!-- TODO 1: Add a Color selector: <select id="color"><option value="BLK">Black</option><option value="IVR">Ivory</option></select> -->\n    <button id="add-btn">Add to Bag</button>\n    <p id="status"></p>\n  </div>\n</article>`,
    css: `body { font-family: system-ui; padding: 18px; background: #f6f4ef; }\n.velora-pdp { display: flex; gap: 16px; background: #fff; padding: 16px; border-radius: 10px; border: 1px solid #e0dbd0; max-width: 520px; }\n.velora-pdp img { width: 150px; border-radius: 8px; object-fit: cover; }\n.tag { font-size: 11px; color: #008060; font-weight: 700; text-transform: uppercase; }\n.price { font-weight: 700; font-size: 18px; }\n.price s { color: #888; font-weight: 400; font-size: 14px; }\nbutton { margin-top: 10px; background: #008060; color: #fff; border: 0; padding: 9px 14px; border-radius: 6px; cursor: pointer; font-weight: 600; }`,
    js: `const btn = document.getElementById("add-btn");\nconst sizeEl = document.getElementById("size");\nconst statusEl = document.getElementById("status");\nbtn.addEventListener("click", () => {\n  // TODO 2: Read #color value and print: "Added <COLOR> <SIZE> (SKU: VLR-TEE-<COLOR>-<SIZE>)"\n  statusEl.textContent = "Size " + sizeEl.value;\n});`,
    solutionHtml: `<article class="velora-pdp">\n  <img src="${imgUri}" alt="VELORA Classic Oversized Tee" />\n  <div class="info">\n    <span class="tag">VELORA · Day ${dayObj.day} Solution</span>\n    <h2>VELORA Classic Oversized Tee</h2>\n    <p class="price" id="price">$38.00 <s>$48.00</s></p>\n    <label>Color: <select id="color"><option value="BLK">Black</option><option value="IVR">Ivory</option></select></label>\n    <label>Size: <select id="size"><option value="S">S (15)</option><option value="M">M (20)</option><option value="L">L (3)</option></select></label>\n    <button id="add-btn">Add to Bag</button>\n    <p id="status"></p>\n  </div>\n</article>`,
    solutionJs: `const btn = document.getElementById("add-btn");\nconst sizeEl = document.getElementById("size");\nconst colorEl = document.getElementById("color");\nconst statusEl = document.getElementById("status");\nbtn.addEventListener("click", () => {\n  statusEl.textContent = "✓ Added " + colorEl.value + " " + sizeEl.value + " (SKU: VLR-TEE-" + colorEl.value + "-" + sizeEl.value + ")";\n});`,
    hint: `Add <select id="color"><option value="BLK">Black</option><option value="IVR">Ivory</option></select> in HTML, then read document.getElementById("color").value in JS!`,
  };
}

function openPlaygroundModal() {
  const extraModal = document.getElementById('extra-modal');
  const extraTitle = document.getElementById('extra-modal-title');
  const extraBody = document.getElementById('extra-modal-body');
  const dayObj = allDays.find((d) => d.day === currentDayNum) || allDays[0];
  const starter = extractStarterFromDay(dayObj);

  let savedMap = {};
  try { savedMap = JSON.parse(localStorage.getItem(PLAYGROUND_KEY) || '{}'); } catch {}
  const saved = savedMap[dayObj.day] || starter;

  extraTitle.textContent = `Code Playground — Day ${dayObj.day}: ${dayObj.title}`;
  extraBody.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = 'playground-grid';

  const editors = document.createElement('div');
  editors.className = 'playground-editors';

  const htmlLbl = document.createElement('label');
  htmlLbl.textContent = 'HTML / Liquid';
  const htmlBox = document.createElement('textarea');
  htmlBox.value = saved.html;

  const cssLbl = document.createElement('label');
  cssLbl.textContent = 'CSS';
  const cssBox = document.createElement('textarea');
  cssBox.value = saved.css;

  const jsLbl = document.createElement('label');
  jsLbl.textContent = 'JavaScript';
  const jsBox = document.createElement('textarea');
  jsBox.value = saved.js;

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

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'pill-btn';
  resetBtn.textContent = 'Reset to Starter';
  resetBtn.addEventListener('click', () => {
    htmlBox.value = starter.html;
    cssBox.value = starter.css;
    jsBox.value = starter.js;
    savePlayground();
    runPreview();
  });

  const hintBtn = document.createElement('button');
  hintBtn.type = 'button';
  hintBtn.className = 'pill-btn';
  hintBtn.textContent = 'Show Hint';

  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'pill-btn primary-pill';
  checkBtn.textContent = 'Check My Code';

  const solBtn = document.createElement('button');
  solBtn.type = 'button';
  solBtn.className = 'pill-btn';
  solBtn.textContent = 'Load Solution';
  solBtn.addEventListener('click', () => {
    if (starter.solutionHtml) htmlBox.value = starter.solutionHtml;
    if (starter.solutionJs) jsBox.value = starter.solutionJs;
    savePlayground();
    runPreview();
    logToConsole('Loaded instructor solution. Click "Check My Code" to verify.');
  });

  toolbar.append(resetBtn, hintBtn, checkBtn, solBtn);

  const hintBox = document.createElement('div');
  hintBox.className = 'playground-hint';
  hintBox.hidden = true;
  hintBox.textContent = `💡 Hint: ${starter.hint || 'Check the lesson instructions and inspect the live preview below.'}`;
  hintBtn.addEventListener('click', () => {
    hintBox.hidden = !hintBox.hidden;
  });

  const consoleBox = document.createElement('div');
  consoleBox.className = 'playground-console';
  consoleBox.textContent = '> Console ready. Complete the TODOs and click "Check My Code".';

  function logToConsole(msg) {
    const line = document.createElement('div');
    line.textContent = `> ${msg}`;
    consoleBox.appendChild(line);
    consoleBox.scrollTop = consoleBox.scrollHeight;
  }

  checkBtn.addEventListener('click', () => {
    consoleBox.textContent = '';
    const tests = [
      ['HTML contains valid element tags', /<[a-z][\s\S]*>/i.test(htmlBox.value), 'Add valid HTML tags inside the HTML box.'],
      ['No unfinished TODO comments left in JS', !/TODO\s*\d*:/i.test(jsBox.value), 'Replace the TODO comment in JS with working code.'],
      ['CSS has styling rules (> 20 chars)', cssBox.value.trim().length > 20, 'Add CSS styling rules in the CSS box.'],
    ];
    if (starter.solutionHtml) {
      tests.push(['Added <select id="color"> in HTML', /id\s*=\s*["']color["']/i.test(htmlBox.value), 'Missing <select id="color"> in HTML.']);
      tests.push(['JS reads color element/value', /color/i.test(jsBox.value) && /getElementById|querySelector/i.test(jsBox.value), 'Read #color in JS using document.getElementById("color").']);
    }
    let passed = 0;
    for (const [name, ok, failMsg] of tests) {
      if (ok) passed++;
      logToConsole(`${ok ? '✓ PASS' : '✗ FAIL'}: ${name}${ok ? '' : ' — ' + failMsg}`);
    }
    logToConsole(`Result: ${passed}/${tests.length} tests passed.`);
  });

  window.addEventListener('message', (ev) => {
    if (ev.data && ev.data.veloraConsole) {
      logToConsole(ev.data.veloraConsole);
    }
  });

  function savePlayground() {
    try {
      const latest = JSON.parse(localStorage.getItem(PLAYGROUND_KEY) || '{}');
      latest[dayObj.day] = { html: htmlBox.value, css: cssBox.value, js: jsBox.value };
      localStorage.setItem(PLAYGROUND_KEY, JSON.stringify(latest));
    } catch {}
  }

  function runPreview() {
    consoleBox.textContent = '> Running preview...';
    const hook = `<script>
      (function(){
        const send = (m) => parent.postMessage({ veloraConsole: String(m) }, '*');
        const origLog = console.log;
        console.log = (...args) => { send(args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')); origLog.apply(console, args); };
        window.onerror = (msg) => send('ERROR: ' + msg);
      })();
    <\/script>`;
    frame.srcdoc = `<!doctype html><html><head><style>${cssBox.value}</style>${hook}</head><body>${htmlBox.value}<script>${jsBox.value}<\/script></body></html>`;
  }

  htmlBox.addEventListener('input', () => { savePlayground(); runPreview(); });
  cssBox.addEventListener('input', () => { savePlayground(); runPreview(); });
  jsBox.addEventListener('input', () => { savePlayground(); runPreview(); });
  runPreview();

  previewWrap.append(toolbar, hintBox, frame, consoleBox);
  grid.append(editors, previewWrap);
  extraBody.appendChild(grid);
  if (mobileDrawer.open) mobileDrawer.close();
  extraModal.showModal();
}

document.getElementById('playground-btn')?.addEventListener('click', openPlaygroundModal);

/* My Store Lab & Dropdown Menus */
document.getElementById('store-lab-btn')?.addEventListener('click', () => {
  renderStoreLab(document.getElementById('lesson-article'), DATA.products || []);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.querySelectorAll('.nav-dropdown').forEach((wrap) => {
  const trigger = wrap.querySelector('.dropdown-trigger');
  const menu = wrap.querySelector('.dropdown-menu');
  trigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !menu.hidden;
    document.querySelectorAll('.dropdown-menu').forEach((m) => (m.hidden = true));
    menu.hidden = isOpen;
    trigger.setAttribute('aria-expanded', String(!isOpen));
  });
});
document.addEventListener('click', () => {
  document.querySelectorAll('.dropdown-menu').forEach((m) => (m.hidden = true));
});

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
  clients: '12 Real Client Simulation Assignments',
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

/* Export / Import Progress JSON Backup (v2: includes bookmarks, playground, lastVisitedDay + validation) */
function setBackupStatus(msg, type = '') {
  const el = document.getElementById('backup-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `backup-status ${type}`.trim();
}

document.getElementById('export-btn')?.addEventListener('click', () => {
  const backup = {
    version: 2,
    exportedAt: new Date().toISOString(),
    lastVisitedDay: currentDayNum,
    completedDays: [...completedDays],
    checkedItems: [...checkedItems],
    bookmarkedDays: [...bookmarkedDays],
    notes: JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'),
    playgroundCode: JSON.parse(localStorage.getItem(PLAYGROUND_KEY) || '{}'),
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `velora-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setBackupStatus('✓ Full backup exported', 'ok');
});

const importFile = document.getElementById('import-file');
document.getElementById('import-btn')?.addEventListener('click', () => importFile?.click());
importFile?.addEventListener('change', async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== 'object' || !Array.isArray(data.completedDays)) {
      throw new Error('Invalid backup format: missing completedDays array.');
    }
    completedDays = new Set(data.completedDays);
    saveSet(COMPLETED_KEY, completedDays);
    if (Array.isArray(data.checkedItems)) {
      checkedItems = new Set(data.checkedItems);
      saveSet(CHECKLIST_KEY, checkedItems);
    }
    if (Array.isArray(data.bookmarkedDays)) {
      bookmarkedDays = new Set(data.bookmarkedDays);
      saveSet(BOOKMARKS_KEY, bookmarkedDays);
    }
    if (data.notes && typeof data.notes === 'object') {
      localStorage.setItem(NOTES_KEY, JSON.stringify(data.notes));
    }
    if (data.playgroundCode && typeof data.playgroundCode === 'object') {
      localStorage.setItem(PLAYGROUND_KEY, JSON.stringify(data.playgroundCode));
    }
    if (typeof data.lastVisitedDay === 'number') {
      localStorage.setItem(LAST_DAY_KEY, String(data.lastVisitedDay));
    }
    selectDay(data.lastVisitedDay || currentDayNum);
    setBackupStatus('✓ Backup restored successfully', 'ok');
  } catch (err) {
    setBackupStatus(`✗ Import failed: ${err.message}`, 'error');
  } finally {
    importFile.value = '';
  }
});
