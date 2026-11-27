import { useEffect, useRef, useState } from "react";
import { MiniApp } from "./MiniApp";
import { editorial } from "@/config/editorial";
import { copy } from "@/config/landing";
import { siteConfig } from "@/config/site";
import { clips } from "./OneMindShowcase";
import type { AppLocale } from "@/i18n/locales";

export const chapters = ["store", "booking", "chat", "video"] as const;
export type Chapter = (typeof chapters)[number];

const media = "/animations/one-mind/showcase/";

function FilmPreview({ locale }: { locale: AppLocale }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && !motion.matches), { threshold: .2 });
    if (stage.current) observer.observe(stage.current);
    const update = () => { if (motion.matches || document.hidden) setVisible(false); else if (stage.current) { const r = stage.current.getBoundingClientRect(); setVisible(r.bottom > 0 && r.top < window.innerHeight); } };
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); motion.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); };
  }, []);
  useEffect(() => {
    if (!visible) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % clips.length), 5500);
    return () => window.clearInterval(timer);
  }, [visible]);
  const clip = clips[index];
  return <div ref={stage} className="work-art art-film" aria-hidden="true">
    <div className="film-stage">
      {visible ? <video key={clip.slug} className="film-motion" src={media + clip.slug + ("shortSource" in clip ? ".mp4" : "-10s.mp4")} poster={media + clip.slug + ".jpg"} autoPlay muted loop playsInline preload="metadata" /> : <img className="film-motion" src={media + clip.slug + ".jpg"} alt="" />}
      <div className="film-shade" />
      <div className="film-caption"><span>{editorial[locale].videoNames[index]}</span><span>{String(index + 1).padStart(2, "0")} / 06</span></div>
    </div>
    <div className="film-strip">{clips.map((item, i) => <div key={item.slug} className="film-strip-frame" data-current={i === index}><img src={media + item.slug + ".jpg"} alt="" loading="lazy" /></div>)}</div>
  </div>;
}

function Artwork({ chapter, locale }: { chapter: Chapter; locale: AppLocale }) {
  const ui = copy[locale];
  const text = editorial[locale];
  if (chapter === "store") return (
    <div className="work-art art-store" aria-hidden="true">
      <div className="art-orbit" />
      <img className="art-shoe parallax-art" src={media + "studio-sneaker.webp"} alt="" width={640} height={460} loading="lazy" />
      <span className="art-360">360°</span>
    </div>
  );
  if (chapter === "booking") {
    const dates = Array.from({ length: 7 }, (_, index) => new Date(Date.UTC(2026, 4, 18 + index)));
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    return (
      <div className="work-art art-booking" aria-hidden="true">
        <div className="calendar-back" />
        <div className="calendar parallax-art">
          <strong>{ui.oneMindBookingTitle}</strong>
          <div className="calendar-days">
            {dates.map(day => <span key={day.getUTCDate()} data-selected={day.getUTCDate() === 21}>
              <small>{weekday.format(day)}</small><b>{day.getUTCDate()}</b>
            </span>)}
          </div>
          <div className="calendar-time"><b>10:30</b><span>✓ {ui.oneMindConfirmed}</span></div>
        </div>
      </div>
    );
  }
  if (chapter === "chat") return (
    <div className="work-art art-chat" aria-hidden="true">
      <div className="agent-sheet">
        <strong>{text.salesReportTitle}</strong>
        <div className="agent-sheet-grid" />
      </div>
      <div className="agent-thread parallax-art">
        <div className="agent-title"><img src={siteConfig.brand.icon} alt="" width={28} height={28} loading="lazy" /><b>merchat</b></div>
        <p>{text.salesReportPrompt}</p>
        <p>{text.salesReportReply}</p>
      </div>
    </div>
  );
  return <FilmPreview locale={locale} />;
}

export function Portfolio({ locale }: { locale: AppLocale }) {
  const [active, setActive] = useState<Chapter | null>(null);
  const portfolioRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!active) return;
    const demo = document.getElementById(`demo-${active}`);
    demo?.focus({ preventScroll: true });
    demo?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [active]);

  useEffect(() => {
    const root = portfolioRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root) return;
    const stages = Array.from(root.querySelectorAll<HTMLElement>(".work-art"));
    let frame = 0;
    const update = () => {
      frame = 0;
      if (motion.matches) return;
      const height = window.innerHeight;
      for (const stage of stages) {
        const rect = stage.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, 1 - 2 * (rect.top + rect.height * .5) / height));
        stage.style.setProperty("--depth", progress.toFixed(3));
      }
    };
    const schedule = () => { if (!motion.matches && !frame) frame = requestAnimationFrame(update); };
    const reset = () => {
      for (const stage of stages) stage.style.removeProperty("--depth");
    };
    const preferenceChanged = () => {
      if (motion.matches) reset();
      else schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", preferenceChanged);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", preferenceChanged);
      reset();
    };
  }, [active]);
  const text = editorial[locale];
  return (
    <section ref={portfolioRef} id="trabajo" className="portfolio" aria-labelledby="work-title">
      <header className="work-intro">
        <h2 id="work-title">{text.heading[0]} <span>{text.heading[1]}</span></h2>
        <p>{text.intro}</p>
        <nav className="service-index" aria-label={text.work}>
          {chapters.map((chapter, index) => (
            <a key={chapter} href={`#servicio-${chapter}`}>{text.stories[index][0]}
              <svg className="service-index-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4.5v14M7 13.5l5 5 5-5" /></svg>
            </a>
          ))}
        </nav>
      </header>
      <div className="work-grid">
        {chapters.map((chapter, index) => {
          const [title, description, example, action] = text.stories[index];
          return (
            <article className="work-story" id={`servicio-${chapter}`} aria-labelledby={`titulo-${chapter}`} data-work={chapter} key={chapter}>
              <div className="story-copy">
                <h3 id={`titulo-${chapter}`}>{title}</h3>
                <p>{description}</p>
              </div>
              <figure className="case-stage">
                <div id={`demo-${chapter}`} className="case-preview"
                  role={active === chapter ? "region" : undefined}
                  aria-label={active === chapter ? action : undefined}
                  tabIndex={active === chapter ? -1 : undefined}>
                  {active === chapter ? <MiniApp chapter={chapter} locale={locale} /> : <Artwork chapter={chapter} locale={locale} />}
                </div>
                <figcaption className="case-caption">
                  <div>
                    <strong>{chapter === "chat" ? text.agentExample : text.example}</strong>
                    <p>{example}</p>
                    {chapter === "chat" && <a className="product-link" href={siteConfig.productUrl}>{text.productLink}
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
                    </a>}
                  </div>
                  <button type="button" aria-controls={`demo-${chapter}`} aria-expanded={active === chapter} onClick={() => setActive(active === chapter ? null : chapter)}>
                    {active === chapter ? text.closeDemo : action}
                  </button>
                </figcaption>
              </figure>
            </article>
          );
        })}
      </div>
    </section>
  );
}
