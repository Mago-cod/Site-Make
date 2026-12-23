# Site de Maquiagem Profissional

Site estático (HTML, CSS e JavaScript puro), sem backend. Os agendamentos são enviados pelo WhatsApp.

## Personalização
Edite **somente `js/config.js`**: nome, WhatsApp (apenas números, com 55 + DDD), Instagram, texto "Sobre", serviços e preços, portfólio, depoimentos e dúvidas frequentes.
- `preco: null` mostra "Sob consulta".
- A seção de depoimentos só aparece quando houver depoimentos reais cadastrados.
- Para trocar as fotos, coloque os arquivos em `img/` e atualize os caminhos no `portfolio`.
  As imagens atuais são ilustrativas (geradas por IA) e devem ser substituídas pelos trabalhos reais.

## Estrutura
```
index.html
css/style.css
js/config.js   <- dados editáveis
js/main.js     <- animações e lógica
img/           <- fotos
```

## Publicação
Funciona no GitHub Pages ou no Cloudflare Pages enviando todos os arquivos mantendo a estrutura de pastas.
