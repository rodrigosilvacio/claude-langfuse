# Governança de IA começa pela evidência: o papel da Langfuse {#governanca-ia}

Não dá para governar o que não se enxerga. A Langfuse transforma cada execução de IA em **evidência auditável**: o que entrou, o que saiu, qual prompt rodou, quanto custou e com que qualidade.

- Políticas de IA só valem quando cada resposta pode ser rastreada até o prompt, o modelo e o dado usados.
- Regulações como o AI Act europeu já exigem registro automático de eventos em sistemas de alto risco.[](source:aiact)
- A LGPD garante revisão de decisões automatizadas, e revisar exige histórico.[](source:lgpd)
- A Langfuse tem núcleo open source e pode rodar na própria infraestrutura, o que ajuda quando o dado não pode sair de casa.[](source:repo)

@answer scope="Aplicações com LLM e agentes em produção · visão executiva · dezembro de 2026"
@meta locale=pt-BR style=editorial
@source aiact title="Regulamento (UE) 2024/1689, AI Act: artigo 12, manutenção de registros" url=https://eur-lex.europa.eu/eli/reg/2024/1689/oj
@source lgpd title="Lei 13.709/2018 (LGPD): artigo 20, revisão de decisões automatizadas" url=https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
@source repo title="Langfuse no GitHub: código e licença" url=https://github.com/langfuse/langfuse
@source docs title="Documentação oficial da Langfuse" url=https://langfuse.com/docs

## Como a governança vira rotina? {#ciclo}

@workflow id=ciclo-governanca title="Ciclo de governança com a Langfuse"
| role backend | Prática de governança |
| role external | Gatilho |
| lane registrar | Registrar |
| lane controlar | Controlar |
| lane medir | Medir |
| lane decidir | Decidir |
| uso | IA em produção | external | registrar |
| trace | Registrar cada execução | backend | registrar |
| prompt | Versionar prompts | backend | controlar |
| avaliar | Medir qualidade | backend | medir |
| decidir | Decidir com dados | backend | decidir |
| uso > trace | |
| trace > prompt | |
| prompt > avaliar | |
| avaliar > decidir | | emphasis |

@steps id=ciclo-passos
| s1 | Registrar cada execução | Traces guardam entrada, saída, etapas, tempo, custo e erros, agrupados por sessão e usuário.[](source:docs) | ciclo-governanca | trace |
| s2 | Versionar prompts | O prompt sai do código e ganha versão, rótulo e histórico. Cada resposta aponta a versão que a gerou. | ciclo-governanca | prompt |
| s3 | Medir qualidade | Scores de usuários, de avaliadores automáticos e de revisão humana entram no mesmo trace. | ciclo-governanca | avaliar |
| s4 | Decidir com dados | Dashboards de custo, latência e qualidade por versão mostram o que promover e o que reverter. | ciclo-governanca | decidir |

## Que pergunta de governança cada recurso responde? {#perguntas}

| Pergunta do conselho ou da auditoria | Recurso da Langfuse |
| --- | --- |
| O que a IA respondeu para este cliente, e por quê? | Traces e sessões |
| Quem mudou o comportamento do agente, e quando? | Prompt Management com versões e rótulos |
| A qualidade caiu depois da última mudança? | Scores, datasets e experimentos |
| Quanto custa cada caso de uso? | Custo e tokens por trace, usuário e versão |
| Dado pessoal está vazando para os registros? | Máscara de dados antes do envio |
| Uma pessoa revisou os casos sensíveis? | Filas de anotação com revisão humana |

## O que muda na prática? {#antes-depois}

| Situação | Sem observabilidade | Com Langfuse |
| --- | --- | --- |
| Reclamação de cliente | Ninguém sabe o que foi respondido {bad:Sem rastro} | O trace mostra entrada, contexto e resposta {good:Auditável} |
| Mudança de prompt | Vai direto para produção no código | Versão rotulada, com volta rápida {good:Reversível} |
| Custo do mês | Descoberto na fatura {caution:Tarde} | Visto por caso de uso, todo dia |
| Qualidade | Percepção e anedotas | Score por versão e por dataset {good:Medido} |

## O que a Langfuse não resolve sozinha? {#limites}

@callout level=warning title="Ferramenta não é política"
A Langfuse registra e mede. Quem define o que é aceitável, quem aprova mudanças e quando um humano precisa revisar continua sendo a organização.
O provedor do modelo ainda recebe o texto enviado. A máscara protege os registros, não a chamada ao modelo: trate isso no contrato e na arquitetura.
Registrar tudo também gera um novo ativo sensível. Defina retenção, acesso e ambiente de hospedagem antes de escalar.

## Por onde começar em 30 dias? {#checklist}

- [ ] Escolher um caso de uso em produção e instrumentar 100% das execuções com traces.
- [ ] Ligar a máscara de dados pessoais antes do primeiro envio.
- [ ] Tirar o prompt principal do código e publicar a versão com rótulo de produção.
- [ ] Coletar feedback do usuário como score em cada resposta.
- [ ] Montar um dataset com 20 perguntas reais e rodar o primeiro experimento.
- [ ] Definir dono, retenção e quem acessa os registros.
- [ ] Levar um painel de custo e qualidade para o comitê de IA.
