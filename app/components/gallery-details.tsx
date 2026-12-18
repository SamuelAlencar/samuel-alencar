"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./gallery-details.module.css";

export type PortfolioItem = {
  id: string;
  title: string;
  meta?: string;
  category?: string;
  subtitle?: string;
  summary?: string;
  narrative?: string;
  highlights?: string[];
  reference?: ReactNode;
  preview?: string[];
  image?: string;
  detail: ReactNode;
};

type Props = {
  title: string;
  items: PortfolioItem[];
  selected: PortfolioItem;
  onDismiss: () => void;
  onSelect: (item: PortfolioItem) => void;
};

export default function GalleryDetails({ title, items, selected, onDismiss, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const index = items.indexOf(selected);
  const adjacent = (step: number) => items[(index + step + items.length) % items.length];

  useEffect(() => {
    const modal = dialog.current!;
    const previous = document.documentElement.style.overflow;
    const trigger = document.activeElement;
    document.documentElement.style.overflow = "hidden";
    modal.showModal();
    return () => {
      document.documentElement.style.overflow = previous;
      modal.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => { dialog.current?.scrollTo(0, 0); }, [selected]);

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="detail-title"
    onCancel={event => { event.preventDefault(); onDismiss(); }}
    onKeyDown={event => {
      if (event.key === "ArrowRight") onSelect(adjacent(1));
      if (event.key === "ArrowLeft") onSelect(adjacent(-1));
    }}>
    <div className={styles.toolbar}>
      <button type="button" onClick={onDismiss}>×　Fechar</button>
      <span>{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
      <button type="button" aria-label="Anterior" onClick={() => onSelect(adjacent(-1))}>←</button>
      <button type="button" aria-label="Próximo" onClick={() => onSelect(adjacent(1))}>→</button>
    </div>
    <article key={selected.id} className={styles.content}>
      <small>{title} {selected.meta && " / " + selected.meta}</small>
      <h2 id="detail-title" aria-live="polite">{selected.title}</h2>
      {selected.detail}
      <button type="button" className={styles.next} onClick={() => onSelect(adjacent(1))}>
        <small>Próximo →</small>{adjacent(1).title}
      </button>
    </article>
  </dialog>;
}
