(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const page = document.body.dataset.page;
  const url = new URL(location.href);
  const modes = ['Flow', 'Compact', 'Cards'];
  const palette = $('#palette');
  const menu = $('[data-menu]');
  let mode = modes.includes(url.searchParams.get('zoom')) ? url.searchParams.get('zoom') : 'Flow';
  let selected = url.searchParams.get('item');
  let origin;
  let saved;
  try { saved = localStorage.getItem('studio-theme'); } catch {}
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const requested = url.searchParams.get('theme') || saved;
  function theme(value) {
    document.documentElement.dataset.theme = value;
    $('[data-theme-button]').setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme');
  }
  theme(['light','dark'].includes(requested) ? requested : scheme.matches ? 'dark' : 'light');
  scheme.addEventListener('change', event => { if (!saved && !requested) theme(event.matches ? 'dark' : 'light'); });
  function remember(name,value) {
    if (value) url.searchParams.set(name,value); else url.searchParams.delete(name);
    try { history.replaceState(null,'',url.href); } catch {}
  }
  function chooseZoom(value) {
    mode = value;
    all('[data-zoom]').forEach(b => b.setAttribute('aria-pressed',b.dataset.zoom === mode));
    all('[data-view]').forEach(view => view.hidden = view.dataset.view !== mode);
    if ($('#stage')) {
      $('.stage-filter').hidden = mode === 'Flow';
      const stage = $('#stage').value;
      all('[data-lane]').forEach(r => r.hidden = stage !== '' && r.dataset.lane !== stage);
      const matches = all('.selectrow').filter(r => !r.hidden);
      const visible = matches.length;
      if (stage !== '' && mode !== 'Flow' && !matches.some(row => row.dataset.inspect === selected)) {
        inspect(matches[0].dataset.inspect,false);
        remember('item',selected);
      }
      $('#work .note').textContent = (mode === 'Flow' ? all('.selectrow').length : visible) + ' cards';
      remember('zoom',mode);
      remember('stage',stage);
    }
  }
  function inspect(item, focus) {
    const source = document.getElementById('panel-'+item), panel = $('#inspector');
    if (!source || !panel) return;
    selected = item;
    panel.replaceChildren(source.content.cloneNode(true));
    all('[data-inspect]').forEach(b => b.setAttribute('aria-pressed',b.dataset.inspect === item));
    if (focus) {
      remember('item',item);
      if (menu.offsetWidth) {
        $('#sheet-content').replaceChildren(source.content.cloneNode(true));
        $('#selection-sheet').showModal();
        $('[data-sheet-close]').focus();
        return;
      }
      panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest'});
    }
  }
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded',open);
    $('#rail').classList.toggle('open',open);
    if (open) $('#rail a').focus(); else menu.focus();
  }
  function filterCommands() {
    const query = $('#commands').value.trim().toLowerCase();
    all('.commands a').forEach(a => a.hidden = !a.textContent.toLowerCase().includes(query));
    $('#no-command').hidden = !!$('.commands a:not([hidden])');
  }
  function openPalette() {
    origin = document.activeElement;
    $('#commands').value = '';
    filterCommands(); palette.showModal(); $('#commands').focus();
  }
  $('#commands').addEventListener('input',filterCommands);
  palette.addEventListener('close',() => origin?.focus());
  document.addEventListener('click',event => {
    const b = event.target.closest('button');
    const anchor = event.target.closest('a[href]');
    if (anchor && !anchor.getAttribute('href').startsWith('#') && saved) {
      const dest = new URL(anchor.getAttribute("href"),location.href);
      dest.searchParams.set('theme',document.documentElement.dataset.theme);
      anchor.setAttribute("href",dest.href);
    }
    if (!b) { if (event.target === palette) palette.close(); return; }
    if (b.hasAttribute('data-theme-button')) {
      saved = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      theme(saved); remember('theme',saved);
      try { localStorage.setItem('studio-theme',saved); } catch {}
    } else if (b.hasAttribute('data-palette')) openPalette();
    else if (b.hasAttribute('data-close')) palette.close();
    else if (b.hasAttribute('data-sheet-close')) $('#selection-sheet').close();
    else if (b.hasAttribute('data-menu')) toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
    else if (b.dataset.zoom) { chooseZoom(b.dataset.zoom); if (page === 'components') feedback(b.dataset.zoom+' zoom selected.'); }
    else if (b.dataset.stage) {
      $('#stage').value = b.dataset.stage; chooseZoom('Compact');
      $('[data-zoom="Compact"]').focus();
    } else if (b.dataset.inspect) {
      if (page === 'components') location.href = 'board.html?item='+b.dataset.inspect+'#inspector';
      else inspect(b.dataset.inspect,true);
    } else if (b.hasAttribute('data-demo')) feedback(b.textContent+' button activated.');
  });
  function feedback(message) { const el = $('#demo-feedback'); if(el) el.textContent = message; }
  document.addEventListener('keydown',event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault(); if (palette.open) palette.close(); else openPalette();
    } else if (palette.open && event.key === 'Escape') {
      event.preventDefault(); palette.close();
    } else if (palette.open && ['ArrowDown','ArrowUp','Enter'].includes(event.key)) {
      const links=all('.commands a:not([hidden])');
      if (event.key === 'Enter') {
        if (document.activeElement === $('#commands') && links.length) {event.preventDefault(); links[0].click();}
      } else if (links.length) {
        event.preventDefault();
        const i=links.indexOf(document.activeElement);
        links[(i+(event.key==='ArrowDown'?1:-1)+links.length)%links.length].focus();
      }
    } else if(event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') toggleMenu(false);
    else if(event.key === 'Escape' && document.activeElement === $('#inspector') && selected) {
      const b=all('[data-inspect]').find(b=>b.dataset.inspect===selected && b.offsetWidth);
      (b || $('[data-zoom][aria-pressed=true]'))?.focus();
    }
  });
  $('#stage')?.addEventListener('change',()=>chooseZoom(mode));
  if (page === 'board') { $('#stage').value = /^[0-3]$/.test(url.searchParams.get('stage')) ? url.searchParams.get('stage') : ''; chooseZoom(mode); }
  if (page === 'card') {
    const source = document.getElementById('detail-'+url.searchParams.get('id'));
    if (source) $('#card-record').replaceChildren(source.content.cloneNode(true));
  }
  if ($('#inspector') && page !== 'card') {
    const fallback = {board:'4141',operations:'linux-01',access:'mira'}[page];
    inspect(document.getElementById('panel-'+selected) ? selected : fallback,false);
  }
  all('[data-variant]').forEach(select => select.addEventListener('change',() => {
    const name = select.dataset.variant;
    $('#example-'+name).replaceChildren($('#sample-'+name+'-'+select.value).content.cloneNode(true));
  }));
  const sample = $('#sample');
  if (sample) {
    const populated = $('#sample-output').innerHTML;
    sample.addEventListener('change',() => {
      const state = {Empty:'No cards match this lane.', Loading:'Loading the working set…', Error:'Card list unavailable. Select Populated to restore the sample.'};
      if(sample.value === 'Populated') $('#sample-output').innerHTML = populated;
      else $('#sample-output').textContent = state[sample.value];
    });
  }
})();
