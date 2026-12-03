import fm from 'front-matter';

// Topic folders: content/01/*.md, content/02/*.md, …
const gardenModules = import.meta.glob('/content/**/*.md', { as: 'raw', eager: true });

/** `-> [content/01/note.md]` — path under content/ is the slug. */
export function slugFromPath(raw) {
  return String(raw || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/^\.\//, '')
    .toLowerCase();
}

function parseContent(rawContent, filePath) {
  const { attributes, body } = fm(rawContent);
  return {
    slug: slugFromPath(filePath),
    ...attributes,
    body,
  };
}

function isLogEntry(item) {
  const name = item.slug.split('/').pop();
  if (name === 'readme.md') return false;
  if (name === 'template.md') return false;
  return Boolean(item.title);
}

/** Omitted `published` counts as published. Only `published: false` is a draft. */
export function isPublished(item) {
  return item?.published !== false;
}

export function getAllContent() {
  const items = [];

  for (const [path, raw] of Object.entries(gardenModules)) {
    const parsed = parseContent(raw, path);
    if (isLogEntry(parsed)) {
      items.push(parsed);
    }
  }

  // Sort by date descending
  items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return items;
}

/** Exact slug, or unique basename (e.g. `Pilot.md` → `content/01/pilot.md`). */
export function resolveContent(slugOrPath) {
  const key = slugFromPath(decodeURIComponent(slugOrPath || ''));
  if (!key) return null;
  const all = getAllContent();
  const exact = all.find((entry) => entry.slug === key);
  if (exact) return exact;
  const base = key.split('/').pop();
  const matches = all.filter((entry) => entry.slug.split('/').pop() === base);
  return matches.length === 1 ? matches[0] : null;
}

/** Mains only: root mains + hand-promoted nested threads (`main: true`). */
export function getMainContent() {
  return getAllContent().filter((item) => item.main === true);
}

/** Published mains for the public log index. */
export function getPublishedMainContent() {
  return getMainContent().filter(isPublished);
}

export function getContentBySlug(slug) {
  const item = resolveContent(slug);
  if (!item) return null;
  // Drafts stay off direct URLs; threads still resolve via getAllContent/getChildrenOf.
  if (!isPublished(item) && item.main === true) return null;
  return item;
}

const marker = /->\s*\[([^\]\r\n]+?)\]/g;

export function getThreadSlugsFromBody(body = '') {
  const slugs = [];
  marker.lastIndex = 0;
  let m;
  while ((m = marker.exec(body)) !== null) {
    const slug = slugFromPath(m[1]);
    if (slug) slugs.push(slug);
  }
  return slugs;
}

/** Turn -> [path] into a link react-markdown will keep. */
export function injectThreadMarkers(body = '') {
  return body.replace(/->\s*\[([^\]\r\n]+?)\]/g, (_, path) => `[↗](transclude:${slugFromPath(path)})`);
}

/** Resolve threads marked in a page body (order preserved). */
export function getChildrenOf(item) {
  if (!item?.body) return [];
  return getThreadSlugsFromBody(item.body)
    .map((slug) => resolveContent(slug))
    .filter(Boolean);
}

export function getContentByTier(tier) {
  return getAllContent().filter((item) => item.tier === tier);
}

export function getContentByDomain(domain) {
  return getAllContent().filter((item) =>
    item.tags && item.tags.some((t) => t.toLowerCase().includes(domain.toLowerCase()))
  );
}

export function getAllTags() {
  const tags = new Set();
  getAllContent().forEach((item) => {
    if (item.tags) item.tags.forEach((t) => tags.add(t));
  });
  return [...tags].sort();
}

// Tier definitions for display
export const TIERS = {
  seed: { label: 'Seed', description: 'A question or hypothesis', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  note: { label: 'Note', description: 'First-principles explainer', color: 'text-blue-700 bg-blue-50 border-blue-200' },
  notebook: { label: 'Notebook', description: 'Build from scratch + analysis', color: 'text-violet-700 bg-violet-50 border-violet-200' },
  experiment: { label: 'Experiment', description: 'Hypothesis-driven research', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  paper: { label: 'Paper', description: 'Full arxiv preprint', color: 'text-rose-700 bg-rose-50 border-rose-200' },
  tool: { label: 'Tool', description: 'Open-source library or code', color: 'text-gray-700 bg-gray-50 border-gray-200' },
  research: { label: 'Research', description: 'Research exploration', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
};

export const DOMAINS = ['Perception & Vision', 'LLMs & Language', 'RL & Multi-Agent', 'Mathematical Foundations'];
