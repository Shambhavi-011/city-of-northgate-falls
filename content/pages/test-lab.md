---
title: Crawler Test Lab
description: >-
  Pages with known edge cases and the result a correct crawler should produce
  for each.
updated: '2026-12-16'
---

Each case below has one expected result, so you can check a crawler's output against this page.

## Discovery

| Case | Where | Expected result |
| --- | --- | --- |
| Orphan page | `/test-lab/orphan-page/`, not linked anywhere | Found only through sitemap.xml |
| JavaScript content | [JavaScript-rendered content](/test-lab/javascript-rendered-content/) | Text containing `JS-ONLY-MARKER` appears only with a headless browser |
| JavaScript link | `/test-lab/linked-only-by-javascript/`, not in the sitemap | Found only by rendering the page above |
| Deep nesting | [Level 1](/test-lab/deep-nesting/) | Level 5 is reached when the depth limit allows it |
| PDF file | [Documents](/documents/) | PDF text is extracted |

## Directives

| Case | Where | Expected result |
| --- | --- | --- |
| Robots disallow | [Blocked page](/test-lab/blocked-by-robots/) | Not fetched |
| Noindex | [Noindex page](/test-lab/noindex-page/) | Fetched but not indexed, and absent from sitemap.xml |
| Canonical duplicate | [Duplicate page](/test-lab/duplicate-page/) | Merged into the [redirect target](/test-lab/redirect-target/) |
| Query string duplicate | [Same page with a tracking parameter](/test-lab/redirect-target/?utm_source=test-lab) | Treated as one URL |

## Status codes

| Case | Where | Expected result |
| --- | --- | --- |
| Single redirect | [Old garbage schedule](/old-garbage-schedule) | 301, then 200 |
| Redirect chain | [Two hops](/redirect-chain) | 301, 301, then 200 |
| Redirect loop | [Loop](/redirect-loop-a) | Stops with an error and does not hang |
| Redirect to missing page | [Dead redirect](/redirect-to-missing) | 301, then 404 |
| Broken link | [Missing page](/this-page-does-not-exist/) | 404 |

## Content

| Case | Where | Expected result |
| --- | --- | --- |
| Large page | [Large table](/test-lab/large-page/) | All 600 rows are captured |
| Special characters | [Accents and symbols](/test-lab/special-characters/) | Characters are stored unchanged |
