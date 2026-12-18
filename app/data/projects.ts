export type ProjectCategory = "E-commerce" | "Aplicações" | "IA";

export type Project = {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  technologies: string[];
  tone: "rose" | "blue" | "violet" | "sand" | "green";
  image?: string;
  imageAlt?: string;
  illustration?: "CAOA" | "SESC" | "IA";
  status: string;
  imageNote?: string;
  url?: string;
};

// Conteúdo do portfólio original, separado da interface para facilitar a edição.
export const projects: Project[] = [
  {
    id: "salon-line",
    title: "Salon Line",
    category: "E-commerce",
    summary: "Ajudei a preparar o canal B2B para lojistas, do acompanhamento das integrações à homologação final da loja.",
    description:
      "Acompanhei os fluxos de clientes, pedidos, faturamento, frete e rastreamento durante a transição da Digibee para o Oracle Integration Cloud. Testei a jornada de compra, propus melhorias de segurança e usabilidade e acompanhei a integração com a ANYMARKET para a venda em marketplaces.",
    technologies: ["Linx Commerce", "TOTVS", "Oracle Integration Cloud", "Digibee", "Intelipost", "ANYMARKET"],
    tone: "rose",
    image: "/projects/salon-line.png",
    status: "Canal B2B para lojistas",
    imageNote: "Imagem ilustrativa da interface do projeto.",
    url: "https://salonline.com.br",
  },
  {
    id: "carrefour",
    title: "Carrefour",
    category: "E-commerce",
    summary: "Em duas semanas, implementei as telas e as integrações de pagamentos e reembolsos via Pix para a Black Friday.",
    description:
      "No marketplace, desenvolvi o pagamento via Pix. No backoffice, integrei o fluxo de reembolso. A implantação ocorreu sem incidentes relatados. Também desenhei a arquitetura do portal do SAC, usado para resolver cancelamentos, estornos, trocas e alterações de entrega.",
    technologies: ["React", "TypeScript", "Redux", "APIs REST", "Module Federation", "VTEX IO"],
    tone: "blue",
    image: "/projects/carrefour.png",
    status: "Pagamentos e pós-venda",
    imageNote: "Imagem ilustrativa da interface do projeto.",
    url: "https://www.carrefour.com.br/",
  },
  {
    id: "yamaha",
    title: "Yamaha Motor",
    category: "E-commerce",
    summary: "Usei 36 imagens para mostrar cada moto em 360°. Também desenvolvi a seleção de cores e o simulador de financiamento.",
    description:
      "Na Compass UOL, participei da reconstrução do front-end da loja. Desenvolvi componentes configuráveis para que o marketing atualizasse as páginas com autonomia. Após as entregas da equipe, a Yamaha contratou mais dois projetos de e-commerce, para motores náuticos e instrumentos musicais.",
    technologies: ["Oracle Commerce Cloud", "JavaScript", "Knockout.js", "HTML", "CSS"],
    tone: "sand",
    image: "/projects/yamaha.png",
    status: "Projeto pela Compass UOL",
    imageNote: "Imagem ilustrativa da interface do projeto.",
    url: "https://www.yamaha-motor.com.br/",
  },
  {
    id: "caoa-dashboards",
    title: "Venda Cantada · CAOA",
    category: "Aplicações",
    summary: "Criei o Venda Cantada para substituir uma aplicação em Power Apps que falhava sob acessos simultâneos.",
    description:
      "Da arquitetura à produção, desenvolvi as interfaces, as APIs e as regras para registrar intenções de compra e acompanhar oportunidades comerciais. Integrei a autenticação corporativa, defini permissões por perfil e regional e preparei mais de 670 mil registros para testes de volume. Também estruturei o primeiro projeto com DevOps da empresa.",
    technologies: ["React", "Next.js", "Node.js", "TypeScript", "Prisma", "SQL Server", "Entra ID", "Azure DevOps"],
    tone: "violet",
    image: "/projects/caoa-tiggo9.webp",
    imageAlt: "Dois veículos Tiggo 9 em um cenário dourado",
    imageNote: "Capa ilustrativa baseada no banner do Tiggo 9 da CAOA.",
    status: "Plataforma comercial da CAOA",
  },
  {
    id: "sesc-app",
    title: "SESC SP App",
    category: "Aplicações",
    summary: "Participei da evolução do aplicativo de bilheteria do Sesc SP para Android e iOS.",
    description:
      "Trabalhei na experiência de quem acessa a programação e os serviços de bilheteria pelo celular. O aplicativo e o site de bilheteria eram canais distintos da equipe do Sesc.",
    technologies: ["React Native", "Android", "iOS", "Node.js", "Azure DevOps"],
    tone: "green",
    illustration: "SESC",
    status: "Aplicativo de bilheteria",
  },
  {
    id: "livelo",
    title: "Livelo e Bradesco Seguros",
    category: "E-commerce",
    summary: "Desenvolvi telas para que clientes da Livelo pudessem trocar pontos por seguros da Bradesco Seguros.",
    description:
      "Na Compass UOL, mantive e aprimorei os fluxos de resgate de seguros residenciais, automotivos e de vida. Integrei as telas a APIs externas com autenticação por JWT e tokenização.",
    technologies: ["Oracle Commerce Cloud", "JavaScript", "APIs REST", "JWT", "Tokenização"],
    tone: "rose",
    image: "/projects/livelo.png",
    status: "Projeto pela Compass UOL",
    imageNote: "Imagem ilustrativa da interface do projeto.",
    url: "https://www.livelo.com.br/",
  },
  {
    id: "sesc-central-relacionamento",
    title: "Central de Relacionamento Sesc SP",
    category: "Aplicações",
    summary: "Trabalhei na manutenção da Central de Relacionamento do Sesc SP e desenvolvi novas funcionalidades para o atendimento ao público.",
    description:
      "No mesmo período, ajudei a equipe interna a assumir aplicações em Angular que antes dependiam de fornecedores. Documentei os sistemas e compartilhei com a equipe os procedimentos para executá-los e mantê-los.",
    technologies: ["Sustentação", "Desenvolvimento de funcionalidades"],
    tone: "green",
    illustration: "SESC",
    status: "Atendimento ao público",
    url: "https://centralrelacionamento.sescsp.org.br/",
  },
  {
    id: "tokstok",
    title: "Tok&Stok",
    category: "E-commerce",
    summary: "Participei de três gerações do e-commerce da Tok&Stok. A loja virtual chegou ao 2º lugar em vendas entre mais de 30 unidades.",
    description:
      "Quando comecei, a loja virtual servia principalmente para consultar produtos. Desenvolvi todas as páginas da primeira Black Friday da marca, além de recursos de recomendação e visualização em 360°. Em vendas, o canal digital passou a ficar atrás apenas da loja da Marginal Tietê.",
    technologies: ["IBM WebSphere Commerce", "VTEX Legacy", "JavaScript", "HTML", "CSS", "jQuery", "Dojo.js"],
    tone: "green",
    image: "/projects/tokstok.png",
    status: "Loja virtual",
    imageNote: "Imagem ilustrativa da interface do projeto.",
    url: "https://www.tokstok.com.br/",
  },
  {
    id: "sesc-bilheteria",
    title: "Bilheteria e Credencial SESC",
    category: "Aplicações",
    summary: "Trabalhei na experiência de consulta e compra de ingressos pela web no Sesc SP.",
    description:
      "Na plataforma Credencial SESC, implementei interfaces e integrei APIs de filas virtuais. O serviço, usado em todas as unidades do estado de São Paulo, ajudou a organizar o acesso a ingressos e serviços nos períodos de maior procura.",
    technologies: ["React", "Next.js", "JavaScript", "APIs REST", "Azure DevOps"],
    tone: "violet",
    image: "/projects/sesc-programacao.webp",
    imageAlt: "Ilustração da programação cultural do Sesc São Paulo",
    imageNote: "Capa ilustrativa inspirada na página de programação cultural do Sesc SP.",
    status: "Ingressos e serviços",
  },
  {
    id: "caoa-c21-auto-lance",
    title: "C21 Auto Lance",
    category: "Aplicações",
    summary: "Na CAOA, contribuí para a evolução do aplicativo C21 Auto Lance para Android e iOS.",
    description: "Além de sustentar a plataforma web Venda Cantada, participei da homologação assistida das versões móveis do C21. Minha atuação nesse aplicativo concentrou-se na evolução e na validação das entregas.",
    technologies: ["Android", "iOS"],
    tone: "blue",
    status: "Evolução e homologação assistida",
  },
  {
    id: "carrefour-portal-sac",
    title: "Portal de pós-venda do Carrefour",
    category: "Aplicações",
    summary: "Desenhei a arquitetura e escrevi a documentação técnica do portal de backoffice do SAC.",
    description: "O atendimento precisava tratar situações diferentes depois da compra. O desenho do portal contemplava cancelamentos, estornos, substituições de itens e alterações de pedidos e entregas. Essa frente complementou minha atuação nas interfaces de pagamento e reembolso via Pix.",
    technologies: [],
    tone: "sand",
    status: "Arquitetura e documentação técnica",
  },
];
