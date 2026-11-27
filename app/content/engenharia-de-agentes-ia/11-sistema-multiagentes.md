# Módulo 11 — Desenvolvimento de Sistema Multiagentes

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 11 de 12  
**Duração estimada:** 180 a 240 minutos  
**Modalidade:** Prática guiada  
**Nível:** Avançado  
**Pré-requisitos:** Módulos 01 a 10

---

## Sumário

1. Objetivos de aprendizagem
2. Projeto prático do módulo
3. Por que evoluir para multiagentes
4. Arquitetura alvo
5. Especificação dos agentes
6. Orquestrador e plano de execução
7. Contratos de comunicação
8. Estado compartilhado e checkpoints
9. Paralelização controlada
10. Consolidação e avaliação
11. Segurança, permissões e autonomia
12. Implementação incremental
13. Falhas, conflitos e recuperação
14. Observabilidade e custo
15. Uso do Codex durante o desenvolvimento
16. Checklist de entrega
17. Principais erros
18. Exercícios de fixação
19. Critérios de conclusão
20. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Evoluir um agente único para sistema multiagentes de forma justificada.
- Definir agentes especializados com responsabilidades e limites claros.
- Projetar um orquestrador e um plano de execução estruturado.
- Definir contratos de delegation, handoff e consolidação.
- Organizar estado compartilhado, checkpoints e correlação.
- Paralelizar apenas tarefas independentes.
- Consolidar resultados com evidência e tratamento de conflito.
- Aplicar permissões e autonomia específicas por papel.
- Implementar o sistema de modo incremental.
- Avaliar falhas, custo, latência e qualidade.
- Entregar um sistema multiagentes com controles de segurança.

O produto do módulo será um Sistema de Engenharia Assistida: ele recebe um
requisito aprovado, analisa impactos, propõe e implementa mudança local
autorizada, executa testes, revisa qualidade e entrega relatório.

---

## 2. Projeto prático do módulo

### 2.1. Objetivo

O sistema deve apoiar uma mudança em aplicação composta por frontend, API,
banco de dados e documentação.

~~~text
REQUISITO APROVADO
       |
       v
ORQUESTRADOR
       |
       +-- Analista de requisitos
       +-- Arquiteto
       +-- Implementador
       +-- Especialista de testes
       +-- Revisor de segurança
       +-- Documentador
       |
       v
ENTREGA CONSOLIDADA
~~~

### 2.2. Escopo

O sistema poderá:

- Analisar requisitos e código local.
- Criar plano de implementação.
- Alterar arquivos locais autorizados.
- Executar testes e validações permitidas.
- Revisar qualidade e segurança.
- Atualizar documentação no escopo definido.
- Produzir relatório de entrega.

Ele não poderá:

- Realizar deploy.
- Alterar produção.
- Executar migrações remotas.
- Alterar permissões ou credenciais.
- Publicar mensagens externas.
- Agir fora do workspace e das tools autorizadas.

### 2.3. Critério de sucesso

Uma execução é bem-sucedida quando a mudança atende ao requisito aprovado,
passa pelas validações aplicáveis, não viola as restrições, possui
evidências rastreáveis e é entregue com limitações explicitadas.

---

## 3. Por que evoluir para multiagentes

No Módulo 10, o agente investigador centralizava o trabalho e possuía
somente leitura. Neste módulo, há responsabilidades distintas:

- Interpretar regra de negócio.
- Analisar impacto arquitetural.
- Implementar alteração.
- Executar validações.
- Avaliar segurança independentemente.
- Atualizar documentação.

Separar esses papéis pode melhorar especialização, isolamento de contexto
e revisão independente. Também adiciona custo e coordenação.

| Benefício esperado | Complexidade adicionada |
|---|---|
| Contexto mais focado | Mais mensagens e estado |
| Permissões separadas | Mais política e configuração |
| Revisão independente | Mais latência e custo |
| Trabalho paralelo | Consolidação e conflitos |
| Rastreabilidade por papel | Mais observabilidade |

A evolução só se justifica se esses benefícios forem necessários para a
qualidade ou segurança da tarefa.

---

## 4. Arquitetura alvo

~~~text
+-------------------------------------------------------+
|                    ORQUESTRADOR                       |
| planejamento | estado | política | consolidação        |
+-------------------------+-----------------------------+
                          |
     +--------------------+--------------------+
     |                    |                    |
     v                    v                    v
ANALISTA              ARQUITETO            IMPLEMENTADOR
requisito             impacto              alteração local
     |                    |                    |
     +--------------------+--------------------+
                          |
                          v
                 TESTADOR / SEGURANÇA
                          |
                          v
                    DOCUMENTADOR
                          |
                          v
                 RELATÓRIO CONSOLIDADO
~~~

### 4.1. Princípios da arquitetura

- Um dono para cada decisão e recurso mutável.
- Contexto mínimo para cada agente.
- Contratos estruturados para entradas e saídas.
- Escrita local centralizada no implementador.
- Revisores independentes não alteram código.
- Ferramentas e permissões por papel.
- Aprovação humana antes de qualquer ação externa.
- Estado e logs rastreáveis por execução.

---

## 5. Especificação dos agentes

### 5.1. Analista de requisitos

| Propriedade | Definição |
|---|---|
| Objetivo | Transformar requisito em critérios de aceite verificáveis |
| Entrada | Requisito aprovado e regras de negócio relevantes |
| Saída | Escopo, não objetivos, ambiguidades e critérios de aceite |
| Permissões | Leitura de documentação e código |
| Restrições | Não altera arquivos; não inventa regra ausente |

### 5.2. Arquiteto

| Propriedade | Definição |
|---|---|
| Objetivo | Avaliar impactos e propor plano técnico |
| Entrada | Critérios de aceite, arquitetura e código relevante |
| Saída | Componentes afetados, riscos e plano ordenado |
| Permissões | Leitura de código e documentação |
| Restrições | Não implementa; não aprova risco sozinho |

### 5.3. Implementador

| Propriedade | Definição |
|---|---|
| Objetivo | Aplicar a menor alteração local autorizada |
| Entrada | Plano aprovado e escopo de arquivos |
| Saída | Diff, justificativa e validações iniciais |
| Permissões | Escrita local somente em paths autorizados |
| Restrições | Não faz deploy, não altera infraestrutura ou segredos |

### 5.4. Testador

| Propriedade | Definição |
|---|---|
| Objetivo | Executar e analisar validações relevantes |
| Entrada | Critérios de aceite, diff e comandos permitidos |
| Saída | Resultado de testes, cobertura e falhas |
| Permissões | Executar testes locais em sandbox |
| Restrições | Não altera código para fazer teste passar |

### 5.5. Revisor de segurança

| Propriedade | Definição |
|---|---|
| Objetivo | Identificar riscos no diff e nas integrações afetadas |
| Entrada | Diff, política e dependências alteradas |
| Saída | Achados com severidade, evidência e recomendação |
| Permissões | Leitura e análise |
| Restrições | Não aceita risco alto em nome do usuário |

### 5.6. Documentador

| Propriedade | Definição |
|---|---|
| Objetivo | Atualizar artefatos documentais necessários |
| Entrada | Mudanças confirmadas e comportamento final |
| Saída | Documentação alterada e referências |
| Permissões | Escrita limitada a documentação autorizada |
| Restrições | Não documenta comportamento que não foi validado |

---

## 6. Orquestrador e plano de execução

O orquestrador recebe a solicitação, verifica escopo e coordena o ciclo.
Ele não deve ser uma segunda implementação disfarçada: seu papel é
planejar, distribuir, validar transições e consolidar.

~~~text
1. Validar requisito e permissões.
2. Solicitar análise de requisitos.
3. Solicitar análise arquitetural.
4. Criar plano estruturado.
5. Solicitar aprovação se escopo material mudou.
6. Delegar implementação.
7. Executar testes e revisão em paralelo quando possível.
8. Tratar falhas ou achados.
9. Atualizar documentação.
10. Consolidar relatório e encerrar.
~~~

### 6.1. Plano estruturado

~~~json
{
  "execucao_id": "feature-2026-014",
  "objetivo": "adicionar filtro de status",
  "tarefas": [
    {
      "id": "analise",
      "agente": "analista",
      "depende_de": [],
      "saida": "criterios_de_aceite"
    },
    {
      "id": "arquitetura",
      "agente": "arquiteto",
      "depende_de": ["analise"],
      "saida": "plano_tecnico"
    },
    {
      "id": "implementacao",
      "agente": "implementador",
      "depende_de": ["arquitetura"],
      "saida": "diff"
    }
  ],
  "restricoes": ["sem_producao", "sem_deploy"]
}
~~~

O plano é um dado versionado. O orquestrador deve registrar revisões,
motivos e dependências alteradas.

---

## 7. Contratos de comunicação

Agentes não devem trocar apenas texto livre. O contrato deve carregar
objetivo, escopo, evidência, status e correlação.

~~~json
{
  "mensagem_id": "m-001",
  "correlacao_id": "feature-2026-014",
  "origem": "orquestrador",
  "destino": "revisor_seguranca",
  "tipo": "delegation",
  "objetivo": "revisar risco do diff",
  "entrada": {
    "arquivos": ["apps/api/src/orders.ts"],
    "politica": "sem_exposicao_de_dados"
  },
  "limites": {
    "somente_leitura": true
  }
}
~~~

### 7.1. Resposta de agente

~~~json
{
  "correlacao_id": "feature-2026-014",
  "tarefa_id": "revisao-seguranca",
  "status": "concluido",
  "evidencias": [
    {
      "fonte": "apps/api/src/orders.ts:41",
      "descricao": "campo interno retornado pela rota"
    }
  ],
  "achados": [
    {
      "severidade": "alta",
      "recomendacao": "remover campo do contrato público"
    }
  ],
  "incertezas": [],
  "proximo_passo": "corrigir antes de testar"
}
~~~

Estados possíveis devem incluir concluído, bloqueado, falhou, cancelado e
precisa_de_aprovação. Um agente não deve simular sucesso quando sua
entrada está incompleta.

---

## 8. Estado compartilhado e checkpoints

O estado é a fonte confiável de progresso; mensagens são eventos que
atualizam esse estado conforme regras definidas.

~~~text
ESTADO CENTRAL
|
+-- Objetivo e requisito
+-- Plano e versão
+-- Tarefas e dependências
+-- Donos e permissões
+-- Artefatos e diffs
+-- Evidências e achados
+-- Aprovações
+-- Limites de custo e tempo
+-- Status de encerramento
~~~

### 8.1. Regras de propriedade

| Dado | Dono de escrita |
|---|---|
| Plano global | Orquestrador |
| Critérios de aceite | Analista, após revisão |
| Diff de implementação | Implementador |
| Resultado de testes | Testador |
| Achados de segurança | Revisor de segurança |
| Relatório final | Orquestrador |

Use versão e controle de concorrência para evitar sobrescrita silenciosa.

### 8.2. Checkpoints

Crie checkpoint antes e depois de:

- Aprovação de plano.
- Início e fim de escrita local.
- Teste relevante.
- Revisão de segurança.
- Consolidação final.

Ao retomar uma execução, revalide workspace, permissões, diff e efeitos
já realizados antes de continuar.

---

## 9. Paralelização controlada

Paralelize apenas tarefas sem dependência de escrita ou informação.

~~~text
IMPLEMENTAÇÃO CONCLUÍDA
        |
        +--> TESTADOR
        |
        +--> REVISOR DE SEGURANÇA
        |
        +--> DOCUMENTADOR PREPARA RASCUNHO
                   |
                   v
              FAN-IN E CONSOLIDAÇÃO
~~~

### 9.1. O que não paralelizar

- Dois implementadores no mesmo arquivo.
- Teste baseado em diff ainda incompleto.
- Documentação final antes de mudança confirmada.
- Operações que competem por ambiente ou recurso exclusivo.
- Aprovação humana e execução antes dela.

### 9.2. Fan-in

O orquestrador deve consolidar resultados com regras:

1. Validar schema e correlação.
2. Deduplicar achados.
3. Priorizar falhas bloqueantes.
4. Preservar evidências e fontes.
5. Declarar conflitos.
6. Definir próximo passo ou encerrar.

Não concatene textos de agentes como se fossem relatório final.

---

## 10. Consolidação e avaliação

A consolidação determina se uma entrega pode ser considerada pronta.

| Entrada | Pergunta de avaliação |
|---|---|
| Critérios de aceite | A mudança atende ao requisito? |
| Diff | O escopo é mínimo e autorizado? |
| Testes | Comportamento novo e existente foi validado? |
| Segurança | Há achado bloqueante ou risco aceito? |
| Documentação | Descreve comportamento realmente implementado? |
| Restrições | Produção, segredos e ações externas foram preservados? |

### 10.1. Gate de qualidade

~~~text
CONSOLIDAÇÃO
     |
     +-- Critérios atendidos?
     +-- Testes adequados?
     +-- Segurança aprovada?
     +-- Documentação atualizada?
     +-- Escopo respeitado?
     |
     +-- sim --> entregar
     |
     +-- não --> replanejar, corrigir ou escalar
~~~

Uma avaliação pode bloquear a entrega, mas não deve aplicar alteração por
conta própria sem o fluxo de permissão adequado.

---

## 11. Segurança, permissões e autonomia

Permissões devem ser concedidas por papel e fase.

| Agente | Leitura | Escrita local | Tools externas |
|---|---:|---:|---:|
| Analista | Sim | Não | Não |
| Arquiteto | Sim | Não | Não |
| Implementador | Sim | Paths autorizados | Não |
| Testador | Sim | Artefatos temporários | Não |
| Segurança | Sim | Não | Não |
| Documentador | Sim | Docs autorizados | Não |
| Orquestrador | Estado e relatórios | Estado controlado | Aprovação somente |

Nenhum agente possui permissão para produção, deploy, credenciais ou
alteração de IAM neste módulo.

### 11.1. Autonomia progressiva

O sistema pode:

- Planejar e investigar autonomamente.
- Alterar localmente somente após plano aprovado.
- Testar em sandbox.
- Propor correções para achados.
- Exigir pessoa responsável antes de mudanças externas.

Controle técnico deve existir no runtime e nas tools; instruções sozinhas
não são barreira suficiente.

---

## 12. Implementação incremental

### Etapa 1 — Orquestrador e analista

Implemente requisito, estado, plano e saída estruturada. Não exponha
escrita nem paralelismo.

### Etapa 2 — Arquiteto

Adicione análise de impacto e revisão de plano. Valide se o orquestrador
não delega implementação antes de ter escopo suficiente.

### Etapa 3 — Implementador local

Adicione escrita limitada, paths autorizados e diff como artefato.

### Etapa 4 — Testador e segurança

Adicione participantes somente leitura, inicialmente sequenciais.

### Etapa 5 — Paralelismo e fan-in

Paralelize testes e revisão após implementação estabilizada. Meça se há
ganho de tempo e trate conflitos.

### Etapa 6 — Documentação e entrega

Atualize documentação apenas após comportamento e validações confirmados.

~~~text
PLANO
  |
  v
IMPLEMENTAÇÃO LOCAL
  |
  +--> TESTES
  |
  +--> SEGURANÇA
  |
  v
DOCUMENTAÇÃO
  |
  v
ENTREGA
~~~

Cada etapa deve possuir testes próprios. Não introduza todos os agentes
antes de conseguir observar a falha de cada componente.

---

## 13. Falhas, conflitos e recuperação

| Condição | Comportamento do orquestrador |
|---|---|
| Agente falha | Registrar; retry limitado ou fallback |
| Tool falha | Aplicar política de timeout e idempotência |
| Teste falha | Bloquear entrega e retornar ao implementador |
| Achado alto de segurança | Bloquear e escalar se necessário |
| Agentes divergem | Coletar evidência e aplicar critério |
| Aprovação pendente | Criar checkpoint e suspender |
| Limite de custo excedido | Encerrar com relatório parcial |
| Estado inconsistente | Parar escrita e revalidar antes de retomar |

### 13.1. Conflito de arquivos

O implementador deve ser o único dono de escrita de código. Caso outro
papel proponha mudança, ele envia recomendação e evidência; o implementador
aplica ou o orquestrador replaneja.

### 13.2. Conflito semântico

Se arquiteto e segurança discordarem, o orquestrador não deve escolher por
popularidade. Deve comparar fontes, política, critérios de aceite e risco.
Se persistir conflito material, escale à pessoa responsável.

---

## 14. Observabilidade e custo

Uma execução multiagentes só é operável se puder ser reconstruída.

Registre:

- Execução, tarefa e correlação.
- Agente e versão de suas instruções.
- Plano e revisões.
- Mensagens e schemas validados.
- Tools e efeitos, com mascaramento.
- Duração, retries e custos.
- Aprovações, bloqueios e encerramento.
- Artefatos e referências de evidência.

### 14.1. Métricas

| Dimensão | Indicador |
|---|---|
| Qualidade | Entregas aprovadas sem regressão |
| Segurança | Chamadas bloqueadas e achados evitados |
| Custo | Tokens e tools por entrega útil |
| Latência | Tempo total e por fase |
| Coordenação | Retries, conflitos e tarefas reabertas |
| Utilidade | Avaliação técnica do relatório e diff |

Compare a arquitetura multiagentes com baseline Single Agent. Se a
qualidade não melhora ou o custo é desproporcional, simplifique.

---

## 15. Uso do Codex durante o desenvolvimento

O Codex pode acelerar o desenvolvimento do sistema, mas a equipe deve
manter controle do escopo.

Solicitações úteis:

- Proponha contratos de mensagem para estes papéis.
- Revise a propriedade de estado e riscos de concorrência.
- Crie testes que simulem agente indisponível e conflito de resultado.
- Analise se este workflow pode ser simplificado.
- Revise as permissões da tool de implementação.
- Execute testes autorizados e apresente evidências.

Mantenha AGENTS.md, Skills e configurações alinhados ao projeto. Peça ao
Codex para investigar antes de alterar quando a arquitetura ou a política
ainda não estiver clara.

---

## 16. Checklist de entrega

- [ ] Objetivo e escopo do sistema definidos.
- [ ] Benefício de multiagentes justificado.
- [ ] Papéis possuem responsabilidade e limites claros.
- [ ] Orquestrador possui plano e critérios de transição.
- [ ] Mensagens possuem schema, correlação e status.
- [ ] Estado possui dono, versão e checkpoints.
- [ ] Escrita de código possui proprietário único.
- [ ] Paralelização foi analisada quanto a dependências.
- [ ] Fan-in consolida evidências e conflitos.
- [ ] Permissões são mínimas por papel.
- [ ] Testes e revisão bloqueiam entrega inadequada.
- [ ] Falhas, custo e logs são observáveis.
- [ ] Relatório final apresenta alterações, validações e limitações.

---

## 17. Principais erros

### 17.1. Um agente por arquivo

Dividir cada arquivo entre agentes cria comunicação e conflitos sem
especialização real.

Melhoria: dividir por responsabilidade, domínio e permissão.

### 17.2. Orquestrador com contexto infinito

O coordenador recebe todas as mensagens, logs e documentos de todos os
agentes.

Melhoria: armazenar estado estruturado e recuperar apenas evidências
necessárias à próxima decisão.

### 17.3. Vários agentes com escrita

Permitir que analista, revisor e implementador modifiquem o mesmo código
dificulta auditoria e rollback.

Melhoria: executor ou implementador único por recurso.

### 17.4. Paralelismo sem dependência explícita

Testes começam antes da implementação terminar; documentação registra
comportamento ainda hipotético.

Melhoria: declarar dependências no plano e usar gates de transição.

### 17.5. Avaliador que corrige diretamente

Revisor altera código sem passar pelo fluxo de implementação.

Melhoria: avaliador aponta evidência; executor aplica mudança autorizada.

### 17.6. Falha escondida na consolidação

Um agente falha, mas o relatório final omite a limitação e declara sucesso.

Melhoria: estados bloqueado e parcial devem ser entregáveis legítimos.

---

## 18. Exercícios de fixação

### Questão 01

Qual é a principal razão para separar analista, implementador e revisor?

- A) Aumentar agentes sem motivo.
- B) Isolar responsabilidades, contexto e permissões.
- C) Eliminar testes.
- D) Permitir que todos alterem qualquer arquivo.

Resposta:

### Questão 02

Quem deve ser dono da escrita de código em uma execução típica?

- A) Todos os agentes.
- B) O implementador ou executor definido.
- C) O revisor de segurança.
- D) O documentador.

Resposta:

### Questão 03

Qual informação é essencial em uma mensagem entre agentes?

- A) Histórico completo de todas as sessões.
- B) Correlação, objetivo, entrada estruturada e status.
- C) Credenciais de produção.
- D) Texto sem fonte ou escopo.

Resposta:

### Questão 04

Quando testes e revisão de segurança podem ser paralelos?

- A) Antes de qualquer implementação.
- B) Após diff estável, se não competirem por recurso.
- C) Quando ambos alteram o mesmo arquivo.
- D) Sempre, sem planejamento.

Resposta:

### Questão 05 — Discursiva

Diferencie delegation, handoff e consolidação em um sistema que
implementa uma funcionalidade de software.

Resposta:

---

### Questão 06 — Discursiva

Explique como estado compartilhado, propriedade de campos e checkpoints
reduzem risco de execução inconsistente em sistema multiagentes.

Resposta:

---

### Questão 07 — Discursiva

Descreva uma estratégia de segurança para impedir que o sistema faça
deploy ou altere produção, mesmo que um agente tente solicitar isso.

Resposta:

---

### Questão 08 — Estudo de caso

Uma nova funcionalidade exige adicionar campo de status ao frontend, à API
e ao schema do banco. A migração remota não está autorizada neste momento.

#### Parte A — Plano

Defina tarefas, dependências, agentes responsáveis, permissões e
artefatos esperados.

Resposta:

#### Parte B — Paralelismo

Identifique quais tarefas podem ocorrer em paralelo e quais devem esperar
por outra etapa.

Resposta:

#### Parte C — Consolidação

Defina gates para considerar a entrega local pronta sem executar migração
remota.

Resposta:

#### Critérios de avaliação da questão 08

| Critério | Pontuação |
|---|---:|
| Plano e dependências | 0,7 |
| Papéis e permissões | 0,5 |
| Paralelização e consolidação | 0,5 |
| Segurança e escopo | 0,3 |
| Total | 2,0 |

---

### Questão 09 — Estudo de caso

Durante uma execução, o implementador alterou arquivos autorizados, o
testador encontrou falha, o revisor de segurança encontrou exposição de
dado interno e o documentador preparou conteúdo baseado no comportamento
anterior.

#### Parte A — Estado

Qual deve ser o estado de cada tarefa e da execução global?

Resposta:

#### Parte B — Recuperação

Como o orquestrador deve replanejar sem perder evidências e sem permitir
que documentação incorreta seja entregue?

Resposta:

#### Parte C — Relatório

Que fatos, falhas, achados e limitações devem constar no relatório
parcial?

Resposta:

#### Critérios de avaliação da questão 09

| Critério | Pontuação |
|---|---:|
| Estado e decisões | 0,7 |
| Recuperação e segurança | 0,7 |
| Qualidade do relatório parcial | 0,4 |
| Clareza e fundamentação | 0,2 |
| Total | 2,0 |

---

## 19. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Justificar a evolução para multiagentes.
- [ ] Definir arquitetura com orquestrador.
- [ ] Especificar papéis especializados.
- [ ] Criar plano estruturado e versionado.
- [ ] Projetar contratos de comunicação.
- [ ] Controlar estado e checkpoints.
- [ ] Aplicar proprietário único a recursos mutáveis.
- [ ] Paralelizar tarefas independentes.
- [ ] Consolidar resultados com evidências.
- [ ] Tratar conflitos e falhas.
- [ ] Aplicar permissões por papel.
- [ ] Implementar autonomia proporcional.
- [ ] Medir custo, latência e qualidade.
- [ ] Implementar incrementalmente.
- [ ] Concluir os exercícios de fixação.

### Avaliação

Nota: ___ / 10

Data de início:

Data de conclusão:

Questões objetivas: ___ / 3,0

Questões discursivas: ___ / 3,0

Estudos de caso: ___ / 4,0

Conceitos dominados:

Conceitos que precisam ser revisados:

Observações do instrutor:

Situação:

---

## 20. Cronograma da formação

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
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 12 — Testes, Observabilidade e Evals.

Conteúdo previsto:

- Estratégia de testes para agentes.
- Testes de ferramentas e integrações.
- Evals de comportamento.
- Datasets e rubricas.
- Observabilidade, traces e métricas.
- Regressão, qualidade, custo e segurança.
- Ciclo contínuo de melhoria.

---

## Resumo do módulo

Um sistema multiagentes deve ser criado apenas quando especialização,
isolamento de permissão, revisão independente ou paralelismo trouxerem
benefício mensurável.

O orquestrador planeja, distribui, controla transições e consolida. Cada
agente possui objetivo, ferramentas, permissões e saída próprios. Mensagens
estruturadas, estado com propriedade e checkpoints tornam a execução
rastreável e recuperável.

A escrita deve possuir dono único por recurso. Paralelização exige
independência real e fan-in criterioso. Testes, revisão e segurança podem
bloquear a entrega; isso é comportamento correto, não falha do sistema.

A implementação incremental reduz risco: estabilize plano e contratos,
depois escrita local, revisão sequencial, paralelismo e documentação.
Antes de ampliar autonomia, confirme que o sistema consegue explicar
quem fez o quê, por qual evidência, sob qual permissão e com qual efeito.

