---
title: "Exploring Billiard Simulators"
date: "2026-12-01"
main: false
published: true
parent: content/10/main.md
---

So, I started working on the simulator by pestering my Agent to take inspiration from opensourced simulators and make them "3D" and "More physics aware". So after burning a lot of tokens, I had a pretty good simulator which looked something like this:

| Break shot | Cue view | Table HUD |
| :---: | :---: | :---: |
| ![Break shot](/content/10/old_break.png) | ![Cue view](/content/10/old_cue.png) | ![Table HUD](/content/10/old_hud.png) |


Then came an unexpected plot twist. How do you mathematically model this entire engine into simple callable functions with which you can interact with and run the experiments on the world. When I tried to work on designing this layer, I realised I was working on something which was not my primary goal. 

So, I realised that it is better to keep the non RL layers of the project "Grug Brained"ly simple, 2D and then after burning a few more tokens, the simulator looked something like this : 

| Break shot | Cue view | Table HUD |
| :---: | :---: | :---: |
| ![Break shot](/content/10/new_break.png) | ![Cue view](/content/10/new_cue.png) | ![Table HUD](/content/10/new_hud.png) |

Now to design the interaction layer, it was fairly simple because, it was a 2D coordinate system with a fixed frame of reference. At any cue ball position, we would have the 2D coordinate, the angle at which we hit the cue and with what velocity. 

![To give you an idea](/content/10/new_reference.png)