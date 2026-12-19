# Bug Log — nalarlab

Real defects found by the author during manual cross-device QA (mobile phone
and desktop browser) of his own live portfolio sites in December 2026, and
verified fixed on the live sites. Test cases and reporting format are in
[TESTING.md](TESTING.md).

## BUG-01 — Theme choice did not persist after refresh

- **Found during:** phone QA, December 2026
- **Steps to reproduce:** Toggle the homepage to dark theme, then refresh the page.
- **Expected:** The page reloads in dark theme.
- **Actual:** The page reverted to the light theme after refresh.
- **Severity:** Major — the toggle appeared broken.
- **Status:** Fixed. Theme choice is persisted and shared across the
  portfolio, qa, and it subdomains.
- **Fix verification:** Toggled theme, refreshed, and opened each subdomain;
  the chosen theme held everywhere.

## BUG-02 — Duplicated sections remained after a homepage fix

- **Found during:** phone QA, December 2026
- **Steps to reproduce:** Scroll to the bottom of the homepage after a layout update.
- **Expected:** Each section appears once.
- **Actual:** A duplicated block remained below the fixed section — reported
  during QA as "the duplicate at the bottom is still there".
- **Severity:** Major — visible content error on the live portfolio.
- **Status:** Fixed; duplicates removed.
- **Fix verification:** Full-page scroll on phone and desktop after redeploy;
  each section appears exactly once. A duplicate check is now part of the
  cross-device checklist.

## BUG-03 — Demo chooser panel did not open

- **Found during:** phone QA, December 2026
- **Steps to reproduce:** Tap the Interactive Demos card on the homepage.
- **Expected:** A chooser panel opens offering QA Playground or IT Support Simulator.
- **Actual:** Nothing opened; the demos were unreachable from that card.
- **Severity:** Blocker for that entry point.
- **Status:** Fixed.
- **Fix verification:** Tapped the card on phone and desktop; the panel opens
  and both choices navigate to the correct subdomain.

## BUG-04 — Desktop header too crowded

- **Found during:** desktop QA, December 2026
- **Steps to reproduce:** Open the homepage at desktop width and inspect the header.
- **Expected:** Logo, navigation, and theme toggle sit with clear spacing.
- **Actual:** Header items were crowded together, hurting readability.
- **Severity:** Minor.
- **Status:** Fixed; header spacing reworked.
- **Fix verification:** Desktop reload shows balanced header spacing with no overlap.

## BUG-05 — Mobile nav toggle sizing and spacing

- **Found during:** phone QA, December 2026
- **Steps to reproduce:** Open the homepage on a phone; use the menu and theme toggle.
- **Expected:** Comfortable tap targets aligned beside the menu.
- **Actual:** Toggle sizing and header-to-name spacing were off, making the
  header feel cramped.
- **Severity:** Minor.
- **Status:** Fixed (toggle sized to a 44px tap target, spacing tightened).
- **Fix verification:** Phone check after deploy; toggle aligns with the menu
  and the hero starts at the intended spacing.

## BUG-06 — Checked options invisible in light theme

- **Found during:** QA of the playground preview, December 2026
- **Steps to reproduce:** In light theme, select a rubric score or tick an
  issue checkbox in the QA Playground.
- **Expected:** The selected option is visibly highlighted.
- **Actual:** Checked choices rendered white on white — selected but invisible.
- **Severity:** Major — users could not see their own answers.
- **Status:** Fixed before the Demo 04 deploy.
- **Fix verification:** Selected options in light and dark theme on phone and
  desktop; highlights are visible in both.

## BUG-07 — Stale cached script made a fix look broken

- **Found during:** phone and desktop QA, December 2026
- **Steps to reproduce:** Deploy a homepage script fix, then reload in a
  normal browser that had visited before.
- **Expected:** The fixed behaviour appears.
- **Actual:** Browsers kept serving the old cached `home.js` for hours, so the
  fix appeared not to work even after cache purges.
- **Severity:** Major — blocked verification of other fixes.
- **Status:** Fixed by versioning the script URL whenever its contents change.
- **Fix verification:** Reloaded in a normal browser after deploy; the new
  script loaded immediately. Cache check added to the checklist.

## BUG-08 — QA Playground demos stacked with no jump navigation

- **Found during:** phone QA, 16 December 2026
- **Steps to reproduce:** Open qa.nalarlab.loc.cc on a phone and try to reach
  Demo 03; read the hero and the floating score bar.
- **Expected:** A way to jump between demos; hero fits the first screen; score
  bar text appears once.
- **Actual:** Demos were stacked in one long scroll with no jump navigation,
  the hero was taller than one phone screen, and the floating mobile score
  bar duplicated its text.
- **Severity:** Major for mobile usability.
- **Status:** Fixed with a sticky demo nav with progress, a compact mobile
  hero, and a corrected score bar.
- **Fix verification:** Phone walkthrough of all demos; nav jumps work,
  progress updates, hero fits, score bar shows single text.

## BUG-09 — IT Simulator sticky header less neat than QA version

- **Found during:** phone QA, December 2026
- **Steps to reproduce:** Compare the sticky header on it.nalarlab.loc.cc with
  the one on qa.nalarlab.loc.cc.
- **Expected:** Consistent, tidy sticky navigation on both playgrounds.
- **Actual:** The IT Simulator header was visibly less neat than the QA version.
- **Severity:** Minor.
- **Status:** Fixed in the IT Simulator UX polish (sticky nav with progress,
  compact mobile hero, continue-to-next-demo links).
- **Fix verification:** Side-by-side phone check of both subdomains; headers
  now match in behaviour and tidiness.
