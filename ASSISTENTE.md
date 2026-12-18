# Assistente do Samuel

## Executar

Use Node 22.18+ ou 24, instale as dependências com `npm ci` e execute `npm run dev`. A primeira compilação inventaria a pasta `docs` e cria o índice em `.assistant/index.json`. O modo local funciona sem conta, banco remoto ou chave de IA. Para um teste manual, clique no robô, pergunte “Quem é o Samuel?” e continue com “Conte mais”. Escape minimiza a janela e “Nova conversa” limpa o contexto.

## Fluxo dos dados

O canvas informa as coordenadas do personagem a um botão acessível. O clique carrega o chat sob demanda. O histórico fica na memória da aba. A API recebe uma pergunta e até dez referências de contexto assinadas e vinculadas ao cookie de sessão. A busca combina correspondência textual, vocabulário profissional normalizado, sinônimos, intenção e tolerância a pequenos erros. O modo extrativo apresenta trechos públicos selecionados. As sugestões frequentes usam cache de fatos por versão do índice.

O provedor opcional recebe termos reconhecidos e até três trechos aprovados. Ele seleciona identificadores e o servidor verifica cada um antes de compor a resposta. O modelo não recebe ferramentas. A interface usa texto React e um conjunto fechado de links. O feedback permanece na aba. A resposta chega inteira após validação. Os textos públicos são em português.

## Curadoria e atualização

Os 39 fatos iniciais vêm dos dados publicados em `app/data` e dos resumos em `assistant/server/facts.ts`. Para adicionar documentos, use `docs/` fora de `public/`. Rode `pnpm knowledge:update` e `pnpm knowledge:status` para ver situação, data e SHA-256. Leia o original antes da aprovação. Aplique autorização só a trechos públicos, sem nomes de terceiros ou detalhes privados. O arquivo local `.assistant-approvals.json` usa este formato:

```json
{"categories":["projetos"],"documents":{"case.md":{"sha256":"HASH_DO_INVENTARIO","category":"projetos","keywords":"projeto demonstração","excerpts":["Uma frase pública revisada, presente no documento."]}}}
```

Execute `pnpm knowledge:build` ou `pnpm knowledge:update`. Ambos reutilizam aprovações inalteradas. Cada trecho deve ter entre 12 e 450 caracteres e ser menor que o documento. Conteúdo sensível detectado, mudança do hash ou categoria desautorizada bloqueiam a inclusão. Exclusões desaparecem no próximo índice. A pasta de dúvidas e links simbólicos são ignorados. Os formatos aceitos incluem PDF textual, DOCX, XLSX, HTML, CSV, TSV, JSON, TXT, Markdown e RST. Planilhas são lidas como texto XML; PDFs digitalizados precisam de transcrição revisada. O limite por arquivo é 8 MB. Os filtros automáticos complementam a revisão humana.

## Dúvidas e retenção

Em desenvolvimento, uma dúvida pertinente sem evidência gera um TXT em `docs/duvidas/`. O servidor reconstrói a pergunta a partir de assuntos permitidos para evitar armazenar texto pessoal. Isso pode agrupar perguntas diferentes. A mesma chave recebe um contador sob bloqueio por arquivo. Um processo interrompido durante a escrita pode deixar um diretório de bloqueio; verifique que nenhum gravador está ativo antes de removê-lo.

Em produção, a mesma operação usa um upsert no PostgreSQL. Com as credenciais administrativas locais, rode `pnpm questions:export` e depois `pnpm questions:stats`. O export preserva o campo de resposta preenchido pelo revisor. Para incorporar uma resposta, publique um novo documento revisado e autorize seu hash. A retenção padrão é 90 dias. Registros vencidos são limpos na gravação/exportação remota e na execução dos comandos administrativos locais. Agende a limpeza conforme a política do operador.

## Vercel e Supabase

1. Aplique `supabase/migrations/20261217_assistant.sql` em uma instância autorizada. A migração cria tabelas em esquema privado, políticas restritivas e funções acessíveis ao papel de serviço. Valide primeiro em staging.
2. Configure na Vercel `ASSISTANT_ORIGIN` com a origem HTTPS exata, `ASSISTANT_SECRET` com um segredo aleatório de pelo menos 32 caracteres, `ASSISTANT_SUPABASE_URL` e `ASSISTANT_SUPABASE_SECRET` com a chave secreta do servidor. A origem de preview precisa corresponder ao domínio daquele ambiente.
3. Use `npm run build` com dependências de desenvolvimento disponíveis no build. O deploy Git padrão inclui os fatos públicos do repositório. Documentos privados adicionais precisam ser fornecidos por um processo privado de build com o arquivo de aprovações correspondente. Somente o índice aprovado deve integrar a função. Em GitHub Pages a exportação estática mantém a experiência original do portfólio, pois ali não há backend.
4. O custo de geração padrão é **zero chamadas de modelo**. O banco e a hospedagem consomem as cotas do plano existente. Para habilitar seleção via Groq configure `ASSISTANT_MODEL_KEY`, `ASSISTANT_MODEL` e `ASSISTANT_DAILY_MODEL_CALLS`. O teto é reservado antes da chamada. A estimativa variável é chamadas autorizadas × tokens médios por chamada × tarifas do modelo. Acompanhe consumo nos painéis da Groq, Supabase e Vercel. Ao atingir o limite, a seleção volta a ser local.

Os limites ajustáveis usam o prefixo `ASSISTANT_` e os nomes em `assistant/server/config.ts`. Os padrões são 1.000 caracteres, 10 perguntas por minuto e 50 por hora por sessão, 250 por hora por rede, oito chamadas concorrentes e cinco dúvidas por sessão/dia. Contadores remotos usam uma transação e as reservas concorrentes expiram. Falhas de armazenamento retornam indisponibilidade. O controle por rede usa o cabeçalho da plataforma somente na Vercel. Para outras hospedagens valide a configuração de proxy. A revisão de limites e de acessos deve acompanhar o tráfego; um desafio antibot de borda pode complementar as quotas.

## Validação

Use `npm run lint`, `npm run typecheck`, `npm run test:assistant`, `npm run test:e2e` e `npm run build`. Os testes E2E usam Chrome e iniciam uma instância local na porta 3187. Os testes de persistência local usam arquivos temporários fictícios. Integrações com serviços reais exigem credenciais de staging. Referências técnicas: [funções PostgreSQL no Supabase](https://supabase.com/docs/guides/database/functions), [cabeçalhos da Vercel](https://vercel.com/docs/headers/request-headers) e [OWASP sobre prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/).
