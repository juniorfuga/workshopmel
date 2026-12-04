# Prompt para o Lovable: Apresentação MEL

> Copie tudo o que está entre as linhas `---` e cole no Lovable.
> Antes, veja a seção "Como o Lovable acessa os arquivos" no final deste documento.

---

Crie um aplicativo web de **apresentação de slides** (como o modo apresentação do PowerPoint ou do Canva) para o **Treinamento MEL**. São **290 slides** organizados em **7 módulos e 30 capítulos**.

## Regra mais importante: fidelidade total

Os slides **já estão prontos**. São imagens exportadas, página a página, do PDF original "Apresentação MEL - Final", em 1920×1080 (16:9).

- **NÃO recrie, NÃO redesenhe e NÃO reescreva nenhum slide.** Cada slide é exibido exatamente como a imagem original, sem corte, sem filtro e sem sobreposição de texto.
- **Não altere a ordem**, não junte e não pule slides. Os 290 aparecem na ordem do arquivo `slides.json`.
- A imagem do slide sempre aparece inteira, em 16:9, centralizada, com `object-fit: contain`. Em telas de outra proporção, sobra uma faixa preta (letterbox), nunca um corte.
- O seu trabalho é só a "moldura": navegação, controles, sumário, miniaturas e tela cheia.

## Arquivos (já estão no repositório GitHub)

Endereço base dos arquivos (use como constante `BASE_URL`):

```
https://raw.githubusercontent.com/juniorfuga/workshopmel/main/apresentacao/
```

- `slides.json`: todos os dados. Formato:
  ```json
  {
    "titulo": "Apresentação MEL",
    "total": 290,
    "proporcao": "16:9",
    "sumario": [
      { "tipo": "modulo", "slide": 1, "titulo": "Módulo 1 · Fluxo de Documentos" },
      { "tipo": "capitulo", "slide": 3, "capitulo": 1, "titulo": "01. Organização do Fluxo de Documentos" }
    ],
    "slides": [
      {
        "numero": 1,
        "imagem": "slides/slide-001.webp",
        "miniatura": "miniaturas/slide-001.webp",
        "modulo": "Módulo 1 · Fluxo de Documentos",
        "capitulo": null,
        "titulo": "Módulo 1 Fluxo de Documentos",
        "texto": "texto completo do slide, extraído do PDF",
        "somenteImagem": false
      }
    ]
  }
  ```
- `slides/slide-001.webp` a `slides/slide-290.webp`: os slides em alta qualidade (1920×1080).
- `miniaturas/slide-001.webp` a `miniaturas/slide-290.webp`: versões pequenas (480×270) para a grade e o sumário.

Os caminhos `imagem` e `miniatura` são relativos ao `BASE_URL`. Carregue o `slides.json` com `fetch` ao abrir o app. Se preferir, copie a pasta `apresentacao/` inteira para `public/apresentacao/` do projeto e use `BASE_URL = "/apresentacao/"`.

## Funcionalidades

1. **Palco do slide**: `position: fixed; inset: 0`, fundo preto, **sem padding, margem, borda, cantos arredondados ou sombra**. A imagem ocupa `100vw × 100vh` com `object-fit: contain`: num monitor ou TV 16:9 em tela cheia ela cobre 100% da tela, sem nenhuma faixa preta. Controles, setas e progresso flutuam por cima, sem ocupar espaço. Tecla **Z** "Preencher tela" troca para `object-fit: cover` (para telas 16:10), salva no `localStorage`. Troca de slide com fade rápido (cerca de 200 ms), sem deslizar nem dar zoom. Só troque a imagem depois que a nova estiver carregada (`img.decode()`), e se vários cliques chegarem seguidos, mostre sempre o último pedido: nunca pode ficar parado no slide antigo.
2. **Navegação**:
   - Teclado e passador de slides (controle remoto): → / ↓ / Espaço / Enter / PageDown avançam; ← / ↑ / Backspace / PageUp voltam; Home vai ao primeiro slide; End ao último.
   - Clique em **qualquer ponto** do slide **sempre avança** (como no PowerPoint); botão direito volta. Use `pointerdown`/`pointerup` no palco (não o evento `click` da imagem), aceitando até ~30 px de movimento do mouse, e `draggable=false` na imagem: assim nenhum clique se perde.
   - Setas laterais grandes e discretas, que aparecem ao mexer o mouse. Quando os controles somem, as setas também param de receber clique.
   - Depois de clicar num botão ou digitar o número do slide, tire o foco dele (`blur`), para o teclado e o passador continuarem funcionando.
   - Celular e tablet: deslizar para os lados.
3. **Barra de controles** flutuante na parte de baixo, em formato de pílula escura translúcida com borda dourada fina. Some depois de 2,5 s sem mexer o mouse (o cursor também some) e volta ao mexer. Contém:
   - botão Sumário (☰),
   - botão Grade de slides (▦),
   - campo numérico "slide atual / 290" (digitar um número e Enter leva ao slide),
   - nome do módulo e do capítulo atuais, em dourado,
   - botão Tela cheia (⛶), que usa a Fullscreen API.
4. **Barra de progresso** de 3 px na borda inferior, com gradiente dourado (#b8913f → #e3c27a).
5. **Sumário** (painel lateral esquerdo, tecla S): lista os 7 módulos e, dentro de cada um, os capítulos e os checklists de resumo, com o número do slide onde cada item começa. Clicar leva ao slide. O capítulo atual fica destacado em dourado.
6. **Grade de slides** (tecla G): tela cheia com todas as miniaturas em grade responsiva, com o número de cada slide. Carregue as miniaturas sob demanda (lazy loading ou IntersectionObserver). Clicar abre o slide. O slide atual tem borda dourada e a grade já abre rolada até ele. Esc fecha.
7. **URL com o slide atual**: `#/12` ou `?slide=12`. Recarregar a página ou compartilhar o link abre no mesmo slide.
8. **Pré-carregamento**: mantenha carregadas as imagens dos 3 slides anteriores e dos 3 seguintes, para a troca ser instantânea.
9. **Modo apresentador** (tecla P e botão 🖥 na barra de controles): abre em outra janela (`window.open`), para o monitor do apresentador, uma tela com o slide atual grande, o próximo slide em miniatura, um campo de **anotações editável** por slide (salva sozinho; ver `PROMPT-LOVABLE-CORRECOES.md` para o banco no Lovable Cloud, login do apresentador e Exportar/Importar), o texto do slide (campo `texto`) num bloco recolhível só para consulta, cronômetro (pausar/zerar), relógio e botões Anterior / Próximo / Tela preta. A janela do apresentador controla a da apresentação (projetor) e as duas ficam sempre sincronizadas nos dois sentidos, via `postMessage` entre as janelas e também `BroadcastChannel`. **Tecla B** (ou `.`) deixa a tela do projetor preta e volta. Teclado e passador funcionam nas duas janelas.
10. **Dica de atalhos** no topo ao abrir, que some depois de 4 s: "← → navegar · F tela cheia · G todos os slides · S sumário · P apresentador".

## Acessibilidade e SEO

- Use o campo `titulo` como `alt` da imagem do slide e o campo `texto` num elemento visualmente oculto (sr-only), para leitores de tela e buscas.
- Todos os botões precisam de `aria-label`. Esc fecha qualquer painel aberto.
- Título da página: "Apresentação MEL".

## Visual da moldura

Siga a identidade dos slides: **preto e dourado**.
- Fundo #0b0b0c; painéis #151517; texto #f3efe6; texto secundário #9a958b.
- Dourado claro #e3c27a; dourado escuro #b8913f.
- Fonte da interface: **Montserrat** (Google Fonts), a mesma usada nos slides.
- Tudo minimalista: os controles nunca competem com o slide.

## Tecnologia

React + Vite + TypeScript + Tailwind, sem backend. Componentes sugeridos: `Presentation`, `SlideStage`, `ControlsBar`, `TableOfContents`, `SlideGrid`, `PresenterView` (rota `/apresentador`). Estado do slide atual num hook `usePresentation` com a navegação e a sincronização com a URL.

## Critérios de aceite

- Os 290 slides aparecem na ordem certa, idênticos às imagens do repositório.
- Nenhum slide é cortado, esticado ou distorcido em nenhum tamanho de tela.
- Teclado, passador de slides, clique, deslizar, sumário, grade, tela cheia e link direto funcionam.
- Todo clique no slide avança exatamente um slide, inclusive cliques rápidos e no lado esquerdo.
- A troca entre slides vizinhos não deixa tela em branco.

---

## Como o Lovable acessa os arquivos

O repositório `juniorfuga/workshopmel` é **público**, então os links `raw.githubusercontent.com` do prompt funcionam como estão. Se um dia ele voltar a ser privado, copie a pasta `apresentacao/` para `public/apresentacao/` do projeto do Lovable e troque o `BASE_URL` por `/apresentacao/`.

## Referência pronta

O arquivo `apresentacao/index.html` deste repositório já é uma versão funcionando de tudo isso, e o `apresentacao/apresentador.html` é o modo apresentador, em HTML, CSS e JavaScript puros. Abra com dois cliques para ver, ou peça ao Lovable para seguir o comportamento desse arquivo.
