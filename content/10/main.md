---
title: "Alpha got a Go. An audacious attempt to give Beta Billiards."
date: "2026-12-01"
main: true
published: true
image: /log/Baize.jpg
---
I’ve spent enough hours at my university snooker table (and zero hours in tournaments) to know that, the magic in the game starts when the players start worrying more about leaving the opponent with a better position than potting their target ball. 

So this will be my audacious attempt to teach an agent to progressively learn how to not foul, how to pot a ball, how to position and then hopefully see the holy grail of emergent behavior where the agent plays a safety shot. 

The first step to do this is building a simulator or forking a pre existing one about which I talk here -> [/content/10/simulator.md]

The simulator is ready!

So is the interaction layer -> [/content/10/interaction.md]

Now, just for thrills.. asked my agent to simulate a break and record a video of it. It looks something like [this!](/content/10/new_breaking.mp4).

So yeah.. the sim works.. to start with the experiments, lets see if a neural network can learn to touch the ball in a supervised manner. -> [dl_agent1.md]

