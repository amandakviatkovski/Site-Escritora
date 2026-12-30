async function loadPartial(url, targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Erro ao carregar ${url}: ${res.status}`);
  target.innerHTML = await res.text();
}

function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  // Páginas de blog/artigo usam navbar clara; home usa escura
  const isLight =
    document.body.classList.contains('blog-page') ||
    document.querySelector('.article-main, .blog-hero, .blog-grid-section') !== null;

  navbar.classList.toggle('navbar-light', isLight);
  navbar.classList.toggle('navbar-dark', !isLight);

  // Marca o link ativo
  const path = location.pathname
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '')
    .replace(/\/$/, '') || '/';

  navbar.querySelectorAll('nav a').forEach((a) => {
    const href = (a.getAttribute('href') || '')
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/\.html$/, '')
      .replace(/\/$/, '') || '/';

    const active =
      href === path ||
      (href !== '/' && path.startsWith(href + '/'));

    if (active) a.classList.add('nav-active');
  });

  // Menu mobile
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => menu.classList.toggle('active'));
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await Promise.all([
      loadPartial('/partials/navbar.html', 'navbar-placeholder'),
      loadPartial('/partials/footer.html', 'footer-placeholder')
    ]);
    initNavbar();
    document.dispatchEvent(new Event('partials:loaded'));
  } catch (e) {
    console.error('Erro ao carregar partials:', e);
  }
});
