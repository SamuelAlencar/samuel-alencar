"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import LessonQuiz from "./lesson-quiz";
import MarkdownContent from "./markdown-content";
import { getStudyUserId } from "../lib/supabase/browser";

type Slide = { title: string; content: string };

function getSlideStyle(title: string) {
  if (/Exercícios|Questionário/i.test(title)) return { label: "Avaliação", tone: "assessment", symbol: "check" };
  if (/Sumário/i.test(title)) return { label: "Roteiro", tone: "outline", symbol: "list" };
  if (/Objetivos/i.test(title)) return { label: "Objetivos", tone: "goals", symbol: "target" };
  if (/Segurança|Autonomia/i.test(title)) return { label: "Princípios", tone: "security", symbol: "shield" };
  if (/Arquitetura|Anatomia|Estrutura/i.test(title)) return { label: "Conceito", tone: "architecture", symbol: "nodes" };
  return { label: "Conceito", tone: "concept", symbol: "spark" };
}

function SlideMark({ symbol }: { symbol: string }) {
  if (symbol === "target") return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="7" /><path d="m28 20 12-12M32 8h8v8" /></svg>;
  if (symbol === "nodes") return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="12" cy="14" r="4" /><circle cx="36" cy="14" r="4" /><circle cx="24" cy="34" r="5" /><path d="m15 17 6 12m12-12-6 12M16 14h16" /></svg>;
  if (symbol === "shield") return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 39 11v10c0 10-6.4 17.1-15 22-8.6-4.9-15-12-15-22V11z" /><path d="m17 24 5 5 10-11" /></svg>;
  if (symbol === "check") return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" /><path d="m16 24 5 5 11-12" /></svg>;
  if (symbol === "list") return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 13h18M18 24h18M18 35h18" /><circle cx="11" cy="13" r="1" fill="currentColor" /><circle cx="11" cy="24" r="1" fill="currentColor" /><circle cx="11" cy="35" r="1" fill="currentColor" /></svg>;
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 5 2.7 12.3L38 20l-11.3 2.7L24 35l-2.7-12.3L10 20l11.3-2.7z" /><path d="m38 31 .9 4.1L43 36l-4.1.9L38 41l-.9-4.1L33 36l4.1-.9z" /></svg>;
}

function makeSlides(content: string): Slide[] {
  const sections = content.replace(/\r/g, "").split(/(?=^##\s+)/m);
  return sections.filter((section) => {
    const title = section.match(/^##\s+(.+)/m)?.[1] ?? "";
    return Boolean(section.trim()) && !/crit[eé]rios? de conclus[aã]o/i.test(title);
  }).map((section, index) => {
    const rawTitle = section.match(/^##\s+(.+)/m)?.[1];
    const title = rawTitle ? rawTitle.replace(/^\d+\.\s*/, "") : (index === 0 ? "Introdução" : `Etapa ${index + 1}`);
    return { title, content: section };
  });
}

export default function LessonSlides({ content, storageKey, courseSlug, lessonSlug, answerKey }: { content: string; storageKey: string; courseSlug: string; lessonSlug: string; answerKey: string[] }) {
  const slides = useMemo(() => makeSlides(content), [content]);
  const [current, setCurrent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const presentation = useRef<HTMLElement>(null);
  const goTo = (index: number) => setCurrent(Math.max(0, Math.min(index, slides.length - 1)));

  useEffect(() => {
    const fromHash = Number(window.location.hash.replace("#slide-", ""));
    if (Number.isInteger(fromHash) && fromHash > 0 && fromHash <= slides.length) {
      setCurrent((previous) => previous === fromHash - 1 ? previous : fromHash - 1);
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "ArrowRight") { event.preventDefault(); setCurrent((previous) => Math.min(previous + 1, slides.length - 1)); }
      if (event.key === "ArrowLeft") { event.preventDefault(); setCurrent((previous) => Math.max(previous - 1, 0)); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  useEffect(() => {
    let active = true;
    async function restoreProgress() {
      // Um link direto para um slide sempre tem precedência sobre o ponto salvo.
      if (window.location.hash) return;
      const { supabase, userId } = await getStudyUserId();
      if (!supabase || !userId) return;
      const { data } = await supabase.from("study_lesson_progress").select("last_slide").eq("user_id", userId).eq("course_slug", courseSlug).eq("lesson_slug", lessonSlug).maybeSingle();
      if (active && data?.last_slide) setCurrent(Math.min(Math.max(data.last_slide - 1, 0), slides.length - 1));
    }
    void restoreProgress();
    return () => { active = false; };
  }, [courseSlug, lessonSlug, slides.length]);

  useEffect(() => {
    window.history.replaceState(null, "", `#slide-${current + 1}`);
    document.getElementById("slide-title")?.focus({ preventScroll: true });
  }, [current]);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      const { supabase, userId } = await getStudyUserId();
      if (!supabase || !userId) return;
      await supabase.from("study_lesson_progress").upsert({ user_id: userId, course_slug: courseSlug, lesson_slug: lessonSlug, last_slide: current + 1, updated_at: new Date().toISOString() }, { onConflict: "user_id,course_slug,lesson_slug" });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [courseSlug, current, lessonSlug]);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(document.fullscreenElement === presentation.current);
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await presentation.current?.requestFullscreen();
    } catch { /* Alguns navegadores ou contextos incorporados podem bloquear tela cheia. */ }
  }

  if (!slides.length) return <MarkdownContent content={content} />;
  const slide = slides[current];
  const style = getSlideStyle(slide.title);
  return <section className="lesson-slides" aria-label="Apresentação do módulo" ref={presentation}>
    <div className="slide-toolbar">
      <div><span className="section-index">APRESENTAÇÃO</span><p aria-live="polite">Slide {current + 1} de {slides.length}</p></div>
      <div className="presentation-actions"><label>Ir para <select value={current} onChange={(event) => goTo(Number(event.target.value))}>{slides.map((item, index) => <option value={index} key={item.title}>{index + 1}. {item.title}</option>)}</select></label><button type="button" className="fullscreen-button" onClick={toggleFullscreen} aria-pressed={isFullscreen}>{isFullscreen ? "Sair da tela cheia" : "Tela cheia"}<span aria-hidden="true">{isFullscreen ? "↙" : "↗"}</span></button></div>
    </div>
    <div className="slide-progress" aria-hidden="true"><i style={{ width: `${((current + 1) / slides.length) * 100}%` }} /></div>
    <div className={`slide-stage slide-${style.tone}`}>
      <div className="slide-stage-decoration" aria-hidden="true"><i /><i /><i /></div>
      <header className="slide-stage-header"><div className="slide-mark"><SlideMark symbol={style.symbol} /></div><div><span className="slide-category">{style.label}</span><span className="slide-page">{String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span></div></header>
      <h2 id="slide-title" tabIndex={-1}>{slide.title}</h2>
      {/Exercícios de fixação/i.test(slide.title) ? <LessonQuiz content={slide.content} storageKey={storageKey} courseSlug={courseSlug} lessonSlug={lessonSlug} answerKey={answerKey} /> : <MarkdownContent content={slide.content.replace(/^##\s+.+\n?/, "")} />}
    </div>
    <nav className="slide-navigation" aria-label="Navegação da apresentação">
      <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0}>← Anterior</button>
      <div className="slide-dots" aria-label="Seleção de slide">{slides.map((item, index) => <button type="button" key={item.title} className={index === current ? "is-current" : ""} aria-label={`Ir para o slide ${index + 1}: ${item.title}`} aria-current={index === current ? "step" : undefined} onClick={() => goTo(index)} />)}</div>
      <button type="button" onClick={() => goTo(current + 1)} disabled={current === slides.length - 1}>Próximo →</button>
    </nav>
    <p className="slide-hint">Use as setas ← e → do teclado para navegar pelos slides.</p>
  </section>;
}
