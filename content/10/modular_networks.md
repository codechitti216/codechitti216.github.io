---
title: "Modular Networks for individual aspects of the game"
date: "2026-12-01"
main: false
published: true
parent: content/10/main.md
---

If we were to think about what these individual aspects of the game are, these are all that I can think of. 

```markdown
- Looking at the ball and selecting a certain ball. 
- At which angle and at what speed do we hit the cue ball. (Maybe this also includes which pocket we are targetting the target ball in)
```

Now that I think of the first aspect in terms of model building, there are 2 challenges : 
- The number of balls on the board keep changing so, this is not a standard probability distribution over a fixed length. 
- Getting the training data to train it in a supervised manner is a major data acquisition task. 

```
But, can we train this entire modular network setup in a reinforced end to end fashion is another question. 
```