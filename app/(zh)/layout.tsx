import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/SiteDocument";
import "../studio.css";
import "../banner.css";

export const metadata: Metadata = {
  title: "One Mind",
  description: "交互式网站、网页应用、AI 智能体与视听内容。",
  icons: "/animations/one-mind/logo.webp",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="zh-CN">{children}</SiteDocument>;
}
