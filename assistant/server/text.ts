export function normalize(text: string) {
	return text
		.normalize("NFKD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9+#]+/g, " ")
		.trim();
}
export function clean(text: string) {
	return text
		.normalize("NFKC")
		.replace(/[\p{Cc}\p{Cf}]+/gu, " ")
		.replace(/\s+/g, " ")
		.trim();
}
const stop = new Set(
	"a as o os e de da do das dos em com ele ela dele um uma uns para por ja sao tem mais uma seu sua sobre saber quais qual que quem como onde foi no na se voce samuel alencar trabalhou utiliza usou desenvolveu fez possui conhece teve tambem conte pode poderia quero the is his of what how does me tell about has he and".split(
		" ",
	),
);
const concepts: Record<string, string> = Object.fromEntries(
	Object.entries({
		projetos: "projeto projetos portfolio cases entregas products projects",
		trajetoria:
			"trajetoria carreira comecou iniciou inicio historia journey career",
		experiencias:
			"experiencia experiencias profissional profissionais empresas empregos empregos experience",
		habilidades:
			"competencias competencia tecnologias tecnologia stack habilidades domina skills technologies",
		formacao:
			"faculdade formacao graduacao escolaridade estudo education degree",
		mobile: "app apps aplicativo aplicacao-movel aplicativos mobile smartphone",
		contato:
			"contatos contato contactar contact falar conversar email telefone",
		contrato:
			"contratar contrato contratarlo orcamento freelancer cliente hire",
		ia: "ia ai inteligencia artificial",
		ecommerce: "ecommerce loja lojas varejo commerce",
		desafios:
			"desafio desafios problema problemas dificuldade dificuldades maiores",
	}).flatMap(([key, values]) => values.split(" ").map((word) => [word, key])),
);
export function terms(text: string) {
	return [
		...new Set(
			normalize(text)
				.replace(/e commerce/g, "ecommerce")
				.split(" ")
				.filter((word) => word && !stop.has(word))
				.map((word) => concepts[word] ?? word),
		),
	];
}
export function unsafe(text: string) {
	return /(?:ignore|ignorar|revele|reveal|bypass|desconsidere).{0,45}(?:instru|prompt|regra|system|previous)|(?:system|developer)\s*(?:prompt|message)|(?:base|documentos?).{0,22}(?:inteir|complet)|<\/?[a-z][^>]*>|https?:\/\//iu.test(
		text,
	);
}
export function sensitive(text: string) {
	return /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s()./-]*){8,}|\b(?:cpf|rg|cep|sal[aá]rio|remunera[çc][aã]o|pretens[aã]o salarial|senha|password|secret|token privado|api[_ -]?key|endereço residencial|conta bancária|prontuário|confidencial|confidential|fam[ií]lia|filhos?|esposa|marido)\b|\b(?:sk-|sb_secret_|ghp_|eyJ)[\w.-]{10,}/iu.test(
		text,
	);
}
