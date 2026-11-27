[English](README.md) | [中文](README.zh.md)

# MultiTrace

**Follow an investigation from scattered evidence to a decision a human can review.**

MultiTrace is an interactive browser prototype for an AI-assisted investigation workflow, developed for the **2026 Deloitte Digital Camp**. It makes a proposed seven-agent architecture explorable through a case walkthrough, evidence graph and investigation console.

[Open the interactive demo](https://yil337.github.io/multitrace-demo/) · [First version, in Chinese](https://yil337.github.io/multitrace-demo/v1/) · [Developer profile](https://github.com/yil337)

**Demo scope:** this repository runs a frontend simulation with sample data and scripted agent activity. It does not run live LLM agents or connect to enterprise systems. Timings, confidence values and case outcomes shown in the demo are illustrative, not measured production results.

## Explore the workflow

- **Twelve investigation steps.** Move from case intake and evidence preparation through cross-source analysis, hypothesis review and final reporting.
- **Seven agent roles.** Inspect the proposed responsibilities of orchestration, document intelligence, entity graphs, statistics, behavior analysis, hypothesis testing and reporting.
- **Evidence you can navigate.** Explore relationships in the interactive graph, inspect supporting records and follow references back through the example case.
- **Human review points.** The interface shows where an investigator authorizes work, reviews a hypothesis or approves a handoff.

The prototype explores a practical question: when multiple AI components contribute to an investigation, how can a person see what happened and decide whether to trust the next step?

## What is implemented here

| Implemented in the browser | Presented as system design |
| --- | --- |
| Navigable case views and investigation console | Agent orchestration and durable backend state |
| Scripted progress, logs and review interactions | Live LLM inference and enterprise connectors |
| Interactive evidence graph with an entity profile | Production evidence ingestion and verification |
| Findings with sources and tags; sign-off gates that hold the pipeline | Deployment, compliance and performance guarantees |

The current interface is an investigator's link chart: twelve steps down the side, the evidence graph in the middle, and a profile of whatever is selected, with three points where the pipeline stops until a person signs. It is plain **HTML, CSS and JavaScript** with an SVG graph and no dependencies: the case is in `data.js`, the interface in `app.js` and `style.css`.

The first version of the demo is kept at [`/v1/`](https://yil337.github.io/multitrace-demo/v1/). It is in Chinese, uses **vis-network** for the graph, and includes the architecture and documentation panels and the companion document view (`v1/pdf.html`).

## Run locally

With Python 3 installed:

```bash
git clone https://github.com/yil337/multitrace-demo.git
cd multitrace-demo
python3 -m http.server 8000
```

Open **http://localhost:8000**. Authorise the investigation, then step through with the arrow keys or the Next step button; click any entity or specialist to see what is on file. `?step=8` opens at a given step. No API key is required for the simulation. The first version at `/v1/` loads its graph library from a CDN and needs an internet connection.
