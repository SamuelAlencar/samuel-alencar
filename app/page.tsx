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
const educationNotes: Record<string, { text: string; label: string; url: string }> = {
  SENAC: {
    text: "O edital de 2025 do Centro Universitário Senac inclui Desenvolvimento Web entre as especializações oferecidas a distância. Um exemplo dessa área no meu trabalho foi o Venda Cantada: a interface registra a intenção de compra, a API aplica as regras comerciais e o banco de dados guarda as informações usadas nos relatórios.",
    label: "Senac · edital de pós-graduação de 2025 (PDF)",
    url: "https://www1.sp.senac.br/hotsites/ead/Edital%20033_2025%20P%C3%B3s-gradua%C3%A7%C3%A3o%20EAD%20_Entrada%204-Turma_out_25.docx.pdf#page=7",
  },
  "UNIBAN · Campus Osasco": {
    text: "As diretrizes do Enade de 2008 situam Sistemas de Informação na relação entre tecnologia e organização. Isso envolve entender quais dados um processo exige, projetar uma solução e validar se ela atende às pessoas que a utilizam. Na minha trajetória, esse trabalho aparece no desenho do portal de pós-venda do Carrefour para a equipe de atendimento.",
    label: "Inep · perfil de Sistemas de Informação no Enade de 2008 (PDF)",
    url: "https://download.inep.gov.br/download/superior/enade/Diretrizes%20Enade/Diretrizes_Computacao_n_126.pdf#page=4",
  },
  Rocketseat: {
    text: "O material público da Rocketseat sobre Node.js explica como executar tarefas assíncronas, tratar erros e processar dados em partes com streams. Em uma API, por exemplo, uma consulta ao banco pode aguardar a resposta enquanto o servidor continua recebendo outras requisições.",
    label: "Rocketseat · fundamentos de Node.js",
    url: "https://www.rocketseat.com.br/produtos/desenvolvimento/fundamentos-do-nodejs",
  },
  Alura: {
    text: "A Alura usa um formulário de login para explicar componentes em React. As propriedades permitem reutilizar um mesmo campo para e-mail e senha. O estado acompanha o valor digitado, e os eventos conectam as ações da pessoa à interface.",
    label: "Alura · construção de componentes com JSX",
    url: "https://www.alura.com.br/conteudo/react-construindo-componentes-jsx",
  },
  Impacta: {
    text: "Os cursos do meu currículo mostram a passagem de JavaScript e jQuery na web para interfaces com React e aplicativos com React Native. O guia público da Impacta ilustra essa última etapa com componentes nativos e gerenciamento de estado: telas diferentes de um aplicativo podem consultar e atualizar os mesmos dados usando Redux.",
    label: "Impacta · guia de desenvolvimento full stack, disciplina de React Native (PDF)",
    url: "https://digital.impacta.com.br/hubfs/IMPACTA-GUIA-DO-CURSO/Guia-Do-Curso-Full-Stack-Development.pdf#page=43",
  },
};
function EducationNote({school}: {school:string}) {
  const note = educationNotes[school];
  return note && <aside><p>{note.text}</p><a href={note.url} target="_blank" rel="noopener noreferrer">{note.label} ↗</a></aside>;
}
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
          highlights: job.highlights, preview: job.technologies,
          detail: <Experience job={job} />,
        })),
        projetos: projects.map(project => ({
          id: project.id, title: project.title, category: project.category,
          image: project.image, summary: project.summary, preview: project.technologies,
          narrative: project.description,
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
            narrative: item.context,
            reference: <EducationNote school={item.school}/>,
            detail: <><p>{item.degree} · {item.period}</p><p>{item.context}</p><EducationNote school={item.school}/>{studies}</>,
          })),
          ...schools.map(school => {
            const list = courses.filter(course => course.school === school);
            return {
              id: school, title: school, meta: list.length === 1 ? "1 curso" : list.length + " cursos",
              highlights: [...list].sort((a,b)=>a.year.localeCompare(b.year)).map(course=>course.year+" · "+course.title),
              reference: <EducationNote school={school}/>,
              detail: <>
                <ul>{list.map(course => <li key={course.title}>{course.title} · {course.year}</li>)}</ul>
                <EducationNote school={school}/>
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
            detail: <><p>{profile.fullName} · Desenvolvedor Full Stack Sênior | Software Engineer</p>
              <a href={sitePath("/curriculo-samuel-alencar.pdf")} download>Baixar currículo ↓</a></>,
          },
        ],
      }} />
    </main>
  </div>;
}
