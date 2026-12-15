(() => {
  const chave = 'engcomp:tema';
  const sistema = matchMedia('(prefers-color-scheme: dark)');
  const pagina = document.documentElement;
  let preferencia;

  try {
    const salva = localStorage.getItem(chave);
    if (salva === 'claro' || salva === 'escuro') preferencia = salva;
  } catch {
    // Sem armazenamento, o tema inicial segue o sistema.
  }

  function aplicarTema(botao) {
    const tema = preferencia ?? (sistema.matches ? 'escuro' : 'claro');
    pagina.dataset.tema = tema;
    botao?.setAttribute('aria-pressed', String(tema === 'escuro'));
  }

  aplicarTema();

  document.addEventListener('DOMContentLoaded', () => {
    const botao = document.querySelector('#modo-escuro');
    aplicarTema(botao);
    botao.hidden = false;

    botao.addEventListener('click', () => {
      preferencia = pagina.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      aplicarTema(botao);

      try {
        localStorage.setItem(chave, preferencia);
      } catch {
        // A preferência continua aplicada durante a sessão.
      }
    });

    sistema.addEventListener('change', () => aplicarTema(botao));
  });
})();
