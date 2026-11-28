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

const filmShots = [
  [{ clip: 4, focus: "56%" }],
  [{ clip: 0, focus: "36%" }, { clip: 2, focus: "32%" }],
  [{ clip: 3, focus: "43%" }, { clip: 1, focus: "43%" }],
  [{ clip: 5, focus: "35%" }],
] as const;

function FilmPreview({ locale }: { locale: AppLocale }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [allowsMotion, setAllowsMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const playing = visible && allowsMotion && !paused;
  const ui = copy[locale];

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setAllowsMotion(!motion.matches && !document.hidden);
    updateMotion();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .25), { threshold: .25 });
    if (stage.current) observer.observe(stage.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateMotion);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % filmShots.length), 4000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const shot = filmShots[index];
  return (
    <div ref={stage} className="art-film">
      <div key={index} className="film-shot" data-split={shot.length === 2} data-playing={playing} aria-hidden="true">
        {shot.map(({ clip: clipIndex, focus }) => {
          const clip = clips[clipIndex];
          const poster = media + clip.slug + ".jpg";
          const src = media + clip.slug + ("shortSource" in clip ? ".mp4" : "-10s.mp4");
          const style = { objectPosition: `center ${focus}` };
          return (
            <div key={clip.slug} className="film-panel">
              {playing
                ? <video className="film-motion" src={src} poster={poster} style={style} autoPlay muted playsInline preload="metadata" />
                : <img className="film-motion" src={poster} style={style} alt="" />}
            </div>
          );
        })}
      </div>
      {allowsMotion && (
        <button type="button" className="film-toggle" onClick={() => setPaused(value => !value)}
          aria-label={paused ? ui.oneMindResume : ui.oneMindPause}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {paused ? <path d="m9 5 11 7-11 7Z" /> : <path d="M9 5v14m6-14v14" />}
          </svg>
        </button>
      )}
    </div>
  );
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
  const storeToggle = useRef<HTMLButtonElement>(null);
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
                  {active === chapter ? <MiniApp chapter={chapter} locale={locale} onCloseStore={() => {
                    setActive(null);
                    storeToggle.current?.focus();
                  }} /> : <Artwork chapter={chapter} locale={locale} />}
                </div>
                <figcaption className="case-caption">
                  <div>
                    <strong>{chapter === "chat" ? text.agentExample : text.example}</strong>
                    <p>{example}</p>
                    {chapter === "chat" && <a className="product-link" href={siteConfig.productUrl}>{text.productLink}
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
                    </a>}
                  </div>
                  <button ref={chapter === "store" ? storeToggle : undefined} type="button" aria-controls={`demo-${chapter}`} aria-expanded={active === chapter} onClick={() => setActive(active === chapter ? null : chapter)}>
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
