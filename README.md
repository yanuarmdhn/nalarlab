# nalarlab

Personal portfolio site for Yanuar Ramadhan, a generalist AI evaluator and AI trainer based in Bekasi, Indonesia.

Live at https://nalarlab.loc.cc

## Contents

- `index.html` — the whole site in one file (HTML, CSS, no build step)
- `_headers` — security headers (CSP, Permissions-Policy) for Cloudflare Pages
- `Yanuar_Ramadhan_CV.pdf` — downloadable CV
- `templates/` — template gallery, live at https://templates.nalarlab.loc.cc (e-commerce, company website, landing page, dashboard templates)
- `qa/` — nalarqa, the AI Evaluation & QA Playground, live at https://qa.nalarlab.loc.cc and it.nalarlab.loc.cc (IT Support Simulator)
  - `qa/index.html` — interactive Rubric Scorer demo (five synthetic sample tasks, weighted criteria, justification required)
  - `qa/_headers` — security headers for the qa site

## Deploy

Static sites, deployed to Cloudflare Pages as projects: `nalarlab` (root folder), `nalarqa` (the `qa/` folder), `nalarit` (the `it/` folder), and `nalartemplates` (the `templates/` folder). Any static host works: serve the folder as-is.

## Quality assurance

Manual cross-device QA (mobile phone and desktop) is documented in
[TESTING.md](TESTING.md) — test cases, environments, and checklist — with
real defects found and verified fixed in [BUGS.md](BUGS.md).
