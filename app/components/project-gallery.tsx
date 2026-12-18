import { sitePath } from "../lib/site-path";
import Image from "next/image";
import type { Project } from "../data/projects";

export function ProjectPreview({ project }: { project: Project }) {
  return (
    <div className={`project-preview tone-${project.tone}`}>
      {project.image ? (
        <Image
          src={sitePath(project.image)}
          alt={project.imageAlt ?? `Imagem ilustrativa da interface do projeto ${project.title}`}
          fill
          sizes="(max-width: 720px) 92vw, 660px"
          className="project-image"
        />
      ) : (
        <div className="project-illustration" aria-label="Composição ilustrativa do projeto">
          <span className="illustration-topline">&lt; Visão do projeto /&gt;</span>
          <span className="illustration-mark" aria-hidden="true">{project.illustration}</span>
          <span className="illustration-lines" aria-hidden="true"><i /><i /><i /></span>
          <span className="illustration-caption">Conceito visual · ilustrativo</span>
        </div>
      )}
      <span className="project-category">{project.category}</span>
    </div>
  );
}

export function ProjectDetails({ project }: { project: Project }) {
  return <>
    <ProjectPreview project={project} />
    {project.imageNote && <small>{project.imageNote}</small>}
    <p>{project.summary}</p>
    <p>{project.description}</p>
    {project.technologies.length > 0 && <h3>Tecnologias e ferramentas</h3>}
    <div className="dialog-tags">
      {project.technologies.map(tech => <span key={tech}>{tech}</span>)}
    </div>
    {project.url ? (
      <a href={project.url} target="_blank" rel="noopener noreferrer">
        Visitar site ↗<span className="sr-only"> (abre em uma nova aba)</span>
      </a>
    ) : <small>O acesso à aplicação não está disponível ao público.</small>}
  </>;
}
