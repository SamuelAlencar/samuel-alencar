export const actions = {
	sobre: "Conhecer a trajetória",
	experiencias: "Ver experiências",
	habilidades: "Conhecer competências",
	projetos: "Explorar projetos",
	formacao: "Visualizar formação",
	contato: "Ver contatos",
	cv: "Baixar currículo",
	linkedin: "LinkedIn",
	github: "GitHub",
	instagram: "Instagram",
	facebook: "Facebook",
	whatsapp: "WhatsApp",
	email: "Enviar e-mail",
} as const;
export type Action = keyof typeof actions;
export type Answer = {
	text: string;
	actions: Action[];
	status: "answered" | "unknown";
};
export type RobotMood =
	| "idle"
	| "hover"
	| "listening"
	| "thinking"
	| "speaking"
	| "happy"
	| "confused"
	| "error";
export const suggestions = [
	"Quem é o Samuel?",
	"Como ele começou na tecnologia?",
	"Quais projetos ele já desenvolveu?",
	"Quais tecnologias ele domina?",
	"Como ele utiliza inteligência artificial?",
	"Ele desenvolve aplicativos?",
	"Quais foram seus maiores desafios profissionais?",
	"Qual é sua formação?",
	"Ele pode desenvolver um projeto para mim?",
	"Como posso entrar em contato?",
	"Conte uma curiosidade sobre o Samuel.",
];
export const greeting =
	"Olá! 👋 Eu sou a SAM.IA, assistente virtual do Samuel.\n\nConheço um pouco sobre a trajetória dele, suas experiências, os projetos que desenvolveu e as tecnologias com que trabalha.\n\nFique à vontade para perguntar o que quiser sobre ele! 😊";
