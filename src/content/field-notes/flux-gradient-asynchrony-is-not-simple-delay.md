---
title: "Phase and Amplitude in Flux–Gradient Asynchrony"
subtitle: "Phase and amplitude can both vary when flux and hydraulic gradient respond on different time scales."
lang: "en"
translationKey: "field-note-flux-gradient-asynchrony-not-simple-delay"
date: 2026-06-12
updated: 2026-06-12
concept: "Lagging theory"
tags: ["Lagging Theory", "flux-gradient asynchrony", "non-instantaneous response", "model interpretation"]
evidenceLevel: "diagnostic"
sourceProjects: ["Transformation-uncertainty manuscript", "Lagging Darcy review draft"]
relatedPublications:
  - "A Lagging Model for Describing Drawdown Induced by a Constant-Rate Pumping in a Leaky Confined Aquifer"
  - "Lagging Theory for Periodic Hydraulic Head Signals in Aquifers"
audience: ["journal reviewers", "technical collaborators", "groundwater modelers", "engineering consultants"]
collaborationRelevance: "For readers who want to know how Lagging Theory differs from shifting a drawdown curve in time."
summaryZh: "通量與水力梯度的反應時間不同時，洩降歷線的相位與振幅都會改變。這篇短文說明它與單純時間平移的差別，以及判斷模式是否適用的準則。"
draft: false
noteType: "method-note"
---

## Distinguishing Asynchrony from a Time Shift

The word "lag" can suggest a uniform time shift, in which a drawdown curve is moved later in time until it matches the data. Lagging Theory describes a different process.

In Lagging Theory, flux and hydraulic gradient each have their own response time. When the two differ, drawdown and recovery change in both phase and amplitude, and so do the aquifer properties estimated from them.

## Why Asynchrony Can Appear

Groundwater systems can look delayed for several reasons:

- flow paths can be tortuous or heterogeneous;
- connected and weakly connected pore domains can exchange water at different rates;
- fracture and matrix continua can equilibrate at different speeds;
- capillary-fringe drainage can release water gradually;
- aquitards and boundaries can store and release water;
- hydro-mechanical coupling can make pore pressure and deformation adjust gradually together;
- inertial effects can matter in high-permeability or rapidly forced flow paths.

These mechanisms are physically distinct, yet they can produce similar drawdown curves. Lagging Theory provides a common description of the delay, and site information is then needed to identify its cause.

## Criteria for Use

We retain a lagging interpretation when it meets these criteria:

1. It reduces systematic residuals as well as total error.
2. The improvement remains after a penalty for model complexity, and the parameters are identifiable.
3. It improves predictions of recovery or other data excluded from parameter estimation.
4. It changes a quantity of interest, such as transmissivity, storativity, pumping limit, recovery time, or uncertainty margin.
5. It is consistent with the known hydrogeologic setting.

A lagging model that misses these criteria probably has more parameters than the data can support. One that meets them points to a delayed response worth considering in the design.
