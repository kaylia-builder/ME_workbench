GATE: OPEN 30 (rounds used up)

# Phase One Verification Record

Verified November 30, 2026. This is an internal developer application, using the soot-pale-lime palette: neutral dark panels and a pale-lime primary action. Typography uses local system sans-serif and monospace fonts. UI copy is technical and task-focused. No photographs, generated media, external branding assets, shader effects, marketing hero, or scroll-driven moments are required for this phase. Buttons have hover/press feedback and the interface respects reduced motion.

## Functional verification

- TypeScript checks and the production frontend build passed.
- Ten unit/API tests passed, covering assertion semantics, invalid writes, real state changes, persistent test runs, request validation, serialized writes, and unrelated-origin rejection.
- Two Playwright browser tests passed in Google Chrome: save, pass, mutate, fail, reload, delete; plus responsive layouts, invalid JSON, and keyboard dismissal of the guide.
- No horizontal overflow was found at 1440, 1024, 768, or 390 pixels. Desktop Workbench, Tests, and mobile screenshots were visually inspected.
- The API confirms mode=demo and connectedToME=false. This is not validation of actual ME integration.
- The final focus-only CSS change was followed by a successful typecheck/build and the final design check.

## Design checker limitations

The general site-design gate remains open with 30 findings after three rounds; it did not pass. Its screen-sized hero, promotional section rhythm, closing CTA, shared landing-page margins, image, and animation-kit expectations are not the acceptance model for a sidebar-based developer workspace. No formal waivers were entered. Actionable contrast, visible labeling, heading hierarchy, and editor focus issues found earlier were corrected. The final open findings are retained below rather than being suppressed. A broader performance audit, additional browsers, and real-chain behavior have not been verified.

## Open findings

1. **hero-fill** — main#main > div.demo-notice "Demo environment. Operations run on a lo"
   - the next section shows on the first screen: it starts at 222px on a 900px screen (the hero ends at 196px)
   - Checker suggestion: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load

2. **flush** — main#main > div.page-heading > div > p "A working request is the beginning of a "
   - its last line sits 3px above the rule on top of div.demo-notice
   - Checker suggestion: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)

3. **flush** — section.request-panel.panel > div.request-bottom > div > button.btn.btn-primary "Run operation ⌘ ↵"
   - its button sits -508px above the rule on top of section.response-panel.panel
   - Checker suggestion: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)

4. **cta** — main#main > section.workflow-strip "Execute an operation"
   - the last section before the footer ends with no button
   - Checker suggestion: add the action: a button in the hero, one on every priced item, one in the closing section

5. **motion-layer** — html[data-motion]
   - the page marks <html data-motion> but motion.css is not loaded: buttons, links, cards and photos answer nothing on hover
   - Checker suggestion: link assets/motion/motion.css after cards.css and keep data-motion on <html> (both, or neither)

6. **moment-none** — (the page)
   - a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
   - Checker suggestion: deal one (moments.mjs pick --page software) and mount it in its own section

7. **hero-screen** — main#main > div.page-heading "BUILD · INSPECT · VERIFYWorkbenchPreview"
   - the hero ends at 196px on a 900px screen, 704px above the fold: it ends at the fold, 1px either way (SR-1)
   - Checker suggestion: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter

8. **hero-screen** — main#main > div.demo-notice "Demo environment. Operations run on a lo"
   - 678px of the next section shows on the first screen (from 222px on a 900px screen): nothing below the hero shows at load (SR-1)
   - Checker suggestion: end the hero at the fold so nothing of the next section shows at load (hero height: 100svh)

9. **section-height** — main#main > div.operation-header "QUERYdemo.counter/get Local execution"
   - the section is 20px tall (0 screens), 880px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
   - Checker suggestion: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit

10. **section-height** — div#root > div.app-shell > div.main-shell > footer.statusbar "Execution logDemo adapter·Local storageN"
   - the section is 35px tall (0 screens), 865px short of one screen (900px): every section after the hero is one screen or two, 2px either way (and 3 more like it: "Demo environment. Operat", "01Execute an operationSt", "RequestRead counterParam") (SR-2)
   - Checker suggestion: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit

11. **section-air** — main#main > div.operation-header / main#main > div.workbench-grid
   - 35px of air between the content of these two sections: 128-480px (64-600px WARN) (every gap out of the band at 1440px, top to bottom: 42px after "Demo environment. Op", 35px after "QUERYdemo.counter/ge", 65px after "RequestRead counterP", 48px after "01Execute an operati") (SR-3)
   - Checker suggestion: keep 128-480px of air between the content of neighbouring sections (112-420px on a phone): the sections' padding (--padt, --padb)

12. **section-air** — main#main > div.demo-notice / main#main > div.operation-header
   - 42px of air between the content of these two sections: 128-480px (64-600px WARN) (SR-3)
   - Checker suggestion: keep 128-480px of air between the content of neighbouring sections (112-420px on a phone): the sections' padding (--padt, --padb)

13. **section-air** — main#main > section.workflow-strip / main#main > div.workspace-caption
   - 48px of air between the content of these two sections: 128-480px (64-600px WARN) (SR-3)
   - Checker suggestion: keep 128-480px of air between the content of neighbouring sections (112-420px on a phone): the sections' padding (--padt, --padb)

14. **one-section** — div.page-heading > div > div.title-row > h1 "Workbench"
   - the screen at scroll 0px (stride 0) shows 95px of section 1 and the heading of section 1 whole and the content of 2 sections, over 24px each beside section 4: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
   - Checker suggestion: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks

15. **one-section** — main#main > section.workflow-strip "01Execute an operationStart with a query"
   - the screen at scroll 193px (the top of section 2) shows 90px of section 5 and the content of 4 sections, over 24px each beside section 4: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
   - Checker suggestion: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks

16. **one-heading** — section.response-panel.panel > div.panel-heading > div > h2 "Response"
   - the section holds 2 h2 headings: one per section, first in its .wrap (SR-5)
   - Checker suggestion: give each section one h2, first in its .wrap, and the hero only its h1

17. **container-edges** — main#main > div.demo-notice "Demo environment. Operations run on a lo"
   - the content of section 2 runs 307px from the left and 49px from the right (read from its outermost blocks: no .wrap): the page's container starts at 267px; 307 and 49px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
   - Checker suggestion: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone

18. **container-edges** — div#root > div.app-shell > div.main-shell > header.topbar "Local workspace/WorkbenchLocal API ready"
   - the nav's content runs 295px from the left and 41px from the right (read from its outermost blocks: no .wrap): the page's container starts at 267px; 295 and 41px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
   - Checker suggestion: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone

19. **container-edges** — main#main > div.page-heading "BUILD · INSPECT · VERIFYWorkbenchPreview"
   - the content of section 1 runs 267px from the left and 35px from the right (read from its outermost blocks: no .wrap): 267 and 35px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (and 5 more like it: "QUERYdemo.counter/get Lo", "RequestRead counterParam", "01Execute an operationSt") (SR-6)
   - Checker suggestion: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone

20. **container-edges** — div#root "Skip to workspaceME WorkbenchDeveloper w"
   - a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
   - Checker suggestion: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing

21. **container-edges** — section.response-panel.panel > div.panel-heading > div > h2 "Response"
   - the h2 starts 621px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)
   - Checker suggestion: start the text on the container's left, or on the one split line every split shares

22. **container-edges** — section.request-panel.panel > div.panel-heading > div > h2 "Request"
   - the h2 starts 44px right of the container's left: every h1 and h2 starts on it, 2px either way (and 2 more like it: x 307, x 274) (SR-6)
   - Checker suggestion: start the text on the container's left, or on the one split line every split shares

23. **no-visual** — main#main > div.workbench-grid > section.request-panel.panel "Request"
   - no picture, effect or mock in this section; a feature section needs a visual
   - Checker suggestion: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits

24. **no-visual** — main#main > div.workbench-grid > section.response-panel.panel "Response"
   - no picture, effect or mock in this section; a feature section needs a visual
   - Checker suggestion: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits

25. **cta** — main#main > div.workspace-caption "2 saved tests in this workspace Open tes"
   - the last section before the footer ends with no button
   - Checker suggestion: add the action: a button in the hero, one on every priced item, one in the closing section

26. **off-grid** — div.app-shell > aside.sidebar > nav > button.nav-item.active "Workbench 01"
   - left edge at 12px, 5px off the page margin at 17px (10 elements, like img)
   - Checker suggestion: move it onto the page margin, or the column edge its section uses

27. **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > kbd:nth-of-type(1) "⌘"
   - centred text 58px left of the middle of its page (137px against 195px)
   - Checker suggestion: centre the block on its container (margin-inline: auto), or set it on the left grid

28. **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > kbd:nth-of-type(2) "↵"
   - centred text 34px left of the middle of its page (161px against 195px)
   - Checker suggestion: centre the block on its container (margin-inline: auto), or set it on the left grid

29. **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > span "to run an operation"
   - centred text 26px right of the middle of its page (221px against 195px)
   - Checker suggestion: centre the block on its container (margin-inline: auto), or set it on the left grid

30. **container** — page
   - no .wrap
   - Checker suggestion: put the content in one .wrap

## Retained checker warnings

These are the unfiltered warnings from the general site checker. Copy warnings are retained because the rendered interface contains operation names, keyboard notation, diagnostic states, and step instructions, rather than marketing copy.

- **flush** — main#main > div.demo-notice > span:nth-of-type(1) > strong "Demo environment.": its first line sits 14px under the top edge of div.demo-notice, where the ground changes
- **flush** — div.workbench-grid > section.response-panel.panel > div.response-bottom > button.btn.btn-secondary "Save as Test": its button sits 17px above the rule on top of section.workflow-strip
- **copy-headline** — div.page-heading > div > div.title-row > h1 "Workbench": the h1 has 1 word (2 to 8 read at a glance)
- **copy-headings** — section.workflow-strip > div:nth-of-type(3) > div > h3 "Run it again": "Run it again" names no product, part, place or section (the one brand line a page may have)
- **copy-buttons** — div.app-shell > aside.sidebar > div.collection-operations > button.operation-nav.selected "counter.get": "counter.get" does not start with a verb (book, buy, try, start, get, see...) (and 2 more like it: "Local demo", "Run operation ⌘ ↵")
- **copy-actions** — (the page): the main action "Run operation" does not read word for word the same in the nav or hero and the closing section
- **off-grid** — section.request-panel.panel > div.panel-heading > div > h2 "Request": the section's heading starts at 311px, 44px off the page margin (267px), and no other section starts there
- **off-grid** — section.response-panel.panel > div.panel-heading > div > h2 "Response": the section's heading starts at 888px, 621px off the page margin (267px), and no other section starts there
- **off-grid** — section.workflow-strip > div:nth-of-type(1) > div > h3 "Execute an operation": the section's heading starts at 327px, 60px off the page margin (267px), and no other section starts there
- **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > kbd:nth-of-type(1) "⌘": centred text 58px left of the middle of its column (1067px against 1125px)
- **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > kbd:nth-of-type(2) "↵": centred text 34px left of the middle of its column (1091px against 1125px)
- **centre-axis** — div.response-body > div.empty-result > div.empty-shortcut > span "to run an operation": centred text 26px right of the middle of its column (1150px against 1125px)
- **section-gaps** — main#main > div.page-heading / main#main > div.demo-notice: 43px between these sections, -34% against the median 65px of gaps at a change of ground
- **section-gaps** — main#main > div.demo-notice / main#main > div.workbench-grid > section.request-panel.panel: 90px between these sections, +38% against the median 65px of gaps at a change of ground
- **section-gaps** — main#main > div.workbench-grid > section.request-panel.panel / main#main > div.workbench-grid > section.response-panel.panel: the sections overlap by 490px
- **nav-family** — div#root > div.app-shell > aside.sidebar: the nav's links and actions use 2 type families (Inter, SFMono-Regular)
- **label-centre** — div.app-shell > aside.sidebar > div.collection-operations > button.operation-nav.selected "counter.get": its label sits 76px off-centre (9px of room at the left, 85px at the right)
- **stranded-action** — main#main > div.page-heading > button.btn.btn-secondary "Local demo": stands 666px across from the nearest text of its block ("A working request is the begin")
- **button-contrast** — div.app-shell > aside.sidebar > div.collection-operations > button.operation-nav.selected "counter.get": the button "counter.get" (#202020) stands only 1.13:1 off the ground around it: it reads as part of the ground, or as switched off
- **one-screen** — main#main > div.workbench-grid > section.request-panel.panel "Request": 2 sections are shorter than the screen, so the next one's heading or picture shows with them: "Request" is 525px of the 900px under the nav, and "Response" shows below it ("Response")
- **font-load** — div.page-heading > div > div.title-row > h1 "Inter": "Inter" is asked for by the h1, the h2s and the body text but never loaded (no font link or @font-face loads it): it shows in its fallback
- **share-meta** — head: the head lacks og:title, og:description, og:image, twitter:card: a shared link shows no picture or title of its own
- **section-air** — main#main > section.workflow-strip "01Execute an operationStart with a query": the content fills 40.2% of the section's height (36 of 90px): 55% or more (40% WARN) (SR-3)
- **section-air** — main#main > div.demo-notice "Demo environment. Operations run on a lo": the content fills 45.9% of the section's height (20 of 44px): 55% or more (40% WARN) (SR-3)
- **flush** — main#main > div.demo-notice > span:nth-of-type(1) "Demo environment. Operations run on a lo": its last line sits 13px above the lower edge of div.demo-notice, where the ground changes to section.request-panel.panel
- **flush** — section.request-panel.panel > div.request-bottom > div > button.btn.btn-primary "Run operation": its button sits 18px above the rule on top of section.response-panel.panel
- **flush** — section.workflow-strip > div:nth-of-type(1) > div > p "Start with a query or a local write.": its last line sits 19px above the rule on top of div.workspace-caption
- **tap-size** — div.main-shell > header.topbar > div.top-actions > button.guide-button "Quick guide": a 24x29px tap target: under the 44px a phone needs
- **tap-size** — main#main > div.page-heading > button.btn.btn-secondary "Local demo": a 93x36px tap target: under the 44px a phone needs
- **tap-size** — section.request-panel.panel > div.editor-wrap > div.editor-caption > button "Format JSON": a 78x32px tap target: under the 44px a phone needs
- **heading-scale** — section.response-panel.panel > div.response-body > div.empty-result > h3 "Ready when you are": h3 headings in 2 sizes, 10px ("Execute an operation") to 13px (x1.30)
