/* =========================
   PARTIALS — navbar + footer
   Injeta os partials e inicializa menu/tema.
   Funciona em qualquer página que tenha
   #navbar-placeholder e #footer-placeholder.
========================= */

async function loadPartial(url, placeholderId) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const html = await res.text();
    const el = document.getElementById(placeholderId);
    if (el) el.innerHTML = html;
  } catch (e) {
    console.error("Erro ao carregar partial:", url, e);
  }
}

async function initSite() {
  await Promise.all([
    loadPartial("partials/navbar.html", "navbar-placeholder"),
    loadPartial("partials/footer.html", "footer-placeholder")
  ]);
  initNavbar();
}

function initNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  /* --- menu mobile --- */
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => menu.classList.toggle("active"));
    menu.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => menu.classList.remove("active"));
    });
  }

  const setLight = () => {
    navbar.classList.add("navbar-light");
    navbar.classList.remove("navbar-dark");
  };
  const setDark = () => {
    navbar.classList.add("navbar-dark");
    navbar.classList.remove("navbar-light");
  };

  /* --- tema forçado por body[data-navbar-theme] --- */
  const forced = document.body.getAttribute("data-navbar-theme");
  if (forced === "light") { setLight(); return; }
  if (forced === "dark")  { setDark();  return; }

  /* --- páginas sem section[data-theme] (blog/artigo) → navbar clara --- */
  const themedSections = document.querySelectorAll("section[data-theme]");
  if (themedSections.length === 0) { setLight(); return; }

  /* --- troca de tema por scroll (index) --- */
  function updateNavbar() {
    const scrollY = window.scrollY + navbar.getBoundingClientRect().bottom + 1;
    let theme = "dark";

    themedSections.forEach(section => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        theme = section.getAttribute("data-theme");
      }
    });

    const footer = document.querySelector("footer");
    if (footer && window.scrollY + window.innerHeight >= footer.offsetTop) {
      theme = "dark";
    }

    theme === "light" ? setLight() : setDark();
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  window.addEventListener("resize", updateNavbar);
  window.addEventListener("load", updateNavbar);
  updateNavbar();
}

document.addEventListener("DOMContentLoaded", initSite);
