---
title: "The Hidden Assumptions Behind Partial Derivatives in Gradient Descent"
date: "2026-07-18"
main: true
published: true
image: /log/partial_derivative.png   # mains only — beside the post on the log (leading / required)
---
Is Gradient Descent a Cheap trick? If so, what are the other methods and why is Gradient Descent chosen over that? Why does it work despite being a mere trick? 

So, when we call .backwards() in PyTorch of model.train() in Tf, for every parameter (unfrozen) a .grad value is calculated using the computational graph build in the backend. Now