import Link from "next/link";
import { notFound } from "next/navigation";
import LessonSidebar from "../../../../components/lesson-sidebar";
import LessonSlides from "../../../../components/lesson-slides";
import Navigation from "../../../../components/navigation";
import { getAllLessons, getCourse, getLesson, getLessonContent, lessonHref, quizAnswerKeys, studyCourses } from "../../../../data/studies";

export function generateStaticParams() {
  return studyCourses.flatMap(course =>
    getAllLessons(course).map(({ module, lesson }) => ({
      curso: course.slug,
      modulo: module.slug,
      aula: lesson.slug,
    }))
  );
}

export default async function LessonPage({ params }: { params: Promise<{ curso: string; modulo: string; aula: string }> }) {
  const { curso, modulo, aula } = await params; const course = getCourse(curso); const found = course && getLesson(course, modulo, aula); if (!course || !found) notFound();
  const all = getAllLessons(course); const position = all.findIndex((item) => item.lesson.slug === found.lesson.slug); const previous = all[position - 1], next = all[position + 1];
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Navigation /><main id="conteudo" className="lesson-shell container"><LessonSidebar><Link className="back-link" href={`/estudos/${course.slug}`}>← Detalhes do curso</Link><CourseIndex course={course} active={found.lesson.slug} /></LessonSidebar><details className="mobile-course-index"><summary>Índice do curso <span>{position + 1}/{all.length}</span></summary><CourseIndex course={course} active={found.lesson.slug} /></details><article className="lesson-page"><header><span className="section-index">{found.module.title.split(" — ")[0]} · AULA {String(position + 1).padStart(2, "0")}</span><h1>{found.lesson.title}</h1><p>{found.lesson.duration} · {found.lesson.level} · {found.lesson.modality}</p></header><LessonSlides content={getLessonContent(found.lesson)} storageKey={`study-answers-${course.slug}-${found.lesson.slug}`} courseSlug={course.slug} lessonSlug={found.lesson.slug} answerKey={quizAnswerKeys[found.lesson.slug] ?? []} />{found.lesson.hasExercise && <section className="lesson-material"><h2>Material complementar</h2><p>O exercício de fundamentos foi incluído ao final desta aula, conforme o material original.</p></section>}<nav className="lesson-pagination" aria-label="Navegação entre aulas">{previous ? <Link href={lessonHref(course, previous.module, previous.lesson)}><span>← Aula anterior</span><strong>{previous.lesson.title}</strong></Link> : <span />}{next ? <Link href={lessonHref(course, next.module, next.lesson)}><span>Próxima aula →</span><strong>{next.lesson.title}</strong></Link> : <span />}</nav></article></main></>;
}
function CourseIndex({ course, active }: { course: NonNullable<ReturnType<typeof getCourse>>; active: string }) { return <nav className="course-index" aria-label="Índice do curso">{course.modules.map((module, index) => { const lesson = module.lessons[0]; if (!lesson) return null; return <div key={module.slug}><Link href={lessonHref(course, module, lesson)} className={`course-index-module ${lesson.slug === active ? "is-current" : ""}`} aria-current={lesson.slug === active ? "page" : undefined}>{String(index + 1).padStart(2, "0")} · {module.title.replace(/^Módulo \d+ — /, "")}</Link></div>; })}</nav>; }
