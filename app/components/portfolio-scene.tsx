"use client";

import { sitePath } from "../lib/site-path";
import { profile } from "../data/portfolio";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icon } from "./ui-icon";
import GalleryDetails, { type PortfolioItem } from "./gallery-details";
import { createTunnelLights } from "./tunnel-lights";
import { AssistantWidget } from "./assistant-widget";
import { createIdleVisit } from "./guide-idle-visit";
import styles from "./portfolio-scene.module.css";

const titles = {
  apresentacao: "Início", sobre: "Sobre", habilidades: "Competências", experiencias: "Experiência",
  projetos: "Projetos", formacao: "Formação", contato: "Contato",
};
type Section = keyof typeof titles;
type Collection = Exclude<Section, "apresentacao" | "sobre">;
type Collections = Record<Collection, PortfolioItem[]>;
type Stop = { id: string; section: Section; items: PortfolioItem[]; index: number };
const chapters = Object.keys(titles) as Section[];
const cases: Record<string, string> = {
  "case-tokstok": "tok-stok-dev", "case-sesc": "sesc-sp", "case-salon-line": "salon-line",
  "case-caoa": "caoa-chery", "case-carrefour": "carrefour", "case-compass": "compass-uol",
};
const aliases: Record<string, string> = {
  comercio: "case-tokstok", integracoes: "case-sesc", galeria: "projetos", trajetoria: "experiencias",
};
const pad = (n: number) => String(n).padStart(2, "0");

function itinerary(collections: Collections) {
  const route: Stop[] = [];
  for (const section of chapters) {
    const items = section === "apresentacao" || section === "sobre" ? [] : collections[section];
    const count = section === "contato" ? Math.max(1,items.length) : 1;
    for (let i = 0; i < Math.max(1, items.length); i += count) {
      const id = i ? section + "-" + (i + 1) : section;
      route.push({ id, section, items: items.slice(i, i + count), index: i });
    }
  }
  return route;
}

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);
  return <span><small>Hora local</small>{time}</span>;
}

function Plaza() {
  return <div className={styles.plaza}>
    <div className={styles.welcome}>
      <small>Samuel Alencar · Desenvolvedor Full Stack Sênior</small>
      <h1>Da ideia ao software<br /><span>que o cliente usa.</span></h1>
      <p>No Carrefour, levei duas semanas para entregar as telas de pagamento e reembolso via Pix, a tempo da Black Friday.</p>
      <a href="#projetos">Conheça meus projetos →</a>
    </div>
    <a className={styles.portal} href="#sobre" data-action="Entrar" aria-label="Entrar na recepção" />
    <div className={styles.facts}>
      <div><a href="#skill-front-end">Front-end e mobile</a><a href="#skill-back-end">Back-end e APIs</a>
        <a href="#skill-e-commerce">E-commerce</a><a href="#skill-ia">IA aplicada</a></div>
      <span><small>Atuação</small>Software Engineer</span>
      <span><small>Localização</small>Carapicuíba, SP</span>
      <LocalTime />
      <a href="#sobre">Rolar ↓</a>
    </div>
  </div>;
}

function Exhibition({ stop, route, open }: {
  stop: Stop; route: Stop[]; open: (item: PortfolioItem) => void;
}) {
  const { section, items, index } = stop;
  const item = items[0];
  if (section === "apresentacao") return <Plaza />;
  if (section === "sobre") return <div className={styles.copy}>
    <h2>Sou Samuel.<br /><span>Do marketing ao código.</span></h2>
    <p>Comecei no marketing da Tok&Stok. Criar páginas para a intranet me levou à equipe web. Desde 2012, desenvolvo software para o varejo, o setor automotivo e empresas de serviços.</p>
    <p>Trabalho desde a primeira conversa com quem vai usar o sistema até a entrada em produção. No Sesc, ajudei a equipe a assumir sistemas que dependiam de fornecedores. Na CAOA, criei a plataforma comercial Venda Cantada.</p>
    <div className={styles.numbers}><span>14+<small>Anos de desenvolvimento</small></span><span>6<small>Empresas</small></span><span>{route.filter(point => point.section === "projetos").length}<small>Projetos selecionados</small></span></div>
    <a className={styles.action} href={sitePath("/curriculo-samuel-alencar.pdf")} download>Baixar currículo ↓</a>
  </div>;
  if (section === "habilidades") return <section className={styles.workstation}>
    <h2>Competências</h2>
    <nav aria-label="Áreas de competência">{route.filter(point => point.section === section).map(point =>
      <a key={point.id} href={"#" + point.id} aria-current={point.id === stop.id ? "step" : undefined}>{point.items[0].title}</a>
    )}</nav>
    <h3>{item.title}</h3><p>{item.summary}</p>
    <div className={styles.skillKeys}>{item.preview?.map(skill =>
      <button key={skill} onClick={() => open(item)}>{skill}</button>)}</div>
    <button className={styles.action} onClick={() => open(item)}>Ver tecnologias ↗</button>
  </section>;
  if (section === "contato") return <article className={styles.businessCard} aria-label="Cartão de visita de Samuel Alencar">
    <h2>{profile.fullName}</h2><p>Desenvolvedor Full Stack Sênior</p>
    <address>{profile.location} · Brasil<br/>
      <a href={"mailto:"+profile.email}>{profile.email}</a><br/>
      <a href={"tel:+"+profile.whatsapp.split("/").pop()}>{profile.phone}</a>
    </address>
    <div className={styles.cardLinks}>
      {Object.entries({LinkedIn:profile.linkedin,GitHub:profile.github,WhatsApp:profile.whatsapp,
        Instagram:"https://www.instagram.com/samuelnalencar/",Facebook:"https://www.facebook.com/samuel.nascimento.311/"}).map(([name,url])=>
        <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}
      <a href={sitePath("/curriculo-samuel-alencar.pdf")} download>Currículo PDF</a>
    </div>
    <a className={styles.return} href="#apresentacao">↑ Voltar ao início</a>
  </article>;
  const slides = route.filter(point => point.section === section);
  return <section className={styles.projection} aria-label={titles[section]}>
    <nav className={styles.slideControls} aria-label="Navegação de slides">
      <button disabled={!index} onClick={()=>location.hash=slides[index-1].id} aria-label="Slide anterior">←</button>
      <span>{titles[section]} · {index+1} / {slides.length}</span>
      <button disabled={index===slides.length-1} onClick={()=>location.hash=slides[index+1].id} aria-label="Próximo slide">→</button>
    </nav>
    {item.image && <div className={styles.slideImage}><Image src={sitePath(item.image)} alt="" fill sizes="(max-width: 760px) 85vw, 45vw" /></div>}
    <small>{item.meta ?? item.category}</small><h2>{item.title}</h2>
    {item.subtitle && <strong>{item.subtitle}</strong>}
    {item.summary && <p>{item.summary}</p>}
    {item.narrative && <p>{item.narrative}</p>}
    {item.highlights && <ul className={styles.slideHighlights}>{item.highlights.map(line=><li key={line}>{line}</li>)}</ul>}
    {item.reference}
    <small>{item.preview?.join(" / ")}</small>
    <button className={styles.action} onClick={()=>open(item)} aria-label={(section==="projetos"?"Abrir projeto ":"Ver detalhes de ")+item.title}>Ver detalhes ↗</button>
    {section === "formacao" && <a className={styles.action} href={sitePath("/estudos")}>Área de estudos ↗</a>}
  </section>;
}

export default function PortfolioScene({ networks }: { networks: Collections }) {
  const route = useMemo(() => itinerary(networks), [networks]);
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const topBar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const foreground = useRef<HTMLCanvasElement>(null);
  const robotAnchor = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const [menu, setMenu] = useState(false);
  const stop = route[active];
  useEffect(() => {
    if(selected || !["experiencias","projetos","formacao"].includes(stop.section)) return;
    function changeSlide(event: KeyboardEvent) {
      if(event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable=true],[data-open=true],[role=dialog],dialog"))) return;
      const direction = event.key==="ArrowRight" ? 1 : event.key==="ArrowLeft" ? -1 : 0;
      const next = route[active+direction];
      if(direction && next?.section===stop.section) { event.preventDefault(); location.hash=next.id; }
    }
    window.addEventListener("keydown",changeSlide);
    return () => window.removeEventListener("keydown",changeSlide);
  },[active,route,selected,stop.section]);
  const last = route.length - 1;
  const dark = ["apresentacao", "projetos", "contato"].includes(stop.section);
  const right = stop.section === "sobre" || stop.section === "habilidades" ||
    (stop.section === "projetos" ? stop.index % 2 === 1 : stop.index % 4 === 2);

  useEffect(() => {
    const root = track.current!, view = stage.current!, surface = canvas.current!;
    const corridor = createTunnelLights(surface, foreground.current!,robotAnchor.current);
    const chapterStarts = chapters.map(section => route.findIndex(point => point.section === section));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, previous = -1, time = 0;
    let current = 0, aim = 0, look = 0, distance = 1, origin = 0;
    let pointer: { x: number; y: number } | null = null;
    let hovered: Element | null = null;
    let gestureStart = 0;
    let presentationStarted = 0;
    let blinkTimer = 0;
    let blinkStart: number | null = null;
    let blinkDuration = 0;
    let teleport: { station: number; started: number } | null = null;
    let materialization = 1;
    let pending: { station: number; item: PortfolioItem } | undefined;
    let disposed = false;
    const idleVisit = corridor && createIdleVisit(schedule, reduce);

    function queueBlink() {
      if (!corridor || document.hidden || reduce.matches) return;
      // Most pauses cluster near four seconds, with occasional shorter or longer ones.
      const pause = 2000 + (Math.random() + Math.random()) * 2100;
      blinkTimer = window.setTimeout(() => {
        blinkStart = performance.now();
        blinkDuration = 190 + Math.random() * 70;
        schedule();
      }, pause);
    }

    function resetBlink() {
      window.clearTimeout(blinkTimer);
      blinkStart = null;
      queueBlink();
      schedule();
    }

    function update(now: number) {
      frame = 0;
      const target = Math.max(0, Math.min(last, (window.scrollY - origin) / distance * last));
      const elapsed = Math.max(0, Math.min(64, now - time));
      const blend = reduce.matches || previous < 0 ? 1 : 1 - Math.exp(-elapsed / 55);
      time = now;
      if (reduce.matches) {
        teleport = null;
        materialization = 1;
      }
      // Hold the departure scene until the scan has removed the guide.
      if (!teleport || materialization === 0) current += (target - current) * blend;
      look += (aim - look) * blend;
      if (Math.abs(current - target) < .001) current = target;
      if (Math.abs(aim - look) < .002) look = aim;
      const station = Math.round(current);
      if (teleport) {
        materialization = Math.max(0, materialization - elapsed / 240);
        const settled = Math.abs(current - target) < .04;
        // Native scrolling may end early, for example after a keyboard interruption.
        if (materialization === 0 && settled && (station === teleport.station || now - teleport.started > 1800)) {
          teleport = null;
        }
      } else {
        materialization = Math.min(1, materialization + elapsed / 310);
      }
      const point = route[station];
      if (station !== previous) {
        presentationStarted = now;
        previous = station;
        root.dataset.station = point.section;
        setActive(station);
        window.dispatchEvent(new Event("portfolio-station"));
      }
      const position = reduce.matches ? station : current;
      const delta = position - station;
      const side = (n: number) => {
        const item = route[n];
        if (item.section === "habilidades") return Math.sin(n * 1.8) * .18;
        if (item.section === "sobre") return -.65;
        if (item.section === "contato" || item.section === "apresentacao") return 0;
        return item.index % (item.section === "projetos" ? 2 : 4) ? -1 : 1;
      };
      const from = Math.floor(position);
      const mix = (1 - Math.cos((position - from) * Math.PI)) / 2;
      const sway = side(from) * (1 - mix) + side(Math.min(from + 1, last)) * mix;
      // Two short taps on entry, then hold the invitation until the mouse leaves.
      const inviting = hovered !== null && !reduce.matches;
      const beat = Math.min(1, Math.max(0, (now - gestureStart) / 900));
      const reach = inviting ? .85 + .28 * Math.sin(beat * Math.PI * 2) ** 2 : 0;
      const blink = blinkStart === null ? 1 : Math.min(1, Math.max(0, (now - blinkStart) / blinkDuration));
      if (blinkStart !== null && blink === 1) {
        blinkStart = null;
        queueBlink();
      }
      const visit = idleVisit?.sample(now) ?? null;
      const chapter = chapters.indexOf(route[from].section);
      const span = (chapterStarts[chapter+1] ?? last+1) - chapterStarts[chapter];
      const daylightProgress = (chapter + (position-chapterStarts[chapter])/span)/(chapters.length-1);
      if (teleport) presentationStarted = now;
      const presentation = reduce.matches ? 1 : Math.min(1,(now-presentationStarted)/2200);
      const exhibitOnRight = point.section === "sobre" || point.section === "contato" ||
        (point.section === "projetos" && point.index % 2 === 0) ||
        ((point.section === "experiencias" || point.section === "formacao") && point.index % 4 === 2);
      const posing = corridor?.draw(position, sway, reduce.matches ? 0 : look, point.section, daylightProgress,
        reduce.matches ? null : pointer, reach, blend, blink, materialization, visit, presentation, exhibitOnRight);
      // Let the exhibits settle even if the wheel stops between markers.
      const motion = Math.min(1, Math.abs(target - current) * 14);
      view.style.setProperty("--delta", String(station === 0 ? delta : delta * motion));
      view.style.setProperty("--alpha", String(1 - motion * Math.max(0, Math.abs(delta) * 5 - 1.5)));
      view.style.setProperty("--progress", String(position / last));
      if (meter.current) meter.current.textContent = pad(Math.round(position / last * 280)) + " / 280 m";
      if (pending && Math.abs(target - pending.station) < .01 && Math.abs(current - pending.station) < .025) {
        setSelected(pending.item);
        pending = undefined;
      }
      if (presentation < 1 || visit || teleport || materialization < 1 || current !== target || look !== aim || posing || blink < 1 || (inviting && beat < 1)) schedule();
    }
    function schedule() {
      if (!frame && !disposed) frame = requestAnimationFrame(update);
    }
    function measure() {
      origin = root.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, root.offsetHeight - view.clientHeight);
      corridor?.resize(view.clientWidth, view.clientHeight);
      schedule();
    }
    function followHash() {
      setSelected(null);
      setMenu(false);
      pending = undefined;
      const raw = location.hash.slice(1);
      if (teleport && route[teleport.station].id !== raw) teleport = null;
      const hash = aliases[raw] || raw;
      const id = cases[hash] || (hash.startsWith("skill-") ? hash.slice(6) : null);
      const station = route.findIndex(point => id ?
        point.section === (cases[hash] ? "experiencias" : "habilidades") && point.items.some(item => item.id === id)
        : point.id === hash);
      if (station < 0) return;
      if (id) pending = { station, item: route[station].items.find(item => item.id === id)! };
      if (previous < 0 || raw !== route[station].id) {
        document.getElementById(route[station].id)?.scrollIntoView({
          behavior: previous < 0 || reduce.matches ? "instant" : "smooth", block: "start",
        });
      }
      schedule();
    }
    function interrupt() {
      teleport = null;
      if (!pending) return;
      pending = undefined;
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      history.replaceState(history.state, "", "#" + route[Math.max(previous, 0)].id);
    }
    function onChapterClick(event: MouseEvent) {
      if (!corridor || reduce.matches || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const href = event.target.closest("a")?.getAttribute("href");
      if (!href?.startsWith("#")) return;
      const station = route.findIndex(point => point.id === href.slice(1));
      if (station < 0 || (!teleport && route[Math.round(current)].section === route[station].section)) return;
      teleport = { station, started: performance.now() };
      schedule();
    }
    function clearPointer() {
      pointer = null;
      hovered = null;
      aim = 0;
      delete view.dataset.pointer;
      schedule();
    }
    function point(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) {
        clearPointer();
        return;
      }
      const bounds = view.getBoundingClientRect();
      pointer = { x: e.clientX - bounds.left, y: e.clientY - bounds.top };
      aim = reduce.matches ? 0 : pointer.x / bounds.width * 2 - 1;
      const link = e.target.closest("a[href], button, summary, [role='button'], [role='link']");
      const control = link?.closest("[data-assistant-trigger], :disabled, [aria-disabled='true'], [inert]") ? null : link;
      if (control !== hovered) {
        hovered = control;
        gestureStart = performance.now();
      }
      const marker = cursor.current;
      if (marker) {
        const action = control?.getAttribute("data-action") ?? "";
        marker.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
        if (marker.textContent !== action) marker.textContent = action;
        marker.dataset.kind = action ? "open" : control ? "link" : "dot";
        view.dataset.pointer = "true";
      }
      if (!reduce.matches) schedule();
    }
    root.dataset.ready = "true";
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    measure();
    followHash();
    const bar = topBar.current!;
    bar.addEventListener("click", onChapterClick);
    view.addEventListener("pointermove", point);
    view.addEventListener("pointerover", point);
    view.addEventListener("pointerleave", clearPointer);
    view.addEventListener("pointercancel", clearPointer);
    window.addEventListener("blur", clearPointer);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("hashchange", followHash);
    window.addEventListener("assistant-mood", schedule);
    queueBlink();
    reduce.addEventListener("change", resetBlink);
    document.addEventListener("visibilitychange", resetBlink);
    return () => {
      disposed = true;
      idleVisit?.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(blinkTimer);
      bar.removeEventListener("click", onChapterClick);
      view.removeEventListener("pointermove", point);
      view.removeEventListener("pointerover", point);
      view.removeEventListener("pointerleave", clearPointer);
      view.removeEventListener("pointercancel", clearPointer);
      window.removeEventListener("blur", clearPointer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("assistant-mood", schedule);
      reduce.removeEventListener("change", resetBlink);
      document.removeEventListener("visibilitychange", resetBlink);
    };
  }, [last, route]);

  return <section ref={track} className={styles.track} style={{ "--last": last } as CSSProperties} aria-label="Portfólio de Samuel Alencar">
    {route.map((point, i) => <span key={point.id} id={point.id} className={styles.anchor} style={{ "--index": i } as CSSProperties} />)}
    <div ref={stage} className={styles.stage} data-dark={dark} data-section={stop.section} data-right={right}
      onKeyDown={e => { if (e.key === "Escape") setMenu(false); }}>
      <canvas ref={canvas} className={styles.corridor} aria-hidden="true" />
      <canvas ref={foreground} className={styles.guideForeground} aria-hidden="true" />
      {process.env.NEXT_PUBLIC_CHAT_ENABLED==="true" && <AssistantWidget anchor={robotAnchor}/>}
      <div ref={topBar} className={styles.top}>
        <a className={styles.brand} href="#apresentacao" onClick={() => setMenu(false)}><b>sa.</b> Samuel Alencar</a>
        <button className={styles.toggle} type="button" aria-expanded={menu} aria-controls="chapters" onClick={() => setMenu(!menu)}>
          {menu ? "Fechar" : "Menu"} <Icon name={menu ? "close" : "menu"} size={17} />
        </button>
        <nav id="chapters" className={styles.route} data-open={menu} aria-label="Percurso">
          {chapters.map((section, i) => <a key={section} href={"#" + section} onClick={() => setMenu(false)}
            aria-current={stop.section === section ? "step" : undefined}><span>{pad(i + 1)}</span>{titles[section]}</a>)}
        </nav>
        <a className={styles.cv} href={sitePath("/curriculo-samuel-alencar.pdf")} download aria-label="Baixar currículo"><Icon name="download" size={17} /></a>
        <a className={styles.contact} href="#contato" onClick={() => setMenu(false)}>Fale comigo</a>
      </div>
      {active > 0 && <span className={styles.floorTitle} aria-hidden="true">{titles[stop.section]}</span>}
      <div key={stop.id} className={styles.exhibition}>
        <Exhibition stop={stop} route={route} open={setSelected} />
      </div>
      <div className={styles.meter} aria-hidden="true">{titles[stop.section]}　<span ref={meter} /></div>
      {active > 0 && <div className={styles.steps}>
        <a href={"#" + route[active - 1].id} aria-label="Voltar">←</a>
        <a href={"#" + route[(active + 1) % route.length].id} aria-label={active === last ? "Voltar à entrada" : "Avançar"}>{active === last ? "↶" : "→"}</a>
      </div>}
      <span ref={cursor} className={styles.cursor} aria-hidden="true" />
    </div>
    {selected && stop.section !== "apresentacao" && stop.section !== "sobre" &&
      networks[stop.section].includes(selected) && <GalleryDetails title={titles[stop.section]} selected={selected}
        items={networks[stop.section]} onSelect={setSelected} onDismiss={() => {
          const destination = route.find(point => point.items.includes(selected)) ?? stop;
          setSelected(null);
          history.replaceState(history.state, "", "#" + destination.id);
          if (destination !== stop) document.getElementById(destination.id)?.scrollIntoView({ behavior: "instant" });
        }} />}
    <noscript><div className={styles.transcript}>
      {route.map(point => point.items.map(item => <details key={point.id + item.id}>
        <summary>{item.title} {item.meta}</summary>{item.detail}
      </details>))}
    </div></noscript>
  </section>;
}
