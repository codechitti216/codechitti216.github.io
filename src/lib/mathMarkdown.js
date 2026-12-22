/**
 * Convert \(...\) and \[...\] to $...$ / $$...$$ so remark-math can parse them.
 * Fenced and inline code are left unchanged.
 */
export function convertLatexDelimiters(markdown = '') {
  const src = String(markdown);
  let i = 0;
  let out = '';
  let textStart = 0;

  const flushText = (end) => {
    if (end > textStart) out += convertDelimitersInText(src.slice(textStart, end));
  };

  while (i < src.length) {
    const fence = fenceAt(src, i);
    if (fence) {
      flushText(i);
      const close = findFenceClose(src, fence);
      out += src.slice(i, close);
      i = close;
      textStart = i;
      continue;
    }

    if (src[i] === '`') {
      const inline = inlineCodeAt(src, i);
      if (inline) {
        flushText(i);
        out += src.slice(i, inline.end);
        i = inline.end;
        textStart = i;
        continue;
      }
    }

    i += 1;
  }

  flushText(src.length);
  return out;
}

function convertDelimitersInText(text) {
  let i = 0;
  let out = '';

  while (i < text.length) {
    if (text.startsWith('\\[', i)) {
      const end = text.indexOf('\\]', i + 2);
      if (end !== -1) {
        out += `\n$$\n${text.slice(i + 2, end)}\n$$\n`;
        i = end + 2;
        continue;
      }
    }

    if (text.startsWith('\\(', i)) {
      const end = text.indexOf('\\)', i + 2);
      if (end !== -1) {
        out += `$${text.slice(i + 2, end)}$`;
        i = end + 2;
        continue;
      }
    }

    out += text[i];
    i += 1;
  }

  return out;
}

function isLineStart(src, i) {
  return i === 0 || src[i - 1] === '\n';
}

function fenceAt(src, i) {
  if (!isLineStart(src, i)) return null;

  let j = i;
  let indent = 0;
  while (indent < 3 && src[j] === ' ') {
    indent += 1;
    j += 1;
  }

  const marker = src[j];
  if (marker !== '`' && marker !== '~') return null;

  let n = 0;
  while (src[j + n] === marker) n += 1;
  if (n < 3) return null;

  const lineEnd = src.indexOf('\n', j + n);
  const info = src.slice(j + n, lineEnd === -1 ? src.length : lineEnd);
  if (marker === '`' && info.includes('`')) return null;

  return { start: i, marker, length: n, afterOpen: lineEnd === -1 ? src.length : lineEnd + 1 };
}

function findFenceClose(src, fence) {
  let i = fence.afterOpen;
  while (i < src.length) {
    if (isLineStart(src, i)) {
      let j = i;
      let indent = 0;
      while (indent < 3 && src[j] === ' ') {
        indent += 1;
        j += 1;
      }

      let n = 0;
      while (src[j + n] === fence.marker) n += 1;
      if (n >= fence.length) {
        let k = j + n;
        while (src[k] === ' ' || src[k] === '\t') k += 1;
        if (k === src.length || src[k] === '\n' || src[k] === '\r') {
          return src[k] === '\r' && src[k + 1] === '\n' ? k + 2 : k === src.length ? k : k + 1;
        }
      }
    }

    const next = src.indexOf('\n', i);
    if (next === -1) return src.length;
    i = next + 1;
  }
  return src.length;
}

function inlineCodeAt(src, i) {
  let n = 0;
  while (src[i + n] === '`') n += 1;
  if (n === 0) return null;

  let j = i + n;
  while (j < src.length) {
    if (src[j] !== '`') {
      j += 1;
      continue;
    }

    let m = 0;
    while (src[j + m] === '`') m += 1;
    if (m === n) return { end: j + m };
    j += m;
  }

  return null;
}
