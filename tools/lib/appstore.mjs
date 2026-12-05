// Store listing (bipe-chat/bipe#453): parses and checks product/appstore.md, the one source for the
// App Store and Google Play text, the screenshot panels, the App Privacy
// answers and the age rating. The check, the image builder and the upload tools all read the file
// through parseAppstore(); no tool has its own parser.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const LOCALES = ["pt-BR", "en-US"];
export const PLATFORMS = { iOS: "ios", Android: "android" };

// Fields per platform: `shared` once per platform, `locale` once per locale. `limit` is in
// characters as App Store Connect and Play Console count them (UTF-16 code units).
export const FIELDS = {
  ios: {
    shared: {
      support_url: { url: true },
      marketing_url: { url: true },
      privacy_url: { url: true },
      copyright: {},
      primary_category: {},
      secondary_category: { optional: true },
    },
    locale: {
      name: { limit: 30 },
      subtitle: { limit: 30 },
      promotional_text: { limit: 170 },
      description: { limit: 4000 },
      keywords: { limit: 100 },
      // No release_notes: the notes come from the changelog tool (house store standard §5, bipe-chat/bipe#1630).
    },
  },
  android: {
    shared: {},
    locale: {
      title: { limit: 30 },
      short_description: { limit: 80 },
      full_description: { limit: 4000 },
    },
  },
};

const LOCALE_RE = /^[a-z]{2}-[A-Z]{2}$/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DASH_RE = /[–—]/;
// Bipe voice writes "para" (ADR 0068). "pra" and its forms belong to people's voice only.
const PRA_RE = /(^|[^\p{L}])(pra|pras|pro|pros)(?=$|[^\p{L}])/iu;
const PLACEHOLDER_RE = /<[^<>\n]+>/;
const MAX_PANELS = 10;
// Panel text limits in characters, as proxies for 2 lines at store size (bipe-chat/bipe#463).
const TITLE_MAX = 28;
const SUB_MAX = 90;

// Splits text on headings of exactly `level` hashes. Returns [{ title, body }] in order and the
// text before the first heading.
function sections(text, level) {
  const re = new RegExp(`^${"#".repeat(level)} (.+?)\\s*$`, "gm");
  const heads = [...text.matchAll(re)];
  const out = heads.map((h, i) => ({
    title: h[1],
    body: text.slice(h.index + h[0].length, heads[i + 1]?.index ?? text.length).trim(),
  }));
  return { lead: text.slice(0, heads[0]?.index ?? text.length).trim(), items: out };
}

function table(body) {
  const rows = body
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"))
    .map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
  if (rows.length < 2) return [];
  const [head, , ...data] = rows;
  return data.map((cells) => Object.fromEntries(head.map((h, i) => [h, cells[i] ?? ""])));
}

export function parseAppstore(text) {
  const platforms = {};
  const screenshots = {};
  const other = {};
  let accessibility = null;
  for (const top of sections(text, 2).items) {
    const platform = top.title.match(/^Platform: (\S+) \((.+)\)$/);
    if (platform) {
      const key = PLATFORMS[platform[1]];
      if (!key) throw new Error(`appstore.md: unknown platform ${platform[1]}`);
      if (platforms[key]) throw new Error(`appstore.md: platform ${platform[1]} appears twice`);
      const block = { name: platform[1], id: platform[2], shared: {}, locales: {} };
      for (const sub of sections(top.body, 3).items) {
        if (LOCALE_RE.test(sub.title)) {
          block.locales[sub.title] = Object.fromEntries(sections(sub.body, 4).items.map((f) => [f.title, f.body]));
        } else {
          block.shared[sub.title] = sub.body;
        }
      }
      platforms[key] = block;
    } else if (top.title === "Accessibility") {
      const subs = sections(top.body, 3);
      accessibility = { body: top.body, labels: table(subs.lead), play: Object.fromEntries(subs.items.map((s) => [s.title, s.body])) };
    } else if (top.title === "Screenshots") {
      for (const sub of sections(top.body, 3).items) screenshots[sub.title] = table(sub.body);
    } else {
      // `lead` is the text before the first ### of the section: ## App Privacy is a table with no ###.
      const subs = sections(top.body, 3);
      other[top.title] = { lead: subs.lead, ...Object.fromEntries(subs.items.map((f) => [f.title, f.body])) };
    }
  }
  return { platforms, screenshots, other, accessibility };
}

export function loadAppstore(root) {
  return parseAppstore(readFileSync(join(root, "product/appstore.md"), "utf8"));
}

// Android full description of a locale (bipe-chat/bipe#457). Required: Play shows it in place of the iOS description.
// The accessibility paragraph of ## Accessibility for that locale follows it (bipe-chat/bipe#503).
export function playFullDescription(listing, locale) {
  const text = listing.platforms.android?.locales[locale]?.full_description ?? "";
  const a11y = listing.accessibility?.play?.[locale];
  return a11y && text ? `${text}\n\n${a11y}` : text;
}

// The Play listing of one locale, as edits.listings takes it (Google Play Developer API v3).
export function playListing(listing, locale) {
  const fields = listing.platforms.android?.locales[locale] ?? {};
  return { language: locale, title: fields.title ?? "", shortDescription: fields.short_description ?? "", fullDescription: playFullDescription(listing, locale) };
}

// Accessibility Nutrition Labels (bipe-chat/bipe#503), from product/accessibility.json appStore. A label is yes when
// every item it names is yes on the platform; a label with no items is no.
export function accessibilityAnswers(a11y, platform = "ios") {
  const status = new Map(a11y.items.map((i) => [i.id, i.status[platform]]));
  return a11y.appStore.labels.map((l) => ({
    ...l,
    answer: l.items.length > 0 && l.items.every((id) => status.get(id) === "yes") ? "yes" : "no",
  }));
}

function listJoin(words, and) {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${and} ${words.at(-1)}`;
}

// The Play paragraph of a locale: the Android features of the labels that are yes on android.
export function playAccessibility(a11y, locale) {
  const l = locale === "pt-BR" ? "pt" : "en";
  const names = accessibilityAnswers(a11y, "android").filter((a) => a.answer === "yes" && a.play).map((a) => a.play[l]);
  return `${a11y.appStore.play[l]} ${listJoin(names, l === "pt" ? "e" : "and")}.`;
}

// The body of ## Accessibility in product/appstore.md, generated (node tools/check-appstore.mjs --write).
export function accessibilityBody(a11y) {
  const rows = accessibilityAnswers(a11y).map((a) => `| ${a.name} | ${a.answer} |`);
  return [
    "Generated from `product/accessibility.json` (`appStore`) by `node tools/check-appstore.mjs --write`. Do not edit by hand. The iPhone answers go to App Store Connect (bipe-app `node tools/asc.mjs accessibility`) only after the hand test with people who use these features (bipe-chat/bipe#505), because Apple asks to declare a label only when the common tasks work with it on.",
    "",
    "| Label | iPhone |",
    "|---|---|",
    ...rows,
    "",
    ...LOCALES.flatMap((locale) => [`### ${locale}`, "", playAccessibility(a11y, locale), ""]),
  ].join("\n").trim();
}

// Problems when ## Accessibility differs from what product/accessibility.json gives.
export function checkAccessibility(listing, a11y) {
  const ids = new Set(a11y.items.map((i) => i.id));
  const unknown = a11y.appStore.labels.flatMap((l) => l.items.filter((id) => !ids.has(id)).map((id) => `accessibility label ${l.id}: unknown item ${id}`));
  if (unknown.length) return unknown;
  if (!listing.accessibility) return ["missing \"## Accessibility\" (node tools/check-appstore.mjs --write)"];
  return listing.accessibility.body.trim() === accessibilityBody(a11y)
    ? []
    : ["## Accessibility differs from product/accessibility.json (node tools/check-appstore.mjs --write)"];
}

// Store fields that people see, as [where, text] pairs. Used for the dash, voice and placeholder rules.
function renderedFields(listing) {
  const out = [];
  for (const [key, block] of Object.entries(listing.platforms)) {
    for (const [field, text] of Object.entries(block.shared)) out.push([`${key}.${field}`, text, null]);
    for (const [locale, fields] of Object.entries(block.locales))
      for (const [field, text] of Object.entries(fields)) out.push([`${key}.${locale}.${field}`, text, locale]);
  }
  for (const [locale, panels] of Object.entries(listing.screenshots))
    for (const p of panels) for (const col of ["title", "sub"]) out.push([`screenshots.${locale}.${p.slug}.${col}`, p[col] ?? "", locale]);
  return out;
}

// Returns a list of problems. An empty list means the listing is ready to upload as text.
// ledger: product/parity.json, the status per feature (bipe#300).
export function checkAppstore(listing, ledger) {
  const problems = [];
  const surface = (item, s) => (typeof item[s] === "string" ? item[s] : item[s]?.status);
  const features = new Map(ledger.items.map((i) => [i.id, { status: { ios: surface(i, "ios"), android: surface(i, "android") } }]));

  for (const [name, key] of Object.entries(PLATFORMS)) {
    const block = listing.platforms[key];
    if (!block) {
      problems.push(`missing "## Platform: ${name} (<id>)"`);
      continue;
    }
    const spec = FIELDS[key];
    for (const [field, rule] of Object.entries(spec.shared)) {
      const value = block.shared[field];
      if (!value) {
        if (!rule.optional) problems.push(`${key}.${field}: missing`);
      } else if (rule.url && !/^https:\/\/\S+$/.test(value)) problems.push(`${key}.${field}: not an https URL`);
    }
    for (const field of Object.keys(block.shared))
      if (!spec.shared[field]) problems.push(`${key}.${field}: unknown field`);
    for (const locale of LOCALES) {
      const fields = block.locales[locale];
      if (!fields) {
        problems.push(`${key}: missing locale ${locale}`);
        continue;
      }
      for (const field of Object.keys(fields))
        if (!spec.locale[field]) problems.push(`${key}.${locale}.${field}: unknown field`);
      for (const [field, rule] of Object.entries(spec.locale)) {
        const value = fields[field];
        if (!value) {
          if (!rule.optional) problems.push(`${key}.${locale}.${field}: missing`);
          continue;
        }
        if (value.length > rule.limit) problems.push(`${key}.${locale}.${field}: ${value.length} characters, limit ${rule.limit}`);
      }
      const keywords = fields.keywords;
      if (keywords !== undefined) {
        if (/,\s/.test(keywords)) problems.push(`ios.${locale}.keywords: a space after a comma wastes characters`);
        const words = keywords.split(",").map((w) => w.trim().toLowerCase());
        const dupes = words.filter((w, i) => words.indexOf(w) !== i);
        if (dupes.length) problems.push(`ios.${locale}.keywords: repeated ${[...new Set(dupes)].join(", ")}`);
        if (words.some((w) => !w)) problems.push(`ios.${locale}.keywords: empty keyword`);
      }
    }
    for (const locale of Object.keys(block.locales))
      if (!LOCALES.includes(locale)) problems.push(`${key}: unknown locale ${locale}`);
  }

  for (const [where, text, locale] of renderedFields(listing)) {
    if (DASH_RE.test(text)) problems.push(`${where}: em or en dash in rendered copy`);
    if (PLACEHOLDER_RE.test(text)) problems.push(`${where}: placeholder ${text.match(PLACEHOLDER_RE)[0]}`);
    if (locale === "pt-BR" && PRA_RE.test(text)) problems.push(`${where}: Bipe voice writes "para", not "${text.match(PRA_RE)[2]}"`);
  }

  // Panels: the same slugs and features in the same order in every locale, only shipped features.
  const reference = listing.screenshots[LOCALES[0]];
  for (const locale of LOCALES) {
    const panels = listing.screenshots[locale];
    if (!panels?.length) {
      problems.push(`screenshots: missing table for ${locale}`);
      continue;
    }
    if (panels.length > MAX_PANELS) problems.push(`screenshots.${locale}: ${panels.length} panels, limit ${MAX_PANELS}`);
    const slugs = new Set();
    panels.forEach((p, i) => {
      const where = `screenshots.${locale}.${p.slug || i + 1}`;
      if (!SLUG_RE.test(p.slug ?? "")) problems.push(`${where}: slug must be lower case words joined by "-"`);
      if (slugs.has(p.slug)) problems.push(`${where}: slug appears twice`);
      slugs.add(p.slug);
      if (!p.title) problems.push(`${where}: missing title`);
      if (!p.sub) problems.push(`${where}: missing sub`);
      for (const col of ["title", "sub"]) if ((p[col] ?? "").includes("*")) problems.push(`${where}.${col}: no highlight markup`);
      if ((p.title ?? "").length > TITLE_MAX) problems.push(`${where}.title: ${p.title.length} characters, limit ${TITLE_MAX}`);
      if ((p.sub ?? "").length > SUB_MAX) problems.push(`${where}.sub: ${p.sub.length} characters, limit ${SUB_MAX}`);
      // MZ, 20 October 2026: the sub is one sentence.
      if (/[.?!]\s+\S/.test(p.sub ?? "")) problems.push(`${where}.sub: one sentence only`);
      if (reference && reference !== panels && (reference[i]?.slug !== p.slug || reference[i]?.feature !== p.feature))
        problems.push(`${where}: order or feature differs from ${LOCALES[0]}`);
      if (p.feature === "-") return;
      const feature = features.get(p.feature);
      if (!feature) {
        problems.push(`${where}: unknown feature ${p.feature}`);
        return;
      }
      for (const platform of Object.values(PLATFORMS))
        if (!["built", "testing", "policy"].includes(feature.status?.[platform]))
          problems.push(`${where}: feature ${p.feature} is ${feature.status?.[platform] ?? "missing"} on ${platform}; claim only what a build does`);
    });
  }

  return problems;
}
