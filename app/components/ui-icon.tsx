import type { CSSProperties } from "react";

const paths = {
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-4 0h8",
  cart: "M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  car: "M3 12l3-7h12l3 7v6H3zm0 0h18M5 18v2m14-2v2M6 15h1m10 0h1",
  screen: "M2 3h20v13H2zM8 21h8m-4-5v5M9 7l-3 3 3 3m6-6 3 3-3 3",
  server: "M3 3h18v7H3zm0 11h18v7H3zM6 6.5h.5m3 0h.5M6 17.5h.5m3 0h.5",
  mobile: "M6 2h12v20H6zM10 5h4m-3 14h2",
  database: "M3 6a9 3 0 1 0 18 0A9 3 0 1 0 3 6v12a9 3 0 1 0 18 0V6M3 12a9 3 0 1 0 18 0",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  loop: "M12 12C9 6 2 4 2 12s7 6 10 0 10-8 10 0-7 6-10 0Z",
  chip: "M5 5h14v14H5zm4 4h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3",
  shield: "M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6",
  team: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21a7 7 0 0 1 14 0M18 6q5 3 1 7 4 1 4 7M6 6q-5 3-1 7-4 1-4 7",
  degree: "M1 9l11-6 11 6-11 6zM5 12v6q7 5 14 0v-6M23 9v9",
  arrow: "M7 17 17 7M7 7h10v10",
  down: "M12 4v16m-6-6 6 6 6-6",
  download: "M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  moon: "M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "m6 6 12 12M6 18 18 6",
  mail: "M3 5h18v14H3zM3 5l9 8 9-8",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  check: "m5 12 4 4L19 6",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  code: "m8 5-7 7 7 7m8-14 7 7-7 7M14 3l-4 18",
  plus: "M12 4v16M4 12h16",
  github: "M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .1-2-1-3 4 0 7-2 7-6 0-2-1-3-2-4 0-1 0-2-.5-3-2 0-3 1-4 1a12 12 0 0 0-5 0C8 2 7 2 5 2c-.5 1-.5 2-.5 3C3 6 3 7 3 9c0 4 3 6 7 6-1 1-1 2-1 3v4",
};

export function Icon({ name, size = 20, style }: { name: keyof typeof paths; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={paths[name]} /></svg>;
}
