const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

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

// Função principal
function gerarPosts() {
  console.log("📝 Gerando posts.json...");
  
  const pastaArtigos = path.join(__dirname, "artigos");
  
  // Verifica se a pasta existe
  if (!fs.existsSync(pastaArtigos)) {
    console.error("❌ Pasta 'artigos' não encontrada!");
    return;
  }

  // Lê todos os arquivos .md
  const arquivos = fs.readdirSync(pastaArtigos)
    .filter(f => f.endsWith(".md"))
    .sort()
    .reverse();

  console.log(`Encontrados ${arquivos.length} posts`);

  const posts = [];

  // Para cada arquivo, extrai os dados usando gray-matter
  arquivos.forEach(arquivo => {
    const caminhoCompleto = path.join(pastaArtigos, arquivo);
    const conteudo = fs.readFileSync(caminhoCompleto, "utf-8");
    
    // Usa gray-matter para parsear frontmatter
    const { data } = matter(conteudo);

    // Cria o objeto do post com o novo formato
    const post = {
      slug: arquivo.replace(".md", ""),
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
        foto: data.autor?.foto || "/fotos/amanda.jpg"
      }
    };

    posts.push(post);
    console.log(`✅ ${data.title}`);
  });

  // Escreve o arquivo posts.json
  fs.writeFileSync(
    path.join(__dirname, "posts.json"),
    JSON.stringify(posts, null, 2),
    "utf-8"
  );

  console.log(`\n🎉 posts.json criado com ${posts.length} post(s)!`);
  console.log(`📂 Arquivo salvo em: ${path.join(__dirname, "posts.json")}`);
}

// Executa a função
gerarPosts();