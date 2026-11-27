import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/SiteDocument";
import "../studio.css";
import "../banner.css";

export const metadata: Metadata = {
  title: "One Mind",
  description: "Sitios interactivos, aplicaciones web, agentes de IA y contenido audiovisual.",
  icons: "/animations/one-mind/logo.webp",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="es">{children}</SiteDocument>;
}
