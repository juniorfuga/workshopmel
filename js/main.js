// Menu do celular
const menuBotao = document.querySelector('.menu-botao');
const menu = document.getElementById('menu');

menuBotao.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  menuBotao.setAttribute('aria-expanded', aberto);
});

menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.classList.remove('aberto');
    menuBotao.setAttribute('aria-expanded', 'false');
  });
});

// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Contagem regressiva: a data fica no atributo data-data-evento do index.html
const contador = document.querySelector('.contador');
if (contador && contador.dataset.dataEvento) {
  const dataEvento = new Date(contador.dataset.dataEvento);

  const atualizar = () => {
    const diff = dataEvento - new Date();
    if (Number.isNaN(diff) || diff <= 0) {
      contador.textContent = '';
      return;
    }
    const dias = Math.floor(diff / 86400000);
    const horas = Math.floor((diff % 86400000) / 3600000);
    const minutos = Math.floor((diff % 3600000) / 60000);
    contador.textContent = `Faltam ${dias} dias, ${horas}h e ${minutos}min`;
  };

  atualizar();
  setInterval(atualizar, 30000);
}

// Seções aparecem suavemente ao rolar a página
const elementos = document.querySelectorAll('.secao h2, .cartao, .agenda li, details');
elementos.forEach((el) => el.classList.add('aparecer'));

const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visivel');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

elementos.forEach((el) => observador.observe(el));
