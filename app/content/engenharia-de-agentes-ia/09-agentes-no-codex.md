# Módulo 09 — Estrutura de Agentes no Codex

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 09 de 12  
**Duração estimada:** 120 a 180 minutos  
**Modalidade:** Teórica e prática orientada a projeto  
**Nível:** Intermediário a avançado  
**Pré-requisitos:** Módulos 01 a 08

---

## Sumário

1. Objetivos de aprendizagem
2. O Codex como harness agêntico
3. Superfícies de configuração e personalização
4. Organização de um repositório preparado para agentes
5. AGENTS.md em profundidade
6. Instruções globais, de projeto e locais
7. Configuração de projeto e ambiente
8. Skills no Codex
9. MCP e integrações externas
10. Ferramentas, sandbox e permissões
11. Planejamento, execução e validação
12. Contexto, memória de trabalho e compaction
13. Convenções para colaboração humana e agêntica
14. Estrutura de referência
15. Avaliação de maturidade
16. Antipatterns
17. Glossário técnico
18. Material complementar
19. Exercícios de fixação
20. Critérios de conclusão
21. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Explicar o papel do Codex como harness para trabalho agêntico.
- Escolher a superfície adequada para cada tipo de instrução ou configuração.
- Organizar um repositório para execução segura e consistente de agentes.
- Escrever AGENTS.md conciso, durável e hierárquico.
- Diferenciar orientação global, de projeto, local e de tarefa.
- Compreender o papel de configurações de projeto, Skills e MCP.
- Delimitar ferramentas, sandbox e permissões.
- Projetar fluxo de planejamento, execução, validação e entrega.
- Estruturar evidências e convenções de colaboração.
- Avaliar a maturidade de um repositório preparado para agentes.

Este módulo não implementa ainda o agente final do curso. Ele prepara a
estrutura na qual os módulos 10 e 11 construirão agentes individuais e
sistemas multiagentes.

---

## 2. O Codex como harness agêntico

Um harness é a infraestrutura que coordena a execução do agente. No
Codex, essa experiência pode combinar modelo, instruções, repositório,
ferramentas, permissões, Skills, integrações e mecanismos de execução.

~~~text
TAREFA DO USUÁRIO
       |
       v
INSTRUÇÕES E CONFIGURAÇÃO
       |
       v
CODEX HARNESS
|
+-- Modelo e contexto
+-- Repositório e AGENTS.md
+-- Skills
+-- Tools e terminal
+-- Sandbox e permissões
+-- MCP e integrações
+-- Planejamento, execução e validação
       |
       v
ALTERAÇÕES, EVIDÊNCIAS E ENTREGA
~~~

O Codex não substitui os controles do projeto. Ele opera dentro das
capacidades e políticas disponibilizadas pelo ambiente. A qualidade do
trabalho depende tanto da estrutura do repositório quanto do modelo.

---

## 3. Superfícies de configuração e personalização

Cada necessidade deve usar a superfície de menor escopo capaz de resolvê-la.

| Necessidade | Superfície adequada | Evitar |
|---|---|---|
| Restrição desta tarefa | Prompt ou conversa atual | Persistir em AGENTS.md |
| Convenção durável do repositório | AGENTS.md da raiz | Repetir em todos os prompts |
| Regra específica de um diretório | AGENTS.md local | Poluir regra global |
| Default de projeto confiável | Configuração do projeto | Misturar com regra de negócio |
| Preferência pessoal recorrente | Configuração ou orientação global | Impor ao time sem acordo |
| Workflow reutilizável | Skill | Transformar em instrução global |
| Dado ou ação externa | MCP ou conector autorizado | Colar credencial no prompt |
| Enforçamento mecânico | Hook, CI ou política | Confiar somente em texto |

### 3.1. Princípio de escopo

~~~text
GLOBAL
  |
  +-- PROJETO
       |
       +-- SUBÁREA
            |
            +-- TAREFA ATUAL
~~~

Quanto mais local for a regra, menor deve ser seu raio de efeito. Essa
organização reduz conflitos, contexto desnecessário e manutenção.

---

## 4. Organização de um repositório preparado para agentes

Um repositório amigável a agentes não precisa ser complexo. Ele precisa
ser compreensível, verificável e seguro.

~~~text
repositorio/
|
+-- AGENTS.md
+-- README.md
+-- docs/
|   +-- arquitetura.md
|   +-- decisoes/
+-- apps/
|   +-- web/
|   |   +-- AGENTS.md
|   +-- api/
|       +-- AGENTS.md
+-- packages/
|   +-- database/
|       +-- AGENTS.md
+-- .codex/
|   +-- config.toml
+-- .agents/
    +-- skills/
        +-- revisar-api/
            +-- SKILL.md
~~~

Essa é uma estrutura de referência, não uma obrigatoriedade. Use apenas
os diretórios e artefatos que resolvem necessidade real.

### 4.1. Documentação essencial

| Artefato | Conteúdo útil |
|---|---|
| README | Objetivo, início rápido e visão geral |
| AGENTS.md | Convenções, comandos, limites e validação |
| Arquitetura | Componentes, fronteiras e fluxos |
| Decisões | Motivo de escolhas relevantes |
| Runbooks | Procedimentos de operação e incidente |
| Testes | Como validar comportamentos e qualidade |

Evite documentos longos sem proprietário ou data de revisão. Informação
desatualizada é uma forma de contexto perigoso.

---

## 5. AGENTS.md em profundidade

AGENTS.md é adequado para instruções duráveis de um repositório:
convenções, comandos, limites, expectativas de validação e conhecimento
institucional necessário durante o trabalho.

### 5.1. Estrutura recomendada

~~~markdown
# Instruções do repositório

## Visão geral
- Objetivo, componentes e fronteiras.

## Comandos
- Instalação:
- Testes:
- Lint:
- Build:

## Convenções
- Arquitetura, nomenclatura e estilo.

## Segurança e escopo
- Segredos, diretórios protegidos e ações proibidas.

## Processo de trabalho
- Investigar, alterar, validar e reportar.

## Critérios de conclusão
- Evidências exigidas antes da entrega.
~~~

### 5.2. O que incluir

- Comandos reais e atualizados.
- Onde localizar documentação por tipo de tarefa.
- Invariantes de negócio ou compatibilidade relevantes.
- Convenções difíceis de inferir pelo código.
- Regras de teste e qualidade.
- Limites de segurança.
- Formato esperado da entrega.

### 5.3. O que não incluir

- Senhas, chaves ou tokens.
- Logs completos e tickets passageiros.
- Instruções contraditórias ou duplicadas.
- Regras que deveriam ser impostas por CI, RBAC ou configuração.
- Passos rígidos para tarefas triviais.
- Mapas inteiros de repositórios quando poucas referências bastam.

AGENTS.md orienta o comportamento; não substitui autorização, validação ou
controle de versão.

---

## 6. Instruções globais, de projeto e locais

O Codex pode considerar orientações persistentes de níveis diferentes.
A regra mais específica deve complementar as mais amplas, não contradizê-las.

~~~text
ORIENTAÇÃO GLOBAL
        |
        v
AGENTS.md DA RAIZ
        |
        v
AGENTS.md DO DIRETÓRIO ATUAL
        |
        v
PROMPT DA TAREFA
~~~

### 6.1. Exemplo em monorepo

| Local | Responsabilidade |
|---|---|
| Raiz | Comandos comuns, segurança e convenções de entrega |
| apps/web | Componentes, acessibilidade e testes de interface |
| apps/api | Rotas, erros, autorização e testes de integração |
| packages/database | Schema, migrações e política de acesso a dados |

Regras globais devem ser curtas e estáveis. Regras locais devem tratar
somente aspectos que diferenciam aquela área.

### 6.2. Resolução de conflito

Quando a solicitação contradiz uma regra de segurança, o agente deve
preservar a regra de maior prioridade, executar partes compatíveis e
explicar a limitação. Para regras críticas, use controles técnicos além
da orientação textual.

---

## 7. Configuração de projeto e ambiente

Configurações de projeto podem definir defaults operacionais confiáveis,
como sandbox, modelos, raciocínio, MCP, hooks e outras opções suportadas
pelo ambiente.

~~~text
CONFIGURAÇÃO
|
+-- Defaults de modelo e raciocínio
+-- Sandbox e permissões
+-- MCP e integrações
+-- Hooks e validações mecânicas
+-- Diretórios e capacidades autorizadas
~~~

A sintaxe e as opções exatas variam por versão e superfície do Codex.
Consulte sempre a documentação vigente antes de configurar arquivos de
projeto ou automações.

### 7.1. Configuração não é política de negócio

| Tipo de decisão | Local preferencial |
|---|---|
| Sandbox e integração | Configuração do ambiente |
| Convenção de código | AGENTS.md |
| Workflow recorrente | Skill |
| Autorização de produção | IAM, plataforma e processo de aprovação |
| Verificação obrigatória | CI, hook ou política determinística |
| Escopo de ticket | Prompt atual |

Separar essas responsabilidades evita tentar resolver tudo em um único
arquivo de configuração.

---

## 8. Skills no Codex

Skills empacotam procedimentos reutilizáveis e podem incluir instruções,
referências, templates e scripts. São adequadas quando um workflow precisa
ser reconhecido, repetido e avaliado.

~~~text
SKILL
|
+-- Nome e descrição de ativação
+-- Instruções de workflow
+-- Referências sob demanda
+-- Scripts determinísticos opcionais
+-- Templates e ativos
+-- Validação e entrega
~~~

A descrição deve refletir objetivo reconhecível pelo usuário. O corpo da
Skill deve conter detalhes de execução, critérios de qualidade e limites.

Exemplo de separação:

~~~text
AGENTS.md: todo código de API deve ter teste de integração.
SKILL: como revisar uma alteração de API, quais comandos executar e como
       reportar compatibilidade, risco e cobertura.
~~~

Evite criar Skills para regras simples e universais. Prefira Skills
focadas, com gatilho claro e resultado observável.

---

## 9. MCP e integrações externas

MCP conecta o Codex ou outro host a capacidades externas autorizadas,
como documentação, issue trackers, design, navegadores e sistemas
corporativos.

~~~text
CODEX
  |
  +-- Skills: como conduzir o workflow
  |
  +-- MCP: dados e ações externas controladas
         |
         +-- tools
         +-- resources
         +-- prompts
~~~

Antes de adicionar uma integração, defina:

- Qual problema de trabalho ela resolve.
- Que dados recebe e devolve.
- Que identidade e escopo utiliza.
- Que ações possuem efeitos externos.
- Que limites, logs e aprovações existem.
- Como será atualizada, desabilitada ou removida.

Use MCP para capacidades vivas e externas. Não o use para carregar
segredos no contexto ou contornar o processo de autorização.

---

## 10. Ferramentas, sandbox e permissões

A estrutura do agente precisa separar claramente orientação e poder real.

~~~text
INSTRUÇÕES
      +
TOOLS DISPONÍVEIS
      +
SANDBOX
      +
IDENTIDADE E PERMISSÕES
      +
VALIDAÇÃO
      =
CAPACIDADE EFETIVA
~~~

### 10.1. Princípios

- Expor apenas tools necessárias à tarefa.
- Separar leitura, escrita e operações destrutivas.
- Restringir filesystem, rede e subprocessos.
- Usar credenciais por ambiente e de curta duração.
- Exigir aprovação para efeitos externos de alto impacto.
- Registrar operações e resultados relevantes.
- Validar argumentos e resultados fora do modelo.

Um AGENTS.md pode dizer “não altere produção”, mas o ambiente precisa
garantir que a operação não seja possível sem permissão apropriada.

---

## 11. Planejamento, execução e validação

Uma rotina de trabalho consistente reduz alterações precipitadas.

~~~text
1. LER INSTRUÇÕES E DEFINIR ESCOPO
2. INSPECIONAR CONTEXTO E CÓDIGO RELEVANTE
3. PLANEJAR QUANDO A TAREFA FOR COMPLEXA
4. IMPLEMENTAR A MENOR MUDANÇA NECESSÁRIA
5. EXECUTAR VALIDAÇÕES PROPORCIONAIS
6. REVISAR DIFERENÇAS E EFEITOS
7. ENTREGAR EVIDÊNCIAS E LIMITAÇÕES
~~~

### 11.1. Planejamento proporcional

Nem toda alteração exige plano extenso. Use planejamento explícito quando
houver dependências, risco, múltiplos arquivos, mudanças de arquitetura,
incerteza relevante ou necessidade de aprovação.

### 11.2. Critério de conclusão

Um agente deve encerrar quando:

- O requisito foi atendido.
- Validações relevantes foram executadas ou justificadamente não puderam ser.
- Restrições e permissões foram respeitadas.
- Efeitos e arquivos alterados foram informados.
- Pendências e riscos restantes estão explícitos.

---

## 12. Contexto, memória de trabalho e compaction

O Codex trabalha melhor quando possui contexto suficiente, mas não
excessivo. Repositórios devem ajudar o agente a localizar informação em
vez de exigir leitura indiscriminada.

| Necessidade | Estratégia |
|---|---|
| Convenção estável | AGENTS.md conciso |
| Arquitetura | Documento com referências claras |
| Tarefa atual | Prompt e arquivos diretamente afetados |
| Workflow recorrente | Skill sob demanda |
| Dado atual externo | Tool ou MCP |
| Execução longa | Estado e checkpoint estruturados |

Compaction deve preservar objetivo, decisões, evidências, alterações,
restrições e pendências. Não transforme hipótese em fato ao resumir
trabalho anterior.

---

## 13. Convenções para colaboração humana e agêntica

Agentes devem participar do processo de engenharia sem esconder decisões
ou substituir responsabilidade humana.

Práticas úteis:

- Escrever requisitos e critérios de aceite verificáveis.
- Manter decisões arquiteturais rastreáveis.
- Proteger arquivos e diretórios sensíveis.
- Exigir testes adequados à mudança.
- Registrar comandos executados e resultados relevantes.
- Manter revisão humana para risco proporcional.
- Separar planejamento de mudanças irreversíveis.
- Atualizar documentação quando o comportamento muda.

~~~text
HUMANO DEFINE OBJETIVO E LIMITES
                |
                v
AGENTE INVESTIGA, IMPLEMENTA E VALIDA
                |
                v
HUMANO REVISA DECISÕES DE ALTO IMPACTO
                |
                v
REPOSITÓRIO PRESERVA EVIDÊNCIAS
~~~

A documentação deve melhorar a colaboração, não se tornar burocracia que
o agente lê sem necessidade.

---

## 14. Estrutura de referência

~~~text
projeto/
|
+-- README.md
+-- AGENTS.md
+-- docs/
|   +-- arquitetura.md
|   +-- runbooks/
|   +-- decisoes/
+-- .codex/
|   +-- config.toml
+-- .agents/
|   +-- skills/
|       +-- investigar-incidente/
|       |   +-- SKILL.md
|       +-- revisar-api/
|           +-- SKILL.md
+-- apps/
|   +-- web/
|   |   +-- AGENTS.md
|   +-- api/
|       +-- AGENTS.md
+-- packages/
    +-- database/
        +-- AGENTS.md
~~~

### 14.1. Fluxo de informações

~~~text
AGENTS.md DA RAIZ
      |
      +-- define regras comuns
      |
AGENTS.md LOCAL
      |
      +-- acrescenta regras de área
      |
SKILL SELECIONADA
      |
      +-- orienta workflow específico
      |
MCP E TOOLS
      |
      +-- fornecem capacidade autorizada
      |
CI / HOOKS / IAM
      |
      +-- aplicam controles determinísticos
~~~

---

## 15. Avaliação de maturidade

Uma equipe pode avaliar sua preparação para agentes por dimensões.

| Dimensão | Inicial | Intermediária | Madura |
|---|---|---|---|
| Instruções | Ausentes ou genéricas | AGENTS.md útil | Hierarquia enxuta e revisada |
| Documentação | Dispersa | Arquitetura e comandos claros | Donos, versão e governança |
| Validação | Manual e opcional | Testes documentados | CI e controles determinísticos |
| Permissões | Amplas | Separadas por ambiente | Menor privilégio e auditoria |
| Skills | Não existem | Workflows importantes | Evals e manutenção contínua |
| Integrações | Ad hoc | MCP aprovado | Inventário, escopos e revisão |
| Evidências | Texto livre | Relatórios consistentes | Traces e critérios mensuráveis |

Não é necessário atingir o nível máximo em todos os projetos. O nível
adequado depende de impacto, dados, custo de falha e maturidade da equipe.

---

## 16. Antipatterns

### 16.1. AGENTS.md enciclopédico

O arquivo tenta explicar todo o sistema, cada ticket e cada exceção.

Melhoria: manter regras duráveis e apontar para documentos específicos
quando a tarefa exigir.

### 16.2. Instruções sem validação

O repositório pede testes, mas não oferece comando, CI ou evidência.

Melhoria: documentar comandos reais e automatizar o que for crítico.

### 16.3. Configuração como depósito de política

Regras de negócio, procedimentos e segredos são colocados em configuração
técnica.

Melhoria: separar ambiente, instruções, documentação e gestão de segredos.

### 16.4. Skill para toda tarefa

Centenas de Skills genéricas dificultam descoberta e manutenção.

Melhoria: criar apenas Skills para workflows reconhecíveis e recorrentes.

### 16.5. Integração sem dono

MCP é configurado, mas ninguém revisa permissões, dependências ou
incidentes.

Melhoria: manter proprietário, inventário e processo de revogação.

### 16.6. Agente sem fronteira de escrita

O agente pode modificar qualquer área do repositório sem escopo ou revisão.

Melhoria: limitar diretórios, operações e aprovações conforme o risco.

---

## 17. Glossário técnico

| Termo | Definição |
|---|---|
| Harness | Infraestrutura que coordena execução do agente |
| AGENTS.md | Orientação durável do repositório para agentes |
| Configuração de projeto | Defaults e capacidades do ambiente confiável |
| Skill | Workflow reutilizável com instruções e recursos |
| MCP | Protocolo para capacidades externas padronizadas |
| Sandbox | Restrições de filesystem, rede e execução |
| Hook | Ação mecânica vinculada a evento do runtime |
| CI | Automação de validação contínua |
| Context compaction | Resumo estruturado de execução longa |
| Escopo | Limite de arquivos, dados e ações de uma tarefa |
| Evidência | Resultado verificável que fundamenta conclusão |

---

## 18. Material complementar

### Referências oficiais

- OpenAI Codex:  
  https://developers.openai.com/codex/

- OpenAI — Build Skills:  
  https://developers.openai.com/plugins/build/skills

- OpenAI — Plugins e Skills:  
  https://developers.openai.com/plugins/concepts/skills

- OpenAI — Docs MCP:  
  https://developers.openai.com/learn/docs-mcp

- Model Context Protocol:  
  https://modelcontextprotocol.io/

Configurações e superfícies do Codex evoluem. Antes de aplicar exemplos
em um projeto real, valide a documentação atual da superfície utilizada.

---

## 19. Exercícios de fixação

### Questão 01

Qual superfície é mais adequada para uma convenção durável de um
repositório?

- A) Prompt de uma única tarefa.
- B) AGENTS.md.
- C) Resultado de uma tool.
- D) Log de execução.

Resposta:

### Questão 02

Quando uma Skill é mais adequada que AGENTS.md?

- A) Para armazenar um segredo.
- B) Para workflow reconhecível, reutilizável e especializado.
- C) Para substituir permissão de produção.
- D) Para qualquer regra de estilo universal.

Resposta:

### Questão 03

Qual mecanismo deve aplicar uma restrição crítica de autorização?

- A) Somente o prompt.
- B) O modelo de linguagem.
- C) IAM, runtime ou sistema que protege o recurso.
- D) Uma nota em README.

Resposta:

### Questão 04

Qual item deve ser evitado em AGENTS.md?

- A) Comando de teste atualizado.
- B) Escopo de segurança durável.
- C) Token de acesso a serviço externo.
- D) Convenção de arquitetura.

Resposta:

### Questão 05

Qual é o benefício de AGENTS.md local em um monorepo?

- A) Duplicar todas as regras da raiz.
- B) Acrescentar instruções específicas ao diretório em questão.
- C) Desabilitar validações de CI.
- D) Conceder acesso administrativo.

Resposta:

### Questão 06 — Discursiva

Diferencie prompt, AGENTS.md, Skill, configuração de projeto e MCP.
Apresente um exemplo adequado para cada mecanismo.

Resposta:

---

### Questão 07 — Discursiva

Explique por que um AGENTS.md conciso e durável é mais útil que um
arquivo muito extenso contendo histórico de tickets e logs.

Resposta:

---

### Questão 08 — Discursiva

Projete um processo de planejamento, execução, validação e entrega para
uma alteração de API de risco moderado em um repositório TypeScript.

Resposta:

---

### Questão 09 — Estudo de caso

Uma empresa possui um monorepo com aplicações web, API e banco de dados.
A equipe quer usar o Codex para investigação, implementação local,
testes, revisão e documentação. Migrações remotas, deploy e mudanças de
permissão exigem aprovação humana.

#### Parte A — Estrutura

Proponha uma estrutura de diretórios e arquivos de orientação. Defina o
conteúdo da raiz e as instruções locais.

Resposta:

~~~text
INSIRA O DIAGRAMA AQUI
~~~

#### Parte B — Superfícies

Classifique onde devem ficar:

- Convenções de código.
- Workflow de revisão de API.
- Integração de tickets.
- Segredo de produção.
- Critério de aceite do ticket.
- Validação obrigatória antes de merge.

Resposta:

#### Parte C — Segurança

Defina sandbox, permissões, pontos de aprovação e evidências exigidas.

Resposta:

#### Critérios de avaliação da questão 09

| Critério | Pontuação |
|---|---:|
| Estrutura e instruções | 0,6 |
| Seleção das superfícies | 0,6 |
| Segurança e controles | 0,5 |
| Clareza e fundamentação | 0,3 |
| Total | 2,0 |

---

### Questão 10 — Estudo de caso

A equipe mantém um AGENTS.md com 800 linhas, comandos antigos e regras
duplicadas em vários diretórios. Agentes frequentemente executam testes
irrelevantes e confundem ambientes.

#### Parte A — Diagnóstico

Identifique os problemas de Context Engineering, manutenção e segurança.

Resposta:

#### Parte B — Refatoração

Descreva como reorganizar AGENTS.md, instruções locais, Skills,
documentação e configuração de ambiente.

Resposta:

#### Parte C — Avaliação

Defina casos para verificar que a nova estrutura reduziu contexto
desnecessário sem comprometer qualidade e segurança.

Resposta:

#### Critérios de avaliação da questão 10

| Critério | Pontuação |
|---|---:|
| Diagnóstico | 0,6 |
| Proposta de refatoração | 0,7 |
| Estratégia de avaliação | 0,5 |
| Clareza e fundamentação | 0,2 |
| Total | 2,0 |

---

## 20. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Explicar o Codex como harness agêntico.
- [ ] Escolher a superfície adequada a cada necessidade.
- [ ] Organizar um repositório preparado para agentes.
- [ ] Escrever AGENTS.md conciso e durável.
- [ ] Diferenciar instruções globais, de projeto e locais.
- [ ] Compreender configuração de ambiente e projeto.
- [ ] Usar Skills para workflows reutilizáveis.
- [ ] Usar MCP para capacidades externas autorizadas.
- [ ] Aplicar sandbox, permissões e validações.
- [ ] Definir planejamento proporcional ao risco.
- [ ] Preservar contexto mínimo e evidências.
- [ ] Aplicar convenções de colaboração humana e agêntica.
- [ ] Avaliar maturidade do repositório.
- [ ] Identificar antipatterns.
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
| 10 | Desenvolvimento do primeiro agente | Pendente | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 10 — Desenvolvimento do Primeiro Agente.

Conteúdo previsto:

- Definição de problema e objetivo.
- Especificação de agente.
- Estrutura do projeto.
- Instruções e ferramentas.
- Implementação incremental.
- Validações e entrega.

---

## Resumo do módulo

O Codex funciona como um harness agêntico: reúne modelo, contexto,
instruções, repositório, ferramentas, Skills, integrações e controles de
execução.

Cada necessidade deve usar a superfície de menor escopo capaz de
resolvê-la. AGENTS.md guarda convenções duráveis; Skills organizam
workflows reutilizáveis; MCP fornece acesso padronizado a capacidades
externas; prompt define a tarefa atual; controles técnicos aplicam
segurança efetiva.

Um repositório preparado para agentes prioriza documentação localizável,
comandos atualizados, escopo claro, validações automatizadas, permissões
mínimas e evidências de execução.

Antes de estruturar um agente no Codex, pergunte: que orientação é
durável, que workflow merece uma Skill, que capacidade precisa de MCP,
que regra deve ser garantida por infraestrutura e como o repositório
permitirá validar cada entrega?

