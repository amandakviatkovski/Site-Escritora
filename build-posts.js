const fs = require('fs');
const path = require('path');
 
// Função para extrair dados do arquivo markdown
function extrairDados(conteudo) {
  const regex = /^---\r?\n([\s\S]*?)\r?\n---/;
  const match = conteudo.match(regex);
  const dados = {
    title: "Sem título",
    categoria: "Geral",
    date: new Date().toISOString(),
    excerpt: "",
    leitura: "3 min de leitura",
    capa: ""
  };
 
  if (match) {
    const linhas = match[1].split("\n");
    linhas.forEach(linha => {
      const [chave, ...valor] = linha.split(":");
      if (chave && valor.length) {
        const v = valor.join(":").trim().replace(/^['"]|['"]$/g, "");
        dados[chave.trim()] = v;
      }
    });
  }
  return dados;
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
 
  // Para cada arquivo, extrai os dados
  arquivos.forEach(arquivo => {
    const caminhoCompleto = path.join(pastaArtigos, arquivo);
    const conteudo = fs.readFileSync(caminhoCompleto, "utf-8");
    const dados = extrairDados(conteudo);
 
    posts.push({
      slug: arquivo.replace(".md", ""),
      title: dados.title,
      categoria: dados.categoria,
      date: dados.date,
      excerpt: dados.excerpt,
      leitura: dados.leitura,
      capa: dados.capa
    });
 
    console.log(`✅ ${dados.title}`);
  });
 
  // Escreve o arquivo posts.json
  fs.writeFileSync(
    path.join(__dirname, "posts.json"),
    JSON.stringify(posts, null, 2),
    "utf-8"
  );
 
  console.log(`\n🎉 posts.json criado com ${posts.length} post(s)!`);
}
 
gerarPosts();