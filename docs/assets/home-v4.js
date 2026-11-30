(() => {
  const hero = document.querySelector('[data-v-hero]');
  const art = hero ? [...hero.querySelectorAll('.v-art')] : [];
  const finePointer = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealArt = (figure) => {
    const img = figure.querySelector('img');
    if (!img) {
      figure.classList.remove('is-pending');
      return;
    }
    if (!img.complete) return;
    if (!img.naturalWidth) {
      figure.classList.add('is-failed');
      return;
    }
    window.setTimeout(() => {
      figure.classList.add('is-ready');
      figure.classList.remove('is-pending');
    }, 40);
  };

  for (const figure of art) {
    const img = figure.querySelector('img');
    if (!img) continue;
    if (!img.complete) {
      img.addEventListener('load', () => revealArt(figure), { once: true });
      img.addEventListener('error', () => figure.classList.add('is-failed'), { once: true });
    }
  }
  art.forEach(revealArt);
  window.addEventListener('load', () => art.forEach(revealArt), { once: true });
  window.setTimeout(() => art.forEach(revealArt), 300);

  if (hero && art.length && finePointer && !reduced) {
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const render = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      for (const el of art) {
        const depth = Number(el.dataset.depth || 20);
        el.style.setProperty('--px', `${currentX * depth}px`);
        el.style.setProperty('--py', `${currentY * depth}px`);
      }
      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        frame = requestAnimationFrame(render);
      } else {
        frame = 0;
      }
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      kick();
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      kick();
    }, { passive: true });
  }

  const pages = document.querySelector('[data-pages]');
  if (!pages) return;

  let current = 'hero';
  let locked = false;

  const go = (next) => {
    if (locked || next === current) return;
    current = next;
    locked = true;
    pages.classList.toggle('is-intro', next === 'intro');
    window.setTimeout(() => { locked = false; }, 820);
  };

  const isIntro = () => current === 'intro';

  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) < 8) return;
    if (event.deltaY > 0 && !isIntro()) {
      event.preventDefault();
      go('intro');
    } else if (event.deltaY < 0 && isIntro()) {
      event.preventDefault();
      go('hero');
    }
  }, { passive: false });

  let touchStart = 0;
  pages.addEventListener('touchstart', (event) => {
    touchStart = event.touches[0]?.clientY ?? 0;
  }, { passive: true });
  pages.addEventListener('touchend', (event) => {
    const end = event.changedTouches[0]?.clientY ?? touchStart;
    const distance = touchStart - end;
    if (Math.abs(distance) < 42) return;
    go(distance > 0 ? 'intro' : 'hero');
  }, { passive: true });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    if (['ArrowDown', 'PageDown', ' '].includes(event.key)) {
      if (!isIntro()) { event.preventDefault(); go('intro'); }
    } else if (['ArrowUp', 'PageUp'].includes(event.key)) {
      if (isIntro()) { event.preventDefault(); go('hero'); }
    }
  });

  const jump = document.querySelector('.v-scroll');
  if (jump) {
    jump.addEventListener('click', (event) => {
      event.preventDefault();
      go('intro');
    });
  }
})();
