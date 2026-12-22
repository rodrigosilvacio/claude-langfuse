# Diagramas de arquitetura

Gerados com o [Archify](https://github.com/tt-a1i/archify) 3.4.0 (Apache-2.0) a partir do commit `5287aa2`.

| Arquivo fonte | Tipo | O que mostra | Publicado em |
|---|---|---|---|
| `visao-geral.architecture.json` | Arquitetura | Componentes e conexões | `/arquitetura/visao-geral.html` |
| `turno-de-chat.sequence.json` | Sequência | Um turno de chat em ordem | `/arquitetura/turno-de-chat.html` |
| `dados-lgpd.dataflow.json` | Fluxo de dados | Onde o dado é mascarado | `/arquitetura/dados-lgpd.html` |

Cada componente e cada seta citam arquivo e linha (`sources` e `citations`), fixados em `meta.repository.revision`.

## Como atualizar

1. Edite o JSON (ou peça ao agente: "atualize o diagrama de arquitetura com a nova rota X").
2. Atualize `meta.repository.revision` para um commit já publicado no GitHub e confira as linhas citadas.
3. Rode a validação e a geração (de uma pasta temporária, para os recibos não irem para `public/`):

```bash
export ARCHIFY_UPDATE_CHECK_DISABLED=1
node <archify>/bin/archify.mjs finalize architecture visao-geral.architecture.json visao-geral.html --repo-root <repo> --quality showcase --json
node <archify>/bin/export-svg.mjs visao-geral.html visao-geral.svg dark
```

4. Copie o `.html` para `public/arquitetura/` e o `.svg` para esta pasta.

`ARCHIFY_UPDATE_CHECK_DISABLED=1` desliga a consulta de versão ao `archify.si`.
