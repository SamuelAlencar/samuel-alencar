import {
	courses,
	education,
	experiences,
	profile,
	skillGroups,
} from "../../app/data/portfolio.ts";
import { projects } from "../../app/data/projects.ts";
import type { Action } from "../shared.ts";
export type Fact = { id: string; topic: Action; tags: string; text: string };
export function portfolioFacts(): Fact[] {
	const facts: Fact[] = [];
	function add(id: string, topic: Action, tags: string, text: string) {
		facts.push({ id, topic, tags, text });
	}
	add(
		"perfil",
		"sobre",
		"quem é Samuel apresentação resumo perfil desenvolvedor software who developer",
		"Samuel Alencar é desenvolvedor full stack sênior com mais de 14 anos de experiência. Começou criando páginas de intranet na Tok&Stok e passou a desenvolver lojas virtuais, integrações e sistemas corporativos. Na CAOA, acompanhou o Venda Cantada desde a arquitetura até a entrada em produção.",
	);
	add(
		"inicio",
		"sobre",
		"trajetória começou programação tecnologia marketing carreira curiosidade",
		"Samuel começou no marketing da Tok&Stok. Ao criar páginas para a intranet, recebeu um convite para a equipe web. Em 2012 passou a desenvolver software para o varejo e depois trabalhou com serviços e o setor automotivo.",
	);
	add(
		"projetos",
		"projetos",
		"quais projetos desenvolveu exemplos soluções portfólio",
		"Entre os projetos do Samuel estão o Venda Cantada na CAOA, os pagamentos via Pix no Carrefour e o simulador de financiamento da Yamaha. Quer explorar algum deles?",
	);
	add(
		"tecnologias",
		"habilidades",
		"quais tecnologias domina stack competências conhecimentos",
		"Samuel trabalha com React, Next.js, Node.js e TypeScript. Também tem experiência com integrações de APIs, e-commerce e aplicativos em React Native.",
	);
	add(
		"empresas",
		"experiencias",
		"empresas experiências profissionais trajetória onde trabalhou",
		"A trajetória inclui Tok&Stok, Compass UOL, Carrefour, Salon Line, Sesc SP e CAOA Chery.",
	);
	add(
		"desafios",
		"experiencias",
		"maiores desafios dificuldades exemplo concreto",
		"Um desafio documentado foi entregar as telas e integrações de pagamento e reembolso via Pix no Carrefour em duas semanas, antes da Black Friday.",
	);
	add(
		"formacao",
		"formacao",
		"formação acadêmica faculdade graduação educação",
		education
			.map((x) => x.degree + " — " + x.school + " (" + x.period + ").")
			.join(" "),
	);
	add(
		"cursos",
		"formacao",
		"cursos formação complementar capacitação",
		"Entre os cursos de Samuel estão " +
			courses
				.slice(0, 5)
				.map((c) => c.title + " (" + c.school + ")")
				.join(", ") +
			".",
	);
	add(
		"contrato",
		"contato",
		"contratar desenvolver projeto orçamento disponibilidade proposta",
		"Samuel desenvolve aplicações web, integrações e soluções de e-commerce. Para conversar sobre seu projeto, prazo e disponibilidade, fale diretamente com ele pelos canais profissionais.",
	);
	add(
		"contato",
		"contato",
		"contato falar email linkedin github whatsapp telefone canais profissionais",
		"Você pode falar com Samuel por e-mail, WhatsApp ou LinkedIn. Os botões abaixo abrem os canais profissionais publicados no portfólio.",
	);
	add(
		"curriculo",
		"cv",
		"curriculo currículo cv resume download",
		"O currículo de Samuel está disponível em PDF. Use o botão abaixo para baixá-lo.",
	);
	add(
		"react",
		"habilidades",
		"o que é React onde utilizado biblioteca interfaces",
		"React é uma biblioteca para criar interfaces a partir de componentes. No Carrefour, Samuel trabalhou com React nas interfaces de e-commerce, incluindo pagamentos e reembolsos via Pix.",
	);
	// Sínteses públicas dos dois PDFs e do currículo DOCX fornecidos por Samuel.
	add("ingles", "habilidades", "idioma idiomas inglês nível fluência leitura escrita conversação fala",
		"Samuel descreve seu inglês como intermediário para leitura técnica e básico para escrita. Segundo o currículo, ainda não usa o idioma em conversas profissionais.");
	add("validacao-caoa", "projetos", "CAOA Venda Cantada volumetria performance massa dados escala registros Power Apps",
		"O Venda Cantada substituiu uma aplicação em Power Apps que ficava indisponível com acessos simultâneos. Samuel preparou mais de 670 mil registros para testar o volume de dados. Esse número se refere à massa de testes.");
	add("c21", "projetos", "C21 Auto Lance CAOA aplicativo mobile avaliação veículos Android iOS homologação",
		"No C21 Auto Lance, Samuel investigou falhas e melhorou os fluxos de avaliação de veículos em React Native. Também participou da homologação assistida do aplicativo para Android e iOS.");
	add("sesc-credencial", "projetos", "Credencial Sesc SP filas virtuais ingressos alta demanda",
		"Na plataforma Credencial Sesc, Samuel desenvolveu interfaces e integrou as APIs das filas virtuais para organizar a compra de ingressos e serviços nos horários de maior procura.");
	add("livelo-seguros", "projetos", "Livelo Bradesco Seguros pontos resgate seguros JWT tokenização",
		"Pela Compass UOL, Samuel trabalhou na jornada da Livelo para trocar pontos por seguros residenciais, automotivos e de vida. Implementou interfaces de resgate e integrou APIs externas com JWT e tokenização.");
	add("yamaha-marketing", "projetos", "Yamaha marketing autonomia OCC visualização 360 financiamento motocicletas",
		"Na loja da Yamaha, Samuel usou 36 imagens para mostrar cada motocicleta em 360° e desenvolveu o simulador de financiamento. Criou componentes configuráveis no Oracle Commerce Cloud para que o marketing pudesse atualizar o conteúdo.");
	add("qualidade-salon", "experiencias", "Salon Line qualidade testes integração end to end homologação go live ERP CRM TMS",
		"Na Salon Line, Samuel atuou nos testes unitários, de integração e de ponta a ponta. Acompanhou a implantação do canal B2B com Linx Commerce, as integrações com TOTVS e Oracle Integration Cloud e a entrada da loja em produção.");
	add("agil-carrefour", "experiencias", "Carrefour Scrum Kanban cerimônias incidentes análise causa raiz",
		"No Carrefour, Samuel participou e conduziu cerimônias de Scrum e Kanban. Também revisou código e investigou a causa de incidentes nas aplicações de e-commerce.");
	add("ferramentas-ia", "habilidades", "ferramentas IA Claude Code Gemini Amazon CodeWhisperer Blackbox Tabnine Copilot Codex",
		"Samuel cita GitHub Copilot, Codex, Claude Code, Google Gemini, Amazon CodeWhisperer, Blackbox AI e Tabnine nos currículos. Um exemplo de aplicação foi o agente experimental de revisão de código que criou na CAOA.");
	// Perfis indicados diretamente pelo titular, sem inferir fatos a partir de publicações.
	add("instagram", "instagram", "Instagram insta perfil arroba redes sociais",
		"O Instagram que Samuel compartilhou é @samuelnalencar. Você pode abrir o perfil pelo botão abaixo.");
	add("facebook", "facebook", "Facebook face perfil redes sociais",
		"Samuel também compartilhou seu perfil no Facebook. Use o botão abaixo para acessá-lo.");
	for (const x of experiences)
		add(
			"exp-" + x.id,
			"experiencias",
			x.company + " " + x.role + " " + x.technologies.join(" "),
			x.company +
				" · " +
				x.role +
				" (" +
				x.period +
				"). Nas palavras de Samuel: “" +
				x.description +
				"”",
		);
	for (const x of projects)
		add(
			"projeto-" + x.id,
			"projetos",
			x.title +
				" " +
				x.category +
				" " +
				x.status +
				" " +
				x.technologies.join(" "),
			x.title +
				" · " +
				x.status +
				". Samuel descreve sua participação assim: “" +
				x.summary +
				"”",
		);
	for (const x of skillGroups)
		add(
			"skill-" + x.id,
			"habilidades",
			x.label + " " + x.skills.join(" "),
			x.label +
				" · " +
				x.skills.join(", ") +
				". Samuel conta: “" +
				x.application +
				"”",
		);
	add("nome-completo", "sobre", "nome completo sobrenome como se chama", `O nome completo dele é ${profile.fullName}.`);
	add("naturalidade", "sobre", "naturalidade cidade natal local de nascimento", "Samuel nasceu em Lavras da Mangabeira, no Ceará.");
	return facts;
}
