import { ativarConexoes } from './conexoes.js';
import { montarProgresso } from './progresso.js';

const chave = 'engcomp:progresso:grade-antiga';
const grade = document.querySelector('#grade');
const aviso = document.querySelector('#situacao');

const nomesEstado = {
  disponivel: 'Disponível',
  bloqueada: 'Bloqueada',
  cursando: 'Cursando',
  concluida: 'Concluída'
};

function lerIds(ids) {
  if (!Array.isArray(ids)) return new Set();
  return new Set(ids.map(id => id === 'calculo-numerico' ? 'calculo-numerico-basico' : id));
}

function lerMarcacoes() {
  try {
    const registro = JSON.parse(localStorage.getItem(chave));
    if (registro?.versao === 1) {
      return {
        concluidas: lerIds(registro.concluidas),
        cursando: lerIds(registro.cursando)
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
  const atualizarProgresso = montarProgresso(disciplinas, concluidas);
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
    for (const { disciplina, cartao, rotulo } of cartoes.values()) {
      if (disciplina.opcaoOptativa) continue;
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
        + requisitosPendentes(disciplina).map(id => cartoes.get(id)?.disciplina.nome ?? id).join(', ') + '.';
      return;
    }

    let mensagem;
    if (atual === 'concluida') {
      concluidas.delete(id);
      cursando.delete(id);
      mensagem = nome + ' · Marcações atualizadas.';
    } else if (atual === 'cursando') {
      const dependentesBloqueadas = cartoes.get(id).dependentes
        .filter(({ disciplina }) => !disciplina.opcaoOptativa && estado(disciplina) === 'bloqueada');
      cursando.delete(id);
      concluidas.add(id);
      const liberadas = dependentesBloqueadas
        .filter(({ disciplina }) => estado(disciplina) === 'disponivel')
        .map(({ disciplina }) => disciplina.nome);
      mensagem = nome + ' · Concluída.'
        + (liberadas.length ? ' Liberou: ' + liberadas.join(', ') + '.' : '');
    } else {
      cursando.add(id);
      mensagem = nome + ' · Cursando.';
    }

    atualizarCartoes();
    atualizarProgresso();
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
      const detalhes = criar('span', '', 'detalhes');
      const rotulo = criar('span', opcao ? 'Opção de optativa' : '', 'estado');
      detalhes.append(rotulo, criar('span', disciplina.cargaHoraria + ' h', 'horas'));
      cartao.append(criar('span', disciplina.nome, 'nome'), detalhes);
      periodo.append(cartao);

      if (!opcao) {
        cartao.type = 'button';
      }
      cartoes.set(disciplina.id, { disciplina, cartao, rotulo, requisitos: [], dependentes: [] });
    });
    grade.append(periodo);
  }

  for (const item of cartoes.values()) {
    for (const id of item.disciplina.preRequisitos) {
      const requisito = cartoes.get(id);
      if (!requisito) continue;
      item.requisitos.push(requisito);
      requisito.dependentes.push(item);
    }
  }

  const consultarConexoes = ativarConexoes(grade, cartoes, aviso);
  for (const item of cartoes.values()) {
    if (item.disciplina.opcaoOptativa) continue;
    item.cartao.addEventListener('click', () => {
      if (!consultarConexoes(item)) marcar(item.disciplina);
    });
  }
  atualizarCartoes();
  atualizarProgresso();
}

try {
  const resposta = await fetch('./dados/grade-antiga.json');
  if (!resposta.ok) throw new Error('Fluxograma indisponível');
  const dados = await resposta.json();
  if (dados.disciplinas.length) {
    montarFluxograma(dados.disciplinas);
    aviso.textContent = '';
  } else {
    aviso.textContent = 'Nenhuma disciplina encontrada nesta grade.';
  }
} catch {
  aviso.textContent = 'Não foi possível carregar o fluxograma. Abra o projeto pelo servidor local indicado no README.';
}
