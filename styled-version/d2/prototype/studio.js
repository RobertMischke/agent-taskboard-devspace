'use strict';
const $ = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const params = new URLSearchParams(location.search);
const themeKey = 'studio-editorial-theme';
const scheme = matchMedia('(prefers-color-scheme: dark)');
function storedTheme() { try { return localStorage.getItem(themeKey); } catch { return null; } }
function themeUpdate(value) {
  if (value === 'dark' || value === 'light') document.documentElement.dataset.studioTheme = value;
  const dark = (value || (scheme.matches ? 'dark' : 'light')) === 'dark';
  const label = 'Switch to ' + (dark ? 'light' : 'dark') + ' theme';
  $('#theme').setAttribute('aria-label', label);
  $('#theme').title = label;
  $('#theme .icon').innerHTML = dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>' : '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z"/>';
}
themeUpdate(storedTheme());
scheme.addEventListener('change', () => themeUpdate(storedTheme()));
$('#theme').onclick = () => {
  const value = getComputedStyle(document.documentElement).colorScheme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(themeKey, value); } catch { /* The active document still switches. */ }
  themeUpdate(value);
};
if (document.body.dataset.page === 'detail') {
  const selected = all('[data-card]').find(el => el.dataset.card === params.get('card'));
  if (selected) all('[data-card]').forEach(el => el.hidden = el !== selected);
}
if (params.get('project') === 'lab') {
  if ($('#lab-board')) {
    $('#lab-board').hidden = false;
    $('#studio-board').hidden = true;
  }
  // Workspace services span projects. Preserve the selected project on shell links.
  for (const a of all('.navlink, .brand')) {
    const url = new URL(a.href);
    url.searchParams.set('project', 'lab');
    a.href = url.href;
  }
  all('[data-project]').forEach(el => el.textContent = 'Protocol Lab');
  all('[data-project-id]').forEach(el => el.textContent = 'PROJ-011');
  all('[data-project-mark]').forEach(el => el.textContent = 'PL');
}
function activateTab(tab) {
  all('[role=tab]', tab.parentElement).forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', active);
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
}
function notify(message, tone = 'success') {
  const toast = $('#toast');
  $('span', toast).textContent = message;
  toast.dataset.tone = tone;
  $('.icon', toast).innerHTML = tone === 'success' ? '<path d="m4 12 5 5L20 6"/>' : '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/>';
  toast.hidden = false;
}
function inspect(title, facts) {
  $('#record-title').textContent = title;
  $('#record-content').textContent = facts;
  $('#record').showModal();
}
const menu = $('#row-menu');
let currentRow;
function showMenu(button) {
  currentRow = button;
  menu.showPopover();
  const rect = button.getBoundingClientRect();
  const top = rect.bottom + menu.offsetHeight <= innerHeight ? rect.bottom : rect.top - menu.offsetHeight;
  menu.style.insetBlockStart = Math.max(0, top) + 'px';
  menu.style.insetInlineStart = Math.max(0, Math.min(innerWidth - menu.offsetWidth, rect.right - menu.offsetWidth)) + 'px';
  button.setAttribute('aria-expanded', 'true');
  $('button', menu).focus();
}
menu.addEventListener('toggle', e => {
  if (e.newState === 'closed' && currentRow) currentRow.setAttribute('aria-expanded', 'false');
});
function sortGrid(button) {
  const th = button.closest('th');
  const table = th.closest('table');
  const asc = th.getAttribute('aria-sort') !== 'ascending';
  const tbody = table.tBodies[0];
  const rows = [...tbody.rows].sort((a, b) => a.cells[th.cellIndex].innerText.localeCompare(b.cells[th.cellIndex].innerText, 'en', { numeric: true }) * (asc ? 1 : -1));
  tbody.append(...rows);
  th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
  $('span', button).textContent = asc ? '↑' : '↓';
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button, [data-close]');
  if (!b) return;
  if (b.dataset.dialog) document.getElementById(b.dataset.dialog).showModal();
  if (b.hasAttribute('data-close')) b.closest('dialog').close();
  if (b.dataset.notice) notify(b.dataset.notice, b.dataset.noticeTone);
  if (b.hasAttribute('data-dismiss')) $('#toast').hidden = true;
  if (b.matches('[role=tab]')) activateTab(b);
  if (b.hasAttribute('data-sort')) sortGrid(b);
  if (b.dataset.account) inspect('Service identity', b.dataset.account);
  if (b.dataset.rowName) showMenu(b);
  if (b.hasAttribute('data-inspect') || b.hasAttribute('data-copy')) {
    menu.hidePopover();
    currentRow.focus();
    if (b.hasAttribute('data-inspect')) inspect(currentRow.dataset.rowName, currentRow.dataset.rowFacts);
    else {
      try { await navigator.clipboard.writeText(currentRow.dataset.rowName); notify('Name copied.'); }
      catch { inspect('Copy name', currentRow.dataset.rowName); }
    }
  }
  if (b.dataset.node) {
    all('[data-node]').forEach(n => n.setAttribute('aria-pressed', n === b));
    all('[data-inspector]').forEach(n => n.hidden = n.dataset.inspector !== b.dataset.node);
  }
  if (b.hasAttribute('data-zoom')) {
    const level = Number(b.dataset.zoom);
    all('[data-zoom]').forEach(n => n.setAttribute('aria-pressed', n === b));
    all('.zoom-run').forEach(n => n.hidden = level < 1);
    all('.zoom-event').forEach(n => n.hidden = level < 2);
  }
});
document.addEventListener('keydown', e => {
  const tab = e.target.closest('[role=tab]');
  const item = e.target.closest('[role=menuitem]');
  if (!tab && !item) return;
  const controls = all(tab ? '[role=tab]' : '[role=menuitem]', (tab || item).parentElement);
  const index = controls.indexOf(tab || item);
  let next;
  if (e.key === (tab ? 'ArrowRight' : 'ArrowDown')) next = (index + 1) % controls.length;
  if (e.key === (tab ? 'ArrowLeft' : 'ArrowUp')) next = (index - 1 + controls.length) % controls.length;
  if (e.key === 'Home') next = 0;
  if (e.key === 'End') next = controls.length - 1;
  if (item && e.key === 'Escape') { menu.hidePopover(); currentRow.focus(); }
  if (next !== undefined) { e.preventDefault(); controls[next].focus(); if (tab) activateTab(controls[next]); }
});
document.querySelectorAll('.station').forEach(station => station.addEventListener('click', () => {
  if ($('#tab-cards')) activateTab($('#tab-cards'));
}));
const invitation = $('#invite-form');
if (invitation) invitation.onsubmit = e => {
  e.preventDefault();
  const name = invitation.elements.person.value.trim();
  if (!name) { invitation.elements.person.setCustomValidity('Enter a display name.'); invitation.reportValidity(); return; }
  const role = invitation.elements.role.value;
  const tbody = $('#people tbody');
  const row = tbody.rows[0].cloneNode(true);
  $('strong', row).textContent = name;
  $('small', row).textContent = 'Invitation pending';
  $('.cell', row.cells[1]).textContent = role;
  $('.cell', row.cells[2]).textContent = 'Agent Studio';
  const action = $('button', row);
  action.dataset.rowName = name;
  action.dataset.rowFacts = role + ' · Agent Studio. Invitation pending.';
  action.setAttribute('aria-label', 'Actions for ' + name);
  tbody.append(row);
  const header = $('#people th[aria-sort]');
  if (header.getAttribute('aria-sort') !== 'none') { const direction = header.getAttribute('aria-sort'); header.setAttribute('aria-sort', direction === 'ascending' ? 'descending' : 'ascending'); sortGrid($('button',header)); }
  $('#tab-people .count').textContent = tbody.rows.length;
  invitation.reset();
  $('#invite').close();
  activateTab($('#tab-people'));
  notify('Invitation created for ' + name + '.');
};
if (invitation) invitation.elements.person.oninput = () => invitation.elements.person.setCustomValidity('');


const retryGrid = $('#retry-grid');
if (retryGrid) retryGrid.onclick = () => { activateTab($('#tab-populated')); $('#tab-populated').focus(); notify('Review records loaded.'); };
