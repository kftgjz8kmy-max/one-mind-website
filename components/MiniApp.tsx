import { useEffect, useRef, useState } from "react";
import { copy } from "@/config/landing";
import { editorial } from "@/config/editorial";
import type { AppLocale } from "@/i18n/locales";
import { ChatScene, clips, StoreScene } from "./OneMindShowcase";
import type { Chapter } from "./Portfolio";

const media = "/animations/one-mind/showcase/";
// Illustrative availability, indexed by weekday (Sunday through Saturday).
const slotsByWeekday = [
  ["10:00", "11:30"],
  ["09:00", "10:30", "14:00", "16:00"],
  ["09:30", "11:00", "15:30"],
  ["08:30", "13:00", "14:30", "17:00"],
  ["10:00", "12:00", "16:30"],
  ["09:00", "11:30", "14:00", "15:30"],
  ["09:30", "11:00", "12:30"],
];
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

export function MiniApp({ chapter, locale, onCloseStore }: { chapter: Chapter; locale: AppLocale; onCloseStore: () => void }) {
  const ui = copy[locale];
  const clock = useRef(0);
  const [day, selectDay] = useState(0);
  const [time, selectTime] = useState("");
  const [confirmed, confirm] = useState(false);
  const [startDate, setStartDate] = useState<number | null>(null);
  useEffect(() => { const now = new Date(); setStartDate(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())); }, []);
  const [clipIndex, selectClip] = useState(4);
  const clip = clips[clipIndex];
  const clipName = (index: number) => editorial[locale].videoNames[index];
  const dateAt = (index: number) => (startDate ?? 0) + index * 86400000;
  const dateLabel = (index: number) => new Intl.DateTimeFormat(locale, {weekday:"short", day:"numeric", month:"short", timeZone:"UTC"}).format(dateAt(index));
  const weekday = (index: number) => new Intl.DateTimeFormat(locale, {weekday:"short", timeZone:"UTC"}).format(dateAt(index));
  const month = startDate === null ? "" : new Intl.DateTimeFormat(locale, {month:"long", year:"numeric", timeZone:"UTC"}).format(dateAt(day));
  const slots = startDate === null ? [] : slotsByWeekday[new Date(dateAt(day)).getUTCDay()];
  return <div className={`mini-app mini-${chapter}`}>
    {chapter === "store" && <StoreScene ui={ui} locale={locale} cue={0} clock={clock} moving={false} onInteract={noop} keyboardRotation closeLabel={editorial[locale].closeDemo} onClose={onCloseStore} />}
    {chapter === "booking" && <div className="booking-demo">
      <div className="booking-demo-head"><span className="booking-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/></svg></span><div><strong>{ui.oneMindBookingTitle}</strong><p>{editorial[locale].bookingHint}</p></div></div>
      <div className="booking-section-head"><b>{editorial[locale].bookingChooseDay}</b><span>{month}</span></div>
      <div className="booking-days">{startDate !== null && Array.from({length:7}, (_, i) => <button key={i} aria-label={dateLabel(i)} aria-pressed={day === i} onClick={() => { selectDay(i); selectTime(""); confirm(false); }}><span>{weekday(i)}</span><b>{new Date(dateAt(i)).getUTCDate()}</b></button>)}</div>
      <div className="booking-section-head booking-time-label"><b>{ui.oneMindTimes}</b></div>
      <div className="booking-times">{slots.map(slot => <button key={slot} aria-pressed={time === slot} onClick={() => { selectTime(slot); confirm(false); }}>{slot}</button>)}</div>
      <button className="booking-confirm" disabled={!time || confirmed} onClick={() => confirm(true)}>{ui.oneMindConfirm}<span aria-hidden="true">→</span></button>
      <output className="booking-result" aria-live="polite">{confirmed && `${ui.oneMindConfirmed} · ${dateLabel(day)} · ${time}`}</output>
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
