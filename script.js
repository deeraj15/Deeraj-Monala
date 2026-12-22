(() => {
  'use strict';

  const nav = document.querySelector('#nav');
  const menu = document.querySelector('.menu');
  const header = document.querySelector('.header');
  const progress = document.querySelector('.progress');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));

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
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 780px)').addEventListener('change', () => setMenu(false));

  const skills = document.querySelector('.skill-list');
  function highlightSkill(event) {
    const row = event.target.closest('div');
    if (!row || !skills.contains(row)) return;
    const box = row.getBoundingClientRect();
    row.style.setProperty('--light-x', (event.clientX - box.left + 16) + 'px');
    row.style.setProperty('--light-y', (event.clientY - box.top) + 'px');
  }
  skills.addEventListener('pointermove', highlightSkill);
  skills.addEventListener('pointerdown', highlightSkill);

  let active = -1;
  let pending = false;
  function updateProgress() {
    pending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = Math.max(0, Math.min(1, scrollY / Math.max(max, 1)));
    const threshold = header.offsetHeight + Math.min(innerHeight * .25, 210);
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top < threshold) current = index;
    });
    if (pct > .999) current = sections.length - 1;
    if (active !== current) {
      links[active]?.removeAttribute('aria-current');
      links[current].setAttribute('aria-current', 'location');
      active = current;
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
  document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', requestProgress));
  document.fonts.ready.then(requestProgress);
  updateProgress();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, {rootMargin: '0px 0px 18px 0px'});
    document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
  }

  // Fine points of light behind the portrait, fixed in place on each visit.
  let seed = 2473;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  document.querySelectorAll('.stars').forEach(field => {
    const ctx = field.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#e0ddff';
    for (let i = 0; i < 240; i++) {
      const radius = random() > .9 ? 1.2 : .72;
      ctx.beginPath();
      ctx.arc(random() * field.width, random() * field.height, radius, 0, 2 * Math.PI);
      ctx.globalAlpha = random() * .62 + .2;
      ctx.fill();
    }
  });

  // These are the three original dashboard captures from the project repository.
  const preview = document.getElementById('preview');
  const slides = [
    ['overview', 'Overview'],
    ['stock-analysis', 'Stock analysis'],
    ['financial-details', 'Financial details']
  ];
  let slide = 0;
  function showSlide(index) {
    slide = (index + slides.length) % slides.length;
    const [file, label] = slides[slide];
    const image = preview.querySelector('img');
    image.alt = 'JPMorgan Chase — ' + label;
    image.src = 'assets/dashboard-' + file + '.png';
    preview.querySelector('[aria-live]').textContent = (slide + 1) + ' / ' + slides.length + ' — ' + label;
  }
  if (preview.showModal) {
    document.querySelectorAll('[data-preview]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showSlide(0);
        preview.showModal();
      });
    });
    preview.querySelector('.close').addEventListener('click', () => preview.close());
    preview.querySelector('.prev').addEventListener('click', () => showSlide(slide-1));
    preview.querySelector('.next').addEventListener('click', () => showSlide(slide+1));
    preview.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') showSlide(slide-1);
      if (event.key === 'ArrowRight') showSlide(slide+1);
    });
    preview.addEventListener('click', event => {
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
      try { copied = document.execCommand('copy'); } catch { /* Leave it selected. */ }
      if (copied) selection.removeAllRanges();
    }
    feedback.textContent = copied ? 'Email address copied' : 'Email selected. Use Copy to save it.';
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 3500);
  });
  document.getElementById('year').textContent = new Date().getFullYear();
})();
