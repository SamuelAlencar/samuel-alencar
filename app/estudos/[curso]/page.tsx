import Link from "next/link";
import { notFound } from "next/navigation";
import Navigation from "../../components/navigation";
import { getAllLessons, getCourse, lessonHref, studyCourses } from "../../data/studies";

export function generateStaticParams() {
  return studyCourses.map(course => ({ curso: course.slug }));
}

export default async function CoursePage({ params }: { params: Promise<{ curso: string }> }) {
  const { curso } = await params; const course = getCourse(curso); if (!course) notFound(); const first = getAllLessons(course)[0];
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Navigation /><main id="conteudo" className="course-page container"><Link className="back-link" href="/estudos">← Voltar ao catálogo</Link><header className="course-hero"><span className="section-index">FORMAÇÃO</span><h1>{course.title}</h1><p>{course.description}</p><Link className="button button-primary" href={lessonHref(course, first.module, first.lesson)}>Começar curso <span aria-hidden="true">↗</span></Link></header><section className="course-overview"><h2>Sobre o curso</h2><p>{course.overview}</p><div className="course-stats"><span>{course.modules.length} módulos</span><span>{getAllLessons(course).length} aulas</span><span>{course.level}</span></div></section><section className="curriculum" aria-labelledby="curriculum-title"><span className="section-index">CONTEÚDO</span><h2 id="curriculum-title">Módulos e aulas</h2>{course.modules.map((module, index) => { const lesson = module.lessons[0]; if (!lesson) return null; return <Link className="curriculum-module" key={module.slug} href={lessonHref(course, module, lesson)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{module.title.replace(/^Módulo \d+ — /, "")}</strong><small>{lesson.duration} · {lesson.modality}</small><b aria-hidden="true">↗</b></Link>; })}</section></main></>;
}
