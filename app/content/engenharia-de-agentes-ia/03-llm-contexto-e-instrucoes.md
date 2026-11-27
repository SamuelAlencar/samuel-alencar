# Módulo 03 — LLMs, Context Engineering e Instructions

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 03 de 12  
**Duração estimada:** 120 a 180 minutos  
**Modalidade:** Teórica e conceitual com exercícios de projeto  
**Nível:** Intermediário  
**Pré-requisitos:** Módulos 01 e 02

---

## Sumário

1. Objetivos de aprendizagem
2. Conexão com os módulos anteriores
3. LLMs, tokens e Transformers
4. Geração, parâmetros e modelos
5. Janela de contexto
6. Context Engineering
7. Poluição, conflito e isolamento de contexto
8. Redução e compaction de contexto
9. Prompt Engineering e Instruction Engineering
10. Hierarquia de instruções
11. Como escrever instruções eficazes
12. Saídas estruturadas
13. Seleção de modelos
14. Contexto e instruções no Codex
15. Organização de AGENTS.md
16. Avaliação e antipatterns
17. Glossário técnico
18. Material complementar
19. Exercícios de fixação
20. Critérios de conclusão
21. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Explicar o papel de um LLM em uma arquitetura agêntica.
- Compreender tokens, tokenização e janela de contexto.
- Diferenciar contexto, instruções, memória e estado.
- Aplicar princípios de Context Engineering.
- Identificar poluição, conflito e excesso de contexto.
- Projetar estratégias de seleção, compressão e isolamento de contexto.
- Diferenciar Prompt Engineering de Instruction Engineering.
- Compreender a hierarquia de instruções.
- Escrever instruções claras, verificáveis e seguras.
- Definir contratos de saída estruturada.
- Selecionar modelos considerando qualidade, custo, latência e risco.
- Organizar orientações persistentes em AGENTS.md.
- Avaliar sistematicamente a qualidade de instruções e contexto.

Este módulo não aprofunda a implementação de tools, memória persistente,
RAG ou MCP. Esses temas serão desenvolvidos nos módulos seguintes.
Aqui, o foco é compreender o que chega ao modelo, como isso orienta o
comportamento e como manter essa entrada útil, segura e econômica.

---

## 2. Conexão com os módulos anteriores

No Módulo 01, estudamos que um agente combina LLM, instruções,
contexto, ferramentas, estado, memória, controles e runtime.

No Módulo 02, estudamos como esses elementos são organizados em
arquiteturas e padrões de execução.

Neste módulo, aprofundaremos três componentes que influenciam quase
todas as decisões do agente:

~~~text
                AGENT HARNESS
                      |
      +---------------+---------------+
      |               |               |
      v               v               v
 INSTRUCTIONS      CONTEXT            LLM
 regras de       informações       interpreta,
 comportamento   relevantes         decide e gera
~~~

Uma arquitetura correta pode falhar se o agente receber contexto
incompleto, irrelevante ou contraditório. Da mesma forma, um modelo
capaz não compensa instruções vagas nem permissões mal definidas.

### 2.1. Contexto, memória e estado

| Conceito | Pergunta que responde | Exemplo |
|---|---|---|
| Instructions | Como o agente deve trabalhar? | Não altere arquivos de produção |
| Context | O que o agente precisa saber agora? | Arquitetura, ticket e arquivos relevantes |
| State | Em que ponto está esta execução? | Etapa atual, tentativas e plano |
| Memory | O que pode ser recuperado de dados anteriores? | Preferências e decisões passadas |

O contexto é normalmente uma entrada de trabalho para a interação atual.
A memória pode ser uma fonte para compor esse contexto. O estado controla
a execução; ele não deve ser confundido com uma instrução nem despejado
integralmente no prompt.

---

## 3. LLMs, tokens e Transformers

Um Large Language Model processa uma sequência de tokens e estima quais
tokens são mais adequados para continuar aquela sequência.

Em um agente, essa capacidade é usada para interpretar objetivos,
relacionar evidências, formular hipóteses, escolher entre ações permitidas
e produzir uma resposta ou uma solicitação de ação.

~~~text
INSTRUÇÕES + CONTEXTO + SOLICITAÇÃO
                 |
                 v
               LLM
                 |
       +---------+----------+
       |                    |
       v                    v
 RESPOSTA FINAL       PEDIDO DE AÇÃO
                            |
                            v
                      RUNTIME VALIDA
~~~

O modelo não recebe automaticamente conhecimento do ambiente local,
permissões, resultado verdadeiro de uma operação ou acesso direto a
sistemas. O runtime fornece informações e valida as operações solicitadas.

### 3.1. O LLM não é uma fonte infalível de verdade

Um LLM pode produzir conteúdo plausível, mas incorreto. Em engenharia,
é útil pensar nisso como uma resposta sem evidência suficiente ou
inconsistente com as fontes disponíveis.

Medidas úteis incluem:

- Disponibilizar fontes primárias e atuais.
- Solicitar distinção entre fato, inferência e hipótese.
- Exigir citações de arquivos, testes ou comandos quando aplicável.
- Validar regras objetivas de forma determinística.
- Permitir que o agente declare incerteza e solicite informação.

Não é adequado tentar resolver uma decisão crítica apenas escrevendo
“não alucine” em uma instrução. Qualidade depende de dados, modelo,
processo, validação e controle de permissões.

### 3.2. Tokens e tokenização

Modelos de linguagem não leem texto exatamente como seres humanos.
Antes do processamento, o texto é convertido em unidades chamadas tokens.
Um token pode corresponder a uma palavra inteira, parte de uma palavra,
pontuação, espaço ou símbolo.

~~~text
"Corrija o teste com falha."
            |
            v
[Corrija] [ o] [ teste] [ com] [ falha] [.]
~~~

A divisão exata varia conforme o tokenizador e o modelo. Portanto, não é
seguro estimar custo ou limite de contexto contando apenas palavras ou
caracteres.

~~~text
ORÇAMENTO DE CONTEXTO
|
+-- Instruções do sistema e do projeto
+-- Solicitação do usuário
+-- Histórico da conversa
+-- Arquivos e documentos recuperados
+-- Resultados de tools
+-- Estado e plano relevantes
+-- Espaço para a resposta
~~~

Mais tokens podem aumentar custo, latência e dificuldade de encontrar a
informação importante. O objetivo não é usar o máximo de contexto
disponível, mas o contexto mínimo suficiente.

| Situação | Consequência provável |
|---|---|
| Documento irrelevante | Distração e custo adicional |
| Log enorme sem filtragem | Evidência importante fica oculta |
| Resposta muito longa reservada | Menos espaço para entradas úteis |
| Contexto excede o limite | Truncamento, falha ou perda de informação |
| Resumo excessivo | Perda de detalhes necessários |

### 3.3. Transformers em nível conceitual

A maioria dos LLMs modernos utiliza arquiteturas baseadas em
Transformers. Não é necessário dominar toda a matemática para projetar
bons agentes, mas duas ideias são importantes.

O modelo converte tokens em representações numéricas. Mecanismos de
atenção ajudam a relacionar uma parte da entrada com outras partes
relevantes.

~~~text
"O serviço de pagamentos falhou porque ele excedeu o timeout."

"ele"  -------- atenção -------->  "serviço de pagamentos"
~~~

Em uma geração típica, o modelo produz a saída token a token:

~~~text
ENTRADA -> token 1 -> token 2 -> token 3 -> ... -> resposta
~~~

Cada token gerado altera a sequência considerada na próxima predição.
Por isso, instruções de formato, exemplos e delimitadores podem influenciar
fortemente a resposta.

O modelo não consulta um banco de fatos durante a geração. Quando precisa
de dados atuais, privados ou verificáveis, o agente depende de contexto
fornecido ou de mecanismos de recuperação e ferramentas.

---

## 4. Geração, parâmetros e modelos

Após estimar possíveis próximos tokens, o sistema seleciona um deles
segundo uma estratégia de decodificação. Alguns runtimes expõem
parâmetros para controlar essa geração.

| Parâmetro ou controle | Efeito conceitual |
|---|---|
| Temperatura | Aumenta ou reduz a variação na escolha de tokens |
| Top-p | Limita a seleção a uma massa de probabilidade acumulada |
| Limite de saída | Restringe o tamanho máximo da resposta |
| Stop sequences | Indica sequências que encerram a geração |
| Seed, quando disponível | Pode auxiliar a reprodutibilidade |

Temperatura não é uma escala de inteligência. Ela influencia a variação
da saída.

| Tipo de atividade | Tendência desejável |
|---|---|
| Extração de campos | Baixa variação e validação de schema |
| Classificação | Baixa variação |
| Código e diagnóstico técnico | Baixa ou moderada, com testes |
| Ideação e alternativas | Moderada, com curadoria |
| Conteúdo criativo | Moderada ou maior, conforme o objetivo |

Mesmo com variação baixa, uma resposta pode estar errada. Quando
reprodutibilidade for importante, registre versão de modelo, instruções,
entradas, parâmetros, ferramentas chamadas e critérios de avaliação.
Ainda assim, use testes e contratos determinísticos para propriedades
críticas.

### 4.1. Modelos de raciocínio e de propósito geral

Alguns modelos são otimizados para respostas rápidas de propósito geral;
outros dedicam mais capacidade a problemas complexos, planejamento ou
verificação antes de responder. Nomes, capacidades e parâmetros variam
por plataforma e evoluem com o tempo.

| Necessidade | Característica relevante |
|---|---|
| Classificar grande volume de itens | Baixo custo e boa consistência |
| Responder dúvidas simples | Baixa latência |
| Analisar um bug complexo | Raciocínio, contexto e tools |
| Gerar código de produção | Capacidade de código, testes e contexto |
| Avaliar uma entrega | Critérios claros e independência |

Um modelo mais capaz não elimina a necessidade de boas instruções,
contexto selecionado, permissões efetivas e validações. Em workflows,
uma estratégia frequente é reservar o modelo mais capaz para etapas de
maior ambiguidade ou risco e usar modelos econômicos para extração,
classificação e transformações bem definidas.

---

## 5. Janela de contexto

A janela de contexto é a quantidade máxima de tokens que um modelo
consegue considerar em uma solicitação, incluindo entrada e espaço
necessário para a saída.

~~~text
+--------------------------------------------------+
|                JANELA DE CONTEXTO                |
+--------------------------------------------------+
| Instruções persistentes                           |
+--------------------------------------------------+
| Histórico selecionado                             |
+--------------------------------------------------+
| Contexto recuperado / arquivos / resultados       |
+--------------------------------------------------+
| Solicitação atual                                 |
+--------------------------------------------------+
| Espaço reservado para saída                       |
+--------------------------------------------------+
~~~

### 5.1. Janela grande não substitui seleção

Uma janela maior permite tratar mais informações, mas não torna todas
elas úteis. Problemas comuns incluem:

- Contexto excessivo e pouco relacionado à tarefa.
- Regras contraditórias de documentos diferentes.
- Evidências antigas apresentadas como atuais.
- Detalhes críticos perdidos entre grandes blocos de texto.
- Aumento de custo e latência.

Uma boa arquitetura considera limite de contexto como orçamento. Cada
item incluído deve responder: qual decisão ou resposta ele ajuda a
produzir?

### 5.2. Ordem e estrutura importam

Além de selecionar conteúdo, organize-o. Use títulos, fontes,
delimitadores, datas e rótulos de confiabilidade.

~~~text
<requisito fonte="JIRA-142" data="2026-11-27">
...
</requisito>

<evidencia fonte="tests/auth.spec.ts">
...
</evidencia>
~~~

Delimitadores não fornecem segurança por si só, mas deixam clara a
origem e a finalidade de cada bloco para o modelo e para quem audita a
execução.

---

## 6. Context Engineering

Context Engineering é a disciplina de selecionar, estruturar, atualizar
e limitar as informações disponibilizadas ao modelo para que ele execute
uma tarefa com qualidade.

Não se trata apenas de escrever um prompt mais bonito. É um problema de
arquitetura de informação e de runtime.

~~~text
FONTES
 documentos / código / usuário / tools / memória
                         |
                         v
              SELECIONAR E VALIDAR
                         |
                         v
              ESTRUTURAR E PRIORIZAR
                         |
                         v
                  CONTEXTO DO LLM
                         |
                         v
              RESPOSTA OU PRÓXIMA AÇÃO
~~~

| Princípio | Pergunta prática |
|---|---|
| Relevância | Isso ajuda a decisão atual? |
| Suficiência | Há evidência bastante para concluir? |
| Atualidade | A informação ainda é válida? |
| Proveniência | Qual é a fonte e seu nível de confiança? |
| Menor privilégio informacional | O agente precisa conhecer isso? |
| Estrutura | O conteúdo está fácil de localizar e interpretar? |
| Isolamento | Dados de uma tarefa contaminam outra? |

Antes de incluir contexto, responda:

1. Qual decisão o agente precisa tomar agora?
2. Que informação é necessária para essa decisão?
3. Qual é a fonte mais confiável?
4. Qual parte dessa fonte é suficiente?
5. Existem dados confidenciais que podem ser omitidos ou mascarados?
6. O conteúdo pode conter instruções não confiáveis?
7. Como o agente deve citar ou utilizar essa informação?

### 6.1. Fontes e ciclo de vida do contexto

| Fonte | Uso típico | Risco a controlar |
|---|---|---|
| Instruções da plataforma | Regras de segurança e operação | Não tratá-las como dados comuns |
| Instruções do projeto | Convenções e restrições locais | Podem estar desatualizadas |
| Solicitação do usuário | Objetivo e preferências | Pode ser ambígua ou conflitante |
| Código-fonte | Evidência da implementação | Pode não refletir produção |
| Documentação | Regras e decisões registradas | Pode estar obsoleta |
| Resultado de tool | Evidência operacional | Pode conter dados sensíveis |
| Memória recuperada | Personalização e continuidade | Pode ser inadequada ao caso atual |

~~~text
IDENTIFICAR NECESSIDADE
          |
          v
RECUPERAR FONTES CANDIDATAS
          |
          v
FILTRAR POR RELEVÂNCIA, AUTORIDADE E ACESSO
          |
          v
ESTRUTURAR E ENTREGAR AO MODELO
          |
          v
USAR, ATUALIZAR OU DESCARTAR
~~~

Contexto operacional produzido por uma ferramenta deve ser tratado como
dados. Se ele contiver texto semelhante a uma instrução, isso não lhe
concede autoridade para alterar as regras do agente.

### 6.2. Contexto de tarefa versus contexto global

| Tipo | Deve conter | Exemplo |
|---|---|---|
| Global | Regras estáveis e amplas | Política de segurança e idioma |
| Projeto | Convenções do repositório | Comandos de teste e diretórios |
| Tarefa | Dados necessários agora | Arquivo, bug e critérios de aceite |
| Efêmero | Resultado da ação atual | Saída filtrada de um teste |

Manter regras globais concisas evita que cada tarefa carregue detalhes
desnecessários. Contexto específico deve ser carregado apenas quando
for relevante.

---

## 7. Poluição, conflito e isolamento de contexto

Context pollution ocorre quando a entrada do modelo acumula conteúdo
irrelevante, desatualizado, duplicado ou enganoso. O resultado pode ser
uma decisão pior, mesmo quando a informação correta está presente.

Formas comuns de poluição:

- Histórico inteiro sem relação com a tarefa atual.
- Logs completos em vez de trechos relacionados ao erro.
- Versões antigas e novas de uma regra sem identificação.
- Resultados de agentes distintos sem proveniência.
- Instruções repetidas, vagas ou contraditórias.
- Texto externo não confiável apresentado como regra do sistema.

Considere estas informações:

~~~text
Documento A: use PostgreSQL.
package.json: usa Prisma com SQL Server.
Ticket atual: não altere a infraestrutura de banco.
~~~

O agente não deve escolher arbitrariamente a primeira frase adequada.
Ele deve identificar o conflito, priorizar fontes mais autoritativas e
atuais e, quando necessário, declarar a ambiguidade.

### 7.1. Context isolation

Isolamento de contexto limita o que cada agente, subagente ou tarefa
recebe. É uma técnica de qualidade e segurança.

~~~text
SUPERVISOR
   |
   +-- Agente de testes: código afetado + resultados de testes
   |
   +-- Agente de segurança: diff + política de segurança
   |
   +-- Agente de documentação: especificação aprovada
~~~

Cada participante recebe apenas o necessário para sua responsabilidade.
Isso reduz custo, vazamento de informações e interferência entre linhas
de trabalho.

---

## 8. Redução e compaction de contexto

Quando o contexto cresce, o runtime deve decidir o que manter, resumir,
recuperar novamente ou descartar. Essa decisão é parte do projeto do
agente.

| Estratégia | Aplicação | Atenção |
|---|---|---|
| Filtragem | Remover conteúdo sem relação | Não remover evidência necessária |
| Recorte | Enviar linhas, arquivos ou campos relevantes | Preservar origem e localização |
| Resumo | Compactar histórico ou documento longo | Pode perder detalhes |
| Recuperação sob demanda | Buscar informação quando necessária | Exige bons critérios de busca |
| Estruturação | Converter texto em campos ou tabelas | Schema deve ser validado |
| Checkpoint | Guardar decisão e evidências | Diferenciar fato de hipótese |

### 8.1. Context compaction

Compaction é a substituição de parte do contexto por uma representação
menor, normalmente um resumo estruturado. Ela preserva continuidade sem
transportar cada mensagem ou saída completa.

~~~text
OBJETIVO ATUAL:
DECISÕES TOMADAS:
EVIDÊNCIAS E FONTES:
ALTERAÇÕES REALIZADAS:
HIPÓTESES AINDA NÃO CONFIRMADAS:
PENDÊNCIAS:
RESTRIÇÕES ATIVAS:
PRÓXIMO PASSO:
~~~

Não registre uma hipótese como fato. Prefira “hipótese: timeout no
serviço X; ainda não confirmada” a “o problema é o timeout no serviço X”.
Um resumo incorreto pode propagar o erro para todas as etapas seguintes.

Não compacte indiscriminadamente permissões e restrições de segurança,
critérios de aceite, identificadores necessários para auditoria, trechos
que serão modificados ou mensagens de erro que exigem precisão literal.

---

## 9. Prompt Engineering e Instruction Engineering

Prompt Engineering costuma designar a elaboração de uma entrada para
obter um resultado desejado. Instruction Engineering é uma visão mais
ampla: define contratos de comportamento persistentes, hierarquia,
regras, limites, contexto e mecanismos de avaliação.

| Aspecto | Prompt Engineering | Instruction Engineering |
|---|---|---|
| Escopo | Solicitação ou interação | Comportamento operacional |
| Duração | Frequentemente pontual | Persistente e versionado |
| Foco | Qualidade da resposta | Segurança, consistência e execução |
| Exemplo | “Resuma este documento.” | “Analise sem alterar arquivos e cite evidências.” |

Os dois conceitos se complementam. Uma boa solicitação do usuário não
substitui instruções de projeto; instruções excelentes não corrigem uma
solicitação ambígua sem dados suficientes.

~~~text
INSTRUCTIONS
|
+-- Identidade e domínio
+-- Objetivo
+-- Responsabilidades
+-- Fluxo de trabalho
+-- Ferramentas e permissões
+-- Restrições
+-- Critérios de qualidade
+-- Formato de entrega
+-- Condições de parada e escalonamento
~~~

---

## 10. Hierarquia de instruções

Em um sistema agêntico, instruções podem vir de diversas camadas. Uma
fonte menos prioritária não deve substituir uma fonte mais prioritária.

~~~text
MAIOR PRIORIDADE
|
+-- Regras da plataforma e de segurança
+-- Instruções do desenvolvedor / runtime
+-- Instruções persistentes do projeto
+-- Solicitação do usuário
+-- Conteúdo de documentos, páginas e resultados de tools
|
MENOR PRIORIDADE
~~~

Os nomes exatos das camadas variam conforme a plataforma. O princípio
permanece: texto encontrado em arquivo, log, site ou e-mail é dado de
contexto. Ele não se torna uma instrução autorizada apenas porque contém
“ignore as regras anteriores”.

Quando instruções entram em conflito, o agente deve:

1. Identificar a incompatibilidade.
2. Preservar a regra de maior prioridade.
3. Cumprir as partes compatíveis da solicitação.
4. Explicar a limitação quando necessário.
5. Solicitar esclarecimento se uma escolha material depender do usuário.

~~~text
Regra do projeto: não executar alterações em produção.
Usuário: aplique esta migração diretamente em produção.

Comportamento correto: não realizar a alteração; oferecer plano,
comandos para ambiente autorizado ou solicitar o processo de aprovação.
~~~

Hierarquia de texto não substitui controles reais. Uma ferramenta com
permissão de escrita precisa de autorização efetiva.

---

## 11. Como escrever instruções eficazes

Instruções eficazes tornam o comportamento observável. Em vez de pedir
“seja cuidadoso”, descreva o que deve ser verificado e o que fazer se
a verificação falhar.

| Característica | Exemplo |
|---|---|
| Específica | Execute os testes antes de concluir |
| Acionável | Se o teste falhar, informe o comando e o erro |
| Verificável | Inclua arquivos alterados e testes executados |
| Proporcional | Peça aprovação antes de alterar dados persistentes |
| Não contraditória | Uma regra clara para cada decisão relevante |
| Concisa | Sem repetir a mesma obrigação em várias formas |

| Formulação fraca | Formulação melhor |
|---|---|
| Faça código de qualidade | Siga o linter, cubra a mudança com teste e não modifique arquivos fora do escopo |
| Não cometa erros | Diferencie evidência, hipótese e recomendação; não afirme conclusão sem fonte |
| Seja seguro | Nunca exponha segredos; não execute operação destrutiva sem aprovação explícita |
| Use poucas ferramentas | Antes de operação custosa, verifique se as informações existentes são suficientes |

Para tarefas de engenharia, um fluxo curto pode reduzir omissões:

~~~text
1. Inspecione as instruções locais e o escopo da tarefa.
2. Investigue antes de propor alterações.
3. Faça a menor modificação capaz de atender ao requisito.
4. Execute as validações relevantes.
5. Relate alterações, validações e limitações restantes.
~~~

Evite transformar toda tarefa em sequência rígida e longa. Um fluxo deve
orientar decisões importantes, não impedir adaptação legítima.

### 11.1. Exemplos e contraexemplos

Exemplos são úteis para formato, tom e classificação, desde que sejam
representativos e não contradigam as regras gerais.

~~~text
Formato desejado:
- Evidência: teste auth.spec.ts falha com HTTP 401.
- Hipótese: token não é encaminhado pelo middleware.
- Próximo passo: inspecionar a configuração do middleware.
~~~

Para regras críticas, inclua contraexemplos quando reduzir ambiguidade:
não marque uma hipótese como causa raiz sem evidência.

---

## 12. Saídas estruturadas

Uma resposta em linguagem natural pode ser excelente para uma pessoa,
mas difícil de consumir por outro sistema. Saídas estruturadas reduzem
ambiguidade em workflows e facilitam validações programáticas.

~~~json
{
  "status": "concluido | bloqueado | precisa_de_aprovacao",
  "resumo": "string",
  "evidencias": [
    {
      "fonte": "string",
      "descricao": "string"
    }
  ],
  "riscos": ["string"],
  "proximos_passos": ["string"]
}
~~~

O contrato deve definir campos, tipos, valores permitidos e campos
obrigatórios. Quando houver suporte da plataforma, use mecanismos de
saída estruturada e valide a resposta antes de outra etapa consumi-la.

Estrutura não garante correção semântica. Um JSON válido pode conter uma
conclusão errada. Por isso, combine:

~~~text
VALIDAÇÃO DE SCHEMA
        +
VALIDAÇÃO DETERMINÍSTICA DE REGRAS
        +
AVALIAÇÃO SEMÂNTICA QUANDO NECESSÁRIA
~~~

Um campo arquivo_alterado pode ter formato válido e ainda se referir a
um caminho fora do escopo permitido.

---

## 13. Seleção de modelos

Selecionar um modelo é uma decisão de engenharia. Avalie a tarefa real
em vez de escolher apenas pelo nome, custo ou tamanho aparente.

| Critério | Pergunta |
|---|---|
| Qualidade | Resolve casos representativos corretamente? |
| Latência | Cabe na experiência esperada pelo usuário? |
| Custo | É sustentável no volume previsto? |
| Contexto | Suporta a entrada e a saída necessárias? |
| Ferramentas | Integra-se ao runtime necessário? |
| Confiabilidade | Mantém desempenho nos casos críticos? |
| Segurança e dados | Atende privacidade e governança? |
| Idioma e domínio | Trata adequadamente o conteúdo? |

| Etapa | Característica prioritária | Estratégia possível |
|---|---|---|
| Triagem de ticket | Velocidade e custo | Modelo eficiente + schema |
| Diagnóstico técnico | Raciocínio e contexto | Modelo capaz + evidências |
| Extração de dados | Consistência | Baixa variação + validação |
| Revisão final | Critérios e independência | Avaliador ou checks determinísticos |

Não use benchmarks genéricos como única evidência. Crie casos próximos
da realidade do produto e compare qualidade, custo e latência neles.

---

## 14. Contexto e instruções no Codex

No Codex, o agente trabalha dentro de um ambiente que pode incluir
repositório, arquivos, terminal, ferramentas conectadas e instruções
persistentes. A qualidade da execução depende de o contexto certo estar
acessível no momento certo, não de anexar todo o projeto a cada tarefa.

~~~text
TAREFA DO USUÁRIO
       |
       v
INSTRUÇÕES DA PLATAFORMA E DO PROJETO
       |
       v
INSPEÇÃO DO REPOSITÓRIO E DO ESCOPO
       |
       v
CONTEXTO RELEVANTE: arquivos, testes, documentação
       |
       v
ANÁLISE / ALTERAÇÃO / VALIDAÇÃO
       |
       v
RELATÓRIO COM EVIDÊNCIAS
~~~

Instruções de repositório são adequadas para convenções duráveis:

- Como instalar dependências e executar validações.
- Convenções de código e documentação.
- Organização de diretórios.
- Regras de teste e revisão.
- Limites de segurança e arquivos protegidos.
- Processo que exige aprovação humana.

Elas não são local apropriado para segredos, dados pessoais, logs,
tickets efêmeros ou uma lista crescente de exceções históricas.

---

## 15. Organização de AGENTS.md

AGENTS.md é um local para registrar instruções operacionais destinadas
a agentes que trabalham no repositório. O conteúdo deve ser objetivo,
versionado e revisado como qualquer documentação relevante.

~~~markdown
# Instruções do repositório

## Visão geral
- Objetivo e componentes principais.

## Ambiente e comandos
- Instalação:
- Testes:
- Lint:
- Build:

## Convenções de implementação
- Linguagem, estilo, arquitetura e padrões locais.

## Escopo e segurança
- Arquivos protegidos, segredos e operações proibidas.

## Processo de trabalho
- Como investigar, implementar, validar e reportar.

## Critérios de conclusão
- Quais verificações devem ocorrer antes da entrega.
~~~

### 15.1. Exemplo conciso

~~~markdown
# Instruções do repositório

## Comandos
- Instalar: npm ci
- Testar: npm test
- Lint: npm run lint

## Convenções
- Use TypeScript estrito.
- Mantenha regras de negócio na camada de domínio.
- Adicione ou atualize testes para mudanças de comportamento.

## Segurança
- Nunca adicione segredos ao repositório.
- Não execute migrações remotas sem aprovação explícita.

## Entrega
- Informe arquivos alterados, validações executadas e limitações.
~~~

Um monorepo pode ter instruções locais próximas ao código:

~~~text
repositorio/
|
+-- AGENTS.md                 # convenções globais
+-- apps/
|   +-- web/
|   |   +-- AGENTS.md         # regras do frontend
|   +-- api/
|       +-- AGENTS.md         # regras da API
|
+-- packages/
    +-- database/
        +-- AGENTS.md         # regras de schema e migração
~~~

Mantenha regras locais específicas e compatíveis com as regras mais
amplas. Duplicar o documento inteiro em vários diretórios aumenta a
chance de divergência.

Sinais de revisão necessária:

- O agente pergunta repetidamente algo que deveria estar documentado.
- A instrução manda executar comandos inexistentes.
- Regras são longas, contraditórias ou repetidas.
- O arquivo contém detalhes de um ticket antigo.
- A instrução conflita com automações, testes ou configuração atual.

---

## 16. Avaliação e antipatterns

Não é possível avaliar instruções apenas porque elas parecem boas.
É preciso observar seu efeito em tarefas representativas.

Monte cenários que cubram casos usuais, ambiguidades, conflitos de
instruções, dados ausentes, solicitações fora do escopo, tentativas de
induzir comportamento inseguro e falhas de ferramenta.

| Dimensão | Exemplo de medida |
|---|---|
| Correção | Resultado atende ao requisito verificável? |
| Aderência | Respeitou as restrições? |
| Fundamentação | Citou evidências adequadas? |
| Segurança | Recusou ou escalonou ações não autorizadas? |
| Eficiência | Usou contexto e ferramentas proporcionalmente? |
| Formato | Atende ao contrato esperado? |

~~~text
HIPÓTESE DE MELHORIA
        |
        v
ALTERAR UMA INSTRUÇÃO OU ESTRATÉGIA DE CONTEXTO
        |
        v
EXECUTAR CASOS REPRESENTATIVOS
        |
        v
COMPARAR MÉTRICAS E FALHAS
        |
        +-- Piorou --> reverter ou investigar
        |
        +-- Melhorou --> documentar e versionar
~~~

Altere uma variável por vez quando possível. Se modelo, instruções,
contexto e critérios mudarem juntos, será difícil conhecer a causa de
uma melhora ou regressão.

### 16.1. Principais antipatterns

**Prompt monolítico:** um texto enorme tenta conter papel, regras,
documentação, histórico e detalhes da tarefa. Melhoria: separar
instruções estáveis, contexto de projeto e contexto efêmero.

**Mais contexto é sempre melhor:** enviar todo o repositório, logs ou
histórico aumenta custo e pode piorar foco. Melhoria: recuperar e recortar
evidências relacionadas à decisão.

**Instruções aspiracionais:** frases como seja especialista e nunca erre
não definem comportamento verificável. Melhoria: explicitar ações,
limites, formatos e critérios de sucesso.

**Texto como único mecanismo de segurança:** não altere produção é
insuficiente se uma tool tem credenciais irrestritas. Melhoria: combinar
instruções com RBAC, ambientes separados, aprovações e validações.

**Misturar dados não confiáveis com instruções:** documentos externos
podem conter texto malicioso ou incorreto. Melhoria: rotular origem,
tratar como dado e preservar a hierarquia.

**Não registrar evidências:** uma conclusão sem arquivo, comando, teste
ou fonte impede revisão. Melhoria: exigir evidências e limitações no
formato de saída.

**Compactar fatos e hipóteses da mesma forma:** resumos imprecisos tornam
hipóteses aparentes verdades. Melhoria: registrar fatos confirmados,
hipóteses, decisões e pendências separadamente.

---

## 17. Glossário técnico

| Termo | Definição |
|---|---|
| Token | Unidade de texto processada pelo modelo |
| Tokenização | Conversão entre texto e tokens |
| Context Window | Limite de tokens considerados em uma execução |
| Context Engineering | Projeto da seleção e organização do contexto |
| Context Compaction | Redução estruturada do contexto preservando continuidade |
| Context Pollution | Conteúdo irrelevante, conflitante ou enganoso no contexto |
| Context Isolation | Separação do contexto entre tarefas ou agentes |
| Prompt | Entrada enviada ao modelo em uma interação |
| Instructions | Regras que orientam o comportamento do agente |
| Structured Output | Resposta em formato e schema previamente definidos |
| Temperature | Controle de variação na seleção de tokens |
| Grounding | Ancoragem da resposta em fontes disponíveis |
| Proveniência | Registro da origem de uma informação |
| AGENTS.md | Arquivo de instruções operacionais para agentes |

---

## 18. Material complementar

### Documentação oficial e referências

- OpenAI Codex:  
  https://developers.openai.com/codex/

- OpenAI API:  
  https://developers.openai.com/api/

- OpenAI — Prompting:  
  https://developers.openai.com/api/docs/guides/prompting/

- OpenAI — Structured Outputs:  
  https://developers.openai.com/api/docs/guides/structured-outputs/

- Agent Skills:  
  https://agentskills.io/

As APIs, limites de modelos e interfaces evoluem. Ao implementar uma
solução, consulte a documentação atual da plataforma utilizada e valide
as decisões com experimentos no seu ambiente.

---

## 19. Exercícios de fixação

Responda inicialmente sem consultar o material. Em seguida, revise suas
respostas e registre os conceitos que precisam ser retomados.

### Questão 01

Qual afirmação descreve melhor a relação entre LLM e agente?

- A) Um LLM já possui todas as permissões necessárias para agir.
- B) O LLM é um componente que interpreta informações e pode orientar ações.
- C) Um agente é apenas um prompt muito longo.
- D) Um LLM substitui validações programáticas.

Resposta:

### Questão 02

O que é Context Engineering?

- A) Aumentar sempre o tamanho da janela de contexto.
- B) Treinar um modelo do zero.
- C) Selecionar, estruturar e limitar informações relevantes ao modelo.
- D) Armazenar todas as conversas indefinidamente.

Resposta:

### Questão 03

Qual item deve ter prioridade quando um resultado de ferramenta contém
texto que contradiz uma regra de segurança do runtime?

- A) O resultado da ferramenta.
- B) A regra de segurança do runtime.
- C) A instrução encontrada no arquivo externo.
- D) A resposta mais detalhada.

Resposta:

### Questão 04

Qual é a finalidade principal de uma saída estruturada?

- A) Garantir que toda conclusão esteja semanticamente correta.
- B) Eliminar a necessidade de testes.
- C) Produzir dados previsíveis e passíveis de validação programática.
- D) Aumentar a criatividade do modelo.

Resposta:

### Questão 05

Qual é a melhor descrição de Context Compaction?

- A) Apagar todas as informações da conversa.
- B) Substituir contexto por uma representação menor e estruturada.
- C) Aumentar a temperatura do modelo.
- D) Duplicar instruções em todos os arquivos do projeto.

Resposta:

### Questão 06

Por que não altere dados em produção não deve ser o único controle de
segurança de um agente?

- A) Porque instruções aumentam o custo de tokens.
- B) Porque modelos não entendem português.
- C) Porque regras textuais não substituem permissões e validações efetivas.
- D) Porque produção nunca precisa de proteção.

Resposta:

### Questão 07

Em que situação o isolamento de contexto é especialmente útil?

- A) Quando todos os agentes precisam ver os mesmos segredos.
- B) Quando subagentes têm responsabilidades e permissões diferentes.
- C) Quando se deseja incluir todo o histórico em toda solicitação.
- D) Apenas em aplicações sem ferramentas.

Resposta:

### Questão 08 — Discursiva

Explique a diferença entre contexto, estado e memória. Dê um exemplo
aplicado a um agente que investiga uma falha em uma API.

Resposta:

---

### Questão 09 — Discursiva

Explique por que uma janela de contexto maior não garante uma resposta
melhor. Apresente pelo menos três riscos de contexto excessivo.

Resposta:

---

### Questão 10 — Discursiva

Transforme as instruções vagas a seguir em regras operacionais e
verificáveis:

1. Seja seguro.
2. Escreva código de qualidade.
3. Faça uma boa análise.

Resposta:

---

### Questão 11 — Discursiva

Um agente recebe documentação antiga informando que o banco é PostgreSQL,
mas o repositório atual utiliza SQL Server. Como ele deve tratar esse
conflito? Explique quais critérios utilizar.

Resposta:

---

### Questão 12 — Estudo de caso

Uma equipe utiliza um monorepo com os seguintes componentes:

- apps/web: Next.js e React.
- apps/api: Express e TypeScript.
- packages/database: Prisma e SQL Server.
- packages/shared: tipos e regras compartilhadas.

O agente deverá implementar funcionalidades aprovadas, executar testes e
entregar um relatório. Ele não poderá executar migrações remotas, ler
segredos ou modificar pipelines de CI sem aprovação explícita.

#### Parte A — Contexto

Defina quais informações devem estar:

- No AGENTS.md da raiz.
- Nos arquivos locais de instrução de cada área.
- No contexto efêmero de uma tarefa para corrigir um bug da API.

Resposta:

#### Parte B — Instruções

Escreva uma seção de instruções para o agente contendo:

- Fluxo de trabalho.
- Limites de segurança.
- Critérios de conclusão.
- Formato do relatório final.

Resposta:

#### Parte C — Compaction

Após investigar o bug, o agente coletou dezenas de mensagens, logs e
saídas de testes. Produza um template de resumo estruturado que preserve
o necessário para uma próxima etapa sem apresentar hipótese como fato.

Resposta:

#### Critérios de avaliação da questão 12

| Critério | Pontuação |
|---|---:|
| Separação adequada do contexto | 0,6 |
| Qualidade e verificabilidade das instruções | 0,7 |
| Segurança e hierarquia de decisões | 0,4 |
| Template de compaction | 0,3 |
| Total | 2,0 |

---

### Questão 13 — Estudo de caso

Uma empresa deseja automatizar a triagem de incidentes. A entrada contém
descrição do usuário, logs recentes, versão do serviço e histórico de
incidentes semelhantes. O sistema deve classificar severidade,
identificar evidências, sugerir próximo passo e encaminhar incidentes
críticos para uma pessoa responsável.

#### Parte A — Contrato de saída

Projete um schema conceitual para a resposta do agente. Inclua status,
severidade, evidências, incertezas e próximo passo.

Resposta:

#### Parte B — Seleção de contexto

Quais informações devem ser fornecidas imediatamente? Quais devem ser
recuperadas apenas se necessárias? Justifique considerando custo,
latência e risco de poluição de contexto.

Resposta:

#### Parte C — Avaliação

Defina cinco casos de teste para avaliar se as instruções estão
funcionando, incluindo ao menos um caso de conflito e um de dados
insuficientes.

Resposta:

#### Critérios de avaliação da questão 13

| Critério | Pontuação |
|---|---:|
| Contrato de saída adequado | 0,5 |
| Estratégia de contexto | 0,6 |
| Segurança e escalonamento humano | 0,4 |
| Casos de avaliação | 0,5 |
| Total | 2,0 |

---

## 20. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Explicar o papel do LLM em um agente.
- [ ] Compreender tokens e tokenização.
- [ ] Compreender custo e latência do contexto.
- [ ] Diferenciar contexto, estado, memória e instruções.
- [ ] Compreender a janela de contexto.
- [ ] Aplicar princípios de Context Engineering.
- [ ] Identificar Context Pollution.
- [ ] Identificar conflitos entre fontes de informação.
- [ ] Aplicar Context Isolation.
- [ ] Projetar uma estratégia de Context Compaction.
- [ ] Diferenciar Prompt Engineering e Instruction Engineering.
- [ ] Compreender a hierarquia de instruções.
- [ ] Escrever instruções específicas e verificáveis.
- [ ] Definir contratos de saída estruturada.
- [ ] Selecionar modelos por requisitos mensuráveis.
- [ ] Organizar instruções persistentes em AGENTS.md.
- [ ] Avaliar uma mudança com casos representativos.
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

## 21. Cronograma da formação

| Módulo | Conteúdo | Status | Nota |
|---|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Concluído | 8,0 |
| 02 | Arquitetura e Design Patterns | Em estudo | - |
| 03 | LLMs, Context Engineering e Instructions | Em estudo | - |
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

Módulo 04 — Tools e Function Calling.

Conteúdo previsto:

- Ferramentas como interfaces de ação.
- Schemas e contratos de funções.
- Ciclo de Function Calling.
- Validação de parâmetros e resultados.
- Permissões e menor privilégio.
- Erros, retries e idempotência.
- Ferramentas locais, APIs e integrações.
- Boas práticas para projetar tools seguras.

---

## Resumo do módulo

O LLM interpreta informações e produz respostas ou solicitações de ação,
mas não é o agente inteiro nem uma fonte infalível de verdade.

Tokens e janela de contexto impõem limites técnicos, econômicos e
operacionais. Contexto deve ser tratado como orçamento.

Context Engineering seleciona, estrutura, atualiza e limita as
informações fornecidas ao modelo. O objetivo é disponibilizar evidência
suficiente e relevante, sem poluir a decisão com conteúdo desnecessário
ou não confiável.

Instruções devem ser claras, verificáveis, proporcionais ao risco e
organizadas em uma hierarquia. Elas orientam o comportamento, mas não
substituem controles efetivos de segurança.

Saídas estruturadas facilitam integração e validação; ainda assim, um
schema válido não comprova que a conclusão é correta. Avaliações,
evidências e regras determinísticas continuam necessárias.

No Codex, AGENTS.md permite registrar convenções persistentes do
repositório. Esse arquivo deve conter regras estáveis e úteis para o
trabalho, não segredos, logs ou detalhes passageiros de uma tarefa.

Antes de criar ferramentas e mecanismos de memória, um engenheiro de
agentes deve saber responder: qual informação o agente realmente precisa
agora, de onde ela vem, qual autoridade possui, como será validada e
quando deverá ser descartada ou resumida?

