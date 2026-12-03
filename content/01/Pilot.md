---
title: "Are Tree-based models inherently more transparent and interpretable than other families of models?"
date: "2026-11-10"
main: true
published: true
image: /log/Explaiable_Trees.png
---

This is my attempt towards understanding what machine learning models learn and how to interpret their understanding directly than through inferences through stress testing.  


# Introduction

Lets take a classic Tabular data for tree based models where we can establish a monotonous relationship between the features and the output with an intuitive rationale.. for example The Census Data.

Then, we train the following on the data. 

- Decision Tree
- Random Forest
- Boosted Tree family (LightGBM)

and analyse the tradeoffs between the method of training (Single model vs Ensemble) and the predictive performance.

Coming to the dataset, we have around 800 data points with 12 features and a Target (binary flag of "Income_Over_50K") -> The split of data to train + test -> Train the models.. 

After the models are trained. Now, how do we start dissecting what the model has learnt? What is the one metric per model per feature per data point which tells us how much it has affected the output?

**ShAP (Shapley Additive exPlanation).** 

Now, this is a metric which measures the contribution of a certain feature in the model's prediction on a specific data point and to understand the math behind the calculation of its value and its significance, look into the below thread -> [content/01/Shap.md] 

Lets say my model takes in {N} features as inputs and these features have {n} shap values for one data point and we do this across the entire dataset. We will have {d x N} shap values. 

The question now becomes.. if we hypothesize that an increase in the value of a certain feature helps the prediction become better/worse.. for example.. in our example, lets take "capital-gain" or "education-num". 

An increase in these features intuitively tells you that the probability of ">50k" increases right. Which also means the shap value should increase. Sounds orchestrated? 

Lets reason it with an example.. lets say the target is.. the probability of completing a task... and the input is the number of hours of effort put into the work.. it intuitively makes sense that higher the input, better the probability.. So, when I put an average amount of work, lets say my probability is p0. Now, I have increased the effort feature, the predicted probability increased to p1. Now, I have increased it further and the predicted probability became p2. 

Now, our assumption was : p2>p1 which also implies p2 - p0 > p1 - p0. Yes? 

This is precisely shap. We proved that for our hypothesis to hold, shap(f2) should be greater than shap(f1). 

Now, if we plot the feature values against the shap values for all the features and see how many of the plots agree with our hypotheses.. how do you interpret a plot going against your hypothesis or the analysis turns inconclusive is the question looking it from an interpretability lens. 

I have done this analysis in this notebook :

and turns out..

```text
┌───────────────┬───────────┬────────────┬──────────────────┐
│ Model         │ Align (%) │ Oppose (%) │ Inconclusive (%) │
├───────────────┼───────────┼────────────┼──────────────────┤
│ Decision Tree │ 16.666667 │  0.000000  │    83.333333     │
│ Random Forest │ 16.666667 │  0.000000  │    83.333333     │
│ LightGBM      │  0.000000 │ 16.666667  │    83.333333     │
└───────────────┴───────────┴────────────┴──────────────────┘
```
Now, the work from here splits into : 
- Is Shap even the the right metric to compare against the feature value? -> [content/01/Shap_vs_PFI.md]
- How do we interpret these non straight forward questions and build and explanation layer around them while taking into consideration the co-feature interactions
-> [content/01/XAI_results_exploration.md]
- Another question arrises.. can we train these models while setting certain rules about our prior beliefs?

We shall stick to the 3rd question in this main thread. 

Next step was to see if there exists such line of prior work. 

On google, Search text : Can we train machine learning models while forcing them to follow certain hypothesis? If so, what are these families of models? 

Key words in the results : 
- LightGBM has an inbuilt method to train models while adhering to prior beliefs.
- Generalized Additive Models
- Explaiable Boosting Machines
- Monotonic Neural Networks

Lets look into each of these models individually at -> [content/01/Explainable_Architectures.md]