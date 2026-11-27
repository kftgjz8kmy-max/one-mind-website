import en from "./en.json";
import es from "./es.json";
import pt from "./pt-BR.json";
import zh from "./zh-CN.json";

export type LandingUi = Record<string, string>;
export const copy = { es, en, "pt-BR": pt, "zh-CN": zh };
