# Workshop Mel

## Apresentação MEL (pasta `apresentacao/`)

A apresentação completa do Treinamento MEL em formato de slides, como no modo apresentação do PowerPoint ou do Canva: **290 slides, 7 módulos e 30 capítulos**.

- **Para ver**: abra `apresentacao/index.html` no navegador. Use as setas do teclado; **F** liga a tela cheia, **G** mostra todos os slides e **S** abre o sumário.
- **Para apresentar com dois monitores** (projetor/TV + notebook): abra a apresentação, arraste a janela para o projetor e aperte **F** (tela cheia). Depois aperte **P** (ou o botão 🖥): abre no seu monitor a janela do apresentador, com o slide atual, o próximo, as anotações, um cronômetro e o botão de tela preta (**B**). Você controla tudo por ela, com mouse, teclado ou passador de slides, e o projetor acompanha. As **anotações** de cada slide são editáveis e salvas sozinhas neste navegador; use **Exportar**/**Importar** para backup ou para levar a outro computador. Em tela cheia o slide cobre a TV/monitor 16:9 inteiro; em telas 16:10, a tecla **Z** preenche a tela toda.
- **Para o Lovable**: o prompt pronto está em [`apresentacao/PROMPT-LOVABLE.md`](apresentacao/PROMPT-LOVABLE.md). Para corrigir o app que já existe (tela inteira e anotações editáveis), use [`apresentacao/PROMPT-LOVABLE-CORRECOES.md`](apresentacao/PROMPT-LOVABLE-CORRECOES.md).

```
apresentacao/
  index.html, apresentacao.css, apresentacao.js   Visualizador de slides (HTML/CSS/JS puros)
  apresentador.html, .css, .js                    Modo apresentador (janela de controle no seu monitor)
  slides/slide-001.webp … slide-290.webp          Slides em 1920×1080, idênticos ao PDF original
  miniaturas/slide-001.webp … slide-290.webp      Miniaturas 480×270 (grade e sumário)
  slides.json                                     Dados: ordem, módulo, capítulo, título e texto de cada slide
  slides.js                                       Os mesmos dados, para o index.html abrir sem servidor
  PROMPT-LOVABLE.md                               Prompt para o Lovable criar o app
```

Cada slide é a página do PDF "Apresentação MEL - Final" exportada como imagem, sem nenhuma alteração. Assim, textos, fontes, imagens e cores ficam fiéis. O texto de cada slide também foi extraído para o `slides.json`, para leitores de tela, buscas e anotações do apresentador.

---

## Landing page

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
