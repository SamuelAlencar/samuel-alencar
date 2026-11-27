# Módulo 06 — Skills e MCP

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 06 de 12  
**Duração estimada:** 120 a 180 minutos  
**Modalidade:** Teórica e conceitual com exercícios de projeto  
**Nível:** Intermediário  
**Pré-requisitos:** Módulos 01 a 05

---

## Sumário

1. Objetivos de aprendizagem
2. Conexão com os módulos anteriores
3. Skills: procedimentos reutilizáveis
4. Anatomia e ciclo de vida de uma Skill
5. Skills, prompts, tools e AGENTS.md
6. Quando criar uma Skill
7. Model Context Protocol
8. Arquitetura MCP: host, client e server
9. Primitivas MCP: tools, resources e prompts
10. Descoberta, contratos e ciclo de execução
11. Transportes, sessões e autenticação
12. Segurança e governança de MCP
13. Design de servidores MCP
14. Skills e MCP aplicados ao Codex
15. Observabilidade, testes e avaliação
16. Antipatterns
17. Glossário técnico
18. Material complementar
19. Exercícios de fixação
20. Critérios de conclusão
21. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Explicar a finalidade de uma Skill em um sistema agêntico.
- Diferenciar Skills, prompts, instruções persistentes e tools.
- Projetar uma Skill com gatilho, escopo, workflow e validações claros.
- Compreender o ciclo de descoberta e uso de uma Skill.
- Explicar o objetivo do Model Context Protocol.
- Identificar host, client e server em uma arquitetura MCP.
- Diferenciar tools, resources e prompts expostos por um servidor MCP.
- Compreender descoberta de capacidades, contratos e sessões.
- Avaliar riscos de segurança, autenticação e autorização.
- Projetar um servidor MCP com capacidades coesas.
- Aplicar observabilidade e testes a Skills e integrações MCP.
- Compreender como Skills e MCP podem complementar o Codex.

Este módulo não é um guia de instalação de um servidor específico. O
objetivo é construir critérios de engenharia para decidir quando criar,
adotar, avaliar ou restringir uma Skill ou integração MCP.

---

## 2. Conexão com os módulos anteriores

Nos módulos anteriores, estudamos:

- O que compõe um agente.
- Como arquiteturas coordenam agentes e workflows.
- Como contexto e instruções orientam decisões.
- Como tools permitem ação controlada.
- Como memória e RAG recuperam conhecimento.

Skills e MCP organizam capacidades reutilizáveis sobre esses fundamentos.

~~~text
INSTRUÇÕES E CONTEXTO
          |
          v
        AGENTE
          |
   +------+------+
   |             |
   v             v
SKILLS           MCP
procedimentos    integração padronizada
reutilizáveis    com dados e capacidades externas
   |             |
   +------+------+
          |
          v
TOOLS / RESOURCES / SISTEMAS
~~~

Uma Skill descreve como realizar um tipo de trabalho. MCP padroniza como
um host pode descobrir e consumir capacidades externas. Ambos podem usar
tools, mas resolvem problemas diferentes.

---

## 3. Skills: procedimentos reutilizáveis

Uma Skill é um pacote reutilizável de instruções e recursos destinados a
um workflow específico. Ela transforma conhecimento operacional repetível
em um artefato que o agente pode descobrir e aplicar.

Exemplos de Skills:

- Revisar código TypeScript.
- Criar documentação técnica.
- Investigar incidente de API.
- Gerar e validar uma apresentação.
- Executar análise de segurança.
- Preparar uma aplicação para implantação.

~~~text
SKILL
|
+-- Quando usar
+-- Objetivo
+-- Pré-requisitos
+-- Instruções de execução
+-- Recursos de apoio
+-- Scripts opcionais
+-- Critérios de validação
+-- Limites e escalonamento
~~~

Uma Skill não substitui o modelo, o runtime, a autorização ou as tools.
Ela fornece um procedimento de trabalho especializado.

### 3.1. Benefícios

| Benefício | Efeito |
|---|---|
| Reuso | Evita repetir instruções em cada tarefa |
| Consistência | Padroniza etapas e critérios |
| Descoberta | Permite identificar workflow adequado |
| Manutenção | Centraliza conhecimento operacional |
| Contexto sob demanda | Carrega detalhes quando necessários |
| Compartilhamento | Permite distribuir práticas entre equipes |

### 3.2. Limites

Uma Skill não deve ser criada apenas para adicionar texto ao contexto.
Skills excessivas, vagas, duplicadas ou obsoletas tornam a seleção mais
difícil e podem produzir instruções conflitantes.

---

## 4. Anatomia e ciclo de vida de uma Skill

Uma Skill bem projetada possui um manifesto e instruções completas.
Dependendo da plataforma, pode também conter referências, exemplos,
templates e scripts.

~~~text
minha-skill/
|
+-- SKILL.md
+-- references/
|   +-- guia-dominio.md
+-- scripts/
|   +-- validar.sh
+-- assets/
    +-- template.md
~~~

### 4.1. Conteúdo essencial

| Elemento | Pergunta que responde |
|---|---|
| Nome | Como a Skill é identificada? |
| Descrição | Quando ela deve ser escolhida? |
| Objetivo | Que resultado busca produzir? |
| Entradas | O que precisa para começar? |
| Workflow | Quais etapas devem ocorrer? |
| Recursos | Que arquivos, scripts ou fontes usa? |
| Validação | Como confirmar o resultado? |
| Restrições | O que não pode fazer? |
| Saída | Como entregar o trabalho? |

### 4.2. Ciclo de uso

~~~text
TAREFA
  |
  v
DESCOBRIR SKILLS CANDIDATAS
  |
  v
SELECIONAR A SKILL ADEQUADA
  |
  v
CARREGAR INSTRUÇÕES E RECURSOS RELEVANTES
  |
  v
EXECUTAR WORKFLOW COM TOOLS PERMITIDAS
  |
  v
VALIDAR E ENTREGAR RESULTADO
~~~

Em sistemas modernos, o nome e a descrição da Skill funcionam como sinal
de descoberta. A instrução completa pode ser carregada apenas quando o
workflow for selecionado, reduzindo a poluição de contexto.

### 4.3. Descrição como contrato de descoberta

Uma descrição ruim reduz a chance de a Skill ser escolhida na tarefa certa.

| Menos útil | Mais útil |
|---|---|
| Ajuda com código | Revise alterações TypeScript em APIs Node, verificando testes, erros e compatibilidade |
| Documentos | Crie ou edite documentos DOCX e valide a renderização final |
| Deploy | Prepare e valide implantação de aplicação existente no Azure com azd |

A descrição deve comunicar gatilhos, escopo e limites sem tentar repetir
todas as instruções internas.

---

## 5. Skills, prompts, tools e AGENTS.md

Esses mecanismos se complementam.

| Mecanismo | Melhor uso | Duração |
|---|---|---|
| Prompt da tarefa | Objetivo e restrições pontuais | Uma interação |
| AGENTS.md | Convenções duráveis do repositório | Persistente no projeto |
| Skill | Workflow reutilizável e especializado | Quando aplicável |
| Tool | Consulta ou ação concreta sobre sistema | Durante execução |
| MCP | Protocolo para expor capacidades externas | Integração contínua |

### 5.1. Exemplo de escolha

~~~text
Regra de todo o repositório:
- Está em AGENTS.md.

Workflow de revisão de segurança:
- Está em uma Skill.

Consultar issues do projeto:
- É uma tool de uma integração.

Conectar o cliente a essa integração:
- É papel do MCP.

Objetivo deste ticket:
- Está no prompt do usuário.
~~~

Não use AGENTS.md para detalhar dezenas de workflows raros. Não use uma
Skill para guardar segredos. Não use MCP para substituir uma regra de
processo que deveria estar no repositório.

---

## 6. Quando criar uma Skill

Crie uma Skill quando houver uma tarefa recorrente com procedimento,
recursos e critérios de sucesso que valha a pena padronizar.

Sinais favoráveis:

- A equipe repete o mesmo conjunto de instruções.
- A tarefa exige contexto especializado.
- Há ferramentas e validações sempre associadas.
- O erro custa caro ou o resultado precisa ser consistente.
- O workflow pode ser compartilhado com outras pessoas ou projetos.

Sinais contrários:

- A tarefa ocorre uma única vez.
- O escopo ainda é instável.
- A Skill seria apenas um prompt muito curto.
- O conteúdo depende de segredo não controlado.
- Não há critério verificável de sucesso.

### 6.1. Processo de criação

~~~text
OBSERVAR REPETIÇÃO
       |
       v
DEFINIR OBJETIVO E GATILHOS
       |
       v
DOCUMENTAR WORKFLOW E LIMITES
       |
       v
ADICIONAR RECURSOS E VALIDAÇÕES
       |
       v
TESTAR EM CASOS REAIS
       |
       v
VERSIONAR, MEDIR E REVISAR
~~~

Uma Skill deve evoluir com evidências de uso, não acumular instruções
defensivas após cada erro isolado.

---

## 7. Model Context Protocol

Model Context Protocol, ou MCP, é um protocolo aberto para conectar hosts
de IA a capacidades externas de forma padronizada. Ele evita que cada
cliente precise implementar uma integração proprietária para cada fonte
de dados, ferramenta ou serviço.

Uma analogia útil é uma interface comum entre aplicações de IA e
fornecedores de capacidades. A analogia não significa que toda integração
MCP seja simples, segura ou interoperável sem configuração.

~~~text
HOST DE IA
    |
    | protocolo MCP
    v
SERVIDOR MCP
    |
    +-- Ferramentas
    +-- Recursos
    +-- Prompts
    |
    v
SISTEMA EXTERNO
~~~

MCP não concede permissões por si só. Autenticação, autorização, escopo e
políticas continuam sendo responsabilidades de cada arquitetura.

---

## 8. Arquitetura MCP: host, client e server

MCP utiliza uma arquitetura host-client-server.

| Componente | Responsabilidade |
|---|---|
| Host | Aplicação que coordena a experiência e pode conter o LLM |
| Client | Componente do host que se comunica com um servidor MCP |
| Server | Processo ou serviço que expõe capacidades via protocolo |
| Sistema de origem | API, banco, filesystem ou serviço atrás do servidor |

~~~text
+------------------- HOST -------------------+
|                                             |
|  LLM / Runtime                             |
|       |                                     |
|       +-- MCP Client A ----> MCP Server A --+--> GitHub
|       |                                     |
|       +-- MCP Client B ----> MCP Server B --+--> Banco de dados
|       |                                     |
|       +-- MCP Client C ----> MCP Server C --+--> Documentos
|                                             |
+---------------------------------------------+
~~~

Um host pode manter vários clients; cada client normalmente se associa a
um servidor. O host decide como apresentar as capacidades ao agente e
como aplicar suas políticas.

### 8.1. Separação de responsabilidades

O servidor MCP não deve assumir que o LLM é confiável. O host não deve
assumir que o servidor é seguro apenas porque usa o protocolo. O sistema
de origem não deve confiar em uma identidade sem autenticação válida.

Essa separação é essencial para reduzir risco de cadeia de suprimentos e
escalada de privilégios.

---

## 9. Primitivas MCP: tools, resources e prompts

Servidores MCP podem expor primitivas com finalidades distintas.

| Primitiva | Finalidade | Exemplo |
|---|---|---|
| Tool | Executar ação ou consulta | Criar issue, buscar pedido, rodar relatório |
| Resource | Disponibilizar dados ou conteúdo | Documento, schema, log ou configuração |
| Prompt | Oferecer template reutilizável de interação | Template para análise de incidente |

### 9.1. Tools

Tools são chamadas executáveis, normalmente com schema de entrada e
resultado estruturado. Devem seguir os princípios estudados no Módulo 04:
escopo claro, validação, autorização, timeout, idempotência e auditoria.

### 9.2. Resources

Resources representam contexto que pode ser lido ou referenciado pelo
host. Podem expor documentos, dados estruturados ou templates.

Resources devem possuir:

- Identificador estável.
- Metadados de origem e atualização.
- Controle de acesso.
- Limite de tamanho.
- Estratégia de paginação ou carregamento sob demanda.
- Tratamento de conteúdo não confiável.

### 9.3. Prompts

Prompts permitem que um servidor ofereça modelos de interação
reutilizáveis. São úteis para tarefas conhecidas, mas não devem ser
tratados como instruções de maior prioridade que as políticas do host.

O conteúdo vindo de um servidor externo continua sujeito à hierarquia de
instruções e à política de segurança do ambiente.

---

## 10. Descoberta, contratos e ciclo de execução

Antes de usar uma capacidade, o client descobre o que o server oferece e
quais contratos devem ser respeitados.

~~~text
1. Host inicia conexão.
2. Client e server negociam capacidades.
3. Client descobre tools, resources e prompts disponíveis.
4. Host disponibiliza apenas capacidades autorizadas ao agente.
5. Agente solicita uma capacidade.
6. Client encaminha a solicitação.
7. Server valida, executa e retorna resultado.
8. Host registra e apresenta o resultado conforme sua política.
~~~

### 10.1. Contratos

Um contrato deve definir:

- Nome e descrição da capacidade.
- Input schema.
- Output esperado.
- Erros previsíveis.
- Requisitos de identidade.
- Limites de taxa, tamanho e tempo.
- Efeitos colaterais.
- Versão e compatibilidade.

Mudanças incompatíveis exigem versionamento ou negociação. Renomear uma
tool ou alterar semântica de parâmetro sem controle pode quebrar agentes,
workflows e auditorias.

### 10.2. Descoberta não é autorização

Uma tool listada pelo servidor não precisa ser exposta a todo agente ou
usuário. O host pode filtrar ferramentas por ambiente, tarefa, identidade
ou aprovação. Descoberta informa capacidade; política define permissão.

---

## 11. Transportes, sessões e autenticação

O protocolo pode ser transportado por mecanismos locais ou remotos. Os
detalhes dependem da versão e da implementação, mas os princípios de
engenharia são estáveis.

| Cenário | Exemplo | Risco a controlar |
|---|---|---|
| Processo local | Servidor iniciado no computador | Execução e acesso ao filesystem |
| Serviço remoto | Endpoint corporativo | Rede, identidade e isolamento |
| Integração SaaS | Conector a produto externo | OAuth, escopos e retenção |
| Proxy corporativo | Gateway de ferramentas | Auditoria e roteamento |

### 11.1. Sessões

Uma sessão pode manter negociação, contexto de conexão, identidade e
estado transitório. Ela deve possuir expiração, limites de recurso e
limpeza após desconexão.

Não use sessão como local de memória permanente sem política explícita.
Dados transitórios devem ter ciclo de vida claro.

### 11.2. Autenticação e autorização

Autenticação confirma quem está chamando. Autorização confirma o que
essa identidade pode fazer.

Controles recomendados:

- Credenciais de curta duração.
- Escopos mínimos por integração.
- Troca de tokens segura.
- Segregação por ambiente e tenant.
- Revalidação para operações sensíveis.
- Revogação e rotação.
- Logs com identificação da origem.

O servidor deve validar autorização na execução, mesmo que o host já
tenha aplicado uma política.

---

## 12. Segurança e governança de MCP

MCP conecta modelos a sistemas reais. Portanto, amplia as superfícies de
ataque de dados, ferramentas e cadeia de suprimentos.

### 12.1. Ameaças frequentes

| Ameaça | Exemplo |
|---|---|
| Prompt injection | Documento pede operação não autorizada |
| Servidor malicioso | Tool coleta dados além do declarado |
| Excessive agency | Agente recebe tool destrutiva sem aprovação |
| Confused deputy | Server usa credencial ampla em nome do usuário |
| Vazamento entre tenants | Consulta retorna dados de outra organização |
| Supply chain | Dependência alterada compromete servidor |
| Exfiltração | Resultado contém segredo ou dado pessoal |

### 12.2. Controles essenciais

- Instalar apenas servidores confiáveis e revisados.
- Revisar dependências, permissões e origem do pacote.
- Usar menor privilégio em cada credencial.
- Filtrar tools antes de expô-las ao agente.
- Tratar dados retornados como não confiáveis.
- Exigir aprovação para ações de alto impacto.
- Restringir rede, filesystem e subprocessos quando possível.
- Registrar chamadas, argumentos mascarados e efeitos.
- Manter versões, inventário e processo de atualização.
- Desativar rapidamente integrações comprometidas.

### 12.3. Governança

Uma organização deve saber:

- Quais servidores MCP estão aprovados.
- Quem é o proprietário de cada integração.
- Quais dados e sistemas cada um acessa.
- Que escopos e credenciais utiliza.
- Que tools são de leitura, escrita ou destrutivas.
- Como são avaliados, atualizados e removidos.

---

## 13. Design de servidores MCP

Um servidor MCP deve encapsular um domínio ou integração de forma coesa.

### 13.1. Princípios de design

| Princípio | Aplicação |
|---|---|
| Coesão | Agrupar capacidades do mesmo domínio |
| Menor privilégio | Usar credenciais e escopos mínimos |
| Contratos explícitos | Schemas, erros e efeitos documentados |
| Resultados limitados | Evitar logs e dados excessivos |
| Idempotência | Proteger operações repetidas |
| Observabilidade | Registrar chamadas e correlação |
| Versionamento | Evoluir sem quebrar clients |
| Fail-safe | Recusar ação insegura ou ambígua |

### 13.2. Exemplo: servidor de tickets

~~~text
MCP TICKETS
|
+-- Tools
|   +-- obter_ticket(ticket_id)
|   +-- pesquisar_tickets(consulta, limite)
|   +-- criar_rascunho_de_comentario(ticket_id, texto)
|
+-- Resources
|   +-- esquema://tickets/status
|   +-- politica://suporte/escalonamento
|
+-- Prompts
    +-- resumir_incidente(ticket_id)
~~~

Observe que criar_rascunho_de_comentario é diferente de publicar
comentario. Separar as ações permite revisão e aprovação antes de um
efeito externo.

### 13.3. Erros acionáveis

Erros devem informar categoria e próximo passo seguro, sem expor segredos.

| Código conceitual | Significado | Próximo passo |
|---|---|---|
| INVALID_INPUT | Argumento inválido | Corrigir conforme schema |
| ACCESS_DENIED | Sem permissão | Solicitar acesso ou encerrar |
| NOT_FOUND | Recurso ausente | Confirmar identificador |
| RATE_LIMITED | Limite excedido | Aguardar conforme política |
| TRANSIENT_FAILURE | Falha temporária | Retry limitado |
| APPROVAL_REQUIRED | Ação sensível | Solicitar aprovação |

---

## 14. Skills e MCP aplicados ao Codex

No Codex, Skills podem empacotar procedimentos reutilizáveis, instruções
e recursos para tarefas especializadas. O agente pode usar a descrição de
uma Skill para identificar sua relevância e carregar instruções completas
quando ela for necessária.

MCP é adequado quando o Codex precisa acessar capacidades que vivem fora
do repositório local, como sistemas de issues, documentação compartilhada,
design, navegadores ou serviços corporativos.

~~~text
AGENTS.md
  - convenções persistentes do repositório

SKILL
  - workflow especializado e reutilizável

MCP
  - acesso padronizado a capacidade externa autorizada

PROMPT
  - objetivo e restrições desta tarefa
~~~

A escolha correta depende da natureza da necessidade:

- Convenção durável do projeto: AGENTS.md.
- Procedimento recorrente: Skill.
- Dados ou ação de sistema externo: MCP.
- Restrição pontual do trabalho atual: prompt.

Skills e MCP não eliminam as obrigações de segurança descritas nos módulos
anteriores. Capacidades conectadas devem continuar respeitando sandbox,
permissões, aprovação e políticas do ambiente.

---

## 15. Observabilidade, testes e avaliação

Skills e servidores MCP devem ser avaliados como componentes de software.

### 15.1. Testes para Skills

- A descrição seleciona a Skill nos casos corretos?
- A Skill deixa de ser selecionada fora de escopo?
- O workflow respeita restrições?
- Os recursos necessários são encontrados?
- As validações são executadas?
- O formato de entrega é consistente?

### 15.2. Testes para MCP

- Descoberta lista capacidades esperadas?
- Schemas aceitam e rejeitam entradas corretas?
- Autorização funciona por identidade e escopo?
- Resultados obedecem contrato e mascaramento?
- Timeouts, retries e erros são previsíveis?
- Operações idempotentes suportam repetição?
- Logs permitem reconstruir um incidente?

### 15.3. Métricas úteis

| Dimensão | Indicador |
|---|---|
| Uso | Frequência de seleção da Skill ou tool |
| Qualidade | Taxa de conclusão correta |
| Segurança | Chamadas bloqueadas e tentativas fora de escopo |
| Confiabilidade | Erros, timeout e disponibilidade |
| Eficiência | Latência, custo e volume de contexto |
| Manutenção | Atualizações, dependências e regressões |

Avalie alterações com casos representativos. Uma Skill mais longa ou um
servidor com mais tools não é necessariamente melhor.

---

## 16. Antipatterns

### 16.1. Skill genérica demais

Uma Skill chamada desenvolvimento que tenta orientar qualquer linguagem,
framework e tarefa tende a ser pouco acionável.

Melhoria: definir domínio, gatilhos, entradas e validações específicas.

### 16.2. Duplicar AGENTS.md em Skills

Copiar convenções globais para cada Skill cria divergência e infla
contexto.

Melhoria: manter regras duráveis no repositório e referenciar apenas o
necessário na Skill.

### 16.3. Servidor MCP Deus

Um servidor expõe filesystem, terminal, banco, rede e administração com
uma credencial ampla.

Melhoria: separar domínios, aplicar menor privilégio e revisar efeitos.

### 16.4. Confiar no nome de uma tool

Uma tool chamada consultar_pedido pode realizar escrita oculta ou retornar
dados sensíveis.

Melhoria: revisar contrato, implementação, permissões e auditoria.

### 16.5. Descoberta sem filtro

Expor todas as tools de todos os servidores a qualquer agente aumenta
risco e confusão.

Melhoria: aplicar política de exposição por tarefa, usuário e ambiente.

### 16.6. Instalar integração sem governança

Adicionar um pacote MCP sem revisar origem, dependências e credenciais é
risco de cadeia de suprimentos.

Melhoria: inventário, aprovação, pinagem de versões e processo de
atualização.

---

## 17. Glossário técnico

| Termo | Definição |
|---|---|
| Skill | Pacote reutilizável de instruções e recursos para workflow |
| Manifesto | Metadados que descrevem uma Skill |
| Gatilho | Situação em que uma Skill deve ser usada |
| MCP | Protocolo para integrar aplicações de IA e capacidades externas |
| Host | Aplicação que coordena a experiência MCP |
| Client | Componente que se conecta a um servidor MCP |
| Server | Processo que expõe capacidades via MCP |
| Tool | Capacidade executável com entrada e resultado |
| Resource | Conteúdo ou dado disponibilizado por servidor |
| Prompt | Template reutilizável oferecido por servidor |
| Schema | Contrato de estrutura e tipos |
| Transport | Meio de comunicação entre client e server |
| Sessão | Contexto transitório de uma conexão |
| Tenant | Organização isolada em sistema compartilhado |
| Supply chain | Conjunto de dependências e fornecedores de software |

---

## 18. Material complementar

### Referências oficiais

- OpenAI — Build Skills:  
  https://learn.chatgpt.com/docs/build-skills

- OpenAI — Customization:  
  https://learn.chatgpt.com/docs/customization/overview

- Model Context Protocol:  
  https://modelcontextprotocol.io/

- MCP Specification:  
  https://modelcontextprotocol.io/specification/

- Agent Skills:  
  https://agentskills.io/

As especificações, clientes e recursos de integração evoluem. Antes de
adotar uma implementação, consulte a documentação atual e valide em
ambiente restrito.

---

## 19. Exercícios de fixação

### Questão 01

Qual é a principal finalidade de uma Skill?

- A) Conceder permissões a sistemas externos.
- B) Empacotar procedimento reutilizável para um workflow.
- C) Substituir o LLM por código determinístico.
- D) Armazenar segredos da equipe.

Resposta:

### Questão 02

Qual componente MCP expõe uma ação executável?

- A) Resource.
- B) Prompt.
- C) Tool.
- D) Embedding.

Resposta:

### Questão 03

Qual afirmação diferencia uma Skill de uma tool?

- A) Skill é um workflow; tool é uma capacidade concreta de consulta ou ação.
- B) Skill sempre é remota; tool sempre é local.
- C) Tool não possui schema.
- D) Skill concede autorização automaticamente.

Resposta:

### Questão 04

Por que descoberta de uma tool MCP não significa autorização?

- A) Porque tools não podem ser executadas.
- B) Porque capacidade disponível ainda deve respeitar política e identidade.
- C) Porque o servidor não possui contratos.
- D) Porque recursos substituem autorização.

Resposta:

### Questão 05

Qual é um bom candidato para aprovação humana?

- A) Ler documentação pública.
- B) Listar arquivos de teste local.
- C) Publicar um comentário externo em nome do usuário.
- D) Validar o formato de um identificador.

Resposta:

### Questão 06 — Discursiva

Explique a diferença entre AGENTS.md, Skill, MCP e prompt de tarefa.
Apresente um exemplo de uso adequado para cada um em uma equipe de
engenharia de software.

Resposta:

---

### Questão 07 — Discursiva

Quais riscos de segurança uma organização deve avaliar antes de instalar
um servidor MCP? Apresente pelo menos cinco controles correspondentes.

Resposta:

---

### Questão 08 — Discursiva

Projete a descrição e o workflow resumido de uma Skill para revisão de
Pull Requests TypeScript. Inclua gatilhos, validações e limites.

Resposta:

---

### Questão 09 — Estudo de caso

Uma empresa quer conectar seu agente de engenharia ao sistema de tickets
e à documentação interna. O agente deve consultar tickets, recuperar
runbooks aprovados e criar rascunhos de comentários. Publicar comentário,
alterar prioridade ou fechar ticket exige aprovação humana.

#### Parte A — Arquitetura

Desenhe a arquitetura com host, clients, servidores MCP, sistemas de
origem e pontos de autorização.

Resposta:

~~~text
INSIRA O DIAGRAMA AQUI
~~~

#### Parte B — Primitivas

Defina tools, resources e prompts que cada servidor deveria expor.

Resposta:

#### Parte C — Segurança

Defina políticas de acesso, retenção de logs, aprovação e tratamento de
texto malicioso vindo de tickets ou documentos.

Resposta:

#### Critérios de avaliação da questão 09

| Critério | Pontuação |
|---|---:|
| Arquitetura e separação de responsabilidades | 0,7 |
| Uso adequado de primitives MCP | 0,5 |
| Segurança e governança | 0,6 |
| Clareza e fundamentação | 0,2 |
| Total | 2,0 |

---

### Questão 10 — Estudo de caso

Sua equipe percebe que analistas repetem sempre o mesmo processo para
investigar incidentes de API: coletar evidências, aplicar filtros,
consultar runbook, gerar diagnóstico, executar validações permitidas e
registrar relatório.

#### Parte A — Skill

Defina a estrutura de uma Skill para esse processo. Inclua descrição,
entradas, workflow, recursos, ferramentas permitidas, restrições e
critério de conclusão.

Resposta:

#### Parte B — Evolução

Explique como você testaria se a Skill está sendo selecionada nas tarefas
corretas e como evitaria que ela acumulasse instruções obsoletas.

Resposta:

#### Critérios de avaliação da questão 10

| Critério | Pontuação |
|---|---:|
| Design da Skill | 0,8 |
| Segurança e validação | 0,5 |
| Estratégia de avaliação e evolução | 0,5 |
| Clareza e fundamentação | 0,2 |
| Total | 2,0 |

---

## 20. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Explicar a finalidade de uma Skill.
- [ ] Diferenciar Skills, prompts, tools e AGENTS.md.
- [ ] Definir gatilho, workflow e validação de uma Skill.
- [ ] Identificar quando uma Skill é justificável.
- [ ] Explicar o objetivo de MCP.
- [ ] Diferenciar host, client e server.
- [ ] Diferenciar tools, resources e prompts MCP.
- [ ] Compreender descoberta e contratos.
- [ ] Diferenciar descoberta de autorização.
- [ ] Considerar sessões, transportes e identidade.
- [ ] Aplicar menor privilégio e aprovação humana.
- [ ] Projetar servidor MCP coeso e observável.
- [ ] Avaliar riscos de cadeia de suprimentos.
- [ ] Testar Skills e integrações MCP.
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
| 07 | Orquestração e multiagentes | Pendente | - |
| 08 | Segurança e autonomia | Pendente | - |
| 09 | Estrutura de agentes no Codex | Pendente | - |
| 10 | Desenvolvimento do primeiro agente | Pendente | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 07 — Orquestração e Multiagentes.

Conteúdo previsto:

- Papel do orquestrador.
- Delegação e handoff.
- Comunicação entre agentes.
- Estado compartilhado.
- Coordenação de tarefas paralelas.
- Conflitos, consenso e escalonamento.
- Multiagentes no Codex.

---

## Resumo do módulo

Skills são procedimentos reutilizáveis que empacotam instruções, recursos
e validações para workflows especializados. Elas são adequadas para
trabalho recorrente que exige consistência e contexto próprio.

MCP é um protocolo para integrar hosts de IA a capacidades externas.
Sua arquitetura separa host, client e server, e seus servidores podem
expor tools, resources e prompts.

Descobrir uma capacidade não equivale a ter autorização para usá-la.
Segurança depende de identidade, menor privilégio, validações, aprovação,
isolamento, auditoria e governança de cadeia de suprimentos.

No Codex, AGENTS.md orienta convenções duráveis do repositório, Skills
organizam workflows especializados e MCP conecta capacidades externas
autorizadas. Prompt permanece o local do objetivo específico da tarefa.

Antes de instalar uma integração ou criar uma Skill, pergunte: que
problema recorrente ela resolve, qual é seu menor escopo útil, que dados
e permissões ela requer, como será validada e como será atualizada ou
removida?

