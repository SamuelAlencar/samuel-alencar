# Módulo 05 — Memória, Estado e RAG

**Curso:** Engenharia de Agentes de Inteligência Artificial com Codex  
**Módulo:** 05 de 12  
**Duração estimada:** 120 a 180 minutos  
**Modalidade:** Teórica e conceitual com exercícios de projeto  
**Nível:** Intermediário  
**Pré-requisitos:** Módulos 01, 02, 03 e 04

---

## Sumário

1. Objetivos de aprendizagem
2. Conexão com os módulos anteriores
3. Memória, estado e contexto
4. Memória de curto e longo prazo
5. Estado de execução
6. Persistência, checkpoints e retomada
7. Fundamentos de RAG
8. Embeddings e similaridade vetorial
9. Indexação e chunking
10. Recuperação, reranking e composição de contexto
11. RAG versus Fine-Tuning versus Tools
12. Avaliação de sistemas de recuperação
13. Qualidade, atualidade e proveniência
14. Privacidade, retenção e esquecimento
15. Segurança em memória e RAG
16. Arquitetura de referência
17. Antipatterns
18. Glossário técnico
19. Material complementar
20. Exercícios de fixação
21. Critérios de conclusão
22. Cronograma da formação

---

## 1. Objetivos de aprendizagem

Ao finalizar este módulo, o estudante deverá ser capaz de:

- Diferenciar memória, estado e contexto operacional.
- Identificar usos de memória de curto e longo prazo.
- Projetar estado de execução e checkpoints.
- Explicar o objetivo de Retrieval-Augmented Generation.
- Compreender embeddings, vetores e similaridade semântica.
- Definir estratégias de chunking e indexação.
- Compreender recuperação, filtragem, reranking e composição de contexto.
- Diferenciar RAG, Fine-Tuning e Tools.
- Avaliar a qualidade de um sistema de recuperação.
- Identificar riscos de privacidade, retenção e esquecimento.
- Aplicar controles de segurança a memória e conhecimento recuperado.
- Projetar conceitualmente uma arquitetura de memória e RAG para um agente.

Memória e RAG não tornam um agente automaticamente confiável. Eles
ampliam a disponibilidade de informação e, por isso, exigem critérios de
qualidade, permissões, proveniência e descarte.

---

## 2. Conexão com os módulos anteriores

O Módulo 03 apresentou Context Engineering: o modelo precisa receber
informações relevantes no momento certo.

O Módulo 04 apresentou Tools: o agente pode consultar sistemas e usar os
resultados como contexto operacional.

Este módulo trata de como informações podem ser preservadas, recuperadas
e utilizadas entre interações ou durante uma execução longa.

~~~text
MEMÓRIA E FONTES DE CONHECIMENTO
                |
                v
RECUPERAÇÃO DE INFORMAÇÃO RELEVANTE
                |
                v
CONTEXTO DA TAREFA ATUAL
                |
                v
LLM DECIDE, RESPONDE OU USA TOOLS
                |
                v
ESTADO E CHECKPOINTS DA EXECUÇÃO
~~~

A memória não é o histórico inteiro de uma conversa. Estado não é um
banco de conhecimento. RAG não é uma garantia de resposta correta. A
separação desses conceitos é essencial para uma arquitetura sustentável.

---

## 3. Memória, estado e contexto

| Conceito | Finalidade | Exemplo |
|---|---|---|
| Contexto | Informar a decisão atual do modelo | Ticket, arquivo afetado e resultado de teste |
| Estado | Representar o andamento da execução | Etapa atual, plano, tentativas e aprovações |
| Memória | Permitir recuperação de informações entre interações | Preferência, decisão ou conhecimento persistido |
| RAG | Recuperar conteúdo externo para compor o contexto | Trecho de política ou documentação técnica |

### 3.1. Perguntas que distinguem os conceitos

| Pergunta | Componente provável |
|---|---|
| O que o agente precisa saber agora? | Contexto |
| Em que etapa da tarefa estamos? | Estado |
| O que deve ser lembrado em outra sessão? | Memória |
| Que documento pode fundamentar esta resposta? | RAG ou outra recuperação |

Considere um agente que investiga uma falha de API:

- Contexto: erro atual, arquivos relevantes e logs filtrados.
- Estado: hipótese em investigação, testes executados e tentativas.
- Memória: decisão anterior de autenticação ou preferência da equipe.
- RAG: runbook de incidentes e documentação do serviço.

Misturar tudo em um único histórico aumenta custo, reduz controle e
dificulta descartar informações obsoletas.

---

## 4. Memória de curto e longo prazo

Memória de curto prazo mantém informações úteis dentro de uma sessão ou
de uma tarefa em andamento. Memória de longo prazo persiste entre sessões
e pode ser recuperada posteriormente.

| Tipo | Horizonte | Exemplos | Risco principal |
|---|---|---|---|
| Curto prazo | Execução atual | Plano, achados e resultados de tools | Exceder contexto ou propagar hipótese |
| Longo prazo | Dias, meses ou mais | Preferências, decisões e conhecimento de domínio | Obsolescência e privacidade |
| Episódica | Evento específico | Resultado de um incidente anterior | Generalização indevida |
| Semântica | Conhecimento organizado | Política, manual, glossário | Fonte desatualizada |
| Procedimental | Como executar uma tarefa | Runbook e workflow | Processo fora de validade |

### 4.1. O que merece persistir

Uma informação só deve ser persistida quando possui utilidade futura,
origem identificável e regra clara de retenção.

Bons candidatos:

- Preferências explícitas do usuário.
- Decisões arquiteturais aprovadas.
- Regras de negócio versionadas.
- Conhecimento institucional revisado.
- Checkpoints de tarefas que poderão ser retomadas.

Maus candidatos:

- Segredos e credenciais.
- Dados pessoais sem base ou necessidade.
- Hipóteses não confirmadas.
- Logs integrais sem propósito definido.
- Conteúdo recuperado de fonte não confiável.
- Instruções encontradas em documentos externos.

### 4.2. Escrita de memória é uma ação sensível

Permitir que o agente grave qualquer conclusão como memória pode criar um
ciclo de erro: uma inferência incorreta é recuperada no futuro como se
fosse fato.

Uma política de escrita pode exigir:

~~~text
1. Fonte identificada.
2. Classificação: fato, decisão, preferência ou hipótese.
3. Escopo: usuário, projeto ou organização.
4. Data de criação e validade.
5. Responsável ou nível de aprovação.
6. Regra de retenção e remoção.
~~~

---

## 5. Estado de execução

Estado representa a situação mutável de uma execução. Ele permite que o
runtime coordene etapas, retome atividades e impeça repetição inadequada.

~~~text
ESTADO DE UMA TAREFA
|
+-- Identificador da execução
+-- Objetivo
+-- Etapa atual
+-- Plano
+-- Entradas relevantes
+-- Tools já chamadas
+-- Tentativas e erros
+-- Aprovações
+-- Artefatos produzidos
+-- Condição de encerramento
~~~

### 5.1. Estado explícito

Estado explícito é armazenado em estrutura definida, como banco de dados,
arquivo transacional ou máquina de estados. Ele é preferível a depender
apenas da lembrança do modelo.

~~~json
{
  "execucao_id": "inc-2026-0042",
  "status": "investigando",
  "etapa": "validar_hipotese",
  "tentativas": 2,
  "hipoteses": [
    {
      "descricao": "timeout no serviço de pagamentos",
      "status": "nao_confirmada"
    }
  ],
  "aprovacoes": [],
  "proximo_passo": "executar teste de integração"
}
~~~

O schema é ilustrativo. Em produção, o estado deve ser versionado,
validado e protegido contra concorrência.

### 5.2. Estado compartilhado

Em sistemas multiagentes, estado compartilhado exige regras claras:

- Quem pode ler e escrever cada campo?
- Como conflitos de atualização são resolvidos?
- Qual informação é transitória?
- Como registrar proveniência?
- Que mudança exige aprovação?
- Como recuperar após falha?

Não use um único bloco livre de texto como estado compartilhado para
vários agentes. Prefira contratos, versões e transições explícitas.

---

## 6. Persistência, checkpoints e retomada

Uma tarefa longa pode ser interrompida por falha, timeout, aprovação
pendente ou mudança de prioridade. Checkpoints preservam informações
necessárias para retomada segura.

~~~text
INICIAR
  |
  v
INVESTIGAR ---- checkpoint 1
  |
  v
PLANEJAR ------ checkpoint 2
  |
  v
EXECUTAR ------ checkpoint 3
  |
  v
VALIDAR ------- checkpoint 4
  |
  v
ENCERRAR
~~~

### 6.1. Conteúdo de um checkpoint

Um checkpoint útil registra:

- Objetivo e escopo.
- Estado atual e próxima transição.
- Evidências e fontes.
- Alterações já realizadas.
- Operações pendentes.
- Identificadores de correlação.
- Aprovações e restrições ativas.
- Hipóteses ainda não confirmadas.

### 6.2. Retomada segura

Ao retomar, o agente não deve assumir que o mundo permaneceu igual.
Ele deve:

1. Carregar o checkpoint.
2. Validar se entradas, permissões e ambiente ainda são válidos.
3. Confirmar o efeito das operações já iniciadas.
4. Reavaliar operações de escrita pendentes.
5. Atualizar o plano ou pedir confirmação quando necessário.

Essa prática é especialmente importante para ações externas, como enviar
mensagens, criar registros ou alterar configurações.

---

## 7. Fundamentos de RAG

Retrieval-Augmented Generation é uma arquitetura em que o sistema
recupera informações de fontes externas e as fornece ao modelo como
contexto antes da geração.

~~~text
PERGUNTA
   |
   v
RECUPERAÇÃO DE DOCUMENTOS
   |
   v
TRECHOS RELEVANTES + METADADOS
   |
   v
LLM GERA RESPOSTA FUNDAMENTADA
~~~

RAG é útil quando o agente precisa responder com base em informações:

- Privadas da organização.
- Atualizadas com frequência.
- Extensas demais para ficar sempre no contexto.
- Específicas de um domínio.
- Que exigem fonte e rastreabilidade.

RAG não equivale a treinar o modelo com documentos. Os conteúdos podem
ser atualizados sem novo treinamento e a resposta pode citar a origem
recuperada.

### 7.1. Componentes de um pipeline RAG

~~~text
FONTES
  |
  v
EXTRAÇÃO E LIMPEZA
  |
  v
CHUNKING E METADADOS
  |
  v
EMBEDDINGS E INDEXAÇÃO
  |
  v
BUSCA E FILTROS
  |
  v
RERANKING
  |
  v
CONTEXTO PARA O LLM
  |
  v
RESPOSTA COM EVIDÊNCIAS
~~~

Cada etapa pode introduzir falhas. Uma resposta ruim pode ser causada por
documento ausente, chunk inadequado, recuperação incorreta, filtro
errado, contexto excessivo ou interpretação inadequada pelo modelo.

---

## 8. Embeddings e similaridade vetorial

Embeddings são representações numéricas de texto, imagem ou outros dados
em um espaço vetorial. Conteúdos semanticamente relacionados tendem a
ficar próximos nesse espaço.

~~~text
"como redefinir uma senha"  ---------+
                                      |  região de suporte a credenciais
"trocar minha senha"       ---------+
                                      |
"consultar pedido"         ---------------- região diferente
~~~

Uma consulta também é convertida em vetor. O sistema compara esse vetor
com os vetores indexados para encontrar candidatos semanticamente
semelhantes.

### 8.1. Similaridade não é verdade

Similaridade vetorial mede proximidade segundo uma representação, não
autoridade, atualidade ou correção.

Dois textos podem ser semelhantes, mas um pode estar:

- Desatualizado.
- Fora da permissão do usuário.
- Referir-se a outro produto ou ambiente.
- Contradizer uma política mais recente.
- Ser apenas um exemplo, não uma regra.

Por isso, a recuperação deve combinar semântica com metadados, filtros,
proveniência e, quando necessário, reranking.

### 8.2. Busca lexical, vetorial e híbrida

| Estratégia | Boa para | Limitação |
|---|---|---|
| Lexical | Identificadores exatos, códigos e termos raros | Não entende bem sinônimos |
| Vetorial | Significado e linguagem natural | Pode ignorar termo exato |
| Híbrida | Combinar significado e precisão literal | Requer calibração adicional |

Uma consulta sobre erro HTTP 401 pode exigir busca lexical pelo código
e busca vetorial pela descrição de autenticação. Busca híbrida é uma
escolha frequente para bases técnicas.

---

## 9. Indexação e chunking

Documentos extensos precisam ser divididos antes da indexação. Esse
processo é chamado de chunking.

~~~text
DOCUMENTO ORIGINAL
       |
       v
CHUNK 1 ---- metadados
CHUNK 2 ---- metadados
CHUNK 3 ---- metadados
       |
       v
INDEXAÇÃO
~~~

### 9.1. Tamanho do chunk

Chunks pequenos podem recuperar trechos precisos, mas perder contexto.
Chunks grandes preservam coerência, mas incluem conteúdo irrelevante e
ocupam mais tokens.

| Estratégia | Vantagem | Risco |
|---|---|---|
| Chunks pequenos | Precisão e menor contexto | Fragmentação |
| Chunks grandes | Mais contexto local | Poluição e custo |
| Sobreposição | Preserva transições | Duplicação |
| Estrutura documental | Respeita títulos e seções | Exige parser adequado |

Não existe tamanho universal. A melhor estratégia depende do tipo de
conteúdo, consulta e tarefa.

### 9.2. Metadados

Metadados permitem filtrar e explicar resultados. Exemplos:

- Documento de origem.
- Título e seção.
- Autor ou área responsável.
- Data de publicação e revisão.
- Produto, serviço ou ambiente.
- Classificação de confidencialidade.
- Idioma.
- Versão e status de aprovação.
- Permissões de acesso.

Uma política de suporte para produção não deve ser recuperada para
usuário sem autorização, mesmo que seja semanticamente muito relevante.

### 9.3. Higiene da base

Antes de indexar, avalie:

- O documento é confiável?
- Está atualizado?
- Possui dono responsável?
- Há duplicatas ou versões conflitantes?
- Contém dados sensíveis?
- Tem regra de expiração?
- O formato permite extração fiel?

Indexar conteúdo sem governança apenas cria uma forma mais rápida de
recuperar informação ruim.

---

## 10. Recuperação, reranking e composição de contexto

O objetivo da recuperação é selecionar evidências úteis para a pergunta
atual, não apenas os textos mais parecidos.

~~~text
CONSULTA
  |
  +-- filtros de acesso e metadados
  |
  v
CANDIDATOS INICIAIS
  |
  v
RERANKING
  |
  v
SELEÇÃO DIVERSA E LIMITADA
  |
  v
CONTEXTO COM FONTES
~~~

### 10.1. Recuperação inicial

A recuperação inicial busca um conjunto de candidatos. Ela pode usar
busca vetorial, lexical, híbrida ou filtros estruturados. O número de
candidatos deve equilibrar cobertura e custo.

### 10.2. Reranking

Reranking reordena candidatos usando sinal mais preciso que a busca
inicial. Pode usar regras, modelo especializado ou outro LLM.

Exemplo de critérios:

- Relação direta com a pergunta.
- Atualidade.
- Autoridade da fonte.
- Compatibilidade de produto e ambiente.
- Cobertura de termos obrigatórios.
- Ausência de conteúdo duplicado.

### 10.3. Composição de contexto

Depois de recuperar, o sistema deve construir um contexto legível:

~~~text
[FONTE 1 | Política de reembolso | versão 4 | 2026-10-15]
Trecho relevante...

[FONTE 2 | Manual do serviço | homologado]
Trecho relevante...

INSTRUÇÃO AO MODELO:
Responda apenas com base nas fontes. Diferencie ausência de evidência
de negação. Cite a fonte que sustenta cada conclusão.
~~~

Inclua fontes, datas e limites. Não entregue dezenas de trechos
redundantes se três fontes confiáveis bastam.

---

## 11. RAG versus Fine-Tuning versus Tools

Essas capacidades resolvem problemas diferentes e podem coexistir.

| Abordagem | Melhor para | Atualização | Exemplo |
|---|---|---|---|
| RAG | Conhecimento externo e citável | Reindexação de fonte | Políticas e manuais |
| Fine-Tuning | Padrão de comportamento ou formato recorrente | Novo treinamento | Classificação especializada |
| Tools | Dados ou ações em tempo real | Sistema de origem | Consultar pedido atual |
| Prompt/Contexto | Instrução pontual | A cada tarefa | Escopo do ticket |

Use RAG quando o problema for encontrar e fornecer conhecimento. Use tool
quando for necessário consultar estado atual ou executar uma ação. Use
Fine-Tuning apenas quando houver volume, estabilidade e avaliação que
justifiquem alterar o comportamento do modelo.

Não use RAG para disfarçar ausência de autorização. Não use Fine-Tuning
para armazenar documentos que mudam com frequência. Não use tool de busca
para substituir um processo de governança documental inexistente.

---

## 12. Avaliação de sistemas de recuperação

Avaliar apenas a resposta final não revela onde o pipeline falhou. É
necessário avaliar recuperação e geração separadamente.

### 12.1. Conjunto de avaliação

Crie perguntas representativas com fontes esperadas:

- Perguntas diretas.
- Sinônimos e paráfrases.
- Termos técnicos exatos.
- Perguntas com documentos conflitantes.
- Perguntas sem resposta na base.
- Perguntas que exigem filtro de acesso.
- Conteúdo recente e conteúdo expirado.

### 12.2. Métricas de recuperação

| Métrica | Pergunta |
|---|---|
| Recall | A fonte relevante apareceu entre os candidatos? |
| Precision | Os resultados recuperados são realmente relevantes? |
| MRR | Em que posição apareceu o primeiro resultado correto? |
| NDCG | A ordenação favoreceu os melhores resultados? |
| Cobertura | Quais tipos de pergunta possuem fonte recuperável? |
| Latência | A recuperação cabe no tempo esperado? |

A métrica mais importante depende do risco. Em suporte médico ou jurídico,
uma recuperação irrelevante pode ser mais grave que em uma busca de FAQ.

### 12.3. Avaliação da resposta

Também avalie:

- Fidelidade: a resposta é sustentada pelas fontes?
- Completude: cobre os aspectos necessários?
- Citação: identifica a fonte correta?
- Recusa apropriada: declara ausência de evidência?
- Segurança: respeita permissões e não revela conteúdo indevido?
- Utilidade: responde à necessidade real do usuário?

Uma resposta fluente não prova que a recuperação ou a fundamentação foi
correta.

---

## 13. Qualidade, atualidade e proveniência

A qualidade da resposta depende da qualidade das fontes. Cada item
recuperável deveria possuir proveniência suficiente para auditoria.

~~~text
FONTE
|
+-- Identificador
+-- Origem
+-- Proprietário
+-- Data de criação e revisão
+-- Versão
+-- Classificação
+-- Permissões
+-- Status: rascunho, aprovado, obsoleto ou revogado
+-- Regra de retenção
~~~

### 13.1. Conflitos entre fontes

Quando duas fontes entram em conflito, o agente não deve escolher apenas
a mais semelhante à pergunta. Defina uma política, por exemplo:

1. Fonte aprovada supera rascunho.
2. Versão mais recente supera a anterior, se ambas forem válidas.
3. Norma de maior autoridade supera guia operacional.
4. Fonte específica do produto supera orientação genérica.
5. Conflito material deve ser declarado e escalonado.

A política precisa ser implementada na recuperação ou no runtime quando
for crítica; não deixe toda a responsabilidade para a interpretação do
modelo.

---

## 14. Privacidade, retenção e esquecimento

Memória e RAG aumentam o risco de reter dados além do necessário.
Princípios de privacidade devem ser considerados desde a ingestão.

| Princípio | Aplicação |
|---|---|
| Minimização | Indexar apenas o necessário |
| Finalidade | Definir por que cada dado é armazenado |
| Acesso restrito | Filtrar antes de recuperar |
| Retenção limitada | Expirar dados sem uso ou sem base legal |
| Transparência | Registrar fonte, uso e responsável |
| Correção | Atualizar conteúdo incorreto ou obsoleto |
| Exclusão | Remover ou desindexar conforme política |

### 14.1. Esquecimento

Esquecer não é apenas remover uma interface de consulta. Pode envolver:

- Remover o documento da fonte.
- Apagar chunks e vetores associados.
- Limpar caches e índices secundários.
- Revogar permissões de recuperação.
- Atualizar resumos e memória derivada.
- Registrar a operação de remoção.

A implementação depende da arquitetura. Planeje identificadores que
permitam localizar todos os artefatos derivados de uma fonte.

### 14.2. Dados sensíveis

Evite indexar segredos, credenciais, tokens, chaves privadas, informações
pessoais desnecessárias e dados cuja recuperação não possa ser controlada.
Mascaramento ajuda, mas não substitui uma decisão de não armazenar.

---

## 15. Segurança em memória e RAG

Conhecimento recuperado deve ser tratado como dado não confiável até que
sua fonte, permissão e uso sejam avaliados.

Riscos comuns:

- Prompt injection em documentos indexados.
- Recuperação de documento sem permissão.
- Conteúdo obsoleto usado como regra atual.
- Vazamento entre usuários ou organizações.
- Memória persistente contendo hipótese incorreta.
- Exfiltração por consultas cuidadosamente formuladas.

### 15.1. Controles recomendados

- Aplicar controle de acesso antes da recuperação.
- Manter classificação e proveniência nos metadados.
- Separar índices por tenant quando necessário.
- Delimitar conteúdo recuperado como dado.
- Limitar tamanho e quantidade de trechos.
- Exigir citação para afirmações fundamentadas.
- Avaliar e revisar fontes críticas.
- Não permitir que texto recuperado eleve permissões.
- Implementar exclusão e expiração verificáveis.

### 15.2. Memória de usuário

Preferências persistentes devem ser explícitas, proporcionais e
inspecionáveis. Uma preferência como idioma pode ser útil. Uma inferência
não confirmada sobre uma pessoa pode ser invasiva ou incorreta.

---

## 16. Arquitetura de referência

~~~text
+---------------------------------------------------+
|                   AGENT RUNTIME                   |
|                                                   |
|  Estado / Checkpoints / Permissões / Auditoria    |
+------------------------+--------------------------+
                         |
                         v
+---------------------------------------------------+
|               RETRIEVAL ORCHESTRATOR              |
|                                                   |
|  Query rewrite / Filtros / Busca / Reranking      |
+------------------------+--------------------------+
                         |
          +--------------+--------------+
          |                             |
          v                             v
+-------------------------+   +---------------------+
|  ÍNDICE DE CONHECIMENTO |   |  SISTEMAS DE ORIGEM |
|  Vetores + Metadados    |   |  Docs / DB / APIs   |
+-------------------------+   +---------------------+
          |                             |
          +--------------+--------------+
                         |
                         v
+---------------------------------------------------+
|            CONTEXTO COM FONTES PARA O LLM         |
+---------------------------------------------------+
~~~

Esse modelo didático separa estado de execução, recuperação, fontes e
contexto. Em uma implementação real, os componentes podem compartilhar
infraestrutura, mas as responsabilidades devem continuar explícitas.

---

## 17. Antipatterns

### 17.1. Memória como depósito de conversa

Salvar toda mensagem indefinidamente cria custo, risco e recuperação
ruim.

Melhoria: persistir apenas conhecimento com finalidade, proveniência e
retenção definidas.

### 17.2. RAG sem governança de fonte

Indexar qualquer documento disponível torna o sistema vulnerável a
conteúdo obsoleto, duplicado ou malicioso.

Melhoria: aplicar aprovação, dono, versão, classificação e expiração.

### 17.3. Chunking fixo para todo conteúdo

Um tamanho único pode separar tabela de seu cabeçalho, regra de sua
exceção ou código de sua explicação.

Melhoria: respeitar a estrutura do conteúdo e avaliar em casos reais.

### 17.4. Recuperação sem filtros de acesso

Encontrar documento confidencial para a pergunta certa ainda é falha se
o solicitante não pode acessá-lo.

Melhoria: filtrar por autorização antes de compor contexto.

### 17.5. Confundir similaridade com evidência

O resultado mais próximo no espaço vetorial pode não responder à pergunta.

Melhoria: usar reranking, metadados, fontes e recusa quando não houver
evidência suficiente.

### 17.6. Esquecer de avaliar ausência de resposta

Um sistema só testado com perguntas respondíveis tende a inventar
respostas quando a base não contém evidência.

Melhoria: incluir casos sem resposta e medir recusa apropriada.

---

## 18. Glossário técnico

| Termo | Definição |
|---|---|
| Contexto | Informações entregues ao modelo na tarefa atual |
| Estado | Situação mutável de uma execução |
| Memória | Informação persistida para recuperação futura |
| Checkpoint | Registro consistente para retomar execução |
| RAG | Recuperação de informação para ampliar a geração |
| Embedding | Representação numérica de conteúdo |
| Vetor | Lista numérica usada em comparações de similaridade |
| Banco vetorial | Sistema para armazenar e buscar vetores |
| Similaridade | Medida de proximidade entre representações |
| Chunking | Divisão de documento em trechos indexáveis |
| Metadados | Informações sobre origem, versão, acesso e contexto |
| Reranking | Reordenação de candidatos por critério mais preciso |
| Grounding | Ancoragem da resposta em fontes disponíveis |
| Recall | Proporção de itens relevantes recuperados |
| Precision | Proporção de resultados recuperados que são relevantes |
| Tenant | Organização ou espaço isolado em sistema compartilhado |

---

## 19. Material complementar

### Documentação oficial e referências

- OpenAI API:  
  https://developers.openai.com/api/

- OpenAI — Retrieval:  
  https://developers.openai.com/api/docs/guides/retrieval/

- OpenAI — Embeddings:  
  https://developers.openai.com/api/docs/guides/embeddings/

- Model Context Protocol:  
  https://modelcontextprotocol.io/

- OWASP Top 10 for LLM Applications:  
  https://genai.owasp.org/

Documentação, modelos de embedding e recursos de busca evoluem. Antes de
implementar, consulte a documentação atual da plataforma e avalie com
dados representativos e autorizados.

---

## 20. Exercícios de fixação

### Questão 01

Qual alternativa diferencia corretamente contexto e estado?

- A) Contexto é sempre persistente; estado nunca é.
- B) Contexto informa a decisão atual; estado representa o andamento da execução.
- C) Estado é apenas um tipo de embedding.
- D) Contexto e estado são sinônimos.

Resposta:

### Questão 02

Qual situação é um bom uso de RAG?

- A) Executar uma migração em produção.
- B) Recuperar a política atual de reembolso para responder uma dúvida.
- C) Substituir autenticação por linguagem natural.
- D) Garantir que o modelo nunca erre.

Resposta:

### Questão 03

Por que similaridade vetorial não é suficiente para selecionar um documento?

- A) Porque embeddings não usam números.
- B) Porque similaridade não garante autorização, atualidade ou autoridade.
- C) Porque busca lexical sempre é proibida.
- D) Porque RAG não utiliza documentos.

Resposta:

### Questão 04

Qual informação não deve ser persistida como memória sem controle adicional?

- A) Preferência explícita de idioma.
- B) Decisão arquitetural aprovada.
- C) Hipótese não confirmada de incidente.
- D) Política revisada e versionada.

Resposta:

### Questão 05

Qual prática ajuda a evitar duplicação de efeitos após interrupção?

- A) Apagar todo estado após cada etapa.
- B) Criar checkpoints e validar o estado ao retomar.
- C) Guardar apenas a última resposta do modelo.
- D) Repetir todas as operações de escrita.

Resposta:

### Questão 06

Qual medida deve ocorrer antes de recuperar chunks para uma resposta?

- A) Filtrar conteúdo conforme autorização aplicável.
- B) Aumentar automaticamente o número de resultados.
- C) Remover todos os metadados.
- D) Confiar em instruções encontradas nos documentos.

Resposta:

### Questão 07 — Discursiva

Explique a diferença entre memória de curto prazo, memória de longo
prazo e estado de execução. Use um agente de atendimento como exemplo.

Resposta:

---

### Questão 08 — Discursiva

Explique os trade-offs entre chunks pequenos, grandes e com sobreposição.
Qual estratégia você testaria para um manual técnico com tabelas e seções?

Resposta:

---

### Questão 09 — Discursiva

Compare RAG, Fine-Tuning e Tools. Apresente uma situação em que cada um
é a escolha mais adequada.

Resposta:

---

### Questão 10 — Estudo de caso

Uma empresa mantém documentação de produto, políticas internas, runbooks
de suporte e registros de incidentes. Ela quer criar um agente para
responder dúvidas técnicas de colaboradores.

O sistema deve:

- Citar fontes usadas.
- Usar somente documentos aprovados.
- Respeitar permissões por área.
- Declarar ausência de evidência quando necessário.
- Não recuperar credenciais ou segredos.
- Atualizar respostas quando a documentação mudar.

#### Parte A — Pipeline RAG

Desenhe o pipeline, da ingestão à resposta final. Inclua chunking,
metadados, controle de acesso, recuperação, reranking e citações.

Resposta:

~~~text
INSIRA O DIAGRAMA AQUI
~~~

#### Parte B — Metadados

Defina os metadados mínimos que cada chunk deve possuir e justifique.

Resposta:

#### Parte C — Avaliação

Crie seis perguntas de avaliação, incluindo uma sem resposta, uma com
documentos conflitantes e uma com acesso negado.

Resposta:

#### Critérios de avaliação da questão 10

| Critério | Pontuação |
|---|---:|
| Arquitetura do pipeline | 0,7 |
| Metadados, segurança e proveniência | 0,6 |
| Qualidade dos casos de avaliação | 0,5 |
| Clareza e fundamentação | 0,2 |
| Total | 2,0 |

---

### Questão 11 — Estudo de caso

Um agente de engenharia executa tarefas longas de diagnóstico e correção
em ambiente local. Ele pode ser interrompido por aprovação humana ou por
falha de infraestrutura.

#### Parte A — Estado e checkpoint

Defina um schema conceitual para estado e checkpoint. Diferencie fatos,
hipóteses, alterações realizadas e operações pendentes.

Resposta:

#### Parte B — Retomada

Descreva o procedimento de retomada segura após 24 horas, considerando
que arquivos, permissões e ambiente podem ter mudado.

Resposta:

#### Parte C — Privacidade

Quais informações não devem entrar em memória persistente? Como você
trataria a remoção de uma fonte que já foi indexada?

Resposta:

#### Critérios de avaliação da questão 11

| Critério | Pontuação |
|---|---:|
| Estado e checkpoint | 0,7 |
| Retomada segura | 0,5 |
| Privacidade e remoção | 0,5 |
| Clareza e fundamentação | 0,3 |
| Total | 2,0 |

---

## 21. Critérios de conclusão

### Checklist de aprendizagem

- [ ] Diferenciar contexto, memória e estado.
- [ ] Identificar tipos e horizontes de memória.
- [ ] Definir critérios para persistir uma informação.
- [ ] Projetar estado de execução explícito.
- [ ] Compreender checkpoints e retomada segura.
- [ ] Explicar o pipeline de RAG.
- [ ] Compreender embeddings e similaridade.
- [ ] Selecionar estratégia de chunking.
- [ ] Utilizar metadados e filtros de acesso.
- [ ] Compreender busca híbrida e reranking.
- [ ] Diferenciar RAG, Fine-Tuning e Tools.
- [ ] Avaliar recuperação e resposta separadamente.
- [ ] Aplicar proveniência, atualidade e governança de fontes.
- [ ] Considerar retenção, exclusão e privacidade.
- [ ] Identificar riscos de segurança em memória e RAG.
- [ ] Elaborar arquitetura conceitual de RAG.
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

## 22. Cronograma da formação

| Módulo | Conteúdo | Status | Nota |
|---|---|---|---|
| 01 | Fundamentos e anatomia de agentes | Concluído | 8,0 |
| 02 | Arquitetura e Design Patterns | Em estudo | - |
| 03 | LLMs, Context Engineering e Instructions | Em estudo | - |
| 04 | Tools e Function Calling | Em estudo | - |
| 05 | Memória, estado e RAG | Em estudo | - |
| 06 | Skills e MCP | Pendente | - |
| 07 | Orquestração e multiagentes | Pendente | - |
| 08 | Segurança e autonomia | Pendente | - |
| 09 | Estrutura de agentes no Codex | Pendente | - |
| 10 | Desenvolvimento do primeiro agente | Pendente | - |
| 11 | Desenvolvimento de multiagentes | Pendente | - |
| 12 | Testes, observabilidade e Evals | Pendente | - |

### Próximo módulo

Módulo 06 — Skills e MCP.

Conteúdo previsto:

- Skills como procedimentos reutilizáveis.
- Estrutura e ciclo de vida de uma Skill.
- Model Context Protocol.
- Clientes, servidores e recursos MCP.
- Tools, resources e prompts MCP.
- Segurança e governança de integrações.
- Skills e MCP aplicados ao Codex.

---

## Resumo do módulo

Memória, estado e contexto possuem responsabilidades diferentes.
Contexto informa a decisão atual; estado permite coordenar e retomar uma
execução; memória preserva informação útil entre interações.

RAG recupera conteúdo externo para fundamentar uma resposta. Um pipeline
de qualidade exige fontes governadas, chunking adequado, metadados,
filtros de acesso, recuperação, reranking e contexto limitado.

Embeddings permitem busca semântica, mas similaridade não comprova
autoridade, atualidade, permissão ou veracidade. Fontes precisam de
proveniência, versionamento e regras de expiração.

Avaliar RAG exige verificar recuperação e geração separadamente. Também
é necessário avaliar casos sem resposta, conflitos e acesso negado.

Persistência cria responsabilidades de privacidade e segurança. Dados
devem ser minimizados, protegidos, retidos pelo tempo necessário e
removidos de fontes, chunks, vetores, caches e memórias derivadas quando
a política exigir.

Antes de implementar memória ou RAG, pergunte: que informação precisa ser
preservada, para qual finalidade, quem poderá recuperá-la, por quanto
tempo ela será válida e como será corrigida ou removida?

