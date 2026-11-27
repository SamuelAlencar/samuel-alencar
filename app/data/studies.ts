import fs from "node:fs";
import path from "node:path";

export type Lesson = { slug: string; title: string; file: string; duration: string; level: string; modality: string; hasExercise?: boolean };
export type Module = { slug: string; title: string; lessons: Lesson[] };
export type StudyCourse = { slug: string; title: string; description: string; overview: string; level: string; modules: Module[] };

const lessonRows: Array<[string, string, string, string, string, string, boolean?]> = [
  ["fundamentos-e-anatomia", "Fundamentos e anatomia de um agente de IA", "01-fundamentos-e-anatomia.md", "60 a 90 min", "Fundamentos técnicos", "Teórica e conceitual", true],
  ["arquitetura-de-agentes", "Arquitetura e Design Patterns de Agentes de IA", "02-arquitetura-de-agentes.md", "120 a 180 min", "Intermediário", "Teórica e conceitual"],
  ["llm-contexto-e-instrucoes", "LLMs, Context Engineering e Instructions", "03-llm-contexto-e-instrucoes.md", "120 a 180 min", "Intermediário", "Teórica e conceitual com exercícios de projeto"],
  ["tools-e-function-calling", "Tools e Function Calling", "04-tools-e-function-calling.md", "120 a 180 min", "Intermediário", "Teórica e conceitual com exercícios de projeto"],
  ["memoria-estado-e-rag", "Memória, Estado e RAG", "05-memoria-estado-e-rag.md", "120 a 180 min", "Intermediário", "Teórica e conceitual com exercícios de projeto"],
  ["skills-e-mcp", "Skills e MCP", "06-skills-e-mcp.md", "120 a 180 min", "Intermediário", "Teórica e conceitual com exercícios de projeto"],
  ["orquestracao-e-multiagentes", "Orquestração e Sistemas Multiagentes", "07-orquestracao-e-multiagentes.md", "120 a 180 min", "Intermediário a avançado", "Teórica e conceitual com exercícios de projeto"],
  ["seguranca-e-autonomia", "Segurança e Autonomia em Sistemas Agênticos", "08-seguranca-e-autonomia.md", "120 a 180 min", "Intermediário a avançado", "Teórica e conceitual com exercícios de projeto"],
  ["agentes-no-codex", "Estrutura de Agentes no Codex", "09-agentes-no-codex.md", "120 a 180 min", "Intermediário a avançado", "Teórica e prática orientada a projeto"],
  ["primeiro-agente", "Desenvolvimento do Primeiro Agente", "10-primeiro-agente.md", "180 a 240 min", "Intermediário", "Prática guiada"],
  ["sistema-multiagentes", "Desenvolvimento de Sistema Multiagentes", "11-sistema-multiagentes.md", "180 a 240 min", "Avançado", "Prática guiada"],
  ["testes-e-observabilidade", "Testes, Observabilidade e Evals", "12-testes-e-observabilidade.md", "180 a 240 min", "Avançado", "Teórica e prática orientada a qualidade"],
];
const lessons: Lesson[] = lessonRows.map(([slug, title, file, duration, level, modality, hasExercise]) => ({ slug, title, file, duration, level, modality, hasExercise }));

export const studyCourses: StudyCourse[] = [{
  slug: "engenharia-de-agentes-de-ia",
  title: "Engenharia de Agentes de IA",
  description: "Uma formação em fundamentos, arquitetura, contexto, ferramentas, segurança e desenvolvimento de sistemas agênticos com Codex.",
  overview: "Do entendimento da anatomia de um agente até a construção e avaliação de sistemas multiagentes, a formação reúne conteúdo conceitual, projetos práticos, exemplos de código e exercícios de fixação.",
  level: "Do fundamento ao avançado",
  modules: lessons.map((lesson, index) => ({ slug: `modulo-${String(index + 1).padStart(2, "0")}`, title: `Módulo ${String(index + 1).padStart(2, "0")} — ${lesson.title}`, lessons: [lesson] })),
}];

export const quizAnswerKeys: Record<string, string[]> = {
  "fundamentos-e-anatomia": ["B", "C", "B", "D", "A", "C", "C", "A", "B"],
  "arquitetura-de-agentes": ["C", "A", "B", "D", "A", "C", "B", "D", "A", "B", "C", "D"],
  "llm-contexto-e-instrucoes": ["B", "C", "B", "C", "B", "C", "B"],
  "tools-e-function-calling": ["B", "B", "B", "C", "B", "C"],
  "memoria-estado-e-rag": ["B", "B", "B", "C", "B", "A"],
  "skills-e-mcp": ["B", "C", "A", "B", "C"],
  "orquestracao-e-multiagentes": ["B", "B", "B", "B", "B"],
  "seguranca-e-autonomia": ["C", "B", "C", "B", "B"],
  "agentes-no-codex": ["B", "B", "C", "C", "B"],
  "primeiro-agente": ["B", "B", "B", "C"],
  "sistema-multiagentes": ["B", "B", "B", "B"],
  "testes-e-observabilidade": ["B", "B", "B", "B"],
};

const contentDirectory = path.join(process.cwd(), "app/content/engenharia-de-agentes-ia");
export function getCourse(slug: string) { return studyCourses.find((course) => course.slug === slug); }
export function getLesson(course: StudyCourse, moduleSlug: string, lessonSlug: string) {
  const module = course.modules.find((item) => item.slug === moduleSlug);
  const lesson = module?.lessons.find((item) => item.slug === lessonSlug);
  return module && lesson ? { module, lesson } : undefined;
}
export function getLessonContent(lesson: Lesson) {
  const content = fs.readFileSync(path.join(contentDirectory, lesson.file), "utf8");
  const completeContent = lesson.hasExercise ? `${content}\n\n---\n\n${fs.readFileSync(path.join(contentDirectory, "01-exercicio-fundamentos.md"), "utf8")}` : content;
  const lines = completeContent.split("\n").filter((line) => !/^\d+\.\s+Critérios de conclusão\s*$/i.test(line));
  const sectionStart = lines.findIndex((line) => /^##\s+.*Critérios de conclusão\s*$/i.test(line));
  if (sectionStart < 0) return lines.join("\n");
  const sectionEnd = lines.findIndex((line, index) => index > sectionStart && /^##\s+/.test(line));
  return [...lines.slice(0, sectionStart), ...(sectionEnd < 0 ? [] : lines.slice(sectionEnd))].join("\n");
}
export function getAllLessons(course: StudyCourse) { return course.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson }))); }
export function lessonHref(course: StudyCourse, module: Module, lesson: Lesson) { return `/estudos/${course.slug}/${module.slug}/${lesson.slug}`; }
