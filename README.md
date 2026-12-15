# Fluxograma de Engenharia de Computação · UEMA

Guia interativo da grade antiga, baseado em **Fluxograma EngCompUEMA.pdf**. Preserva a ordem das disciplinas, as cargas horárias e os pré-requisitos indicados pelas setas do PDF. Em telas de computador, os dez períodos aparecem lado a lado com rolagem horizontal quando necessário. Em telas intermediárias, os períodos se distribuem em duas ou três colunas. No celular, aparecem um abaixo do outro.

## Como usar

Use **Modo escuro** no cabeçalho para alternar o tema. Na primeira visita, o fluxograma segue a preferência do sistema. O navegador guarda o tema escolhido.

| Rótulo | Situação |
| --- | --- |
| Disponível | Pode ser marcada como cursando |
| Bloqueada | Depende da conclusão dos pré-requisitos |
| Cursando | Marcada como em andamento |
| Concluída | Marcada como finalizada |

Com **Ver cadeia de pré-requisitos** desligado, clique uma vez para marcar **Cursando**, uma segunda vez para marcar **Concluída** e uma terceira vez para tirar a marcação. Ao concluir, o aviso indica quais dependentes acabaram de ficar disponíveis. Tocar em uma disciplina bloqueada mostra o que falta concluir.

Ative **Ver cadeia de pré-requisitos** e selecione uma disciplina para realçar todos os seus pré-requisitos e todas as suas dependentes, diretas ou indiretas. No desktop, as setas em laranja-avermelhado apontam do pré-requisito para a dependente em cada etapa da cadeia. A linha tracejada indica a cadeia de pré-requisitos e a contínua, a de dependentes. A lista identifica os vínculos diretos e indiretos. No celular e no tablet, ela aparece junto ao cartão. Selecione um nome na lista para consultar as conexões daquela disciplina.

Ao tirar uma conclusão, o fluxograma recalcula os bloqueios e preserva as marcações das outras disciplinas. As opções de optativas aparecem nos períodos do PDF. Registre a conclusão nas vagas **Optativa I** e **Optativa II**.

O navegador guarda as marcações localmente, incluindo as conclusões da versão anterior quando o projeto é aberto no mesmo endereço e porta. A disponibilidade indica o cumprimento dos pré-requisitos. A UEMA informa a oferta e confirma a matrícula.

O painel **Progresso no curso** calcula dois percentuais a partir dos componentes concluídos. Os totais da grade são 225 créditos e 3.915 horas, conforme a Tabela 6 do PPC. As vagas **Optativa I** e **Optativa II** já entram nessas somas.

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
- `js/conexoes.js` exibe a cadeia de pré-requisitos e dependentes na grade e na lista navegável.
- `js/progresso.js` calcula e exibe o progresso por créditos e por horas.
- `js/tema.js` aplica e guarda a preferência de tema.
- `dados/grade-antiga.json` contém a transcrição curricular. Os itens em `preRequisitos` usam IDs de outras disciplinas.
