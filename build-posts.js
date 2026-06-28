const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

// ⚠️ Troque pelo domínio final do seu site (usado no canonical e og:url)
const SITE_URL = "https://seudominio.com.br";

// Função para formatar a data em português
function formatarData(dataISO) {
  const data = new Date(dataISO);

  const meses = {
    0: "Janeiro", 1: "Fevereiro", 2: "Março", 3: "Abril",
    4: "Maio", 5: "Junho", 6: "Julho", 7: "Agosto",
    8: "Setembro", 9: "Outubro", 10: "Novembro", 11: "Dezembro"
  };

  const dia = data.getDate();
  const mes = meses[data.getMonth()];
  const ano = data.getFullYear();

  return `${dia} de ${mes}, ${ano}`;
}

// Gera o HTML completo da página de um post (mesmo navbar/footer do index.html)
function gerarTemplateHtml(post, conteudoMarkdown) {
  const corpoHtml = marked.parse(conteudoMarkdown);
  const descricao = post.excerpt ? post.excerpt.substring(0, 160).replace(/"/g, '&quot;') : '';

  return `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>${post.title} — Amanda Kviatkovski</title>
  <meta name="description" content="${descricao}">
  <link rel="canonical" href="${SITE_URL}/artigos/${post.slug}.html">

  <meta property="og:type" content="article">
  <meta property="og:title" content="${post.title} — Amanda Kviatkovski">
  <meta property="og:description" content="${descricao}">
  <meta property="og:image" content="${post.capa || SITE_URL + '/fotos/amanda kviatkovski.png'}">
  <meta property="og:url" content="${SITE_URL}/artigos/${post.slug}.html">

  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='18' fill='%23111111'/><text y='72' x='50' text-anchor='middle' font-family='Georgia,serif' font-size='52' font-weight='700' fill='%23FEC724'>AK</text></svg>">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/blog.css">
</head>
<body>

<header class="navbar navbar-light" id="navbar">
  <div class="navbar-inner">
    <a href="/index.html" class="navbar-logo">Amanda Kviatkovski</a>

    <nav id="menu">
      <a href="/index.html">Início</a>
      <a href="/index.html#comecar">Por onde começar</a>
      <a href="/index.html#livros">Livros</a>
      <a href="/index.html#sobre">Sobre</a>
      <a href="/index.html#faq">FAQ</a>
      <a href="/blog.html">Blog</a>
      <a href="/newsletter.html">Newsletter</a>
    </nav>

    <button class="menu-toggle" id="menu-toggle" aria-label="Abrir menu">☰</button>
  </div>
</header>

<main class="article-main">

  <header class="article-header">
    <div class="article-header-inner">
      <a href="/blog.html" class="article-back">← Blog</a>
      <h1>${post.title}</h1>
      <div class="article-meta">
        <span>${post.categoria}</span>
        <span>·</span>
        <span>${post.data}</span>
        <span>·</span>
        <span>${post.leitura}</span>
      </div>
    </div>
  </header>

  ${post.capa ? `<div class="article-cover"><img src="${post.capa}" alt="${post.title}"></div>` : ''}

  <div class="article-body">
    ${corpoHtml}
  </div>

  <div class="article-author">
    ${post.autor.foto ? `<img src="${post.autor.foto}" alt="${post.autor.nome}" class="article-author-photo">` : ''}
    <div>
      <strong>${post.autor.nome}</strong>
      <p>${post.autor.cargo}.</p>
      <a href="https://instagram.com/amandakviatkovski" target="_blank" class="social-tag" style="margin-top:8px; display:inline-flex;">@amandakviatkovski</a>
    </div>
  </div>

  <nav class="article-nav">
    <a href="/blog.html" class="article-nav-center" style="width: 100%; text-align: center;">Ver todos os artigos</a>
  </nav>

</main>

<footer class="footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <span class="footer-name">Amanda Kviatkovski</span>
      <p class="footer-tagline">Poesias intensas como um café forte.</p>
    </div>
    <div class="footer-links">
      <span class="footer-col-title">Navegação</span>
      <a href="/index.html">Início</a>
      <a href="/livros.html">Livros</a>
      <a href="/blog.html">Blog</a>
      <a href="/index.html#sobre">Sobre</a>
    </div>
    <div class="footer-social">
      <span class="footer-col-title">Redes sociais</span>
      <a href="https://instagram.com/amandakviatkovski" target="_blank" class="footer-social-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
        Instagram
      </a>
      <a href="https://www.tiktok.com/@amandakviatkovski" target="_blank" class="footer-social-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/></svg>
        TikTok
      </a>
    </div>
  </div>
  <div class="footer-bottom">
    <span>© 2026 Amanda Kviatkovski. Feito com intensidade.</span>
  </div>
</footer>

<script>
  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.getElementById("menu").classList.toggle("active");
  });
</script>

</body>
</html>`;
}

// Função principal
function gerarPosts() {
  console.log("📝 Gerando páginas de posts + posts.json...");

  const pastaArtigos = path.join(__dirname, "artigos");

  if (!fs.existsSync(pastaArtigos)) {
    console.error("❌ Pasta 'artigos' não encontrada!");
    return;
  }

  const arquivos = fs.readdirSync(pastaArtigos)
    .filter(f => f.endsWith(".md"))
    .sort()
    .reverse();

  console.log(`Encontrados ${arquivos.length} posts`);

  const posts = [];

  arquivos.forEach(arquivo => {
    const caminhoCompleto = path.join(pastaArtigos, arquivo);
    const conteudo = fs.readFileSync(caminhoCompleto, "utf-8");

    const { data, content } = matter(conteudo);
    const slug = arquivo.replace(".md", "");

    const post = {
      slug: slug,
      title: data.title || "Sem título",
      categoria: data.categoria || "Geral",
      date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
      data: data.date ? formatarData(data.date) : formatarData(new Date()),
      excerpt: data.excerpt || "",
      leitura: data.leitura || "5 min de leitura",
      capa: data.capa || "",
      autor: {
        nome: data.autor?.nome || "Amanda Kviatkovski",
        cargo: data.autor?.cargo || "Escritora",
        foto: data.autor?.foto || "/fotos/amanda kviatkovski.png"
      }
    };

    posts.push(post);

    const htmlGerado = gerarTemplateHtml(post, content);
    fs.writeFileSync(path.join(pastaArtigos, `${slug}.html`), htmlGerado, "utf-8");
    console.log(`✅ ${data.title}`);
  });

  fs.writeFileSync(
    path.join(__dirname, "posts.json"),
    JSON.stringify(posts, null, 2),
    "utf-8"
  );

  console.log(`\n🎉 ${posts.length} página(s) de post gerada(s) em /artigos e posts.json atualizado!`);
}

gerarPosts();