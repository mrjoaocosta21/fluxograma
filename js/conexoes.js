const namespaceSvg = 'http://www.w3.org/2000/svg';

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

  const corredorChegada = x2 - sentido * espacoHorizontal * 2 / 3;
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
  let selecionada;

  function desenhar() {
    trajetos.replaceChildren();
    if (!selecionada || !escritorio.matches) return;

    const { columnGap, rowGap } = getComputedStyle(grade);
    const limites = grade.getBoundingClientRect();
    const arestas = [
      ...selecionada.requisitos.map(item => [item, selecionada, 'traco-requisito']),
      ...selecionada.dependentes.map(item => [selecionada, item, 'traco-dependente'])
    ];
    const contornos = [];
    const linhas = [];

    for (const [origem, destino, classe] of arestas) {
      const caminho = caminhoEntre(origem, destino, limites, parseFloat(columnGap), parseFloat(rowGap));
      contornos.push(criarTraco(caminho, 'contorno-traco'));
      linhas.push(criarTraco(caminho, classe));
    }
    trajetos.replaceChildren(...contornos, ...linhas);
  }

  function posicionarPainel() {
    if (!selecionada) return;
    if (escritorio.matches) grade.parentElement.after(painel);
    else selecionada.cartao.after(painel);
  }

  function preencherLista(lista, itens, mensagemVazia) {
    lista.replaceChildren();

    for (const item of itens) {
      const linha = document.createElement('li');
      const rotulo = item.disciplina.nome + ' · ' + item.disciplina.periodo + 'º período';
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
    if (!selecionada) return;
    selecionada.cartao.classList.remove('conexao-selecionada');
    selecionada.cartao.setAttribute('aria-pressed', 'false');
    for (const { cartao } of selecionada.requisitos) cartao.classList.remove('conexao-requisito');
    for (const { cartao } of selecionada.dependentes) cartao.classList.remove('conexao-dependente');
    selecionada = undefined;
    painel.hidden = true;
    link.hidden = true;
    trajetos.replaceChildren();
  }

  function selecionar(item) {
    if (selecionada === item) return true;
    limparSelecao();
    selecionada = item;
    item.cartao.classList.add('conexao-selecionada');
    item.cartao.setAttribute('aria-pressed', 'true');
    for (const { cartao } of item.requisitos) cartao.classList.add('conexao-requisito');
    for (const { cartao } of item.dependentes) cartao.classList.add('conexao-dependente');
    nome.textContent = item.disciplina.nome;
    preencherLista(requisitos, item.requisitos, 'Sem pré-requisitos diretos.');
    preencherLista(dependentes, item.dependentes, 'Nenhuma disciplina dependente direta.');
    posicionarPainel();
    painel.hidden = false;
    link.hidden = false;
    aviso.textContent = item.disciplina.nome + ' · Pré-requisitos: ' + item.requisitos.length
      + ' · Dependentes: ' + item.dependentes.length + '.';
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
