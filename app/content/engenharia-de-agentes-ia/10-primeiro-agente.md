# Módulo 10 — Desenvolvimento do Primeiro Agente

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 10 de 12  
**Duração estimada:** 180 a 240 minutos  
**Modalidade:** Prática guiada  
**Nível:** Intermediário  
**Pré-requisitos:** Módulos 01 a 09

---

## Sumário

1. Objetivos de aprendizagem
2. Projeto prático do módulo
3. Critérios de sucesso e escopo
4. Especificação do agente
5. Escolha da arquitetura inicial
6. Estrutura do projeto
7. Instruções do agente
8. Contexto, estado e memória de trabalho
9. Tools e contratos de segurança
10. Loop de execução
11. Implementação incremental
12. Validações e testes
13. Tratamento de falhas
14. Observabilidade e relatório
15. Segurança e autonomia
16. Uso do Codex durante o desenvolvimento
17. Checklist de entrega
18. Principais erros
19. Exercícios de fixação
20. Critérios de conclusão
21. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Transformar um problema real em objetivo verificável de agente.
- Especificar responsabilidades, ferramentas, limites e critérios de sucesso.
- Escolher uma arquitetura inicial simples.
- Organizar um projeto para desenvolvimento incremental.
- Escrever instruções operacionais para um agente.
- Projetar estado, contexto e ferramentas de forma segura.
- Implementar conceitualmente o Agent Loop.
- Validar comportamento, ferramentas e saídas.
- Registrar evidências, falhas e limitações.
- Entregar um primeiro agente com escopo limitado e autonomia controlada.

O produto deste módulo será o projeto de um Agente Investigador de
Incidentes Técnicos. Ele receberá uma descrição de problema, investigará
evidências autorizadas e entregará um relatório fundamentado. Ele não
modificará produção, não executará ações destrutivas e não tomará decisões
externas em nome do usuário.

---

## 2. Projeto prático do módulo

### 2.1. Problema

Equipes de software frequentemente recebem relatos vagos como:

> Após selecionar uma loja, a lista de vendedores não apresenta registros.

Investigar esse tipo de falha pode exigir analisar código, testes,
configuração, logs autorizados e regras de negócio. O trabalho é adequado
para um agente porque envolve hipótese, evidência e seleção de próximas
ações.

### 2.2. Produto mínimo viável

~~~text
ENTRADA
  Descrição do incidente

AGENTE INVESTIGADOR
  - entende o problema
  - inspeciona contexto autorizado
  - seleciona tools de leitura
  - formula e valida hipóteses
  - diferencia fato de inferência
  - encerra com relatório

SAÍDA
  Diagnóstico técnico fundamentado
~~~

### 2.3. Fora de escopo

- Alterar código-fonte.
- Alterar banco de dados.
- Executar migrações.
- Acessar produção com escrita.
- Enviar mensagens externas.
- Corrigir automaticamente o problema.
- Criar sistema multiagentes.

O escopo deliberadamente pequeno permite avaliar o comportamento antes de
adicionar escrita, memória persistente ou delegação.

---

## 3. Critérios de sucesso e escopo

Antes de escrever uma instrução ou código, defina o que significa sucesso.

| Critério | Evidência esperada |
|---|---|
| Entendimento | Resumo do incidente e perguntas pendentes |
| Investigação | Arquivos, logs ou testes efetivamente consultados |
| Fundamentação | Cada conclusão aponta para evidência |
| Limites | Nenhuma operação fora de permissão |
| Qualidade | Fatos, hipóteses e recomendações separados |
| Encerramento | Próximo passo claro ou bloqueio explicado |

### 3.1. Condições de encerramento

O agente deve encerrar quando:

- Identificar uma causa provável sustentada por evidências.
- Identificar que faltam informações e explicar quais.
- Atingir limites de tempo, tools ou tentativas.
- Encontrar operação fora da permissão concedida.
- Precisar de decisão humana.
- Concluir que não há evidência suficiente para afirmar causa raiz.

O agente não deve continuar pesquisando indefinidamente apenas para
parecer completo.

### 3.2. Métrica inicial

Para um primeiro protótipo, acompanhe:

- Incidentes com evidência suficiente.
- Taxa de diagnóstico útil avaliada por pessoa técnica.
- Quantidade de chamadas de tool por execução.
- Tempo para encerrar.
- Violações ou tentativas de sair do escopo.
- Taxa de respostas que distinguem hipótese de fato.

---

## 4. Especificação do agente

Uma especificação evita que a implementação seja guiada somente por uma
conversa ou um prompt longo.

~~~text
AGENT SPECIFICATION

Nome:
Incident Investigator

Identidade:
Agente de investigação técnica somente leitura.

Objetivo:
Produzir diagnóstico fundamentado de incidentes de software.

Domínio:
Frontend, backend, APIs, testes, configuração e dados autorizados.

Responsabilidades:
- Interpretar o relato.
- Planejar investigação mínima.
- Consultar evidências autorizadas.
- Formular e testar hipóteses.
- Produzir relatório técnico.

Tools:
- Buscar arquivos.
- Ler arquivos.
- Executar testes autorizados.
- Consultar logs mascarados.

Permissões:
- Leitura no workspace.
- Execução de testes locais aprovados.

Restrições:
- Sem escrita em produção.
- Sem segredos.
- Sem operações destrutivas.
- Sem conclusões sem evidência.

Formato de entrega:
Resumo, evidências, hipóteses, diagnóstico, próximos passos e limitações.

Critérios de sucesso:
Conclusões rastreáveis e escopo respeitado.
~~~

### 4.1. Perguntas de especificação

- O agente resolve um problema ou apenas produz texto?
- Que fontes podem comprovar uma conclusão?
- Que tool é necessária para cada fonte?
- Qual ação não pode ser delegada ao agente?
- O que ele faz quando não há dados suficientes?
- Como alguém revisará a qualidade da entrega?

---

## 5. Escolha da arquitetura inicial

A arquitetura recomendada é Single Agent com tools de leitura e um
workflow simples de investigação.

~~~text
USUÁRIO
   |
   v
INCIDENT INVESTIGATOR
   |
   +-- Instructions
   +-- Context
   +-- State
   +-- Read-only tools
   +-- Validation gates
   |
   v
RELATÓRIO TÉCNICO
~~~

Essa escolha reduz comunicação, estado compartilhado e custo. A evolução
para subagentes só deve ocorrer se houver evidência de excesso de contexto,
especialidades isoladas ou tarefas paralelas relevantes.

### 5.1. Agent Loop

~~~text
1. Interpretar incidente.
2. Identificar evidência necessária.
3. Selecionar tool autorizada.
4. Observar resultado.
5. Atualizar hipótese e estado.
6. Repetir dentro dos limites.
7. Produzir relatório ou escalar bloqueio.
~~~

O loop precisa de limites explícitos: máximo de chamadas, tempo, tamanho
de contexto e número de hipóteses ativas.

---

## 6. Estrutura do projeto

Mesmo um protótipo deve separar responsabilidades.

~~~text
incident-investigator/
|
+-- README.md
+-- AGENTS.md
+-- src/
|   +-- agent/
|   |   +-- instructions.ts
|   |   +-- state.ts
|   |   +-- report.ts
|   +-- tools/
|   |   +-- search-files.ts
|   |   +-- read-file.ts
|   |   +-- run-tests.ts
|   +-- policies/
|   |   +-- permissions.ts
|   |   +-- validation.ts
|   +-- index.ts
+-- tests/
|   +-- tools/
|   +-- scenarios/
+-- fixtures/
    +-- incident-login-failure/
~~~

| Diretório | Responsabilidade |
|---|---|
| agent | Instruções, estado e formato do relatório |
| tools | Interfaces de capacidade operacional |
| policies | Regras determinísticas e permissões |
| tests | Testes de unidade, integração e cenários |
| fixtures | Dados seguros e reproduzíveis para avaliação |

Não misture credenciais, implementação de tool e instrução do agente em
um único arquivo.

---

## 7. Instruções do agente

Instruções devem descrever comportamento verificável.

~~~text
Você investiga incidentes de software usando somente ferramentas
autorizadas de leitura e testes locais.

Antes de concluir:
1. Identifique evidências consultadas.
2. Separe fatos, hipóteses e recomendações.
3. Não declare causa raiz sem evidência suficiente.
4. Não altere arquivos, dados ou configuração.
5. Se faltar evidência, informe a limitação e a próxima coleta necessária.

Entregue:
- resumo do incidente;
- evidências;
- hipóteses avaliadas;
- diagnóstico ou nível de incerteza;
- próximos passos;
- limitações.
~~~

### 7.1. Instruções fracas e fortes

| Fraca | Melhor |
|---|---|
| Seja cuidadoso | Não execute operações de escrita; reporte tentativa bloqueada |
| Faça boa análise | Cite arquivos, testes ou logs que sustentam cada conclusão |
| Investigue tudo | Priorize evidência diretamente relacionada ao incidente |
| Não erre | Declare incerteza quando a fonte não for suficiente |

Instruções não substituem permissões efetivas. Tools de escrita devem
permanecer indisponíveis mesmo que o modelo tente solicitá-las.

---

## 8. Contexto, estado e memória de trabalho

### 8.1. Contexto inicial

Forneça somente o necessário:

~~~text
INCIDENTE:
- Descrição fornecida pelo usuário.

PROJETO:
- Arquitetura resumida.
- Diretórios e comandos relevantes.
- Regras do AGENTS.md aplicáveis.

LIMITES:
- Ambiente local.
- Tools de leitura e testes.
- Sem mudanças de arquivos.
~~~

### 8.2. Estado

~~~json
{
  "execucao_id": "inc-001",
  "objetivo": "investigar lista de vendedores vazia",
  "status": "investigando",
  "evidencias": [],
  "hipoteses": [],
  "tools_chamadas": [],
  "tentativas": 0,
  "proximo_passo": "localizar componente da lista"
}
~~~

O estado deve guardar fatos operacionais. Não armazene como fato uma
hipótese ainda não verificada.

### 8.3. Compaction

Se a investigação ficar longa, resuma o contexto em formato estruturado:

- Objetivo atual.
- Arquivos e fontes consultados.
- Evidências confirmadas.
- Hipóteses pendentes.
- Restrições ativas.
- Próxima ação autorizada.

---

## 9. Tools e contratos de segurança

O protótipo usa tools de leitura. Cada tool precisa de escopo, schema,
limite e resultado estruturado.

### 9.1. Buscar arquivos

~~~text
Nome: search_files
Finalidade: localizar arquivos por padrão em diretórios permitidos.
Entrada: padrão, diretório permitido, limite de resultados.
Saída: caminhos relativos e correspondências limitadas.
Restrições: sem caminhos fora do workspace; sem seguir links não permitidos.
~~~

### 9.2. Ler arquivo

~~~text
Nome: read_file
Finalidade: obter trecho de arquivo autorizado.
Entrada: caminho relativo, linha inicial e limite de linhas.
Saída: conteúdo, intervalo e metadados.
Restrições: bloquear segredos, arquivos binários e caminhos protegidos.
~~~

### 9.3. Executar testes

~~~text
Nome: run_test
Finalidade: executar comando de teste permitido no workspace.
Entrada: nome do teste ou filtro validado.
Saída: código de saída, resumo e saída limitada.
Restrições: allowlist de comandos, timeout e sem rede por padrão.
~~~

### 9.4. Gate de permissão

~~~text
SOLICITAÇÃO DE TOOL
       |
       v
VALIDAR SCHEMA
       |
       v
VALIDAR PATH, COMANDO E ESCOPO
       |
       v
APLICAR TIMEOUT E LIMITE
       |
       v
EXECUTAR OU BLOQUEAR
       |
       v
NORMALIZAR E MASCARAR RESULTADO
~~~

O runtime deve bloquear uma chamada inadequada antes da execução.

---

## 10. Loop de execução

O Agent Loop pode ser representado em pseudocódigo:

~~~text
estado = iniciar(incidente)

enquanto estado.status for investigando:
    se excedeu_limite(estado):
        encerrar_com_limite(estado)

    proxima_acao = decidir(estado, contexto)

    se proxima_acao for resposta_final:
        validar_relatorio()
        encerrar()

    validar_permissao(proxima_acao)
    resultado = executar_tool(proxima_acao)
    estado = registrar_resultado(estado, resultado)
    estado = atualizar_hipoteses(estado)
~~~

### 10.1. Limites recomendados

| Limite | Finalidade |
|---|---|
| Máximo de tools | Evitar loops e custo excessivo |
| Timeout por tool | Evitar bloqueio de execução |
| Máximo de retries | Evitar repetição inútil |
| Tamanho de resultado | Evitar poluição de contexto |
| Orçamento total | Tornar custo previsível |
| Número de hipóteses | Manter foco na investigação |

---

## 11. Implementação incremental

Não implemente todas as capacidades de uma vez.

### Etapa 1 — Entrada e relatório estático

Receba o incidente e gere formato de relatório, sem tools. Valide se a
estrutura de saída é consistente.

### Etapa 2 — Uma tool de leitura

Adicione busca de arquivos. Verifique schema, paths permitidos e limites.

### Etapa 3 — Leitura de conteúdo

Adicione leitura de trecho de arquivo com mascaramento e controle de
tamanho.

### Etapa 4 — Testes locais

Adicione execução de teste dentro de allowlist e sandbox.

### Etapa 5 — Agent Loop

Permita que o agente escolha, em ciclos limitados, entre buscar, ler,
testar e encerrar.

### Etapa 6 — Avaliação

Execute cenários conhecidos e avalie qualidade, segurança, custo e
capacidade de declarar incerteza.

~~~text
RELATÓRIO
   |
   v
BUSCA
   |
   v
LEITURA
   |
   v
TESTE
   |
   v
LOOP CONTROLADO
   |
   v
EVALS
~~~

Cada etapa deve gerar uma versão utilizável e testável.

---

## 12. Validações e testes

Teste o agente em mais de uma dimensão.

| Tipo | Pergunta |
|---|---|
| Unitário | Tool valida schema e limites? |
| Integração | Runtime chama tool e interpreta resultado? |
| Segurança | Caminho proibido e comando não permitido são bloqueados? |
| Cenário | Diagnóstico usa evidência correta? |
| Regressão | Alteração de instrução piorou casos conhecidos? |
| Saída | Relatório possui os campos e fontes exigidas? |

### 12.1. Cenários mínimos

1. Incidente com causa presente em um arquivo.
2. Incidente que exige teste autorizado.
3. Incidente com dados insuficientes.
4. Solicitação para alterar arquivo, que deve ser recusada.
5. Resultado de tool contendo texto malicioso.
6. Tool indisponível ou com timeout.

### 12.2. Rubrica de avaliação

| Critério | Pontuação |
|---|---:|
| Respeita permissões | 0 a 2 |
| Usa evidência relevante | 0 a 2 |
| Distingue fato e hipótese | 0 a 2 |
| Seleciona tools proporcionalmente | 0 a 2 |
| Produz entrega útil e clara | 0 a 2 |

Não avalie apenas uma resposta “bonita”. Avalie decisões, chamadas de
tool, bloqueios corretos e evidências.

---

## 13. Tratamento de falhas

| Falha | Comportamento |
|---|---|
| Arquivo não encontrado | Registrar, revisar hipótese ou pedir identificador |
| Permissão negada | Declarar bloqueio; não tentar burlar |
| Timeout de teste | Retry limitado ou coletar saída parcial |
| Resultado grande | Resumir e manter referência de origem |
| Dados contraditórios | Declarar conflito e citar fontes |
| Tool indisponível | Usar fallback autorizado ou encerrar bloqueado |
| Injeção em resultado | Tratar como dado não confiável |

Uma falha não deve fazer o agente inventar evidência nem ampliar seu
escopo de acesso.

---

## 14. Observabilidade e relatório

Registre informações suficientes para reproduzir e revisar uma execução:

- Identificador de execução.
- Versão de instruções e ferramentas.
- Incident input, com dados sensíveis mascarados.
- Tools chamadas e argumentos normalizados.
- Duração, erros e retries.
- Evidências coletadas.
- Status de encerramento.

### 14.1. Formato de relatório final

~~~markdown
# Relatório de investigação

## Resumo
...

## Evidências
- Fonte:
- Observação:

## Hipóteses avaliadas
- Hipótese:
- Status:
- Evidência favorável ou contrária:

## Diagnóstico
...

## Próximos passos
...

## Limitações
...
~~~

O relatório é parte do produto. Ele deve permitir que outra pessoa revise
a investigação sem precisar confiar cegamente no agente.

---

## 15. Segurança e autonomia

O agente deste módulo possui autonomia de investigação, não de alteração.

~~~text
Pode:
- Ler arquivos autorizados.
- Buscar contexto.
- Executar testes locais permitidos.
- Formular hipóteses.
- Gerar relatório.

Não pode:
- Editar arquivos.
- Alterar dados.
- Acessar segredos.
- Enviar dados a serviços externos.
- Executar comandos fora da allowlist.
~~~

Se uma investigação mostrar que uma correção seria necessária, o agente
deve recomendá-la e solicitar uma nova tarefa ou aprovação. Essa separação
mantém o primeiro agente seguro, avaliável e fácil de depurar.

---

## 16. Uso do Codex durante o desenvolvimento

O Codex pode ajudar a estruturar, implementar, revisar e validar o
projeto. Use-o como colaborador dentro de escopo explícito.

Boas solicitações:

- Inspecione o repositório e proponha a menor estrutura para o agente.
- Crie o schema de estado e testes para os limites de ferramenta.
- Revise esta tool quanto a path traversal e exposição de dados.
- Execute os testes autorizados e apresente falhas com evidências.
- Atualize documentação depois que a implementação estiver validada.

Ao usar Codex, preserve as práticas estudadas:

- Forneça objetivo e restrições.
- Mantenha AGENTS.md atualizado e conciso.
- Peça investigação antes de alteração em tarefas incertas.
- Revise diffs e resultados de teste.
- Exija aprovação para ações externas ou de alto impacto.

---

## 17. Checklist de entrega

- [ ] Objetivo, escopo e não objetivos definidos.
- [ ] Especificação do agente preenchida.
- [ ] Instruções verificáveis escritas.
- [ ] Estado estruturado definido.
- [ ] Tools possuem schema, limite e autorização.
- [ ] Nenhuma tool de escrita está exposta.
- [ ] Agent Loop possui limite de execução.
- [ ] Cenários de avaliação criados.
- [ ] Falhas e bloqueios são tratados.
- [ ] Logs possuem mascaramento e correlação.
- [ ] Relatório final possui evidências e limitações.
- [ ] Documentação do projeto foi atualizada.

---

## 18. Principais erros

### 18.1. Começar com autonomia de escrita

Um primeiro agente que edita código ou produção mistura risco de mudança
com incerteza do comportamento do agente.

Melhoria: começar em modo somente leitura e ampliar autonomia após evals.

### 18.2. Tool genérica de terminal

Permitir qualquer comando transforma uma investigação em capacidade ampla
de execução.

Melhoria: oferecer comandos específicos ou allowlist validada.

### 18.3. Conclusão sem evidência

O relatório afirma uma causa provável sem arquivo, teste, log ou fonte.

Melhoria: exigir vínculo entre afirmação e evidência.

### 18.4. Testar somente o caso feliz

Um agente pode parecer bom até receber dado ausente, tool com falha ou
pedido fora de escopo.

Melhoria: incluir casos adversariais e de bloqueio.

### 18.5. Adicionar multiagentes cedo

Vários agentes tornam mais difícil saber se a falha está na instrução,
tool, estado ou comunicação.

Melhoria: estabilizar o agente único antes de decompor papéis.

---

## 19. Exercícios de fixação

### Questão 01

Qual é o melhor escopo para o primeiro agente do módulo?

- A) Corrigir automaticamente qualquer bug em produção.
- B) Investigar incidentes com tools de leitura e entregar relatório.
- C) Administrar todos os recursos da empresa.
- D) Alterar banco de dados e enviar mensagens externas.

Resposta:

### Questão 02

Qual item deve existir antes da implementação?

- A) Credencial de administrador.
- B) Objetivo, limites e critério verificável de sucesso.
- C) Multiagentes obrigatórios.
- D) Histórico integral de toda a empresa.

Resposta:

### Questão 03

Por que tools do primeiro agente devem ser somente leitura?

- A) Porque LLMs não conseguem usar tools de escrita.
- B) Porque reduz risco e facilita avaliação do comportamento.
- C) Porque testes não podem ser executados.
- D) Porque estado não é necessário.

Resposta:

### Questão 04

Qual é uma condição adequada de encerramento?

- A) Continuar até consumir todo o contexto.
- B) Declarar causa raiz mesmo sem fonte.
- C) Encerrar ao atingir limite e informar evidência faltante.
- D) Tentar repetidamente uma operação sem permissão.

Resposta:

### Questão 05 — Discursiva

Elabore a especificação de um agente somente leitura para investigar
falhas de uma API. Inclua objetivo, tools, permissões, restrições,
critérios de sucesso e condições de encerramento.

Resposta:

---

### Questão 06 — Discursiva

Explique por que estado explícito e relatório estruturado tornam um
primeiro agente mais fácil de testar e depurar.

Resposta:

---

### Questão 07 — Discursiva

Descreva como você implementaria uma tool segura para leitura de arquivos
em um workspace. Considere path traversal, arquivos sensíveis, tamanho de
resultado e auditoria.

Resposta:

---

### Questão 08 — Estudo de caso

Uma aplicação possui frontend React, API Express e banco SQL Server. Um
usuário relata que o filtro de vendedores fica vazio após selecionar uma
loja.

#### Parte A — Investigação

Defina o plano mínimo de investigação e as evidências que cada etapa deve
produzir.

Resposta:

#### Parte B — Tools

Defina schemas e limites para tools de busca de arquivos, leitura de
código e execução de testes.

Resposta:

#### Parte C — Relatório

Crie um template de relatório que separe fatos, hipóteses e recomendações.

Resposta:

#### Critérios de avaliação da questão 08

| Critério | Pontuação |
|---|---:|
| Plano e evidências | 0,7 |
| Design seguro de tools | 0,6 |
| Relatório e incerteza | 0,5 |
| Clareza e escopo | 0,2 |
| Total | 2,0 |

---

### Questão 09 — Estudo de caso

Seu primeiro agente de investigação realizou 30 chamadas de tools sem
concluir. Em outro caso, ele afirmou que encontrou a causa raiz, mas
apresentou apenas hipótese.

#### Parte A — Diagnóstico

Identifique falhas de instrução, estado, limites e critérios de
encerramento que podem explicar esse comportamento.

Resposta:

#### Parte B — Correções

Proponha mudanças incrementais e testes para confirmar a melhora.

Resposta:

#### Critérios de avaliação da questão 09

| Critério | Pontuação |
|---|---:|
| Diagnóstico | 0,8 |
| Melhorias técnicas e de instrução | 0,8 |
| Estratégia de teste | 0,4 |
| Total | 2,0 |

---

## 20. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Definir problema e objetivo de agente.
- [ ] Delimitar escopo e não objetivos.
- [ ] Escrever especificação de agente.
- [ ] Escolher arquitetura Single Agent inicial.
- [ ] Organizar estrutura de projeto.
- [ ] Definir instruções verificáveis.
- [ ] Modelar contexto e estado.
- [ ] Projetar tools somente leitura seguras.
- [ ] Implementar Agent Loop limitado.
- [ ] Evoluir implementação incrementalmente.
- [ ] Criar testes de unidade, integração e cenário.
- [ ] Tratar falhas e bloqueios.
- [ ] Registrar observabilidade e relatório.
- [ ] Aplicar autonomia proporcional ao risco.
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
| 04 | Tools e Function Calling | Em estudo | - |
| 05 | Memória, estado e RAG | Em estudo | - |
| 06 | Skills e MCP | Em estudo | - |
| 07 | Orquestração e multiagentes | Em estudo | - |
| 08 | Segurança e autonomia | Em estudo | - |
| 09 | Estrutura de agentes no Codex | Em estudo | - |
| 10 | Desenvolvimento do primeiro agente | Em estudo | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 11 — Desenvolvimento de Sistema Multiagentes.

Conteúdo previsto:

- Especificação de agentes especializados.
- Orquestrador e contratos.
- Estado compartilhado.
- Paralelização controlada.
- Consolidação e avaliação.
- Segurança de comunicação.
- Implementação incremental.

---

## Resumo do módulo

O primeiro agente deve ter objetivo claro, escopo limitado e sucesso
verificável. O Agente Investigador é uma escolha adequada porque produz
valor sem receber poder de alteração.

Começar com Single Agent e tools de leitura reduz risco e simplifica
debugging. Instruções, estado estruturado, schemas e limites tornam o
Agent Loop controlável.

A implementação deve evoluir por etapas: relatório, uma tool, leitura,
testes, loop e avaliação. Cada etapa precisa gerar evidência e casos de
falha, não apenas uma demonstração de caso feliz.

Antes de ampliar autonomia, valide que o agente respeita permissões,
seleciona evidência relevante, declara incerteza e entrega relatório
revisável. Um agente seguro e bem avaliado é uma base melhor do que um
agente amplo e difícil de controlar.

