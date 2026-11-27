import { useRef, useState } from "react";
import { copy } from "@/config/landing";
import type { AppLocale } from "@/i18n/locales";
import { clips, StoreScene } from "./OneMindShowcase";
import type { Chapter } from "./Portfolio";

const media = "/animations/one-mind/showcase/";
const slots = ["09:00", "10:30", "14:00"];
const noop = () => {};

export function MiniApp({ chapter, locale }: { chapter: Chapter; locale: AppLocale }) {
  const ui = copy[locale];
  const clock = useRef(0);
  const [day, selectDay] = useState(0);
  const [time, selectTime] = useState("");
  const [confirmed, confirm] = useState(false);
  const [scenario, selectScenario] = useState<"excel" | "promo" | null>(null);
  const [clipIndex, selectClip] = useState(4);
  const clip = clips[clipIndex];
  const clipName = (item: typeof clip) => "nameKey" in item ? ui[item.nameKey] : item.name + " · " + item.part;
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
    {chapter === "chat" && <div className="mini-panel">
      <strong>merchat</strong><p>{ui.oneMindIllustrative}</p>
      <div className="mini-options"><button aria-pressed={scenario === "excel"} onClick={() => selectScenario("excel")}>{ui.oneMindExcelFile}</button><button aria-pressed={scenario === "promo"} onClick={() => selectScenario("promo")}>{ui.oneMindPromotionPrompt}</button></div>
      <output aria-live="polite">{scenario === "excel" ? ui.oneMindExcelReply : scenario === "promo" ? ui.oneMindPromotionReply : ""}</output>
    </div>}
    {chapter === "video" && <div className="mini-reel">
      <video key={clip.slug} controls playsInline preload="metadata" aria-label={clipName(clip)} poster={media + clip.slug + ".jpg"} src={media + clip.slug + ("shortSource" in clip ? ".mp4" : "-10s.mp4")} />
      <div className="mini-options">{clips.map((item,i) => <button key={item.slug} onClick={() => selectClip(i)} aria-pressed={i === clipIndex}>{clipName(item)}</button>)}</div>
    </div>}
  </div>;
}
