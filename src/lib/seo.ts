export type JsonLdNode = Record<string, unknown>;

export const siteName = "Ying-Fan Lin - Lagging Theory";
export const authorName = "Ying-Fan Lin";
export const defaultOrigin = "https://aar246860.github.io";
/** Pages that exist in both languages. Header, footer, hreflang, sitemap and links in the text all read this list. */
export const pagePairs = {
  home: { en: "/", "zh-Hant": "/zh/" },
  projects: { en: "/projects/", "zh-Hant": "/zh/projects/" },
  publications: { en: "/publications/", "zh-Hant": "/zh/publications/" },
  team: { en: "/team/", "zh-Hant": "/zh/team/" },
  notes: { en: "/field-notes/", "zh-Hant": "/zh/field-notes/" },
  collaborate: { en: "/collaborate/", "zh-Hant": "/zh/collaborate/" },
  about: { en: "/about/", "zh-Hant": "/zh/about/" },
  cv: { en: "/cv/", "zh-Hant": "/zh/cv/" },
  summary: { en: "/research-summary/", "zh-Hant": "/zh/research-summary/" },
  codex: { en: "/aquifer-wars-codex/en/", "zh-Hant": "/aquifer-wars-codex/" },
} as const;
export const summaryPaths = pagePairs.summary;
export const cvPaths = pagePairs.cv;
export const defaultBasePath = "/yflin_web";

export const researchKeywords = [
  "Lagging Theory",
  "flux-gradient asynchrony",
  "flux relaxation time",
  "phase lag and amplitude attenuation",
  "delayed hydraulic response",
  "transformation uncertainty",
  "well hydraulics",
  "Subsurface thermal systems and shallow geothermal energy",
  "thermal response tests",
];

export const orcidUrl = "https://orcid.org/0000-0002-4853-3944";
export const scopusUrl = "https://www.scopus.com/authid/detail.uri?authorId=57555145100";
export const facultyUrl = "https://www.cecycu.org.tw/member-detail/YingFanLin/";

export const authorityLinks = [
  orcidUrl, scopusUrl, facultyUrl,
  "https://scholar.google.com/citations?user=PW0RFf0AAAAJ&hl=en&oi=ao",
  "https://github.com/aar246860",
  "https://www.researchgate.net/profile/Ying-Fan-Lin",
];

export function cleanBasePath(basePath = import.meta.env.BASE_URL ?? defaultBasePath) {
  const trimmed = basePath.trim();
  if (!trimmed || trimmed === "/") {
    return "";
  }
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}

export function cleanOrigin(site?: URL | string | null) {
  const value = site ? site.toString() : defaultOrigin;
  return value.replace(/\/$/, "");
}

export function routePath(pathname = "/") {
  const basePath = cleanBasePath();
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (basePath && path.startsWith(`${basePath}/`)) {
    return path.slice(basePath.length);
  }
  if (basePath && path === basePath) {
    return "/";
  }
  return path;
}

export function siteRoot(site?: URL | string | null, basePath = import.meta.env.BASE_URL) {
  return `${cleanOrigin(site)}${cleanBasePath(basePath)}`;
}

export function absoluteUrl(
  pathname = "/",
  site?: URL | string | null,
  basePath = import.meta.env.BASE_URL,
) {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${siteRoot(site, basePath)}${path}`;
}

export function toJsonLdGraph(nodes: JsonLdNode | JsonLdNode[] | undefined) {
  if (!nodes) {
    return [];
  }
  return Array.isArray(nodes) ? nodes : [nodes];
}

export function serializeJsonLd(value: JsonLdNode) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function personNode(rootUrl: string): JsonLdNode {
  return {
    "@type": "Person",
    "@id": `${rootUrl}/#person`,
    name: authorName,
    url: `${rootUrl}/`,
    jobTitle: "Assistant Professor",
    affiliation: { "@type": "CollegeOrUniversity", name: "Chung Yuan Christian University", department: "Department of Civil Engineering" },
    knowsAbout: researchKeywords,
    sameAs: authorityLinks,
  };
}

export function websiteNode(rootUrl: string): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": `${rootUrl}/#website`,
    name: siteName,
    url: `${rootUrl}/`,
    inLanguage: ["en", "zh-Hant"],
    author: { "@id": `${rootUrl}/#person` },
    about: researchKeywords,
  };
}

export function webPageNode(
  rootUrl: string,
  canonicalUrl: string,
  pageTitle: string,
  description: string,
  inLanguage: "en" | "zh-Hant" = "en",
): JsonLdNode {
  return {
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: pageTitle,
    description,
    isPartOf: { "@id": `${rootUrl}/#website` },
    author: { "@id": `${rootUrl}/#person` },
    inLanguage,
  };
}
