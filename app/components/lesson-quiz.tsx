"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Question = { id: string; title: string; prompt: string; options: Array<{ id: string; label: string }> };

function parseQuestions(content: string): Question[] {
  return content.split(/^###\s+Questão\s+/m).slice(1).map((part, index) => {
    const [heading = `Questão ${index + 1}`, ...rest] = part.split("\n");
    const body = rest.join("\n").replace(/\nResposta:\s*[\s\S]*$/, "").replace(/\n---\s*$/, "").trim();
    const lines = body.split("\n"); const firstOption = lines.findIndex((line) => /^-\s+[A-D]\)\s+/.test(line));
    const prompt = (firstOption < 0 ? lines : lines.slice(0, firstOption)).join(" ").replace(/\s+/g, " ").trim();
    const options: Array<{ id: string; label: string }> = []; let option: { id: string; label: string } | undefined;
    if (firstOption >= 0) for (const line of lines.slice(firstOption)) {
      const match = line.match(/^-\s+([A-D])\)\s+(.+)/);
      if (match) { option = { id: match[1], label: match[2] }; options.push(option); }
      else if (option && line.trim() && !/^---/.test(line)) option.label += ` ${line.trim()}`;
    }
    return { id: `q-${index + 1}`, title: `Questão ${heading.trim()}`, prompt, options };
  });
}

export default function LessonQuiz({ content, storageKey, answerKey }: { content: string; storageKey: string; answerKey: string[] }) {
  const questions = useMemo(() => parseQuestions(content), [content]);
  const [answers, setAnswers] = useState<Record<string, string>>({}); const [saved, setSaved] = useState(false); const [ready, setReady] = useState(false); const resultDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { try { setAnswers(JSON.parse(localStorage.getItem(storageKey) ?? "{}")); } catch { /* O questionário continua sem persistência. */ } setReady(true); }, [storageKey]);
  function update(id: string, answer: string) { setAnswers((current) => ({ ...current, [id]: answer })); setSaved(false); }
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(answers)); } catch { /* A resposta permanece disponível nesta página. */ } setSaved(true); resultDialog.current?.showModal(); }
  const answered = questions.filter((question) => answers[question.id]?.trim()).length;
  const objective = questions.filter((question) => question.options.length); const openEnded = questions.length - objective.length;
  const correct = objective.filter((question, index) => answers[question.id] === answerKey[index]).length;
  const grade = objective.length ? Math.round((correct / objective.length) * 100) : 0;
  return <section className="lesson-quiz" aria-labelledby="quiz-title"><header><span className="section-index">QUESTIONÁRIO</span><h2 id="quiz-title">Exercícios de fixação</h2><p>Responda sem consultar o material inicialmente. Suas respostas ficam salvas neste navegador; o conteúdo original não inclui gabarito.</p></header><form onSubmit={(event) => { event.preventDefault(); save(); }}>
    {questions.map((question, index) => <fieldset key={question.id}><legend className="sr-only">{question.title}</legend><div className="quiz-question"><span className="quiz-number">{String(index + 1).padStart(2, "0")}</span><div><p>{question.prompt}</p>{question.options.length ? <div className="quiz-options">{question.options.map((option) => <label key={option.id}><input type="radio" name={question.id} value={option.id} checked={answers[question.id] === option.id} onChange={() => update(question.id, option.id)} /><span><b>{option.id}</b>{option.label}</span></label>)}</div> : <textarea value={answers[question.id] ?? ""} onChange={(event) => update(question.id, event.target.value)} placeholder="Escreva sua resposta" rows={7} />}</div></div></fieldset>)}
    <footer><p aria-live="polite">{answered} de {questions.length} respostas preenchidas{saved ? " · respostas salvas" : ""}.</p><button className="button button-primary" type="submit">Enviar respostas</button></footer>
  </form>{ready && <button type="button" className="quiz-reset" onClick={() => { setAnswers({}); setSaved(false); try { localStorage.removeItem(storageKey); } catch { /* Sem armazenamento disponível. */ } }}>Limpar respostas</button>}<dialog className="quiz-result" ref={resultDialog} aria-labelledby="quiz-result-title"><div><span className="section-index">RESULTADO DA AVALIAÇÃO</span><h2 id="quiz-result-title">{correct} acertos de {objective.length}</h2><p>Você acertou <strong>{grade}%</strong> das questões objetivas e respondeu {answered} de {questions.length} questões no total.</p><dl><div><dt>{correct}</dt><dd>acertos</dd></div><div><dt>{objective.length - correct}</dt><dd>erros ou em branco</dd></div><div><dt>{openEnded}</dt><dd>revisão manual</dd></div></dl><p className="quiz-result-feedback">{grade >= 80 ? "Excelente resultado! Você demonstrou domínio dos conceitos objetivos deste módulo." : grade >= 60 ? "Bom progresso. Revise os tópicos ligados às questões que ficaram incorretas antes de avançar." : "Vale retomar o material do módulo e tentar novamente: a prática vai consolidar os conceitos."} {openEnded ? "As respostas discursivas e estudos de caso precisam de revisão manual." : ""}</p><button className="button button-primary" type="button" onClick={() => resultDialog.current?.close()}>Continuar estudando</button></div></dialog></section>;
}
