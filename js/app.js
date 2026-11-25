import { firebaseConfig } from '../firebase-config.js';
import { CATEGORIES, normalize, guessCategory, splitTrailingAmount, cleanAmount } from './categories.js';
import { t, categoryName, applyLanguage, toggleLanguage } from './i18n.js';
import { createLocalBackend } from './backend-local.js';

const $ = (id) => document.getElementById(id);
const IS_PREVIEW = location.pathname.startsWith('/preview');
const CODE_KEY = 'grocery.listCode';
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 10;
// Only phones that ran the app before lists had codes still have these caches.
const EARLIER_CACHES = ['grocery-v1', 'grocery-v2'];
const CITY_KEY = 'grocery.city';
const HEBREW = /[\u0590-\u05FF]/;

const CHECK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PRICE_ICON = '<span aria-hidden="true">₪</span>';
const EDIT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';

let service = null;
let backend = null;
let listCode = null;
let stopList = null;
let items = [];
let learned = {};
let syncState = 'synced';
let renderWaiting = false;
let poppedId = null;
let editingId = null;
let editingCategory = null;
let toastTimer = null;
let undoAction = null;
let pendingCompare = null;

function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function reportFailure(error) {
  console.error(error);
  showToast(t('saveError'));
}

function save(promise) {
  promise.catch(reportFailure);
}

// dir="auto" treats an empty input as left-to-right, which misplaces punctuation in a
// Hebrew placeholder. Empty inputs follow the page direction; typed text picks its own.
function syncInputDirection(input) {
  if (input.value) input.dir = 'auto';
  else input.removeAttribute('dir');
}

/* ---------- Rendering ---------- */

function measureRows() {
  const rects = new Map();
  document.querySelectorAll('.row').forEach((row) => rects.set(row.dataset.id, row.getBoundingClientRect()));
  return rects;
}

function animateRows(before) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.row').forEach((row) => {
    const old = before.get(row.dataset.id);
    if (!old) return;
    const dy = old.top - row.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) {
      row.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
    }
  });
}

function renderRow(item) {
  const row = el('div', `row${item.checked ? ' done' : ''}${item.id === poppedId ? ' pop' : ''}`);
  row.dataset.id = item.id;

  const toggle = el('button', 'toggle');
  toggle.type = 'button';
  toggle.dataset.action = 'toggle';
  toggle.setAttribute('aria-pressed', String(Boolean(item.checked)));
  const box = el('span', 'box');
  box.innerHTML = CHECK_ICON;
  const name = el('span', 'name', item.name);
  name.dir = 'auto';
  toggle.append(box, name);

  const qty = el('input', 'qty');
  qty.type = 'text';
  qty.inputMode = 'decimal';
  qty.dir = 'ltr';
  qty.maxLength = 5;
  qty.autocomplete = 'off';
  qty.enterKeyHint = 'done';
  qty.value = item.qty || '';
  qty.placeholder = t('amount');
  qty.setAttribute('aria-label', t('amountOf', item.name));

  const compare = el('button', 'more compare');
  compare.type = 'button';
  compare.dataset.action = 'compare';
  compare.setAttribute('aria-label', t('compare', item.name));
  compare.innerHTML = PRICE_ICON;

  const more = el('button', 'more');
  more.type = 'button';
  more.dataset.action = 'edit';
  more.setAttribute('aria-label', t('edit', item.name));
  more.innerHTML = EDIT_ICON;

  row.append(toggle, qty, compare, more);
  return row;
}

function renderGroup(category, groupItems) {
  const group = el('section', 'group');
  group.dataset.cat = category.id;

  const remaining = groupItems.filter((item) => !item.checked).length;
  const head = el('h2', 'group-head');
  head.style.margin = '0';
  const emoji = el('span', 'group-emoji', category.emoji);
  emoji.setAttribute('aria-hidden', 'true');
  head.append(emoji, el('span', '', categoryName(category.id)));
  head.append(el('span', 'group-count', remaining ? t('left', remaining) : t('allInCart')));
  group.append(head);

  [...groupItems]
    .sort((a, b) => (Number(a.checked) - Number(b.checked)) || (a.createdAt - b.createdAt))
    .forEach((item) => group.append(renderRow(item)));
  return group;
}

function renderSummary() {
  const total = items.length;
  const done = items.filter((item) => item.checked).length;
  $('progress-bar').style.width = total ? `${Math.round((done / total) * 100)}%` : '0';
  if (!total) $('count').textContent = t('noItems');
  else if (done === total) $('count').textContent = t('allDone', total);
  else $('count').textContent = t('progress', done, total);

  $('empty').hidden = total > 0;
  $('clear').hidden = done === 0;
  $('clear').textContent = t('clear', done);
}

function renderStatus() {
  const status = $('status');
  const offline = !navigator.onLine;
  status.classList.toggle('offline', offline);
  if (offline) status.textContent = t('offline');
  else status.textContent = syncState === 'synced' ? t('synced') : t('syncing');
}

function render() {
  // Rebuilding the rows would drop the keyboard while someone is typing an amount.
  if (document.activeElement?.classList.contains('qty')) {
    renderWaiting = true;
    renderSummary();
    return;
  }
  renderWaiting = false;

  const before = measureRows();
  const list = $('list');
  const groups = CATEGORIES
    .map((category) => [category, items.filter((item) => (item.category || 'other') === category.id)])
    .filter(([, groupItems]) => groupItems.length)
    .map(([category, groupItems]) => renderGroup(category, groupItems));
  list.replaceChildren(...groups);
  animateRows(before);
  poppedId = null;
  renderSummary();
}

function renderAll() {
  applyLanguage();
  $('add-name').placeholder = t('addPlaceholder');
  $('add-qty').placeholder = t('amount');
  $('add-qty').setAttribute('aria-label', t('amount'));
  $('add-name').setAttribute('aria-label', t('addPlaceholder'));
  $('add-btn').setAttribute('aria-label', t('add'));
  document.querySelectorAll('.lang-btn').forEach((button) => {
    button.textContent = t('switchLang');
    button.setAttribute('aria-label', t('switchLangLabel'));
  });
  renderStatus();
  render();
}

/* ---------- Toast ---------- */

function showToast(message, undo = null) {
  clearTimeout(toastTimer);
  undoAction = undo;
  $('toast-text').textContent = message;
  $('toast-undo').hidden = !undo;
  $('toast').hidden = false;
  toastTimer = setTimeout(hideToast, undo ? 6000 : 3000);
}

function hideToast() {
  $('toast').hidden = true;
  undoAction = null;
}

/* ---------- Actions ---------- */

function categoryFor(name) {
  return learned[normalize(name)] || guessCategory(name);
}

function addItem(rawName, rawQty) {
  const typed = rawName.trim();
  if (!typed) {
    $('add-error').textContent = t('emptyName');
    $('add-name').focus();
    return;
  }
  const split = splitTrailingAmount(typed);
  const name = split.name;
  const qty = cleanAmount(rawQty) || split.qty;

  const existing = items.find((item) => normalize(item.name) === normalize(name));
  if (existing) {
    const patch = {};
    if (qty) patch.qty = qty;
    if (existing.checked) patch.checked = false;
    else showToast(t('alreadyOnList', existing.name));
    if (Object.keys(patch).length) save(backend.update(existing.id, patch));
  } else {
    save(backend.add({
      id: uid(), name, qty, category: categoryFor(name), checked: false, createdAt: Date.now(),
    }));
  }
  $('add-name').value = '';
  syncInputDirection($('add-name'));
  $('add-qty').value = '';
  $('add-error').textContent = '';
  $('add-name').focus();
}

function toggleItem(id) {
  const item = items.find((x) => x.id === id);
  if (!item) return;
  poppedId = id;
  save(backend.update(id, { checked: !item.checked }));
}

function saveAmountFrom(input) {
  const id = input.closest('.row').dataset.id;
  const item = items.find((x) => x.id === id);
  if (!item) return;
  const qty = cleanAmount(input.value);
  input.value = qty;
  if (qty !== (item.qty || '')) save(backend.update(id, { qty }));
}

function clearChecked() {
  const removed = items.filter((item) => item.checked);
  if (!removed.length) return;
  save(backend.remove(removed.map((item) => item.id)));
  showToast(t('cleared', removed.length), () => save(backend.restore(removed)));
}

/* ---------- Edit sheet ---------- */

function drawCategoryChips() {
  const chips = CATEGORIES.map((category) => {
    const chip = el('button', 'cat-chip', `${category.emoji} ${categoryName(category.id)}`);
    chip.type = 'button';
    chip.setAttribute('role', 'radio');
    chip.setAttribute('aria-checked', String(category.id === editingCategory));
    chip.dataset.category = category.id;
    return chip;
  });
  $('sheet-cats').setAttribute('role', 'radiogroup');
  $('sheet-cats').replaceChildren(...chips);
}

function openSheet(id) {
  const item = items.find((x) => x.id === id);
  if (!item) return;
  editingId = id;
  editingCategory = item.category || 'other';
  $('sheet-name').value = item.name;
  syncInputDirection($('sheet-name'));
  $('sheet-qty').value = item.qty || '';
  $('sheet-error').textContent = '';
  drawCategoryChips();
  $('sheet').showModal();
}

function saveSheet() {
  const item = items.find((x) => x.id === editingId);
  if (!item) { $('sheet').close(); return; }
  const name = $('sheet-name').value.trim();
  if (!name) {
    $('sheet-error').textContent = t('emptyName');
    $('sheet-name').focus();
    return;
  }
  const patch = {};
  if (name !== item.name) patch.name = name;
  const qty = cleanAmount($('sheet-qty').value);
  if (qty !== (item.qty || '')) patch.qty = qty;
  if (editingCategory !== item.category) {
    patch.category = editingCategory;
    save(backend.setLearned(normalize(name), editingCategory));
  }
  if (Object.keys(patch).length) save(backend.update(item.id, patch));
  $('sheet').close();
}

function deleteFromSheet() {
  const item = items.find((x) => x.id === editingId);
  $('sheet').close();
  if (!item) return;
  save(backend.remove([item.id]));
  showToast(t('deleted', item.name), () => save(backend.restore([item])));
}

/* ---------- Price comparison ---------- */

function readCity() {
  try { return localStorage.getItem(CITY_KEY) || ''; } catch { return ''; }
}

function saveCity(city) {
  try { localStorage.setItem(CITY_KEY, city); } catch { /* asked again next time */ }
}

// CHP's shareable results link: city / street id / city id / product / barcode. Zeros let CHP pick.
function compareUrl(city, name) {
  const part = (text) => encodeURIComponent(text.replace(/\//g, ' ').trim());
  return `https://chp.co.il/${part(city)}/0/0/${part(name)}/0`;
}

function openCompare(city, name) {
  window.open(compareUrl(city, name), '_blank', 'noopener');
}

function compareItem(id) {
  const item = items.find((x) => x.id === id);
  if (!item) return;
  if (!HEBREW.test(item.name)) {
    showToast(t('compareHebrewOnly'));
    return;
  }
  const city = readCity();
  if (city) openCompare(city, item.name);
  else openCitySheet(item.name);
}

function openCitySheet(itemName) {
  pendingCompare = itemName;
  $('city-input').value = readCity();
  $('city-input').placeholder = t('cityPlaceholder');
  $('city-error').textContent = '';
  $('city-save').textContent = itemName ? t('cityCompare') : t('citySave');
  $('city-sheet').showModal();
}

function saveCityFromSheet() {
  const city = $('city-input').value.replace(/\s+/g, ' ').trim();
  if (!city) {
    $('city-error').textContent = t('cityEmpty');
    return;
  }
  if (!HEBREW.test(city)) {
    $('city-error').textContent = t('cityHebrew');
    return;
  }
  saveCity(city);
  $('city-sheet').close();
  if (pendingCompare) openCompare(city, pendingCompare);
  pendingCompare = null;
}

function renderCityLine() {
  const city = readCity();
  $('city-current').textContent = city ? t('cityLine', city) : t('cityNone');
}

/* ---------- Wiring ---------- */

function bindEvents() {
  $('add-form').addEventListener('submit', (event) => {
    event.preventDefault();
    addItem($('add-name').value, $('add-qty').value);
  });
  $('add-name').addEventListener('input', () => {
    $('add-error').textContent = '';
    syncInputDirection($('add-name'));
  });

  $('list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { id } = button.closest('.row').dataset;
    if (button.dataset.action === 'toggle') toggleItem(id);
    else if (button.dataset.action === 'compare') compareItem(id);
    else openSheet(id);
  });
  $('list').addEventListener('change', (event) => {
    if (event.target.classList.contains('qty')) saveAmountFrom(event.target);
  });
  $('list').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.classList.contains('qty')) event.target.blur();
  });
  $('list').addEventListener('focusout', (event) => {
    if (!event.target.classList.contains('qty')) return;
    // Waits a tick so activeElement has moved on, then applies anything held back while typing.
    setTimeout(() => { if (renderWaiting) render(); });
  });

  $('clear').addEventListener('click', clearChecked);
  document.querySelectorAll('.lang-btn').forEach((button) => button.addEventListener('click', () => {
    toggleLanguage();
    $('add-error').textContent = '';
    $('join-error').textContent = '';
    renderAll();
  }));

  $('create-list').addEventListener('click', createList);
  $('join-form').addEventListener('submit', (event) => {
    event.preventDefault();
    joinList();
  });
  $('join-code').addEventListener('input', () => { $('join-error').textContent = ''; });
  $('share').addEventListener('click', openShare);
  $('share-close').addEventListener('click', () => $('share-sheet').close());
  $('share-copy').addEventListener('click', copyCode);
  $('share-send').addEventListener('click', sendCode);
  $('share-leave').addEventListener('click', leaveList);
  $('share-sheet').addEventListener('click', (event) => {
    if (event.target === $('share-sheet')) $('share-sheet').close();
  });
  $('city-change').addEventListener('click', () => {
    $('share-sheet').close();
    openCitySheet(null);
  });
  $('city-form').addEventListener('submit', (event) => {
    event.preventDefault();
    saveCityFromSheet();
  });
  $('city-input').addEventListener('input', () => { $('city-error').textContent = ''; });
  $('city-cancel').addEventListener('click', () => $('city-sheet').close());
  $('city-sheet').addEventListener('click', (event) => {
    if (event.target === $('city-sheet')) $('city-sheet').close();
  });
  $('toast-undo').addEventListener('click', () => {
    if (undoAction) undoAction();
    hideToast();
  });

  $('sheet-form').addEventListener('submit', (event) => {
    event.preventDefault();
    saveSheet();
  });
  $('sheet-cancel').addEventListener('click', () => $('sheet').close());
  $('sheet-delete').addEventListener('click', deleteFromSheet);
  $('sheet-name').addEventListener('input', () => {
    $('sheet-error').textContent = '';
    syncInputDirection($('sheet-name'));
  });
  $('sheet-cats').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-category]');
    if (!chip) return;
    editingCategory = chip.dataset.category;
    drawCategoryChips();
  });
  $('sheet').addEventListener('click', (event) => {
    if (event.target === $('sheet')) $('sheet').close();
  });

  window.addEventListener('online', renderStatus);
  window.addEventListener('offline', renderStatus);
}

function startList() {
  stopList = backend.subscribe({
    onItems(next) { items = next; render(); },
    onLearned(next) { learned = next; },
    onStatus(next) { syncState = next; renderStatus(); },
    onError(error) {
      console.error(error);
      showToast(t('loadError'));
    },
  });
}

function sampleItems() {
  return t('samples').map(([name, qty, checked], index) => ({
    id: `sample-${index}`, name, qty, category: guessCategory(name), checked: Boolean(checked), createdAt: index,
  }));
}

/* ---------- Lists and codes ---------- */

function readSavedCode() {
  try { return localStorage.getItem(CODE_KEY); } catch { return null; }
}

function saveCode(code) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch { /* the code just won't persist */ }
}

function generateCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return Array.from(bytes, (byte) => CODE_CHARS[byte % CODE_CHARS.length]).join('');
}

function formatCode(code) {
  return `${code.slice(0, 5)}-${code.slice(5)}`;
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => { setTimeout(() => reject(new Error('timeout')), ms); }),
  ]);
}

function showList() {
  $('welcome').hidden = true;
  $('app').hidden = false;
  $('demo-note').hidden = !backend.demo;
  $('share').hidden = backend.demo;
  startList();
  renderAll();
}

function openList(code) {
  listCode = code;
  saveCode(code);
  backend = service.openList(code);
  showList();
}

function showWelcome() {
  $('app').hidden = true;
  $('welcome').hidden = false;
  renderAll();
}

function createList() {
  const code = generateCode();
  service.createList(code).catch(reportFailure);
  openList(code);
  openShare();
}

async function joinList() {
  const code = $('join-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== CODE_LENGTH) {
    $('join-error').textContent = t('codeInvalid');
    return;
  }
  $('join-btn').disabled = true;
  try {
    if (await withTimeout(service.listExists(code), 10000)) {
      $('join-code').value = '';
      openList(code);
    } else {
      $('join-error').textContent = t('codeNotFound');
    }
  } catch (error) {
    console.error(error);
    $('join-error').textContent = t('codeOffline');
  } finally {
    $('join-btn').disabled = false;
  }
}

function leaveList() {
  if (!window.confirm(t('leaveConfirm'))) return;
  $('share-sheet').close();
  stopList?.();
  stopList = null;
  backend = null;
  listCode = null;
  items = [];
  learned = {};
  saveCode(null);
  showWelcome();
}

function openShare() {
  $('share-code').textContent = formatCode(listCode);
  $('share-send').hidden = !navigator.share;
  renderCityLine();
  $('share-sheet').showModal();
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(formatCode(listCode));
    // A toast would sit behind the open sheet, so the button confirms it.
    $('share-copy').textContent = t('copied');
    setTimeout(() => { $('share-copy').textContent = t('shareCopy'); }, 1500);
  } catch (error) {
    console.error(error);
  }
}

function sendCode() {
  navigator.share({ text: t('shareMessage', location.origin, formatCode(listCode)) })
    .catch(() => { /* closing the share menu is not an error */ });
}

async function hasEarlierInstall() {
  try {
    return (await Promise.all(EARLIER_CACHES.map((name) => caches.has(name)))).some(Boolean);
  } catch {
    return false;
  }
}

function registerWorker() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
}

async function main() {
  applyLanguage();
  bindEvents();

  if (IS_PREVIEW || !firebaseConfig) {
    backend = createLocalBackend(sampleItems());
    showList();
    return;
  }

  const { createFirebaseService } = await import('./backend-firebase.js');
  service = createFirebaseService(firebaseConfig);

  let code = readSavedCode();
  const earlierInstall = !code && await hasEarlierInstall();
  if (earlierInstall) code = await withTimeout(service.readHandoff(), 6000).catch(() => null);

  if (code) openList(code);
  else showWelcome();

  // Registering replaces the earlier caches, so a phone that couldn't pick up its list yet keeps them.
  if (!earlierInstall || code) registerWorker();
}

main().catch((error) => {
  console.error(error);
  document.body.textContent = t('loadError');
});
