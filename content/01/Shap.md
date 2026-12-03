---
title: "ShAP (Shapely Additive Explanations)"
date: "2026-12-01"
main: false
parent: content/01/Pilot.md
---

Lets say I have a dataset D with 100 data points {d1 - d100}. Each point in D has 10 features {f1 - f10} and 1 target {f11}

Now, I train a model M which takes in {f1 - f10} and predicts {f11}

I will calculate the average data point across d and call it d' = {f1'- f10'}

I have a new test data point d101 with the 10 features. 

Now, to construct a 10 dimensional feature as an input to the trained model M, I have 2 sources. 
- The new data point d101
- The Average data point d'

If we look at this task as a step by step task (as in.. chosing one variable at a time). If I were to calculate the SHAP value of the feature f5

Now, I can place the task of selecting f5 in 10 places. 

One such example : 

-,-,-,f5,-,-,-,-,-,-

There are 3 places before f5 and 6 places after it. If I consider that any feature I select before f5, comes from the average data point and any feature I select after f5 to come from the new data point. 

There can be permutations which output the same final feature set. 

for example. 

f1,f2,f3,f5,f6,f4,f7,f8,f9,f10 

and 

f3,f2,f1,f5,f7,f4,f6,f10,f9,f8

result in the same set of 2 final vector pair ([f1',f2',f3',f4,f5,f6,f7,f8,f9,f10] and [f1',f2',f3',f4,f5',f6,f7,f8,f9,f10]]) (many permutations collapse to the same feature vector)

Pass these as separate inputs to the model and calculate the difference. weight it by the number of possibilities which will result the same vector and add it up. 

That is the shap value. 

Now, why there is this much complication has some roots in Game Theory apparently.. but thats a topic for another day.. Opening a thread here for that. -> [content/01/coalitions.md]