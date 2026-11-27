"use client";

import { copy } from "@/config/landing";
import { editorial } from "@/config/editorial";
import { localePaths, type AppLocale } from "@/i18n/locales";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Portfolio } from "./Portfolio";
import { siteConfig } from "@/config/site";
import { MerchatBanner } from "./MerchatBanner";
import { SharedBanner } from "./SharedBanner";

export function Studio({ locale }: { locale: AppLocale }) {
  const ui = copy[locale];
  const text = editorial[locale];
  const contact = new URL(siteConfig.contactUrl);
  contact.searchParams.set("locale", locale);
  const contactUrl = contact.href;
  const bannerOrigin = process.env.NEXT_PUBLIC_ONE_MIND_BANNER_ORIGIN;
  return (
    <div className="studio">
      <header className="studio-header studio-shell">
        <h1 className="studio-brand">
          <a className="studio-logo" href={localePaths[locale]}>
            <img src={siteConfig.brand.header} alt="One Mind" width={153} height={38} />
          </a>
        </h1>
        <p className="studio-services">{text.services}</p>
        <div className="header-actions">
          <a className="header-work" href="#trabajo">{text.work}</a>
          <LanguageSwitcher locale={locale} label={ui.languageSelector} />
          <a className="studio-button header-contact" href={contactUrl}>{ui.closingCta}</a>
        </div>
      </header>
      <main>
        {bannerOrigin ? <SharedBanner origin={bannerOrigin} locale={locale} /> : <MerchatBanner locale={locale} />}
        <div className="studio-shell">
        <Portfolio locale={locale} />
        <section className="product-feature" aria-labelledby="product-heading">
          <div className="product-copy">
            <p className="product-label">{text.product}</p>
            <h2 id="product-heading">{text.productTitle}</h2>
            <p>{text.productDescription}</p>
            <a className="product-link" href={siteConfig.productUrl}>{text.productLink}
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
            </a>
          </div>
          <div className="product-art" aria-hidden="true">
            <div className="product-art-panel product-parallax" />
            <div className="product-art-icon product-parallax">
              <img src={siteConfig.brand.icon} width={112} height={112} alt="" loading="lazy" />
            </div>
            <span className="product-wordmark">merchat</span>
          </div>
        </section>
        <section className="studio-invitation" aria-labelledby="invitation-heading">
          <h2 id="invitation-heading">{text.contactHeading}</h2>
          <a className="studio-button" href={contactUrl}>{ui.closingCta}</a>
        </section>
        </div>
      </main>
      <footer className="studio-footer studio-shell">
        <p>One Mind</p>
      </footer>
    </div>
  );
}
