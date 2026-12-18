# Portfólio — Samuel Alencar

Portfólio profissional com Next.js (App Router), TypeScript e CSS. Apresenta trajetória, projetos, formação e contatos de Samuel Alencar.

## Executar

Com Node.js 20.9 ou superior e npm:

```bash
npm install
npm run dev
```

Abra o endereço informado pelo terminal, normalmente http://localhost:3000. Se essa porta estiver ocupada, o Next.js escolhe a próxima disponível.

## Verificar e compilar

```bash
npm run build
npm run typecheck
```

Após a compilação, `npm start` executa a versão de produção.

## Persistência dos estudos (Supabase)

Os quizzes e o ponto de leitura dos slides são persistidos no Supabase. O projeto usa uma identidade anônima do Supabase Auth para não exigir cadastro nesta primeira versão; quando houver login, essa identidade pode ser vinculada à conta do aluno.

1. Crie um projeto no Supabase e, em **Authentication > Providers > Anonymous**, habilite o acesso anônimo.
2. Execute, em ordem, os arquivos em [`supabase/migrations/`](supabase/migrations/) no SQL Editor (ou aplique-os via Supabase CLI). Eles criam as tabelas, histórico de tentativas, identificação por e-mail e RLS.
3. Copie `.env.example` para `.env.local` e informe a URL e a chave pública do projeto. Nunca use a chave `service_role` no navegador.

Sem as variáveis de ambiente, a interface continua funcionando com armazenamento local, para desenvolvimento e implantação gradual.

## Personalizar o conteúdo

- `app/data/portfolio.ts`: contatos, experiências, formação, cursos e habilidades.
- `app/data/projects.ts`: descrição, categoria, tecnologias, imagem e link de cada projeto.
- `app/page.tsx`: organização das seções e textos de apresentação.
- `app/globals.css`: cores, temas, animações e layouts responsivos.
- `app/layout.tsx`: título, descrição, idioma e fonte local.
- `public/curriculo-samuel-alencar.pdf`: currículo disponibilizado para download.
- `public/projects/`: capturas dos projetos, usadas pelo componente `next/image`.
- `public/fonts/`: arquivos locais da fonte Manrope e licença.
- `app/icon.svg`: ícone do site.

## Componentes interativos

Em `app/components/`:

- `navigation.tsx`: navegação, indicação da seção ativa, menu móvel e tema persistido no navegador.
- `interactive-orbit.tsx`: tecnologias clicáveis e cartão com inclinação suave ao mover o mouse.
- `project-gallery.tsx`: filtros por categoria, expansão da lista e detalhes em um `dialog` nativo.
- `skills.tsx`: seleção de categorias de habilidades.
- `contact-actions.tsx`: cópia do e-mail com confirmação ou mensagem de erro.
- `scroll-effects.tsx`: entrada de seções na tela e progresso de rolagem.
- `ui-icon.tsx`: pequenos ícones SVG compartilhados.

A página principal continua sendo um componente de servidor; `"use client"` é usado nos componentes que precisam de estado, eventos ou APIs do navegador. A experiência e os cursos usam elementos nativos `details` e `summary`.

As animações respeitam `prefers-reduced-motion`. O conteúdo permanece visível sem animações. Os modais oferecem fechamento com Escape, foco contido e retorno ao botão de origem. Não há bibliotecas adicionais de animação ou de componentes.

## Fontes do conteúdo

- Currículo `CV (2).pdf` fornecido pelo autor, com cargos, datas, formação e contatos.
- [Portfólio de referência](https://samuel-alencar-ten.vercel.app/), consultado em 17/09/2026, para descrições e capturas dos projetos.
- “14+ anos em desenvolvimento” usa janeiro de 2012 como início da atuação profissional em desenvolvimento. As seis empresas são contadas sem duplicar os dois cargos na Tok&Stok.
- Projetos sem captura no portfólio original usam composições identificadas como ilustrativas. Links que apontavam incorretamente para outra empresa foram omitidos; os detalhes continuam disponíveis no próprio portfólio.

O contato funciona por links de e-mail, LinkedIn e WhatsApp. Não há formulário ou serviço de envio de mensagens no servidor.

Referência técnica: [documentação do Next.js](https://nextjs.org/docs/app/getting-started).

## Conversa por voz da SAM.IA

O microfone fica no formulário do chat. O visitante pode fazer uma pergunta por clique ou ligar a conversa contínua em **Opções de voz**. Nesse modo, uma nova captura começa depois do fim da leitura. Interromper, minimizar, fechar, ocultar a aba ou reiniciar a conversa encerra a sessão de voz. O texto e a voz usam o mesmo histórico, o mesmo contexto assinado e o endpoint existente.

### Implementação e operação

- O módulo browser-voice.ts adapta SpeechRecognition (incluindo o nome prefixado do WebKit) e SpeechSynthesis. Web Audio mede a intensidade local para o indicador do microfone e a detecção de pausas. Os limites em voiceTiming são 10 s para iniciar a fala, 2 s de silêncio após o início e 60 s por pergunta. O motor do navegador também pode sinalizar o fim antes desses limites.
- O hook use-chat-voice.ts coordena captura, envio, leitura e cancelamento. Só a transcrição segue para a API do portfólio. O navegador pode usar seu próprio serviço remoto de voz. O site não cria arquivos de áudio. Velocidade e preferência de reprodução ficam no armazenamento local.
- É necessário HTTPS ou localhost, permissão de microfone e suporte às interfaces de voz. A disponibilidade varia por navegador, sistema, política de permissão e vozes instaladas. O idioma solicitado é pt-BR. A seleção prefere nomes de vozes brasileiras femininas conhecidas e usa a voz disponível como alternativa.
- A funcionalidade usa a configuração de chat existente (NEXT_PUBLIC_CHAT_ENABLED=true). Não há novas variáveis, chaves ou tarifas de STT/TTS para o projeto. Cada pergunta continua sujeita aos limites e ao eventual custo do provedor textual configurado.
- MediaRecorder exigiria implementar transcrição separadamente e transportar áudio. OpenAI STT/TTS e Azure Speech são alternativas para padronizar vozes e reconhecimento entre clientes. OpenAI Realtime acrescentaria uma sessão de áudio com transporte próprio. Todos exigiriam nova integração de serviço. A implementação entregue usa as APIs do navegador.
- Referências: [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API), [APIs de áudio da OpenAI](https://developers.openai.com/api/docs/guides/audio), [Azure Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview).

### Validação

Execute npm run typecheck, npm run lint, npm run test:assistant, node --test tests/voice.test.ts, npm run test:e2e e npm run build. A suíte de navegador simula transcrição, síntese e microfone para validar a interface e o ciclo de sessão. Para homologação física, verificar em Chrome, Edge, Firefox, Safari, Android e iOS a permissão inicial, a qualidade em português, pausa de dois segundos, ruído ambiente, eco no alto-falante, interrupção e bloqueio da tela. Em navegadores sem reconhecimento, conferir o envio pelo teclado. O movimento da boca acompanha o período de reprodução e é uma aproximação visual.
