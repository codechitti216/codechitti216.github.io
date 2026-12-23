import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { getContentBySlug, slugFromPath } from '../lib/content';
import MermaidDiagram from './MermaidDiagram';

const remarkPlugins = [remarkGfm, remarkMath];
const sanitizeSchema = {
  ...defaultSchema,
  protocols: {
    ...defaultSchema.protocols,
    href: [...(defaultSchema.protocols?.href || []), 'comment'],
  },
};
const rehypePlugins = [rehypeRaw, [rehypeSanitize, sanitizeSchema], [rehypeKatex, { throwOnError: false }]];

function allowCommentUrls(url) {
  if (url.startsWith('comment:')) return url;
  return defaultUrlTransform(url);
}

function flattenText(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join('');
  if (typeof node === 'object' && node.props?.children != null) {
    return flattenText(node.props.children);
  }
  return '';
}

const VIDEO_EXT = /\.(mp4|webm|ogv|mov)(\?.*)?$/i;

/** `![alt](file)` shows the file. `[text](file)` stays a link. */
function MarkdownMedia({ src, alt, title }) {
  if (src && VIDEO_EXT.test(src)) {
    return (
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        aria-label={alt || undefined}
        title={title}
      />
    );
  }
  return <img src={src} alt={alt || ''} title={title} />;
}

function mermaidChartFromPre(children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (!child || typeof child !== 'object') continue;
    const cls = child.props?.className;
    const className = Array.isArray(cls) ? cls.join(' ') : String(cls || '');
    if (/(^|\s)language-mermaid(\s|$)/.test(className)) {
      return flattenText(child.props.children).replace(/\n$/, '');
    }
  }
  return null;
}

function plan(body = '') {
  const items = [];
  let n = 0;
  const injected = body.replace(/->\s*\[([^\]\r\n]+?)\]/g, (_, path) => {
    const slug = slugFromPath(path);
    if (!slug) return _;
    n += 1;
    items.push({ n, slug });
    return `[${n}](comment:${n})`;
  });
  return { injected, items };
}

function excerpt(body = '') {
  return body.replace(/->\s*\[[^\]\r\n]+?\]/g, '').replace(/\s+/g, ' ').trim();
}

function placePopup(mark, pop) {
  const m = mark.getBoundingClientRect();
  const w = pop.offsetWidth;
  const h = pop.offsetHeight;
  const gap = 10;
  let left = m.left + m.width / 2 - 16;
  let top = m.bottom + gap;
  if (left + w > window.innerWidth - 12) left = window.innerWidth - 12 - w;
  if (left < 12) left = 12;
  let above = false;
  if (top + h > window.innerHeight - 12 && m.top - gap - h > 12) {
    top = m.top - gap - h;
    above = true;
  }
  return { top, left, above, anchor: m.left + m.width / 2 - left };
}

/**
 * -> [note.md] is a path to a note. The stem and title exist only
 * there. The title opens that note’s page. Hovering it pops the note up.
 */
export default function MarginProse({ body }) {
  const { injected, items } = useMemo(() => plan(body), [body]);
  const byN = useMemo(() => new Map(items.map((item) => [item.n, item])), [items]);
  const marks = useRef(new Map());
  const popRef = useRef(null);
  const closeTimer = useRef(null);
  const [open, setOpen] = useState(null);
  const [box, setBox] = useState(null);

  const show = (n) => {
    window.clearTimeout(closeTimer.current);
    setOpen(n);
  };

  const scheduleHide = (event) => {
    const next = event?.relatedTarget;
    if (next instanceof Node) {
      if (popRef.current?.contains(next)) return;
      for (const mark of marks.current.values()) {
        if (mark?.contains(next)) return;
      }
    }
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 180);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (open == null) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null);
    };
    const onDown = (event) => {
      const mark = marks.current.get(open);
      if (mark?.contains(event.target) || popRef.current?.contains(event.target)) return;
      setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open == null) {
      setBox(null);
      return undefined;
    }
    const place = () => {
      const mark = marks.current.get(open);
      const pop = popRef.current;
      if (!mark || !pop) return;
      setBox(placePopup(mark, pop));
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  const openItem = open == null ? null : byN.get(open);
  const child = openItem ? getContentBySlug(openItem.slug) : null;

  return (
    <div className="branch-log">
      <ReactMarkdown
        urlTransform={allowCommentUrls}
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          img: MarkdownMedia,
          pre: ({ children, ...props }) => {
            const chart = mermaidChartFromPre(children);
            if (chart != null) return <MermaidDiagram chart={chart} />;
            return <pre {...props}>{children}</pre>;
          },
          a: ({ href, children }) => {
            if (href && href.startsWith('comment:')) {
              const n = Number(href.slice('comment:'.length));
              const item = byN.get(n);
              if (!item) return null;
              const note = getContentBySlug(item.slug);
              if (!note) return null;
              const promoted = note.main === true;
              return (
                <span className={`fork${open === n ? ' is-open' : ''}${promoted ? ' is-main' : ''}`}>
                  <Link
                    to={`/notes/${note.slug}`}
                    className="fork__title"
                    aria-expanded={open === n}
                    ref={(el) => {
                      if (el) marks.current.set(n, el);
                      else marks.current.delete(n);
                    }}
                    onMouseEnter={() => show(n)}
                    onMouseLeave={scheduleHide}
                    onFocus={() => show(n)}
                    onBlur={scheduleHide}
                  >
                    {note.title}
                    {promoted && <span className="fork__cue">main</span>}
                  </Link>
                </span>
              );
            }
            return (
              <a
                href={href}
                className="text-gray-700 underline decoration-gray-300 underline-offset-2 hover:decoration-gray-700"
                target={href && href.startsWith('http') ? '_blank' : undefined}
                rel={href && href.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {injected}
      </ReactMarkdown>

      {child && (
        <Link
          to={`/notes/${child.slug}`}
          className={`branch-pop${child.main === true ? ' is-main' : ''}${box?.above ? ' is-above' : ''}`}
          style={{
            top: box ? box.top : 0,
            left: box ? box.left : 0,
            visibility: box ? 'visible' : 'hidden',
            '--pop-anchor': `${box ? box.anchor : 16}px`,
          }}
          ref={popRef}
          onMouseEnter={() => show(open)}
          onMouseLeave={scheduleHide}
        >
          <span className="branch-pop__title">{child.title}</span>
          {child.main === true && <span className="branch-pop__cue">also a main</span>}
          <span className="branch-pop__body">{excerpt(child.body)}</span>
        </Link>
      )}
    </div>
  );
}
