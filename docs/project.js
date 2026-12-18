'use strict';
(() => {

  const downloads = document.getElementById('slides');
  if (downloads) {
    const openFromLink = () => { downloads.open = location.hash === '#slides'; };
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    document.addEventListener('click', event => {
      if (downloads.open && !downloads.contains(event.target)) downloads.open = false;
    });
    downloads.addEventListener('keydown', event => {
      if (event.key === 'Escape' && downloads.open) {
        downloads.open = false;
        downloads.querySelector('summary').focus();
      }
    });
    downloads.addEventListener('focusout', event => {
      if (event.relatedTarget && !downloads.contains(event.relatedTarget)) downloads.open = false;
    });
  }

  const dialog = document.getElementById('figure-viewer');
  let opener;
  document.querySelectorAll('[data-lightbox]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      dialog.querySelector('img').src = link.href;
      dialog.querySelector('img').alt = link.querySelector('img').alt;
      dialog.showModal();
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });

  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const track = gallery.querySelector('[data-gallery-track]');
    const slides = [...track.querySelectorAll('.gallery-slide')];
    const previous = gallery.querySelector('[data-gallery-prev]');
    const next = gallery.querySelector('[data-gallery-next]');
    const count = gallery.querySelector('[data-gallery-count]');
    let index = 0;
    const update = () => {
      index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
      count.textContent = `${index + 1} / ${slides.length}`;
      previous.disabled = index === 0;
      next.disabled = index === slides.length - 1;
    };
    const move = delta => track.scrollTo({
      left: Math.max(0, Math.min(slides.length - 1, index + delta)) * track.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', update, {passive: true});
    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    update();
  });

  const videos = [...document.querySelectorAll('video')];
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    videos.forEach(video => { video.removeAttribute('autoplay'); video.pause(); });
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.play().catch(() => {});
      else entry.target.pause();
    }), {threshold: 0.15});
    videos.forEach(video => observer.observe(video));
  }
  const copy = document.getElementById('copy-bibtex');
  if (copy && navigator.clipboard) {
    const bibtex = document.getElementById('bibtex');
    let reset;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bibtex.textContent);
        copy.textContent = 'Copied!';
      } catch {
        window.getSelection().selectAllChildren(bibtex);
        copy.textContent = 'Copy manually';
      }
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2400);
    });
  }

  window.projectReady = true;
})();

// Count the published page; exclude local and tunnel previews.
(() => {
  if (window.location.hostname !== 'sunovivid.github.io') return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({token: 'bcb5d605a56943f49b556b03849d7327'}));
  document.body.appendChild(script);
})();
