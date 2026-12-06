# Fluxograma de Engenharia de Computação · UEMA

Guia interativo da grade antiga, baseado em **Fluxograma EngCompUEMA.pdf**. Preserva as dez colunas por período, a ordem das disciplinas, as cargas horárias e os pré-requisitos indicados pelas setas do PDF. No celular, os períodos aparecem um abaixo do outro.

## Como usar

| Cor | Situação |
| --- | --- |
| Branca | Disponível pelos pré-requisitos |
| Cinza | Bloqueada até concluir os pré-requisitos |
| Amarela | Cursando |
| Verde | Concluída |

Clique uma vez para marcar **Cursando**, uma segunda vez para marcar **Concluída** e uma terceira vez para tirar a marcação. Ao concluir, o aviso indica quais dependentes acabaram de ficar disponíveis. Tocar em uma disciplina bloqueada mostra o que falta concluir.

Ao tirar uma conclusão, o fluxograma recalcula os bloqueios e preserva as marcações das outras disciplinas. As opções de optativas aparecem nos períodos do PDF. Registre a conclusão nas vagas **Optativa I** e **Optativa II**.

O navegador guarda as marcações localmente, incluindo as conclusões da versão anterior quando o projeto é aberto no mesmo endereço e porta. A disponibilidade indica o cumprimento dos pré-requisitos. A UEMA informa a oferta e confirma a matrícula.

## Executar no VS Code

Extraia o ZIP, abra a pasta `fluxograma-engcomp-uema` e execute no terminal:

```bash
python -m http.server 8000
```

No Windows, se necessário, use `py -m http.server 8000`. Abra [localhost:8000](http://localhost:8000).

## Arquivos

- `index.html` contém o cabeçalho, a legenda e a área do fluxograma.
- `css/style.css` define o layout e as quatro cores.
- `js/app.js` contém a interação e o armazenamento.
- `dados/grade-antiga.json` contém a transcrição curricular. Os itens em `preRequisitos` usam IDs de outras disciplinas.
