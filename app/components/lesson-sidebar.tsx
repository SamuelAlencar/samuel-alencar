"use client";

import { useState, type ReactNode } from "react";

export default function LessonSidebar({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  return <aside className={`lesson-sidebar ${isOpen ? "" : "is-collapsed"}`}>
    <button type="button" className="sidebar-toggle" aria-expanded={isOpen} aria-controls="course-navigation" onClick={() => setIsOpen((value) => !value)}>
      <span aria-hidden="true">{isOpen ? "←" : "→"}</span><span className="sidebar-toggle-label">{isOpen ? "Ocultar índice" : "Mostrar índice"}</span>
    </button>
    <div id="course-navigation" className="sidebar-content">{children}</div>
  </aside>;
}
