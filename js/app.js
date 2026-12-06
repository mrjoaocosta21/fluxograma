const chave = 'engcomp:progresso:grade-antiga';
const fluxograma = document.querySelector('#fluxograma');
const aviso = document.querySelector('#situacao');

const nomesEstado = {
  disponivel: 'Disponível',
  bloqueada: 'Bloqueada',
  cursando: 'Cursando',
  concluida: 'Concluída'
};

function lerMarcacoes() {
  try {
    const registro = JSON.parse(localStorage.getItem(chave));
    if (registro?.versao === 1) {
      return {
        concluidas: new Set(Array.isArray(registro.concluidas) ? registro.concluidas : []),
        cursando: new Set(Array.isArray(registro.cursando) ? registro.cursando : [])
      };
    }
  } catch {
    // A interface continua funcionando durante a sessão.
  }
  return { concluidas: new Set(), cursando: new Set() };
}

function criar(tag, texto, classe) {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  if (classe) elemento.className = classe;
  return elemento;
}

function montarFluxograma(disciplinas) {
  const { concluidas, cursando } = lerMarcacoes();
  const nomes = new Map(disciplinas.map(d => [d.id, d.nome]));
  const cartoes = new Map();

  function requisitosPendentes(disciplina) {
    return disciplina.preRequisitos.filter(id => !concluidas.has(id));
  }

  function estado(disciplina) {
    if (concluidas.has(disciplina.id)) return 'concluida';
    if (cursando.has(disciplina.id)) return 'cursando';
    return requisitosPendentes(disciplina).length ? 'bloqueada' : 'disponivel';
  }

  function atualizarCartoes() {
    for (const [disciplina, { cartao, rotulo }] of cartoes) {
      const atual = estado(disciplina);
      cartao.className = 'cartao ' + atual;
      rotulo.textContent = nomesEstado[atual];
    }
  }

  function marcar(disciplina) {
    const { id, nome } = disciplina;
    const atual = estado(disciplina);
    if (atual === 'bloqueada') {
      aviso.textContent = 'Para liberar ' + nome + ', conclua: '
        + requisitosPendentes(disciplina).map(id => nomes.get(id)).join(', ') + '.';
      return;
    }

    let mensagem;
    if (atual === 'concluida') {
      concluidas.delete(id);
      cursando.delete(id);
      mensagem = nome + ' · Marcações atualizadas.';
    } else if (atual === 'cursando') {
      const dependentesBloqueadas = [...cartoes.keys()].filter(d =>
        d.preRequisitos.includes(id) && estado(d) === 'bloqueada'
      );
      cursando.delete(id);
      concluidas.add(id);
      const liberadas = dependentesBloqueadas.filter(d => estado(d) === 'disponivel');
      mensagem = nome + ' · Concluída.'
        + (liberadas.length ? ' Liberou: ' + liberadas.map(d => d.nome).join(', ') + '.' : '');
    } else {
      cursando.add(id);
      mensagem = nome + ' · Cursando.';
    }

    atualizarCartoes();
    try {
      localStorage.setItem(chave, JSON.stringify({
        versao: 1,
        concluidas: [...concluidas],
        cursando: [...cursando]
      }));
    } catch {
      mensagem += ' Marcação guardada apenas nesta sessão.';
    }
    aviso.textContent = mensagem;
  }

  for (let numero = 1; numero <= 10; numero++) {
    const periodo = criar('section', '', 'periodo');
    periodo.append(criar('h2', numero + 'º período'));
    const componentes = disciplinas.filter(d => d.periodo === numero);
    componentes.forEach((disciplina, indice) => {
      const opcao = disciplina.opcaoOptativa;
      const cartao = criar(opcao ? 'div' : 'button', '', opcao ? 'cartao opcao' : 'cartao');
      cartao.style.setProperty('--linha', disciplina.linha ?? indice + 2);
      const conteudo = criar('span', '', 'conteudo');
      const rotulo = criar('span', opcao ? 'Opção de optativa' : '', 'estado');
      conteudo.append(criar('span', disciplina.nome, 'nome'), rotulo);
      cartao.append(criar('span', disciplina.cargaHoraria + ' h', 'horas'), conteudo);
      periodo.append(cartao);

      if (!opcao) {
        cartao.type = 'button';
        cartao.addEventListener('click', () => marcar(disciplina));
        cartoes.set(disciplina, { cartao, rotulo });
      }
    });
    fluxograma.append(periodo);
  }
  atualizarCartoes();
  aviso.textContent = 'Veja em branco as disciplinas disponíveis pelos pré-requisitos.';
}

try {
  const resposta = await fetch('./dados/grade-antiga.json');
  if (!resposta.ok) throw new Error('Fluxograma indisponível');
  const grade = await resposta.json();
  montarFluxograma(grade.disciplinas);
} catch {
  aviso.textContent = 'Não foi possível carregar o fluxograma. Abra o projeto pelo servidor local indicado no README.';
}
