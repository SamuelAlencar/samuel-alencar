// Os dados ficam separados da interface para facilitar a atualização do portfólio.
export const profile = {
  fullName: "Samuel do Nascimento de Alencar",
  email: "samuel.d.alencar@gmail.com",
  phone: "(11) 95242-4064",
  whatsapp: "https://wa.me/5511952424064",
  github: "https://github.com/SamuelAlencar",
  linkedin: "https://www.linkedin.com/in/samuel-nascimento-alencar/",
  location: "Carapicuíba, São Paulo",
};

export const experiences = [
  {
    id: "caoa-chery",
    company: "CAOA Chery",
    role: "Desenvolvedor Full Stack",
    period: "Abr 2026 — Dez 2026",
    description: "Criei e coloquei em produção o Venda Cantada, plataforma comercial da CAOA. Preparei mais de 670 mil registros para testar o sistema com grandes volumes de dados.",
    highlights: [
      "Reuni as intenções de compra de veículos, os painéis de vendas e os relatórios gerenciais em uma única plataforma.",
      "Defini a arquitetura modular, modelei os dados e desenvolvi as telas, as APIs REST e as regras de negócio. Implementei a autenticação corporativa e o controle de acesso por perfil e regional.",
      "Substituí uma aplicação em Power Apps que ficava indisponível quando várias pessoas a acessavam ao mesmo tempo.",
      "Estruturei o primeiro projeto com DevOps da empresa. Organizei o backlog, o versionamento com Git, os pipelines de CI/CD e a automação de testes.",
      "Mantive o Venda Cantada e contribuí para a evolução e a homologação assistida do C21 Auto Lance em Android e iOS.",
      "Criei um agente experimental de IA para apoiar a revisão de código.",
    ],
    technologies: ["React", "Next.js", "React Native", "Node.js", "Express", "TypeScript", "Prisma", "SQL Server", "Azure DevOps", "Entra ID", "Git", "Firebase", "TestFlight"],
  },
  {
    id: "sesc-sp",
    company: "SESC SP",
    role: "Analista de Sistemas",
    period: "Jul 2024 — Dez 2025",
    description: "Ajudei a equipe do Sesc a assumir a manutenção de sistemas que dependiam de fornecedores. Documentei as aplicações em Angular e mostrei aos colegas como executá-las internamente.",
    highlights: [
      "Sustentei e aprimorei mais de dez sistemas administrativos de planejamento comercial, credenciais, eventos, reembolsos e sorteios de temporadas.",
      "Participei da substituição de aplicações em AngularJS por soluções em React, Next.js e Node.js.",
      "Desenvolvi interfaces e integrei as APIs de filas virtuais da plataforma Credencial SESC, usada em todas as unidades do estado. As filas ajudavam a organizar a compra de ingressos e serviços nos horários de maior procura.",
      "Desenvolvi funcionalidades em Java e Spring Boot. Também participei de uma solução de reconhecimento facial para validar acessos e credenciais. Ela ainda não havia sido implantada quando saí do Sesc.",
    ],
    technologies: ["React", "Next.js", "Node.js", "AngularJS", "Backbone.js", "Java 8/9", "Spring Boot", "APIs REST", "MySQL", "Oracle Database", "Git", "Azure DevOps"],
  },
  {
    id: "salon-line",
    company: "Salon Line",
    role: "Analista de Sistemas Sênior",
    period: "Jan 2023 — Nov 2023",
    description: "Ajudei a preparar a loja B2B da Salon Line para atender lojistas. Acompanhei a implantação com a agência e as equipes de arquitetura, TI e negócio.",
    highlights: [
      "Acompanhei o backlog, os incidentes e as integrações de clientes, pedidos, faturamento, frete e rastreamento entre Linx Commerce, TOTVS, Intelipost e Correios.",
      "Acompanhei a migração das integrações da Digibee para o Oracle Integration Cloud e a conexão com a ANYMARKET para ampliar a presença da marca em marketplaces.",
      "Fiz testes exploratórios, validei os fluxos de compra e participei da homologação final do canal. Propus melhorias de segurança e usabilidade.",
    ],
    technologies: ["Linx Commerce", "TOTVS", "Oracle Integration Cloud", "Oracle Commerce Cloud", "Digibee", "Intelipost", "ANYMARKET", "Jira"],
  },
  {
    id: "carrefour",
    company: "Grupo Carrefour",
    role: "Analista de Sistemas E-commerce Sênior",
    period: "Ago 2021 — Jan 2023",
    description: "Em duas semanas, implementei o front-end dos pagamentos e reembolsos via Pix. A entrega entrou em produção antes da Black Friday, sem incidentes relatados.",
    highlights: [
      "Desenvolvi as interfaces e as integrações com APIs para pagar via Pix no marketplace e processar reembolsos no backoffice.",
      "Desenhei a arquitetura e escrevi a documentação técnica do portal do SAC para cancelamentos, estornos, substituições e alterações de pedidos e entregas.",
      "Trabalhei com microfrontends e Module Federation no checkout, nas páginas de produto e na gestão de estado global com Redux.",
      "Redesenhei páginas de produto e de listagem, trabalhei no SEO técnico, revisei código e investiguei as causas de incidentes.",
    ],
    technologies: ["React", "TypeScript", "JavaScript", "Redux", "Module Federation", "Webpack", "VTEX IO", "APIs REST", "Git", "Jira", "GCP Cloud Build"],
  },
  {
    id: "compass-uol",
    company: "Compass UOL",
    role: "Desenvolvedor Front-end Sênior",
    period: "Dez 2019 — Ago 2021",
    description: "Participei da reconstrução da loja virtual da Yamaha. Na Livelo, desenvolvi as telas para trocar pontos por seguros da Bradesco Seguros.",
    highlights: [
      "Na Yamaha, desenvolvi a visualização de motos em 360° com 36 imagens, a seleção de cores e o simulador de financiamento. Também trabalhei nas telas responsivas e no SEO técnico.",
      "Criei componentes configuráveis no Oracle Commerce Cloud para que o marketing pudesse atualizar o conteúdo da loja sem recorrer aos desenvolvedores a cada mudança.",
      "Após as entregas da equipe, a Yamaha contratou dois novos projetos de e-commerce, um para motores náuticos e outro para instrumentos musicais.",
      "Na Livelo, aprimorei e mantive o resgate de seguros residenciais, automotivos e de vida. Desenvolvi as telas e integrei APIs externas com autenticação por JWT e tokenização.",
    ],
    technologies: ["Oracle Commerce Cloud", "React", "JavaScript", "Knockout.js", "HTML", "CSS", "APIs REST", "GitLab", "Jira"],
  },
  {
    id: "tok-stok-dev",
    company: "Tok&Stok",
    role: "Desenvolvedor Front-end Pleno",
    period: "Jan 2012 — Nov 2019",
    description: "Participei de três gerações da loja virtual. O canal, antes usado principalmente para consultas, chegou ao 2º lugar em vendas em uma rede com mais de 30 unidades.",
    highlights: [
      "O e-commerce ficou atrás apenas da loja da Marginal Tietê em volume de vendas.",
      "Desenvolvi todas as páginas da primeira Black Friday da marca. Depois da campanha, a equipe web cresceu de 8 para mais de 30 pessoas e se consolidou como TK Solution.",
      "Criei interfaces responsivas, visualizações em 360°, recomendações de produtos e páginas de lançamentos e campanhas sazonais.",
      "Também desenvolvi a seção Inspire-se e o blog Tok em Casa.",
    ],
    technologies: ["JavaScript", "jQuery", "HTML", "CSS", "IBM WebSphere Commerce", "VTEX Legacy", "WordPress", "Dojo.js", "Backbone.js"],
  },
  {
    id: "tok-stok-marketing",
    company: "Tok&Stok",
    role: "Assistente de Marketing Sênior",
    period: "Dez 2006 — Dez 2011",
    description: "Comecei no marketing da Tok&Stok. Ao criar e manter páginas da intranet, mostrei meu trabalho com desenvolvimento e recebi o convite para integrar a equipe web.",
    highlights: ["Também tratei e publiquei imagens e apoiei a manutenção do site comercial."],
    technologies: ["HTML", "CSS", "JavaScript", "Photoshop"],
  },
];

export const education = [
  {
    degree: "Pós-graduação em Desenvolvimento Web",
    school: "SENAC",
    period: "Jul 2025 — Ago 2026",
    context: "Cursei a pós-graduação quando já trabalhava com desenvolvimento web. Durante esse período, participei da modernização de aplicações no Sesc SP e, depois, desenvolvi a plataforma comercial Venda Cantada na CAOA.",
  },
  {
    degree: "Bacharelado em Sistemas de Informação",
    school: "UNIBAN · Campus Osasco",
    period: "Concluído em 2011",
    context: "Concluí o bacharelado enquanto trabalhava no marketing da Tok&Stok, onde criava e mantinha páginas da intranet. Em janeiro de 2012, passei a integrar a equipe de desenvolvimento web da empresa.",
  },
];

export const courses = [
  { title: "Formação Node.js", school: "Rocketseat", year: "2023–2024" },
  { title: "Next.js App Router e Testes", school: "Rocketseat", year: "2024" },
  { title: "Redux + Zustand", school: "Rocketseat", year: "2024" },
  { title: "Clean Code", school: "Rocketseat", year: "2024" },
  { title: "Produtividade com IA", school: "Rocketseat", year: "2024" },
  { title: "React.js", school: "Alura", year: "2022" },
  { title: "React.js, Redux e React Native", school: "Impacta", year: "2019" },
  { title: "jQuery", school: "Impacta", year: "2015" },
  { title: "JavaScript", school: "Impacta", year: "2014" },
];

export const skillGroups = [
  {
    id: "front-end", label: "Front-end",
    application: "No Carrefour, desenvolvi as telas de pagamento e reembolso via Pix e integrei as APIs. Entreguei as duas jornadas em duas semanas, antes da Black Friday.",
    skills: ["React.js", "Next.js", "TypeScript", "JavaScript", "Redux", "HTML", "CSS"],
  },
  {
    id: "back-end", label: "Back-end",
    application: "Na CAOA, desenvolvi APIs REST e regras de negócio para registrar intenções de compra de veículos. No Sesc, implementei funcionalidades em Java e Spring Boot.",
    skills: ["Node.js", "Express", "NestJS", "APIs REST", "Prisma", "Java", "Spring Boot"],
  },
  {
    id: "mobile", label: "Mobile",
    application: "Na CAOA, contribuí para a evolução do C21 Auto Lance e acompanhei a homologação do aplicativo em Android e iOS.",
    skills: ["React Native", "Android", "iOS", "Firebase", "TestFlight"],
  },
  {
    id: "dados", label: "Dados e integrações",
    application: "Modelei os dados do Venda Cantada e preparei mais de 670 mil registros para testes de volume. Tenho conhecimentos de nível básico a intermediário em bancos relacionais e não relacionais.",
    skills: ["SQL Server", "PostgreSQL", "MySQL", "Oracle Database", "Prisma", "Oracle Integration Cloud", "Digibee"],
  },
  {
    id: "arquitetura", label: "Arquitetura",
    application: "Desenhei a arquitetura do portal de atendimento do Carrefour e documentei os fluxos de pós-venda. Também trabalhei com microfrontends no checkout e nas páginas de produto.",
    skills: ["Microfrontends", "Module Federation", "Monorepo", "SOLID", "Clean Architecture", "MVC", "DDD", "Design Patterns", "Microsserviços"],
  },
  {
    id: "devops", label: "DevOps e qualidade",
    application: "Estruturei o primeiro projeto com DevOps da CAOA. Organizei o backlog e o versionamento com Git e automatizei testes e etapas de integração e entrega.",
    skills: ["Azure DevOps", "Git", "CI/CD", "Clean Code", "Code review", "Jest", "Vitest", "Cypress", "Playwright", "React Testing Library"],
  },
  {
    id: "ia", label: "IA aplicada",
    application: "Uso Codex e GitHub Copilot no desenvolvimento. Na CAOA, criei um agente experimental de revisão de código. Hoje também estudo engenharia de IA aplicada.",
    skills: ["Codex", "GitHub Copilot", "Agente de revisão de código"],
  },
  {
    id: "seguranca", label: "Segurança",
    application: "Na CAOA, implementei autenticação corporativa e permissões por perfil e regional. Na Livelo, integrei APIs externas com JWT e tokenização.",
    skills: ["Entra ID", "RBAC", "JWT", "Tokenização"],
  },
  {
    id: "lideranca", label: "Coordenação técnica",
    application: "Na Salon Line, acompanhei a implantação do canal B2B com a agência e as áreas de negócio, TI e arquitetura. No Sesc, documentei sistemas e capacitei a equipe interna.",
    skills: ["Backlog", "Gestão de incidentes", "Homologação", "Documentação técnica", "Jira"],
  },
  {
    id: "e-commerce", label: "E-commerce",
    application: "Na Tok&Stok, desenvolvi todas as páginas da primeira Black Friday. Na Yamaha, criei componentes que deram ao marketing autonomia para atualizar a loja.",
    skills: ["VTEX IO", "Oracle Commerce Cloud", "Linx Commerce", "IBM WebSphere Commerce", "VTEX Legacy", "WordPress"],
  },
  {
    id: "cloud", label: "Cloud e infraestrutura",
    application: "Tenho experiência avançada em publicação de aplicações e conhecimento intermediário a avançado em Azure. Meu nível é intermediário em GCP e IIS e básico em AWS.",
    skills: ["Azure", "GCP", "IIS", "AWS", "GCP Cloud Build"],
  },
];
