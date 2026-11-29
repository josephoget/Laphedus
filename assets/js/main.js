document.addEventListener('DOMContentLoaded', async () => {
  const publishedGrid = document.getElementById('published-app-grid');
  const unpublishedGrid = document.getElementById('unpublished-app-grid');
  const publishedSection = document.getElementById('published-apps');
  const unpublishedSection = document.getElementById('unpublished-apps');
  const fallback = document.getElementById('app-grid-fallback');
  const esc = window.LaphedusUI?.escapeHtml ?? (v => String(v ?? ''));

  const captions = {
    'breathe-calm': 'Breathe, reflect and find your calm.',
    stamper: 'Your photos, collected as stamps.',
    'dinamik-ada': 'Music and alerts in one capsule.',
    expensly: 'Every expense in one place.'
  };

  function renderProduct(app) {
    const title = app.name.split(' - ')[0];
    const href = 'app.html?slug=' + encodeURIComponent(app.slug);
    const media = app.published && window.STORE_MEDIA?.[app.slug];
    const caption = `<div><h3>${esc(title)}</h3><p>${esc(captions[app.slug] || app.category)}</p></div>`;
    if (!app.published) {
      return `<a href="${href}" class="product-tile product-caption">${caption}<span aria-hidden="true">↗</span></a>`;
    }
    return `<a href="${href}" class="directory-product">
      ${media?.icon_url ? `<img class="store-icon" src="${esc(media.icon_url)}" alt="" onerror="this.remove()">` : ''}
      <div class="directory-caption">${caption}<span aria-hidden="true">↗</span></div>
    </a>`;
  }

  try {
    let apps = window.LAPHEDUS_APPS;
    if (!Array.isArray(apps)) {
      const res = await fetch('./data/apps.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('apps.json could not be loaded');
      apps = await res.json();
    }

    const published = apps.filter(app => app.published === true);
    const unpublished = apps.filter(app => app.published !== true);
    published.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    publishedGrid.innerHTML = published.map(renderProduct).join('');
    unpublishedGrid.innerHTML = unpublished.map(renderProduct).join('');
    publishedSection.hidden = published.length === 0;
    unpublishedSection.hidden = unpublished.length === 0;
    if (fallback) fallback.hidden = true;
  } catch (err) {
    console.error(err);
    if (fallback) fallback.hidden = false;
  }
});
