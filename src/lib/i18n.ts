import { bn } from "./translations/bn";
import { en } from "./translations/en";
import { gu } from "./translations/gu";
import { hi } from "./translations/hi";
import { kn } from "./translations/kn";
import { ml } from "./translations/ml";
import { mr } from "./translations/mr";
import { or } from "./translations/or";
import { pa } from "./translations/pa";
import { ta } from "./translations/ta";
import { te } from "./translations/te";
import type { Dict } from "./translations/types";

export type Language =
  | "en"
  | "hi"
  | "mr"
  | "bn"
  | "gu"
  | "kn"
  | "ml"
  | "or"
  | "pa"
  | "ta"
  | "te";

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  htmlLang: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: "en", nativeName: "English", htmlLang: "en" },
  { code: "hi", nativeName: "हिन्दी", htmlLang: "hi" },
  { code: "mr", nativeName: "मराठी", htmlLang: "mr" },
  { code: "bn", nativeName: "বাংলা", htmlLang: "bn" },
  { code: "gu", nativeName: "ગુજરાતી", htmlLang: "gu" },
  { code: "kn", nativeName: "ಕನ್ನಡ", htmlLang: "kn" },
  { code: "ml", nativeName: "മലയാളം", htmlLang: "ml" },
  { code: "or", nativeName: "ଓଡ଼ିଆ", htmlLang: "or" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", htmlLang: "pa" },
  { code: "ta", nativeName: "தமிழ்", htmlLang: "ta" },
  { code: "te", nativeName: "తెలుగు", htmlLang: "te" },
];

const DICTS: Record<Language, Dict> = {
  en,
  hi,
  mr,
  bn,
  gu,
  kn,
  ml,
  or,
  pa,
  ta,
  te,
};

export type { Dict } from "./translations/types";

export function t(lang: Language): Dict {
  return DICTS[lang];
}
