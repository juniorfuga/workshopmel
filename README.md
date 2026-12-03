# Workshop Mel

Landing page do Workshop Mel. É um site estático (HTML, CSS e JavaScript puros): não precisa instalar nada nem rodar build.

## Estrutura

```
index.html        Conteúdo da página (todos os textos estão aqui)
css/style.css     Visual: cores, fontes e layout
js/main.js        Menu do celular, contagem regressiva e animações
assets/           Imagens e ícone (favicon)
```

## Como ver no computador

Abra o `index.html` com dois cliques no navegador.

## O que editar

- **Textos**: todos estão no `index.html`, separados por seção (Início, Sobre, O que você vai aprender, Programação, Quem ensina, Inscrição, Dúvidas).
- **Data da contagem regressiva**: atributo `data-data-evento` no `index.html` (formato `2027-03-01T09:00:00-03:00`).
- **Link de inscrição**: o `href="#"` do botão "Fazer inscrição".
- **Cores**: variáveis no topo do `css/style.css` (`--cor-primaria` etc.).
- **Foto de quem ensina**: coloque a imagem em `assets/` e troque a `div.foto-instrutor` por uma `<img>`.

## Publicar

Dá para publicar de graça pelo **GitHub Pages**: no repositório, vá em *Settings → Pages*, escolha a branch `main` e a pasta `/ (root)`.
