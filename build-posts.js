const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

// Domínio final do site (usado no canonical e og:url)
const SITE_URL = "https://amandakviatkovski.vercel.app";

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

// Gera o HTML completo da página de um post (mesmo navbar/footer de todas as páginas)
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
  <link rel="icon" type="image/png" href="/fotos/favicon.png">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body class="blog-page">

<!-- NAVBAR (partial) -->
<div id="navbar-placeholder"></div>

<main class="article-main">

  <header class="article-header">
    <div class="article-header-inner">
      <a href="/blog.html" class="article-back">← Blog</a>
      <span class="bento-cat">${post.categoria}</span>
      <h1>${post.title}</h1>
      <div class="article-meta">
        <span>Por ${post.autor.nome}</span>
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
      <a href="https://instagram.com/amandakviatkovski" target="_blank" rel="noopener" class="social-tag" style="margin-top:8px; display:inline-flex;">@amandakviatkovski</a>
    </div>
  </div>

  <nav class="article-nav">
    <a href="/blog.html" class="article-nav-center" style="width: 100%; text-align: center;">Ver todos os artigos</a>
  </nav>

</main>

<!-- FOOTER (partial) -->
<div id="footer-placeholder"></div>

<!-- Partials JS -->
<script src="/js/partials.js" defer></script>

</body>
</html>`;
}

// Função principal
function gerarPosts() {
  console.log("📝 Gerando páginas de posts + artigos.json...");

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
        foto: data.autor?.foto || "/fotos/amanda kviatkovski.JPEG"
      }
    };

    posts.push(post);

    const htmlGerado = gerarTemplateHtml(post, content);
    fs.writeFileSync(path.join(pastaArtigos, `${slug}.html`), htmlGerado, "utf-8");
    console.log(`✅ ${data.title}`);
  });

  fs.writeFileSync(
    path.join(__dirname, "artigos.json"),
    JSON.stringify(posts, null, 2),
    "utf-8"
  );

  console.log(`\n🎉 ${posts.length} página(s) de post gerada(s) em /artigos e artigos.json atualizado!`);
}

gerarPosts();
