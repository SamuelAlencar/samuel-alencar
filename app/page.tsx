import { sitePath } from "./lib/site-path";
import PortfolioScene from "./components/portfolio-scene";
import { ProjectDetails, ProjectPreview } from "./components/project-gallery";
import Skills from "./components/skills";
import ContactActions from "./components/contact-actions";
import { courses, education, experiences, profile, skillGroups } from "./data/portfolio";
import { projects } from "./data/projects";
import styles from "./portfolio.module.css";

const covers: Record<string, string> = {
  "tok-stok-dev": "tokstok",
  "sesc-sp": "sesc-bilheteria",
  "caoa-chery": "caoa-dashboards",
  "salon-line": "salon-line",
  carrefour: "carrefour",
};

function Experience({ job }: { job: (typeof experiences)[number] }) {
  const cover = projects.find(project => project.id === covers[job.id]);
  return <>
    {cover && <ProjectPreview project={cover} />}
    <h3>{job.role}</h3>
    <p>{job.description}</p>
    <ul>{job.highlights.map(text => <li key={text}>{text}</li>)}</ul>
    <div className="dialog-tags">
      {job.technologies.map(tech => <span key={tech}>{tech}</span>)}
    </div>
    <a href={sitePath("/curriculo-samuel-alencar.pdf")} download>Baixar currículo ↓</a>
  </>;
}

const schools = [...new Set(courses.map(course => course.school))];
const studies = <a href={sitePath("/estudos")}>Área de estudos →</a>;
const english = "Tenho leitura técnica intermediária e escrita básica em inglês. Ainda não uso o idioma em conversas profissionais.";
const channels = [
  { title: "LinkedIn", href: profile.linkedin, text: "Acompanhe minha trajetória profissional e entre em contato pelo LinkedIn." },
  { title: "GitHub", href: profile.github, text: "Explore meus repositórios e projetos de código aberto." },
  { title: "WhatsApp", href: profile.whatsapp, text: profile.phone },
];

export default function Home() {
  return <div className={styles.portfolio}>
    <a className="skip-link" href="#experiencias">Pular para as experiências</a>
    <main id="conteudo">
      <PortfolioScene networks={{
        experiencias: experiences.map(job => ({
          id: job.id,
          title: job.id === "tok-stok-marketing" ? "Tok&Stok · Marketing" :
            job.id === "tok-stok-dev" ? "Tok&Stok · Web" : job.company,
          meta: job.period, summary: job.description, subtitle: job.role,
          detail: <Experience job={job} />,
        })),
        projetos: projects.map(project => ({
          id: project.id, title: project.title, category: project.category,
          image: project.image, summary: project.summary, preview: project.technologies,
          meta: project.category + " · " + project.status,
          detail: <ProjectDetails project={project} />,
        })),
        habilidades: skillGroups.map(group => ({
          id: group.id, title: group.label, preview: group.skills.slice(0, 6), summary: group.application,
          detail: <Skills group={group} />,
        })),
        formacao: [
          ...education.map(item => ({
            id: item.school, title: item.school, meta: item.period, summary: item.degree,
            detail: <><p>{item.degree}</p>{studies}</>,
          })),
          ...schools.map(school => {
            const list = courses.filter(course => course.school === school);
            return {
              id: school, title: school, summary: list.map(course => course.title).join(" · "), meta: list.length === 1 ? "1 curso" : list.length + " cursos",
              detail: <>
                <ul>{list.map(course => <li key={course.title}>{course.title} · {course.year}</li>)}</ul>
                {studies}
              </>,
            };
          }),
          {
            id: "ingles", title: "Inglês", meta: "Idiomas", summary: english,
            detail: <p>{english}</p>,
          },
        ],
        contato: [
          {
            id: "email", title: "E-mail", meta: profile.location,
            detail: <>
              <p>Quer conversar sobre desenvolvimento full stack, modernização de sistemas ou e-commerce? Escreva para mim.</p>
              <ContactActions />
            </>,
          },
          ...channels.map(channel => ({
            id: channel.title, title: channel.title,
            detail: <>
              <p>{channel.text}</p>
              <a href={channel.href} target="_blank" rel="noopener noreferrer">Abrir {channel.title} ↗</a>
            </>,
          })),
          {
            id: "cv", title: "Currículo", meta: "PDF",
            detail: <><p>Samuel do Nascimento de Alencar · Desenvolvedor Full Stack Sênior | Software Engineer</p>
              <a href={sitePath("/curriculo-samuel-alencar.pdf")} download>Baixar currículo ↓</a></>,
          },
        ],
      }} />
    </main>
  </div>;
}
