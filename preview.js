'use strict';

const samples = [
  { title: 'Clean energy research funding', kind: 'Grant', source: 'Grants.gov', geography: 'Nationwide', date: '2027-03-18', description: 'Funding for clean energy research and demonstration projects.' },
  { title: 'Public facility renovation services', kind: 'Contract', source: 'SAM.gov', geography: 'Wisconsin', date: '2027-04-06', description: 'Renovation and maintenance work for public facilities.' },
  { title: 'Rural healthcare innovation program', kind: 'Grant', source: 'Grants.gov', geography: 'Nationwide', date: '2027-04-22', description: 'Funding for projects that improve healthcare access in rural communities.' },
  { title: 'Federal IT modernization award', kind: 'Award history', source: 'USAspending', geography: 'Virginia', date: '2026-10-21', description: 'A historical example of federal spending on modernizing information systems.' },
  { title: 'Transportation infrastructure planning', kind: 'Contract', source: 'SAM.gov', geography: 'Colorado', date: '2027-05-11', description: 'Transportation planning and engineering services for a public project.' }
];

const search = document.getElementById('search');
const kind = document.getElementById('kind');
const results = document.getElementById('results');
const sort = document.getElementById('sort');
const savedOnly = document.getElementById('saved-only');
const count = document.getElementById('result-count');
const storageStatus = document.getElementById('demo-storage-status');
const dialog = document.getElementById('opportunity-detail');
const shortcuts = [...document.querySelectorAll('[data-demo-kind]')];
const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const saved = new Set();
let detailTrigger;

try {
  const stored = JSON.parse(localStorage.getItem('radar-demo-saved') || '[]');
  if (Array.isArray(stored)) {
    for (const title of stored) {
      if (samples.some(sample => sample.title === title)) saved.add(title);
    }
  }
} catch {
  storageStatus.textContent = 'Browser storage is unavailable. Bookmarks may not persist.';
}

function element(tag, value, className) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (className) el.className = className;
  return el;
}

function recordFacts(record) {
  const date = element('time', formatDate.format(new Date(record.date)));
  date.dateTime = record.date;
  const facts = [
    ['Geography', record.geography],
    [record.kind === 'Award history' ? 'Example award date' : 'Example deadline', date],
    ['Source example', record.source]
  ];
  return facts.map(([label, value]) => {
    const term = element('div');
    const detail = element('dd');
    detail.append(value);
    term.append(element('dt', label), detail);
    return term;
  });
}

function showDetails(record, trigger) {
  dialog.querySelector('h2').textContent = record.title;
  dialog.querySelector('.detail-description').textContent = record.description;
  dialog.querySelector('#detail-facts').replaceChildren(...recordFacts(record));
  detailTrigger = trigger;
  dialog.showModal();
}

function bookmarkButton(record) {
  const button = element('button', '', 'save-button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Bookmark ' + record.title);
  function sync() {
    const bookmarked = saved.has(record.title);
    button.textContent = bookmarked ? 'Bookmarked' : 'Bookmark';
    button.setAttribute('aria-pressed', String(bookmarked));
  }
  sync();
  button.addEventListener('click', () => {
    if (saved.has(record.title)) saved.delete(record.title);
    else saved.add(record.title);
    try {
      localStorage.setItem('radar-demo-saved', JSON.stringify([...saved]));
    } catch {
      storageStatus.textContent = 'Bookmarks are available for this visit only.';
    }
    if (savedOnly.checked) {
      render();
      savedOnly.focus();
    } else {
      sync();
    }
  });
  return button;
}

function render() {
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rows = samples.filter(record => {
    const text = [record.title, record.kind, record.source, record.geography, record.description].join(' ').toLowerCase();
    return (!kind.value || kind.value === record.kind)
      && (!savedOnly.checked || saved.has(record.title))
      && terms.every(term => text.includes(term));
  });
  if (sort.value === 'title') rows.sort((a, b) => a.title.localeCompare(b.title));
  count.textContent = rows.length + ' of ' + samples.length + ' sample records';
  for (const shortcut of shortcuts) {
    shortcut.setAttribute('aria-pressed', String(!terms.length && !savedOnly.checked && shortcut.dataset.demoKind === kind.value));
  }
  results.replaceChildren();
  if (rows.length === 0) {
    const message = savedOnly.checked && saved.size === 0
      ? 'No bookmarks yet. Clear the bookmark filter to browse records.'
      : 'No matching records. Try a different search or clear your filters.';
    results.append(element('p', message));
    return;
  }
  for (const record of rows) {
    const row = element('article', '', 'demo-record');
    const heading = element('h3');
    const title = element('button', record.title, 'detail-trigger');
    title.type = 'button';
    title.addEventListener('click', () => showDetails(record, title));
    heading.append(title);
    const facts = element('dl', '', 'record-facts');
    facts.append(...recordFacts(record));
    const header = element('div', '', 'demo-record-header');
    const info = element('div');
    info.append(element('p', record.kind, 'record-type'), heading);
    header.append(info, bookmarkButton(record));
    row.append(header, facts);
    results.append(row);
  }
}

search.addEventListener('input', render);
for (const control of [kind, sort, savedOnly]) control.addEventListener('change', render);
for (const shortcut of shortcuts) {
  shortcut.addEventListener('click', () => {
    search.value = '';
    kind.value = kind.value === shortcut.dataset.demoKind && shortcut.getAttribute('aria-pressed') === 'true'
      ? '' : shortcut.dataset.demoKind;
    savedOnly.checked = false;
    render();
  });
}
document.getElementById('reset-demo').addEventListener('click', () => {
  search.value = '';
  kind.value = '';
  sort.value = 'default';
  savedOnly.checked = false;
  render();
  search.focus();
});
dialog.querySelector('.close-detail').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => detailTrigger?.focus());
for (const link of document.querySelectorAll('[data-open-comparison]')) {
  link.addEventListener('click', () => {
    const comparison = document.getElementById('compare');
    comparison.open = true;
    comparison.querySelector('summary').focus({ preventScroll: true });
  });
}
render();
