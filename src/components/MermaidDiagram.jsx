import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';

let renderSeq = 0;

function mermaidTheme() {
  if (typeof document === 'undefined') return 'neutral';
  if (document.documentElement.classList.contains('dark')) return 'dark';
  return 'neutral';
}

export default function MermaidDiagram({ chart }) {
  const reactId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);
  const [theme, setTheme] = useState(mermaidTheme);

  useEffect(() => {
    const sync = () => setTheme(mermaidTheme());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const id = `mermaid-${reactId}-${++renderSeq}`;
    setFailed(false);
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme,
      fontFamily: 'IBM Plex Sans, sans-serif',
    });
    mermaid
      .render(id, chart)
      .then(({ svg: next }) => {
        if (!cancelled) setSvg(next);
      })
      .catch(() => {
        if (!cancelled) {
          setSvg('');
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [chart, reactId, theme]);

  if (failed) {
    return (
      <pre className="mermaid-diagram mermaid-diagram--error">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div
      className="mermaid-diagram"
      role="img"
      aria-label="diagram"
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
