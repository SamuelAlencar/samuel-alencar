"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { getStudyUserId } from "../lib/supabase/browser";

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

export default function LessonQuiz({ content, storageKey, courseSlug, lessonSlug, answerKey }: { content: string; storageKey: string; courseSlug: string; lessonSlug: string; answerKey: string[] }) {
  // Questões sem alternativas são dissertativas; elas não fazem parte do
  // questionário apresentado na rota de estudos.
  const questions = useMemo(() => parseQuestions(content).filter((question) => question.options.length > 0), [content]);
  const [answers, setAnswers] = useState<Record<string, string>>({}); const [currentQuestion, setCurrentQuestion] = useState(0); const [email, setEmail] = useState(""); const [submissionError, setSubmissionError] = useState(""); const [isSubmitting, setIsSubmitting] = useState(false); const [saved, setSaved] = useState(false); const [ready, setReady] = useState(false); const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "synced" | "error">("local"); const emailDialog = useRef<HTMLDialogElement>(null); const resultDialog = useRef<HTMLDialogElement>(null); const responseWriteQueue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    let active = true;
    async function loadAnswers() {
      try { const localAnswers = JSON.parse(localStorage.getItem(storageKey) ?? "{}"); if (active) setAnswers(localAnswers); } catch { /* Sem fallback local disponível. */ }
      const { supabase, userId, error } = await getStudyUserId();
      if (!active || !supabase || !userId) { if (error) setSyncStatus("error"); setReady(true); return; }
      const { data, error: loadError } = await supabase.from("study_quiz_responses").select("question_id, answer").eq("user_id", userId).eq("course_slug", courseSlug).eq("lesson_slug", lessonSlug);
      if (!active) return;
      if (loadError) setSyncStatus("error");
      else if (data?.length) { const remoteAnswers = Object.fromEntries(data.map((row) => [row.question_id as string, row.answer as string])); setAnswers(remoteAnswers); try { localStorage.setItem(storageKey, JSON.stringify(remoteAnswers)); } catch { /* O banco segue como fonte dos dados. */ } setSyncStatus("synced"); }
      else setSyncStatus("synced");
      setReady(true);
    }
    void loadAnswers();
    return () => { active = false; };
  }, [courseSlug, lessonSlug, storageKey]);
  async function update(id: string, answer: string) {
    const nextAnswers = { ...answers, [id]: answer };
    setAnswers(nextAnswers); setSaved(false);
    try { localStorage.setItem(storageKey, JSON.stringify(nextAnswers)); } catch { /* O banco continua sendo a fonte persistente. */ }
    setSyncStatus("syncing");
    responseWriteQueue.current = responseWriteQueue.current.catch(() => undefined).then(async () => {
      const { supabase, userId, error } = await getStudyUserId();
      if (!supabase || !userId) { setSyncStatus(error ? "error" : "local"); return; }
      const { error: writeError } = await supabase.from("study_quiz_responses").upsert({ user_id: userId, course_slug: courseSlug, lesson_slug: lessonSlug, question_id: id, answer, updated_at: new Date().toISOString() }, { onConflict: "user_id,course_slug,lesson_slug,question_id" });
      setSyncStatus(writeError ? "error" : "synced");
    });
    await responseWriteQueue.current;
  }
  async function save(submissionEmail: string) {
    await responseWriteQueue.current;
    try { localStorage.setItem(storageKey, JSON.stringify(answers)); } catch { /* A resposta permanece disponível nesta página. */ }
    setSyncStatus("syncing");
    const { supabase, userId, error } = await getStudyUserId();
    const answered = questions.filter((question) => answers[question.id]?.trim()).length;
    const correct = questions.filter((question, index) => answers[question.id] === answerKey[index]).length;
    const scorePercent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    if (!supabase || !userId) { setSyncStatus(error ? "error" : "local"); setSubmissionError("Não foi possível conectar à sessão de estudos. Tente novamente em instantes."); return false; }
    else {
      const rows = Object.entries(answers).filter(([, answer]) => answer.trim()).map(([question_id, answer]) => ({ user_id: userId, course_slug: courseSlug, lesson_slug: lessonSlug, question_id, answer, updated_at: new Date().toISOString() }));
      const profileWrite = await supabase.from("study_profiles").upsert({ user_id: userId, email: submissionEmail.toLowerCase(), updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      const responseWrite = profileWrite.error ? { error: profileWrite.error } : rows.length ? await supabase.from("study_quiz_responses").upsert(rows, { onConflict: "user_id,course_slug,lesson_slug,question_id" }) : { error: null };
      const attemptWrite = responseWrite.error ? { error: responseWrite.error } : await supabase.from("study_quiz_attempts").insert({ user_id: userId, email: submissionEmail.toLowerCase(), course_slug: courseSlug, lesson_slug: lessonSlug, answers, answered_count: answered, correct_count: correct, question_count: questions.length, score_percent: scorePercent });
      const progressWrite = attemptWrite.error ? { error: attemptWrite.error } : await supabase.from("study_lesson_progress").upsert({ user_id: userId, course_slug: courseSlug, lesson_slug: lessonSlug, last_slide: 1, completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "user_id,course_slug,lesson_slug" });
      if (progressWrite.error) { setSyncStatus("error"); setSubmissionError("Não foi possível registrar sua entrega. Confira a conexão e tente novamente."); return false; }
      setSyncStatus("synced");
    }
    setSaved(true); return true;
  }
  const answered = questions.filter((question) => answers[question.id]?.trim()).length;
  const remaining = questions.length - answered;
  const correct = questions.filter((question, index) => answers[question.id] === answerKey[index]).length;
  const grade = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  const question = questions[currentQuestion];
  const persistenceText = syncStatus === "syncing" ? "Sincronizando respostas…" : syncStatus === "synced" ? "Respostas salvas na sua sessão de estudos." : syncStatus === "error" ? "Não foi possível sincronizar agora; as respostas seguem neste navegador." : "As respostas ficam neste navegador até a sessão Supabase ser configurada.";
  async function submitWithEmail(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmissionError(""); setIsSubmitting(true); const success = await save(email.trim()); setIsSubmitting(false); if (success) { emailDialog.current?.close(); resultDialog.current?.showModal(); } }
  return <section className="lesson-quiz" aria-labelledby="quiz-title"><header><span className="section-index">QUESTIONÁRIO</span><p>Responda sem consultar o material inicialmente. {persistenceText}</p></header><form onSubmit={(event) => { event.preventDefault(); setSubmissionError(""); emailDialog.current?.showModal(); }}>
    <div className="quiz-progress" aria-live="polite"><div><strong>{answered} respondidas</strong><span>{remaining} {remaining === 1 ? "falta" : "faltam"}</span></div><ol aria-label="Status das questões">{questions.map((item, index) => <li key={item.id}><button type="button" onClick={() => setCurrentQuestion(index)} className={`${index === currentQuestion ? "is-current" : ""} ${answers[item.id]?.trim() ? "is-answered" : ""}`} aria-current={index === currentQuestion ? "step" : undefined} aria-label={`Questão ${index + 1}: ${answers[item.id]?.trim() ? "respondida" : "pendente"}`}>{index + 1}<span className="sr-only">: {answers[item.id]?.trim() ? "respondida" : "pendente"}</span></button></li>)}</ol></div>
    {question && <fieldset key={question.id}><legend className="sr-only">{question.title}</legend><div className="quiz-question"><span className="quiz-number">{String(currentQuestion + 1).padStart(2, "0")}</span><div><p>{question.prompt}</p><div className="quiz-options">{question.options.map((option) => <label key={option.id}><input type="radio" name={question.id} value={option.id} checked={answers[question.id] === option.id} onChange={() => { void update(question.id, option.id); }} /><span><b>{option.id}</b>{option.label}</span></label>)}</div></div></div></fieldset>}
    <footer><div className="quiz-question-navigation"><button type="button" onClick={() => setCurrentQuestion((index) => Math.max(0, index - 1))} disabled={currentQuestion === 0}>← Anterior</button><span>Questão {currentQuestion + 1} de {questions.length}</span><button type="button" onClick={() => setCurrentQuestion((index) => Math.min(questions.length - 1, index + 1))} disabled={currentQuestion === questions.length - 1}>Próxima →</button></div><button className="button button-primary" type="submit">Finalizar avaliação</button></footer>
  </form>{ready && <button type="button" className="quiz-reset" onClick={async () => { setAnswers({}); setSaved(false); try { localStorage.removeItem(storageKey); } catch { /* Sem armazenamento disponível. */ } const { supabase, userId } = await getStudyUserId(); if (supabase && userId) { const { error } = await supabase.from("study_quiz_responses").delete().eq("user_id", userId).eq("course_slug", courseSlug).eq("lesson_slug", lessonSlug); setSyncStatus(error ? "error" : "synced"); } }}>Limpar respostas</button>}<dialog className="quiz-email-dialog" ref={emailDialog} aria-labelledby="quiz-email-title"><form method="dialog" onSubmit={submitWithEmail}><span className="section-index">FINALIZAR AVALIAÇÃO</span><h2 id="quiz-email-title">Para quem registramos esta entrega?</h2><p>Informe seu e-mail para salvar suas respostas e o resultado desta avaliação.</p><label htmlFor="quiz-email">E-mail</label><input id="quiz-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="voce@exemplo.com" /><p className="quiz-submit-error" role="alert">{submissionError}</p><div><button type="button" onClick={() => emailDialog.current?.close()} disabled={isSubmitting}>Cancelar</button><button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Enviando…" : "Enviar respostas"}</button></div></form></dialog><dialog className="quiz-result" ref={resultDialog} aria-labelledby="quiz-result-title"><div><span className="section-index">RESULTADO DA AVALIAÇÃO</span><h2 id="quiz-result-title">{correct} acertos de {questions.length}</h2><p>Você acertou <strong>{grade}%</strong> das questões e respondeu {answered} de {questions.length} no total.</p><dl><div><dt>{correct}</dt><dd>acertos</dd></div><div><dt>{questions.length - correct}</dt><dd>erros ou em branco</dd></div></dl><p className="quiz-result-feedback">{grade >= 80 ? "Excelente resultado! Você demonstrou domínio dos conceitos deste módulo." : grade >= 60 ? "Bom progresso. Revise os tópicos ligados às questões que ficaram incorretas antes de avançar." : "Vale retomar o material do módulo e tentar novamente: a prática vai consolidar os conceitos."}</p><button className="button button-primary" type="button" onClick={() => resultDialog.current?.close()}>Continuar estudando</button></div></dialog></section>;
}
