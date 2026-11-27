"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { editorial } from "@/config/editorial";
import type { AppLocale } from "@/i18n/locales";
import type { Chapter } from "./Portfolio";

type BannerLayout = { width: number; height: number; left: number };

export function SharedBanner({ origin, locale, chapterRequest }: {
  origin: string;
  locale: AppLocale;
  chapterRequest?: { chapter: Chapter };
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<BannerLayout>();
  const [available, setAvailable] = useState({ viewport: 0, shell: 0 });
  const ready = layout !== undefined;
  const route = new URL("/banner-one-mind", origin);
  route.searchParams.set("lang", locale);
  const target = route.origin;

  function connect() {
    frame.current?.contentWindow?.postMessage({ type: "one-mind:connect" }, target);
  }

  useLayoutEffect(() => {
    const slot = shell.current;
    const page = slot?.parentElement;
    if (!slot || !page) return;
    const measure = () => setAvailable({ viewport: page.clientWidth, shell: slot.clientWidth });
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(page);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.origin !== target) return;
      if (event.data?.type !== "one-mind:layout") return;
      const { height, ...bounds } = event.data;
      if (!Number.isFinite(height) || height <= 0 || height > 2400) return;
      const width = Number.isFinite(bounds.width) && bounds.width > 0 ? bounds.width : 0;
      const left = Number.isFinite(bounds.left) && bounds.left >= 0 ? bounds.left : 0;
      window.clearInterval(retry);
      setLayout(previous => previous && previous.width === width && previous.height === height && previous.left === left
        ? previous : { width, height, left });
    }
    window.addEventListener("message", receive);
    const retry = window.setInterval(() => {
      frame.current?.contentWindow?.postMessage({ type: "one-mind:connect" }, target);
    }, 350);
    return () => {
      window.removeEventListener("message", receive);
      window.clearInterval(retry);
    };
  }, [target]);

  useEffect(() => {
    if (!ready || !chapterRequest) return;
    frame.current?.contentWindow?.postMessage({ type: "one-mind:chapter", chapter: chapterRequest.chapter }, target);
  }, [chapterRequest, ready, target]);

  // Scale the original viewport as a whole. The embedded media queries still see the page width.
  const scale = layout?.width && available.shell ? available.shell / layout.width : 1;
  const frameHeight = layout ? Math.ceil(layout.height) : 630;
  const inset = layout?.width ? `${-layout.left * scale}px` : "calc((100% - var(--banner-viewport)) / 2)";
  const frameStyle = {
    "--banner-viewport": available.viewport ? `${available.viewport}px` : "100vw",
    "--banner-inset": inset,
    "--banner-scale": scale,
  } as CSSProperties;

  return (
    <div ref={shell} id="ia-negocios" className="shared-banner-slot studio-shell"
      style={{ height: layout ? Math.ceil(layout.height * scale) : frameHeight }}>
      <iframe ref={frame} className="shared-banner" src={route.href} title={editorial[locale].portfolio}
        height={frameHeight} allowFullScreen onLoad={connect} style={frameStyle} />
    </div>
  );
}
