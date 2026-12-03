---
title: "Title"
date: "2026-12-01"
main: false
published: false
# parent: content/01/other.md
# image: /log/your-image.png   # mains only — beside the post on the log (leading / required)
---

Say the thing.

A fork is another file in the same topic folder. -> [content/01/other.md]

Topic folders are index-based: `content/01/`, `content/02/`, …
`main: true` puts this file on the log (any depth).
`published: false` hides a main from the log entirely. Omit it or set `true` to show it.
`image:` is only used for mains (`main: true`). Put the file under `public/` and set a root path (e.g. `/log/your-image.png`).
