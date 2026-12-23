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

The network can learn the atan2(dy, dx) function clearly. I still had a running thought in my mind... in AlphaGo, there are multiple components responsible for individual tasks like 
- Takes the board positions and predicts the probabilities over all the legal moves
- Building a tree from that position
- Evaluating every position in that tree

and things like that.. So, I wanted to think about exploring the possibility of having multiple sub networks for each individual task similar to that of AlphaGo than to just design the reward function and hope that self play and adversarial learning ensure the target behavior emerges. -> [content/10/modular_networks.md]

Coming back to the lens of a single agent figuring out everything, if it is left with one target pocket and need to figure out hitting it again and again until it pots it and gets the signal from the reward function, what happens? -> [/content/10/play_until_pot.md]