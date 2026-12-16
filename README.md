# nalarlab

Personal portfolio site for Yanuar Ramadhan, a generalist AI evaluator and AI trainer based in Bekasi, Indonesia.

Live at https://nalarlab.loc.cc

## Contents

- `index.html` — the whole site in one file (HTML, CSS, no build step)
- `_headers` — security headers (CSP, Permissions-Policy) for Cloudflare Pages
- `Yanuar_Ramadhan_CV.pdf` — downloadable CV
- `Yanuar_Ramadhan_Portfolio.pdf` — downloadable portfolio
- `qa/` — nalarqa, the AI Evaluation & QA Playground, live at https://qa.nalarlab.loc.cc
  - `qa/index.html` — interactive Rubric Scorer demo (five synthetic sample tasks, weighted criteria, justification required)
  - `qa/_headers` — security headers for the qa site

## Deploy

Static sites, deployed to Cloudflare Pages as two projects: `nalarlab` (root folder) and `nalarqa` (the `qa/` folder). Any static host works: serve the folder as-is.
