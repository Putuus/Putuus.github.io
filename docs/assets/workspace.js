(() => {
  const reader = document.querySelector('[data-reader]');
  if (!reader) return;

  const titleEl = reader.querySelector('[data-reader-title]');
  const dateEl = reader.querySelector('[data-reader-date]');
  const timeEl = reader.querySelector('[data-reader-time]');
  const ledeEl = reader.querySelector('[data-reader-lede]');
  const tocEl = reader.querySelector('[data-reader-toc]');
  const contentEl = reader.querySelector('[data-reader-content]');
  const links = [...document.querySelectorAll('[data-reader-source]')];

  const setActive = (active) => {
    for (const link of links) link.classList.toggle('is-active', link === active);
  };

  const updateUrl = (slug, replace) => {
    const url = `/workspace.html?post=${encodeURIComponent(slug)}`;
    if (location.pathname + location.search === url) return;
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  };

  function setupToc() {
    if (!tocEl) return;
    for (const link of tocEl.querySelectorAll('a')) {
      const id = link.getAttribute('href')?.split('#')[1];
      if (id) link.setAttribute('href', `/workspace.html#${id}`);
    }
  }

  async function load(link, replaceHistory = false) {
    const href = link.getAttribute('href');
    const slug = link.getAttribute('data-reader-source');
    if (!href || !slug) return;
    reader.classList.add('is-loading');
    try {
      const response = await fetch(href, { headers: { accept: 'text/html' } });
      if (!response.ok) throw new Error('文章打不开');
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const title = doc.querySelector('.post-hero h1')?.textContent?.trim()
        || doc.querySelector('title')?.textContent?.split('·')[0]?.trim()
        || link.textContent.trim();
      const time = doc.querySelector('.post-meta time');
      const rawDate = time?.getAttribute('datetime')?.slice(0, 10) || '';
      const date = rawDate ? rawDate.replace(/-/g, '.') : (doc.querySelector('.post-meta')?.textContent?.trim() || '');
      const minutes = [...doc.querySelectorAll('.post-meta span')].pop()?.textContent?.trim() || '';
      const lede = doc.querySelector('.post-lede')?.textContent?.trim() || '';
      const content = doc.querySelector('.post-prose');
      if (!content) throw new Error('文章内容为空');

      titleEl.textContent = title;
      dateEl.textContent = date;
      dateEl.setAttribute('datetime', rawDate);
      if (timeEl) timeEl.textContent = minutes;
      if (ledeEl) {
        ledeEl.textContent = lede;
        ledeEl.hidden = !lede;
      }

      if (tocEl) {
        const sourceToc = doc.querySelector('.post-toc');
        tocEl.hidden = !sourceToc;
        tocEl.innerHTML = sourceToc ? sourceToc.innerHTML : '';
        setupToc();
      }

      contentEl.innerHTML = content.innerHTML;
      setActive(link);
      updateUrl(slug, replaceHistory);
      document.title = `${title} · Putus'Notes`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      contentEl.innerHTML = '<p class="w-reader__error">这篇文章暂时打不开，刷新页面再试。</p>';
    } finally {
      reader.classList.remove('is-loading');
    }
  }

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      load(link);
    });
  }

  reader.addEventListener('click', (event) => {
    const link = event.target.closest('[data-reader-toc] a');
    if (!link) return;
    const id = link.getAttribute('href')?.split('#')[1];
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  setupToc();

  const wanted = new URLSearchParams(location.search).get('post');
  if (wanted) {
    const target = links.find((link) => link.getAttribute('data-reader-source') === wanted);
    if (target && !target.classList.contains('is-active')) load(target, true);
  }
})();
