import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";

const manrope = localFont({
  src: [
    { path: "../public/fonts/manrope-400.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/manrope-500.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/manrope-600.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/manrope-700.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/manrope-800.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
});

const title = "Samuel Alencar — Desenvolvedor Full Stack Sênior | Software Engineer";
const description = "Há mais de 14 anos desenvolvo software para varejo, e-commerce, serviços e o setor automotivo. Conheça meus projetos na Tok&Stok, no Carrefour, no Sesc SP e na CAOA.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    locale: "pt_BR",
    type: "website",
  },
};

// O layout raiz define o idioma, os metadados e a fonte compartilhada.
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR" className={manrope.variable}><body>{children}</body></html>;
}
