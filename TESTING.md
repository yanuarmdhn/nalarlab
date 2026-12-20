# Manual Testing — nalarlab

This repository holds three live static sites: the portfolio
([nalarlab.loc.cc](https://nalarlab.loc.cc)), the AI Evaluation & QA
Playground ([qa.nalarlab.loc.cc](https://qa.nalarlab.loc.cc)), and the IT
Support Simulator ([it.nalarlab.loc.cc](https://it.nalarlab.loc.cc)), plus
the template gallery. All testing is manual cross-device QA performed by the
author on his own live projects: every change is checked on a mobile phone
and a desktop browser before it is called done, and defects found that way
are logged in [BUGS.md](BUGS.md).

## Scope

- Homepage: navigation, theme toggle, demo chooser, evaluation samples,
  template gallery links, CV download.
- QA Playground: Demo 01 Rubric Scorer, Demo 02 Side-by-side comparison,
  Demo 03 Transcript checker, Demo 04 Simulated business record audit.
- IT Support Simulator: ticket triage, PC troubleshooting, knowledge base.
- Cross-cutting: responsive layout, light/dark theme, deep links, content
  consistency (counts and claims match what is actually live).

Out of scope: load testing, automated test suites, and anything requiring a
backend — these are static sites with synthetic demo data.

## Environments

| Environment | Notes |
| --- | --- |
| Mobile phone browser | Primary check for layout, tap targets, sticky bars, drawer/nav behaviour |
| Desktop browser | Wide layout, header spacing, hover states, multi-column tables |
| Light theme | Default clean-white concept; checked/selected states must stay visible |
| Dark theme | Bold dark concept; contrast of text, badges, and selected states |
| Theme persistence | Choice must survive refresh and carry across subdomains |

## Manual test cases

| ID | Area | Steps | Expected result |
| --- | --- | --- | --- |
| TC-01 | Homepage nav | Open homepage on mobile; open the menu; tap each nav item | Menu opens without covering the theme toggle; every link lands on the right section or subdomain |
| TC-02 | Theme toggle | Toggle light → dark → light; refresh the page | Theme changes immediately and the last choice survives the refresh |
| TC-03 | Theme across subdomains | Set dark on the homepage; open qa and it subdomains | Both playgrounds open in the same theme without re-toggling |
| TC-04 | Demo chooser | Tap the Interactive Demos card; choose QA Playground; repeat for IT Support | Chooser panel opens; each choice navigates to the correct subdomain |
| TC-05 | Evaluation samples | Open each sample card on the homepage | Sample text matches the live demo it describes; no stale demo names or counts |
| TC-06 | View CV | Tap View CV (PDF) on mobile and desktop | The current two-page CV PDF opens for viewing in a new tab; no forced download; no older version served from cache |
| TC-07 | Demo 01 gate | Score fewer than five criteria, then write under 15 words of justification | Reveal stays locked until all five criteria are scored and the justification reaches 15 words |
| TC-08 | Demo 02 gate | Pick a preference without a reason; then add a 15-word reason | Reveal unlocks only after preference plus reason are present |
| TC-09 | Demo 03 marking | Mark words in the ASR output; check marks | Correct marks, false alarms, and missed errors are distinguished; word error rate updates |
| TC-10 | Demo 04 gate | Mark issue types, skip the verdict, write a short audit note | Reveal stays locked until a verdict is chosen and the audit note reaches 15 words |
| TC-11 | Demo 04 clean case | Open audit case 002; mark no issues; approve with a note | Approve is accepted as correct; reveal confirms the case was clean |
| TC-12 | Deep links | Open qa with `#demo-01` … `#demo-04` directly | Page lands on the requested demo; nav progress reflects four demos |
| TC-13 | Selected states | In light theme, select rubric scores, preferences, and issue checkboxes | Every selected option is visibly highlighted — nothing renders white on white |
| TC-14 | Responsive tables | Open Demo 04 records on a phone; scroll the record tables | Tables stay readable, no horizontal page overflow, text does not overlap |
| TC-15 | Duplicate check | After any homepage edit, scroll the full page on mobile and desktop | No section, card, or link appears twice |
| TC-16 | Cache check | After a deploy, reload in a normal (non-incognito) browser | The new version appears without manual cache clearing; script URLs are versioned when contents change |
| TC-17 | IT simulator | Run one ticket, one troubleshooting case, search the knowledge base | Sticky demo nav tracks progress; search filters articles; read-more expands the list |

## Cross-device checklist

Run on both phone and desktop after every deploy:

- [ ] Page loads over HTTPS with no console-blocking errors
- [ ] Header fits: logo, nav, and theme toggle do not crowd or overlap
- [ ] Hero fits the first phone screen without excessive scrolling
- [ ] Sticky nav/progress bar stays visible and shows the correct demo count
- [ ] All interactive gates (justification, audit note, verdict) lock and unlock correctly
- [ ] Selected/checked states are visible in both light and dark theme
- [ ] Theme choice survives refresh and matches across subdomains
- [ ] No duplicated sections, cards, or leftover placeholder text
- [ ] Counts in copy (demos, templates) match what is actually live
- [ ] Deep links (`#demo-01` … `#demo-04`) land correctly
- [ ] CV PDF and outbound links (LinkedIn, GitHub, templates) open correctly

## How defects are reported

Each defect found during QA is recorded in [BUGS.md](BUGS.md) with:

1. **Title and ID** — one line describing the failure.
2. **Found during** — phone or desktop QA, and the month found.
3. **Steps to reproduce** — the shortest path that triggers it.
4. **Expected vs actual** — what should happen and what happened instead.
5. **Severity** — Blocker (flow unusable), Major (wrong or misleading
   result), Minor (layout/cosmetic), Trivial (wording).
6. **Status and fix verification** — after a fix, the same steps are re-run
   on the live site on the device where it was found, plus a refresh and a
   check that no duplicate or regression was introduced.
