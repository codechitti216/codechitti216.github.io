---
title: "Title"
date: "2026-12-01"
main: false
published: false
# parent: content/other.md
# image: /log/your-image.png   # mains only — beside the post on the log (leading / required)
---

Say the thing.

A fork is another file in this folder. -> [content/other.md]

Show a file in the note: ![caption](/content/10/shot_02.gif)
Link to a file: [caption](/content/10/new_breaking.mp4)
Show a file and keep it clickable: [![caption](/content/10/Loop_flow_chart.svg)](/content/10/Loop_flow_chart.svg)

`main: true` puts this file on the log.
`published: false` hides a main from the log entirely. Omit it or set `true` to show it.
`image:` is only used for mains (`main: true`). Put the file under `public/` and set a root path (e.g. `/log/your-image.png`).
