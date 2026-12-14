const SHIELD_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';

function qs(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function getEscaper() {
  return window.LaphedusUI?.escapeHtml ?? (v => String(v ?? ''));
}


function renderBreadcrumb(app) {
  const esc = getEscaper();
  return `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="index.html">Home</a>
      <span class="breadcrumb-sep" aria-hidden="true">/</span>
      <a href="index.html#apps">Apps</a>
      <span class="breadcrumb-sep" aria-hidden="true">/</span>
      <span aria-current="page">${esc(app.name)}</span>
    </nav>
  `;
}

function renderLegalActions(app, primarySecondaryLabel) {
  const isAccountless = app.has_account === false;
  return [
    `<a class="btn" href="privacy.html?app=${encodeURIComponent(app.slug)}">${getEscaper()(primarySecondaryLabel ?? 'Privacy Policy')}</a>`,
    app.has_terms ? `<a class="btn" href="terms.html?app=${encodeURIComponent(app.slug)}">Terms of Use</a>` : '',
    app.has_support ? `<a class="btn" href="support.html?app=${encodeURIComponent(app.slug)}">Support</a>` : '',
    isAccountless ? '' : `<a class="btn" href="account-deletion.html?app=${encodeURIComponent(app.slug)}">Account Deletion</a>`
  ].filter(Boolean).join('');
}

function renderPrimaryAction(app) {
  const esc = getEscaper();
  if (app.app_store_url) {
    return `<a class="btn primary" href="${esc(app.app_store_url)}" target="_blank" rel="noopener">${esc(app.primary_cta_label ?? 'Download on App Store')}</a>`;
  }
  if (app.play_store_url) {
    return `<a class="btn primary" href="${esc(app.play_store_url)}" target="_blank" rel="noopener">${esc(app.primary_cta_label ?? 'Get on Google Play')}</a>`;
  }
  if (app.external_url) {
    return `<a class="btn primary" href="${esc(app.external_url)}" target="_blank" rel="noopener">${esc(app.external_label ?? 'Open Details')}</a>`;
  }
  return `<a class="btn primary" href="#overview">${esc(app.primary_cta_label ?? 'Explore App Features')}</a>`;
}

function renderScreenshotButton(src, appName, index, totalCount) {
  const esc = getEscaper();
  return `
    <button
      type="button"
      class="screen-trigger"
      data-lightbox-index="${index}"
      aria-label="Enlarge ${esc(appName)} preview ${index + 1} of ${totalCount}"
    >
      <img
        class="generic-screen"
        src="${esc(src)}"
        alt="${esc(appName)} preview ${index + 1}"
        loading="lazy"
        onerror="this.closest('article')?.remove();"
      />
      <span class="screen-zoom-hint" aria-hidden="true">Zoom</span>
    </button>
  `;
}

function renderMoreAppsStrip(currentApp, allApps) {
  const esc = getEscaper();
  const others = allApps.filter(a => a.slug !== currentApp.slug).slice(0, 3);
  if (!others.length) return '';

  return `
    <section class="more-apps-section" aria-label="More apps by Laphedus">
      <div class="more-apps-head">
        <div>
          <h2>Explore more apps</h2>
        </div>
        <a class="btn subtle" href="index.html#apps">View All Apps &rarr;</a>
      </div>
      <div class="more-apps-grid">
        ${others.map(other => {
          return `
            <a class="more-app-card" href="app.html?slug=${encodeURIComponent(other.slug)}">
              ${other.icon_url ? `<img
                class="app-squircle-icon"
                src="${esc(other.icon_url)}"
                alt="${esc(other.name)} icon"
                loading="lazy"
                onerror="this.closest('.stamper-visual, .generic-visual')?.remove();this.remove()"
              />` : ''}
              <div class="more-app-info">
                <span>${esc(other.category || 'App')} · ${esc(other.platform || 'Mobile')}</span>
                <strong>${esc(other.name)}</strong>
              </div>
            </a>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

const productSummaries = {
  stamper: 'Turn photos into postage stamps. Keep them together in an album.',
  'dinamik-ada': 'See music, battery and connection updates in a capsule at the top of your screen.',
  expensly: 'Track spending, set budgets and keep up with recurring bills.',
  kayfe: 'Get a coffee fortune reading from your cup.',
  taptap: 'Keep score as you play.',
  nowa4: 'Turn a written prompt into an image and track the tokens you use.',
  'breathe-calm': 'Follow a breathing exercise or take a moment to write in your private journal.',
  forma: 'Find exercises, plan workouts and track your progress.'
};

function renderProductPage(app, allApps, rich) {
  const esc = getEscaper();
  const screens = app.screenshots;
  const title = app.name.split(' - ')[0];
  return `
    ${renderBreadcrumb(app)}
    <header class="product-intro">
      <div>
        <p class="product-context">${[app.platform, app.published ? 'Available now' : 'In development'].filter(Boolean).map(esc).join(' · ')}</p>
        <h1>${esc(title)}</h1>
        <p class="product-summary">${esc(productSummaries[app.slug] || app.short_description)}</p>
        ${renderPrimaryAction(app)}
      </div>
      ${app.icon_url ? `<img class="detail-icon" src="${esc(app.icon_url)}" alt="" onerror="this.remove()">` : ''}
    </header>
    ${screens.length ? `<section class="detail-previews" aria-label="Screenshots">
      <header class="preview-heading"><h2>Screenshots</h2><div class="gallery-controls">
        <button type="button" data-step="-1" aria-controls="detail-screens" aria-label="Previous screenshots" disabled>‹</button>
        <button type="button" data-step="1" aria-controls="detail-screens" aria-label="Next screenshots">›</button>
      </div></header>
      <div class="detail-filmstrip" id="detail-screens" role="region" tabindex="0" aria-label="Scroll through screenshots">
        ${screens.map((src, index) => `<article>${renderScreenshotButton(src, title, index, screens.length)}</article>`).join('')}
      </div>
    </section>` : ''}
    <section id="overview" class="detail-overview">
      <h2>Overview</h2>
      <div>${app.highlights?.length ? app.highlights.slice(0, 3).map(item => `<article><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('') : `<p>${esc(app.long_description)}</p>`}</div>
    </section>
    <section class="detail-resources">
      <div class="stamper-actions">${renderLegalActions(app, rich ? app.secondary_cta_label ?? 'Privacy Policy' : 'Privacy Policy')}</div>
      ${!rich ? `<div class="detail-resource-grid">
        <article class="generic-fact-card">
          <p class="stamper-section-label">Privacy &amp; Data</p>
          <h3>${app.has_account === false ? 'Accountless Use' : 'Transparent Controls'}</h3>
          <p>Dedicated privacy policy${app.has_account === false ? ' with no mandatory account setup.' : ' and user data deletion workflow.'}</p>
        </article>
        <article class="generic-fact-card">
          <p class="stamper-section-label">Resources</p>
          <h3>Legal &amp; Support</h3>
          <p>Review <a href="privacy.html?app=${encodeURIComponent(app.slug)}">Privacy</a>${app.has_terms ? `, <a href="terms.html?app=${encodeURIComponent(app.slug)}">Terms</a>` : ''}, or reach <a href="support.html?app=${encodeURIComponent(app.slug)}">Support</a>.</p>
        </article>
      </div>` : ''}
      ${rich && app.trust_points?.length ? `
          <article class="pillar-card">
            <p class="stamper-section-label">Privacy &amp; Trust</p>
            <h3>Respectful by architecture</h3>
            <ul class="pillar-list">
              ${app.trust_points.map(text => `<li><span class="pillar-icon">${SHIELD_SVG}</span><span>${esc(text)}</span></li>`).join('')}
            </ul>
          </article>
      ` : ''}
    </section>
    ${renderMoreAppsStrip(app, allApps)}
  `;
}

function connectGallery(gallery) {
    const controls = gallery.previousElementSibling.querySelector('.gallery-controls');
    if (!controls) return;
    const [previous, next] = controls.querySelectorAll('button');
    function updateControls() {
      const end = gallery.scrollWidth - gallery.clientWidth;
      controls.hidden = end <= 1;
      previous.disabled = gallery.scrollLeft <= 1;
      next.disabled = gallery.scrollLeft >= end - 1;
    }
    controls.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      gallery.scrollBy({ left: Number(button.dataset.step) * gallery.clientWidth * 0.85,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
    gallery.addEventListener('scroll', updateControls, { passive: true });
    gallery.addEventListener('error', () => requestAnimationFrame(updateControls), true);
    new ResizeObserver(updateControls).observe(gallery);
    updateControls();
  }

function initLightbox(screenshots, appName) {
  if (!Array.isArray(screenshots) || screenshots.length === 0) return;

  const modal = document.createElement('div');
  modal.className = 'lightbox';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', `${appName} screenshot preview`);

  modal.innerHTML = `
    <div class="lightbox-backdrop" data-lightbox-close></div>
    <div class="lightbox-dialog">
      <div class="lightbox-toolbar">
        <span class="lightbox-counter"></span>
        <button type="button" class="lightbox-close" data-lightbox-close aria-label="Close preview">&times;</button>
      </div>
      <div class="lightbox-stage">
        <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous screenshot">&#8249;</button>
        <img class="lightbox-image" src="" alt="" />
        <button type="button" class="lightbox-nav lightbox-next" aria-label="Next screenshot">&#8250;</button>
      </div>
      <p class="lightbox-caption"></p>
    </div>
  `;

  document.body.appendChild(modal);

  const imgEl = modal.querySelector('.lightbox-image');
  const counterEl = modal.querySelector('.lightbox-counter');
  const captionEl = modal.querySelector('.lightbox-caption');
  const prevBtn = modal.querySelector('.lightbox-prev');
  const nextBtn = modal.querySelector('.lightbox-next');
  const closeBtn = modal.querySelector('.lightbox-close');

  let currentIndex = 0;
  let lastTrigger = null;

  const updateSlide = () => {
    const src = screenshots[currentIndex];
    imgEl.src = src;
    imgEl.alt = `${appName} screenshot ${currentIndex + 1}`;
    counterEl.textContent = `${currentIndex + 1} / ${screenshots.length}`;
    captionEl.textContent = `${appName} — Screen ${currentIndex + 1}`;
    prevBtn.hidden = screenshots.length <= 1;
    nextBtn.hidden = screenshots.length <= 1;
  };

  const open = (index, trigger) => {
    currentIndex = (index + screenshots.length) % screenshots.length;
    lastTrigger = trigger || null;
    updateSlide();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.getElementById('app-detail')?.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-lightbox-index]');
    if (!trigger) return;
    const idx = Number(trigger.getAttribute('data-lightbox-index'));
    if (!Number.isNaN(idx)) open(idx, trigger);
  });

  modal.querySelectorAll('[data-lightbox-close]').forEach(el => el.addEventListener('click', close));
  prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + screenshots.length) % screenshots.length;
    updateSlide();
  });
  nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % screenshots.length;
    updateSlide();
  });

  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft' && screenshots.length > 1) {
      currentIndex = (currentIndex - 1 + screenshots.length) % screenshots.length;
      updateSlide();
    }
    if (event.key === 'ArrowRight' && screenshots.length > 1) {
      currentIndex = (currentIndex + 1) % screenshots.length;
      updateSlide();
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const rawSlug = qs('slug');
  const slug = window.LaphedusUI?.normalizeAppSlug ? window.LaphedusUI.normalizeAppSlug(rawSlug) : rawSlug;
  const container = document.getElementById('app-detail');
  const fallback = document.getElementById('app-detail-fallback');

  if (!slug) {
    if (fallback) fallback.hidden = false;
    if (container) container.innerHTML = '';
    return;
  }

  try {
    let apps = window.LAPHEDUS_APPS;
    if (!Array.isArray(apps)) {
      const response = await fetch('./data/apps.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('apps.json could not be loaded');
      apps = await response.json();
    }
    apps = apps.map(entry => {
      const storeMedia = entry.published && window.STORE_MEDIA?.[entry.slug];
      return {
        ...entry,
        icon_url: storeMedia?.icon_url || (entry.use_local_media ? entry.icon_url : ''),
        screenshots: storeMedia?.screenshots?.length ? storeMedia.screenshots : (entry.use_local_media ? entry.screenshots ?? [] : [])
      };
    });
    const app = apps.find(entry => entry.slug === slug);
    if (!app) throw new Error('App not found');

    document.title = `${app.name} - Laphedus`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', app.short_description);
    document.body.classList.add('app-detail-page', `app-theme-${app.slug}`);

    const hasRichShowcase = app.slug === 'stamper' || app.slug === 'breathe-calm' || Boolean(app.highlights);
    container.className = `app-detail app-detail-${hasRichShowcase ? 'stamper' : 'generic'}`;
    container.innerHTML = renderProductPage(app, apps, hasRichShowcase);

    const gallery = container.querySelector('.detail-filmstrip');
    if (gallery) connectGallery(gallery);
    initLightbox(app.screenshots ?? [], app.name);
    if (fallback) fallback.hidden = true;
  } catch (error) {
    console.error(error);
    if (fallback) fallback.hidden = false;
    if (container) container.innerHTML = '';
  }
});
