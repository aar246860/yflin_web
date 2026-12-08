---
title: "Why Coding Agents Often Make Fluent Academic Prose Worse"
subtitle: "Separating deterministic manuscript verification from prose editing when working with coding agents."
lang: "en"
translationKey: "note-why-coding-agents-degrade-academic-prose"
date: 2026-12-08
updated: 2026-12-08
concept: "Research workflow"
tags: ["coding agents", "manuscript verification", "scientific writing"]
evidenceLevel: "conceptual"
sourceProjects: ["Web-first manuscript workflow"]
relatedPublications: []
audience: ["researchers", "coauthors"]
collaborationRelevance: "Separating deterministic manuscript verification from prose editing when working with coding agents."
summaryZh: "用程式代理核對論文中的符號、單位和數值，行文與論證則由作者掌握。"
metaDescription: "Separating deterministic manuscript verification from prose editing when working with coding agents."
draft: false
noteType: "method-note"
---

When writing manuscripts with coding agents such as Codex, a recurring pattern shows up as soon as we move from equations and scripts to prose editing. Asking a coding agent to polish an already fluent paragraph often makes it read worse, not better. Sentences that previously carried a clear physical narrative get compressed into choppy, overly guarded statements or dry changelog summaries, and the author ends up rewriting the paragraph by hand just to restore its natural flow.

The issue is not grammar. Coding agents are optimized for minimal diffs, defensive precision, and literal rule compliance. Those habits are valuable when refactoring software, but they work against scientific writing. In well hydraulics and groundwater hydrology, a strong paragraph guides the reader from the physical mechanism to the mathematical formulation and then to the field implication. When a coding agent edits prose, it tends to flatten transitions, repeat rigid sentence templates, or replace established disciplinary terminology with generic software or machine learning phrasing.

A more practical workflow separates deterministic verification from authorial writing. Coding agents are genuinely reliable at auditing symbol definitions, verifying dimensional consistency, synchronizing computed values into LaTeX tables and macros, scanning for missing citations or malformed references, and enforcing explicit terminology rules. Narrative rhythm, physical emphasis, and how an argument speaks to fellow hydrologists still belong with the author. Letting the agent guard technical consistency while keeping prose flow under human control saves far more revision time than asking a coding model to rewrite finished text.
