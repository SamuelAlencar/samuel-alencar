import type { skillGroups } from "../data/portfolio";

export default function Skills({ group }: { group: (typeof skillGroups)[number] }) {
  return <>
    <div className="dialog-tags">
      {group.skills.map(skill => <span key={skill}>{skill}</span>)}
    </div>
    <h3>Aplicação prática</h3>
    <p>{group.application}</p>
  </>;
}
