---
title: "Designing the Interaction Layer"
date: "2026-12-01"
main: false
published: true
parent: content/10/main.md
---

I felt sticking to how we interact with the snooker table in the physical world, would be the simplest way to design this interaction layer. 

The main actions we as humans do are :
| Action | Function design | Description of the inputs |
| :--- | :--- | :--- |
| Place balls | `baize.place(cue, 1.0, 0.7)` | `cue`: which ball; `(1.0, 0.7)`: coordinate of the ball on the board |
| Take shots | `baize.strike(cue, angle=12.0, power=5)` | `angle`: striking angle; `power`: self-explanatory |
