---
title: "The Hidden Assumptions Behind Partial Derivatives in Gradient Descent"
date: "2026-07-18"
main: true
published: true
image: /log/partial_derivative.png   # mains only — beside the post on the log (leading / required)
---
Is Gradient Descent a Cheap trick? If so, what are the other methods and why is Gradient Descent chosen over that? Why does it work despite being a mere trick? 

So, when we call _.backwards()_ in PyTorch or _model.train()_ in Tf, for every parameter (unfrozen) a .grad value is calculated using the computational graph built in the backend. This .grad is essentially the gradient of the loss function or the objective function with respect to that parameter. The "partial derivative" of the loss/objective function w.r.t that parameter. 

Now, lets take a simple example : Lets say $f(x) = x^3 + y^3 + 3xy$. Now, $ \frac{\partial f}{\partial x} $ is $ 3x^2 + 3y $ and $ \frac{\partial f}{\partial y} $ is $ 3y^2 + 3x $. 

The objective function f is to be minimized. The questions I have split here.
-> [/content/03/1.md] 
-> [/content/03/2.md] 
-> [/content/03/3.md] 