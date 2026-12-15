const namespaceSvg = 'http://www.w3.org/2000/svg';

function percorrer(inicio, sentido) {
  const visitados = new Set([inicio]);
  const fila = [inicio];
  const arestas = [];
  const porRequisitos = sentido === 'requisitos';

  for (const atual of fila) {
    for (const vizinho of atual[sentido]) {
      arestas.push(porRequisitos ? [vizinho, atual] : [atual, vizinho]);
      if (visitados.has(vizinho)) continue;
      visitados.add(vizinho);
      fila.push(vizinho);
    }
  }

  return { itens: fila.slice(1), arestas };
}

function caminhoEntre(origem, destino, grade, espacoHorizontal, espacoVertical) {
  const a = origem.cartao.getBoundingClientRect();
  const b = destino.cartao.getBoundingClientRect();
  const paraDireita = a.left < b.left;
  const sentido = paraDireita ? 1 : -1;
  const x1 = (paraDireita ? a.right : a.left) - grade.left;
  const x2 = (paraDireita ? b.left : b.right) - grade.left;
  const y1 = a.top + a.height / 2 - grade.top;
  const y2 = b.top + b.height / 2 - grade.top;
  const corredorSaida = x1 + sentido * espacoHorizontal / 3;

  if (a.left === b.left) {
    const x = a.right - grade.left;
    const corredor = x + espacoHorizontal / 2;
    return `M ${x} ${y1} H ${corredor} V ${y2} H ${x}`;
  }

  if (Math.abs(origem.disciplina.periodo - destino.disciplina.periodo) === 1) {
    return `M ${x1} ${y1} H ${corredorSaida} V ${y2} H ${x2}`;
  }

  const corredorChegada = x2 - sentido * espacoHorizontal / 3;
  const y = a.bottom - grade.top + espacoVertical / 2;
  return `M ${x1} ${y1} H ${corredorSaida} V ${y} H ${corredorChegada} V ${y2} H ${x2}`;
}

function criarTraco(caminho, classe) {
  const traco = document.createElementNS(namespaceSvg, 'path');
  traco.setAttribute('d', caminho);
  traco.setAttribute('class', classe);
  return traco;
}

export function ativarConexoes(grade, cartoes, aviso) {
  const modo = document.querySelector('#modo-conexoes');
  const legenda = document.querySelector('#legenda-conexoes');
  const link = document.querySelector('#link-conexoes');
  const painel = document.querySelector('#conexoes');
  const nome = document.querySelector('#disciplina-conexoes');
  const requisitos = document.querySelector('#lista-requisitos');
  const dependentes = document.querySelector('#lista-dependentes');
  const trajetos = document.querySelector('#trajetos');
  const escritorio = matchMedia('(min-width: 64rem)');
  const botoes = [...cartoes.values()].filter(({ disciplina }) => !disciplina.opcaoOptativa);
  let ativo = false;
  let selecao;

  function desenhar() {
    if (!selecao || !escritorio.matches) {
      trajetos.replaceChildren();
      return;
    }

    const { columnGap, rowGap } = getComputedStyle(grade);
    const limites = grade.getBoundingClientRect();
    const grupos = [
      [selecao.requisitos.arestas, 'traco-requisito'],
      [selecao.dependentes.arestas, 'traco-dependente']
    ];
    const tracos = [];

    for (const [arestas, classe] of grupos) {
      for (const [origem, destino] of arestas) {
        const caminho = caminhoEntre(origem, destino, limites, parseFloat(columnGap), parseFloat(rowGap));
        tracos.push(criarTraco(caminho, 'contorno-traco'), criarTraco(caminho, classe));
      }
    }
    trajetos.replaceChildren(...tracos);
  }

  function posicionarPainel() {
    if (!selecao) return;
    if (escritorio.matches) grade.parentElement.after(painel);
    else selecao.item.cartao.after(painel);
  }

  function preencherLista(lista, itens, diretas, mensagemVazia) {
    lista.replaceChildren();

    for (const item of itens) {
      const linha = document.createElement('li');
      const tipo = diretas.includes(item) ? 'direta' : 'indireta';
      const rotulo = item.disciplina.nome + ' · ' + item.disciplina.periodo + 'º período · ' + tipo;
      if (item.disciplina.opcaoOptativa) {
        linha.textContent = rotulo;
      } else {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.textContent = rotulo;
        botao.addEventListener('click', () => {
          selecionar(item);
          item.cartao.focus({ preventScroll: true });
          item.cartao.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
        linha.append(botao);
      }
      lista.append(linha);
    }

    if (!itens.length) {
      const linha = document.createElement('li');
      linha.textContent = mensagemVazia;
      lista.append(linha);
    }
    lista.parentElement.classList.toggle('tem-conexoes', itens.length > 0);
  }

  function limparSelecao() {
    if (!selecao) return;
    selecao.item.cartao.classList.remove('conexao-selecionada');
    selecao.item.cartao.setAttribute('aria-pressed', 'false');
    for (const { cartao } of selecao.requisitos.itens) cartao.classList.remove('conexao-requisito');
    for (const { cartao } of selecao.dependentes.itens) cartao.classList.remove('conexao-dependente');
    selecao = undefined;
    painel.hidden = true;
    link.hidden = true;
    trajetos.replaceChildren();
  }

  function selecionar(item) {
    if (selecao?.item === item) return true;
    limparSelecao();
    selecao = { item, requisitos: percorrer(item, 'requisitos'), dependentes: percorrer(item, 'dependentes') };
    const anteriores = selecao.requisitos.itens;
    const posteriores = selecao.dependentes.itens;
    item.cartao.classList.add('conexao-selecionada');
    item.cartao.setAttribute('aria-pressed', 'true');
    for (const { cartao } of anteriores) cartao.classList.add('conexao-requisito');
    for (const { cartao } of posteriores) cartao.classList.add('conexao-dependente');
    nome.textContent = item.disciplina.nome;
    preencherLista(requisitos, anteriores, item.requisitos, 'Sem pré-requisitos.');
    preencherLista(dependentes, posteriores, item.dependentes, 'Nenhuma disciplina dependente.');
    posicionarPainel();
    painel.hidden = false;
    link.hidden = false;
    aviso.textContent = item.disciplina.nome + ' · Pré-requisitos: ' + anteriores.length
      + ' · Dependentes: ' + posteriores.length + '.';
    desenhar();
    return true;
  }

  modo.addEventListener('click', () => {
    ativo = !ativo;
    limparSelecao();
    modo.setAttribute('aria-pressed', String(ativo));
    legenda.hidden = !ativo;
    for (const { cartao } of botoes) {
      if (ativo) cartao.setAttribute('aria-pressed', 'false');
      else cartao.removeAttribute('aria-pressed');
    }
    aviso.textContent = ativo
      ? 'Selecione uma disciplina para ver suas conexões.'
      : 'Selecione uma disciplina para marcar o progresso.';
  });

  escritorio.addEventListener('change', () => {
    posicionarPainel();
    desenhar();
  });
  new ResizeObserver(desenhar).observe(grade);
  document.querySelector('#acoes').hidden = false;

  return item => ativo && selecionar(item);
}
