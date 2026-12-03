import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getContentBySlug, getPublishedMainContent } from '../lib/content';

function lead(body = '') {
  const text = body
    .replace(/->\s*\[[^\]\r\n]+?\]/g, '')
    .replace(/[`*_>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

function stamp(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Frontmatter `image:` paths are under `public/` and must be root-absolute. */
function publicImage(src) {
  if (!src) return null;
  const path = String(src).trim().replace(/\\/g, '/');
  if (!path) return null;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return path.startsWith('/') ? path : `/${path}`;
}

export default function Notes() {
  const mains = useMemo(() => getPublishedMainContent(), []);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = mains;

    if (q) {
      list = mains
        .map((item) => {
          const titleMatch = item.title?.toLowerCase().includes(q);
          const bodyMatch = item.body?.toLowerCase().includes(q);
          if (!titleMatch && !bodyMatch) return null;
          return { item, score: titleMatch ? 2 : 1 };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .map((r) => r.item);
    }

    // Origin date = frontmatter date; newest first.
    return [...list].sort((a, b) => {
      const ad = new Date(a.date || 0).getTime();
      const bd = new Date(b.date || 0).getTime();
      if (ad !== bd) return bd - ad;
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
  }, [mains, query]);

  return (
    <div className="log">
      <div className="log__head">
        <div className="log__title">
          <h1>Log</h1>
          <p className="log__aside">
            Here is where you can understand what I think about, how I think about it, how I work on those thoughts and learn.
          </p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search"
          className="log__search"
          aria-label="search"
        />
      </div>

      {filtered.length > 0 && (
        <ol className="log__stem">
          {filtered.map((item) => {
            const parent = item.parent ? getContentBySlug(item.parent) : null;
            const opening = lead(item.body);
            const imageSrc = item.main ? publicImage(item.image) : null;

            return (
              <li key={item.slug} className="log__item">
                <div className="log__row">
                  <Link to={`/notes/${item.slug}`} className="log__link">
                    {item.date && <time className="log__meta">{stamp(item.date)}</time>}
                    <span className="log__name">{item.title}</span>
                    {opening && <span className="log__lead">{opening}</span>}
                    {parent && <span className="log__belongs">belongs to {parent.title}</span>}
                  </Link>
                  <div className="log__media" aria-hidden={!imageSrc}>
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt=""
                        className="log__image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="log__image log__image--empty" />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {mains.length === 0 && <p className="log__empty">Nothing yet.</p>}
      {mains.length > 0 && filtered.length === 0 && <p className="log__empty">No results.</p>}
    </div>
  );
}
