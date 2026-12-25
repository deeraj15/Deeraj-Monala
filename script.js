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
  const art = document.getElementById('market-art');
  const engravings = [...document.querySelectorAll('.engraving')];
  const pauseBackground = document.querySelector('#motion-toggle');
  const track = document.querySelector('.tool-track');
  track.append(track.firstElementChild.cloneNode(true));
  const visibleLayers = new Set();
  let stopped = false;
  const still = () => stopped || reduced.matches;

  // Keep the SVG clocks idle outside the viewport. The skills chart has its own control.
  function syncAmbient() {
    const idle = still() || document.hidden;
    document.documentElement.classList.toggle('still', idle);
    pauseBackground.hidden = reduced.matches;
    pauseBackground.title = stopped ? 'Resume background motion' : 'Pause background motion';
    pauseBackground.setAttribute('aria-label', pauseBackground.title);
    for (const layer of engravings) {
      const svg = layer.firstElementChild;
      if (idle || !visibleLayers.has(layer)) svg.pauseAnimations();
      else svg.unpauseAnimations();
    }
  }
  pauseBackground.addEventListener('click', () => {
    stopped = !stopped;
    syncAmbient();
    requestProgress();
  });
  document.addEventListener('visibilitychange', syncAmbient);
  syncAmbient();

  // The local midpoint is zero, so the artwork settles into its print layout in the centre.
  function moveEngravings() {
    if (still()) return;
    const layers = [...visibleLayers];
    const bounds = layers.map((layer) => layer.getBoundingClientRect());
    bounds.forEach(({ top, bottom, height }, i) => {
      if (bottom <= 0 || top >= innerHeight) return;
      const flow = (innerHeight - top - bottom) / (innerHeight + height);
      layers[i].firstElementChild.style.setProperty('--flow', flow.toFixed(4));
    });
  }

  // Content is visible by default, including when scripting or motion is disabled.
  if ('IntersectionObserver' in window) {
    const views = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle('in-view', isIntersecting);
        if (!target.classList.contains('engraving')) continue;
        if (isIntersecting) visibleLayers.add(target);
        else visibleLayers.delete(target);
      }
      syncAmbient();
      requestProgress();
    });
    document.querySelectorAll('.engraving, .tool-strip, .cover').forEach((layer) => views.observe(layer));

    const entrances = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const item = entry.target;
          if (!still() && !item.matches(':focus-within')) {
            item.classList.add('entered');
            const finish = (event) => {
              if (event.target !== item) return;
              item.classList.remove('entered');
              item.removeEventListener('animationend', finish);
              item.removeEventListener('animationcancel', finish);
            };
            item.addEventListener('animationend', finish);
            item.addEventListener('animationcancel', finish);
          }
          entrances.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    document
      .querySelectorAll('#work h2, .cover, .jobs article, .research, .bench > div, #contact h2')
      .forEach((item) => entrances.observe(item));
  }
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
    moveEngravings();
    if (pct > 0.999) current = sections.length - 1;
    if (active !== current) {
      links[active]?.removeAttribute('aria-current');
      links[current]?.setAttribute('aria-current', 'location');
      active = current;
    }
    if (!stopped && scrollY < innerHeight * 1.3) {
      art.parentElement.style.setProperty(
        '--travel',
        reduced.matches ? '0px' : Math.round(scrollY * 0.04) + 'px',
      );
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
  reduced.addEventListener('change', () => {
    syncAmbient();
    for (const layer of engravings) layer.firstElementChild.style.removeProperty('--flow');
    requestProgress();
  });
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
      signal ? 'Illustrative candlesticks and a market trace' : 'Portrait of Deeraj Monala',
    );
    document.querySelector('.switch span').textContent = signal ? 'Fig. 02' : 'Fig. 01';
  });
  const hero = document.querySelector('.hero');
  function setFocus(x, y) {
    art.parentElement.style.setProperty('--move-x', x + 'px');
    art.parentElement.style.setProperty('--move-y', y + 'px');
  }
  hero.addEventListener('pointermove', (event) => {
    if (still() || event.pointerType !== 'mouse') return;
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

  // Sector positions are editorial landmarks along one illustrative line.
  const sectors = [
    [
      'OPS',
      'IT operations',
      'Microsoft Entra ID · ManageEngine Endpoint Central · Zoho Workplace · Incident management · IT service management',
      'I’ve set up laptops, managed account access and resolved service requests for colleagues.',
      96,
      232,
    ],
    [
      'CLD',
      'Cloud & tools',
      'AWS · Azure AI · Git · GitHub · VS Code',
      'I use Git to review changes and collaborate. My AWS and Microsoft certifications cover cloud and AI fundamentals.',
      288,
      161,
    ],
    [
      'PY',
      'Programming',
      'Python · JavaScript · Object-oriented programming · Data structures and algorithms',
      'I use Python for application logic, from coordinating chat clients to recording attendance.',
      492,
      111,
    ],
    [
      'BI',
      'Data & finance',
      'Power BI · DAX · Excel · Financial analysis',
      'I compare financial statements and stock movements, then build reports that let people explore the details.',
      696,
      183,
    ],
    [
      '3D',
      'Creative technology',
      'Blender · 3D environments · Interactive web experiences · Creative development',
      'I use Blender and React to connect a spatial environment to the way people move through it.',
      888,
      127,
    ],
    [
      'WEB',
      'Web development',
      'React · HTML · CSS · JavaScript',
      'I build interfaces that stay usable across different screens, input methods and connection speeds.',
      1080,
      49,
    ],
  ];

  const chart = document.querySelector('#chart');
  const sectorList = document.querySelector('#sectors');
  const panel = document.querySelector('#sector-panel');
  const plotArea = chart.parentElement;
  const line = chart.querySelector('.plot');
  const fill = chart.querySelector('.fill');
  const crosshair = plotArea.querySelector('.crosshair');
  const play = document.querySelector('#market-play');
  const marketTime = document.querySelector('#market-time');
  const intradayTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    timeStyle: 'medium',
  });
  const landmarks = sectors.map(([, , , , x, y]) => [x, y]);
  const turns = [
    [0, 270],
    [42, 244],
    [65, 260],
    landmarks[0],
    [141, 257],
    [194, 190],
    [234, 219],
    landmarks[1],
    [330, 193],
    [380, 142],
    [425, 166],
    landmarks[2],
    [538, 151],
    [574, 134],
    [641, 222],
    landmarks[3],
    [742, 212],
    [797, 154],
    [835, 170],
    landmarks[4],
    [938, 167],
    [970, 126],
    [995, 141],
    [1032, 85],
    [1050, 105],
    landmarks[5],
  ];
  // Keep every labelled point on the path while adding smaller intraday swings.
  const points = [turns[0]];
  for (let i = 1; i < turns.length; i++) {
    const [x, y] = turns[i - 1];
    const [endX, endY] = turns[i];
    const steps = Math.ceil((endX - x) / 5);
    for (let n = 1; n <= steps; n++) {
      const t = n / steps;
      const sway = n === steps ? 0 : (Math.sin(n * 2.7 + i) + Math.sin(n * 1.64 - i)) * 6;
      points.push([Math.round(x + (endX - x) * t), Math.round(y + (endY - y) * t + sway)]);
    }
  }
  // Only the trailing part of the illustration ticks. The six labelled peaks stay fixed.
  const history = 'M' + points.join('L');
  const ticks = [61, 64, 77, 69, 83, 89, 78, 82, 92, 87, 76, 67, 73, 64, 71, 88, 81, 87, 79, 74];
  const [webX] = landmarks.at(-1);
  const step = (1200 - webX) / ticks.length;
  let tail = [];
  let cursor = null;
  function renderTick(values) {
    tail = values.map((value, i) => [webX + (i + 1) * step, Math.round(value * 10) / 10]);
    const path = history + 'L' + tail.join('L');
    line.setAttribute('d', path);
    fill.setAttribute('d', path + ' L1200 320 H0Z');
    plotArea.style.setProperty('--tick', tail.at(-1)[1] / 3.2 + '%');
    if (cursor > webX) positionCursor(cursor);
  }
  renderTick(ticks);

  function displaySector(index) {
    const [, name, tools, context, x] = sectors[index];
    const button = sectorList.children[index];
    if (button.getAttribute('aria-pressed') === 'true') return;
    select(sectorList, button);
    plotArea.style.setProperty('--cursor', x / 12 + '%');
    panel.querySelector('#sector-title').textContent = name;
    panel.querySelector('#sector-text').textContent = context;
    panel.querySelector('#sector-tools').textContent = tools;
  }
  sectors.forEach(([ticker, name, , , x, y], i) => {
    const row = document.createElement('button');
    row.setAttribute('aria-controls', 'sector-panel');
    row.setAttribute('aria-label', name);
    row.style.left = x / 12 + '%';
    row.style.top = y / 3.2 + '%';
    row.innerHTML = '<span class="meta">' + ticker + '</span><span>' + name + '</span>';
    row.addEventListener('click', () => displaySector(i));
    row.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') displaySector(i);
    });
    row.addEventListener('focus', () => displaySector(i));
    row.addEventListener('keydown', (e) => {
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!direction) return;
      e.preventDefault();
      sectorList.children[(i + direction + sectors.length) % sectors.length].focus();
    });
    sectorList.append(row);
  });
  displaySector(sectors.length - 1);

  // Interpolate between the same vertices used for the SVG so the cursor follows the trace.
  function positionCursor(x) {
    cursor = x;
    const series = x > webX ? [landmarks.at(-1), ...tail] : points;
    const i = Math.max(
      1,
      series.findIndex(([px]) => px >= x),
    );
    const [x0, y0] = series[i - 1];
    const [x1, y1] = series[i];
    const y = y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    crosshair.style.setProperty('--x', x / 12 + '%');
    crosshair.style.setProperty('--y', y / 3.2 + '%');
  }
  function scrub(event) {
    if (!event.isPrimary) return;
    chart.classList.remove('draw-in');
    const bounds = plotArea.getBoundingClientRect();
    const x = Math.max(0, Math.min(1200, ((event.clientX - bounds.left) / bounds.width) * 1200));
    const index = landmarks.reduce(
      (best, [px], i) => (Math.abs(x - px) < Math.abs(x - landmarks[best][0]) ? i : best),
      0,
    );
    displaySector(index);
    positionCursor(x);
    crosshair.hidden = false;
    plotArea.classList.add('scrubbing');
  }
  function clearCursor() {
    cursor = null;
    crosshair.hidden = true;
    plotArea.classList.remove('scrubbing');
  }
  plotArea.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    plotArea.setPointerCapture(event.pointerId);
    scrub(event);
  });
  plotArea.addEventListener('pointermove', scrub);
  plotArea.addEventListener('pointerup', clearCursor);
  plotArea.addEventListener('pointercancel', clearCursor);
  plotArea.addEventListener('pointerleave', clearCursor);
  plotArea.addEventListener('keydown', clearCursor);

  let timer;
  let frame;
  let visible = !('IntersectionObserver' in window);
  let paused = reduced.matches;
  let firstView = true;
  function advance() {
    marketTime.textContent = intradayTime.format(new Date()) + ' IST';
    const last = ticks.at(-1);
    // A bounded random walk keeps the illustrative line below the web development peak.
    const next = Math.max(60, Math.min(111, last + (83 - last) * 0.22 + (Math.random() - 0.5) * 32));
    const previous = ticks.slice();
    ticks.shift();
    ticks.push(next);
    const start = performance.now();
    function draw(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 260));
      renderTick(ticks.map((y, i) => previous[i] + (y - previous[i]) * t));
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  function syncPlayback() {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    const running = visible && !document.hidden && !paused;
    plotArea.classList.toggle('running', running);
    play.classList.toggle('paused', paused);
    play.title = paused ? 'Play chart animation' : 'Pause chart animation';
    play.setAttribute('aria-label', play.title);
    chart.classList.toggle('draw-in', running && firstView);
    if (visible) firstView = false;
    if (!running) return;
    marketTime.textContent = intradayTime.format(new Date()) + ' IST';
    timer = setInterval(advance, 1000);
  }
  play.addEventListener('click', () => {
    paused = !paused;
    syncPlayback();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  marketTime.textContent = intradayTime.format(new Date()) + ' IST';
  syncPlayback();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(plotArea);
  }
})();
