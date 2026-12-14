"use client";

import { useEffect, useRef } from "react";

export default function ScrollEffects() {
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Web Animations mantém o conteúdo visível mesmo sem JavaScript.
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const play = (element: Element, delay = 0) => {
      if (media.matches) return;
      const animation = element.animate([
        { opacity: .35, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 240, delay, easing: "ease-out", fill: "backwards" });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        play(entry.target, Math.min(index * 25, 75));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${height > 0 ? window.scrollY / height : 0})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(updateProgress); };
    const stopAnimations = () => { if (media.matches) animations.forEach((animation) => animation.cancel()); schedule(); };
    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", stopAnimations);
    return () => { observer.disconnect(); animations.forEach((animation) => animation.cancel()); cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); media.removeEventListener("change", stopAnimations); };
  }, []);

  return <div className="scroll-progress" ref={progress} aria-hidden="true" />;
}
