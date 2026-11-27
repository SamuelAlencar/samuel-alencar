# Módulo 02 — Arquitetura e Design Patterns de Agentes de IA

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex
**Módulo:** 02 de 12
**Duração estimada:** 120 a 180 minutos
**Modalidade:** Teórica e conceitual
**Nível:** Intermediário
**Pré-requisito:** Módulo 01 — Fundamentos e anatomia de agentes de IA

---

## Sumário

1. Objetivos de aprendizagem
2. Revisão do módulo anterior
3. Fundamentos da arquitetura de agentes
4. Camadas de uma arquitetura agêntica
5. Agentic Workflows versus Agents
6. Single Agent Architecture
7. Prompt Chaining
8. Routing Pattern
9. Parallelization Pattern
10. ReAct Pattern
11. Plan-and-Execute Pattern
12. Reflection Pattern
13. Evaluator-Optimizer Pattern
14. Supervisor Pattern
15. Handoff Pattern
16. Orchestrator-Workers Pattern
17. Arquitetura orientada a eventos
18. Arquiteturas híbridas
19. Comunicação entre agentes
20. Gerenciamento de falhas
21. Critérios de seleção arquitetural
22. Arquitetura aplicada ao Codex
23. Estudo de caso — Sistema de engenharia de software
24. Documentação de decisões arquiteturais
25. Principais antipatterns
26. Glossário técnico
27. Material complementar
28. Exercícios de fixação
29. Critérios de conclusão
30. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Compreender os fundamentos da arquitetura de agentes.
- Identificar as responsabilidades de cada camada arquitetural.
- Diferenciar workflows agênticos de agentes autônomos.
- Compreender arquiteturas Single Agent e Multi-Agent.
- Conhecer os principais padrões de arquitetura agêntica.
- Identificar vantagens e limitações de cada padrão.
- Compreender mecanismos de comunicação entre agentes.
- Compreender delegação e transferência de responsabilidades.
- Projetar mecanismos de supervisão e avaliação.
- Identificar estratégias de recuperação de falhas.
- Selecionar uma arquitetura adequada ao problema.
- Projetar sistemas agênticos conceitualmente.
- Compreender como esses conceitos podem ser aplicados ao Codex.

Neste módulo, ainda não implementaremos agentes.

O objetivo será desenvolver a capacidade de tomar decisões
arquiteturais antes de iniciar a construção de um sistema.

Os padrões apresentados não constituem uma taxonomia universal.

Diferentes frameworks e autores podem utilizar nomes distintos
para arquiteturas semelhantes.

---

## 2. Revisão do módulo anterior

No módulo anterior, estudamos a anatomia de um agente de IA.

```text
AGENTE DE IA
|
+-- LLM
+-- Instructions
+-- Context
+-- Tools
+-- Skills
+-- Memory
+-- State
+-- Planning
+-- Guardrails
+-- Harness
```

Cada componente possui responsabilidades específicas.

| Componente | Responsabilidade |
|---|---|
| LLM | Interpretar informações e selecionar ações |
| Instructions | Definir o comportamento esperado |
| Context | Disponibilizar informações relevantes |
| Tools | Permitir a execução de operações |
| Skills | Disponibilizar procedimentos reutilizáveis |
| Memory | Recuperar informações |
| State | Representar a situação atual da execução |
| Planning | Organizar atividades para alcançar objetivos |
| Guardrails | Controlar e restringir operações |
| Harness | Coordenar a execução |

### 2.1. Resultado do módulo anterior

| Indicador | Resultado |
|---|---|
| Questões objetivas | 9 de 9 |
| Pontuação objetiva | 4,5 de 4,5 |
| Pontuação discursiva | 2,6 de 3,0 |
| Estudo de caso | 0,9 de 2,5 |
| Nota final | 8,0 de 10 |
| Situação | Aprovado |

### 2.2. Conceitos que precisam ser reforçados

Com base na avaliação anterior, devemos dedicar atenção especial
aos seguintes componentes:

- Definição de contexto operacional.
- Seleção de ferramentas.
- Definição de Skills.
- Gerenciamento de memória.
- Gerenciamento de estado.
- Definição de autonomia.
- Permissões e restrições.
- Critérios de sucesso.
- Condições de encerramento.

Esses conceitos serão utilizados novamente neste módulo.

### 2.3. Anatomia versus arquitetura

Existe uma diferença fundamental entre anatomia e arquitetura.

Anatomia responde:

> Quais componentes existem dentro de um agente?

Arquitetura responde:

> Como esses componentes são organizados, conectados e coordenados
> para alcançar determinado objetivo?

Uma analogia com desenvolvimento de software:

| Anatomia | Arquitetura |
|---|---|
| Controller | MVC |
| Service | Clean Architecture |
| Repository | Hexagonal Architecture |
| Database | Arquitetura de dados |
| Middleware | Organização das responsabilidades |
| Componentes individuais | Relacionamento entre componentes |

No módulo anterior, estudamos as peças.

Neste módulo, estudaremos como organizar essas peças.

---

## 3. Fundamentos da arquitetura de agentes

Arquitetura de agentes é a disciplina responsável por definir
como modelos, ferramentas, informações, mecanismos de controle
e componentes de execução interagem para alcançar objetivos.

Uma arquitetura deve responder às seguintes perguntas:

1. Quem recebe a solicitação?
2. Quem interpreta o objetivo?
3. Quem define o plano?
4. Quem seleciona as ferramentas?
5. Quem executa as operações?
6. Quem valida os resultados?
7. Quem controla as permissões?
8. Quem gerencia o estado?
9. Quem decide quando encerrar?
10. Como o sistema se recupera de falhas?

Essas responsabilidades podem estar concentradas em um único
agente ou distribuídas entre diferentes componentes.

### 3.1. Arquitetura básica

```text
+--------------------------------------+
|               USUÁRIO                |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|          INTERFACE DE ENTRADA        |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|            AGENT RUNTIME             |
|                                      |
|  Instructions                        |
|  Context                             |
|  State                               |
|  Planning                            |
|  Agent Loop                          |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|                 LLM                  |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|          TOOL EXECUTION LAYER        |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|          SISTEMAS EXTERNOS           |
|                                      |
|  APIs / Database / Files / Terminal  |
+--------------------------------------+
```

Esse diagrama representa uma visão simplificada.

Na prática, a comunicação entre o runtime, o modelo e as
ferramentas pode ocorrer repetidamente durante a execução.

### 3.2. Princípios arquiteturais

| Princípio | Aplicação |
|---|---|
| Separation of Concerns | Separar responsabilidades |
| Single Responsibility | Evitar agentes com objetivos excessivos |
| Least Privilege | Disponibilizar apenas permissões necessárias |
| Loose Coupling | Reduzir dependências entre componentes |
| High Cohesion | Agrupar responsabilidades relacionadas |
| Observability | Permitir rastreamento das operações |
| Fail-Safe | Interromper operações inseguras |
| Composability | Permitir reutilização de componentes |
| Simplicity | Evitar complexidade desnecessária |
| Testability | Permitir avaliação sistemática |

Esses princípios já são conhecidos na engenharia de software
tradicional.

A diferença é que precisamos aplicá-los em sistemas que possuem
componentes probabilísticos.

### 3.3. Complexidade arquitetural

Existe uma tendência de acreditar que utilizar mais agentes
significa construir um sistema mais inteligente.

Essa afirmação não é necessariamente verdadeira.

```text
MAIS AGENTES
     |
     +-- Mais chamadas ao modelo
     +-- Mais consumo de tokens
     +-- Mais comunicação
     +-- Mais gerenciamento de estado
     +-- Mais possibilidades de falhas
     +-- Mais complexidade operacional
```

Uma arquitetura mais complexa somente se justifica quando
produz benefícios mensuráveis.

Exemplos de benefícios:

- Maior qualidade dos resultados.
- Redução do tempo de execução.
- Melhor isolamento de responsabilidades.
- Melhor controle de permissões.
- Maior capacidade de especialização.
- Melhor aproveitamento do contexto.

Princípio fundamental:

**Comece com a arquitetura mais simples capaz de resolver
adequadamente o problema.**

---

## 4. Camadas de uma arquitetura agêntica

Assim como aplicações tradicionais podem possuir camadas de
apresentação, domínio, aplicação e infraestrutura, sistemas
agênticos também podem ser organizados em camadas.

### 4.1. Arquitetura de referência

```text
+-------------------------------------------+
|           PRESENTATION LAYER              |
|                                           |
|  Chat / Web / CLI / API / Mobile          |
+---------------------+---------------------+
                      |
                      v
+-------------------------------------------+
|           ORCHESTRATION LAYER             |
|                                           |
|  Routing / Planning / Delegation          |
|  Workflow / Agent Coordination           |
+---------------------+---------------------+
                      |
                      v
+-------------------------------------------+
|             INTELLIGENCE LAYER            |
|                                           |
|  LLM / Instructions / Decision Making     |
+---------------------+---------------------+
                      |
                      v
+-------------------------------------------+
|              CAPABILITY LAYER             |
|                                           |
|  Tools / Skills / Integrations            |
+---------------------+---------------------+
                      |
                      v
+-------------------------------------------+
|               KNOWLEDGE LAYER             |
|                                           |
|  Context / Memory / Documents / RAG       |
+---------------------+---------------------+
                      |
                      v
+-------------------------------------------+
|             INFRASTRUCTURE LAYER          |
|                                           |
|  Database / Filesystem / APIs / Runtime   |
+-------------------------------------------+

SECURITY, STATE, OBSERVABILITY AND EVALUATION
ARE CROSS-CUTTING CONCERNS.
```

Essa organização é um modelo didático.

As camadas não precisam necessariamente ser implementadas
como serviços independentes ou executadas nessa ordem.

### 4.2. Presentation Layer

Camada responsável pela interação com usuários ou outros sistemas.

Exemplos:

- Interface conversacional.
- Aplicação web.
- Aplicação mobile.
- API REST.
- Interface de linha de comando.
- Integração com sistemas corporativos.

No Codex, a interface desktop, a CLI e as integrações com
ambientes de desenvolvimento podem exercer esse papel.

### 4.3. Orchestration Layer

Camada responsável pela coordenação das atividades.

Responsabilidades:

- Selecionar agentes.
- Distribuir tarefas.
- Definir dependências.
- Coordenar workflows.
- Gerenciar transferências de responsabilidade.
- Consolidar resultados.
- Controlar condições de encerramento.

Essa camada será especialmente importante em sistemas
multiagentes.

### 4.4. Intelligence Layer

Camada responsável pelas capacidades de interpretação e decisão.

Pode incluir:

- Modelos de linguagem.
- Instruções dos agentes.
- Interpretação de objetivos.
- Formulação de hipóteses.
- Planejamento.
- Classificação.
- Avaliação de informações.

### 4.5. Capability Layer

Camada responsável pelas capacidades operacionais.

```text
CAPABILITY LAYER
|
+-- Tools
|   +-- Filesystem
|   +-- Terminal
|   +-- Database
|   +-- APIs
|
+-- Skills
|   +-- Code Review
|   +-- Debugging
|   +-- Architecture Analysis
|
+-- Integrations
    +-- GitHub
    +-- Azure DevOps
    +-- MCP Servers
```

Uma Skill pode orientar a utilização de diversas ferramentas.

Uma ferramenta também pode ser utilizada por diferentes Skills.

### 4.6. Knowledge Layer

Camada responsável pela disponibilização de informações.

Exemplos:

- Documentação técnica.
- Regras de negócio.
- Histórico de decisões.
- Memória de execuções anteriores.
- Bases de conhecimento.
- Bancos vetoriais.
- Mecanismos de recuperação de documentos.

### 4.7. Infrastructure Layer

Camada responsável pelos recursos computacionais.

Pode incluir:

- Runtime.
- Sistema operacional.
- Containers.
- Banco de dados.
- Filas.
- Armazenamento.
- Serviços de rede.
- APIs externas.

### 4.8. Cross-Cutting Concerns

São responsabilidades transversais que afetam diferentes
camadas da arquitetura.

```text
+--------------------------------------+
| PRESENTATION                         |
+--------------------------------------+
| ORCHESTRATION                        |
+--------------------------------------+
| INTELLIGENCE                         |
+--------------------------------------+
| CAPABILITIES                         |
+--------------------------------------+
| KNOWLEDGE                            |
+--------------------------------------+
| INFRASTRUCTURE                       |
+--------------------------------------+

Responsabilidades transversais:

- Security
- Authorization
- State Management
- Observability
- Error Handling
- Evaluation
- Cost Management
- Audit
```

Segurança, por exemplo, não deve existir apenas em uma camada.

Ela precisa ser considerada em toda a arquitetura.

---

## 5. Agentic Workflows versus Agents

Antes de estudar os padrões arquiteturais, precisamos
diferenciar workflows agênticos de agentes.

### 5.1. Agentic Workflow

Um workflow agêntico utiliza modelos de inteligência artificial
dentro de um fluxo previamente estabelecido.

```text
ENTRADA
   |
   v
ETAPA 1 - LLM
   |
   v
ETAPA 2 - VALIDAÇÃO
   |
   v
ETAPA 3 - LLM
   |
   v
ETAPA 4 - CONSOLIDAÇÃO
   |
   v
RESULTADO
```

O desenvolvedor controla predominantemente a sequência
das operações.

Exemplo:

1. Receber uma especificação de software.
2. Utilizar um LLM para extrair requisitos.
3. Validar a estrutura dos requisitos.
4. Utilizar outro LLM para gerar casos de teste.
5. Consolidar os resultados.

Embora utilize inteligência artificial, o fluxo principal
foi definido antecipadamente.

### 5.2. Agent

Um agente possui maior liberdade para selecionar ações
durante a execução.

```text
OBJETIVO
   |
   v
AGENTE <----------------------+
   |                          |
   v                          |
SELECIONAR AÇÃO               |
   |                          |
   v                          |
EXECUTAR                      |
   |                          |
   v                          |
OBSERVAR RESULTADO -----------+
   |
   v
ENCERRAR
```

O agente pode decidir:

- Qual ferramenta utilizar.
- Qual informação recuperar.
- Qual hipótese investigar.
- Qual atividade executar.
- Se precisa revisar sua estratégia.
- Se possui informações suficientes para concluir.

### 5.3. Comparação

| Característica | Workflow | Agent |
|---|---|---|
| Fluxo principal | Predefinido | Adaptável |
| Controle | Desenvolvedor | Runtime e modelo |
| Previsibilidade | Maior | Menor |
| Flexibilidade | Menor | Maior |
| Custo | Mais previsível | Mais variável |
| Testabilidade | Geralmente mais simples | Geralmente mais complexa |
| Autonomia | Menor | Maior |
| Recuperação de imprevistos | Regras programadas | Regras e adaptação |

### 5.4. Arquitetura híbrida

Na prática, podemos combinar os dois modelos.

```text
WORKFLOW DETERMINÍSTICO
|
+-- Validar solicitação
+-- Verificar permissões
+-- Executar agente investigador
|   |
|   +-- Agent Loop
|   +-- Tools
|   +-- Planning
|
+-- Validar resultado
+-- Solicitar aprovação humana
+-- Registrar auditoria
```

O agente possui autonomia dentro de uma etapa controlada.

Essa abordagem permite aproveitar a flexibilidade da IA
sem perder o controle do fluxo principal.

---

## 6. Single Agent Architecture

Single Agent Architecture é uma arquitetura na qual um único
agente concentra as responsabilidades de interpretação,
planejamento, seleção de ações e execução.

### 6.1. Estrutura

```text
USUÁRIO
   |
   v
+-----------------------------+
|        SINGLE AGENT         |
|                             |
|  Instructions               |
|  Context                    |
|  Planning                   |
|  Memory                     |
|  State                      |
+--------------+--------------+
               |
       +-------+-------+
       |       |       |
       v       v       v
     Tool A  Tool B  Tool C
               |
               v
            RESULTADO
```

Um único agente pode possuir diversas ferramentas e Skills.

Isso não significa que ele precisa executar apenas uma ação.

Ele pode realizar múltiplas operações dentro de um Agent Loop.

### 6.2. Exemplo

Agente especializado em revisão de código.

```text
CODE REVIEWER
|
+-- Skills
|   +-- TypeScript Review
|   +-- Security Review
|   +-- Clean Code
|   +-- Dependency Analysis
|
+-- Tools
|   +-- Filesystem
|   +-- Git
|   +-- Linter
|   +-- Static Analyzer
|
+-- Output
    +-- Code Review Report
```

O agente consegue realizar diferentes tipos de análise
sem precisar delegar atividades para outros agentes.

### 6.3. Vantagens

- Menor complexidade arquitetural.
- Menor necessidade de comunicação.
- Gerenciamento de estado mais simples.
- Menor custo operacional em muitos cenários.
- Maior facilidade de implementação.
- Maior facilidade de depuração.
- Menor risco de conflitos entre agentes.

### 6.4. Desvantagens

- Acúmulo excessivo de responsabilidades.
- Contexto potencialmente muito grande.
- Dificuldade de especialização em tarefas extensas.
- Possível competição entre instruções.
- Limitações de paralelização.
- Maior concentração de permissões.

### 6.5. Quando utilizar

- Tarefas bem delimitadas.
- Investigações técnicas.
- Revisão de código.
- Análise de documentação.
- Diagnóstico de problemas.
- Projetos iniciais de agentes.
- Provas de conceito.

### 6.6. Quando evoluir

Considere distribuir responsabilidades quando houver evidências
de que um único agente não atende adequadamente aos requisitos.

Exemplos:

- Excesso de contexto.
- Necessidade de isolamento de permissões.
- Tarefas independentes que poderiam ser paralelizadas.
- Especialidades muito distintas.
- Necessidade de avaliação independente.

Não evolua para multiagentes apenas porque o projeto cresceu.

Primeiro identifique qual problema arquitetural precisa
ser resolvido.

---

## 7. Prompt Chaining

Prompt Chaining é um padrão no qual uma tarefa é dividida
em etapas sequenciais.

A saída de uma etapa é utilizada como entrada da próxima.

Também pode ser chamado de encadeamento de prompts.

### 7.1. Estrutura

```text
ENTRADA
   |
   v
+------------------+
|     ETAPA 1      |
|   INTERPRETAR    |
+--------+---------+
         |
         v
+------------------+
|     ETAPA 2      |
|     ANALISAR     |
+--------+---------+
         |
         v
+------------------+
|     ETAPA 3      |
|     PRODUZIR     |
+--------+---------+
         |
         v
+------------------+
|     ETAPA 4      |
|     VALIDAR      |
+--------+---------+
         |
         v
      RESULTADO
```

Cada etapa pode utilizar:

- O mesmo modelo.
- Modelos diferentes.
- Instruções diferentes.
- Ferramentas diferentes.
- Validações programáticas.
- Agentes especializados.

Prompt Chaining não exige necessariamente múltiplos agentes.

### 7.2. Exemplo aplicado à engenharia de software

Objetivo: transformar um requisito de negócio em uma
especificação técnica.

```text
REQUISITO DE NEGÓCIO
         |
         v
EXTRAÇÃO DE REQUISITOS
         |
         v
ANÁLISE DE REGRAS DE NEGÓCIO
         |
         v
ESPECIFICAÇÃO TÉCNICA
         |
         v
CRITÉRIOS DE ACEITE
         |
         v
CASOS DE TESTE
         |
         v
DOCUMENTAÇÃO FINAL
```

### 7.3. Sequential Agents

Quando cada etapa é executada por um agente independente,
podemos utilizar uma arquitetura de agentes sequenciais.

```text
REQUIREMENTS ANALYST
         |
         v
SOFTWARE ARCHITECT
         |
         v
SOFTWARE ENGINEER
         |
         v
QA ENGINEER
         |
         v
RESULTADO FINAL
```

A diferença é que cada agente pode possuir seu próprio contexto,
instruções, ferramentas e permissões.

### 7.4. Validation Gates

Uma melhoria importante consiste em adicionar pontos
de validação entre as etapas.

```text
ETAPA 1
   |
   v
VALIDATION GATE
   |
   +-- Inválido --> Corrigir ou interromper
   |
   v
ETAPA 2
   |
   v
VALIDATION GATE
   |
   +-- Inválido --> Corrigir ou interromper
   |
   v
RESULTADO
```

Uma Validation Gate pode ser implementada utilizando:

- Validação de schema.
- Testes automatizados.
- Regras de negócio.
- Avaliação por outro modelo.
- Aprovação humana.

Sempre que possível, utilize validações determinísticas
para critérios objetivos.

### 7.5. Vantagens

- Fluxo previsível.
- Separação de responsabilidades.
- Facilidade de rastreamento.
- Facilidade de validação intermediária.
- Possibilidade de reutilizar etapas.

### 7.6. Desvantagens

- Maior latência em fluxos extensos.
- Dependência entre etapas.
- Propagação de erros.
- Menor flexibilidade.
- Possível perda de informações entre etapas.

### 7.7. Quando utilizar

Quando o problema pode ser dividido em etapas conhecidas
e relativamente estáveis.

Exemplos:

- Geração de documentação.
- Análise de requisitos.
- Processamento de documentos.
- Geração de casos de teste.
- Classificação seguida de transformação.

---

## 8. Routing Pattern

Routing é um padrão no qual uma solicitação é classificada
e direcionada para o componente mais adequado.

### 8.1. Estrutura

```text
SOLICITAÇÃO
     |
     v
+-------------------+
|      ROUTER       |
+---------+---------+
          |
    +-----+-----+-----------+
    |           |           |
    v           v           v
 FRONTEND     BACKEND     DATABASE
  AGENT        AGENT       AGENT
    |           |           |
    +-----------+-----------+
                |
                v
             RESULTADO
```

O Router é responsável por selecionar o destino.

Ele não precisa executar a tarefa principal.

### 8.2. Tipos de Routing

#### Routing determinístico

Utiliza regras programadas.

```text
Se categoria = frontend:
    Encaminhar para Frontend Agent.

Se categoria = backend:
    Encaminhar para Backend Agent.

Se categoria = database:
    Encaminhar para Database Agent.
```

É adequado quando as categorias são conhecidas e podem
ser identificadas de maneira confiável.

#### Routing baseado em LLM

Utiliza um modelo para interpretar semanticamente a solicitação.

Exemplo:

> A listagem de vendedores permanece vazia após selecionar
> uma loja de venda.

O modelo pode classificar a solicitação como:

```text
Categoria: Investigação de bug
Domínio inicial: Frontend
Possíveis dependências: Backend e banco de dados
```

Essa classificação é uma hipótese inicial, não uma
confirmação da causa raiz.

#### Routing híbrido

Combina regras determinísticas e classificação por IA.

```text
SOLICITAÇÃO
     |
     v
REGRAS PROGRAMADAS
     |
     +-- Categoria conhecida --> Destino definido
     |
     v
CLASSIFICAÇÃO POR LLM
     |
     v
VALIDAÇÃO DO DESTINO
     |
     v
AGENTE ESPECIALIZADO
```

### 8.3. Exemplo aplicado ao Venda Cantada

| Solicitação | Destino inicial |
|---|---|
| Corrigir layout do dashboard | Frontend Agent |
| Investigar erro em endpoint | Backend Agent |
| Analisar consulta lenta | Database Agent |
| Revisar permissões de acesso | Security Agent |
| Elaborar casos de teste | QA Agent |
| Avaliar pipeline | DevOps Agent |

### 8.4. Fallback

O Router precisa tratar solicitações que não consegue classificar.

```text
ROUTER
   |
   +-- Categoria conhecida --> Especialista
   |
   +-- Categoria ambígua --> Agente generalista
   |
   +-- Informação insuficiente --> Solicitar contexto
   |
   +-- Operação proibida --> Bloquear
```

### 8.5. Vantagens

- Especialização.
- Redução de contexto desnecessário.
- Melhor distribuição de responsabilidades.
- Possibilidade de utilizar modelos diferentes.
- Melhor isolamento de permissões.

### 8.6. Desvantagens

- Possibilidade de classificação incorreta.
- Necessidade de tratar ambiguidades.
- Complexidade adicional.
- Dependência da qualidade do Router.

### 8.7. Quando utilizar

Quando existem diferentes categorias de tarefas e cada
categoria possui um tratamento especializado.

---

## 9. Parallelization Pattern

Parallelization é um padrão no qual atividades independentes
são executadas simultaneamente.

### 9.1. Estrutura

```text
                 OBJETIVO
                    |
                    v
              ORCHESTRATOR
                    |
        +-----------+-----------+
        |           |           |
        v           v           v
     AGENT A     AGENT B     AGENT C
        |           |           |
        v           v           v
    RESULT A    RESULT B    RESULT C
        |           |           |
        +-----------+-----------+
                    |
                    v
                AGGREGATOR
                    |
                    v
              RESULTADO FINAL
```

O objetivo é aproveitar a independência entre atividades.

### 9.2. Exemplo

Objetivo: revisar a qualidade de uma aplicação.

```text
CODE REVIEW
|
+-- Agent A: Segurança
+-- Agent B: Performance
+-- Agent C: Qualidade de código
+-- Agent D: Arquitetura
+-- Agent E: Cobertura de testes
```

Cada agente realiza uma análise especializada.

Um componente consolida os resultados.

### 9.3. Sectioning

Sectioning divide o problema em partes independentes.

Exemplo:

```text
ANALISAR APLICAÇÃO
|
+-- Frontend
+-- Backend
+-- Banco de dados
+-- Infraestrutura
```

Cada agente analisa uma parte diferente.

### 9.4. Voting

Voting utiliza múltiplas avaliações sobre o mesmo problema.

```text
                MESMO PROBLEMA
                       |
          +------------+------------+
          |            |            |
          v            v            v
      REVIEWER A   REVIEWER B   REVIEWER C
          |            |            |
          +------------+------------+
                       |
                       v
               CONSOLIDAR PARECERES
```

Pode ser utilizado para comparar hipóteses ou identificar
divergências.

Entretanto, múltiplos agentes concordando não significa
necessariamente que a conclusão esteja correta.

Modelos semelhantes podem reproduzir os mesmos erros.

Evidências independentes continuam sendo necessárias.

### 9.5. Fan-out e Fan-in

Fan-out representa a distribuição de atividades.

Fan-in representa a consolidação dos resultados.

```text
              FAN-OUT
                 |
         +-------+-------+
         |       |       |
         v       v       v
         A       B       C
         |       |       |
         +-------+-------+
                 |
              FAN-IN
```

Esses conceitos também são utilizados em sistemas distribuídos.

### 9.6. Concorrência versus paralelismo

Concorrência significa gerenciar múltiplas atividades
que podem progredir de maneira sobreposta.

Paralelismo significa executar atividades simultaneamente.

Em sistemas agênticos, diferentes chamadas a modelos e
ferramentas podem ser concorrentes ou paralelas dependendo
da infraestrutura disponível.

### 9.7. Riscos de alterações concorrentes

Imagine dois agentes modificando o mesmo arquivo.

```text
AGENT A --> auth.service.ts
AGENT B --> auth.service.ts
```

Possíveis consequências:

- Conflitos de alterações.
- Perda de modificações.
- Implementações incompatíveis.
- Dificuldade de consolidação.
- Estado inconsistente.

Estratégias de mitigação:

- Separar responsabilidades por arquivos.
- Utilizar ambientes isolados.
- Utilizar branches ou worktrees independentes.
- Serializar operações de escrita.
- Consolidar alterações de maneira controlada.
- Executar testes de integração após a consolidação.

### 9.8. Vantagens

- Possível redução de latência.
- Especialização.
- Independência entre atividades.
- Possibilidade de avaliações complementares.
- Melhor distribuição de contexto.

### 9.9. Desvantagens

- Maior consumo total de tokens em muitos cenários.
- Maior complexidade de coordenação.
- Necessidade de consolidação.
- Possíveis conflitos.
- Limites de concorrência das APIs.
- Dificuldade de gerenciamento de estado.

### 9.10. Quando utilizar

Quando as atividades são suficientemente independentes
e o benefício justifica o custo adicional.

---

## 10. ReAct Pattern

ReAct significa Reasoning and Acting.

É um padrão que combina tomada de decisão, execução de ações
e observação dos resultados.

Foi apresentado na literatura de pesquisa sobre modelos
de linguagem em 2022.

### 10.1. Estrutura

```text
OBJETIVO
   |
   v
DECISÃO SOBRE A PRÓXIMA AÇÃO <-------+
   |                                |
   v                                |
ACTION                              |
   |                                |
   v                                |
OBSERVATION                         |
   |                                |
   v                                |
AVALIAR PROGRESSO                   |
   |                                |
   +-- Continuar -------------------+
   |
   v
FINAL ANSWER
```

O padrão permite que o agente adapte sua estratégia
conforme novas informações são encontradas.

### 10.2. Componentes conceituais

| Componente | Responsabilidade |
|---|---|
| Reasoning | Interpretar informações e selecionar ações |
| Action | Executar ou solicitar uma operação |
| Observation | Receber o resultado da operação |
| Evaluation | Avaliar o progresso |
| Termination | Determinar o encerramento |

Não é necessário acessar ou armazenar o raciocínio privado
interno de um modelo para implementar esse padrão.

Podemos registrar informações operacionais observáveis:

- Ação selecionada.
- Ferramenta utilizada.
- Parâmetros autorizados.
- Resultado obtido.
- Hipótese técnica resumida.
- Evidência encontrada.
- Próxima etapa.
- Motivo de encerramento.

### 10.3. Exemplo aplicado à investigação de bugs

Objetivo:

> Investigar por que uma API retorna HTTP 500.

```text
ITERAÇÃO 1
|
+-- Ação: Consultar logs.
+-- Observação: Erro relacionado ao Prisma.
+-- Próxima etapa: Investigar acesso ao banco.

ITERAÇÃO 2
|
+-- Ação: Analisar o serviço responsável.
+-- Observação: Campo obrigatório ausente.
+-- Próxima etapa: Verificar contrato da API.

ITERAÇÃO 3
|
+-- Ação: Analisar payload e validações.
+-- Observação: Divergência entre contrato e schema.
+-- Próxima etapa: Validar hipótese.

ITERAÇÃO 4
|
+-- Ação: Executar teste autorizado.
+-- Observação: Falha reproduzida.
+-- Próxima etapa: Consolidar diagnóstico.

RESULTADO
|
+-- Causa provável ou confirmada.
+-- Evidências.
+-- Recomendações.
+-- Limitações.
```

O agente não precisa conhecer antecipadamente todas
as etapas da investigação.

### 10.4. ReAct versus fluxo tradicional

```text
FLUXO TRADICIONAL

A --> B --> C --> D --> Resultado


REACT

A --> Observação
         |
         v
         C --> Observação
                  |
                  v
                  B --> Resultado
```

No ReAct, as próximas ações dependem das observações.

### 10.5. Vantagens

- Flexibilidade.
- Adaptação.
- Investigação incremental.
- Aproveitamento de resultados intermediários.
- Adequação a problemas desconhecidos.

### 10.6. Desvantagens

- Possibilidade de loops excessivos.
- Custo variável.
- Latência variável.
- Possibilidade de ações desnecessárias.
- Dificuldade de prever o fluxo completo.
- Dependência da qualidade das ferramentas.

### 10.7. Guardrails necessários

- Limite de iterações.
- Limite de tempo.
- Limite de chamadas a ferramentas.
- Limite de consumo de tokens.
- Detecção de ações repetidas.
- Validação de permissões.
- Critérios de sucesso.
- Condições de encerramento.

### 10.8. Quando utilizar

- Investigação de bugs.
- Diagnóstico de incidentes.
- Pesquisa técnica.
- Análise exploratória.
- Investigação de problemas de performance.
- Tarefas cujo caminho não é conhecido antecipadamente.

---

## 11. Plan-and-Execute Pattern

Plan-and-Execute é um padrão que separa o planejamento
da execução.

Primeiramente, o sistema elabora um plano.

Posteriormente, executa as atividades planejadas.

### 11.1. Estrutura

```text
OBJETIVO
   |
   v
+--------------------+
|      PLANNER       |
+---------+----------+
          |
          v
+--------------------+
|        PLAN        |
|                    |
|  1. Atividade A    |
|  2. Atividade B    |
|  3. Atividade C    |
+---------+----------+
          |
          v
+--------------------+
|      EXECUTOR      |
+---------+----------+
          |
          v
+--------------------+
|      VALIDATOR     |
+---------+----------+
          |
          v
       RESULTADO
```

Planner e Executor podem ser:

- Componentes do mesmo agente.
- Chamadas distintas ao mesmo modelo.
- Agentes especializados.
- Serviços independentes.

### 11.2. Exemplo

Objetivo: implementar um novo campo em um formulário.

```text
PLANNER
|
+-- 1. Analisar requisitos.
+-- 2. Identificar componentes afetados.
+-- 3. Avaliar alterações no banco.
+-- 4. Atualizar contrato da API.
+-- 5. Implementar backend.
+-- 6. Implementar frontend.
+-- 7. Implementar testes.
+-- 8. Validar critérios de aceite.
+-- 9. Atualizar documentação.
```

O Executor recebe o plano e realiza as atividades
dentro das permissões estabelecidas.

### 11.3. Replanning

Um plano pode se tornar inválido durante a execução.

Exemplo:

```text
PLANO ORIGINAL
|
+-- Adicionar coluna ao banco.
+-- Atualizar schema Prisma.
+-- Atualizar API.
+-- Atualizar frontend.
```

Durante a investigação, o agente descobre que a coluna
já existe.

O plano precisa ser atualizado.

```text
EXECUTOR
   |
   v
IDENTIFICAR IMPREVISTO
   |
   v
REPLANNER
   |
   v
ATUALIZAR PLANO
   |
   v
CONTINUAR EXECUÇÃO
```

O Replanning permite adaptar o planejamento sem abandonar
a organização geral da tarefa.

### 11.4. Representação do estado do plano

| ID | Atividade | Dependência | Status |
|---|---|---|---|
| T01 | Analisar requisitos | Nenhuma | Concluído |
| T02 | Analisar arquitetura | T01 | Concluído |
| T03 | Atualizar backend | T02 | Em execução |
| T04 | Atualizar frontend | T03 | Pendente |
| T05 | Executar testes | T03 e T04 | Pendente |

Esse estado pode ser armazenado pelo runtime.

### 11.5. ReAct versus Plan-and-Execute (PAREI AQUI)

| Característica | ReAct | Plan-and-Execute |
|---|---|---|
| Planejamento | Incremental | Explícito |
| Estratégia | Adaptada a cada observação | Plano inicial e revisões |
| Previsibilidade | Menor | Geralmente maior |
| Controle de progresso | Baseado nas ações | Baseado nas atividades |
| Adequação | Investigação | Tarefas estruturáveis |
| Replanejamento | Natural ao ciclo | Etapa explícita |

Os dois padrões podem ser combinados.

Um Executor pode utilizar ReAct para resolver uma atividade
individual de um plano maior.

### 11.6. Vantagens

- Melhor organização.
- Visibilidade do progresso.
- Facilidade de identificar dependências.
- Possibilidade de aprovação do plano.
- Melhor adequação a tarefas extensas.

### 11.7. Desvantagens

- Planejamento inicial pode estar incorreto.
- Custo adicional de planejamento.
- Necessidade de replanejamento.
- Possibilidade de planos excessivamente detalhados.
- Risco de executar atividades desnecessárias.

### 11.8. Quando utilizar

- Implementação de funcionalidades.
- Refatorações.
- Migrações.
- Projetos de desenvolvimento.
- Tarefas com múltiplas dependências.
- Atividades que exigem aprovação prévia do plano.

---

## 12. Reflection Pattern

Reflection é um padrão no qual o agente avalia seu próprio
resultado e identifica oportunidades de melhoria.

### 12.1. Estrutura

```text
OBJETIVO
   |
   v
GERAR RESULTADO
   |
   v
REFLETIR SOBRE RESULTADO
   |
   v
IDENTIFICAR PROBLEMAS
   |
   v
REVISAR RESULTADO
   |
   v
AVALIAR NOVAMENTE
   |
   v
ENTREGA FINAL
```

A reflexão pode ser implementada por uma nova chamada
ao modelo com instruções de revisão.

### 12.2. Exemplo

Um agente produz uma implementação TypeScript.

Em seguida, recebe a responsabilidade de revisar
a própria implementação.

```text
PRIMEIRA IMPLEMENTAÇÃO
|
+-- Funcionalidade implementada.
+-- Testes iniciais criados.

REFLECTION
|
+-- Identificar ausência de tratamento de erros.
+-- Identificar possíveis valores nulos.
+-- Identificar validação insuficiente.

REVISÃO
|
+-- Adicionar tratamento de erros.
+-- Corrigir validações.
+-- Atualizar testes.
```

### 12.3. Limitações da autoavaliação

Um modelo pode deixar de identificar seus próprios erros.

Também pode modificar um resultado correto e introduzir
novos problemas.

Por isso, Reflection não deve substituir:

- Testes automatizados.
- Compilação.
- Análise estática.
- Validação de schema.
- Revisão humana.
- Evidências externas.

### 12.4. Reflection com feedback externo

```text
GERAR IMPLEMENTAÇÃO
         |
         v
EXECUTAR TESTES
         |
         v
RECEBER RESULTADOS
         |
         v
REFLETIR SOBRE FALHAS
         |
         v
CORRIGIR IMPLEMENTAÇÃO
```

Nesse cenário, a reflexão utiliza informações objetivas.

Isso tende a ser mais útil do que solicitar apenas
uma autoavaliação genérica.

### 12.5. Vantagens

- Possibilidade de melhorar resultados.
- Identificação de omissões.
- Revisão incremental.
- Aproveitamento de feedback.

### 12.6. Desvantagens

- Custo adicional.
- Possibilidade de avaliações incorretas.
- Possibilidade de alterações desnecessárias.
- Risco de ciclos excessivos.
- Ausência de independência na avaliação.

### 12.7. Quando utilizar

Quando existe possibilidade de melhorar um resultado
por meio de revisão e feedback.

Exemplos:

- Revisão de documentação.
- Geração de código.
- Refinamento de especificações.
- Correção de testes.
- Melhoria de relatórios.

---

## 13. Evaluator-Optimizer Pattern

Evaluator-Optimizer é um padrão que separa a geração
de resultados da avaliação desses resultados.

### 13.1. Estrutura

```text
OBJETIVO
   |
   v
+--------------------+
|     GENERATOR      |<----------------+
+---------+----------+                 |
          |                            |
          v                            |
+--------------------+                 |
|     EVALUATOR      |                 |
+---------+----------+                 |
          |                            |
          v                            |
 RESULTADO ACEITÁVEL?                  |
          |                            |
     +----+----+                       |
     |         |                       |
    SIM       NÃO                      |
     |         |                       |
     v         v                       |
  ENTREGA   FEEDBACK ------------------+
```

O Generator produz uma solução.

O Evaluator verifica se a solução atende aos critérios.

Quando necessário, o Generator recebe feedback e produz
uma versão revisada.

### 13.2. Exemplo

```text
DEVELOPER AGENT
|
+-- Implementa funcionalidade.

QA EVALUATOR
|
+-- Verifica critérios de aceite.
+-- Executa testes autorizados.
+-- Identifica falhas.
+-- Produz feedback.

DEVELOPER AGENT
|
+-- Corrige problemas encontrados.

QA EVALUATOR
|
+-- Executa nova avaliação.
```

### 13.3. Critérios de avaliação

| Critério | Método de avaliação |
|---|---|
| Compilação | TypeScript Compiler |
| Padronização | ESLint |
| Comportamento funcional | Testes automatizados |
| Contrato de API | Schema validation |
| Cobertura | Coverage report |
| Segurança | Análise estática e revisão |
| Qualidade arquitetural | Revisão especializada |
| Critérios de aceite | Testes e avaliação contextual |

Sempre que um critério puder ser verificado de maneira
determinística, essa verificação deve ser priorizada.

### 13.4. Avaliação probabilística

Alguns critérios são mais difíceis de representar
por regras programadas.

Exemplos:

- Clareza da documentação.
- Coerência arquitetural.
- Qualidade de uma explicação.
- Aderência semântica a um requisito.
- Legibilidade de uma solução.

Nesses casos, podemos utilizar um modelo como avaliador.

Essa abordagem também é conhecida como LLM-as-a-Judge.

Entretanto, a avaliação continua sendo probabilística.

O avaliador pode apresentar vieses, inconsistências e
preferências por determinadas formas de resposta.

### 13.5. Rubric

Uma Rubric é uma estrutura que estabelece critérios
de avaliação.

Exemplo:

| Critério | Peso |
|---|---:|
| Aderência funcional | 30% |
| Segurança | 25% |
| Qualidade de código | 20% |
| Testes | 15% |
| Documentação | 10% |
| Total | 100% |

Uma pontuação mínima pode ser utilizada como referência.

Entretanto, falhas críticas não devem ser compensadas
por boas pontuações em critérios menos importantes.

Exemplo:

```text
CRITÉRIOS OBRIGATÓRIOS

- Compilação bem-sucedida.
- Testes críticos aprovados.
- Ausência de operação proibida.
- Ausência de vulnerabilidade crítica identificada.

Se algum critério obrigatório falhar:
    Resultado não aprovado.
```

### 13.6. Reflection versus Evaluator-Optimizer

| Característica | Reflection | Evaluator-Optimizer |
|---|---|---|
| Avaliação | Autoavaliação ou revisão | Papel de avaliação separado |
| Independência | Geralmente menor | Pode ser maior |
| Critérios | Podem ser informais | Preferencialmente explícitos |
| Feedback | Revisão interna | Feedback estruturado |
| Custo | Variável | Geralmente maior |
| Aplicação | Refinamento | Controle de qualidade |

A separação de papéis não garante independência real.

Se os dois componentes utilizarem o mesmo modelo,
contexto e pressupostos, poderão reproduzir erros semelhantes.

### 13.7. Condições de encerramento

- Resultado aprovado.
- Limite de revisões atingido.
- Limite de custo atingido.
- Ausência de progresso.
- Falha irrecuperável.
- Necessidade de revisão humana.

### 13.8. Quando utilizar

- Desenvolvimento de software.
- Revisão de código.
- Geração de documentação crítica.
- Avaliação de requisitos.
- Produção de relatórios técnicos.
- Atividades que exigem melhoria iterativa.

---

## 14. Supervisor Pattern

Supervisor é um padrão no qual um agente ou componente
central coordena outros agentes.

### 14.1. Estrutura

```text
                     USUÁRIO
                        |
                        v
                +---------------+
                |  SUPERVISOR   |
                +-------+-------+
                        |
        +---------------+---------------+
        |               |               |
        v               v               v
    FRONTEND         BACKEND         DATABASE
     AGENT            AGENT            AGENT
        |               |               |
        +---------------+---------------+
                        |
                        v
                   SUPERVISOR
                        |
                        v
                  RESULTADO FINAL
```

O Supervisor mantém a responsabilidade pela coordenação
geral da tarefa.

### 14.2. Responsabilidades do Supervisor

- Interpretar o objetivo geral.
- Identificar atividades necessárias.
- Selecionar agentes.
- Delegar responsabilidades.
- Gerenciar dependências.
- Acompanhar progresso.
- Avaliar resultados.
- Resolver divergências.
- Consolidar informações.
- Determinar condições de encerramento.

### 14.3. Responsabilidades dos especialistas

Cada especialista deve possuir um escopo definido.

```text
FRONTEND AGENT
|
+-- React
+-- Next.js
+-- Componentes
+-- UX/UI
+-- Validações de interface

BACKEND AGENT
|
+-- Express
+-- APIs
+-- TypeScript
+-- Regras de negócio
+-- Integrações

DATABASE AGENT
|
+-- SQL Server
+-- Prisma
+-- Consultas
+-- Índices
+-- Schema
```

### 14.4. Exemplo

Objetivo:

> Investigar por que o formulário de Venda Cantada
> não apresenta os vendedores da loja selecionada.

```text
SUPERVISOR
|
+-- Solicitar análise do frontend.
+-- Solicitar análise do backend.
+-- Solicitar análise da consulta ao banco.
+-- Consolidar evidências.
+-- Identificar causa provável.
+-- Solicitar validação.
+-- Produzir relatório.
```

Os especialistas podem atuar sequencialmente ou em paralelo,
dependendo das dependências existentes.

### 14.5. Hierarchical Agents

Uma arquitetura hierárquica pode possuir múltiplos níveis
de supervisão.

```text
                  TECH LEAD AGENT
                         |
          +--------------+--------------+
          |                             |
          v                             v
   DEVELOPMENT LEAD                QUALITY LEAD
          |                             |
     +----+----+                   +----+----+
     |         |                   |         |
     v         v                   v         v
 FRONTEND   BACKEND               QA      SECURITY
```

Essa organização pode ser útil em sistemas extensos.

Entretanto, cada nível adicional aumenta a complexidade,
a comunicação e o custo.

Não é necessário reproduzir toda a estrutura organizacional
de uma empresa dentro de um sistema multiagentes.

### 14.6. Vantagens

- Coordenação centralizada.
- Separação de responsabilidades.
- Especialização.
- Melhor organização de tarefas complexas.
- Consolidação central dos resultados.

### 14.7. Desvantagens

- Supervisor pode se tornar um gargalo.
- Possibilidade de delegação incorreta.
- Dependência da qualidade da coordenação.
- Maior consumo de tokens.
- Maior complexidade de gerenciamento de estado.

### 14.8. Quando utilizar

- Projetos complexos.
- Atividades multidisciplinares.
- Sistemas com especialistas independentes.
- Tarefas que exigem consolidação centralizada.
- Fluxos com dependências dinâmicas.

---

## 15. Handoff Pattern

Handoff representa a transferência da responsabilidade
pela execução de uma tarefa de um agente para outro.

### 15.1. Estrutura

```text
USUÁRIO
   |
   v
AGENT A
   |
   | Transferência de responsabilidade
   v
AGENT B
   |
   | Nova transferência
   v
AGENT C
   |
   v
RESULTADO
```

Diferentemente de uma simples chamada de ferramenta,
o agente receptor pode assumir o controle da tarefa.

### 15.2. Exemplo

```text
GENERALIST AGENT
|
+-- Recebe solicitação.
+-- Identifica problema relacionado ao banco.
|
v
DATABASE AGENT
|
+-- Assume a investigação.
+-- Identifica possível problema de segurança.
|
v
SECURITY AGENT
|
+-- Assume a análise especializada.
+-- Produz resultado.
```

### 15.3. Contrato de transferência

Um Handoff precisa transportar informações suficientes
para que o próximo agente continue o trabalho.

```text
HANDOFF CONTRACT
|
+-- Task ID
+-- Objetivo
+-- Agente de origem
+-- Agente de destino
+-- Contexto relevante
+-- Evidências encontradas
+-- Atividades concluídas
+-- Atividades pendentes
+-- Restrições aplicáveis
+-- Critérios de sucesso
```

A transferência não precisa incluir todo o histórico.

Deve incluir apenas as informações necessárias.

### 15.4. Exemplo de transferência

```json
{
  "taskId": "TASK-001",
  "sourceAgent": "backend-investigator",
  "targetAgent": "database-investigator",
  "objective": "Investigar lentidão em endpoint",
  "findings": [
    "A requisição permanece aguardando uma consulta SQL"
  ],
  "pendingActions": [
    "Analisar o plano de execução disponível",
    "Verificar índices existentes"
  ],
  "constraints": [
    "Somente leitura",
    "Não modificar o banco"
  ]
}
```

Esse JSON representa um contrato conceitual.

Não é uma configuração oficial do Codex.

### 15.5. Delegação versus Handoff

| Característica | Delegação | Handoff |
|---|---|---|
| Responsabilidade principal | Permanece com o agente original | Pode ser transferida |
| Controle da tarefa | Agente coordenador | Agente receptor |
| Resultado | Retorna ao coordenador | Pode ser entregue pelo receptor |
| Contexto | Escopo da subtarefa | Contexto necessário à continuidade |
| Exemplo | Supervisor solicita análise | Generalista transfere atendimento |

### 15.6. Segurança no Handoff

A transferência de responsabilidade não deve representar
uma transferência automática de permissões.

```text
AGENT A
|
+-- Permissão de leitura.
|
v
HANDOFF
|
v
AGENT B
|
+-- Permissões próprias.
```

O runtime deve validar as permissões do agente receptor.

Um agente não pode ampliar suas permissões simplesmente
transferindo uma tarefa para outro componente.

### 15.7. Riscos

- Perda de contexto.
- Transferência incorreta.
- Transferências repetidas.
- Ausência de responsável final.
- Ampliação indevida de permissões.
- Loops entre agentes.

### 15.8. Quando utilizar

- Atendimento especializado.
- Triagem de demandas.
- Transferência entre domínios.
- Fluxos nos quais o especialista deve assumir a execução.
- Sistemas conversacionais com diferentes especialidades.

---

## 16. Orchestrator-Workers Pattern

Orchestrator-Workers é um padrão no qual um componente
central decompõe dinamicamente uma tarefa em subtarefas
e distribui essas subtarefas entre trabalhadores.

### 16.1. Estrutura

```text
                  OBJETIVO
                     |
                     v
              ORCHESTRATOR
                     |
              DECOMPOR TAREFA
                     |
       +-------------+-------------+
       |             |             |
       v             v             v
    WORKER A      WORKER B      WORKER C
       |             |             |
       v             v             v
    RESULT A      RESULT B      RESULT C
       |             |             |
       +-------------+-------------+
                     |
                     v
               CONSOLIDAÇÃO
                     |
                     v
                  ENTREGA
```

A principal característica é que as subtarefas podem
ser definidas dinamicamente.

### 16.2. Exemplo

Objetivo:

> Avaliar os impactos de uma alteração no campo Proprietário
> do sistema Venda Cantada.

O Orchestrator identifica possíveis áreas afetadas.

```text
ORCHESTRATOR
|
+-- Worker 1: Analisar formulário.
+-- Worker 2: Analisar payload.
+-- Worker 3: Analisar regras do backend.
+-- Worker 4: Analisar persistência.
+-- Worker 5: Analisar relatórios.
+-- Worker 6: Analisar permissões.
```

A quantidade de trabalhadores depende do escopo identificado.

Não é necessário criar seis agentes permanentes.

Os Workers podem ser instâncias temporárias configuradas
para executar subtarefas específicas.

### 16.3. Workers especializados versus genéricos

| Tipo | Característica |
|---|---|
| Especializado | Possui instruções e capacidades específicas |
| Genérico | Recebe uma subtarefa e contexto apropriado |
| Temporário | Existe apenas durante determinada execução |
| Persistente | Mantém identidade e configuração reutilizável |

Um Worker pode ser implementado como um agente,
uma chamada ao modelo ou uma função tradicional.

### 16.4. Parallelization versus Orchestrator-Workers

| Característica | Parallelization | Orchestrator-Workers |
|---|---|---|
| Subtarefas | Frequentemente conhecidas | Podem ser descobertas dinamicamente |
| Coordenação | Pode ser simples | Geralmente mais elaborada |
| Distribuição | Predeterminada ou dinâmica | Orientada pela decomposição |
| Quantidade de Workers | Pode ser fixa | Pode variar |
| Aplicação | Atividades independentes | Problemas complexos e variáveis |

### 16.5. Supervisor versus Orchestrator-Workers

Existe sobreposição entre esses padrões.

Para fins didáticos, utilizaremos a seguinte distinção:

Supervisor:

- Coordena agentes e acompanha responsabilidades.
- Pode gerenciar uma equipe relativamente estável.
- Pode decidir qual especialista deve atuar.

Orchestrator-Workers:

- Decompõe uma tarefa em unidades de trabalho.
- Pode criar ou selecionar Workers dinamicamente.
- Prioriza a distribuição e consolidação das subtarefas.

Um mesmo sistema pode implementar os dois padrões.

### 16.6. Vantagens

- Flexibilidade na decomposição.
- Distribuição de atividades.
- Possibilidade de paralelização.
- Adequação a tarefas complexas.
- Melhor aproveitamento de especialistas.

### 16.7. Desvantagens

- Maior complexidade.
- Possibilidade de decomposição incorreta.
- Dificuldade de estimar custos.
- Necessidade de consolidação.
- Possibilidade de trabalho duplicado.

### 16.8. Quando utilizar

- Análise de grandes repositórios.
- Investigações multidisciplinares.
- Análise de impacto.
- Pesquisa técnica extensa.
- Projetos com subtarefas não conhecidas antecipadamente.

---

## 17. Arquitetura orientada a eventos

Event-Driven Architecture é uma arquitetura na qual
componentes reagem a eventos produzidos por outros sistemas.

Agentes também podem ser acionados por eventos.

### 17.1. Estrutura

```text
+------------------+
|  SISTEMA EXTERNO |
+--------+---------+
         |
         v
+------------------+
|      EVENT       |
+--------+---------+
         |
         v
+------------------+
|    EVENT BUS     |
+--------+---------+
         |
    +----+----+-------------+
    |         |             |
    v         v             v
 AGENT A   AGENT B       AGENT C
    |         |             |
    +---------+-------------+
              |
              v
          RESULTADOS
```

O agente não precisa ser acionado diretamente por uma
solicitação humana.

### 17.2. Exemplos de eventos

| Evento | Agente acionado |
|---|---|
| Pull Request criado | Code Reviewer |
| Pipeline falhou | DevOps Investigator |
| Erro crítico registrado | Incident Investigator |
| Work Item criado | Requirements Analyst |
| Consulta lenta detectada | Database Investigator |
| Documento atualizado | Documentation Reviewer |

### 17.3. Exemplo aplicado ao Azure DevOps

```text
PULL REQUEST CRIADO
         |
         v
WEBHOOK
         |
         v
EVENT QUEUE
         |
         v
CODE REVIEW AGENT
         |
         v
VALIDAÇÃO DE RESULTADO
         |
         v
RELATÓRIO DE REVISÃO
         |
         v
PUBLICAÇÃO AUTORIZADA
```

Esse fluxo exigiria uma integração com o Azure DevOps,
um mecanismo de recebimento de eventos e um runtime
capaz de executar o agente.

Configurar um agente no Codex não cria automaticamente
essa infraestrutura.

### 17.4. Event Payload

O evento precisa transportar informações suficientes
para iniciar a atividade.

```json
{
  "eventId": "EVT-001",
  "eventType": "pull_request.created",
  "repository": "sales-intention",
  "pullRequestId": 123,
  "sourceBranch": "feature/seller-field",
  "targetBranch": "develop"
}
```

### 17.5. Idempotência

Em sistemas orientados a eventos, um mesmo evento pode
ser entregue mais de uma vez.

Sem mecanismos de controle, o agente pode repetir operações.

Exemplo:

```text
EVENTO RECEBIDO
      |
      v
VERIFICAR EVENT ID
      |
      +-- Já processado --> Ignorar ou recuperar resultado
      |
      v
PROCESSAR EVENTO
      |
      v
REGISTRAR EXECUÇÃO
```

Idempotência é a propriedade que permite repetir uma
operação sem produzir efeitos adicionais indesejados.

Ela é especialmente importante em operações de escrita.

### 17.6. Dead Letter Queue

Eventos que não podem ser processados após as tentativas
autorizadas podem ser encaminhados para uma fila de falhas.

```text
EVENT QUEUE
     |
     v
PROCESSAR
     |
     +-- Sucesso --> Concluir
     |
     +-- Falha temporária --> Retry
     |
     +-- Limite atingido --> Dead Letter Queue
```

### 17.7. Vantagens

- Automação de atividades recorrentes.
- Desacoplamento entre sistemas.
- Processamento assíncrono.
- Possibilidade de escalabilidade.
- Integração com processos corporativos.

### 17.8. Desvantagens

- Complexidade de infraestrutura.
- Necessidade de gerenciamento de filas.
- Dificuldade de rastreamento distribuído.
- Necessidade de idempotência.
- Possibilidade de execução duplicada.
- Risco de eventos gerarem novos eventos indefinidamente.

### 17.9. Quando utilizar

- Monitoramento contínuo.
- Integração com CI/CD.
- Investigação de incidentes.
- Processamento assíncrono.
- Atividades acionadas por mudanças em sistemas externos.

---

## 18. Arquiteturas híbridas

Os padrões apresentados não são mutuamente exclusivos.

Uma arquitetura pode combinar diferentes padrões
para resolver problemas específicos.

### 18.1. Exemplo de arquitetura híbrida

```text
                       USUÁRIO
                          |
                          v
                        ROUTER
                          |
                          v
                       PLANNER
                          |
                          v
                     SUPERVISOR
                          |
             +------------+------------+
             |                         |
             v                         v
       FRONTEND AGENT            BACKEND AGENT
         (ReAct)                   (ReAct)
             |                         |
             +------------+------------+
                          |
                          v
                    CONSOLIDATOR
                          |
                          v
                     QA EVALUATOR
                          |
                     APROVADO?
                          |
               +----------+----------+
               |                     |
              SIM                   NÃO
               |                     |
               v                     v
            ENTREGA              CORREÇÃO
                                     |
                                     v
                               NOVA AVALIAÇÃO
```

Essa arquitetura combina:

- Routing.
- Plan-and-Execute.
- Supervisor.
- Parallelization.
- ReAct.
- Evaluator-Optimizer.

### 18.2. Quando combinar padrões

Combine padrões quando cada um resolver um problema
arquitetural identificável.

| Problema | Padrão |
|---|---|
| Selecionar especialista | Routing |
| Organizar atividades | Plan-and-Execute |
| Investigar imprevistos | ReAct |
| Distribuir tarefas | Orchestrator-Workers |
| Coordenar especialistas | Supervisor |
| Reduzir latência | Parallelization |
| Melhorar resultados | Reflection |
| Validar qualidade | Evaluator-Optimizer |
| Transferir responsabilidade | Handoff |
| Reagir a mudanças externas | Event-Driven |

### 18.3. Complexidade acidental

Adicionar padrões sem necessidade pode produzir
complexidade acidental.

Exemplo:

```text
PROBLEMA:
Revisar um único arquivo TypeScript.

ARQUITETURA PROPOSTA:
|
+-- Router
+-- Planner
+-- Supervisor
+-- 5 especialistas
+-- 3 avaliadores
+-- Consolidador
+-- Memória vetorial
+-- Event Bus
```

Essa arquitetura pode ser desproporcional ao problema.

Uma alternativa mais simples:

```text
CODE REVIEWER
|
+-- Filesystem
+-- Static Analyzer
+-- Code Review Skill
+-- Relatório
```

A sofisticação arquitetural não deve ser medida
pela quantidade de componentes.

Deve ser medida pela capacidade de atender aos requisitos
com segurança, qualidade e eficiência.

---

## 19. Comunicação entre agentes

Em sistemas multiagentes, a comunicação precisa ser
tratada como um contrato entre componentes.

Não devemos depender exclusivamente de mensagens
informais em linguagem natural.

### 19.1. Task Contract

Um contrato de tarefa pode conter:

```json
{
  "taskId": "TASK-001",
  "parentTaskId": "TASK-000",
  "assignedAgent": "frontend-reviewer",
  "objective": "Analisar o formulário de vendas",
  "scope": {
    "paths": [
      "frontend/app/sales-intention"
    ]
  },
  "permissions": [
    "read_files"
  ],
  "constraints": [
    "Não modificar arquivos"
  ],
  "successCriteria": [
    "Identificar problemas com evidências"
  ],
  "status": "pending"
}
```

### 19.2. Result Contract

Um contrato de resultado pode conter:

```json
{
  "taskId": "TASK-001",
  "agent": "frontend-reviewer",
  "status": "completed",
  "summary": "Análise do formulário concluída",
  "findings": [
    {
      "severity": "high",
      "description": "Validação insuficiente",
      "evidence": "Referência ao arquivo analisado"
    }
  ],
  "limitations": [],
  "recommendations": [
    "Adicionar validação apropriada"
  ]
}
```

Esses contratos são exemplos conceituais.

Uma implementação real deve validar os dados recebidos
por meio de schemas e regras programáticas.

### 19.3. Benefícios de contratos estruturados

- Redução de ambiguidades.
- Facilidade de validação.
- Facilidade de integração.
- Melhor rastreamento.
- Melhor gerenciamento de estado.
- Possibilidade de testes automatizados.
- Facilidade de consolidação.

### 19.4. Shared State

Uma estratégia de comunicação utiliza estado compartilhado.

```text
AGENT A --------+
                |
AGENT B --------+---- SHARED STATE
                |
AGENT C --------+
```

Todos os agentes podem consultar informações autorizadas
sobre a execução.

Entretanto, alterações concorrentes precisam ser controladas.

### 19.5. Message Passing

Outra estratégia utiliza troca explícita de mensagens.

```text
AGENT A
   |
   | Mensagem
   v
AGENT B
   |
   | Resultado
   v
AGENT A
```

As mensagens podem transportar objetivos, evidências,
resultados e solicitações.

### 19.6. Blackboard Pattern

Blackboard é um padrão no qual diferentes especialistas
contribuem para uma área compartilhada de conhecimento.

```text
AGENT A ----+
            |
AGENT B ----+---- BLACKBOARD
            |     |
AGENT C ----+     +-- Hipóteses
                  +-- Evidências
                  +-- Resultados
                  +-- Problemas
```

Cada agente pode consultar e contribuir com informações
dentro de suas permissões.

Um componente coordenador pode determinar quais agentes
devem atuar conforme o estado do problema.

### 19.7. Comparação

| Estratégia | Característica |
|---|---|
| Shared State | Estado comum da execução |
| Message Passing | Comunicação explícita |
| Blackboard | Área colaborativa de conhecimento |
| Handoff | Transferência de responsabilidade |
| Delegation | Distribuição de subtarefas |

### 19.8. Context Isolation

Cada agente deve receber apenas o contexto necessário
para executar sua responsabilidade.

```text
CONTEXTO GLOBAL
|
+-- Frontend
+-- Backend
+-- Database
+-- Segurança
+-- Infraestrutura

FRONTEND AGENT
|
+-- Contexto de frontend
+-- Contratos relevantes da API

DATABASE AGENT
|
+-- Schema
+-- Índices
+-- Consultas autorizadas
```

Benefícios:

- Redução de tokens.
- Melhor especialização.
- Menor exposição de informações.
- Redução de instruções conflitantes.
- Melhor isolamento de responsabilidades.

O isolamento de contexto não substitui controles de acesso.

---

## 20. Gerenciamento de falhas

Sistemas agênticos podem falhar por diferentes motivos.

### 20.1. Tipos de falhas

| Categoria | Exemplo |
|---|---|
| Model Failure | Interpretação incorreta |
| Tool Failure | Ferramenta indisponível |
| Validation Failure | Resultado fora do schema |
| Permission Failure | Operação não autorizada |
| Context Failure | Informações insuficientes |
| Planning Failure | Plano inadequado |
| Coordination Failure | Delegação incorreta |
| Infrastructure Failure | Serviço indisponível |
| Budget Failure | Limite de custo atingido |
| Evaluation Failure | Resultado reprovado |

### 20.2. Retry Pattern

Retry consiste em repetir uma operação após uma falha.

```text
EXECUTAR
   |
   v
SUCESSO?
   |
   +-- SIM --> Continuar
   |
   +-- NÃO --> Falha recuperável?
                    |
                    +-- NÃO --> Interromper
                    |
                    +-- SIM --> Retry limitado
```

Retry é adequado para determinadas falhas temporárias.

Exemplos:

- Timeout transitório.
- Indisponibilidade temporária.
- Limite momentâneo de requisições.

Não é adequado repetir indefinidamente uma operação
que falhou por ausência de autorização.

### 20.3. Backoff

Backoff estabelece um intervalo entre tentativas.

Exemplo conceitual:

```text
Tentativa 1 --> Falha
Aguardar 1 segundo

Tentativa 2 --> Falha
Aguardar 2 segundos

Tentativa 3 --> Falha
Aguardar 4 segundos

Limite atingido --> Interromper
```

Em sistemas reais, pode ser utilizado jitter para evitar
que múltiplos clientes repitam operações simultaneamente.

### 20.4. Fallback Pattern

Fallback consiste em utilizar uma alternativa quando
a estratégia principal não pode ser executada.

```text
ESTRATÉGIA PRINCIPAL
         |
         v
       FALHA
         |
         v
ESTRATÉGIA ALTERNATIVA
         |
         v
      RESULTADO
```

Exemplo:

```text
Consultar Query Store
         |
         v
Query Store indisponível
         |
         v
Consultar métricas diagnósticas autorizadas
         |
         v
Documentar limitações
```

O Fallback não deve contornar restrições de segurança.

### 20.5. Circuit Breaker

Circuit Breaker interrompe temporariamente chamadas
a um serviço que apresenta falhas repetidas.

```text
CLOSED
|
+-- Operações permitidas.
|
v
FALHAS REPETIDAS
|
v
OPEN
|
+-- Operações temporariamente bloqueadas.
|
v
HALF-OPEN
|
+-- Testar recuperação de maneira controlada.
|
v
CLOSED OU OPEN
```

Esse padrão é conhecido em arquiteturas distribuídas
e também pode proteger ferramentas utilizadas por agentes.

### 20.6. Checkpoint

Checkpoint representa um ponto de recuperação do estado.

```text
ETAPA 1 --> CHECKPOINT
ETAPA 2 --> CHECKPOINT
ETAPA 3 --> FALHA
                |
                v
       RETOMAR CHECKPOINT
```

Um Checkpoint pode preservar:

- Plano atual.
- Atividades concluídas.
- Evidências encontradas.
- Resultados intermediários.
- Identificadores de operações.
- Informações necessárias à retomada.

Retomar uma execução não deve repetir automaticamente
operações com efeitos externos.

### 20.7. Human-in-the-Loop

Human-in-the-Loop introduz participação humana
em pontos específicos do fluxo.

```text
AGENTE PROPÕE OPERAÇÃO
          |
          v
VALIDAÇÃO PROGRAMÁTICA
          |
          v
APROVAÇÃO HUMANA
          |
     +----+----+
     |         |
 APROVADO   REJEITADO
     |         |
     v         v
 EXECUTAR   INTERROMPER
```

Exemplos:

- Aprovar uma migração.
- Aprovar uma alteração em produção.
- Aprovar publicação de código.
- Aprovar operação financeira.
- Revisar uma recomendação crítica.

A aprovação humana complementa os controles programáticos.

Ela não deve substituir permissões efetivas.

### 20.8. Compensação

Em determinadas arquiteturas, uma operação já executada
pode exigir uma ação compensatória.

Exemplo:

```text
OPERAÇÃO A --> Sucesso
OPERAÇÃO B --> Sucesso
OPERAÇÃO C --> Falha
                   |
                   v
        COMPENSAR OPERAÇÕES ANTERIORES
```

Nem toda operação pode ser revertida.

Por isso, ações irreversíveis exigem controles adicionais.

---

## 21. Critérios de seleção arquitetural

A escolha de uma arquitetura deve considerar o problema
e seus requisitos.

### 21.1. Matriz comparativa

| Padrão | Complexidade relativa | Flexibilidade | Aplicação principal |
|---|---|---|---|
| Single Agent | Baixa | Alta | Tarefa delimitada |
| Prompt Chaining | Baixa | Baixa | Etapas conhecidas |
| Routing | Baixa a média | Média | Seleção de especialistas |
| Parallelization | Média | Média | Tarefas independentes |
| ReAct | Média | Alta | Investigação |
| Plan-and-Execute | Média | Alta | Tarefas estruturáveis |
| Reflection | Média | Média | Refinamento |
| Evaluator-Optimizer | Média | Média | Controle de qualidade |
| Supervisor | Média a alta | Alta | Coordenação |
| Handoff | Média | Alta | Transferência de responsabilidade |
| Orchestrator-Workers | Alta | Alta | Decomposição dinâmica |
| Event-Driven | Alta | Variável | Processamento por eventos |
| Híbrida | Variável | Alta | Combinação de necessidades |

Essa classificação é qualitativa.

A complexidade real depende da implementação,
da quantidade de componentes e do ambiente operacional.

### 21.2. Árvore de decisão

```text
O PROBLEMA PRECISA DE IA?
|
+-- NÃO --> Software tradicional.
|
+-- SIM
    |
    +-- Fluxo conhecido e estável?
    |   |
    |   +-- SIM --> Prompt Chaining / Workflow.
    |
    +-- Caminho desconhecido?
    |   |
    |   +-- SIM --> ReAct.
    |
    +-- Tarefa extensa e estruturável?
    |   |
    |   +-- SIM --> Plan-and-Execute.
    |
    +-- Categorias especializadas?
    |   |
    |   +-- SIM --> Routing.
    |
    +-- Atividades independentes?
    |   |
    |   +-- SIM --> Parallelization.
    |
    +-- Coordenação de especialistas?
    |   |
    |   +-- SIM --> Supervisor.
    |
    +-- Subtarefas dinâmicas?
    |   |
    |   +-- SIM --> Orchestrator-Workers.
    |
    +-- Necessidade de avaliação iterativa?
    |   |
    |   +-- SIM --> Evaluator-Optimizer.
    |
    +-- Transferência de responsabilidade?
    |   |
    |   +-- SIM --> Handoff.
    |
    +-- Acionamento por eventos externos?
        |
        +-- SIM --> Event-Driven.
```

As condições não são mutuamente exclusivas.

Um problema pode justificar mais de um padrão.

### 21.3. Avaliação de requisitos

Antes de selecionar uma arquitetura, responda:

1. Qual é o objetivo do sistema?
2. Qual é a complexidade da tarefa?
3. O fluxo pode ser definido antecipadamente?
4. Existem atividades independentes?
5. Existem dependências entre atividades?
6. Existe necessidade de especialização?
7. Existe necessidade de isolamento de permissões?
8. Qual é o risco operacional?
9. Qual é o custo aceitável?
10. Qual é a latência aceitável?
11. Como os resultados serão avaliados?
12. Como as falhas serão tratadas?
13. Quando a execução deverá terminar?
14. Como o estado será gerenciado?

### 21.4. Custo arquitetural

O custo de um sistema agêntico pode incluir:

- Tokens de entrada.
- Tokens de saída.
- Chamadas adicionais ao modelo.
- Chamadas a ferramentas.
- Infraestrutura.
- Armazenamento.
- Recuperação de contexto.
- Avaliações.
- Tentativas adicionais.
- Monitoramento.

Representação conceitual:

```text
CUSTO TOTAL =
    Custo dos modelos
  + Custo das ferramentas
  + Custo da infraestrutura
  + Custo do armazenamento
  + Custo das avaliações
  + Custo das tentativas adicionais
```

Uma arquitetura paralela pode reduzir o tempo de execução
e aumentar o custo total.

Uma arquitetura com avaliadores pode melhorar a qualidade
e aumentar a latência.

Esses fatores precisam ser considerados em conjunto.

### 21.5. Trade-offs

Trade-off representa uma decisão que envolve benefícios
e desvantagens.

| Decisão | Benefício | Possível desvantagem |
|---|---|---|
| Mais agentes | Especialização | Complexidade |
| Mais contexto | Mais informações | Custo e ruído |
| Mais ferramentas | Mais capacidades | Maior superfície de risco |
| Mais avaliações | Controle de qualidade | Latência |
| Mais autonomia | Menos intervenção | Maior risco operacional |
| Mais aprovações | Maior controle | Menor velocidade |
| Mais memória | Continuidade | Privacidade e manutenção |

Não existe uma arquitetura universalmente superior.

Existe uma arquitetura mais adequada a determinado conjunto
de requisitos e restrições.

---

## 22. Arquitetura aplicada ao Codex

O Codex disponibiliza uma infraestrutura agêntica voltada
à engenharia de software.

Conceitualmente, podemos utilizá-lo para configurar agentes
especializados, disponibilizar Skills e organizar atividades.

### 22.1. Codex como infraestrutura

```text
CODEX
|
+-- Agent Harness
+-- Model
+-- Instructions
+-- Context Management
+-- Tools
+-- Skills
+-- Subagents
+-- Sandbox
+-- Approval Policies
+-- Execution Environment
```

Essa representação é conceitual.

Os recursos disponíveis e seus mecanismos de configuração
podem variar conforme a versão e o ambiente do Codex.

### 22.2. Single Agent no Codex

```text
CODEX
|
+-- SOFTWARE ENGINEER
    |
    +-- Instructions
    +-- Project Context
    +-- Skills
    +-- Tools
```

Um único agente pode:

- Investigar problemas.
- Analisar arquivos.
- Implementar alterações autorizadas.
- Executar testes.
- Elaborar documentação.

Essa é uma arquitetura adequada para começar.

### 22.3. Supervisor com especialistas

```text
CODEX
|
+-- MAIN AGENT
    |
    +-- Architecture Reviewer
    +-- Frontend Specialist
    +-- Backend Specialist
    +-- Database Specialist
    +-- Security Reviewer
    +-- QA Specialist
```

O agente principal pode coordenar atividades delegadas
quando o ambiente disponibiliza os recursos necessários.

Os especialistas devem possuir responsabilidades delimitadas.

### 22.4. Agents versus Skills

Considere a seguinte arquitetura:

```text
FRONTEND ENGINEER
|
+-- React Skill
+-- Next.js Skill
+-- Tailwind Skill
+-- Accessibility Skill
+-- Unit Testing Skill
```

Não é necessário criar:

```text
React Agent
Next.js Agent
Tailwind Agent
Accessibility Agent
Unit Testing Agent
```

A menos que exista uma justificativa arquitetural para
separar essas responsabilidades.

Exemplos de justificativas:

- Contextos muito diferentes.
- Necessidade de execução paralela.
- Permissões distintas.
- Avaliação independente.
- Instruções incompatíveis.
- Objetivos claramente separados.

### 22.5. Estrutura conceitual de configuração

Uma possível organização futura do projeto seria:

```text
PROJECT/
|
+-- AGENTS.md
|
+-- .codex/
|   |
|   +-- config.toml
|   |
|   +-- agents/
|       +-- architect.toml
|       +-- frontend.toml
|       +-- backend.toml
|       +-- database.toml
|       +-- reviewer.toml
|
+-- .agents/
|   |
|   +-- skills/
|       +-- code-review/
|       |   +-- SKILL.md
|       |
|       +-- debugging/
|       |   +-- SKILL.md
|       |
|       +-- architecture-review/
|           +-- SKILL.md
|
+-- docs/
|   +-- architecture/
|   +-- requirements/
|   +-- decisions/
|
+-- src/
+-- tests/
```

Essa estrutura é ilustrativa.

Os caminhos, formatos e mecanismos efetivamente suportados
deverão ser confirmados na documentação oficial e na versão
instalada do Codex durante o módulo de implementação.

### 22.6. Responsabilidades do AGENTS.md

O arquivo AGENTS.md pode estabelecer orientações
de trabalho relacionadas ao projeto.

Exemplos:

- Tecnologias utilizadas.
- Padrões arquiteturais.
- Convenções de código.
- Comandos de validação.
- Restrições operacionais.
- Orientações de segurança.
- Procedimentos de desenvolvimento.

Ele não deve ser confundido com:

- Um banco de memória persistente.
- Um mecanismo efetivo de autorização.
- Um runtime independente.
- Um sistema completo de orquestração.

### 22.7. O que precisa de implementação adicional

Nem todos os padrões apresentados são recursos que
podem ser ativados apenas com um arquivo de configuração.

| Capacidade | Possível necessidade adicional |
|---|---|
| Event-Driven | Webhooks, filas e serviços |
| Estado persistente | Banco ou armazenamento |
| Blackboard | Serviço de conhecimento compartilhado |
| Avaliação automatizada | Testes e avaliadores |
| Orquestração personalizada | Código de coordenação |
| Idempotência | Registro e validação de operações |
| Monitoramento contínuo | Infraestrutura de execução |
| Integração corporativa | APIs, MCP ou outros conectores |

Precisamos diferenciar capacidades fornecidas pelo Codex
de capacidades que teremos de desenvolver.

Essa distinção será aprofundada nos módulos 09, 10 e 11.

---

## 23. Estudo de caso — Sistema de engenharia de software

Neste estudo de caso, vamos projetar conceitualmente
um sistema de agentes aplicado ao Venda Cantada.

### 23.1. Contexto

A aplicação utiliza uma arquitetura composta por:

- Next.js.
- React.
- TypeScript.
- Express.
- Prisma.
- SQL Server.
- Microsoft Entra ID.
- Azure DevOps.

O sistema precisa auxiliar atividades de:

- Análise de requisitos.
- Investigação de bugs.
- Avaliação arquitetural.
- Desenvolvimento.
- Revisão de código.
- Segurança.
- Testes.
- Documentação.

### 23.2. Objetivo

Construir uma arquitetura agêntica capaz de receber
demandas de engenharia de software, selecionar estratégias
adequadas e produzir resultados verificáveis.

### 23.3. Arquitetura proposta

```text
                       USUÁRIO
                          |
                          v
                  TECH LEAD AGENT
                          |
                          v
                    TASK ROUTER
                          |
        +-----------------+------------------+
        |                 |                  |
        v                 v                  v
   INVESTIGAÇÃO      IMPLEMENTAÇÃO       DOCUMENTAÇÃO
        |                 |                  |
        v                 v                  v
      ReAct        Plan-and-Execute    Prompt Chaining
        |                 |                  |
        +-----------------+------------------+
                          |
                          v
                      SUPERVISOR
                          |
        +---------+-------+-------+----------+
        |         |               |          |
        v         v               v          v
    FRONTEND   BACKEND         DATABASE   SECURITY
        |         |               |          |
        +---------+-------+-------+----------+
                          |
                          v
                    QA EVALUATOR
                          |
                          v
                 VALIDATION GATES
                          |
                          v
                  HUMAN APPROVAL
                   QUANDO EXIGIDA
                          |
                          v
                   RESULTADO FINAL
```

Essa arquitetura representa uma possibilidade de evolução.

Para a primeira implementação, uma arquitetura menor
poderá ser suficiente.

### 23.4. Agent Specification — Tech Lead

| Propriedade | Definição |
|---|---|
| Nome | Tech Lead Agent |
| Identidade | Líder técnico de engenharia |
| Objetivo | Coordenar demandas de desenvolvimento |
| Domínio | Engenharia de software |
| Contexto | Arquitetura, requisitos e documentação |
| Tools | Filesystem, Git e mecanismos de delegação |
| Skills | Task Analysis, Planning e Architecture Review |
| Memory | Decisões arquiteturais e resultados autorizados |
| State | Plano, subtarefas, progresso e dependências |
| Autonomia | Limitada |
| Permissões | Coordenação e leitura autorizada |
| Restrições | Não aprovar suas próprias operações críticas |
| Entrega | Plano ou relatório consolidado |
| Sucesso | Demanda analisada e resultados validados |
| Encerramento | Entrega concluída ou limite atingido |

### 23.5. Agent Specification — Frontend Engineer

| Propriedade | Definição |
|---|---|
| Nome | Frontend Engineer |
| Identidade | Especialista em frontend |
| Objetivo | Investigar ou implementar demandas de interface |
| Contexto | React, Next.js e componentes |
| Tools | Filesystem, terminal e testes |
| Skills | React, Accessibility e Frontend Testing |
| Memory | Padrões e decisões de interface |
| State | Arquivos analisados e atividades concluídas |
| Autonomia | Limitada |
| Permissões | Leitura e escrita no escopo autorizado |
| Restrições | Não modificar backend sem autorização |
| Entrega | Diagnóstico ou implementação |
| Sucesso | Critérios de aceite atendidos |
| Encerramento | Validação concluída ou bloqueio identificado |

### 23.6. Agent Specification — Database Investigator

| Propriedade | Definição |
|---|---|
| Nome | Database Investigator |
| Identidade | DBA especializado em performance |
| Objetivo | Investigar problemas no SQL Server |
| Contexto | Schema, índices, consultas e métricas |
| Tools | Interfaces diagnósticas autorizadas |
| Skills | Query Analysis e Index Analysis |
| Memory | Histórico de diagnósticos |
| State | Consultas analisadas e evidências |
| Autonomia | Limitada |
| Permissões | Somente leitura autorizada |
| Restrições | Não modificar dados ou configurações |
| Entrega | Relatório técnico |
| Sucesso | Diagnóstico fundamentado |
| Encerramento | Investigação concluída ou limite atingido |

### 23.7. Agent Specification — QA Evaluator

| Propriedade | Definição |
|---|---|
| Nome | QA Evaluator |
| Identidade | Especialista em qualidade de software |
| Objetivo | Avaliar aderência aos requisitos |
| Contexto | Requisitos, alterações e critérios de aceite |
| Tools | Test Runner, Linter e Static Analyzer |
| Skills | Test Design e Regression Testing |
| Memory | Histórico de falhas e testes relevantes |
| State | Testes executados e resultados |
| Autonomia | Limitada |
| Permissões | Executar validações autorizadas |
| Restrições | Não alterar implementação avaliada |
| Entrega | Relatório de avaliação |
| Sucesso | Resultados verificáveis |
| Encerramento | Avaliação concluída ou impedimento registrado |

### 23.8. Simulação de uma demanda

Demanda:

> Adicionar o campo Placa Captada ao formulário
> de Venda Cantada.

Requisitos:

- Campo opcional.
- Disponível para Novos e Seminovos.
- Aceitar formatos brasileiro legado e Mercosul.
- Normalizar em letras maiúsculas.
- Disponibilizar na edição e nos detalhes.
- Persistir corretamente a informação.

### 23.9. Etapa 1 — Routing

```text
TASK ROUTER
|
+-- Categoria: Nova funcionalidade.
+-- Domínios: Frontend e Backend.
+-- Possível impacto: Banco de dados.
+-- Estratégia: Plan-and-Execute.
```

### 23.10. Etapa 2 — Planning

```text
PLANNER
|
+-- T01: Analisar requisitos.
+-- T02: Analisar estrutura atual.
+-- T03: Avaliar persistência.
+-- T04: Avaliar contrato da API.
+-- T05: Implementar backend.
+-- T06: Implementar frontend.
+-- T07: Implementar testes.
+-- T08: Validar critérios de aceite.
+-- T09: Atualizar documentação.
```

### 23.11. Etapa 3 — Dependências

```text
T01
 |
 v
T02
 |
 +--------+
 |        |
 v        v
T03      T04
 |        |
 +----+---+
      |
      v
     T05
      |
      v
     T06
      |
      v
     T07
      |
      v
     T08
      |
      v
     T09
```

A análise de persistência e a análise do contrato podem
ser executadas em paralelo se não dependerem uma da outra.

A implementação precisa respeitar os contratos definidos.

### 23.12. Etapa 4 — Delegação

| Atividade | Responsável |
|---|---|
| T01 | Requirements Analyst |
| T02 | Software Architect |
| T03 | Database Specialist |
| T04 | Backend Engineer |
| T05 | Backend Engineer |
| T06 | Frontend Engineer |
| T07 | QA Engineer |
| T08 | QA Evaluator |
| T09 | Documentation Specialist |

### 23.13. Etapa 5 — Validação

```text
VALIDATION GATES
|
+-- Campo disponível nos tipos de venda definidos.
+-- Preenchimento opcional.
+-- Formato legado aceito.
+-- Formato Mercosul aceito.
+-- Formatos inválidos rejeitados.
+-- Normalização em maiúsculas.
+-- Persistência validada.
+-- Edição validada.
+-- Exibição nos detalhes validada.
+-- Testes de regressão executados.
```

Esses critérios podem ser avaliados utilizando testes
automatizados e revisão contextual.

### 23.14. Etapa 6 — Condições de encerramento

- Critérios de aceite atendidos.
- Testes obrigatórios aprovados.
- Relatório entregue.
- Limite de execução atingido.
- Dependência indisponível.
- Permissão insuficiente.
- Necessidade de aprovação humana.
- Cancelamento pelo usuário.

### 23.15. Estratégia incremental de evolução

Não precisamos implementar toda a arquitetura de uma vez.

```text
FASE 1
|
+-- Single Agent
+-- Skills
+-- Tools
+-- Guardrails

FASE 2
|
+-- Plan-and-Execute
+-- Validation Gates

FASE 3
|
+-- Especialistas
+-- Routing

FASE 4
|
+-- Supervisor
+-- Delegação

FASE 5
|
+-- Parallelization
+-- Evaluator-Optimizer

FASE 6
|
+-- Integrações externas
+-- Event-Driven
+-- Estado persistente
```

Cada evolução deve resolver um problema observado
na arquitetura anterior.

---

## 24. Documentação de decisões arquiteturais

Assim como em projetos tradicionais, decisões arquiteturais
de sistemas agênticos devem ser documentadas.

### 24.1. Architecture Decision Record

ADR significa Architecture Decision Record.

É um documento utilizado para registrar uma decisão
arquitetural e suas justificativas.

### 24.2. Estrutura de um ADR

```text
ADR
|
+-- Identificador
+-- Título
+-- Status
+-- Contexto
+-- Problema
+-- Alternativas consideradas
+-- Decisão
+-- Justificativa
+-- Consequências
+-- Critérios de revisão
```

### 24.3. Exemplo

# ADR-001 — Arquitetura inicial de agentes

## Status

Aceito.

## Contexto

O projeto necessita de um agente capaz de investigar
bugs e analisar código-fonte.

Ainda não existem evidências de que múltiplos agentes
sejam necessários.

## Alternativas consideradas

- Single Agent.
- Supervisor com especialistas.
- Orchestrator-Workers.

## Decisão

Utilizar inicialmente Single Agent Architecture.

Disponibilizar ferramentas autorizadas e Skills
especializadas.

## Justificativa

- Menor complexidade.
- Menor custo operacional.
- Facilidade de avaliação.
- Facilidade de implementação.
- Ausência de necessidade comprovada de multiagentes.

## Consequências positivas

- Implementação inicial mais simples.
- Gerenciamento de estado simplificado.
- Menor necessidade de coordenação.

## Consequências negativas

- Possível crescimento excessivo do contexto.
- Possível acúmulo de responsabilidades.
- Limitações de paralelização.

## Critérios de revisão

Reavaliar a arquitetura caso sejam identificados:

- Problemas recorrentes de qualidade.
- Contexto excessivo.
- Necessidade de isolamento de permissões.
- Atividades independentes de alto custo temporal.
- Necessidade de avaliação independente.

---

## 25. Principais antipatterns

Antipattern é uma solução aparentemente adequada,
mas que frequentemente produz consequências negativas.

### 25.1. God Agent

Um agente concentra responsabilidades excessivas.

```text
GOD AGENT
|
+-- Frontend
+-- Backend
+-- Database
+-- Segurança
+-- DevOps
+-- RH
+-- Financeiro
+-- Atendimento
+-- Documentação
```

Problemas:

- Instruções conflitantes.
- Contexto excessivo.
- Permissões excessivas.
- Dificuldade de avaliação.
- Falta de especialização.

Solução:

Delimitar responsabilidades e separar componentes
quando existir justificativa.

### 25.2. Agent Explosion

Criação de um agente para cada atividade.

```text
AGENTS
|
+-- Agent para React.
+-- Agent para JSX.
+-- Agent para CSS.
+-- Agent para Tailwind.
+-- Agent para HTML.
+-- Agent para formulários.
```

Problemas:

- Complexidade desnecessária.
- Comunicação excessiva.
- Duplicação de instruções.
- Dificuldade de manutenção.

Solução:

Utilizar Skills reutilizáveis e agentes com
responsabilidades coerentes.

### 25.3. Infinite Loop

O agente continua executando sem condições
de encerramento adequadas.

```text
GERAR
  |
  v
AVALIAR
  |
  v
CORRIGIR
  |
  +----> GERAR NOVAMENTE
```

Solução:

- Limite de iterações.
- Limite de tempo.
- Limite de custo.
- Critérios objetivos de sucesso.
- Detecção de ausência de progresso.

### 25.4. Unbounded Delegation

Agentes podem delegar atividades indefinidamente.

```text
AGENT A --> AGENT B --> AGENT C
    ^                      |
    +----------------------+
```

Solução:

- Limite de profundidade.
- Controle de delegações.
- Identificação de tarefas.
- Detecção de ciclos.
- Responsável final definido.

### 25.5. Context Pollution

Disponibilização de informações excessivas ou irrelevantes.

Consequências:

- Aumento de custo.
- Dificuldade de identificar informações relevantes.
- Instruções conflitantes.
- Exposição desnecessária de informações.

Solução:

Aplicar Context Engineering e isolamento de contexto.

### 25.6. Tool Overexposure

Disponibilização de ferramentas desnecessárias.

Exemplo:

Um agente de documentação recebe acesso administrativo
ao banco de dados de produção.

Solução:

Aplicar o princípio do menor privilégio.

### 25.7. Blind Trust

Aceitar resultados produzidos pelo modelo sem validação.

Solução:

- Exigir evidências.
- Executar testes.
- Validar schemas.
- Utilizar revisores quando necessário.
- Aplicar controles programáticos.

### 25.8. Reviewer Without Criteria

Um agente avaliador não possui critérios objetivos.

Exemplo:

> Avalie se a implementação está boa.

Solução:

Definir uma Rubric, critérios de aceite e validações
obrigatórias.

### 25.9. Shared Write Conflicts

Múltiplos agentes modificam os mesmos recursos
simultaneamente.

Solução:

- Isolamento.
- Controle de concorrência.
- Branches independentes.
- Worktrees.
- Consolidação controlada.

### 25.10. Premature Multi-Agent

Construção de uma arquitetura multiagentes antes
de validar uma solução mais simples.

Solução:

Começar com Single Agent e evoluir com base em evidências.

### 25.11. Permission by Prompt

Utilizar instruções textuais como único mecanismo
de autorização.

Solução:

Aplicar controles reais de acesso, sandbox, validação
de ferramentas e credenciais de menor privilégio.

### 25.12. Success Criteria Mismatch

Definir critérios de sucesso incompatíveis com
as responsabilidades do agente.

Exemplo:

Um agente investigador somente pode encerrar quando
todos os problemas do banco forem corrigidos.

Entretanto, ele possui apenas permissões de leitura.

Solução:

Definir sucesso como investigação concluída,
evidências apresentadas e relatório entregue.

Esse antipattern está diretamente relacionado ao estudo
de caso realizado no módulo anterior.

### 25.13. Resumo dos antipatterns

| Antipattern | Principal problema |
|---|---|
| God Agent | Responsabilidades excessivas |
| Agent Explosion | Agentes desnecessários |
| Infinite Loop | Ausência de encerramento |
| Unbounded Delegation | Delegação sem limites |
| Context Pollution | Contexto excessivo |
| Tool Overexposure | Ferramentas desnecessárias |
| Blind Trust | Ausência de validação |
| Reviewer Without Criteria | Avaliação subjetiva |
| Shared Write Conflicts | Conflitos concorrentes |
| Premature Multi-Agent | Complexidade prematura |
| Permission by Prompt | Segurança insuficiente |
| Success Criteria Mismatch | Objetivos incompatíveis |

---

## 26. Glossário técnico

| Termo | Definição |
|---|---|
| Architecture | Organização e relacionamento dos componentes |
| Design Pattern | Solução arquitetural reutilizável |
| Agentic Workflow | Fluxo controlado que utiliza IA |
| Single Agent | Arquitetura com um agente principal |
| Multi-Agent | Sistema com múltiplos agentes |
| Prompt Chaining | Encadeamento sequencial de etapas |
| Sequential Agents | Agentes organizados sequencialmente |
| Routing | Seleção do destino de uma solicitação |
| Router | Componente responsável pelo direcionamento |
| Parallelization | Execução paralela de atividades |
| Sectioning | Divisão de uma tarefa em partes |
| Voting | Consolidação de múltiplas avaliações |
| Fan-out | Distribuição de atividades |
| Fan-in | Consolidação de resultados |
| ReAct | Combinação de decisão, ação e observação |
| Planning | Decomposição de objetivos |
| Planner | Componente responsável pelo planejamento |
| Executor | Componente responsável pela execução |
| Replanning | Revisão do plano durante a execução |
| Reflection | Revisão e refinamento de resultados |
| Evaluator | Componente responsável pela avaliação |
| Optimizer | Componente responsável pela melhoria |
| LLM-as-a-Judge | Modelo utilizado como avaliador |
| Rubric | Estrutura de critérios de avaliação |
| Supervisor | Coordenador de agentes |
| Handoff | Transferência de responsabilidade |
| Delegation | Distribuição de subtarefas |
| Orchestrator | Componente de coordenação |
| Worker | Componente executor de uma subtarefa |
| Aggregator | Consolidador de resultados |
| Event-Driven | Arquitetura orientada a eventos |
| Event Bus | Infraestrutura de distribuição de eventos |
| Event Queue | Fila de eventos |
| Idempotency | Repetição sem efeitos adicionais indesejados |
| Dead Letter Queue | Fila de eventos não processados |
| Shared State | Estado compartilhado |
| Message Passing | Comunicação por mensagens |
| Blackboard | Área colaborativa de conhecimento |
| Context Isolation | Isolamento de contexto |
| Task Contract | Contrato de uma tarefa |
| Result Contract | Contrato de resultado |
| Validation Gate | Ponto de validação |
| Retry | Nova tentativa |
| Backoff | Intervalo progressivo entre tentativas |
| Fallback | Estratégia alternativa |
| Circuit Breaker | Bloqueio temporário de operações com falhas |
| Checkpoint | Ponto de recuperação |
| Human-in-the-Loop | Participação humana em pontos de controle |
| Trade-off | Equilíbrio entre benefícios e desvantagens |
| ADR | Registro de decisão arquitetural |
| Antipattern | Solução recorrente com efeitos negativos |
| Observability | Capacidade de rastrear e compreender execuções |
| Latency | Tempo necessário para obter um resultado |
| Concurrency | Gerenciamento de atividades sobrepostas |
| Parallelism | Execução simultânea de atividades |

---

## 27. Material complementar

### 27.1. Referências sobre arquitetura de agentes

OpenAI — A Practical Guide to Building Agents:

https://openai.com/business/guides-and-resources/a-practical-guide-to-building-agents/

Anthropic — Building Effective Agents:

https://www.anthropic.com/research/building-effective-agents

Essa referência apresenta padrões como:

- Prompt Chaining.
- Routing.
- Parallelization.
- Orchestrator-Workers.
- Evaluator-Optimizer.

### 27.2. ReAct

ReAct: Synergizing Reasoning and Acting in Language Models.

https://arxiv.org/abs/2210.03629

Artigo de pesquisa sobre a combinação de raciocínio
e ações em modelos de linguagem.

### 27.3. Reflection e Refinamento

Self-Refine: Iterative Refinement with Self-Feedback.

https://arxiv.org/abs/2303.17651

Reflexion: Language Agents with Verbal Reinforcement Learning.

https://arxiv.org/abs/2303.11366

Esses trabalhos apresentam abordagens relacionadas à revisão,
feedback e melhoria de resultados.

Os mecanismos específicos desses artigos não são
necessariamente equivalentes entre si.

### 27.4. OpenAI Codex

https://developers.openai.com/codex/

### 27.5. OpenAI Agents SDK — TypeScript

https://openai.github.io/openai-agents-js/

### 27.6. OpenAI Agents SDK — Python

https://openai.github.io/openai-agents-python/

### 27.7. Model Context Protocol

https://modelcontextprotocol.io/

### 27.8. Agent Skills

https://agentskills.io/

### 27.9. Observação sobre as referências

As referências de pesquisa são indicadas para aprofundamento
conceitual.

Os detalhes atuais de configuração do Codex e dos SDKs
deverão ser verificados durante os módulos de implementação.

Os endereços e recursos específicos não foram verificados
em tempo real durante a elaboração desta aula.

---

## 28. Exercícios de fixação

Responda inicialmente sem consultar o material.

A avaliação será realizada posteriormente pelo instrutor.

### Distribuição da pontuação

| Categoria | Questões | Pontuação |
|---|---|---:|
| Objetivas | 01 a 12 | 3,6 |
| Discursivas | 13 a 18 | 2,4 |
| Estudos de caso | 19 e 20 | 4,0 |
| Total | 20 | 10,0 |

Cada questão objetiva vale 0,3 ponto.

Cada questão discursiva vale 0,4 ponto.

Cada estudo de caso vale 2,0 pontos.

A nota mínima adotada para aprovação será 7,0.

---

### Questão 01

Qual é a principal diferença entre anatomia e arquitetura
de agentes?

- A) Anatomia representa apenas o LLM.
- B) Arquitetura define somente as ferramentas.
- C) Anatomia identifica os componentes, enquanto arquitetura
     define como eles são organizados e relacionados.
- D) Não existe diferença.

Resposta:

---

### Questão 02

Qual arquitetura deve ser considerada inicialmente para
uma tarefa bem delimitada?

- A) Single Agent.
- B) Supervisor hierárquico.
- C) Event-Driven.
- D) Orchestrator-Workers com múltiplos avaliadores.

Resposta:

---

### Questão 03

Qual padrão é mais adequado quando as etapas de processamento
são conhecidas antecipadamente e possuem uma sequência definida?

- A) Handoff.
- B) Prompt Chaining.
- C) ReAct.
- D) Voting.

Resposta:

---

### Questão 04

Qual é a principal responsabilidade de um Router?

- A) Executar todas as tarefas.
- B) Armazenar informações permanentemente.
- C) Avaliar todos os resultados.
- D) Direcionar uma solicitação ao componente adequado.

Resposta:

---

### Questão 05

Qual padrão permite que o agente selecione novas ações
com base nos resultados observados?

- A) ReAct.
- B) Prompt Chaining.
- C) Event Bus.
- D) Circuit Breaker.

Resposta:

---

### Questão 06

Qual é a principal característica do Plan-and-Execute?

- A) Eliminar a necessidade de ferramentas.
- B) Executar todas as atividades simultaneamente.
- C) Separar planejamento e execução.
- D) Impedir qualquer alteração no plano.

Resposta:

---

### Questão 07

Qual é a principal diferença entre Reflection
e Evaluator-Optimizer?

- A) Reflection não utiliza inteligência artificial.
- B) Evaluator-Optimizer separa os papéis de geração
     e avaliação, enquanto Reflection enfatiza a revisão
     do próprio resultado.
- C) Reflection sempre utiliza múltiplos agentes.
- D) Evaluator-Optimizer não utiliza critérios.

Resposta:

---

### Questão 08

Qual padrão é adequado para executar atividades independentes
simultaneamente?

- A) Handoff.
- B) Prompt Chaining.
- C) Retry.
- D) Parallelization.

Resposta:

---

### Questão 09

Qual é a principal responsabilidade de um Supervisor?

- A) Coordenar agentes e consolidar resultados.
- B) Armazenar exclusivamente informações.
- C) Substituir todas as ferramentas.
- D) Executar apenas consultas SQL.

Resposta:

---

### Questão 10

Qual é a principal característica de um Handoff?

- A) Executar uma tarefa repetidamente.
- B) Transferir a responsabilidade de uma tarefa
     para outro agente.
- C) Avaliar o próprio resultado.
- D) Executar todos os agentes simultaneamente.

Resposta:

---

### Questão 11

Qual padrão é mais adequado quando subtarefas precisam
ser identificadas dinamicamente e distribuídas entre Workers?

- A) Prompt Chaining.
- B) Circuit Breaker.
- C) Orchestrator-Workers.
- D) Reflection.

Resposta:

---

### Questão 12

Qual mecanismo evita que um mesmo evento produza
efeitos adicionais indesejados quando recebido novamente?

- A) Reflection.
- B) Voting.
- C) Routing.
- D) Idempotência.

Resposta:

---

### Questão 13 — Discursiva

Explique a diferença entre um Agentic Workflow e um Agent.

Apresente um exemplo de cada abordagem aplicado
ao desenvolvimento de software.

Resposta:

---

### Questão 14 — Discursiva

Explique a diferença entre ReAct e Plan-and-Execute.

Em quais situações você utilizaria cada padrão?

Resposta:

---

### Questão 15 — Discursiva

Explique por que uma arquitetura multiagentes não é
necessariamente melhor do que uma arquitetura Single Agent.

Apresente pelo menos três desvantagens de utilizar
múltiplos agentes.

Resposta:

---

### Questão 16 — Discursiva

Explique a diferença entre:

- Delegation.
- Handoff.
- Supervisor.
- Routing.

Resposta:

---

### Questão 17 — Discursiva

Dois agentes estão modificando simultaneamente
o mesmo arquivo TypeScript.

Quais problemas podem ocorrer?

Quais estratégias arquiteturais você utilizaria
para evitar esses problemas?

Resposta:

---

### Questão 18 — Discursiva

Um agente responsável por investigar problemas no SQL Server
recebeu uma resposta de acesso negado ao tentar consultar
determinadas informações.

Explique por que executar Retry indefinidamente
não é uma solução adequada.

Qual comportamento o agente deveria apresentar?

Resposta:

---

### Questão 19 — Estudo de caso

Uma empresa deseja construir um sistema capaz de investigar
bugs em uma aplicação composta por:

- Next.js.
- React.
- Express.
- Prisma.
- SQL Server.

O sistema deverá:

- Receber uma descrição do problema.
- Investigar a possível causa.
- Analisar frontend, backend e banco quando necessário.
- Executar testes autorizados.
- Apresentar evidências.
- Elaborar um relatório técnico.

O sistema não poderá modificar código-fonte
nem realizar alterações no banco de dados.

#### Parte A — Escolha arquitetural

Qual arquitetura você utilizaria inicialmente?

Quais padrões seriam necessários?

Justifique sua decisão.

Resposta:

#### Parte B — Especificação do agente principal

```text
AGENT SPECIFICATION

Nome:

Identidade:

Objetivo:

Domínio:

Responsabilidades:

Contexto:

Tools:

Skills:

Memory:

State:

Nível de autonomia:

Permissões:

Restrições:

Formato de entrega:

Critérios de sucesso:

Condições de encerramento:
```

#### Parte C — Diagrama arquitetural

Represente a arquitetura utilizando um diagrama ASCII.

Resposta:

```text
INSIRA O DIAGRAMA AQUI
```

#### Parte D — Segurança e validação

Como você garantiria que o agente não modificasse
arquivos nem dados?

Como validaria a qualidade do diagnóstico?

Resposta:

#### Critérios de avaliação da questão 19

| Critério | Pontuação |
|---|---:|
| Escolha e justificativa arquitetural | 0,4 |
| Especificação do agente | 0,8 |
| Diagrama arquitetural | 0,3 |
| Segurança e validação | 0,5 |
| Total | 2,0 |

---

### Questão 20 — Estudo de caso

Uma empresa deseja construir um sistema agêntico
para auxiliar o desenvolvimento de novas funcionalidades.

O sistema deverá:

1. Receber um requisito de negócio.
2. Interpretar as regras de negócio.
3. Avaliar impactos arquiteturais.
4. Elaborar um plano de implementação.
5. Implementar alterações autorizadas.
6. Executar testes.
7. Revisar a qualidade do código.
8. Corrigir problemas identificados.
9. Entregar um relatório final.

O sistema deverá utilizar especialistas quando necessário.

Operações de produção não serão permitidas.

#### Parte A — Arquitetura

Quais padrões arquiteturais você utilizaria?

Explique a responsabilidade de cada padrão escolhido.

Resposta:

#### Parte B — Agentes

Quais agentes você criaria?

Para cada agente, informe:

- Nome.
- Objetivo.
- Responsabilidades.
- Tools.
- Skills.
- Permissões.
- Restrições.

Resposta:

#### Parte C — Orquestração

Explique como os agentes se comunicariam.

Identifique:

- Quem receberia o requisito.
- Quem elaboraria o plano.
- Quem distribuiria as atividades.
- Quem implementaria.
- Quem avaliaria.
- Quem consolidaria o resultado.

Resposta:

#### Parte D — Diagrama arquitetural

Represente a arquitetura utilizando um diagrama ASCII.

Resposta:

```text
INSIRA O DIAGRAMA AQUI
```

#### Parte E — Controle de execução

Defina:

- Critérios de sucesso.
- Condições de encerramento.
- Limites de tentativas.
- Estratégia de recuperação de falhas.
- Pontos de aprovação humana.

Resposta:

#### Critérios de avaliação da questão 20

| Critério | Pontuação |
|---|---:|
| Seleção dos padrões | 0,4 |
| Definição dos agentes | 0,4 |
| Orquestração e comunicação | 0,4 |
| Diagrama arquitetural | 0,3 |
| Segurança e controle de execução | 0,5 |
| Total | 2,0 |

---

## 29. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Diferenciar anatomia e arquitetura de agentes.
- [ ] Compreender as camadas de uma arquitetura agêntica.
- [ ] Diferenciar Agentic Workflows e Agents.
- [ ] Compreender Single Agent Architecture.
- [ ] Compreender Prompt Chaining.
- [ ] Compreender Sequential Agents.
- [ ] Compreender Routing.
- [ ] Compreender Parallelization.
- [ ] Compreender Fan-out e Fan-in.
- [ ] Compreender ReAct.
- [ ] Compreender Plan-and-Execute.
- [ ] Compreender Replanning.
- [ ] Compreender Reflection.
- [ ] Compreender Evaluator-Optimizer.
- [ ] Compreender LLM-as-a-Judge.
- [ ] Compreender Supervisor.
- [ ] Compreender Handoff.
- [ ] Diferenciar Handoff e Delegation.
- [ ] Compreender Orchestrator-Workers.
- [ ] Compreender arquiteturas orientadas a eventos.
- [ ] Compreender idempotência.
- [ ] Compreender arquiteturas híbridas.
- [ ] Compreender contratos de comunicação.
- [ ] Compreender gerenciamento de estado compartilhado.
- [ ] Compreender isolamento de contexto.
- [ ] Compreender Retry e Fallback.
- [ ] Compreender Circuit Breaker.
- [ ] Compreender Checkpoints.
- [ ] Compreender Human-in-the-Loop.
- [ ] Identificar trade-offs arquiteturais.
- [ ] Selecionar padrões adequados ao problema.
- [ ] Identificar antipatterns.
- [ ] Compreender a aplicação dos conceitos no Codex.
- [ ] Elaborar uma especificação arquitetural.
- [ ] Concluir os exercícios de fixação.

### Avaliação

Nota: ___ / 10

Data de início:

Data de conclusão:

Questões objetivas: ___ / 3,6

Questões discursivas: ___ / 2,4

Estudos de caso: ___ / 4,0

Conceitos dominados:

Conceitos que precisam ser revisados:

Observações do instrutor:

Situação:

---

## 30. Cronograma da formação

| Módulo | Conteúdo | Status | Nota |
|---|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Concluído | 8,0 |
| 02 | Arquitetura e Design Patterns | Em estudo | - |
| 03 | LLMs e Context Engineering | Pendente | - |
| 04 | Tools e Function Calling | Pendente | - |
| 05 | Memória, estado e RAG | Pendente | - |
| 06 | Skills e MCP | Pendente | - |
| 07 | Orquestração e multiagentes | Pendente | - |
| 08 | Segurança e autonomia | Pendente | - |
| 09 | Estrutura de agentes no Codex | Pendente | - |
| 10 | Desenvolvimento do primeiro agente | Pendente | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 03 — LLMs, Context Engineering e Instructions.

Conteúdo previsto:

- Fundamentos de modelos de linguagem.
- Transformers em nível conceitual.
- Tokens e tokenização.
- Context Window.
- Context Engineering.
- Prompt Engineering.
- Instruction Engineering.
- Hierarquia de instruções.
- System Instructions.
- Developer Instructions.
- User Instructions.
- Structured Outputs.
- Temperatura e parâmetros de geração.
- Modelos de raciocínio.
- Seleção de modelos.
- Context Compaction.
- Context Isolation.
- Context Pollution.
- Estratégias de redução de tokens.
- Gerenciamento de contexto em agentes.
- Instruções persistentes no Codex.
- Organização do AGENTS.md.
- Boas práticas de instruções para agentes.
- Avaliação de qualidade das instruções.

---

## Resumo do módulo

A arquitetura de agentes define como componentes,
responsabilidades e mecanismos de controle são organizados
para alcançar determinado objetivo.

Single Agent é uma arquitetura adequada para começar
quando um único agente consegue atender aos requisitos.

Prompt Chaining organiza atividades sequenciais.

Routing direciona solicitações aos especialistas adequados.

Parallelization distribui atividades independentes.

ReAct permite adaptar ações conforme os resultados observados.

Plan-and-Execute separa planejamento e execução.

Reflection permite revisar e melhorar resultados.

Evaluator-Optimizer separa geração e avaliação.

Supervisor coordena agentes especializados.

Handoff transfere responsabilidades entre agentes.

Orchestrator-Workers decompõe tarefas e distribui
subtarefas dinamicamente.

Event-Driven permite iniciar atividades a partir de
eventos externos.

Arquiteturas híbridas combinam padrões conforme
as necessidades do problema.

Sistemas multiagentes exigem contratos de comunicação,
gerenciamento de estado, isolamento de contexto,
segurança e mecanismos de recuperação de falhas.

A seleção arquitetural deve considerar qualidade,
custo, latência, segurança, complexidade e autonomia.

Uma arquitetura mais complexa não é necessariamente
uma arquitetura melhor.

O principal objetivo de um engenheiro de agentes
é selecionar a arquitetura mais simples capaz de
atender aos requisitos com segurança e qualidade.

Antes de implementar um sistema agêntico, devemos
compreender o problema, definir responsabilidades,
selecionar padrões e estabelecer critérios verificáveis
de sucesso e encerramento.

---

**Fim do Módulo 02 — Arquitetura e Design Patterns de Agentes de IA**