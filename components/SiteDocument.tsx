import type { ReactNode } from "react";
import { localeCookieName, localePaths, type AppLocale } from "@/i18n/locales";

const localeBootstrap = `(() => {
  const paths = ${JSON.stringify(localePaths)};
  const cookie = document.cookie.split(/;\\s*/).find(value => value.startsWith("${localeCookieName}="));
  const saved = cookie && Object.keys(paths).find(code => code.toLowerCase() === cookie.split("=")[1].toLowerCase());
  const supported = { es: "es", en: "en", pt: "pt-BR", zh: "zh-CN" };
  const preferred = (navigator.languages?.length ? navigator.languages : [navigator.language])
    .map(tag => supported[tag?.toLowerCase().split("-")[0]]).find(Boolean);
  const destination = paths[saved || preferred || "es"];
  if (destination !== "/") location.replace(destination + location.search + location.hash);
})();`;

export function SiteDocument({ children, locale }: { children: ReactNode; locale: AppLocale }) {
  return (
    <html lang={locale}>
      {locale === "es" && <head><script dangerouslySetInnerHTML={{ __html: localeBootstrap }} /></head>}
      <body>{children}</body>
    </html>
  );
}
