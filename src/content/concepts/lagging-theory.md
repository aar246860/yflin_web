---
title: "Lagging Theory"
subtitle: "Drawdown and recovery when groundwater flux and hydraulic gradient respond at different rates."
metaDescription: "Lagging Theory assigns separate relaxation times to groundwater flux and hydraulic gradient, with applications to pumping, recovery, periodic head, and thermal response tests."
lang: "en"
translationKey: "concept-lagging-theory"
date: 2026-06-12
updated: 2026-11-02
concept: "Lagging theory"
tags: ["Lin and Yeh 2017", "generalized Darcy law", "flux-gradient lag"]
evidenceLevel: "diagnostic"
sourceProjects: ["Lagging Theory manuscripts", "thermal-response extension", "Lagging Darcy review draft"]
relatedPublications:
  - "A Lagging Model for Describing Drawdown Induced by a Constant-Rate Pumping in a Leaky Confined Aquifer"
  - "Analysis of Unconfined Flow Induced by Constant Rate Pumping Based on the Lagging Theory"
  - "Well Hydraulics in Wedge-Shaped Aquifer: Unsteady Darcian Flow Model Revisited by Lagging Theory"
  - "Analysis of Groundwater Time Series with Limited Pumping Information in Unconfined Aquifer: Response Function Based on Lagging Theory"
  - "Simplified Theoretical Analyses of Lagging Darcy Flow and Land Subsidence"
  - "Lagging Theory for Periodic Hydraulic Head Signals in Aquifers"
  - "Diagnosing Apparent Hydraulic Memory in Pressurized Slug Tests With a Lagging Theory Framework"
audience: ["well hydraulics researchers", "reviewers", "method developers"]
collaborationRelevance: "For teams whose measured drawdown departs from classical solutions in timing or amplitude."
summaryZh: "延遲理論讓地下水通量與水力梯度各有自己的反應時間，用以描述抽水、回復與週期性水位變化中的延遲現象，並評估其對工程判斷的影響。"
draft: false
order: 1
researchQuestion: "When does asynchrony between flux and gradient explain drawdown that a classical model misses?"
decisionUse: "Evaluate whether a model with delayed response improves predictions once its additional parameters are taken into account."
---

<span id="the-core-mechanism" aria-hidden="true"></span>

## Model Idea

Classical Darcy's law relates water flux to the hydraulic gradient at the same instant. Flux describes the water moving through the aquifer; the gradient describes the spatial change in head or drawdown that drives the flow. [Lin and Yeh (2017)](https://doi.org/10.1002/2017WR021115) relaxed this assumption in a model of constant-rate pumping, allowing flux and drawdown gradient to adjust on different macroscopic response times.

The lag changes the shape of a drawdown curve as well as its timing. The two lag parameters describe the delay at the scale of observation, where several microscopic processes may contribute.

The two lag times in the 2017 formulation have distinct roles, using the same notation as the demonstration below:

- flux-response lag, τ<sub>q</sub>, belongs to the water-flux side of the relation;
- drawdown-gradient lag, τ<sub>s</sub>, belongs to the drawdown-gradient side.

For the initial conditions used in this demonstration, equal lags cancel and the solution reduces to classical Darcy flow, as it does when both are zero. Try the [Classical Darcy preset in the pumping demo](#lagging-pumping-demo), then separate the lags to see how early drawdown changes. The calculation assumes a line source and neglects wellbore storage.

## Published Cases

- **Constant-rate pumping, 2017.** [Lin, Y.-C., and Yeh, H.-D., Water Resources Research](https://doi.org/10.1002/2017WR021115) formulated lagging flow in a leaky confined aquifer and compared its solution with pumping test data from a fractured aquifer in South Dakota, United States. Agreement was particularly good at early pumping time, and the estimated lags varied with observation distance. The [NYCU publication record](https://scholar.nycu.edu.tw/en/publications/a-lagging-model-for-describing-drawdown-induced-by-a-constant-rat/) provides the abstract and published citation.
- **Periodic hydraulic head, 2026.** [Lin and Kurylyk, Journal of Hydrology](https://doi.org/10.1016/j.jhydrol.2026.134913) examined why the diffusivity estimated from amplitude damping can disagree with the diffusivity estimated from phase lag. Their two-lag formulation reconciled the two estimates for hydraulic head observations from Tuolumne Meadows, United States, and the Meghna River, Bangladesh. See the [publisher record](https://www.sciencedirect.com/science/article/pii/S0022169426000107) for the study and its assumptions.

- **Pressurized slug tests, 2026.** [Lin and Cheng, Advances in Water Resources](https://doi.org/10.1016/j.advwatres.2026.105381) analyzed slug test data from three wells in the Minnelusa aquifer near Spearfish, South Dakota, United States, comparing classical and lagging formulations through residual analysis and Bayesian estimation. One well was tested repeatedly at different pressure amplitudes. When one pressure condition was excluded from parameter estimation, the formulation with a pressure trend predicted it with a lower mean error than the classical and shared-lag formulations. The estimated apparent memory varied with pressure under the reported test conditions. Relating it to aquifer material requires independent information on wellbore response, support scale, and pressure dependence. The [publisher record](https://www.sciencedirect.com/science/article/pii/S0309170826001764) states that data are available on request.

In each of these studies the lagging solution reproduced the measured response under its stated assumptions. Several mechanisms can produce the estimated lag, including flow-path adjustment, domain exchange, drainage, leakage, storage, and unresolved heterogeneity, and additional observations are needed to tell them apart. The [minimum tests below](#minimum-tests) list what we look for when applying the model to a new well, frequency, or site.

## Concise Definition

Lagging Theory describes groundwater flow in which flux and hydraulic gradient respond on separate time scales. Extensions to boundary movement and thermal response carry their own model assumptions and validation.

Where asynchronous response matters, a lagging formulation should reduce systematic residuals, improve predictions for data excluded from parameter estimation, and change at least one engineering quantity once its additional parameters are taken into account.

## Extensions

Later work applies the theory to other settings:

- in unconfined aquifers, lag times enter the free-surface condition and represent capillary-fringe release and capillary-suction drainage;
- in [periodic head signals](https://doi.org/10.1016/j.jhydrol.2026.134913), flux lag and head lag separate amplitude damping from phase offset, which explains why the two can yield different diffusivities;
- in engineering interpretation, the lagging solution is one of the candidate models for estimating aquifer properties from measured drawdown.

Lagging Theory complements the models of Darcy, Theis, and Neuman, and those for delayed yield, leakage, and dual porosity, by accounting for asynchrony between flux and gradient.

## Minimum Tests

Before adopting a lagging model, we look for the following:

1. Systematic residuals decrease.
2. The improvement remains after a penalty for model complexity.
3. The parameters are identifiable at the precision the application needs.
4. Synthetic numerical simulations with known parameters are recovered within the stated uncertainty.
5. Predictions improve for time intervals, recovery data, or wells excluded from parameter estimation.
6. The difference affects a quantity used in engineering design.

The [pressurized slug-test case above](#published-cases) illustrates residual analysis, Bayesian estimation, and prediction of pressure data excluded from parameter estimation.

For pumping-test applications, see [When Does a Pumping Test Need Lagging Darcy Law?](../../field-notes/when-does-a-pumping-test-need-lagging-darcy-law/).

## Relation to Other Non-Equilibrium Models

Lagging Theory overlaps mathematically with dual-porosity, delayed-yield, and other non-equilibrium models. The overlap allows flow-path adjustment, exchange between domains, capillary drainage, and hydro-mechanical coupling to be compared within one compact formulation.

## Discuss a Research Question

For an academic discussion, see the [research collaboration page](../../collaborate/#academic-research). Good starting points include application across frequencies or sites, comparison with a dual-domain model, or a new analysis of pumping and recovery data. Please describe the pumping schedule, the measured response, and the explanations under consideration. Contact [Ying-Fan Lin at yflin1110@cycu.edu.tw](mailto:yflin1110@cycu.edu.tw?subject=Lagging%20Theory%20research%20discussion).
