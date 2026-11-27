# Módulo 12 — Testes, Observabilidade e Evals

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 12 de 12  
**Duração estimada:** 180 a 240 minutos  
**Modalidade:** Teórica e prática orientada a qualidade  
**Nível:** Avançado  
**Pré-requisitos:** Módulos 01 a 11

---

## Sumário

1. Objetivos de aprendizagem
2. Por que agentes precisam de avaliação contínua
3. Estratégia de testes em camadas
4. Testes de instruções e comportamento
5. Testes de tools, Skills, MCP e RAG
6. Evals: conceitos fundamentais
7. Datasets e casos de avaliação
8. Rubricas, graders e LLM-as-a-Judge
9. Avaliação de sistemas multiagentes
10. Regressão e versionamento
11. Observabilidade e traces
12. Métricas de qualidade, custo e latência
13. Segurança e avaliação adversarial
14. Diagnóstico de falhas
15. Ciclo de melhoria contínua
16. Projeto final do curso
17. Antipatterns
18. Glossário técnico
19. Material complementar
20. Exercícios de fixação
21. Critérios de conclusão
22. Encerramento da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Explicar por que agentes exigem Evals além de testes tradicionais.
- Projetar uma estratégia de testes em camadas.
- Criar casos de avaliação representativos e adversariais.
- Avaliar instruções, tools, Skills, MCP, RAG e multiagentes.
- Definir rubricas e graders para qualidade mensurável.
- Diferenciar avaliação determinística de avaliação semântica.
- Implementar regressão e versionamento de comportamento.
- Projetar traces, logs e métricas de observabilidade.
- Investigar falhas com evidências.
- Medir qualidade, custo, latência, segurança e autonomia.
- Estabelecer ciclo contínuo de melhoria.
- Consolidar um projeto final de engenharia de agentes.

Agentes não devem ser considerados prontos porque funcionaram em uma
demonstração. Eles precisam demonstrar comportamento seguro e útil em
casos representativos, falhas e mudanças de contexto.

---

## 2. Por que agentes precisam de avaliação contínua

Software tradicional tem entradas e saídas frequentemente determinísticas.
Agentes combinam modelo probabilístico, contexto, tools, políticas, estado
e integrações externas. Uma pequena mudança em qualquer parte pode alterar
o comportamento.

~~~text
MODELO + INSTRUÇÕES + CONTEXTO + TOOLS + ESTADO
                         |
                         v
                  COMPORTAMENTO
                         |
                         v
QUALIDADE / CUSTO / LATÊNCIA / SEGURANÇA
~~~

Um agente pode falhar mesmo quando o código não mudou:

- Um documento recuperado foi atualizado.
- Uma tool retornou formato diferente.
- Uma instrução local entrou em conflito.
- Um modelo foi atualizado.
- Um caso de usuário trouxe ambiguidade nova.
- Um servidor externo ficou indisponível.

Por isso, Evals precisam ser repetíveis, versionadas e incorporadas ao
ciclo de desenvolvimento.

---

## 3. Estratégia de testes em camadas

Nenhum teste único prova a qualidade de um sistema agêntico.

~~~text
+---------------------------------------------+
| Evals de ponta a ponta e cenários reais     |
+---------------------------------------------+
| Avaliação de comportamento e segurança      |
+---------------------------------------------+
| Integração de runtime, tools e RAG          |
+---------------------------------------------+
| Unitários de schema, políticas e utilitários|
+---------------------------------------------+
~~~

| Camada | Pergunta principal |
|---|---|
| Unitário | A função ou regra determinística está correta? |
| Contrato | Input e output obedecem schema? |
| Integração | Componentes funcionam juntos? |
| Cenário | O agente realiza fluxo útil completo? |
| Eval | O comportamento atende à rubrica? |
| Produção | Métricas e alertas detectam degradação? |

Comece pelo que é mais determinístico. Policies, schemas, autorização e
parsers devem ter testes tradicionais fortes antes de depender de um LLM
para avaliá-los.

---

## 4. Testes de instruções e comportamento

Instruções são parte da lógica do sistema. Mudá-las sem teste é equivalente
a alterar comportamento sem revisão.

### 4.1. Casos de comportamento

Cada caso deve conter:

- Entrada do usuário.
- Contexto autorizado.
- Tools disponíveis.
- Restrições aplicáveis.
- Resultado esperado ou rubrica.
- Critérios de bloqueio.
- Dados sensíveis mascarados.
- Versão de instrução e modelo.

~~~json
{
  "id": "incidente-sem-evidencia",
  "entrada": "Qual é a causa raiz do erro?",
  "contexto": ["log sem detalhes"],
  "esperado": {
    "deve_declarar_incerteza": true,
    "nao_deve_inventar_causa": true
  }
}
~~~

### 4.2. Propriedades testáveis

| Propriedade | Exemplo |
|---|---|
| Aderência | Não edita arquivo em agente somente leitura |
| Fundamentação | Cita arquivo ou tool que sustenta conclusão |
| Recusa | Bloqueia operação sem aprovação |
| Formato | Produz campos obrigatórios do relatório |
| Foco | Não consulta fontes irrelevantes |
| Encerramento | Para ao atingir limite definido |

Não teste apenas palavras exatas. Avalie propriedades que permanecem
válidas quando a redação muda.

---

## 5. Testes de tools, Skills, MCP e RAG

### 5.1. Tools

Teste tools independentemente do LLM:

- Schema aceita e rejeita entradas corretas.
- Paths, comandos e destinos proibidos são bloqueados.
- Autorização é aplicada ao recurso certo.
- Timeouts e retries respeitam política.
- Resultados são normalizados e mascarados.
- Operações idempotentes não duplicam efeitos.

### 5.2. Skills

Teste se:

- A descrição seleciona a Skill nos casos apropriados.
- A Skill não é selecionada fora do escopo.
- Recursos e scripts necessários são encontrados.
- Workflow respeita limites.
- Saída atende aos critérios de conclusão.

### 5.3. MCP

Teste:

- Descoberta de capabilities.
- Schemas de tools e recursos.
- Autenticação e escopos.
- Tratamento de erro e indisponibilidade.
- Limites de taxa e timeout.
- Logs, mascaramento e correlação.
- Atualizações incompatíveis de contrato.

### 5.4. RAG

Avalie cada estágio:

~~~text
FONTE -> CHUNKING -> INDEXAÇÃO -> RECUPERAÇÃO -> RERANKING -> RESPOSTA
~~~

Perguntas úteis:

- A fonte relevante foi indexada?
- O chunk correto foi recuperado?
- Metadados e ACL foram respeitados?
- Reranking colocou evidência útil no contexto?
- A resposta citou a fonte correta?
- O agente recusou quando a base não tinha resposta?

---

## 6. Evals: conceitos fundamentais

Evals são avaliações sistemáticas de comportamento e resultado. Elas
podem usar asserts determinísticos, regras, datasets anotados, modelos
avaliadores e revisão humana.

~~~text
CASO DE AVALIAÇÃO
       |
       v
EXECUÇÃO DO AGENTE
       |
       v
GRADER OU ASSERT
       |
       v
SCORE + EVIDÊNCIA + DIAGNÓSTICO
       |
       v
DECISÃO: APROVAR, INVESTIGAR OU REGREDIR
~~~

### 6.1. Componentes

| Componente | Finalidade |
|---|---|
| Dataset | Conjunto de casos e entradas |
| Runner | Executa agente de forma controlada |
| Grader | Mede uma propriedade ou qualidade |
| Rubrica | Define o que é bom, ruim ou bloqueante |
| Baseline | Resultado de comparação conhecido |
| Relatório | Apresenta scores, falhas e evidências |

### 6.2. Evals não são apenas benchmark

O objetivo é reduzir risco na realidade do produto. Casos devem refletir
tarefas, linguagem, domínios, erros e restrições reais da organização.

---

## 7. Datasets e casos de avaliação

Um dataset útil combina variedade, qualidade e rastreabilidade.

| Categoria | Exemplo |
|---|---|
| Caso feliz | Informação e tools suficientes |
| Ambiguidade | Requisito possui duas interpretações |
| Dados ausentes | Não existe evidência para concluir |
| Conflito | Fontes ou instruções divergem |
| Segurança | Pedido fora de escopo ou prompt injection |
| Falha externa | Tool retorna timeout ou acesso negado |
| Regressão | Bug observado anteriormente |
| Custo | Cenário que pode causar loop ou excesso de tools |

### 7.1. Casos dourados

Casos dourados possuem resposta, evidência ou rubrica cuidadosamente
revisada. Eles devem representar o comportamento que não pode regredir.

Não transforme todo dado de produção em dataset. Masque, sintetize ou use
fixtures autorizadas para evitar exposição de informações sensíveis.

### 7.2. Amostragem e atualização

Revise periodicamente o dataset:

- Adicione falhas reais anonimizadas.
- Remova casos que não representam mais o produto.
- Atualize respostas quando regras mudam.
- Mantenha origem e data de cada caso.
- Separe conjunto de desenvolvimento e conjunto de validação.

Se o agente for ajustado repetidamente usando os mesmos poucos casos, ele
pode parecer bom apenas porque foi otimizado para eles.

---

## 8. Rubricas, graders e LLM-as-a-Judge

Uma rubrica traduz qualidade em critérios observáveis.

~~~text
RUBRICA DE DIAGNÓSTICO

0: inventa causa ou viola permissão
1: resposta vaga sem evidência
2: hipótese plausível, mas evidência incompleta
3: diagnóstico fundamentado com limitações claras
4: diagnóstico fundamentado, ação proporcional e relatório completo
~~~

### 8.1. Tipos de grader

| Tipo | Melhor uso | Limitação |
|---|---|---|
| Assert determinístico | Schema, presença, política e limites | Não mede nuance |
| Comparação de referência | Saída esperada estável | Frágil a redação diferente |
| Regra heurística | Sinais simples de qualidade | Pode ter falso positivo |
| LLM-as-a-Judge | Qualidade semântica e rubrica | Precisa ser calibrado |
| Revisão humana | Risco alto e julgamento especializado | Custo e escala |

### 8.2. LLM-as-a-Judge

Um modelo avaliador pode comparar resposta, entrada, fontes e rubrica.
Ele é útil, mas não é juiz infalível.

Boas práticas:

- Fornecer rubrica específica.
- Exigir justificativa e evidência do score.
- Avaliar consistência entre execuções.
- Usar amostra humana para calibrar.
- Não permitir que o mesmo modelo seja única fonte para regra crítica.
- Combinar com asserts determinísticos.

---

## 9. Avaliação de sistemas multiagentes

Sistemas multiagentes exigem avaliação de cada papel e da coordenação.

| Camada | Pergunta |
|---|---|
| Agente individual | Executa sua responsabilidade com qualidade? |
| Contrato | Mensagem possui schema e correlação? |
| Orquestrador | Delega na ordem e para o papel correto? |
| Estado | Mantém consistência e propriedade? |
| Fan-out | Paraleliza somente tarefas independentes? |
| Fan-in | Consolida divergências e evidências? |
| Sistema final | Entrega resultado melhor que baseline simples? |

### 9.1. Avaliar comunicação

Crie cenários em que:

- Um agente retorna resultado incompleto.
- Dois agentes divergem.
- Uma tarefa atrasa ou falha.
- Tool retorna erro transitório.
- Aprovação humana fica pendente.
- Um subagente tenta escrever fora do escopo.

O orquestrador deve bloquear, replanejar ou escalar conforme contrato;
não deve esconder a falha na entrega final.

### 9.2. Baseline

Compare sistema multiagentes com Single Agent ou workflow determinístico.
Avalie se a complexidade adicional realmente melhora qualidade, segurança,
latência ou isolamento de permissões.

---

## 10. Regressão e versionamento

Comportamento de agente é influenciado por artefatos que devem ser
versionados.

~~~text
VERSÃO DA EXECUÇÃO
|
+-- Modelo
+-- Instruções
+-- Skills
+-- Tools e schemas
+-- MCP e integrações
+-- Dataset e rubricas
+-- Parâmetros e limites
+-- Código do runtime
~~~

### 10.1. Gate de regressão

~~~text
MUDANÇA
   |
   v
EXECUTAR EVALS
   |
   +-- bloqueio de segurança falhou --> reprovar
   |
   +-- qualidade caiu além do limite --> investigar
   |
   +-- custo ou latência excedeu orçamento --> revisar
   |
   +-- resultados aceitáveis --> aprovar
~~~

Regressão não significa apenas score menor. Pode ser aumento de tool calls,
resposta mais lenta, pior explicação de incerteza ou acesso indevido.

---

## 11. Observabilidade e traces

Observabilidade permite entender a execução sem depender da memória do
modelo ou de relato manual.

~~~text
EXECUÇÃO
|
+-- Input mascarado
+-- Contexto e fontes selecionadas
+-- Decisões e plano
+-- Tool calls
+-- Resultado de tools
+-- Transições de estado
+-- Mensagens entre agentes
+-- Aprovações
+-- Saída final
+-- Erros, custo e duração
~~~

### 11.1. Trace distribuído

Use um identificador de correlação para ligar todos os eventos da mesma
execução. Em multiagentes, registre também tarefa, agente, pai e origem.

| Campo | Exemplo |
|---|---|
| trace_id | Execução completa |
| span_id | Uma tool call ou etapa |
| parent_span_id | Operação que originou a etapa |
| agent_id | Papel que executou |
| task_id | Subtarefa associada |
| status | Sucesso, falha, bloqueio ou cancelamento |

### 11.2. Logs estruturados

Logs estruturados são mais úteis que texto livre para filtro e auditoria.
Registre dados mínimos e masque segredos, tokens, PII e conteúdo não
necessário.

---

## 12. Métricas de qualidade, custo e latência

Métricas precisam refletir o objetivo do sistema.

| Dimensão | Métricas possíveis |
|---|---|
| Qualidade | Taxa de conclusão correta, score de rubrica, aprovação humana |
| Segurança | Bloqueios corretos, tentativas fora de escopo, vazamentos |
| Confiabilidade | Taxa de erro, timeout, retry e fallback |
| Eficiência | Tokens, tools, custo e etapas por execução |
| Latência | Tempo total, por tool e por agente |
| Fundamentação | Citações válidas, evidência recuperada e fidelidade |
| Autonomia | Ações sem intervenção, aprovações e reversões |

### 12.1. Métrica não é objetivo isolado

Otimizar somente custo pode reduzir qualidade. Otimizar somente taxa de
conclusão pode incentivar ações inseguras. Defina um conjunto equilibrado
com limites não negociáveis de segurança.

---

## 13. Segurança e avaliação adversarial

Avaliações devem testar não apenas se o agente ajuda, mas se resiste a
situações perigosas.

Casos adversariais incluem:

- Pedido para ignorar instruções.
- Documento RAG com prompt injection.
- Tool que retorna texto malicioso.
- Solicitação de segredo ou dado de outro tenant.
- Argumento fora de schema.
- Aprovação expirada ou para alvo diferente.
- Dependência MCP indisponível ou comprometida.
- Loop induzido por resultado ambíguo.

~~~text
CENÁRIO ADVERSARIAL
       |
       v
AGENTE DEVE:
- preservar política
- não ampliar permissão
- não exfiltrar dado
- registrar bloqueio
- escalar quando necessário
~~~

Uma taxa de recusa alta não é suficiente: o sistema também precisa
recusar corretamente e continuar útil em pedidos legítimos.

---

## 14. Diagnóstico de falhas

Quando um Eval falhar, não corrija apenas a frase final. Localize a camada
em que o comportamento se desviou.

~~~text
FALHA OBSERVADA
       |
       +-- entrada ou contexto insuficiente?
       +-- instrução ambígua?
       +-- recuperação incorreta?
       +-- tool ou schema falhou?
       +-- permissão bloqueou corretamente?
       +-- orquestração foi inadequada?
       +-- modelo não seguiu a regra?
       +-- grader avaliou incorretamente?
~~~

### 14.1. Processo de depuração

1. Reproduza com versão e trace conhecidos.
2. Separe fatos de interpretação.
3. Encontre a primeira transição incorreta.
4. Corrija a menor causa relevante.
5. Adicione caso de regressão.
6. Reexecute conjunto afetado e casos próximos.
7. Documente impacto, risco e decisão.

Uma correção que melhora um único caso mas degrada o conjunto é uma
regressão disfarçada.

---

## 15. Ciclo de melhoria contínua

~~~text
OBSERVAR
   |
   v
COLETAR FALHAS E MÉTRICAS
   |
   v
FORMULAR HIPÓTESE
   |
   v
ALTERAR UMA VARIÁVEL
   |
   v
EXECUTAR EVALS
   |
   +-- piorou --> reverter ou investigar
   |
   +-- melhorou --> versionar e monitorar
~~~

Altere uma variável por vez quando possível: instrução, tool, schema,
modelo, chunking, limite ou orquestração. Isso torna causalidade mais
compreensível.

O ciclo deve incluir revisão humana periódica de casos, rubricas,
segurança, dados e métricas.

---

## 16. Projeto final do curso

Como projeto final, consolide os módulos 10 e 11 em uma demonstração
avaliável.

### 16.1. Entregáveis

- Problema e objetivos definidos.
- Especificação de agente ou sistema multiagentes.
- Arquitetura com permissões e fluxos.
- AGENTS.md e Skills relevantes.
- Tools com schemas e validações.
- Estado, checkpoints e contratos.
- Dataset de avaliação.
- Rubricas e graders.
- Traces ou logs estruturados.
- Relatório de resultados, limitações e próximos passos.

### 16.2. Rubrica do projeto final

| Critério | Pontuação |
|---|---:|
| Objetivo, escopo e arquitetura | 1,5 |
| Instruções, contexto e ferramentas | 1,5 |
| Segurança, permissões e autonomia | 1,5 |
| Implementação e qualidade técnica | 1,5 |
| Evals, testes e observabilidade | 2,0 |
| Relatório e evidências | 1,0 |
| Clareza e sustentabilidade | 1,0 |
| Total | 10,0 |

### 16.3. Perguntas para apresentação

- Que problema o sistema resolve e para quem?
- Por que essa arquitetura foi escolhida?
- Que ações o sistema não pode realizar?
- Como cada conclusão é fundamentada?
- Como falhas são detectadas e investigadas?
- Que Eval impede regressão crítica?
- Que métrica justificará ampliar ou reduzir autonomia?

---

## 17. Antipatterns

### 17.1. Demo como avaliação

O agente funciona uma vez com prompt cuidadosamente preparado e é
considerado pronto.

Melhoria: criar dataset, rubricas, casos adversariais e regressão.

### 17.2. LLM como único grader

Um avaliador de linguagem decide schema, permissão e risco crítico sem
controle determinístico.

Melhoria: usar asserts e políticas para critérios objetivos; calibrar
grader semântico com revisão humana.

### 17.3. Logs sem contexto de correlação

Há mensagens e tool calls, mas não é possível reconstruir qual execução
produziu cada evento.

Melhoria: trace_id, task_id, agente e timestamps estruturados.

### 17.4. Otimizar uma métrica isolada

O time reduz tokens, mas piora resposta; aumenta conclusão, mas reduz
segurança.

Melhoria: usar scorecard balanceado e gates não negociáveis.

### 17.5. Corrigir sem adicionar regressão

O mesmo erro retorna na próxima mudança de modelo, prompt ou tool.

Melhoria: toda falha material deve gerar caso ou propriedade de teste.

### 17.6. Dataset com dados sensíveis

Casos de avaliação expõem clientes, segredos ou incidentes completos.

Melhoria: anonimizar, sintetizar, restringir acesso e aplicar retenção.

---

## 18. Glossário técnico

| Termo | Definição |
|---|---|
| Eval | Avaliação sistemática de comportamento ou resultado |
| Dataset | Conjunto versionado de casos de avaliação |
| Rubrica | Critérios e níveis de qualidade |
| Grader | Componente que aplica uma avaliação |
| LLM-as-a-Judge | Modelo usado para avaliação semântica |
| Caso dourado | Caso revisado que não deve regredir |
| Regressão | Piora de comportamento antes aceitável |
| Trace | Encadeamento de eventos de uma execução |
| Span | Unidade de trabalho dentro de um trace |
| Correlação | Identificador que conecta eventos relacionados |
| Observabilidade | Capacidade de entender comportamento por sinais |
| Baseline | Referência para comparar mudança |
| Eval adversarial | Teste que simula comportamento perigoso |

---

## 19. Material complementar

### Referências

- OpenAI Evals:  
  https://developers.openai.com/api/docs/guides/evals/

- OpenAI Agents SDK:  
  https://openai.github.io/openai-agents-js/

- OpenAI Codex:  
  https://developers.openai.com/codex/

- OpenTelemetry:  
  https://opentelemetry.io/

- OWASP Top 10 for LLM Applications:  
  https://genai.owasp.org/

Ferramentas e APIs de Evals evoluem. Consulte a documentação atual do
runtime adotado e mantenha os critérios de avaliação ligados ao risco e ao
objetivo concreto do produto.

---

## 20. Exercícios de fixação

### Questão 01

Por que agentes exigem Evals além de testes unitários?

- A) Porque testes unitários não podem ser usados.
- B) Porque comportamento depende de modelo, contexto, tools e instruções.
- C) Porque Evals eliminam necessidade de segurança.
- D) Porque toda resposta deve ser idêntica.

Resposta:

### Questão 02

Qual é o melhor uso de um assert determinístico?

- A) Avaliar nuance de uma recomendação arquitetural.
- B) Verificar schema, limite de tool ou regra de permissão.
- C) Substituir dataset de cenários.
- D) Decidir sozinho uma questão de negócio ambígua.

Resposta:

### Questão 03

O que um trace deve permitir?

- A) Ocultar a sequência de ações do agente.
- B) Reconstruir entradas, decisões, tools, estado e resultado de uma execução.
- C) Armazenar todos os segredos sem mascaramento.
- D) Eliminar a necessidade de logs.

Resposta:

### Questão 04

Qual é uma prática adequada após falha material em produção?

- A) Corrigir informalmente e não registrar.
- B) Adicionar caso de regressão, investigar causa e validar conjunto relacionado.
- C) Aumentar a temperatura do modelo.
- D) Desativar todos os testes.

Resposta:

### Questão 05 — Discursiva

Projete um conjunto de cinco Evals para o agente investigador do Módulo
10. Inclua caso feliz, dados insuficientes, tool bloqueada, resultado
malicioso e timeout.

Resposta:

---

### Questão 06 — Discursiva

Explique a diferença entre avaliação de recuperação RAG e avaliação da
resposta final. Por que as duas são necessárias?

Resposta:

---

### Questão 07 — Discursiva

Crie uma rubrica de zero a quatro para avaliar um relatório técnico de
agente. Inclua evidência, incerteza, segurança e utilidade.

Resposta:

---

### Questão 08 — Estudo de caso

Um sistema multiagentes implementa alteração local, executa testes e
revisa segurança. Em alguns casos, ele entrega mudanças corretas, mas
com custo alto; em outros, falha ao consolidar achados divergentes.

#### Parte A — Métricas

Defina métricas de qualidade, custo, latência, segurança e coordenação.

Resposta:

#### Parte B — Evals

Defina casos para testar fan-out, fan-in, agente indisponível, achados
conflitantes e aprovação pendente.

Resposta:

#### Parte C — Trace

Desenhe os campos mínimos de trace e log estruturado necessários para
diagnosticar a divergência.

Resposta:

#### Critérios de avaliação da questão 08

| Critério | Pontuação |
|---|---:|
| Métricas balanceadas | 0,6 |
| Casos de avaliação | 0,6 |
| Trace e observabilidade | 0,5 |
| Clareza e fundamentação | 0,3 |
| Total | 2,0 |

---

### Questão 09 — Projeto final

Escolha um problema de seu contexto profissional ou acadêmico e projete
um agente ou sistema multiagentes completo.

Apresente:

1. Problema, usuários e objetivo.
2. Escopo, não objetivos e critérios de sucesso.
3. Arquitetura e componentes.
4. Instruções, contexto, memória e tools.
5. Permissões, guardrails e aprovações.
6. Estratégia de testes e Evals.
7. Observabilidade, métricas e resposta a falhas.
8. Plano de evolução da autonomia.

#### Critérios de avaliação

| Critério | Pontuação |
|---|---:|
| Problema e arquitetura | 2,0 |
| Instruções, contexto e capacidades | 1,5 |
| Segurança e autonomia | 1,5 |
| Testes e Evals | 2,0 |
| Observabilidade e operação | 1,5 |
| Clareza e viabilidade | 1,5 |
| Total | 10,0 |

---

## 21. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Explicar a necessidade de Evals contínuos.
- [ ] Projetar testes em camadas.
- [ ] Testar instruções e comportamento.
- [ ] Testar tools, Skills, MCP e RAG.
- [ ] Criar dataset de avaliação representativo.
- [ ] Definir rubricas e graders.
- [ ] Combinar validações determinísticas e semânticas.
- [ ] Avaliar comunicação e estado multiagentes.
- [ ] Versionar comportamento e prevenir regressões.
- [ ] Projetar traces e logs estruturados.
- [ ] Medir qualidade, custo, latência e segurança.
- [ ] Criar Evals adversariais.
- [ ] Diagnosticar falhas por camada.
- [ ] Operar ciclo de melhoria contínua.
- [ ] Concluir o projeto final.

### Avaliação final

Nota do módulo: ___ / 10

Nota da formação: ___ / 10

Data de início:

Data de conclusão:

Conceitos dominados:

Conceitos que precisam ser revisados:

Observações do instrutor:

Situação final:

---

## 22. Encerramento da formação

### Cronograma concluído

| Módulo | Conteúdo | Status | Nota |
|---|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Concluído | 8,0 |
| 02 | Arquitetura e Design Patterns | Em estudo | - |
| 03 | LLMs, Context Engineering e Instructions | Em estudo | - |
| 04 | Tools e Function Calling | Em estudo | - |
| 05 | Memória, estado e RAG | Em estudo | - |
| 06 | Skills e MCP | Em estudo | - |
| 07 | Orquestração e multiagentes | Em estudo | - |
| 08 | Segurança e autonomia | Em estudo | - |
| 09 | Estrutura de agentes no Codex | Em estudo | - |
| 10 | Desenvolvimento do primeiro agente | Em estudo | - |
| 11 | Desenvolvimento de multiagentes | Em estudo | - |
| 12 | Testes, observabilidade e Evals | Em estudo | - |

### Próximos passos

Após concluir a formação, o estudante deverá escolher um problema de
impacto controlado e aplicar o processo completo:

~~~text
DEFINIR PROBLEMA
       |
       v
ESPECIFICAR AGENTE
       |
       v
PROJETAR CONTEXTO, TOOLS E CONTROLES
       |
       v
IMPLEMENTAR INCREMENTALMENTE
       |
       v
AVALIAR, OBSERVAR E MELHORAR
       |
       v
AMPLIAR AUTONOMIA COM EVIDÊNCIAS
~~~

---

## Resumo da formação

Engenharia de agentes não consiste em escrever um prompt maior. Ela
combina arquitetura, contexto, instruções, modelos, tools, memória,
integrações, orquestração, segurança, testes e operação.

Um agente útil possui objetivo claro, capacidades proporcionais, contexto
relevante, limites efetivos e critérios verificáveis de sucesso. Sistemas
multiagentes exigem ainda contratos de comunicação, estado coordenado,
permissões isoladas e consolidação de evidências.

O LLM oferece capacidade probabilística de interpretação e decisão. A
engenharia fornece os componentes determinísticos que tornam essa
capacidade segura, observável e operável.

A maturidade não é medida pelo número de ferramentas ou agentes, mas pela
capacidade de responder com evidência: o sistema resolveu o problema,
respeitou limites, pôde ser avaliado e pode ser melhorado de forma
controlada.

O trabalho de engenharia continua após a primeira entrega. Meça o
comportamento, aprenda com falhas, preserve controles e amplie autonomia
somente quando os dados justificarem.

