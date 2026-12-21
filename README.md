# nalarlab

Personal portfolio site for Yanuar Ramadhan, a generalist AI evaluator and AI trainer based in Bekasi, Indonesia.

Live at https://nalarlab.loc.cc

## Contents

- `index.html` — the whole site in one file (HTML, CSS, no build step)
- `_headers` — security headers (CSP, Permissions-Policy) for Cloudflare Pages
- `Yanuar_Ramadhan_CV.pdf` — downloadable CV
- `templates/` — template gallery, live at https://templates.nalarlab.loc.cc (seven templates: e-commerce, apparel, SaaS, corporate site, landing page, LMS dashboard, wedding invitation)
- `qa/` — nalarqa, the AI Evaluation & QA Playground, live at https://qa.nalarlab.loc.cc: four interactive demos on synthetic data — rubric scorer, side-by-side comparison, transcript checker, and a simulated business record audit (numbers/dates consistency, rubric fairness, answer leakage, approve/send-back verdict with audit note)
- `it/` — nalar IT Support Simulator, live at https://it.nalarlab.loc.cc (ticket triage, PC troubleshooting, knowledge base)
- `kasir/` — Kasir Warung Kelontong landing page and static browser demo, live at https://kasir.nalarlab.loc.cc (see `kasir/README.md`); the case page is `kasir-warung-kelontong-case.html` in the root

## Deploy

Static sites, deployed to Cloudflare Pages as projects: `nalarlab` (root folder, excluding the subproject folders), `nalarqa` (the `qa/` folder), `nalarit` (the `it/` folder), `nalartemplates` (the `templates/` folder), and `nalarkasir` (the `kasir/` folder). Any static host works: serve the folder as-is.

## Quality assurance

Manual cross-device QA (mobile phone and desktop) is documented in
[TESTING.md](TESTING.md) — test cases, environments, and checklist — with
real defects found and verified fixed in [BUGS.md](BUGS.md).
