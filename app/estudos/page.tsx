import Link from "next/link";
import Navigation from "../components/navigation";
import { getAllLessons, studyCourses } from "../data/studies";

const pageSize = 6;
export default async function Studies({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: rawPage } = await searchParams; const requested = Number(rawPage) || 1;
  const pageCount = Math.max(1, Math.ceil(studyCourses.length / pageSize)); const page = Math.min(Math.max(requested, 1), pageCount);
  const courses = studyCourses.slice((page - 1) * pageSize, page * pageSize);
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Navigation /><main id="conteudo" className="studies-page container">
    <header className="studies-hero"><span className="section-index">ESTUDOS</span><h1>Aprendizado para <span>construir melhor.</span></h1><p>Formações, anotações e materiais para aprofundar a prática de engenharia de software e IA.</p></header>
    <section aria-labelledby="catalogo-title"><div className="catalogue-heading"><div><span className="section-index">CATÁLOGO</span><h2 id="catalogo-title">Cursos disponíveis</h2></div><p>{studyCourses.length} {studyCourses.length === 1 ? "curso" : "cursos"} no catálogo</p></div><div className="course-grid">{courses.map((course) => { const lessons = getAllLessons(course); return <article className="course-card" key={course.slug}><span className="course-card-index">FORMAÇÃO</span><h3>{course.title}</h3><p>{course.description}</p><dl><div><dt>{course.modules.length}</dt><dd>módulos</dd></div><div><dt>{lessons.length}</dt><dd>aulas</dd></div><div><dt>{course.level}</dt><dd>nível</dd></div></dl><Link className="button button-primary" href={`/estudos/${course.slug}`}>Ver curso <span aria-hidden="true">↗</span></Link></article>; })}</div>
    {pageCount > 1 && <nav className="pagination" aria-label="Paginação do catálogo">{Array.from({ length: pageCount }, (_, index) => <Link key={index} href={index ? `/estudos?page=${index + 1}` : "/estudos"} aria-current={page === index + 1 ? "page" : undefined}>{index + 1}</Link>)}</nav>}
    </section></main></>;
}
