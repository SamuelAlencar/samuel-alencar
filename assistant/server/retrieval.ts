import type { Fact } from "./facts.ts";
import { normalize, terms } from "./text.ts";

const faq: [RegExp, string][] = [
	[/^(quem e (o )?samuel|who is samuel|apresente o samuel)[ ?]*$/, "perfil"],
	[
		/^(como (ele|o samuel) (comecou|iniciou).*|conte uma curiosidade sobre o samuel)$/,
		"inicio",
	],
	[
		/^(quais (os )?projetos (ele|o samuel) (ja )?(desenvolveu|fez)|quais sao (os|seus) projetos)$/,
		"projetos",
	],
	[/^quais tecnologias (ele|o samuel) domina$/, "tecnologias"],
	[/^como (ele|o samuel) utiliza inteligencia artificial$/, "skill-ia"],
	[/^(ele|o samuel) desenvolve aplicativos$/, "skill-mobile"],
	[/^quais foram seus maiores desafios profissionais$/, "desafios"],
	[/^qual (e )?(sua formacao|a formacao (dele|do samuel))$/, "formacao"],
	[
		/^(ele pode desenvolver um projeto para mim|quero contratar o samuel.*)$/,
		"contrato",
	],
	[
		/^(como posso entrar em contato|como (falar|entrar em contato) com (ele|o samuel))$/,
		"contato",
	],
];
const filler = new Set(
	"algum alguma algum algum tipo poderia utilizando usar uso exemplo exemplos conhecimento trabalhos trabalhou trabalhar trabalho ter tem fazer faz fez desenvolvimento desenvolver desenvolve atualmente participou relacao explique detalhar detalhe detalhes especificamente sobre mim gostaria meus maiores foram seus principalmente projetos pessoais".split(
		" ",
	),
);
function near(a: string, b: string) {
	if (a === b) return 1;
	if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1)
		return 0;
	let i = 0,
		j = 0,
		edits = 0;
	while (i < a.length && j < b.length) {
		if (a[i] === b[j]) {
			i++;
			j++;
			continue;
		}
		if (++edits > 1) return 0;
		if (a.length >= b.length) i++;
		if (b.length >= a.length) j++;
	}
	return edits + a.length - i + b.length - j <= 1 ? 0.75 : 0;
}
export function retrieve(question: string, facts: Fact[], context: string[]) {
	if (asksBirthplace(question)) return facts.filter(f => f.topic === "sobre" && /\b(naturalidade|cidade natal|local de nascimento|nasceu em)\b/.test(normalize(f.tags+" "+f.text))).slice(0,1);
	const text = normalize(question),
		exact = faq.find(([pattern]) => pattern.test(text));
	if (exact) return facts.filter((f) => f.id === exact[1]);
	const previous = facts.filter((f) => context.includes(f.id));
	const continuation =
		/^(e (no|na|sobre|quanto)|e (os|as)|conte mais|fale mais|mais detalhes|explique melhor|e la|e nisso|como assim|pode detalhar)/.test(
			text,
		);
	const generic =
		/^(conte mais|fale mais|mais detalhes|explique melhor|e la|como assim|pode detalhar)$/.test(
			text,
		);
	const query = terms(question).filter((x) => !filler.has(x));
	if (generic && previous.length) {
		const related = facts.filter(
			(f) => f.topic === previous.at(-1)?.topic && !context.includes(f.id),
		);
		return related.slice(0, 2);
	}
	if (!query.length) return [];
	const rank = facts
		.map((f) => {
			const tags = terms(f.tags),
				body = terms(f.text);
			const scores = query.map((word) => {
				const wordMatch = tags.reduce((n, t) => Math.max(n, near(word, t)), 0);
				return wordMatch * 3 || (body.includes(word) ? 1 : 0);
			});
			const covered = scores.filter(Boolean).length;
			const score =
				scores.reduce((a, b) => a + b, 0) / query.length +
				(continuation && previous.some((p) => p.topic === f.topic) ? 0.25 : 0);
			return { f, score, coverage: covered / query.length };
		})
		.filter((r) => r.score >= 0.95 && r.coverage >= 0.66)
		.sort((a, b) => b.score - a.score);
	return rank
		.filter((r) => r.score >= rank[0].score * 0.85)
		.slice(0, 3)
		.map((r) => r.f);
}
export function asksBirthplace(question:string) {
	return /^(?:e )?(?:(?:onde|(?:em )?que cidade|em qual cidade) (?:(?:o )?samuel |ele )?nasceu(?: mesmo)?|(?:qual (?:e )?)?(?:(?:a|o|sua|seu) )?(?:naturalidade|cidade natal|local de nascimento)(?: dele| do samuel)?)$/.test(normalize(question));
}
export function questionTopic(question: string) {
	if (asksBirthplace(question)) return "Biografia";
	const s = normalize(question);
	if (/\b(formacao|faculdade|curso|certificacao|certificacoes)\b/.test(s))
		return "Formação";
	if (/\b(projeto|projetos|aplicativo|plataforma)\b/.test(s)) return "Projetos";
	if (/\b(tecnologia|tecnologias|stack|habilidade|linguagem)\b/.test(s))
		return "Competências";
	return "Experiência profissional";
}
export function inScope(q: string) {
	if (asksBirthplace(q)) return true;
	return /\b(samuel|dele|ele|carreira|experiencia|curriculo|formacao|portfolio|projetos?|tecnologias?|certificac\w+|trabalhou|desenvolveu)\b/.test(
		normalize(q),
	);
}
// Only reconstruct a question from public vocabulary. Free-form visitor identifiers never reach storage.
const safeSubjects =
	"kubernetes docker go golang rust terraform python ruby cobol kotlin swift scala kafka sap salesforce flutter csharp graphql cloud aws azure gcp oracle react java android ios node prisma sql certificacao doutorado mestrado ingles espanhol internacional voluntariado lideranca palestras open source acessibilidade seguranca pagamentos pix ecommerce".split(
		" ",
	);
export function anonymousQuestion(q: string, facts: Fact[]) {
	if (asksBirthplace(q)) return {category:"Biografia",question:"Em que cidade Samuel nasceu?",key:"Biografia|naturalidade"};
	const tokens = terms(q);
	const subjects = safeSubjects.filter((s) => tokens.includes(s));
	const companies = [
		"carrefour",
		"sesc",
		"yamaha",
		"caoa",
		"livelo",
		"tokstok",
		"compass",
		"salon",
	].filter(
		(s) =>
			tokens.includes(s) && facts.some((f) => normalize(f.tags).includes(s)),
	);
	const category = questionTopic(q),
		topic = [...subjects, ...companies].sort().join(", ");
	return {
		category,
		question: topic
			? "Qual é a experiência de Samuel com " + topic + "?"
			: "Quais informações adicionais há sobre " +
				category.toLowerCase() +
				" de Samuel?",
		key: category + "|" + topic,
	};
}
