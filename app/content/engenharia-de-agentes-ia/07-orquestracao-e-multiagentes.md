# Módulo 07 — Orquestração e Sistemas Multiagentes

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 07 de 12  
**Duração estimada:** 120 a 180 minutos  
**Modalidade:** Teórica e conceitual com exercícios de projeto  
**Nível:** Intermediário a avançado  
**Pré-requisitos:** Módulos 01 a 06

---

## Sumário

1. Objetivos de aprendizagem
2. Conexão com os módulos anteriores
3. O que é orquestração
4. Quando utilizar múltiplos agentes
5. Papéis em um sistema multiagentes
6. Decomposição e planejamento de tarefas
7. Delegation, Handoff, Routing e Supervisor
8. Protocolos de comunicação
9. Contratos de mensagens
10. Estado compartilhado e isolamento
11. Coordenação sequencial e paralela
12. Dependências, fan-out e fan-in
13. Conflitos, consenso e consolidação
14. Falhas, retries e recuperação
15. Aprovação humana e limites de autonomia
16. Custo, latência e observabilidade
17. Multiagentes no Codex
18. Antipatterns
19. Glossário técnico
20. Material complementar
21. Exercícios de fixação
22. Critérios de conclusão
23. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Explicar a finalidade de uma camada de orquestração.
- Identificar quando múltiplos agentes são justificáveis.
- Definir papéis, responsabilidades e limites de agentes.
- Decompor um objetivo em subtarefas coordenáveis.
- Diferenciar delegation, handoff, routing e supervisor.
- Projetar contratos de comunicação entre agentes.
- Escolher entre estado compartilhado, isolado ou mediado.
- Coordenar tarefas sequenciais, paralelas e dependentes.
- Tratar conflitos, resultados divergentes e falhas.
- Definir aprovações humanas e limites de autonomia.
- Avaliar custo, latência e qualidade de uma orquestração.
- Aplicar conceitos de coordenação a fluxos no Codex.

Este módulo não assume que multiagentes são a solução padrão. A primeira
decisão de engenharia é avaliar se uma arquitetura de agente único ou
workflow determinístico já resolve o problema com menor complexidade.

---

## 2. Conexão com os módulos anteriores

O Módulo 02 apresentou padrões como Supervisor, Handoff, Routing,
Parallelization e Orchestrator-Workers.

Os módulos 03 a 06 aprofundaram contexto, tools, memória, Skills e MCP.
Agora, combinamos esses elementos para coordenar múltiplos participantes.

~~~text
OBJETIVO COMPLEXO
       |
       v
ORQUESTRADOR
       |
       +-- planeja e distribui trabalho
       +-- controla dependências e permissões
       +-- acompanha estado e falhas
       +-- consolida a entrega
       |
       +----> AGENTE A: investigar
       +----> AGENTE B: implementar
       +----> AGENTE C: testar
       +----> AGENTE D: revisar
~~~

Orquestração não é apenas iniciar vários agentes. É definir quem decide,
quem executa, que dados circulam, como conflitos são resolvidos e quando
a execução deve encerrar.

---

## 3. O que é orquestração

Orquestração é a coordenação explícita de tarefas, agentes, ferramentas,
estado e condições de execução para alcançar um objetivo.

Em um sistema multiagentes, o orquestrador pode ser um agente, workflow
determinístico, serviço de runtime ou combinação desses componentes.

| Responsabilidade | Pergunta |
|---|---|
| Entrada | Quem recebe e valida a solicitação? |
| Planejamento | Quem decide as subtarefas? |
| Roteamento | Quem escolhe o especialista? |
| Execução | Quem realiza cada atividade? |
| Estado | Onde está o andamento confiável? |
| Controle | Quem aplica permissões e limites? |
| Qualidade | Quem valida a entrega? |
| Encerramento | Quem decide que o objetivo foi atingido? |

### 3.1. Orquestração versus colaboração informal

Colaboração informal ocorre quando agentes trocam texto sem contrato,
dono ou critério de conclusão. Ela pode funcionar em demonstrações, mas é
difícil de testar e operar.

Orquestração define:

- Papéis e fronteiras.
- Entradas e saídas estruturadas.
- Dependências e ordem.
- Permissões por atividade.
- Estado observável.
- Tratamento de falhas.
- Critérios de qualidade e término.

---

## 4. Quando utilizar múltiplos agentes

Mais agentes não significam mais inteligência. Eles adicionam chamadas,
contexto, estado, coordenação, custos e novas possibilidades de falha.

Use multiagentes apenas quando o benefício for mensurável.

| Situação | Arquitetura inicial recomendada |
|---|---|
| Tarefa pequena e bem delimitada | Agente único |
| Etapas fixas e previsíveis | Workflow determinístico |
| Especialidades isoladas | Multiagentes com papéis claros |
| Tarefas independentes e caras | Paralelização controlada |
| Domínios com permissões distintas | Agentes separados por privilégio |
| Revisão independente necessária | Gerador e avaliador separados |

### 4.1. Sinais de que a separação ajuda

- Contexto de uma especialidade prejudica outra.
- Ferramentas e permissões precisam ser isoladas.
- Subtarefas independentes podem ocorrer em paralelo.
- Uma revisão independente reduz risco material.
- Há equipes, domínios ou donos diferentes.
- O objetivo pode ser dividido em entregáveis verificáveis.

### 4.2. Sinais de complexidade desnecessária

- Todos os agentes usam o mesmo contexto e as mesmas tools.
- As subtarefas são curtas e estritamente sequenciais.
- Não existe contrato de comunicação.
- Nenhum resultado intermediário é validado.
- O sistema não consegue explicar por que delegou.
- O custo ou latência cresce sem melhorar a qualidade.

Princípio fundamental:

**Comece com a arquitetura mais simples que atende aos requisitos de
qualidade, segurança e desempenho.**

---

## 5. Papéis em um sistema multiagentes

Papéis devem representar responsabilidade, não apenas personalidade.

| Papel | Responsabilidade típica |
|---|---|
| Orquestrador | Planejar, delegar, acompanhar e consolidar |
| Router | Classificar demanda e escolher destino |
| Especialista | Executar tarefa delimitada em um domínio |
| Executor | Aplicar mudança ou operação autorizada |
| Avaliador | Verificar qualidade contra critérios |
| Supervisor | Controlar progresso, riscos e encerramento |
| Agregador | Consolidar saídas compatíveis |
| Humano aprovador | Autorizar ações de alto impacto |

### 5.1. Especificação de papel

~~~text
NOME:
OBJETIVO:
RESPONSABILIDADES:
ENTRADAS ACEITAS:
SAÍDAS:
TOOLS E SKILLS:
PERMISSÕES:
RESTRIÇÕES:
CRITÉRIOS DE SUCESSO:
CONDIÇÕES DE ESCALONAMENTO:
~~~

Evite agentes com objetivos como “resolver tudo”. Uma responsabilidade
ampla dificulta medir qualidade, limitar permissões e entender falhas.

### 5.2. Especialização e contexto

Especialistas podem receber somente o contexto necessário.

~~~text
Agente de segurança:
- Diff proposto.
- Política de segurança.
- Dependências alteradas.

Agente de testes:
- Critérios de aceite.
- Código e testes afetados.
- Resultado do build.

Agente de documentação:
- Especificação aprovada.
- Alterações confirmadas.
- Formato de publicação.
~~~

Isolamento reduz poluição de contexto, exposição de dados e conflito de
instruções entre domínios.

---

## 6. Decomposição e planejamento de tarefas

O orquestrador transforma um objetivo em subtarefas com resultados
observáveis.

~~~text
OBJETIVO: corrigir falha de autenticação
       |
       +-- reproduzir o problema
       +-- analisar logs e código
       +-- formular hipótese
       +-- propor alteração
       +-- implementar alteração autorizada
       +-- executar testes
       +-- revisar segurança
       +-- consolidar relatório
~~~

### 6.1. Propriedades de uma boa subtarefa

- Possui objetivo único.
- Tem entrada suficiente.
- Produz saída verificável.
- Tem responsável definido.
- Possui permissões mínimas.
- Declara dependências.
- Pode terminar em sucesso, falha ou bloqueio.

### 6.2. Plano como dado estruturado

~~~json
{
  "objetivo": "corrigir falha de autenticação",
  "tarefas": [
    {
      "id": "t1",
      "responsavel": "investigador",
      "resultado_esperado": "evidencias e hipótese",
      "depende_de": []
    },
    {
      "id": "t2",
      "responsavel": "implementador",
      "resultado_esperado": "alteração local e testes",
      "depende_de": ["t1"]
    }
  ]
}
~~~

O plano não deve ser uma promessa imutável. Ele pode ser revisado quando
novas evidências surgirem, mas mudanças de escopo ou ações de alto impacto
devem respeitar política e aprovação.

---

## 7. Delegation, Handoff, Routing e Supervisor

Esses padrões possuem objetivos diferentes.

| Padrão | O que acontece | Quem mantém responsabilidade principal? |
|---|---|---|
| Routing | Solicitação é direcionada ao destino adequado | Router ou fluxo principal |
| Delegation | Um agente solicita subresultado de outro | Delegante |
| Handoff | Responsabilidade da conversa ou tarefa é transferida | Agente que recebe |
| Supervisor | Componente coordena vários participantes | Supervisor |
| Orchestrator-Workers | Trabalho é decomposto e distribuído | Orquestrador |

### 7.1. Delegation

Delegation é adequada quando o agente principal precisa de uma análise
ou artefato, mas continua responsável pelo resultado final.

~~~text
AGENTE PRINCIPAL
      |
      +-- delega revisão de segurança
      |
      +-- recebe achados estruturados
      |
      +-- decide a próxima ação e entrega
~~~

### 7.2. Handoff

Handoff transfere a responsabilidade para outro agente, frequentemente
quando o domínio muda.

~~~text
ATENDIMENTO GERAL
       |
       +-- problema de faturamento
       v
ESPECIALISTA DE FATURAMENTO
       |
       +-- conduz interação até o encerramento
~~~

O contrato deve deixar explícito o que foi transferido, o que permanece
pendente e quem pode falar ou agir em nome do sistema.

### 7.3. Routing e Supervisor

Routing é uma decisão de classificação. Supervisor é uma função contínua
de coordenação, monitoramento e encerramento. Um supervisor pode usar
routing, mas não se limita a ele.

---

## 8. Protocolos de comunicação

Agentes devem trocar mensagens como componentes de software, não como
conversa sem formato.

~~~text
EMISSOR
  |
  | mensagem com contrato
  v
FILA, RUNTIME OU CHAMADA DIRETA
  |
  v
RECEPTOR
  |
  v
RESPOSTA, EVENTO OU BLOQUEIO
~~~

### 8.1. Tipos de mensagem

| Tipo | Finalidade |
|---|---|
| Solicitação | Pedir uma ação ou análise |
| Resposta | Entregar resultado de solicitação |
| Evento | Informar que algo aconteceu |
| Progresso | Atualizar estado de uma tarefa longa |
| Escalonamento | Pedir decisão ou aprovação |
| Erro | Comunicar falha classificada |
| Cancelamento | Interromper atividade pendente |

### 8.2. Comunicação síncrona e assíncrona

| Modelo | Vantagem | Cuidado |
|---|---|---|
| Síncrono | Simples e imediato | Pode bloquear o fluxo |
| Assíncrono | Escala e tolera tarefas longas | Exige estado e correlação |
| Baseado em evento | Desacopla participantes | Pode dificultar rastreio |

A escolha depende de duração, dependências, volume, confiabilidade e
necessidade de resposta imediata.

---

## 9. Contratos de mensagens

Um contrato de mensagem reduz ambiguidades e permite validação.

~~~json
{
  "mensagem_id": "msg-123",
  "correlacao_id": "exec-456",
  "tipo": "solicitacao",
  "origem": "orquestrador",
  "destino": "agente_seguranca",
  "objetivo": "revisar diff de autenticação",
  "entrada": {
    "arquivos": ["src/auth.ts"],
    "criterios": ["não expor token"]
  },
  "prazo": "2026-11-27T15:00:00Z"
}
~~~

### 9.1. Campos recomendados

- Identificador único.
- Identificador de correlação da execução.
- Versão do contrato.
- Origem e destino.
- Tipo de mensagem.
- Objetivo e escopo.
- Dados de entrada com schema.
- Permissões ou referência de capacidade.
- Prioridade e prazo.
- Estado da solicitação.
- Evidências e referências de fonte.

### 9.2. Resposta estruturada

~~~json
{
  "correlacao_id": "exec-456",
  "tarefa_id": "t-seguranca",
  "status": "concluido",
  "achados": [
    {
      "severidade": "alta",
      "evidencia": "token registrado em log",
      "recomendacao": "mascarar antes de registrar"
    }
  ],
  "incertezas": [],
  "proximo_passo_sugerido": "corrigir logging"
}
~~~

O contrato deve permitir status como concluído, bloqueado, falhou ou
precisa de aprovação. Não force um agente a produzir sucesso quando
faltam dados ou permissão.

---

## 10. Estado compartilhado e isolamento

Sistemas multiagentes precisam decidir o que compartilhar, com quem e por
quanto tempo.

| Modelo | Vantagem | Risco |
|---|---|---|
| Estado centralizado | Visão consistente | Gargalo e ponto único de falha |
| Estado por agente | Isolamento e simplicidade local | Reconciliação difícil |
| Event sourcing | Histórico auditável | Maior complexidade operacional |
| Quadro de tarefas | Visibilidade de progresso | Concorrência e dados obsoletos |
| Mensagens imutáveis | Rastreabilidade | Pode duplicar informação |

### 10.1. Princípios de compartilhamento

- Compartilhar apenas o necessário.
- Identificar dono de cada campo mutável.
- Registrar versão, origem e horário.
- Evitar sobrescrita silenciosa.
- Separar fatos confirmados de hipóteses.
- Aplicar controle de acesso a dados compartilhados.
- Definir retenção e remoção.

### 10.2. Conflitos de atualização

Dois agentes podem tentar modificar o mesmo estado ou arquivo.

Estratégias:

- Lock explícito para recurso exclusivo.
- Controle otimista de versão.
- Fila serial por recurso.
- Particionamento de responsabilidade.
- Proposta seguida de aplicação por único executor.
- Resolução humana quando o conflito for semântico.

O LLM não deve ser o único árbitro de um conflito de concorrência em dado
crítico. A infraestrutura deve preservar integridade.

---

## 11. Coordenação sequencial e paralela

### 11.1. Sequencial

Use quando a saída de uma tarefa é pré-requisito para a próxima.

~~~text
ANALISAR REQUISITO
       |
       v
PLANEJAR IMPLEMENTAÇÃO
       |
       v
IMPLEMENTAR
       |
       v
TESTAR
       |
       v
REVISAR
~~~

Vantagens: dependências claras e validações intermediárias.
Desvantagens: maior latência e propagação de erro entre etapas.

### 11.2. Paralela

Use quando subtarefas são independentes.

~~~text
                 +--> REVISÃO DE SEGURANÇA
                 |
IMPLEMENTAÇÃO ---+--> REVISÃO DE TESTES
                 |
                 +--> REVISÃO DE DOCUMENTAÇÃO
                         |
                         v
                    CONSOLIDAÇÃO
~~~

Vantagens: menor tempo de execução e especialização.
Desvantagens: custo maior, conflitos e necessidade de agregação.

Não paralelize por padrão. Primeiro prove que as tarefas não possuem
dependência de dados, escrita ou decisão.

---

## 12. Dependências, fan-out e fan-in

Fan-out distribui uma entrada para vários participantes. Fan-in reúne
seus resultados em uma etapa de consolidação.

~~~text
                +--> agente de frontend
REQUISITO ------+
                +--> agente de backend
                |
                +--> agente de dados
                        |
                        v
                    FAN-IN
                        |
                        v
                 PLANO CONSOLIDADO
~~~

### 12.1. Estratégias de consolidação

| Estratégia | Quando usar |
|---|---|
| União de resultados | Saídas independentes e compatíveis |
| Priorização por autoridade | Fontes ou agentes têm níveis definidos |
| Avaliador | Há critérios para escolher melhor proposta |
| Votação | Alternativas semelhantes e baixo risco |
| Escalonamento humano | Conflito material ou alto impacto |

Não faça fan-in apenas concatenando textos. O agregador deve conhecer o
contrato, deduplicar achados, preservar fontes e declarar divergências.

---

## 13. Conflitos, consenso e consolidação

Divergência não é necessariamente falha. Revisores independentes podem
encontrar problemas diferentes ou interpretar evidências de formas
distintas.

### 13.1. Tipos de conflito

| Tipo | Exemplo |
|---|---|
| Factual | Agentes citam versões diferentes do mesmo serviço |
| De escopo | Um agente altera arquivo fora da tarefa |
| De recurso | Dois agentes editam o mesmo arquivo |
| De prioridade | Segurança recomenda bloquear; produto recomenda lançar |
| De interpretação | Evidências suportam hipóteses distintas |

### 13.2. Processo de resolução

~~~text
IDENTIFICAR DIVERGÊNCIA
        |
        v
COLETAR EVIDÊNCIAS E PROVENIÊNCIA
        |
        v
APLICAR REGRA DETERMINÍSTICA OU CRITÉRIO
        |
        +-- resolvido --> consolidar
        |
        +-- não resolvido --> escalar para humano
~~~

Consenso não deve ser medido apenas por quantidade de agentes que
concordam. Agentes podem repetir a mesma premissa errada. Autoridade da
fonte, testes e critérios objetivos são mais relevantes que votação pura.

---

## 14. Falhas, retries e recuperação

Cada agente e cada mensagem pode falhar. A orquestração precisa distinguir
falha da tarefa, falha de comunicação, bloqueio de autorização e ausência
de dados.

| Condição | Resposta apropriada |
|---|---|
| Agente indisponível | Retry limitado ou fallback |
| Tool temporariamente falha | Retry conforme idempotência |
| Resultado inválido | Solicitar correção ou rejeitar |
| Permissão negada | Escalar ou encerrar sem repetir |
| Dependência falhou | Bloquear tarefas dependentes |
| Prazo excedido | Cancelar, replanejar ou escalar |
| Conflito crítico | Suspender aplicação e pedir decisão |

### 14.1. Compensação e rollback

Em workflows com efeitos colaterais, pode ser necessário compensar uma
ação já concluída. Compensação não é sempre um rollback perfeito.

Exemplo:

~~~text
CRIAR RESERVA --> FALHA AO COBRAR
       |
       v
COMPENSAR: cancelar a reserva, se a política permitir
~~~

Projete operações idempotentes, checkpoints e identificadores de
correlação. Nunca assuma que repetir uma sequência de escrita é seguro.

### 14.2. Circuit breaker e limites

Quando uma dependência falha repetidamente, continuar a chamá-la pode
piorar o incidente. Um circuit breaker interrompe chamadas por período
definido e permite recuperação controlada.

O orquestrador também deve limitar:

- Número total de agentes.
- Profundidade de delegação.
- Tempo por subtarefa.
- Orçamento de tokens e chamadas.
- Número de retries.
- Operações externas por execução.

---

## 15. Aprovação humana e limites de autonomia

A distribuição de tarefas não elimina responsabilidade humana. Ações de
alto impacto devem ter pontos explícitos de decisão.

~~~text
AGENTES INVESTIGAM E PROPÕEM
            |
            v
ORQUESTRADOR CONSOLIDA E EXPLICA IMPACTO
            |
            v
HUMANO APROVA, REJEITA OU AJUSTA
            |
            v
EXECUTOR AUTORIZADO APLICA AÇÃO EXATA
~~~

Aprovação é especialmente indicada para:

- Alterações em produção.
- Mudança de permissões.
- Publicação externa.
- Operações financeiras.
- Exclusão de dados.
- Decisões com impacto jurídico, regulatório ou reputacional.
- Conflitos que não podem ser resolvidos por critérios objetivos.

A aprovação deve estar vinculada à ação concreta, seus argumentos, alvo e
efeitos esperados.

---

## 16. Custo, latência e observabilidade

Cada agente adiciona custo de modelo, contexto, tools, comunicação e
coordenação. A orquestração deve medir benefício, não apenas atividade.

| Dimensão | Pergunta |
|---|---|
| Qualidade | Melhorou a taxa de conclusão correta? |
| Custo | Qual é o custo por execução bem-sucedida? |
| Latência | O fan-out reduziu tempo suficiente? |
| Confiabilidade | Onde ocorrem falhas e bloqueios? |
| Segurança | Que ações foram bloqueadas ou aprovadas? |
| Eficiência | Há agentes ou contextos redundantes? |

### 16.1. Trace de execução

~~~text
EXECUÇÃO exec-42
|
+-- plano v3
+-- tarefa t1: investigador -> concluída
+-- tarefa t2: implementador -> concluída
+-- tarefa t3: testes -> falhou
+-- tarefa t4: segurança -> concluída
+-- aprovação a1: pendente
+-- consolidação: bloqueada por t3
~~~

Registre correlação entre tarefa, agente, tool, mensagens, artefatos e
aprovações. Sem esse trace, depurar uma execução distribuída torna-se
especulação.

---

## 17. Multiagentes no Codex

No Codex, a coordenação pode ocorrer por divisão explícita de tarefas,
uso de agentes especializados, Skills, instruções de repositório e
ferramentas autorizadas pelo ambiente.

Princípios aplicáveis:

- Delegar apenas quando o subresultado tem valor claro.
- Dar a cada participante contexto e permissões mínimos.
- Definir arquivos ou recursos de propriedade exclusiva.
- Consolidar alterações antes de aplicar mudanças concorrentes.
- Exigir validações e evidências no retorno.
- Manter a decisão final e ações externas sob controles adequados.

~~~text
TAREFA COMPLEXA
      |
      v
ORQUESTRADOR
      |
      +-- analista: investigação somente leitura
      +-- implementador: alteração local autorizada
      +-- testador: execução de validações
      +-- revisor: análise independente
      |
      v
RELATÓRIO E ENTREGA CONSOLIDADOS
~~~

O uso de múltiplos agentes não substitui a necessidade de versionamento,
testes, revisão humana e permissões efetivas do repositório e ambiente.

---

## 18. Antipatterns

### 18.1. Multiagentes por moda

Dividir uma tarefa simples em muitos agentes aumenta custo e latência sem
benefício.

Melhoria: começar com agente único e adicionar separação só quando houver
evidência de necessidade.

### 18.2. Papéis sobrepostos

Dois agentes possuem o mesmo objetivo, mesmas tools e mesmo contexto, mas
produzem respostas diferentes sem critério de consolidação.

Melhoria: definir responsabilidade, contrato e dono de decisão.

### 18.3. Estado compartilhado sem propriedade

Qualquer agente pode sobrescrever qualquer campo.

Melhoria: atribuir dono, versão e regra de transição a cada estado.

### 18.4. Paralelismo com escrita concorrente

Vários agentes alteram o mesmo arquivo ou recurso simultaneamente.

Melhoria: particionar escopo, serializar escrita ou usar executor único.

### 18.5. Handoff sem contrato

A responsabilidade é transferida sem resumo, pendências ou critérios de
encerramento.

Melhoria: usar mensagem estruturada de transferência.

### 18.6. Consolidação por cópia e cola

O orquestrador junta todas as respostas sem reconciliar contradições,
duplicação ou evidências.

Melhoria: validar contratos, deduplicar e declarar divergências.

### 18.7. Autonomia sem orçamento

Agentes podem delegar e chamar tools indefinidamente.

Melhoria: definir limites de tempo, custo, profundidade, retries e
condições de parada.

---

## 19. Glossário técnico

| Termo | Definição |
|---|---|
| Orquestração | Coordenação de tarefas, agentes e estado |
| Multiagentes | Sistema composto por agentes com papéis distintos |
| Orquestrador | Componente que planeja, distribui e consolida |
| Delegation | Solicitação de subresultado mantendo responsabilidade |
| Handoff | Transferência de responsabilidade a outro agente |
| Routing | Direcionamento de solicitação ao destino adequado |
| Supervisor | Componente que monitora e coordena participantes |
| Fan-out | Distribuição de trabalho para vários participantes |
| Fan-in | Consolidação de múltiplos resultados |
| Correlação | Identificador que liga eventos da mesma execução |
| Checkpoint | Estado persistido para retomada segura |
| Compensação | Ação para mitigar efeito de operação anterior |
| Circuit breaker | Interrupção controlada de chamadas a dependência falha |
| Conflito | Divergência de estado, recurso, fato ou decisão |

---

## 20. Material complementar

### Referências

- OpenAI Codex:  
  https://developers.openai.com/codex/

- OpenAI Agents SDK:  
  https://openai.github.io/openai-agents-js/

- OpenAI Agents SDK — Python:  
  https://openai.github.io/openai-agents-python/

- Model Context Protocol:  
  https://modelcontextprotocol.io/

- Agent Skills:  
  https://agentskills.io/

Arquiteturas de agentes, SDKs e recursos de orquestração evoluem. Ao
implementar, valide decisões no runtime escolhido e em cenários próximos
ao ambiente real.

---

## 21. Exercícios de fixação

### Questão 01

Qual afirmação define melhor orquestração?

- A) Executar todas as tarefas com o mesmo agente.
- B) Coordenar explicitamente tarefas, agentes, estado e controles.
- C) Aumentar a quantidade de prompts.
- D) Substituir validações determinísticas por votação.

Resposta:

### Questão 02

Quando múltiplos agentes são mais justificáveis?

- A) Sempre que existir um LLM.
- B) Quando há especialidades, permissões ou tarefas independentes com benefício mensurável.
- C) Apenas para tarefas que não possuem ferramentas.
- D) Quando não existem critérios de sucesso.

Resposta:

### Questão 03

Qual é a principal diferença entre delegation e handoff?

- A) Não há diferença.
- B) Delegation mantém responsabilidade no delegante; handoff a transfere.
- C) Handoff é sempre uma tool.
- D) Delegation não produz resultado.

Resposta:

### Questão 04

Qual elemento é essencial em uma mensagem entre agentes?

- A) Texto livre sem identificação.
- B) Identificador de correlação e contrato de entrada e saída.
- C) Acesso irrestrito a todos os sistemas.
- D) Histórico integral de todas as conversas.

Resposta:

### Questão 05

Quando tarefas devem ser paralelizadas?

- A) Sempre, para parecer mais rápido.
- B) Somente quando independência, custo e riscos forem avaliados.
- C) Quando todas editam o mesmo arquivo.
- D) Quando não é possível consolidar resultados.

Resposta:

### Questão 06 — Discursiva

Explique a diferença entre Routing, Supervisor, Delegation e Handoff.
Apresente um exemplo aplicado a suporte técnico.

Resposta:

---

### Questão 07 — Discursiva

Por que um sistema multiagentes precisa de contratos de mensagem e
identificadores de correlação? Explique os impactos em qualidade,
segurança e observabilidade.

Resposta:

---

### Questão 08 — Discursiva

Dois agentes apresentaram diagnósticos conflitantes sobre um incidente.
Descreva um processo para resolver a divergência sem depender apenas de
votação entre modelos.

Resposta:

---

### Questão 09 — Estudo de caso

Uma organização quer criar um sistema para implementar funcionalidades
aprovadas em um monorepo com frontend, API, banco e documentação.

O sistema deve:

- Analisar requisito e impactos.
- Elaborar plano.
- Implementar alterações locais autorizadas.
- Executar testes.
- Revisar segurança e qualidade.
- Atualizar documentação.
- Exigir aprovação humana antes de operações externas ou produção.

#### Parte A — Arquitetura

Defina os agentes, suas responsabilidades, tools, permissões e
restrições.

Resposta:

#### Parte B — Orquestração

Represente as dependências, pontos de fan-out e fan-in, validações e
aprovação humana.

Resposta:

~~~text
INSIRA O DIAGRAMA AQUI
~~~

#### Parte C — Estado e comunicação

Defina uma mensagem de delegation e os campos que o estado central deve
manter.

Resposta:

#### Critérios de avaliação da questão 09

| Critério | Pontuação |
|---|---:|
| Papéis e permissões | 0,6 |
| Orquestração e dependências | 0,6 |
| Estado e contratos de comunicação | 0,5 |
| Segurança e aprovação | 0,3 |
| Total | 2,0 |

---

### Questão 10 — Estudo de caso

Um agente supervisor coordena análise de um incidente de produção.
Investigador de logs, especialista de banco e especialista de segurança
executam em paralelo. O serviço de logs está indisponível, o especialista
de banco encontrou uma hipótese e o de segurança identificou possível
exposição de token.

#### Parte A — Decisão

Explique quais tarefas podem continuar, quais devem ser bloqueadas e
quais exigem escalonamento.

Resposta:

#### Parte B — Recuperação

Defina estratégias de retry, fallback, checkpoint e circuit breaker.

Resposta:

#### Parte C — Consolidação

Explique como o supervisor deve apresentar fatos, hipóteses, riscos e
próximas ações à pessoa responsável.

Resposta:

#### Critérios de avaliação da questão 10

| Critério | Pontuação |
|---|---:|
| Decisão e priorização | 0,6 |
| Recuperação de falhas | 0,5 |
| Consolidação e evidências | 0,5 |
| Segurança e escalonamento | 0,4 |
| Total | 2,0 |

---

## 22. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Explicar o objetivo de orquestração.
- [ ] Avaliar se multiagentes são necessários.
- [ ] Definir papéis e limites de agentes.
- [ ] Decompor objetivo em subtarefas verificáveis.
- [ ] Diferenciar delegation, handoff, routing e supervisor.
- [ ] Projetar contratos de comunicação.
- [ ] Usar correlação e rastreabilidade.
- [ ] Definir estratégia de estado compartilhado.
- [ ] Identificar conflitos de concorrência.
- [ ] Escolher sequencial, paralela ou híbrida.
- [ ] Compreender fan-out e fan-in.
- [ ] Projetar consolidação e resolução de conflitos.
- [ ] Tratar falhas, retries e compensações.
- [ ] Aplicar aprovação humana e limites de autonomia.
- [ ] Medir custo, latência e qualidade.
- [ ] Aplicar os conceitos no Codex.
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

## 23. Cronograma da formação

| Módulo | Conteúdo | Status | Nota |
|---|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Concluído | 8,0 |
| 02 | Arquitetura e Design Patterns | Em estudo | - |
| 03 | LLMs, Context Engineering e Instructions | Em estudo | - |
| 04 | Tools e Function Calling | Em estudo | - |
| 05 | Memória, estado e RAG | Em estudo | - |
| 06 | Skills e MCP | Em estudo | - |
| 07 | Orquestração e multiagentes | Em estudo | - |
| 08 | Segurança e autonomia | Pendente | - |
| 09 | Estrutura de agentes no Codex | Pendente | - |
| 10 | Desenvolvimento do primeiro agente | Pendente | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 08 — Segurança e autonomia.

Conteúdo previsto:

- Ameaças em sistemas agênticos.
- Prompt injection e exfiltração.
- Identidade, autorização e menor privilégio.
- Guardrails e políticas.
- Autonomia progressiva.
- Aprovação humana.
- Auditoria e resposta a incidentes.

---

## Resumo do módulo

Orquestração é a disciplina de coordenar agentes, tarefas, estado,
ferramentas e controles para atingir um objetivo com previsibilidade.

Sistemas multiagentes são úteis quando há especialidades, permissões ou
subtarefas independentes que justificam a complexidade adicional. Eles
não devem ser a primeira escolha por padrão.

Delegation, Handoff, Routing e Supervisor representam formas diferentes
de distribuir responsabilidade. Comunicação precisa de contratos,
correlação e evidências; estado compartilhado precisa de propriedade,
versionamento e regras de concorrência.

Paralelização reduz latência apenas quando tarefas são realmente
independentes. Fan-in exige consolidação criteriosa, não cópia de texto.
Falhas, conflitos e operações externas devem possuir checkpoints, limites,
compensação e pontos de escalonamento.

No Codex, a divisão de trabalho deve continuar respeitando contexto
mínimo, permissões efetivas, propriedade de recursos, validações e revisão
humana. Antes de criar múltiplos agentes, pergunte: qual problema de
coordenação está sendo resolvido e como o benefício será medido?

