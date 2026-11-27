"use client";

import { useCallback, useState } from "react";
import { copy } from "@/config/landing";
import { siteConfig } from "@/config/site";
import type { AppLocale } from "@/i18n/locales";
import { ClosingHeadline, OneMindShowcase } from "./OneMindShowcase";
import { useOneMindBanner } from "./useOneMindBanner";

function mlAutomationHref(href: string, locale: AppLocale) {
  const target = new URL(href);
  target.searchParams.set("locale", locale);
  return target.toString();
}

function Button({ children, outline = false, href, icon = false, animated = false, hoverEffect = false }: { children: React.ReactNode; outline?: boolean; href: string; icon?: boolean; animated?: boolean; hoverEffect?: boolean }) {
  return <a className={`button ${outline ? "button-outline" : ""} ${animated ? "button-animated" : ""} ${hoverEffect ? "button-hover-effect" : ""}`} href={href}>{animated ? <span className="button-animated-content">{children}{icon && <HeroIcon name="arrow" size={17} />}</span> : <>{children}{icon && <HeroIcon name="arrow" size={17} />}</>}</a>;
}

function HeroIcon({ size }: { name: "arrow"; size: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path {...common} d="M5 12h14M13 6l6 6-6 6"/></svg>;
}

export function MerchatBanner({ locale }: { locale: AppLocale }) {
  const ui = copy[locale];
  const { sectionRef: oneMindBannerRef, introFinished, introActive, introPaused, introRun, introToggle, restartIntro } = useOneMindBanner();
  const [oneMindShowcaseOpen, setOneMindShowcaseOpen] = useState(false);
  const openOneMindShowcase = useCallback(() => setOneMindShowcaseOpen(true), []);
  const replayOneMind = useCallback(() => {
    setOneMindShowcaseOpen(false);
    restartIntro();
  }, [restartIntro]);
  const startOneMindWithAudio = useCallback(() => {
    if (introToggle.current) introToggle.current();
    else restartIntro();
  }, [introToggle, restartIntro]);
  return (
    <div className="post-pricing-background">
      <section id="ia-negocios" className="closing shell" ref={oneMindBannerRef} data-showcase-open={oneMindShowcaseOpen}>
        <OneMindShowcase
          sectionRef={oneMindBannerRef}
          open={oneMindShowcaseOpen}
          introFinished={introFinished}
          introActive={introActive}
          introPaused={introPaused}
          onToggleIntro={() => introToggle.current?.()}
          onStartWithAudio={startOneMindWithAudio}
          onReplay={replayOneMind}
          onOpen={openOneMindShowcase}
          ui={ui}
          locale={locale}
          contactUrl={mlAutomationHref(siteConfig.contactUrl, locale)}
        >
          <iframe
            key={introRun}
            className="one-mind-intro"
            src="/animations/one-mind/index.html?banner=1"
            title="ONE MIND"
            sandbox="allow-scripts"
            loading="lazy"
          />
          <div className="closing-content">
            <div className="one-mind-logo-slot" aria-hidden="true" />
            <ClosingHeadline title={ui.closingTitle} emphasis={ui.closingEmphasis} />
            <p>{ui.closingBody}</p>
            <Button href={mlAutomationHref(siteConfig.contactUrl, locale)}>{ui.closingCta} <HeroIcon name="arrow" size={22} /></Button>
          </div>
        </OneMindShowcase>
      </section>
    </div>
  );
}
