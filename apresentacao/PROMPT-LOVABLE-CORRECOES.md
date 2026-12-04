# Prompt de correção para o Lovable: tela inteira e anotações editáveis

> Cole no chat do projeto do Lovable que já existe (metodoempresalucrativa.com.br) tudo o que está entre as linhas `---`.
> Ele corrige dois problemas: o slide não ocupa a tela toda e as anotações do apresentador não podem ser editadas.

---

Preciso de duas correções na apresentação. Não mude mais nada: nem a ordem, nem as imagens dos slides, nem as outras funções.

## 1. O slide precisa cobrir a tela inteira (monitor grande e TV de 55")

Hoje, em tela cheia, sobra uma faixa preta nos 4 lados do slide. O slide tem margem, borda ou sombra em volta. Quero o slide encostado nas 4 bordas da tela.

- O palco da apresentação é `position: fixed; inset: 0; background: #000;`, sem padding, sem margin, sem borda, sem cantos arredondados e sem sombra. Use Tailwind `fixed inset-0 bg-black p-0 m-0`.
- A imagem do slide ocupa todo o palco: `width: 100vw; height: 100vh; object-fit: contain;`. Não deixe nenhum container com `max-width`, `padding`, `rounded-*`, `shadow-*`, `border` ou `aspect-ratio` menor que a tela em volta dela.
- Os slides são 16:9. Num monitor ou TV 16:9 (1920×1080, 4K, TV de 55"), em tela cheia, o retângulo da imagem tem que ser **exatamente do tamanho da tela**, sem nenhum pixel de faixa preta. Confira com `img.getBoundingClientRect()` numa tela 1920×1080: precisa dar 1920×1080.
- A barra de controles, a barra de progresso e as setas ficam **por cima** do slide (`position: fixed`, flutuando). Elas não podem ocupar espaço nem empurrar o slide.
- Só em telas de outra proporção (ex.: notebook 16:10) pode sobrar faixa. Para esses casos, crie a tecla **Z** "Preencher tela": troca para `object-fit: cover` (cobre tudo, cortando uma faixa mínima da borda). Guarde a escolha no `localStorage`. O padrão continua sendo `contain`.
- No modo apresentador, nada muda: o slide atual continua dentro do painel.

## 2. Anotações do apresentador: editar, incluir texto e salvar

Hoje o campo "Anotações" do modo apresentador (`?presenter=1`) aparece vazio e não deixa escrever. Quero:

- O campo "Anotações" vira um `<textarea>` editável, com o título "Anotações do slide N". O placeholder é "Escreva aqui suas anotações para este slide. Elas são salvas sozinhas.".
- Cada slide tem a sua anotação, pela chave do número do slide (1 a 290). Ao trocar de slide, o campo mostra a anotação daquele slide.
- **Salvamento automático**: salva 600 ms depois de parar de digitar, ao sair do campo, ao trocar de slide e ao fechar a janela. Mostre um aviso discreto "✓ Salvo", que some sozinho. Se der erro, mostre "⚠ Não foi possível salvar".
- **Onde salvar**: no banco do Lovable Cloud, para as anotações não se perderem e aparecerem em qualquer computador.
  - Tabela `presenter_notes`, com as colunas `slide_number int primary key`, `content text not null default ''` e `updated_at timestamptz default now()`.
  - Ligue o RLS: só usuário autenticado pode ler, inserir e atualizar. Visitante anônimo não lê nem escreve. As anotações são privadas do apresentador.
  - Grave com upsert por `slide_number`. Também guarde uma cópia no `localStorage`, para funcionar sem internet, e sincronize quando a conexão voltar.
- **Login só para o modo apresentador**: ao abrir `?presenter=1` sem estar logado, mostre uma tela de login (e-mail e senha, Lovable Cloud Auth). A apresentação normal (o projetor) continua pública, sem login. Desative o cadastro público: só a conta do dono entra.
- Enquanto o cursor está no campo de anotação, as teclas (setas, espaço, Enter, Backspace, B, P etc.) **escrevem na anotação e não trocam de slide**. Esc sai do campo e devolve as teclas para a navegação.
- Abaixo do campo, deixe um bloco recolhível "Texto que está no slide", com o campo `texto` do `slides.json`, só para consulta, sem edição.
- Botões **Exportar** (baixa um `.json` com todas as anotações) e **Importar** (carrega esse arquivo, pedindo confirmação), para backup.

## Critérios de aceite

- Numa TV ou monitor 16:9 em tela cheia, o slide cobre 100% da tela, sem faixa preta em nenhum lado.
- No modo apresentador, escrevo uma anotação, troco de slide, volto, recarrego a página e a anotação continua lá. Ela também aparece se eu abrir em outro computador logado com a mesma conta.
- Digitar na anotação nunca troca de slide.

---

## Referência

O repositório tem uma versão de referência que já funciona assim, sem banco: [`apresentacao/index.html`](index.html) para o palco em tela inteira e tecla Z, e [`apresentacao/apresentador.html`](apresentador.html) para as anotações editáveis. Ali as anotações ficam salvas no navegador, com Exportar e Importar.
