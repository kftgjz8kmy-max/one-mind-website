"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { localeCookieMaxAge, localeCookieName, localeOptions, localePaths, type AppLocale } from "@/i18n/locales";

export function LanguageSwitcher({ locale, label }: { locale: AppLocale; label: string }) {
  const [open, setOpen] = useState(false);
  const switcher = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = localeOptions.find(option => option.code === locale)!;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !switcher.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function choose(event: MouseEvent<HTMLAnchorElement>, language: AppLocale) {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${localeCookieName}=${language}; Path=/; Max-Age=${localeCookieMaxAge}; SameSite=Lax${secure}`;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    if (language !== locale) location.assign(localePaths[language] + location.hash);
    else trigger.current?.focus();
  }

  return (
    <div className="language-switcher" ref={switcher}>
      <button ref={trigger} type="button" className="language-trigger" aria-label={`${label}: ${selected.label}`}
        aria-expanded={open} aria-controls="studio-languages" onClick={() => setOpen(value => !value)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" />
        </svg>
        <span>{selected.shortLabel}</span>
      </button>
      <nav id="studio-languages" className="language-menu" aria-label={label} hidden={!open}>
        {localeOptions.map(option => (
          <a key={option.code} href={localePaths[option.code]} hrefLang={option.code} lang={option.code}
            aria-current={locale === option.code ? "page" : undefined} onClick={event => choose(event, option.code)}>
            {option.label}
            {locale === option.code && <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>}
          </a>
        ))}
      </nav>
    </div>
  );
}
