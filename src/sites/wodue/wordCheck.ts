// Keep Turkish casing in either interface language, including dotted and dotless I.
export function checkSpelling(value: string) {
  const raw = value.trim().normalize("NFC");
  if (!raw) return { error: "empty" } as const;
  if (/[^abcçdefgğhıijklmnoöprsştuüvyzâîûABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZÂÎÛ]/u.test(raw))
    return { error: "invalid" } as const;
  if (raw.length < 4 || raw.length > 7) return { error: "length" } as const;
  const word = raw.toLocaleUpperCase("tr-TR").replace(/Â/g, "A").replace(/Î/g, "İ").replace(/Û/g, "U");
  return { word } as const;
}

// A keyboard without Turkish keys can produce KEDI. Offer KEDİ without accepting KEDI.
function plain(word: string) {
  return word.normalize("NFD").replace(/\p{M}/gu, "");
}

export function similarWord(word: string, words: ReadonlySet<string>) {
  const key = plain(word);
  for (const candidate of words) {
    if (candidate.length === word.length && plain(candidate) === key) return candidate;
  }
}

const privateSegments = new Set([
  "user", "users", "profile", "profil", "kullanici", "kullanıcı", "member",
  "members", "account", "hesap", "email", "phone", "telefon",
]);

export function validSource(value: string) {
  if (value.length > 500) return false;
  const link = value.trim();
  if (!link) return true;
  if (!/^https?:\/\/[^/]/i.test(link) || /[\s\p{Cc}@\\?#]/u.test(link)) return false;
  try {
    const { hostname } = new URL(link);
    // Check both the parsed hostname (also normalizes alternate IP spellings)
    // and the original citation, before URL processing removes dot segments.
    const name = hostname.replace(/\.$/, "");
    if (!name.includes(".") || name.endsWith(".localhost") || /^[\d.]+$/.test(name) ||
        name.length > 253 || name.split(".").some((label) =>
          !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return false;

    const original = link.slice(link.indexOf("://") + 3);
    if (original.split("/", 1)[0].includes("%")) return false;
    const citation = decodeURIComponent(original);
    return !/[^\p{L}\p{Nd}._/:\-]|[\u{10000}-\u{10ffff}]/u.test(citation) &&
      (citation.match(/\p{Nd}/gu)?.length ?? 0) < 7 &&
      !citation.split("/").some((part) => privateSegments.has(part.toLowerCase()));
  } catch {
    return false;
  }
}

export type Suggestion = { word: string; meaning?: string; sentence?: string; source?: string };
export type Draft = Required<Suggestion>;

// Validate before trimming. The same allowlisted object is shown and submitted.
export function prepareSuggestion(draft: Draft) {
  const checked = checkSpelling(draft.word);
  if (checked.error) return { field: "word", error: checked.error } as const;
  const payload: Suggestion = { word: checked.word };
  for (const field of ["meaning", "sentence", "source"] as const) {
    const value = draft[field];
    if (field === "source") {
      if (!validSource(value)) return { field, error: "linkError" } as const;
    } else if (value.length > 300 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(value)) {
      return { field, error: "textError" } as const;
    }
    if (value.trim()) payload[field] = value.trim();
  }
  return { payload } as const;
}
