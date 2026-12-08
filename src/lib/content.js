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
  // Unpublished mains stay off direct URLs; thread children still resolve.
  if (!isPublished(item) && item.main === true) return null;
  return item;
}
