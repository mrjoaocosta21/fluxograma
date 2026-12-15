const formatarNumero = new Intl.NumberFormat('pt-BR');
const formatarPercentual = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1
});

function somarComponentes(componentes) {
  let creditos = 0;
  let horas = 0;

  for (const disciplina of componentes) {
    creditos += disciplina.creditos ?? 0;
    horas += disciplina.cargaHoraria;
  }

  return { creditos, horas };
}

export function montarProgresso(disciplinas, concluidas) {
  const painel = document.querySelector('#progresso');
  const componentes = disciplinas.filter(disciplina => !disciplina.opcaoOptativa);
  const totais = somarComponentes(componentes);
  const medidas = [...painel.querySelectorAll('[data-medida]')].map(campo => {
    const { medida, unidade } = campo.dataset;
    const total = totais[medida];
    const barra = campo.querySelector('progress');
    campo.hidden = total === 0;
    if (total > 0) barra.max = total;

    return {
      medida,
      unidade,
      total,
      barra,
      percentual: campo.querySelector('.percentual'),
      quantidade: campo.querySelector('.quantidade')
    };
  });

  return function atualizarProgresso() {
    const finalizados = somarComponentes(componentes.filter(disciplina => concluidas.has(disciplina.id)));

    for (const { medida, unidade, total, barra, percentual, quantidade } of medidas) {
      if (total === 0) continue;
      const valor = finalizados[medida];
      const textoPercentual = formatarPercentual.format(valor / total);
      const textoQuantidade = formatarNumero.format(valor) + ' de ' + formatarNumero.format(total) + ' ' + unidade;
      barra.value = valor;
      barra.setAttribute('aria-valuetext', textoQuantidade + ' (' + textoPercentual + ')');
      percentual.textContent = textoPercentual;
      quantidade.textContent = textoQuantidade;
    }

    painel.hidden = medidas.every(({ total }) => total === 0);
  };
}
