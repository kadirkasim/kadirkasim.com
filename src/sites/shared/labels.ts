import { getUi } from "@/lib/ui";
import type { Locale } from "@/lib/locale";

export function labels(locale: Locale): Record<string, string> {
  const ui = getUi(locale);
  return {
    "/": ui.home,
    "/privacy": ui.privacy,
    "/support": ui.support,
    "/delete-account": locale === "tr" ? "Hesap silme" : "Delete account",
    "/terms": locale === "tr" ? "Kullanım Koşulları" : "Terms of Use",
  };
}
