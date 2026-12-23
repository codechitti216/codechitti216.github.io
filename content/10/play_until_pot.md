---
title: "We let the agent figure things out by hitting the cue until it pots the red ball"
date: "2026-12-01"
main: false
published: true
parent: content/10/main.md
---

This is me going with my intuition and no experience in working on RL. I am taking a conscious decision by not starting from randomly initialized weights. Instead, I’m starting the network from the head-on hitting model we trained earlier, adhering to the exact progression I had in mind : touching the ball first, then learning how to pot it.

code setup is : 

```python
# The earlier supervised head on training setup followed by : 
```
![this.](/content/10/Loop_flow_chart.svg)

The main issue here is, lets say there are N runs in each episodes, we will have {r1,r2,...rn} rewards for each of those runs. So, at the end of the episodes, we will have a $ Reward = \sum_{i=1}^{n} r_i$. Now, the question becomes is this "Reward" directly differentiable? the calculation of it involves a lot of physics code which is not directly differentiable. Time to open the textbook and see how this non differentiability is handled. All my learnings to understand the lens of RL would be recorded here -> [/content/07/main.md]
