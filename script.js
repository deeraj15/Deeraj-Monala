(() => {
  'use strict';

  const nav = document.querySelector('#nav');
  const menu = document.querySelector('.menu');
  const header = document.querySelector('header');
  const progress = document.querySelector('.progress');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.hash));

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', (event) => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const art = document.getElementById('structure');
  let active = -1;
  let pending = false;
  function updateProgress() {
    pending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = Math.max(0, Math.min(1, scrollY / Math.max(max, 1)));
    const threshold = header.offsetHeight + Math.min(innerHeight * 0.25, 210);
    let current = -1;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top < threshold) current = index;
    });
    if (pct > 0.999) current = sections.length - 1;
    if (active !== current) {
      links[active]?.removeAttribute('aria-current');
      links[current]?.setAttribute('aria-current', 'location');
      active = current;
    }
    if (scrollY < innerHeight * 1.3) {
      art.style.setProperty('--travel', reduced.matches ? '0px' : Math.round(scrollY * 0.065) + 'px');
    }
    progress.style.transform = 'scaleX(' + pct + ')';
  }
  function requestProgress() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateProgress);
  }
  window.addEventListener('scroll', requestProgress, { passive: true });
  window.addEventListener('resize', requestProgress);
  window.addEventListener('pageshow', requestProgress);
  document.querySelectorAll('details').forEach((item) => item.addEventListener('toggle', requestProgress));
  document.fonts.ready.then(requestProgress);
  updateProgress();

  // These are the three original dashboard captures from the project repository.
  const preview = document.getElementById('preview');
  const slides = [
    ['overview', 'Overview'],
    ['stock-analysis', 'Stock analysis'],
    ['financial-details', 'Financial details'],
  ];
  let slide = 0;
  function showSlide(index) {
    slide = (index + slides.length) % slides.length;
    const [file, label] = slides[slide];
    const image = preview.querySelector('img');
    image.alt = 'JPMorgan Chase — ' + label;
    image.src = 'assets/dashboard-' + file + '.png';
    preview.querySelector('[aria-live]').textContent = slide + 1 + ' / ' + slides.length + ' — ' + label;
  }
  if (preview.showModal) {
    document.querySelectorAll('[data-preview]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showSlide(0);
        preview.showModal();
      });
    });
    preview.querySelector('.close').addEventListener('click', () => preview.close());
    preview.querySelector('.prev').addEventListener('click', () => showSlide(slide - 1));
    preview.querySelector('.next').addEventListener('click', () => showSlide(slide + 1));
    preview.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') showSlide(slide - 1);
      if (event.key === 'ArrowRight') showSlide(slide + 1);
    });
    preview.addEventListener('click', (event) => {
      if (event.target === preview) preview.close();
    });
  }

  const copy = document.getElementById('copy-email');
  const address = document.getElementById('email');
  const feedback = document.querySelector('.feedback');
  let feedbackTimer;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const email = address.textContent.trim();
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      // Local previews or privacy settings can block the asynchronous clipboard.
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        copied = document.execCommand('copy');
      } catch {
        /* Leave it selected. */
      }
      if (copied) selection.removeAllRanges();
    }
    feedback.textContent = copied ? 'Email address copied' : 'Email selected. Use Copy to save it.';
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedback.textContent = '';
    }, 3500);
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });
  function clock() {
    document.getElementById('clock').textContent = localTime.format(new Date()) + ' IST';
  }
  clock();
  setInterval(clock, 30000);

  function select(group, button) {
    group
      .querySelectorAll('button')
      .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  }
  function controls(selector, change) {
    const group = document.querySelector(selector);
    group.querySelectorAll('button').forEach((button) =>
      button.addEventListener('click', () => {
        select(group, button);
        change(button);
      }),
    );
  }
  controls('.switch', (button) => {
    const mode = button.dataset.mode;
    art.parentElement.dataset.mode = mode;
    const signal = mode === 'signal';
    art.classList.toggle('signal', signal);
    art.setAttribute(
      'aria-label',
      signal
        ? 'Illustrative candlesticks and a market trace'
        : mode === 'city'
          ? 'Layered towers crossed by an illustrative market line'
          : 'Deeraj Monala with a neighbourhood drawing and an illustrative market line',
    );
    document.querySelector('.switch span').textContent = signal
      ? 'Fig. 03'
      : mode === 'city'
        ? 'Fig. 02'
        : 'Fig. 01';
  });
  const hero = document.querySelector('.hero');
  function setFocus(x, y) {
    art.style.setProperty('--move-x', x + 'px');
    art.style.setProperty('--move-y', y + 'px');
  }
  hero.addEventListener('pointermove', (event) => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    setFocus(
      26 * ((event.clientX - rect.left) / rect.width - 0.5),
      16 * ((event.clientY - rect.top) / rect.height - 0.5),
    );
  });
  hero.addEventListener('pointerleave', () => setFocus(0, 0));
  const work = [...document.querySelectorAll('[data-type]')];
  function filter(button) {
    const category = button.dataset.filter;
    for (const project of work) project.hidden = category !== 'all' && project.dataset.type !== category;
    const count = work.filter((item) => !item.hidden).length;
    document.getElementById('work-status').textContent =
      count + (count === 1 ? ' project shown' : ' projects shown');
    requestProgress();
  }
  controls('.filters', filter);
  function uncoverProject(hash) {
    if (!work.some((el) => el.hidden && '#' + el.id === hash)) return;
    const all = document.querySelector('[data-filter="all"]');
    select(all.parentElement, all);
    filter(all);
  }
  document
    .querySelectorAll('a[href^="#"]')
    .forEach((a) => a.addEventListener('click', () => uncoverProject(a.hash)));
  window.addEventListener('hashchange', () => uncoverProject(location.hash));

  const notes = [
    'The masterplan gives visitors a sense of how the streets, homes and shared spaces fit together.',
    'At street level, the focus shifts to the visitor’s route between buildings and the scale of the neighbourhood.',
    'The amenity views let visitors take a closer look at shared spaces within the development.',
  ];
  controls('.plan-views', (button) => {
    document.querySelector('.plan').dataset.place = button.dataset.place;
    document.getElementById('case-note').textContent = notes[button.dataset.place];
  });
  const replay = document.getElementById('replay');
  const messages = [...document.querySelectorAll('.thread p')];
  const status = document.getElementById('sim-status');
  let timers = [];
  replay.addEventListener('click', () => {
    timers.forEach(clearTimeout);
    messages.forEach((message) => (message.style.visibility = 'hidden'));
    status.textContent = 'Connecting';
    const states = ['TCP connected', 'AES-128-CBC · Sent', 'Reply received', 'Saved to JSON'];
    timers = states.map((state, i) =>
      setTimeout(
        () => {
          if (i === 1 || i === 2) messages[i - 1].style.visibility = 'visible';
          status.textContent = state;
        },
        250 + i * 700,
      ),
    );
  });

  // Decorative paths identify sectors. No values, timestamps or proficiency estimates.
  const sectors = [
    [
      'PY',
      'Programming',
      'Python · JavaScript · Object-oriented programming · Data structures and algorithms',
      'I use Python for application logic, from coordinating chat clients to recording attendance.',
      [6, 5, 7, 3, 4, 5, 2, 4, 1, 2, 3, 1],
    ],
    [
      'WEB',
      'Web engineering',
      'React · HTML · CSS · JavaScript',
      'I build interfaces that stay usable across different screens, input methods and connection speeds.',
      [3, 4, 1, 6, 3, 2, 4, 7, 6, 3, 5, 4],
    ],
    [
      '3D',
      'Creative technology',
      'Blender · 3D environments · Interactive web experiences · Creative development',
      'I use Blender and React to connect a spatial environment to the way people move through it.',
      [5, 3, 2, 3, 6, 7, 3, 1, 3, 4, 6, 3],
    ],
    [
      'BI',
      'Data & finance',
      'Power BI · DAX · Excel · Financial analysis',
      'I compare financial statements and stock movements, then build reports that let people explore the details.',
      [7, 4, 5, 2, 6, 5, 4, 3, 5, 3, 1, 2],
    ],
    [
      'DEV',
      'Cloud & tools',
      'AWS · Azure AI · Git · GitHub · VS Code',
      'I use Git to review changes and collaborate. My AWS and Microsoft certifications cover cloud and AI fundamentals.',
      [1, 4, 3, 6, 5, 2, 5, 4, 7, 5, 3, 4],
    ],
    [
      'OPS',
      'IT operations',
      'Microsoft Entra ID · ManageEngine Endpoint Central · Zoho Workplace · Incident management · IT service management',
      'I’ve set up laptops, managed account access and resolved service requests for colleagues.',
      [5, 4, 6, 5, 3, 2, 5, 1, 3, 6, 4, 3],
    ],
  ];
  const sectorList = document.querySelector('#sectors');
  const chart = document.querySelector('#chart');
  function trace(values) {
    return values.map((y, i) => (i ? 'L' : 'M') + (14 + 52 * i) + ' ' + (13 + 22 * y)).join(' ');
  }
  function displaySector(index) {
    const [symbol, name, tools, context, values] = sectors[index];
    const button = sectorList.children[index];
    if (button.getAttribute('aria-pressed') === 'true') return;
    select(sectorList, button);
    document.querySelector('#symbol').textContent = symbol + ' / Sector 0' + (index + 1);
    document.querySelector('#sector-title').textContent = name;
    document.querySelector('#sector-text').textContent = context;
    document.querySelector('#sector-tools').textContent = tools;
    const path = trace(values);
    const points = values
      .map((y, i) => '<circle class="point" cx="' + (14 + 52 * i) + '" cy="' + (13 + 22 * y) + '" r="4"/>')
      .join('');
    chart.innerHTML =
      '<defs><pattern id="grid" width="52" height="40" x="14" patternUnits="userSpaceOnUse"><path stroke="#ffffff35" d="M0 40V0H52" fill="none"/></pattern></defs>' +
      '<rect width="600" height="200" fill="url(#grid)"/><path fill="#c9f26d0d" d="' +
      path +
      'V199H14Z"/>' +
      '<path class="plot" d="' +
      path +
      '" pathLength="1" stroke="#c9f26d" stroke-width="3" fill="none"/>' +
      points;
  }
  sectors.forEach(([ticker, name, , , values], i) => {
    const row = document.createElement('button');
    row.setAttribute('aria-controls', 'sector-panel');
    row.innerHTML =
      '<span class="meta">' +
      ticker +
      '</span><span>' +
      name +
      '</span><svg viewBox="0 0 600 200" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="10" d="' +
      trace(values) +
      '"/></svg>';
    row.addEventListener('click', () => displaySector(i));
    row.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') displaySector(i);
    });
    row.addEventListener('focus', () => displaySector(i));
    row.addEventListener('keydown', (e) => {
      if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      sectorList.children[(i + (e.key === 'ArrowUp' ? -1 : 1) + sectors.length) % sectors.length].focus();
    });
    sectorList.append(row);
  });
  displaySector(0);
})();
