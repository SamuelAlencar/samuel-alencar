"use client";

import { Fragment, type ReactNode } from "react";

function inline(value: string) {
  const parts = value.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^\)]+\))/g);
  return parts.map((part, index) => {
    if (/^\*\*/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (/^`/.test(part)) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^\)]+)\)$/);
    if (link) return <a key={index} href={link[2]} target={link[2].startsWith("http") ? "_blank" : undefined} rel="noreferrer">{link[1]}</a>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export default function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r/g, "").split("\n"); const nodes: ReactNode[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (/^(```|~~~)/.test(line)) { const code: string[] = []; const language = line.slice(3); i++; while (i < lines.length && !/^(```|~~~)/.test(lines[i])) code.push(lines[i++]); i++; nodes.push(<pre key={i}><span>{language}</span><code>{code.join("\n")}</code></pre>); continue; }
    const heading = line.match(/^(#{1,4})\s+(.+)/); if (heading) { const Tag = `h${heading[1].length}` as "h1"; nodes.push(<Tag key={i}>{inline(heading[2])}</Tag>); i++; continue; }
    if (/^---+$/.test(line.trim())) { nodes.push(<hr key={i++} />); continue; }
    if (/^[-*+]\s+/.test(line)) { const values: string[] = []; while (i < lines.length && /^[-*+]\s+/.test(lines[i])) values.push(lines[i++].replace(/^[-*+]\s+/, "")); nodes.push(<ul key={i}>{values.map((value, n) => <li key={n}>{inline(value)}</li>)}</ul>); continue; }
    if (/^\d+\.\s+/.test(line)) { const values: string[] = []; while (i < lines.length && /^\d+\.\s+/.test(lines[i])) values.push(lines[i++].replace(/^\d+\.\s+/, "")); nodes.push(<ol key={i}>{values.map((value, n) => <li key={n}>{inline(value)}</li>)}</ol>); continue; }
    if (line.startsWith("|")) { const rows: string[][] = []; while (i < lines.length && lines[i].startsWith("|")) { if (!/^\|?\s*:?-+/.test(lines[i])) rows.push(lines[i].split("|").slice(1, -1).map((cell) => cell.trim())); i++; } nodes.push(<div className="table-wrap" key={i}><table><tbody>{rows.map((row, n) => <tr key={n}>{row.map((cell, x) => n === 0 ? <th key={x}>{inline(cell)}</th> : <td key={x}>{inline(cell)}</td>)}</tr>)}</tbody></table></div>); continue; }
    if (!line.trim()) { i++; continue; }
    const paragraph: string[] = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4})\s|^(```|~~~)|^[-*+]\s+|^\d+\.\s+|^\|/.test(lines[i])) paragraph.push(lines[i++]); nodes.push(<p key={i}>{inline(paragraph.join(" ").replace(/ {2,}/g, " "))}</p>);
  }
  return <article className="markdown-content">{nodes}</article>;
}
