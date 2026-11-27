import { useEffect, useRef, useState } from "react";
import { copy } from "@/config/landing";
import { editorial } from "@/config/editorial";
import type { AppLocale } from "@/i18n/locales";
import { ChatScene, clips, StoreScene } from "./OneMindShowcase";
import type { Chapter } from "./Portfolio";

const media = "/animations/one-mind/showcase/";
const slots = ["09:00", "10:30", "14:00"];
const noop = () => {};

function AgentDemo({ locale }: { locale: AppLocale }) {
  const root = useRef<HTMLDivElement>(null);
  const [cue, setCue] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) { setCue(14000); return; }
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let visible = false;
    const tick = (now: number) => {
      if (visible && !document.hidden) {
        if (last) elapsed += now - last;
        setCue(Math.min(elapsed, 14000));
      }
      last = now;
      if (elapsed < 14000) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    if (root.current) observer.observe(root.current);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);
  return <div ref={root} className="agent-demo"><ChatScene ui={copy[locale]} cue={cue} onBrowse={noop} /></div>;
}

export function MiniApp({ chapter, locale }: { chapter: Chapter; locale: AppLocale }) {
  const ui = copy[locale];
  const clock = useRef(0);
  const [day, selectDay] = useState(0);
  const [time, selectTime] = useState("");
  const [confirmed, confirm] = useState(false);
  const [clipIndex, selectClip] = useState(4);
  const clip = clips[clipIndex];
  const clipName = (index: number) => editorial[locale].videoNames[index];
  const dateLabel = (index: number) => new Intl.DateTimeFormat(locale, {weekday:"short", day:"numeric", month:"short", timeZone:"UTC"}).format(Date.UTC(2026,4,18+index));
  return <div className={`mini-app mini-${chapter}`}>
    {chapter === "store" && <StoreScene ui={ui} locale={locale} cue={1540} clock={clock} moving={false} onInteract={noop} keyboardRotation />}
    {chapter === "booking" && <div className="mini-panel">
      <strong>{ui.oneMindBookingTitle}</strong>
      <div className="mini-options">{Array.from({length:7}, (_, i) => <button key={i} aria-pressed={day === i} onClick={() => { selectDay(i); selectTime(""); confirm(false); }}>{dateLabel(i)}</button>)}</div>
      <p>{ui.oneMindTimes}</p>
      <div className="mini-options">{slots.map(slot => <button key={slot} aria-pressed={time === slot} onClick={() => { selectTime(slot); confirm(false); }}>{slot}</button>)}</div>
      <button className="mini-confirm" disabled={!time || confirmed} onClick={() => confirm(true)}>{ui.oneMindConfirm}</button>
      <output aria-live="polite">{confirmed && `${ui.oneMindConfirmed} · ${dateLabel(day)} · ${time}`}</output>
    </div>}
    {chapter === "chat" && <AgentDemo locale={locale} />}
    {chapter === "video" && <div className="mini-reel">
      <video key={clip.slug} controls playsInline preload="metadata" aria-label={clipName(clipIndex)} poster={media + clip.slug + ".jpg"} src={media + clip.slug + ("shortSource" in clip ? ".mp4" : "-10s.mp4")} />
      <div className="reel-gallery">{clips.map((item,i) => <button key={item.slug} onClick={() => selectClip(i)} aria-pressed={i === clipIndex}>
        <img src={media + item.slug + ".jpg"} alt="" loading="lazy" /><span>{clipName(i)}</span>
      </button>)}</div>
    </div>}
  </div>;
}
