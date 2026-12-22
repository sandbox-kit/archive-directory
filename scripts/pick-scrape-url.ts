/**
 * Chooses one URL per provider for Firecrawl JSON extract.
 * Prioritizes documentation over pricing and avoids blobs, API endpoints, and legal pages.
 */

export type ProviderDoc = { description?: string; link: string };
export type PickScrapeUrlRow = {
  website: string;
  docs?: ProviderDoc[];
};

function trimTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

export function isGithubBlob(url: string): boolean {
  return /github\.com/i.test(url) && /\/blob\//i.test(url);
}

export function githubRepoRoot(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.toLowerCase().includes("github.com")) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return trimTrailingSlash(`${u.origin}/${parts[0]}/${parts[1]}`);
  } catch {
    return null;
  }
}

function registrableDomain(hostname: string): string {
  const h = hostname.toLowerCase().replace(/^www\./, "");
  const parts = h.split(".");
  if (parts.length <= 2) return h;
  return parts.slice(-2).join(".");
}

function domainsRelated(link: string, website: string): boolean {
  try {
    const ha = new URL(link).hostname.toLowerCase().replace(/^www\./, "");
    const hb = new URL(website).hostname.toLowerCase().replace(/^www\./, "");
    if (ha === hb) return true;
    const da = registrableDomain(ha);
    const db = registrableDomain(hb);
    if (da === db) return true;
    if (ha.endsWith(`.${db}`) || hb.endsWith(`.${da}`)) return true;
    return false;
  } catch {
    return false;
  }
}

const BAD_PATH_RE =
  /(?:^|\/)(?:terms|legal|subprocessors?|privacy-policy)(?:\/|$|\.)/i;
const STATUS_ONLY_RE = /instatus\.com|\/status(?:\/|$)/i;
const API_ENDPOINT_RE = /\/api\/v\d|gpu-offers\?|sandboxes\/v\d\/plans|\.pdf(?:\?|$)/i;
const THIRD_PARTY_RE = /agentsandboxes\.org/i;
const CONSOLE_LOGIN_RE = /(?:^|\.)app\.|\/console|\/login(?:\/|$)/i;

function urlPenalty(url: string): number {
  let p = 0;
  if (BAD_PATH_RE.test(url)) p -= 120;
  if (STATUS_ONLY_RE.test(url) && !/\/docs/i.test(url)) p -= 100;
  if (API_ENDPOINT_RE.test(url)) p -= 90;
  if (THIRD_PARTY_RE.test(url)) p -= 200;
  if (CONSOLE_LOGIN_RE.test(url)) p -= 70;
  if (/#pricing$/i.test(url)) p -= 20;
  if (/trust\./i.test(url) && !/docs/i.test(url)) p -= 40;
  return p;
}

function descriptionScore(desc: string): number {
  const d = desc.toLowerCase();
  if (/third-party|status page|terms of service|subprocessor/i.test(d)) {
    return -100;
  }
  if (/documentation hub/i.test(d)) return 100;
  if (
    /documentation|developer|api reference|product|sandbox|architecture|isolation|security documentation|overview/i.test(
      d,
    )
  ) {
    return 85;
  }
  if (/^security\b/i.test(d.trim())) return 45;
  if (/pricing|billing/i.test(d)) return 25;
  return 15;
}

function sanitizeCandidate(link: string): string | null {
  const trimmed = link.trim();
  if (!trimmed) return null;
  if (isGithubBlob(trimmed)) {
    return githubRepoRoot(trimmed);
  }
  if (/github\.com\/.*\/tree\//i.test(trimmed)) {
    return githubRepoRoot(trimmed) ?? trimTrailingSlash(trimmed);
  }
  return trimTrailingSlash(trimmed);
}

function scoreDocLink(doc: ProviderDoc, website: string, url: string): number {
  let score = descriptionScore(doc.description ?? "");
  score += urlPenalty(url);
  if (domainsRelated(url, website)) score += 35;
  else if (!url.includes("github.com")) score -= 15;
  else score -= 25;

  if (/docs\.|\/docs(\/|$|\?)/i.test(url)) score += 22;
  if (
    url.includes("github.com") &&
    githubRepoRoot(url) === url &&
    !isGithubBlob(doc.link)
  ) {
    score += 12;
  }
  return score;
}

export function pickScrapeUrl(row: PickScrapeUrlRow): string {
  const website = trimTrailingSlash(row.website);
  const websiteIsGithub = /github\.com/i.test(website);
  const docs = row.docs ?? [];

  const scored: Array<{ url: string; score: number }> = [];

  for (const doc of docs) {
    const url = sanitizeCandidate(doc.link);
    if (!url) continue;
    const score = scoreDocLink(doc, website, url);
    if (score < -40) continue;
    scored.push({ url, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];

  if (best && best.score >= 30) {
    return best.url;
  }

  if (websiteIsGithub) {
    const officialDocs = scored.find(
      (c) => !c.url.includes("github.com") && c.score >= 20,
    );
    if (officialDocs) return officialDocs.url;
    const ghRepo = githubRepoRoot(website);
    if (ghRepo) return ghRepo;
    return website;
  }

  const websitePenalty = urlPenalty(website);
  const websiteUsable =
    websitePenalty > -80 && !API_ENDPOINT_RE.test(website) && !isGithubBlob(website);

  if (best && best.score > 15) {
    return best.url;
  }

  if (websiteUsable) {
    return website;
  }

  return best?.url ?? website;
}