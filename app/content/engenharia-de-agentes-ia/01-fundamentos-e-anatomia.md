# Aula 01 — Fundamentos e anatomia de um agente de IA

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex
**Módulo:** 01 de 12
**Duração estimada:** 60 a 90 minutos
**Modalidade:** Teórica e conceitual
**Nível:** Fundamentos técnicos

---

## Sumário

1. Objetivos de aprendizagem
2. O paradigma de desenvolvimento agêntico
3. O que é um agente de IA?
4. Diferenciando os conceitos
5. Anatomia de um agente
6. Agent Loop — Ciclo de execução
7. Níveis de autonomia
8. Determinismo versus comportamento probabilístico
9. Quando utilizar agentes de IA?
10. Aplicação dos conceitos no Codex
11. Projeto conceitual do primeiro agente
12. Principais erros na construção de agentes
13. Glossário técnico
14. Material complementar
15. Exercícios de fixação
16. Critérios de conclusão
17. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Compreender o que caracteriza um agente de IA.
- Diferenciar agentes, LLMs, chatbots, automações e copilotos.
- Identificar os componentes internos de um agente.
- Compreender o ciclo de execução de um agente.
- Entender os diferentes níveis de autonomia.
- Diferenciar comportamentos determinísticos e probabilísticos.
- Identificar situações em que utilizar agentes é justificável.
- Compreender o papel do Codex no ecossistema de agentes.
- Projetar conceitualmente um agente antes de implementá-lo.

Nesta aula, não serão implementados agentes nem arquivos de
configuração. O foco será exclusivamente conceitual.

---

## 2. O paradigma de desenvolvimento agêntico

### 2.1. Programação tradicional

Na programação tradicional, o desenvolvedor define explicitamente
as instruções que o sistema deverá executar.

```text
ENTRADA
   |
   v
REGRAS PROGRAMADAS
   |
   v
PROCESSAMENTO
   |
   v
RESULTADO
```

Considere um sistema de aprovação de crédito.

O desenvolvedor estabelece condições como renda mínima, idade,
pontuação de crédito e comprometimento financeiro.

O sistema recebe os dados, aplica as regras e apresenta um resultado.

A lógica de decisão está implementada no código-fonte.

| Característica | Comportamento |
|---|---|
| Fluxo de execução | Predefinido |
| Tomada de decisão | Regras programadas |
| Previsibilidade | Alta |
| Flexibilidade | Limitada às regras |
| Tratamento de exceções | Programado |
| Autonomia | Limitada |
| Responsabilidade pela lógica | Desenvolvedor |

Esse modelo continua sendo fundamental para sistemas financeiros,
autenticação, autorização, regras de negócio e processamento
transacional.

### 2.2. Programação agêntica

Na programação agêntica, parte da tomada de decisão é delegada
a um modelo de inteligência artificial.

Em vez de programar antecipadamente todas as etapas necessárias,
o desenvolvedor estabelece:

- Objetivo.
- Contexto.
- Ferramentas disponíveis.
- Restrições.
- Critérios de sucesso.
- Condições de encerramento.

O agente pode então decidir como conduzir a execução.

```text
OBJETIVO
   |
   v
ANÁLISE DO CONTEXTO
   |
   v
SELEÇÃO DE UMA AÇÃO <-----------+
   |                            |
   v                            |
EXECUÇÃO                        |
   |                            |
   v                            |
AVALIAÇÃO DO RESULTADO          |
   |                            |
   v                            |
OBJETIVO ATINGIDO? --- NÃO -----+
   |
  SIM
   |
   v
RESULTADO FINAL
```

Imagine que você solicite ao Codex:

> Investigue por que o campo Vendedor não apresenta registros
> após a seleção da Loja de Venda.

O agente poderá:

1. Investigar o componente React.
2. Identificar a API responsável.
3. Analisar os parâmetros enviados.
4. Verificar o backend.
5. Consultar o schema do Prisma.
6. Formular hipóteses.
7. Executar testes.
8. Elaborar um diagnóstico.

Você definiu o objetivo, mas não necessariamente a sequência
de operações.

O agente possui liberdade para determinar parte dessa sequência.

### 2.3. Comparação entre os paradigmas

| Característica | Tradicional | Agêntico |
|---|---|---|
| Entrada | Dados e parâmetros | Objetivos e contexto |
| Decisão | Código | Modelo de IA e regras |
| Fluxo | Predefinido | Adaptável |
| Resultado | Mais previsível | Pode variar |
| Planejamento | Desenvolvedor | Desenvolvedor e agente |
| Tratamento de imprevistos | Regras explícitas | Adaptação |
| Testabilidade | Mais simples | Mais complexa |
| Custo | Mais previsível | Variável |
| Segurança | Controle programático | Controle programático e comportamental |

A programação agêntica não substitui a programação tradicional.
Ela adiciona uma nova camada de capacidade de decisão ao software.

---

## 3. O que é um agente de IA?

Um agente de inteligência artificial é um sistema computacional
capaz de interpretar um objetivo, observar seu ambiente, selecionar
ações, utilizar recursos disponíveis e avaliar os resultados obtidos,
com algum grau de autonomia.

### 3.1. Características fundamentais

| Característica | Descrição |
|---|---|
| Orientação a objetivos | Trabalha para alcançar determinado resultado |
| Percepção | Recebe informações sobre o ambiente |
| Tomada de decisão | Seleciona ações adequadas ao contexto |
| Capacidade de ação | Interage com ferramentas e sistemas |
| Adaptação | Pode modificar sua estratégia |
| Autonomia | Executa atividades sem orientação a cada etapa |
| Avaliação | Verifica o resultado das ações |

Um agente não precisa ser completamente autônomo.

Na maioria dos ambientes corporativos, sua autonomia deve ser
deliberadamente limitada.

### 3.2. Composição conceitual

```text
AGENTE DE IA
|
+-- Modelo de inteligência artificial
+-- Objetivo
+-- Instruções
+-- Contexto
+-- Ferramentas
+-- Estado de execução
+-- Mecanismos de controle
+-- Infraestrutura de execução
```

Podemos representar conceitualmente um agente da seguinte maneira:

Agente = Modelo + Objetivo + Instruções + Contexto
         + Capacidade de ação + Controle de execução

Essa representação não é uma fórmula matemática ou uma
especificação oficial.

Memória persistente, Skills, planejamento explícito e comunicação
com outros agentes são capacidades adicionais que podem ser
incorporadas conforme a necessidade.

Nem todo agente precisa possuir todos esses recursos.

---

## 4. Diferenciando os conceitos

Um dos erros mais comuns no estudo de inteligência artificial
é considerar qualquer aplicação que utiliza um LLM como um agente.

### 4.1. LLM — Large Language Model

Um LLM é um modelo de linguagem treinado para processar e gerar
conteúdo.

Exemplos de famílias de modelos:

- GPT.
- Claude.
- Gemini.
- Llama.

Suas capacidades podem incluir:

- Interpretação de linguagem.
- Geração de código.
- Classificação.
- Análise de informações.
- Resolução de problemas.
- Formulação de hipóteses.

```text
INPUT --> LLM --> OUTPUT
```

Isoladamente, um LLM não possui necessariamente acesso ao sistema
operacional, banco de dados, APIs ou arquivos locais.

Essas capacidades precisam ser disponibilizadas pela aplicação.

O LLM é o motor de decisão do agente, não o agente inteiro.

### 4.2. Chatbot

Um chatbot é uma interface conversacional que permite a interação
entre um usuário e um sistema.

```text
USUÁRIO
   |
   v
INTERFACE CONVERSACIONAL
   |
   v
MODELO OU REGRAS
   |
   v
RESPOSTA
```

Um chatbot pode funcionar com regras tradicionais, utilizar um
LLM ou servir como interface para um agente.

A existência de uma interface de chat não caracteriza, por si só,
um sistema agêntico.

### 4.3. Automação

Uma automação executa uma sequência de atividades previamente
estabelecida.

```text
RECEBER E-MAIL
      |
      v
EXTRAIR ANEXO
      |
      v
SALVAR ARQUIVO
      |
      v
ENVIAR NOTIFICAÇÃO
```

O fluxo foi definido antes da execução.

Uma automação pode utilizar inteligência artificial em determinadas
etapas sem necessariamente se tornar um agente.

Por exemplo, utilizar um LLM apenas para classificar um e-mail
dentro de um fluxo fixo continua sendo uma automação com IA.

### 4.4. Copiloto

Um copiloto é um sistema de assistência que trabalha em colaboração
com um usuário.

Ele pode:

- Sugerir soluções.
- Produzir conteúdo.
- Analisar código.
- Auxiliar na tomada de decisões.
- Recomendar melhorias.

O usuário continua exercendo papel central na condução do trabalho.

Um copiloto também pode possuir capacidades agênticas.

### 4.5. Agente

Um agente recebe um objetivo e possui capacidade de selecionar
e executar ações para alcançá-lo.

```text
USUÁRIO
   |
   v
OBJETIVO
   |
   v
AGENTE <---------------+
   |                   |
   v                   |
FERRAMENTAS            |
   |                   |
   v                   |
RESULTADOS ------------+
   |
   v
ENTREGA FINAL
```

### 4.6. Sistema multiagentes

Um sistema multiagentes utiliza múltiplos agentes que cooperam
ou executam responsabilidades distintas para alcançar um objetivo.

```text
SISTEMA DE ENGENHARIA DE SOFTWARE
|
+-- Agente de requisitos
+-- Agente de arquitetura
+-- Agente de desenvolvimento
+-- Agente de segurança
+-- Agente de testes
```

Esse conceito será estudado detalhadamente no módulo de orquestração.

### 4.7. Resumo comparativo

| Tecnologia | Principal responsabilidade |
|---|---|
| LLM | Processar informações e gerar respostas |
| Chatbot | Interagir com usuários |
| Automação | Executar fluxos predefinidos |
| Copiloto | Auxiliar o usuário |
| Agente | Selecionar e executar ações |
| Multiagentes | Coordenar múltiplos agentes |

---

## 5. Anatomia de um agente

A arquitetura abaixo representa um modelo de referência, não
necessariamente a implementação interna de todos os agentes.

```text
+-----------------------------------------------+
|                   USUÁRIO                     |
+-----------------------+-----------------------+
                        |
                     Objetivo
                        |
                        v
+-----------------------------------------------+
|                 AGENT HARNESS                 |
|                                               |
|   Instructions              Context           |
|         |                      |              |
|         +----------+-----------+              |
|                    v                          |
|                   LLM                         |
|                    |                          |
|         +----------+----------+               |
|         v          v          v               |
|       Memory     Tools      Skills            |
|                                               |
|       State / Planning / Agent Loop           |
|                                               |
|          Guardrails / Permissions             |
+-----------------------+-----------------------+
                        |
                        v
              AMBIENTE DE EXECUÇÃO
                        |
          +-------------+-------------+
          v             v             v
       Arquivos        APIs      Banco de dados
```

### 5.1. LLM — Motor de inteligência

O Large Language Model é responsável pelo processamento de
informações e pela geração de respostas ou solicitações de ações.

Dentro de uma arquitetura agêntica, o modelo pode assumir
responsabilidades como:

- Interpretar objetivos.
- Identificar problemas.
- Formular hipóteses.
- Elaborar estratégias.
- Selecionar ferramentas.
- Interpretar resultados.
- Avaliar o progresso.

Entretanto, existem limitações importantes.

| Capacidade | LLM isolado |
|---|---|
| Interpretar linguagem | Sim |
| Gerar código | Sim |
| Elaborar estratégias | Sim |
| Acessar arquivos locais | Não diretamente |
| Executar comandos | Não diretamente |
| Consultar banco de dados | Não diretamente |
| Alterar sistemas externos | Não diretamente |
| Armazenar memória persistente | Não diretamente |
| Garantir precisão absoluta | Não |

O modelo pode solicitar ações. A infraestrutura de execução
é responsável por realizá-las.

Uma analogia com engenharia de software seria considerar o LLM
um serviço especializado em interpretação e tomada de decisões
probabilísticas.

### 5.2. Instructions — Instruções

As instruções estabelecem o comportamento esperado do agente.

Elas podem definir:

- Identidade.
- Responsabilidades.
- Especialidades.
- Regras operacionais.
- Restrições.
- Formato de entrega.
- Critérios de sucesso.

#### Estrutura conceitual

```text
INSTRUCTIONS
|
+-- Identity
|   +-- Quem é o agente?
|
+-- Role
|   +-- Qual é sua função?
|
+-- Objective
|   +-- Qual resultado deve alcançar?
|
+-- Responsibilities
|   +-- Quais são suas responsabilidades?
|
+-- Workflow
|   +-- Como deve conduzir o trabalho?
|
+-- Constraints
|   +-- Quais são suas limitações?
|
+-- Output
    +-- Como deve entregar o resultado?
```

#### Exemplo: agente arquiteto de software

| Propriedade | Definição |
|---|---|
| Identity | Senior Software Architect |
| Role | Arquiteto de software |
| Objective | Garantir qualidade arquitetural |
| Responsibilities | Analisar arquitetura e dependências |
| Workflow | Investigar, avaliar e recomendar |
| Constraints | Não modificar código-fonte |
| Output | Relatório técnico fundamentado |

Estamos definindo um contrato de comportamento, e não apenas
atribuindo uma personalidade ao modelo.

Instruções excessivamente extensas, contraditórias ou redundantes
também podem comprometer o comportamento do agente.

### 5.3. Context — Contexto

Contexto é o conjunto de informações disponibilizadas ao modelo
para que ele possa interpretar e executar uma tarefa.

Imagine a seguinte solicitação:

> Implemente a autenticação da aplicação.

Um agente que desconhece a arquitetura do projeto pode recomendar
soluções tecnicamente válidas, mas incompatíveis com o sistema.

No projeto Venda Cantada, o contexto poderia incluir:

```text
CONTEXT
|
+-- Arquitetura do monorepo
+-- Next.js
+-- React
+-- Express
+-- TypeScript
+-- Prisma
+-- SQL Server
+-- Microsoft Entra ID
+-- Regras de negócio
+-- Perfis de acesso
+-- Documentação técnica
+-- Código-fonte
```

#### Tipos de contexto

| Tipo | Exemplo |
|---|---|
| Contexto de sistema | Regras gerais de comportamento |
| Contexto organizacional | Padrões da empresa |
| Contexto do projeto | Arquitetura e tecnologias |
| Contexto da tarefa | Demanda atual |
| Contexto histórico | Interações anteriores |
| Contexto recuperado | Documentação consultada |
| Contexto operacional | Resultados de ferramentas |

#### Context Window — Janela de contexto

Todo modelo possui um limite de informações que consegue processar
em determinada execução.

```text
JANELA DE CONTEXTO
+--------------------------------------+
| Instruções                           |
+--------------------------------------+
| Histórico                            |
+--------------------------------------+
| Documentação                         |
+--------------------------------------+
| Solicitação do usuário               |
+--------------------------------------+
| Resultados das ferramentas           |
+--------------------------------------+
| Espaço para geração da resposta      |
+--------------------------------------+
```

Uma janela de contexto maior não significa automaticamente
maior qualidade.

Fornecer informações irrelevantes pode:

- Aumentar o consumo de tokens.
- Aumentar custos.
- Prejudicar a identificação de informações importantes.
- Introduzir instruções conflitantes.
- Aumentar a latência.

A disciplina responsável por selecionar, organizar e disponibilizar
informações relevantes é chamada de Context Engineering.

### 5.4. Tools — Ferramentas

Tools são interfaces que permitem ao agente executar operações
além da geração de texto.

Uma ferramenta pode representar uma função, comando, serviço,
API ou integração externa.

| Tool | Capacidade |
|---|---|
| Filesystem | Ler e modificar arquivos |
| Terminal | Executar comandos |
| Git | Analisar alterações |
| SQL Server | Consultar dados |
| HTTP Client | Consumir APIs |
| Azure DevOps | Consultar tarefas |
| Test Runner | Executar testes |
| Browser | Interagir com aplicações |

#### Comunicação entre modelo e ferramenta

```text
+------------------+
|       LLM        |
+--------+---------+
         |
         | Solicita uma operação
         v
+------------------+
|     RUNTIME      |
+--------+---------+
         |
         | Valida parâmetros e permissões
         v
+------------------+
|       TOOL       |
+--------+---------+
         |
         | Executa operação
         v
+------------------+
|    RESULTADO     |
+--------+---------+
         |
         | Retorna informações
         v
+------------------+
|       LLM        |
+------------------+
```

O modelo pode produzir uma solicitação estruturada contendo
o nome da ferramenta e seus parâmetros.

O runtime valida a solicitação, executa a operação e fornece
o resultado ao modelo.

Esse mecanismo é conhecido como Tool Calling ou Function Calling.

Uma distinção fundamental:

O agente pode solicitar uma ferramenta, mas não deve ser
responsável por decidir sozinho se possui autorização para
executá-la.

### 5.5. Skills — Habilidades

Uma Skill é um conjunto reutilizável de instruções e recursos
que orienta a realização de determinada atividade.

Enquanto as instruções do agente definem sua identidade e
comportamento geral, as Skills fornecem conhecimento operacional
especializado.

```text
SOFTWARE ENGINEER
|
+-- Skill: Code Review
+-- Skill: Debugging
+-- Skill: Unit Testing
+-- Skill: SQL Optimization
+-- Skill: API Documentation
+-- Skill: Security Audit
+-- Skill: Database Migration
```

#### Anatomia conceitual de uma Skill

```text
SKILL
|
+-- Identificação
+-- Descrição
+-- Condições de utilização
+-- Procedimento operacional
+-- Regras específicas
+-- Referências
+-- Scripts auxiliares (opcional)
+-- Critérios de validação
```

Uma Skill pode conter:

- Instruções.
- Procedimentos.
- Referências.
- Scripts.
- Templates.
- Critérios de validação.

#### Diferença entre Agent, Skill e Tool

| Componente | Pergunta | Exemplo |
|---|---|---|
| Agent | Quem executa? | Database Engineer |
| Skill | Como executar? | SQL Optimization |
| Tool | Qual operação realizar? | Consultar plano de execução |

Não é necessário criar um agente para cada habilidade.

Um único agente pode utilizar diversas Skills, e uma mesma
Skill pode ser reutilizada por diferentes agentes.

### 5.6. Memory — Memória

A memória permite recuperar informações relevantes para uma
execução.

Existem diferentes formas de classificar a memória.

Para nossa formação, utilizaremos quatro categorias conceituais.

| Tipo | Finalidade | Exemplo |
|---|---|---|
| Working Memory | Informações da tarefa atual | Arquivos em análise |
| Episodic Memory | Experiências anteriores | Correções realizadas |
| Semantic Memory | Conhecimentos e fatos | Regras de negócio |
| Procedural Memory | Conhecimento sobre procedimentos | Padrões de desenvolvimento |

#### Memória de curto prazo

Está associada à execução atual.

Pode incluir:

- Histórico da conversa.
- Resultados de comandos.
- Hipóteses levantadas.
- Etapas concluídas.
- Informações temporárias.

#### Memória de longo prazo

Está associada às informações que precisam permanecer disponíveis
entre sessões.

Pode utilizar:

- Arquivos.
- Bancos relacionais.
- Bancos vetoriais.
- Document Stores.
- Sistemas de recuperação de informações.

```text
                  AGENTE
                     |
            Recuperar informação
                     |
                     v
              MEMORY SERVICE
                     |
       +-------------+-------------+
       v             v             v
    Arquivos      SQL Server    Vector DB
```

Um agente não aprende permanentemente apenas porque executou
uma atividade.

É necessário existir algum mecanismo que preserve e recupere
as informações.

Salvar uma informação também não significa que ela será
automaticamente utilizada pelo agente.

O sistema precisa possuir uma estratégia de recuperação e
disponibilização dessa informação no contexto.

### 5.7. State — Estado

O estado representa a situação atual de uma execução.

Imagine um agente investigando um problema de autenticação.

| Propriedade | Estado atual |
|---|---|
| Objetivo | Investigar erro no login |
| Status | Em execução |
| Etapa atual | Análise do middleware |
| Arquivos analisados | 8 |
| Testes executados | 3 |
| Hipótese atual | Token expirado |
| Tentativas | 2 |
| Aprovação pendente | Não |

A diferença fundamental é que a memória permite recuperar
informações, enquanto o estado representa o andamento da execução.

O gerenciamento de estado permite implementar:

- Retomada de tarefas.
- Recuperação de falhas.
- Checkpoints.
- Fluxos de longa duração.
- Controle de progresso.

### 5.8. Planning — Planejamento

Planejamento é a capacidade de decompor um objetivo complexo
em atividades menores.

Considere a seguinte solicitação:

> Investigue por que a aplicação apresenta erro ao autenticar
> usuários.

Um possível planejamento seria:

```text
OBJETIVO: Investigar erro de autenticação
|
+-- 1. Identificar o fluxo de autenticação
+-- 2. Analisar configurações
+-- 3. Verificar middleware
+-- 4. Analisar logs
+-- 5. Formular hipóteses
+-- 6. Executar testes
+-- 7. Validar a causa
+-- 8. Elaborar relatório
```

Um agente pode alterar seu planejamento durante a execução
caso encontre informações relevantes.

Existem agentes que elaboram planos explícitos e outros que
selecionam a próxima ação de forma incremental.

Portanto, planejamento explícito não é obrigatório em toda
arquitetura agêntica.

### 5.9. Guardrails — Mecanismos de proteção

Guardrails são mecanismos utilizados para controlar o comportamento
e as operações do agente.

```text
AGENTE SOLICITA OPERAÇÃO
           |
           v
    VALIDAR PERMISSÕES
           |
      +----+----+
      v         v
  PERMITIDO   NEGADO
      |         |
      v         v
   EXECUTAR   BLOQUEAR
```

#### Categorias de controle

| Controle | Finalidade |
|---|---|
| Sandbox | Restringir o ambiente de execução |
| Permissions | Controlar acessos |
| Approval | Exigir autorização humana |
| Rate Limit | Limitar operações |
| Budget Limit | Limitar custos |
| Timeout | Limitar tempo de execução |
| Validation | Validar entradas e resultados |
| Privacy | Proteger informações sensíveis |
| Observability | Rastrear operações |

Existem duas categorias importantes de controle.

#### Controle comportamental

Instruções fornecidas ao agente.

Exemplo:

> Não alterar registros no banco de produção.

#### Controle programático

Permissões efetivas que impedem a operação, mesmo quando
o modelo tenta executá-la.

Exemplo:

Utilizar uma credencial de banco de dados que possui apenas
permissões de leitura.

Escrever uma instrução dizendo que o agente não pode executar
DELETE ou UPDATE não é suficiente.

A credencial utilizada pelo agente também deve possuir
permissões efetivas de somente leitura.

**Nunca utilize apenas instruções textuais como mecanismo
de segurança.**

### 5.10. Harness — Infraestrutura de execução

O Agent Harness é a infraestrutura de software que transforma
o uso de um modelo em um sistema capaz de executar atividades.

Esse conceito será particularmente importante em nossa
formação com Codex.

```text
AGENT HARNESS
|
+-- Model Client
|   +-- Comunicação com o LLM
|
+-- Context Manager
|   +-- Gerenciamento de contexto
|
+-- Tool Registry
|   +-- Ferramentas disponíveis
|
+-- Tool Executor
|   +-- Execução de ferramentas
|
+-- Session Manager
|   +-- Controle de sessões
|
+-- State Manager
|   +-- Estado da execução
|
+-- Security Manager
|   +-- Permissões e aprovações
|
+-- Observability
|   +-- Logs e rastreamento
|
+-- Agent Loop
    +-- Coordenação das etapas
```

Esses nomes representam responsabilidades arquiteturais
ilustrativas, não necessariamente classes ou módulos internos
do Codex.

O harness pode gerenciar:

- Comunicação com o modelo.
- Execução de ferramentas.
- Sessões.
- Contexto.
- Estado.
- Permissões.
- Tratamento de erros.
- Recuperação do trabalho.
- Condições de encerramento.

O Codex já disponibiliza uma infraestrutura agêntica.

Ao configurar agentes dentro dele, não precisamos desenvolver
todo esse mecanismo do zero.

#### Harness versus ambiente de execução

| Componente | Responsabilidade |
|---|---|
| Harness | Coordenar a execução do agente |
| Environment | Disponibilizar o ambiente computacional |
| Sandbox | Isolar e restringir operações |
| LLM | Interpretar informações e selecionar ações |

O harness pode coordenar uma operação executada em um computador
local, container ou outro ambiente compatível.

---

## 6. Agent Loop — Ciclo de execução

O Agent Loop é o mecanismo que permite que um agente execute
múltiplas ações até concluir uma tarefa ou atingir uma condição
de encerramento.

```text
             INÍCIO
                |
                v
        RECEBER OBJETIVO
                |
                v
        CARREGAR CONTEXTO
                |
                v
        INTERPRETAR TAREFA
                |
                v
       SELECIONAR UMA AÇÃO <--------+
                |                   |
                v                   |
       VALIDAR PERMISSÕES           |
                |                   |
                v                   |
          EXECUTAR AÇÃO             |
                |                   |
                v                   |
        OBSERVAR RESULTADO          |
                |                   |
                v                   |
         ATUALIZAR ESTADO           |
                |                   |
                v                   |
       OBJETIVO ATINGIDO? -- NÃO ---+
                |
               SIM
                |
                v
         ENTREGAR RESULTADO
                |
                v
               FIM
```

### 6.1. Pseudocódigo conceitual

```text
Receber objetivo
Inicializar estado
Carregar contexto

Enquanto nenhuma condição de encerramento for atingida:

    Analisar informações disponíveis

    Selecionar próxima ação

    Validar permissões

    Executar ação autorizada

    Observar resultado

    Atualizar estado

    Avaliar progresso

    Verificar critérios de sucesso

    Verificar condições de encerramento

Entregar resultado
```

### 6.2. Simulação de uma execução

Imagine um agente investigando um erro no campo Vendedor.

| Iteração | Observação | Decisão | Ação |
|---|---|---|---|
| 1 | Campo vendedor vazio | Investigar frontend | Ler componente |
| 2 | Requisição identificada | Investigar API | Ler serviço |
| 3 | Parâmetro incorreto | Investigar backend | Analisar controller |
| 4 | Divergência encontrada | Validar hipótese | Executar teste |
| 5 | Hipótese confirmada | Consolidar diagnóstico | Gerar relatório |

Cada resultado influencia as próximas decisões.

### 6.3. Condições de encerramento

Um agente não pode executar indefinidamente.

| Condição | Comportamento esperado |
|---|---|
| Objetivo atingido | Finalizar com sucesso |
| Limite de tentativas | Interromper execução |
| Limite de custo | Encerrar ou solicitar autorização |
| Falta de informação | Solicitar esclarecimento |
| Falta de permissão | Interromper ou pedir autorização |
| Erro irrecuperável | Reportar falha |
| Cancelamento humano | Encerrar atividade |

Uma arquitetura que não estabelece condições de encerramento
pode gerar loops desnecessários, consumo excessivo de tokens
e operações repetidas.

---

## 7. Níveis de autonomia

Autonomia não é uma característica binária.

Um agente pode possuir diferentes graus de independência.

Para fins didáticos, utilizaremos a classificação abaixo.
Ela não representa um padrão universal de mercado.

| Nível | Classificação | Comportamento |
|---|---|---|
| 0 | Consultiva | Apenas fornece informações |
| 1 | Assistida | Recomenda ações ao usuário |
| 2 | Supervisionada | Executa ações autorizadas |
| 3 | Autônoma limitada | Decide e executa dentro de um escopo |
| 4 | Autônoma avançada | Gerencia tarefas complexas |
| 5 | Altamente autônoma | Opera com intervenção humana mínima |

### 7.1. Exemplo aplicado ao desenvolvimento de software

| Nível | Comportamento |
|---|---|
| 0 | Explica um erro de compilação |
| 1 | Sugere uma correção |
| 2 | Corrige após autorização |
| 3 | Corrige e executa testes dentro do projeto |
| 4 | Investiga, implementa, testa e prepara um PR |
| 5 | Gerencia continuamente demandas autorizadas |

O nível ideal depende:

- Do risco da atividade.
- Das permissões disponíveis.
- Da maturidade dos mecanismos de validação.
- Da capacidade de monitoramento.
- Da possibilidade de reversão das operações.

Para ambientes corporativos, recomenda-se começar pelos níveis
2 e 3.

Quanto maior a autonomia, maior a necessidade de controles,
observabilidade e mecanismos de validação.

---

## 8. Determinismo versus comportamento probabilístico

Este é um dos conceitos mais importantes para um engenheiro
de agentes.

### 8.1. Comportamento determinístico

Um sistema determinístico, considerando as mesmas entradas
e condições, apresenta o mesmo comportamento.

Exemplo:

```text
2 + 2 = 4
```

Regras de negócio, cálculos financeiros e validações programáticas
devem frequentemente preservar esse comportamento.

### 8.2. Comportamento probabilístico

Um modelo de linguagem pode produzir respostas diferentes para
a mesma solicitação, dependendo da configuração, do contexto
e do processo de geração.

```text
SOLICITAÇÃO: Investigue este erro.

Execução A:
Logs --> Código --> Testes

Execução B:
Código --> Documentação --> Testes

Execução C:
Testes --> Logs --> Código
```

As três estratégias podem ser válidas, mas não necessariamente
produzem resultados equivalentes.

### 8.3. Arquitetura híbrida

A melhor abordagem para muitos sistemas corporativos é combinar
componentes probabilísticos e determinísticos.

```text
+--------------------------------------+
|       CAMADA PROBABILÍSTICA          |
|                                      |
|  Interpretação                       |
|  Planejamento                        |
|  Formulação de hipóteses             |
|  Seleção de ações                    |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
|       CAMADA DETERMINÍSTICA          |
|                                      |
|  Autorização                         |
|  Validação de dados                  |
|  Regras de negócio                   |
|  Transações                          |
|  Controle de execução                |
+------------------+-------------------+
                   |
                   v
                RESULTADO
```

Princípio fundamental:

Delegue à IA a interpretação e a investigação, mas mantenha
no software tradicional o controle das operações críticas.

---

## 9. Quando utilizar agentes de IA?

Nem todo problema precisa ser resolvido utilizando agentes.

Uma das responsabilidades de um arquiteto de software é identificar
quando a complexidade adicional de uma solução agêntica é
justificável.

| Atividade | Abordagem recomendada |
|---|---|
| Validar CPF | Software tradicional |
| Calcular impostos | Software tradicional |
| Validar permissões | Software tradicional |
| Processar pagamentos | Software tradicional |
| Executar backup diário | Automação |
| Investigar falha de backup | Agente |
| Investigar bugs complexos | Agente |
| Revisar código-fonte | Agente |
| Avaliar arquitetura | Agente |
| Analisar documentação | Agente |
| Investigar incidentes | Agente |
| Elaborar casos de teste | Agente |
| Identificar vulnerabilidades | Agente com ferramentas especializadas |

Agentes agregam valor principalmente quando existe necessidade
de investigação, interpretação, adaptação e tomada de decisões
diante de informações incompletas.

Se todo o fluxo pode ser definido de maneira simples e previsível,
uma automação convencional provavelmente será mais eficiente.

### 9.1. Critérios para avaliar a necessidade de um agente

Antes de decidir por uma arquitetura agêntica, responda:

1. O problema exige interpretação de informações?
2. Existem diferentes caminhos possíveis para resolvê-lo?
3. O sistema precisa formular hipóteses?
4. As próximas ações dependem dos resultados anteriores?
5. Existe necessidade de consultar diferentes fontes?
6. O fluxo é difícil de definir antecipadamente?
7. Os benefícios justificam o custo e a complexidade?

Quanto mais respostas positivas, maior a possibilidade de uma
arquitetura agêntica agregar valor.

---

## 10. Aplicação dos conceitos no Codex

O Codex é um sistema agêntico voltado para engenharia de software.

Ao utilizá-lo, você já possui acesso a uma infraestrutura capaz
de coordenar modelos, contexto, ferramentas, sessões e operações
no ambiente de desenvolvimento.

### 10.1. Arquitetura conceitual

```text
CODEX
|
+-- Agent Harness
|
+-- Model
|   +-- Modelo de inteligência artificial
|
+-- Instructions
|   +-- Orientações globais
|   +-- Orientações do projeto
|   +-- Solicitação do usuário
|
+-- Agents
|   +-- Especialistas configurados
|
+-- Skills
|   +-- Procedimentos reutilizáveis
|
+-- Tools
|   +-- Filesystem
|   +-- Terminal
|   +-- Git
|   +-- Integrações
|
+-- Context
|   +-- Código-fonte
|   +-- Documentação
|   +-- Histórico
|
+-- Security
|   +-- Sandbox
|   +-- Permissões
|   +-- Aprovações
|
+-- Execution Environment
    +-- Ambiente de trabalho
```

### 10.2. Correspondência entre conceitos e recursos

| Conceito | Recurso no Codex |
|---|---|
| Agent | Agente principal ou subagente |
| Instructions | Instruções da tarefa e arquivos de orientação |
| Project Instructions | AGENTS.md |
| Skills | Diretórios com SKILL.md |
| Configuration | config.toml |
| Context | Código, documentos e histórico |
| Tools | Terminal, arquivos e integrações |
| MCP | Integração com sistemas externos |
| Guardrails | Sandbox e política de aprovação |
| Harness | Infraestrutura de execução do Codex |

### 10.3. Criar agentes para o Codex

Nesta abordagem, você configura agentes especializados que
trabalham dentro do Codex.

```text
VOCÊ
  |
  v
CODEX
  |
  +-- Software Architect
  +-- Frontend Engineer
  +-- Backend Engineer
  +-- Database Engineer
  +-- Security Engineer
  +-- QA Engineer
  +-- DevOps Engineer
```

O objetivo é construir uma equipe de especialistas para auxiliar
no desenvolvimento de software.

### 10.4. Criar agentes utilizando o Codex

Nesta segunda abordagem, você utiliza o Codex como ferramenta
de desenvolvimento para criar aplicações agênticas independentes.

```text
CODEX
  |
  | Desenvolve
  v
SUA APLICAÇÃO
  |
  +-- Backend Node.js
  +-- Agent Runtime
  +-- Model API
  +-- Tools
  +-- Memory
  +-- Database
  +-- Guardrails
```

Nesse cenário, você passa a ser responsável pelas decisões
arquiteturais relacionadas ao produto, às integrações e à
infraestrutura agêntica.

É possível utilizar runtimes e SDKs existentes para reduzir
a complexidade da implementação.

Ao longo da formação estudaremos ambas as abordagens.

---

## 11. Projeto conceitual do primeiro agente

Antes de implementar qualquer agente, devemos estabelecer
sua especificação.

Vamos utilizar um agente de arquitetura de software como exemplo.

### 11.1. Agent Specification

| Propriedade | Definição |
|---|---|
| Nome | Software Architect |
| Identidade | Arquiteto de software sênior |
| Objetivo | Avaliar a qualidade arquitetural |
| Domínio | Engenharia de software |
| Contexto | Código-fonte e documentação |
| Tools | Filesystem, Terminal e Git |
| Skills | Architecture Review e Design Patterns |
| Memory | Decisões arquiteturais anteriores |
| Autonomia | Supervisionada |
| Permissões | Somente leitura |
| Restrições | Não alterar código-fonte |
| Entrega | Relatório arquitetural |
| Critério de sucesso | Recomendações fundamentadas em evidências |

### 11.2. Arquitetura conceitual

```text
SOFTWARE ARCHITECT
|
+-- Instructions
|   +-- Identidade
|   +-- Objetivo
|   +-- Responsabilidades
|   +-- Restrições
|
+-- Context
|   +-- Código-fonte
|   +-- Documentação
|   +-- Arquitetura atual
|
+-- Skills
|   +-- Architecture Review
|   +-- Design Patterns
|   +-- Dependency Analysis
|
+-- Tools
|   +-- Filesystem
|   +-- Terminal
|   +-- Git
|
+-- Guardrails
|   +-- Read Only
|   +-- No Production Access
|
+-- Output
    +-- Architecture Report
```

### 11.3. Contrato de entrada

O agente deverá receber informações suficientes para realizar
a atividade.

| Informação | Exemplo |
|---|---|
| Objetivo | Avaliar arquitetura da aplicação |
| Projeto | Venda Cantada |
| Tecnologias | Next.js, Express e SQL Server |
| Escopo | Frontend e backend |
| Restrições | Não modificar código |
| Critérios | Segurança, manutenção e escalabilidade |

### 11.4. Contrato de saída

Uma entrega padronizada poderia conter:

```text
ARCHITECTURE REPORT
|
+-- Resumo executivo
+-- Contexto da análise
+-- Arquitetura atual
+-- Componentes analisados
+-- Dependências identificadas
+-- Problemas encontrados
+-- Evidências
+-- Classificação dos riscos
+-- Recomendações
+-- Limitações da análise
+-- Conclusão
```

Perceba que conseguimos projetar o comportamento do agente
sem escrever uma única linha de código.

Isso é engenharia de agentes: definir comportamento, capacidades,
limites e critérios de avaliação antes da implementação.

Essa especificação será a base para nossa implementação futura
no Codex.

---

## 12. Principais erros na construção de agentes

| Erro | Consequência |
|---|---|
| Criar agentes sem objetivo definido | Comportamento inconsistente |
| Confundir agente com prompt | Ausência de infraestrutura operacional |
| Disponibilizar ferramentas em excesso | Maior complexidade e risco |
| Fornecer contexto desnecessário | Desperdício de tokens |
| Não definir critérios de sucesso | Dificuldade de avaliação |
| Não limitar autonomia | Operações indesejadas |
| Confundir Skill com agente | Especialização desnecessária |
| Criar multiagentes prematuramente | Custo e complexidade adicionais |
| Confiar apenas nas instruções | Falhas de segurança |
| Não implementar observabilidade | Dificuldade de investigar falhas |
| Não estabelecer condições de parada | Loops desnecessários |
| Aceitar resultados sem evidências | Diagnósticos incorretos |

### 12.1. Princípios de engenharia de agentes

- Comece com a arquitetura mais simples possível.
- Defina objetivos claros e mensuráveis.
- Disponibilize apenas ferramentas necessárias.
- Aplique o princípio do menor privilégio.
- Separe regras críticas da tomada de decisão probabilística.
- Estabeleça condições de encerramento.
- Exija evidências para conclusões importantes.
- Avalie resultados sistematicamente.
- Aumente a autonomia progressivamente.
- Utilize multiagentes somente quando houver benefício justificável.

---

## 13. Glossário técnico

| Termo | Definição |
|---|---|
| Agent | Sistema orientado a objetivos com capacidade de ação |
| LLM | Large Language Model |
| Prompt | Entrada de informações e instruções ao modelo |
| Instructions | Orientações de comportamento |
| Context | Informações disponíveis ao modelo |
| Context Window | Capacidade de contexto do modelo |
| Context Engineering | Engenharia de disponibilização de contexto |
| Token | Unidade de representação processada pelo modelo |
| Tool | Interface para execução de operações |
| Tool Calling | Solicitação estruturada de ferramentas |
| Function Calling | Solicitação estruturada de funções |
| Skill | Procedimento operacional reutilizável |
| Memory | Mecanismo de recuperação de informações |
| State | Situação atual de uma execução |
| Planning | Decomposição de objetivos |
| Harness | Infraestrutura de coordenação do agente |
| Runtime | Sistema responsável pela execução |
| Environment | Ambiente computacional |
| Sandbox | Ambiente isolado ou restrito |
| Guardrails | Mecanismos de proteção e controle |
| Agent Loop | Ciclo de observação, decisão e ação |
| MCP | Model Context Protocol |
| RAG | Retrieval-Augmented Generation |
| Multi-Agent | Sistema composto por múltiplos agentes |
| Orchestration | Coordenação de atividades e agentes |
| Autonomy | Grau de independência |
| Human-in-the-Loop | Participação humana em pontos de controle |
| Evals | Avaliações sistemáticas de comportamento e resultados |
| Observability | Monitoramento e rastreamento das operações |

---

## 14. Material complementar

### Documentação oficial e referências

- OpenAI Codex:
  https://developers.openai.com/codex/

- OpenAI API:
  https://developers.openai.com/api/

- OpenAI Agents SDK — TypeScript:
  https://openai.github.io/openai-agents-js/

- OpenAI Agents SDK — Python:
  https://openai.github.io/openai-agents-python/

- Agent Skills:
  https://agentskills.io/

- Model Context Protocol:
  https://modelcontextprotocol.io/

As referências deverão ser consultadas durante os módulos
correspondentes, pois os recursos e configurações das ferramentas
podem evoluir ao longo do tempo.

---

## 15. Exercícios de fixação

Responda às questões sem consultar o material inicialmente.

### Questão 01

Qual é a principal diferença entre um software tradicional
e um sistema agêntico?

- A) O software tradicional não utiliza APIs.
- B) O agente pode selecionar ações para alcançar um objetivo.
- C) O agente não possui regras.
- D) O software tradicional não utiliza bancos de dados.

Resposta:

### Questão 02

Qual componente representa a infraestrutura responsável pela
coordenação da execução de um agente?

- A) LLM.
- B) Skill.
- C) Harness.
- D) Memory.

Resposta:

### Questão 03

Qual é a principal responsabilidade de uma Skill?

- A) Substituir o LLM.
- B) Disponibilizar um procedimento reutilizável.
- C) Armazenar credenciais.
- D) Gerenciar permissões do sistema operacional.

Resposta:

### Questão 04

Qual é a diferença fundamental entre Memory e State?

- A) Ambos representam exatamente o mesmo conceito.
- B) State representa conhecimentos permanentes.
- C) Memory é utilizada exclusivamente em bancos vetoriais.
- D) State representa a situação da execução, enquanto Memory
     permite recuperar informações.

Resposta:

### Questão 05

O que acontece quando um LLM solicita a execução de uma ferramenta?

- A) O runtime pode validar e executar a operação.
- B) O modelo acessa diretamente qualquer sistema.
- C) A ferramenta substitui o modelo.
- D) O agente necessariamente encerra sua execução.

Resposta:

### Questão 06

Qual é a forma mais segura de impedir que um agente altere
dados em produção?

- A) Solicitar que seja cuidadoso.
- B) Utilizar um modelo mais poderoso.
- C) Aplicar permissões efetivas e controles programáticos.
- D) Aumentar a quantidade de instruções.

Resposta:

### Questão 07

Qual atividade possui maior aderência a uma arquitetura agêntica?

- A) Somar valores de uma nota fiscal.
- B) Validar o formato de um CPF.
- C) Investigar a causa raiz de uma falha complexa.
- D) Executar uma fórmula matemática fixa.

Resposta:

### Questão 08

Qual é a principal finalidade do Agent Loop?

- A) Permitir que o agente observe resultados e selecione
     novas ações.
- B) Armazenar dados permanentemente.
- C) Executar todos os comandos infinitamente.
- D) Treinar novamente o LLM.

Resposta:

### Questão 09

Qual é a principal finalidade do arquivo AGENTS.md no Codex?

- A) Armazenar o modelo de inteligência artificial.
- B) Definir orientações persistentes de trabalho.
- C) Armazenar senhas.
- D) Criar automaticamente um banco vetorial.

Resposta:

### Questão 10 — Discursiva

Explique, com suas próprias palavras, a diferença entre:

- Agent.
- LLM.
- Skill.
- Tool.
- Harness.

Resposta:

### Questão 11 — Discursiva

Qual é a diferença entre memória e estado de execução?

Resposta:

### Questão 12 — Discursiva

Por que uma arquitetura agêntica precisa combinar componentes
determinísticos e probabilísticos?

Resposta:

### Questão 13 — Discursiva

Por que não devemos delegar exclusivamente ao LLM a validação
de permissões e regras críticas de negócio?

Resposta:

### Questão 14 — Estudo de caso

Uma empresa deseja criar um agente responsável por investigar
problemas em seu banco de dados SQL Server de produção.

O agente deverá identificar consultas lentas, analisar índices,
consultar planos de execução e apresentar recomendações.

Entretanto, ele não poderá modificar informações.

Defina conceitualmente a especificação desse agente.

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

---

## 16. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Compreender o conceito de agente.
- [ ] Diferenciar agente, LLM e automação.
- [ ] Compreender o paradigma de desenvolvimento agêntico.
- [ ] Compreender a anatomia de um agente.
- [ ] Diferenciar Agent, Skill e Tool.
- [ ] Compreender o funcionamento do Harness.
- [ ] Compreender o Agent Loop.
- [ ] Diferenciar Memory e State.
- [ ] Entender os níveis de autonomia.
- [ ] Diferenciar determinismo e comportamento probabilístico.
- [ ] Compreender a importância dos Guardrails.
- [ ] Identificar quando utilizar agentes.
- [ ] Compreender o papel do Codex.
- [ ] Projetar conceitualmente um agente.
- [ ] Concluir os exercícios de fixação.

### Avaliação

Nota: ___ / 10

Data de início:

Data de conclusão:

Conceitos dominados:

Conceitos que precisam ser revisados:

Observações:

---

## 17. Cronograma da formação

| Módulo | Conteúdo | Status |
|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Em estudo |
| 02 | Arquitetura e Design Patterns | Pendente |
| 03 | LLMs e Context Engineering | Pendente |
| 04 | Tools e Function Calling | Pendente |
| 05 | Memória, estado e RAG | Pendente |
| 06 | Skills e MCP | Pendente |
| 07 | Orquestração e multiagentes | Pendente |
| 08 | Segurança e autonomia | Pendente |
| 09 | Estrutura de agentes no Codex | Pendente |
| 10 | Desenvolvimento do primeiro agente | Pendente |
| 11 | Desenvolvimento de multiagentes | Pendente |
| 12 | Testes, observabilidade e Evals | Pendente |

### Próxima aula

Módulo 02 — Arquitetura e Design Patterns de Agentes.

Conteúdo previsto:

- Single Agent.
- Sequential Agents.
- Parallel Agents.
- ReAct.
- Plan-and-Execute.
- Reflection.
- Evaluator-Optimizer.
- Routing.
- Supervisor.
- Handoff.
- Arquiteturas orientadas a eventos.
- Arquiteturas híbridas.
- Critérios de seleção arquitetural.
- Vantagens e limitações de cada padrão.

---

## Resumo da aula

Um agente de inteligência artificial não é simplesmente um
modelo de linguagem ou um prompt.

É um sistema orientado a objetivos que combina inteligência,
contexto, instruções, ferramentas e mecanismos de controle
para selecionar e executar ações.

O LLM fornece capacidade de interpretação e decisão.

As Instructions definem o comportamento esperado.

O Context fornece as informações necessárias.

As Tools permitem executar operações.

As Skills fornecem procedimentos reutilizáveis.

A Memory permite recuperar informações.

O State representa o andamento da execução.

Os Guardrails estabelecem limites.

O Harness coordena o funcionamento do sistema.

O Agent Loop permite observar resultados e selecionar novas ações.

A construção de agentes exige combinar componentes probabilísticos
e determinísticos, garantindo flexibilidade sem comprometer
segurança, previsibilidade e qualidade.

O Codex fornece uma infraestrutura agêntica que permite configurar
agentes especializados sem implementar todo o runtime do zero.

Antes de construir um agente, devemos projetar seu objetivo,
responsabilidades, capacidades, restrições e critérios de sucesso.

---

**Fim do Módulo 01 — Fundamentos e anatomia de um agente de IA**