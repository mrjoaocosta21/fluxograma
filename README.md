# Fluxograma de Engenharia de Computação · UEMA

Guia interativo da grade antiga, baseado em **Fluxograma EngCompUEMA.pdf**. Preserva a ordem das disciplinas, as cargas horárias e os pré-requisitos indicados pelas setas do PDF. Em telas de computador, os dez períodos aparecem lado a lado com rolagem horizontal quando necessário. Em telas intermediárias, os períodos se distribuem em duas ou três colunas. No celular, aparecem um abaixo do outro.

## Como usar

| Rótulo | Situação |
| --- | --- |
| Disponível | Pode ser marcada como cursando |
| Bloqueada | Depende da conclusão dos pré-requisitos |
| Cursando | Marcada como em andamento |
| Concluída | Marcada como finalizada |

Com **Ver conexões** desligado, clique uma vez para marcar **Cursando**, uma segunda vez para marcar **Concluída** e uma terceira vez para tirar a marcação. Ao concluir, o aviso indica quais dependentes acabaram de ficar disponíveis. Tocar em uma disciplina bloqueada mostra o que falta concluir.

Ative **Ver conexões** e selecione uma disciplina para consultar os vínculos diretos. A seta roxa tracejada sai do pré-requisito e chega à disciplina selecionada. A seta verde sai da selecionada e aponta para uma dependente, que ainda pode ter outros requisitos. No celular e no tablet, a consulta aparece junto ao cartão, com setas e nomes. Selecione um nome na lista para consultar as conexões daquela disciplina.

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
- `css/style.css` define o layout responsivo e os indicadores de estado.
- `js/app.js` contém a interação e o armazenamento.
- `js/conexoes.js` exibe os vínculos diretos na grade e na lista navegável.
- `dados/grade-antiga.json` contém a transcrição curricular. Os itens em `preRequisitos` usam IDs de outras disciplinas.
