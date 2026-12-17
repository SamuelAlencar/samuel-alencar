import {
	courses,
	education,
	experiences,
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
		"Samuel Alencar é desenvolvedor full stack sênior. Atua com aplicações web, integrações e e-commerce e reúne mais de 14 anos de experiência em desenvolvimento.",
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
	return facts;
}
