(() => {
  const reader = document.querySelector('[data-reader]');
  if (!reader) return;

  const titleEl = reader.querySelector('[data-reader-title]');
  const dateEl = reader.querySelector('[data-reader-date]');
  const contentEl = reader.querySelector('[data-reader-content]');
  const moreEl = reader.querySelector('[data-reader-link]');
  const links = [...document.querySelectorAll('[data-reader-source]')];

  const setActive = (active) => {
    for (const link of links) link.classList.toggle('is-active', link === active);
  };

  async function load(link) {
    const href = link.getAttribute('href');
    if (!href) return;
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
      const content = doc.querySelector('.post-prose');
      if (!content) throw new Error('文章内容为空');

      titleEl.textContent = title;
      dateEl.textContent = date;
      contentEl.innerHTML = content.innerHTML;
      moreEl.href = href;
      setActive(link);
      document.title = `${title} · Putus'Notes`;
    } catch {
      window.location.href = href;
      return;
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
})();
