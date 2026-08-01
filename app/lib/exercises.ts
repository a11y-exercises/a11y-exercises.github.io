export type ExerciseId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

export interface ExerciseResource {
  title: string;
  url: string;
}

export interface Exercise {
  id: ExerciseId;
  section: string;
  chapter: string;
  title: string;
  summary: string;
  instructions: string[];
  hint: string;
  resources: ExerciseResource[];
  starterCode: string;
  solutionCode: string;
  axeRules: string[];
}

const divSoupStarter = String.raw`<style>
  body {
    margin: 0;
    padding: 32px;
    background: #f7f4ed;
    color: #172121;
    font-family: system-ui, sans-serif;
  }

  .shopping-card {
    max-width: 420px;
    margin: 0 auto;
    padding: 28px;
    border: 2px solid #172121;
    border-radius: 18px;
    background: #fffdf8;
    box-shadow: 7px 7px 0 #d8ff72;
  }

  .eyebrow {
    color: #5c6968;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
  }

  .shopping-title {
    margin: 8px 0 22px;
    font-size: 30px;
    font-weight: 780;
  }

  .shopping-items {
    display: grid;
    gap: 10px;
    margin: 0 0 24px;
    padding-inline-start: 22px;
  }

  .shopping-item {
    padding: 11px 14px;
    border-radius: 9px;
    background: #eef3f1;
  }

  .add-action {
    display: inline-block;
    padding: 11px 16px;
    border: 0;
    border-radius: 999px;
    background: #155f58;
    color: white;
    font: inherit;
    font-weight: 720;
    cursor: pointer;
  }
</style>

<div class="shopping-card">
  <div class="eyebrow">Today</div>
  <div class="shopping-title">Shopping list</div>

  <div class="shopping-items">
    <div class="shopping-item">Bread</div>
    <div class="shopping-item">Milk</div>
    <div class="shopping-item">Apples</div>
  </div>

  <div class="add-action" tabindex="0">Add item</div>
</div>`;

const divSoupSolution = String.raw`<style>
  body {
    margin: 0;
    padding: 32px;
    background: #f7f4ed;
    color: #172121;
    font-family: system-ui, sans-serif;
  }

  .shopping-card {
    max-width: 420px;
    margin: 0 auto;
    padding: 28px;
    border: 2px solid #172121;
    border-radius: 18px;
    background: #fffdf8;
    box-shadow: 7px 7px 0 #d8ff72;
  }

  .eyebrow {
    color: #5c6968;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
  }

  .shopping-title {
    margin: 8px 0 22px;
    font-size: 30px;
    font-weight: 780;
  }

  .shopping-items {
    display: grid;
    gap: 10px;
    margin: 0 0 24px;
    padding-inline-start: 22px;
  }

  .shopping-item {
    padding: 11px 14px;
    border-radius: 9px;
    background: #eef3f1;
  }

  .add-action {
    display: inline-block;
    padding: 11px 16px;
    border: 0;
    border-radius: 999px;
    background: #155f58;
    color: white;
    font: inherit;
    font-weight: 720;
    cursor: pointer;
  }
</style>

<section class="shopping-card">
  <p class="eyebrow">Today</p>
  <h1 class="shopping-title">Shopping list</h1>

  <ul class="shopping-items">
    <li class="shopping-item">Bread</li>
    <li class="shopping-item">Milk</li>
    <li class="shopping-item">Apples</li>
  </ul>

  <button class="add-action" type="button">Add item</button>
</section>`;

const headingsStarter = String.raw`<style>
  body {
    margin: 0;
    padding: 34px;
    background: #eff7f4;
    color: #182220;
    font-family: system-ui, sans-serif;
  }

  main {
    max-width: 620px;
    margin: 0 auto;
    padding: 30px;
    border: 2px solid #182220;
    border-radius: 18px;
    background: white;
  }

  h1, h2, h3, h4 {
    line-height: 1.15;
  }

  h1 {
    font-size: 34px;
  }

  h2, h3, h4 {
    margin-top: 28px;
  }

  p {
    color: #52605d;
    line-height: 1.65;
  }
</style>

<main>
  <h1>City garden guide</h1>
  <p>Everything you need for your first visit.</p>

  <h3>Before you visit</h3>
  <p>The garden is open every day from nine.</p>

  <h4>What to bring</h4>
  <p>Water, a hat, and comfortable shoes.</p>

  <h1>Routes</h1>
  <p>Choose a walk to match your mood.</p>

  <h4>Short route</h4>
  <p>Thirty minutes through the rose garden and greenhouse.</p>
</main>`;

const headingsSolution = String.raw`<style>
  body {
    margin: 0;
    padding: 34px;
    background: #eff7f4;
    color: #182220;
    font-family: system-ui, sans-serif;
  }

  main {
    max-width: 620px;
    margin: 0 auto;
    padding: 30px;
    border: 2px solid #182220;
    border-radius: 18px;
    background: white;
  }

  h1, h2, h3, h4 {
    line-height: 1.15;
  }

  h1 {
    font-size: 34px;
  }

  h2, h3, h4 {
    margin-top: 28px;
  }

  p {
    color: #52605d;
    line-height: 1.65;
  }
</style>

<main>
  <h1>City garden guide</h1>
  <p>Everything you need for your first visit.</p>

  <h2>Before you visit</h2>
  <p>The garden is open every day from nine.</p>

  <h3>What to bring</h3>
  <p>Water, a hat, and comfortable shoes.</p>

  <h2>Routes</h2>
  <p>Choose a walk to match your mood.</p>

  <h3>Short route</h3>
  <p>Thirty minutes through the rose garden and greenhouse.</p>
</main>`;

function lessonCode(markup: string, extraStyles = ""): string {
  return `<style>
  body {
    margin: 0;
    padding: 32px;
    background: #f4f1e8;
    color: #172121;
    font-family: system-ui, sans-serif;
  }

  .demo {
    max-width: 620px;
    margin: 0 auto;
    padding: 28px;
    border: 2px solid #172121;
    border-radius: 18px;
    background: #fffdf8;
    box-shadow: 7px 7px 0 #d8ff72;
  }

  .demo h1,
  .demo h2,
  .demo h3 {
    margin-block: 0 16px;
    line-height: 1.15;
  }

  .demo p {
    line-height: 1.55;
  }

  .demo button,
  .demo a.control {
    display: inline-flex;
    min-height: 42px;
    align-items: center;
    justify-content: center;
    padding: 9px 14px;
    border: 2px solid #172121;
    border-radius: 9px;
    background: #155f58;
    color: white;
    font: inherit;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    min-width: 0;
    min-height: 0;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

${extraStyles}
</style>

${markup}`;
}

const landmarksStyles = `
  .mini-site {
    overflow: hidden;
    border: 2px solid #172121;
    border-radius: 16px;
    background: white;
  }

  .site-header,
  .site-footer,
  .site-main {
    padding: 18px 22px;
  }

  .site-header,
  .site-footer {
    background: #d7efe8;
  }

  .site-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }

  .nav-bar,
  .utility-nav {
    display: flex;
    gap: 14px;
  }

  .utility-nav {
    padding: 12px 22px;
    border-block: 1px solid #aab8b4;
  }

  .mini-site a {
    color: #155f58;
  }
`;

const landmarksStarter = lessonCode(
  `<div class="mini-site">
  <div class="site-header">
    <strong>Field Notes</strong>
    <div class="nav-bar">
      <a href="/articles">Articles</a>
      <a href="/guides">Guides</a>
    </div>
  </div>

  <div class="utility-nav">
    <a href="/account">Account</a>
    <a href="/settings">Settings</a>
  </div>

  <div class="site-main">
    <h1>Growing herbs indoors</h1>
    <p>A compact guide for a bright kitchen window.</p>
  </div>

  <div class="site-footer">© Field Notes</div>
</div>`,
  landmarksStyles,
);

const landmarksSolution = lessonCode(
  `<div class="mini-site">
  <header class="site-header">
    <strong>Field Notes</strong>
    <nav class="nav-bar" aria-label="Primary">
      <a href="/articles">Articles</a>
      <a href="/guides">Guides</a>
    </nav>
  </header>

  <nav class="utility-nav" aria-label="Account">
    <a href="/account">Account</a>
    <a href="/settings">Settings</a>
  </nav>

  <main class="site-main">
    <h1>Growing herbs indoors</h1>
    <p>A compact guide for a bright kitchen window.</p>
  </main>

  <footer class="site-footer">© Field Notes</footer>
</div>`,
  landmarksStyles,
);

const controlsStyles = `
  .control-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .control-grid > * {
    min-height: 46px;
    padding: 11px 14px;
    border: 2px solid #172121;
    border-radius: 9px;
    background: #eef3f1;
    color: #172121;
    font: inherit;
    font-weight: 700;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
  }
`;

const controlsStarter = lessonCode(
  `<section class="demo">
  <h1>Choose the right control</h1>
  <div class="control-grid">
    <div tabindex="0">Save changes</div>
    <a>Open filters</a>
    <span tabindex="0">Copy code</span>
    <button type="button">Read documentation</button>
    <div tabindex="0">View profile</div>
    <button type="button">Pricing</button>
  </div>
</section>`,
  controlsStyles,
);

const controlsSolution = lessonCode(
  `<section class="demo">
  <h1>Choose the right control</h1>
  <div class="control-grid">
    <button type="button">Save changes</button>
    <button type="button">Open filters</button>
    <button type="button">Copy code</button>
    <a href="/docs">Read documentation</a>
    <a href="/profile">View profile</a>
    <a href="/pricing">Pricing</a>
  </div>
</section>`,
  controlsStyles,
);

const navigationStyles = `
  .docs-nav ul,
  .docs-nav .site-links {
    display: flex;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .docs-nav a {
    display: block;
    padding: 9px 12px;
    border-radius: 8px;
    color: #155f58;
  }

  .docs-nav a[aria-current="page"] {
    background: #d7efe8;
    color: #172121;
    font-weight: 800;
    text-decoration: none;
  }
`;

const navigationStarter = lessonCode(
  `<section class="demo">
  <h1>Documentation</h1>
  <nav class="docs-nav" aria-label="Documentation">
    <div class="site-links">
      <a href="/overview">Overview</a>
      <a href="/components">Components</a>
      <a href="/patterns">Patterns</a>
    </div>
  </nav>
</section>`,
  navigationStyles,
);

const navigationSolution = lessonCode(
  `<section class="demo">
  <h1>Documentation</h1>
  <nav class="docs-nav" aria-label="Documentation">
    <ul class="site-links">
      <li><a href="/overview">Overview</a></li>
      <li><a href="/components" aria-current="page">Components</a></li>
      <li><a href="/patterns">Patterns</a></li>
    </ul>
  </nav>
</section>`,
  navigationStyles,
);

const iconButtonsStyles = `
  .icon-toolbar {
    display: flex;
    gap: 12px;
  }

  .icon-toolbar button {
    width: 48px;
    height: 48px;
    padding: 10px;
    border-radius: 50%;
  }

  .icon-toolbar svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
`;

const iconButtonsStarter = lessonCode(
  `<section class="demo">
  <h1>Message actions</h1>
  <div class="icon-toolbar" role="group" aria-label="Message actions">
    <button type="button">
      <svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13" /></svg>
    </button>
    <button type="button">
      <svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>
    </button>
    <button type="button">
      <svg viewBox="0 0 24 24"><path d="M12 5v14m-7-7h14" /></svg>
    </button>
  </div>
</section>`,
  iconButtonsStyles,
);

const iconButtonsSolution = lessonCode(
  `<section class="demo">
  <h1>Message actions</h1>
  <div class="icon-toolbar" role="group" aria-label="Message actions">
    <button type="button" aria-label="Delete message">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13" /></svg>
    </button>
    <button type="button" aria-label="Mark as done">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>
    </button>
    <button type="button" aria-label="Add message">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M12 5v14m-7-7h14" /></svg>
    </button>
  </div>
</section>`,
  iconButtonsStyles,
);

const namePriorityStyles = `
  .name-sources {
    display: grid;
    gap: 12px;
  }

  .label-chip {
    width: fit-content;
    padding: 6px 9px;
    border-radius: 6px;
    background: #eef3f1;
  }
`;

const namePriorityStarter = lessonCode(
  `<section class="demo name-sources">
  <h1>Accessible name priority</h1>
  <span id="save-name" class="label-chip">Save draft</span>
  <span id="wrong-name" class="label-chip">Publish now</span>
  <button
    type="button"
    aria-labelledby="wrong-name"
    aria-label="Store work"
    title="Submit draft"
  >Save</button>
</section>`,
  namePriorityStyles,
);

const namePrioritySolution = lessonCode(
  `<section class="demo name-sources">
  <h1>Accessible name priority</h1>
  <span id="save-name" class="label-chip">Save draft</span>
  <span id="wrong-name" class="label-chip">Publish now</span>
  <button
    type="button"
    aria-labelledby="save-name"
    aria-label="Store work"
    title="Submit draft"
  >Save</button>
</section>`,
  namePriorityStyles,
);

const labelInNameStarter = lessonCode(
  `<section class="demo">
  <h1>Export</h1>
  <button type="button" aria-label="Export PDF">
    <span class="visible-label">Download report</span>
  </button>
</section>`,
);

const labelInNameSolution = lessonCode(
  `<section class="demo">
  <h1>Export</h1>
  <button type="button" aria-label="Download report as PDF">
    <span class="visible-label">Download report</span>
  </button>
</section>`,
);

const paginationStyles = `
  .pagination {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pagination button {
    min-width: 44px;
  }

  .pagination button[aria-current="page"] {
    background: #d8ff72;
    color: #172121;
  }
`;

const labelledByStarter = lessonCode(
  `<section class="demo">
  <h1>Search results</h1>
  <nav class="pagination" aria-label="Pagination">
    <button type="button">1</button>
    <button
      id="page-2"
      type="button"
      aria-current="page"
      aria-label="Page 2 of 10"
    >2</button>
    <button type="button">3</button>
    <span class="visually-hidden">Page 2 of 10</span>
  </nav>
</section>`,
  paginationStyles,
);

const labelledBySolution = lessonCode(
  `<section class="demo">
  <h1>Search results</h1>
  <nav class="pagination" aria-label="Pagination">
    <span id="page-prefix" class="visually-hidden">Page</span>
    <button type="button">1</button>
    <button
      id="page-2"
      type="button"
      aria-current="page"
      aria-labelledby="page-prefix page-2 page-total"
    >2</button>
    <button type="button">3</button>
    <span id="page-total" class="visually-hidden">of 10</span>
  </nav>
</section>`,
  paginationStyles,
);

const hidingStyles = `
  .technique-grid {
    display: grid;
    gap: 12px;
  }

  .technique-grid > div {
    min-height: 42px;
    padding: 11px 13px;
    border: 2px dashed #75817e;
    border-radius: 9px;
    background: #eef3f1;
  }

  .hide-everything {
    display: none;
  }

  .display-none {
    display: none;
  }

  .technique-grid > .visually-hidden {
    width: 1px;
    height: 1px;
    min-width: 0;
    min-height: 0;
    padding: 0;
    border: 0;
  }
`;

const hidingStarter = lessonCode(
  `<section class="demo">
  <h1>Four hiding techniques</h1>
  <div class="technique-grid">
    <div id="visually-hidden-note" class="hide-everything">Extra context for screen readers</div>
    <div id="display-none-note">Closed dialog content</div>
    <div id="aria-hidden-note">Decorative confetti</div>
    <div id="hidden-note">Inactive step</div>
  </div>
</section>`,
  hidingStyles,
);

const hidingSolution = lessonCode(
  `<section class="demo">
  <h1>Four hiding techniques</h1>
  <div class="technique-grid">
    <div id="visually-hidden-note" class="visually-hidden">Extra context for screen readers</div>
    <div id="display-none-note" class="display-none">Closed dialog content</div>
    <div id="aria-hidden-note" aria-hidden="true">Decorative confetti</div>
    <div id="hidden-note" hidden>Inactive step</div>
  </div>
</section>`,
  hidingStyles,
);

const checkboxStyles = `
  .custom-check-label {
    display: flex;
    width: fit-content;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    font-weight: 700;
  }

  .custom-check-control {
    position: relative;
    display: inline-grid;
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    place-items: center;
  }

  .custom-check-visual {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    border: 2px solid #172121;
    border-radius: 7px;
    background: white;
    color: #155f58;
    font-size: 21px;
    font-weight: 900;
  }

  #custom-checkbox:checked + .custom-check-visual {
    background: #d8ff72;
  }

  .custom-check-glyph {
    visibility: hidden;
  }

  #custom-checkbox:checked + .custom-check-visual .custom-check-glyph {
    visibility: visible;
  }

  #custom-checkbox:focus-visible + .custom-check-visual {
    outline: 3px solid #155f58;
    outline-offset: 3px;
  }
`;

const checkboxStarter = lessonCode(
  `<section class="demo">
  <h1>Notification settings</h1>
  <label class="custom-check-label" for="custom-checkbox">
    <span class="custom-check-control">
      <input id="custom-checkbox" type="checkbox" style="display: none">
      <span class="custom-check-visual" aria-hidden="true">
        <span class="custom-check-glyph">✓</span>
      </span>
    </span>
    <span>Email me weekly updates</span>
  </label>
</section>`,
  checkboxStyles,
);

const checkboxSolution = lessonCode(
  `<section class="demo">
  <h1>Notification settings</h1>
  <label class="custom-check-label" for="custom-checkbox">
    <span class="custom-check-control">
      <input
        id="custom-checkbox"
        type="checkbox"
        style="position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer"
      >
      <span class="custom-check-visual" aria-hidden="true">
        <span class="custom-check-glyph">✓</span>
      </span>
    </span>
    <span>Email me weekly updates</span>
  </label>
</section>`,
  checkboxStyles,
);

const disclosureStyles = `
  #disclosure-panel {
    margin-top: 14px;
    padding: 15px;
    border-left: 4px solid #155f58;
    background: #eef3f1;
  }
`;

const disclosureStarter = lessonCode(
  `<section class="demo">
  <h1>Your order</h1>
  <div id="disclosure-trigger">Delivery details</div>
  <div id="disclosure-panel">
    Ships in two business days.
  </div>
</section>`,
  disclosureStyles,
);

const disclosureSolution = lessonCode(
  `<section class="demo">
  <h1>Your order</h1>
  <button
    id="disclosure-trigger"
    type="button"
    aria-expanded="false"
    aria-controls="disclosure-panel"
  >Delivery details</button>
  <div id="disclosure-panel" hidden>
    Ships in two business days.
  </div>
</section>`,
  disclosureStyles,
);

const accordionStyles = `
  .accordion h2 {
    margin: 0;
  }

  .accordion-trigger {
    width: 100%;
    justify-content: space-between;
    margin-top: 10px;
  }

  .accordion-panel {
    padding: 14px;
    border: 1px solid #aab8b4;
    border-radius: 0 0 9px 9px;
    background: #eef3f1;
  }
`;

const accordionStarter = lessonCode(
  `<section class="demo accordion">
  <h1>Frequently asked questions</h1>
  <div class="accordion-trigger">Can I change my plan?</div>
  <div class="accordion-panel">Yes, at any time.</div>
  <div class="accordion-trigger">Can I export my data?</div>
  <div class="accordion-panel">Exports are available in settings.</div>
  <div class="accordion-trigger">Do you offer refunds?</div>
  <div class="accordion-panel">Contact support within 14 days.</div>
</section>`,
  accordionStyles,
);

const accordionSolution = lessonCode(
  `<section class="demo accordion">
  <h1>Frequently asked questions</h1>
  <h2>
    <button class="accordion-trigger" type="button" aria-expanded="false" aria-controls="answer-plan">
      Can I change my plan?
    </button>
  </h2>
  <div class="accordion-panel" id="answer-plan" hidden>Yes, at any time.</div>

  <h2>
    <button class="accordion-trigger" type="button" aria-expanded="false" aria-controls="answer-export">
      Can I export my data?
    </button>
  </h2>
  <div class="accordion-panel" id="answer-export" hidden>Exports are available in settings.</div>

  <h2>
    <button class="accordion-trigger" type="button" aria-expanded="false" aria-controls="answer-refunds">
      Do you offer refunds?
    </button>
  </h2>
  <div class="accordion-panel" id="answer-refunds" hidden>Contact support within 14 days.</div>
</section>`,
  accordionStyles,
);

const dropdownStyles = `
  .site-navigation ul {
    display: flex;
    gap: 10px;
    align-items: center;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .site-navigation li {
    position: relative;
  }

  .site-navigation a {
    display: block;
    padding: 10px 12px;
    color: #155f58;
  }

  #services-menu {
    position: absolute;
    z-index: 1;
    top: calc(100% + 6px);
    left: 0;
    display: grid;
    width: 180px;
    padding: 8px;
    border: 2px solid #172121;
    border-radius: 10px;
    background: white;
  }

  #services-menu[hidden] {
    display: none;
  }
`;

const dropdownStarter = lessonCode(
  `<section class="demo">
  <h1>Studio</h1>
  <div class="site-navigation" role="menubar">
    <a role="menuitem" href="/">Home</a>
    <button id="services-trigger" type="button" aria-haspopup="true">Services</button>
    <div id="services-menu" role="menu">
      <a role="menuitem" href="/design">Design</a>
      <a role="menuitem" href="/research">Research</a>
    </div>
    <a role="menuitem" href="/contact">Contact</a>
  </div>
</section>`,
  dropdownStyles,
);

const dropdownSolution = lessonCode(
  `<section class="demo">
  <h1>Studio</h1>
  <nav class="site-navigation" aria-label="Primary">
    <ul role="list">
      <li><a href="/">Home</a></li>
      <li>
        <button
          id="services-trigger"
          type="button"
          aria-expanded="false"
          aria-controls="services-menu"
        >Services</button>
        <ul id="services-menu" role="list" hidden>
          <li><a href="/design">Design</a></li>
          <li><a href="/research">Research</a></li>
        </ul>
      </li>
      <li><a href="/contact">Contact</a></li>
    </ul>
  </nav>
</section>`,
  dropdownStyles,
);

const formStyles = `
  .form-stack {
    display: grid;
    gap: 15px;
  }

  .form-stack label,
  .field-label,
  .form-stack legend {
    font-weight: 750;
  }

  .form-stack input[type="text"],
  .form-stack input[type="email"] {
    width: 100%;
    min-height: 42px;
    margin-top: 5px;
    padding: 8px 10px;
    border: 2px solid #75817e;
    border-radius: 8px;
    font: inherit;
  }

  .radio-row {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 9px;
  }
`;

const formSemanticsStarter = lessonCode(
  `<section class="demo">
  <h1>Create an account</h1>
  <form id="signup-form" class="form-stack">
    <div>
      <span class="field-label">Full name</span>
      <input id="full-name" type="text">
    </div>
    <div>
      <span class="field-label">Email address</span>
      <input id="email-address" type="email">
    </div>
    <div>
      <p class="field-label">How should we contact you?</p>
      <div class="radio-row">
        <span><input id="contact-email" type="radio"> Email</span>
        <span><input id="contact-phone" type="radio"> Phone</span>
      </div>
    </div>
  </form>
</section>`,
  formStyles,
);

const formSemanticsSolution = lessonCode(
  `<section class="demo">
  <h1>Create an account</h1>
  <form id="signup-form" class="form-stack">
    <div>
      <label for="full-name">Full name</label>
      <input id="full-name" type="text" autocomplete="name">
    </div>
    <div>
      <label for="email-address">Email address</label>
      <input id="email-address" type="email" autocomplete="email">
    </div>
    <fieldset>
      <legend>How should we contact you?</legend>
      <div class="radio-row">
        <label for="contact-email">
          <input id="contact-email" name="contact-method" type="radio">
          Email
        </label>
        <label for="contact-phone">
          <input id="contact-phone" name="contact-method" type="radio">
          Phone
        </label>
      </div>
    </fieldset>
  </form>
</section>`,
  formStyles,
);

const validationStyles = `
  .error-summary,
  .field-error {
    color: #9c352e;
  }

  .error-summary {
    margin-bottom: 16px;
    padding: 14px;
    border: 3px solid #9c352e;
    border-radius: 9px;
    background: #fff0ed;
  }

  .field-error {
    display: block;
    min-height: 20px;
    margin-top: 4px;
    font-weight: 700;
  }

  [aria-invalid="true"] {
    border-color: #9c352e !important;
  }
`;

const validationStarter = lessonCode(
  `<section class="demo">
  <h1>Edit profile</h1>
  <div id="error-summary" class="error-summary" hidden>
    <strong>There is a problem</strong>
  </div>
  <form id="profile-form" class="form-stack" novalidate>
    <div>
      <label for="profile-name">Name</label>
      <input id="profile-name" type="text">
      <span id="name-error" class="field-error" hidden></span>
    </div>
    <div>
      <label for="profile-email">Email</label>
      <input id="profile-email" type="email">
      <span id="email-error" class="field-error" hidden></span>
    </div>
    <button type="submit">Save profile</button>
  </form>
</section>`,
  `${formStyles}\n${validationStyles}`,
);

const validationSolution = lessonCode(
  `<section class="demo">
  <h1>Edit profile</h1>
  <div id="error-summary" class="error-summary" tabindex="-1" hidden>
    <strong>There is a problem</strong>
  </div>
  <form id="profile-form" class="form-stack" novalidate>
    <div>
      <label for="profile-name">Name</label>
      <input id="profile-name" type="text" aria-invalid="false" aria-describedby="name-error">
      <span id="name-error" class="field-error" hidden></span>
    </div>
    <div>
      <label for="profile-email">Email</label>
      <input id="profile-email" type="email" aria-invalid="false" aria-describedby="email-error">
      <span id="email-error" class="field-error" hidden></span>
    </div>
    <button type="submit">Save profile</button>
  </form>
</section>`,
  `${formStyles}\n${validationStyles}`,
);

const liveRegionsStyles = `
  .live-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .live-message {
    min-height: 28px;
    margin: 12px 0 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: #eef3f1;
  }
`;

const liveRegionsStarter = lessonCode(
  `<section class="demo" id="live-region-demo">
  <h1>Project actions</h1>
  <div class="live-actions">
    <button id="save-status" type="button">Save draft</button>
    <button id="delete-alert" type="button">Delete project</button>
  </div>
</section>`,
  liveRegionsStyles,
);

const liveRegionsSolution = lessonCode(
  `<section class="demo" id="live-region-demo">
  <h1>Project actions</h1>
  <div class="live-actions">
    <button id="save-status" type="button">Save draft</button>
    <button id="delete-alert" type="button">Delete project</button>
  </div>
  <p id="status-message" class="live-message" role="status"></p>
  <p id="alert-message" class="live-message" role="alert"></p>
</section>`,
  liveRegionsStyles,
);

const focusStarter = lessonCode(
  `<section class="demo">
  <h1>Keyboard focus</h1>
  <button id="focus-target" type="button">Add to calendar</button>
</section>`,
  `
  #focus-target:focus-visible {
    outline: 1px solid #b8c0bd;
    outline-offset: 1px;
  }
`,
);

const focusSolution = lessonCode(
  `<section class="demo">
  <h1>Keyboard focus</h1>
  <button id="focus-target" type="button">Add to calendar</button>
</section>`,
  `
  #focus-target:focus-visible {
    outline: 3px solid #004b43;
    outline-offset: 3px;
  }
`,
);

const toolbarStyles = `
  #format-toolbar {
    display: flex;
    gap: 8px;
  }

  #format-toolbar button {
    min-width: 48px;
    padding-inline: 12px;
  }
`;

const toolbarStarter = lessonCode(
  `<section class="demo">
  <h1>Text formatting</h1>
  <div id="format-toolbar" role="toolbar" aria-label="Text formatting">
    <button type="button" tabindex="0" aria-label="Bold"><strong>B</strong></button>
    <button type="button" tabindex="0" aria-label="Italic"><em>I</em></button>
    <button type="button" tabindex="0" aria-label="Underline"><u>U</u></button>
    <button type="button" tabindex="0" aria-label="Add link">↗</button>
  </div>
</section>`,
  toolbarStyles,
);

const toolbarSolution = lessonCode(
  `<section class="demo">
  <h1>Text formatting</h1>
  <div id="format-toolbar" role="toolbar" aria-label="Text formatting">
    <button type="button" tabindex="0" aria-label="Bold"><strong>B</strong></button>
    <button type="button" tabindex="-1" aria-label="Italic"><em>I</em></button>
    <button type="button" tabindex="-1" aria-label="Underline"><u>U</u></button>
    <button type="button" tabindex="-1" aria-label="Add link">↗</button>
  </div>
</section>`,
  toolbarStyles,
);

const forcedColorsStarter = lessonCode(
  `<section class="demo">
  <h1>Forced colors</h1>
  <button id="forced-colors-button" class="forced-action" type="button">
    <span class="forced-icon" aria-hidden="true">★</span>
    Save favorite
  </button>
</section>`,
  `
  .forced-action {
    border: 0;
    background: #155f58;
    box-shadow: 0 0 0 2px #155f58;
  }

  .forced-icon {
    display: inline-grid;
    width: 22px;
    height: 22px;
    place-items: center;
    color: transparent;
    background-image: linear-gradient(135deg, #d8ff72 0 50%, #ff7a59 50%);
    background-clip: text;
  }
`,
);

const forcedColorsSolution = lessonCode(
  `<section class="demo">
  <h1>Forced colors</h1>
  <button id="forced-colors-button" class="forced-action" type="button">
    <span class="forced-icon" aria-hidden="true">★</span>
    Save favorite
  </button>
</section>`,
  `
  .forced-action {
    border: 2px solid transparent;
    background: #155f58;
    box-shadow: 0 0 0 2px #155f58;
  }

  .forced-icon {
    display: inline-grid;
    width: 22px;
    height: 22px;
    place-items: center;
    color: transparent;
    background-image: linear-gradient(135deg, #d8ff72 0 50%, #ff7a59 50%);
    background-clip: text;
  }

  @media (forced-colors: active) {
    .demo .forced-action {
      border: 2px solid ButtonText;
      background: ButtonFace;
      color: ButtonText;
      box-shadow: none;
    }

    .forced-icon {
      background-image: none;
      color: ButtonText;
    }
  }
`,
);

const storyIntros: Record<ExerciseId, string> = {
  1: "The Juniper Street team began its community hub with admirable enthusiasm and a great many divs. Their launch-day shopping list looks organized, but its anonymous boxes tell assistive technology almost nothing.",
  2: "Maya added a city-garden guide so neighbors could plan a visit. Its heading sizes look convincing, though the document outline tells a rather different story.",
  3: "Leo divided the new Field Notes page into clear visual sections, but assistive technology still finds one long room with no doors. The hub needs meaningful landmarks before launch day gets any closer.",
  4: "Sam made six controls look delightfully consistent. Now things that go somewhere act like buttons, while things that do something pretend to be links: a tiny identity crisis with keyboard consequences.",
  5: "The team’s internal documentation has a polished navigation bar, although it reads like loose text and never says where you are. They call it minimalist; the next beta tester calls it mildly disorienting.",
  6: "To save space on mobile, Maya replaced wordy message controls with three crisp icons. They look obvious until nobody can see them, at which point the toolbar introduces itself as complete silence.",
  7: "Leo gave the Save button four possible names, because surely more labels mean more clarity. The browser politely chose one—just not the one the team keeps announcing in demos.",
  8: "Sam’s visible button says “Download report,” while its accessible name has wandered into more poetic territory. Voice-control users know what they see, but the interface refuses to answer to it.",
  9: "The events directory now spans ten pages, so Maya added pagination with an impressively ambitious naming scheme. The current page can have one complete name without printing the same sentence everywhere.",
  10: "Leo tidied away old announcements to keep the homepage calm. Some hidden things still chat to assistive technology while useful context has vanished completely, so the cleanup needs a better guest list.",
  11: "Sam designed a bespoke checkbox for neighborhood alerts; the native one apparently lacked sufficient artisanal charm. It looks excellent, but a touch screen reader cannot explore a control that has been removed from the room.",
  12: "The hub’s small shop gained a tidy “Delivery details” disclosure before public preview. It opens the answer but keeps its state secret, like a very small door with no sign on it.",
  13: "Encouraged, the team turned the FAQ into an accordion. Its panels fold beautifully, though the controls and headings have not been formally introduced, so the structure is mostly interpretive dance.",
  14: "Maya added a Services dropdown to the studio page. It works with a mouse, then develops stage fright when Escape asks it to close and return focus.",
  15: "With launch week looming, Leo built the account form from a heroic stack of inputs. Names and contact choices look grouped, but underneath they have all the structure of a grocery receipt.",
  16: "The first profile submission arrives with an empty name and a suspicious email address. The form responds in red, quietly and somewhere else, which works only if everyone can see it and guess the connection.",
  17: "Sam adds routine save feedback and an urgent deletion message. Both change perfectly on screen while assistive technology receives the emotional equivalent of no news, because the announcement rooms arrive too late.",
  18: "The team polishes the calendar action and gives it a wonderfully subtle focus outline. It is so subtle that keyboard users may reasonably suspect it has taken the afternoon off.",
  19: "Editors receive a compact toolbar for bold text, links, and community-approved enthusiasm. Every control joins the Tab order, turning one quick stop into a tiny keyboard road trip.",
  20: "Launch day arrives, and Juniper Hub looks wonderful in the team’s carefully chosen palette. In forced-colors mode the favorite icon and button edge disappear into the wallpaper: one final reminder that launch-ready also means adaptable.",
};

function withStory(exerciseId: ExerciseId, code: string): string {
  return `<!-- ${storyIntros[exerciseId]} -->\n\n${code}`;
}

export const exercises: Exercise[] = [
  {
    id: 1,
    section: "Semantics",
    chapter: "Semantics · 01",
    title: "Untangle the div soup",
    summary:
      "The interface looks fine, but to the browser it is a pile of anonymous containers.",
    instructions: [
      "Turn “Shopping list” into a native HTML heading.",
      "Turn the items into one list with proper list items.",
      "Replace the “Add item” action with a native button.",
    ],
    hint:
      "The styles are already attached to classes. You usually only need to change the opening and closing tags.",
    resources: [
      {
        title: "W3C WAI — Page Structure Tutorials",
        url: "https://www.w3.org/WAI/tutorials/page-structure/",
      },
      {
        title: "WAI-ARIA APG — Button Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      },
    ],
    starterCode: withStory(1, divSoupStarter),
    solutionCode: divSoupSolution,
    axeRules: ["button-name", "list", "listitem"],
  },
  {
    id: 2,
    section: "Semantics",
    chapter: "Semantics · 02",
    title: "Fix the heading hierarchy",
    summary:
      "Headings reveal the structure of a page, but these levels skip around and compete with one another.",
    instructions: [
      "Leave exactly one h1 heading on the page.",
      "Keep all five original headings.",
      "Remove skipped levels from the reading order.",
    ],
    hint:
      "When the structure gets deeper, the next heading can increase by only one level. You can return to a higher level immediately.",
    resources: [
      {
        title: "W3C WAI — Headings",
        url: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
      },
    ],
    starterCode: withStory(2, headingsStarter),
    solutionCode: headingsSolution,
    axeRules: ["heading-order"],
  },
  {
    id: 3,
    section: "Semantics",
    chapter: "Semantics · 03",
    title: "Map the page with landmarks",
    summary:
      "A visual page frame needs structural regions that assistive technology can navigate.",
    instructions: [
      "Use native header, nav, main, and footer elements.",
      "Keep exactly two navigation landmarks.",
      "Give the two nav elements distinct, non-empty aria-label values.",
    ],
    hint:
      "A top-level header and footer map to banner and contentinfo. Repeated landmarks need unique names.",
    resources: [
      {
        title: "WAI-ARIA APG — Landmark Regions",
        url: "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/",
      },
    ],
    starterCode: withStory(3, landmarksStarter),
    solutionCode: landmarksSolution,
    axeRules: ["landmark-one-main", "landmark-unique", "region"],
  },
  {
    id: 4,
    section: "Semantics",
    chapter: "Semantics · 04",
    title: "Button or link?",
    summary:
      "Controls may look alike, but actions and destinations have different native semantics.",
    instructions: [
      "Use buttons for Save changes, Open filters, and Copy code.",
      "Use links for Read documentation, View profile, and Pricing.",
      "Give every link a real, non-empty href.",
    ],
    hint:
      "A button changes something in the current interface. A link takes the user to a resource or location.",
    resources: [
      {
        title: "WAI-ARIA APG — Button Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      },
      {
        title: "WAI-ARIA APG — Link Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/link/",
      },
    ],
    starterCode: withStory(4, controlsStarter),
    solutionCode: controlsSolution,
    axeRules: ["button-name", "link-name"],
  },
  {
    id: 5,
    section: "Semantics",
    chapter: "Semantics · 05",
    title: "Build resilient navigation",
    summary:
      "A navigation bar is a list of destinations, and its current destination needs a programmatic state.",
    instructions: [
      "Put all three links in one ul with li elements.",
      "Mark Components with aria-current=\"page\" and no other link as current.",
      "Keep list-style: none; because the list is inside nav, its native semantics remain available in Safari.",
    ],
    hint:
      "Safari can drop list semantics when bullets are removed, except when the list is nested inside nav. Here, the native ul is sufficient without a redundant role=\"list\".",
    resources: [
      {
        title: "W3C WAI — Menu Structure",
        url: "https://www.w3.org/WAI/tutorials/menus/structure/",
      },
      {
        title: "WCAG Technique ARIA26 — aria-current",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA26",
      },
      {
        title: "MDN — list-style accessibility note",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style#accessibility",
      },
    ],
    starterCode: withStory(5, navigationStarter),
    solutionCode: navigationSolution,
    axeRules: ["list", "listitem", "link-name"],
  },
  {
    id: 6,
    section: "Accessible names",
    chapter: "Accessible names · 06",
    title: "Name icon-only buttons",
    summary:
      "An icon can be visually clear while leaving a button silent or noisy in the accessibility tree.",
    instructions: [
      "Name the buttons Delete message, Mark as done, and Add message.",
      "Keep the visible controls icon-only.",
      "Hide each decorative SVG from the accessibility tree and focus order.",
    ],
    hint:
      "Put the action name on the button. The SVG itself does not need to be announced.",
    resources: [
      {
        title: "WAI-ARIA APG — Accessible Names and Descriptions",
        url: "https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/",
      },
      {
        title: "WAI-ARIA APG — Button Examples",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/",
      },
    ],
    starterCode: withStory(6, iconButtonsStarter),
    solutionCode: iconButtonsSolution,
    axeRules: ["button-name"],
  },
  {
    id: 7,
    section: "Accessible names",
    chapter: "Accessible names · 07",
    title: "Resolve name precedence",
    summary:
      "One control has text, title, aria-label, and aria-labelledby—only the highest-priority source wins.",
    instructions: [
      "Keep all four competing name sources on the button.",
      "Make its computed accessible name exactly “Save draft”.",
      "Use the accessible-name precedence rules rather than copying the target everywhere.",
    ],
    hint:
      "aria-labelledby is evaluated before aria-label, title, and button text. Point it to the intended label.",
    resources: [
      {
        title: "W3C — Accessible Name and Description Computation 1.2",
        url: "https://www.w3.org/TR/accname-1.2/",
      },
    ],
    starterCode: withStory(7, namePriorityStarter),
    solutionCode: namePrioritySolution,
    axeRules: ["button-name"],
  },
  {
    id: 8,
    section: "Accessible names",
    chapter: "Accessible names · 08",
    title: "Keep the visible label in the name",
    summary:
      "Speech input users expect the words they see to be the words that identify the control.",
    instructions: [
      "Keep “Download report” visibly rendered.",
      "Make the button accessible name include that exact visible text.",
      "You may add extra context after the visible label.",
    ],
    hint:
      "“Download report as PDF” works because it contains the visible label in the same order.",
    resources: [
      {
        title: "WCAG 2.2 — Understanding SC 2.5.3 Label in Name",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/label-in-name",
      },
    ],
    starterCode: withStory(8, labelInNameStarter),
    solutionCode: labelInNameSolution,
    axeRules: ["label-content-name-mismatch"],
  },
  {
    id: 9,
    section: "Accessible names",
    chapter: "Accessible names · 09",
    title: "Concatenate a pagination name",
    summary:
      "The current page needs a complete name assembled from existing fragments without duplicate prose.",
    instructions: [
      "Make page 2 compute to “Page 2 of 10”.",
      "Use aria-labelledby with three ID references in that order.",
      "Reference the button itself for “2” and do not duplicate the full phrase.",
    ],
    hint:
      "An aria-labelledby value can contain several IDs. Their accessible text is joined in the listed order.",
    resources: [
      {
        title: "WAI-ARIA APG — Accessible Names and Descriptions",
        url: "https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/",
      },
      {
        title: "W3C — Accessible Name and Description Computation 1.2",
        url: "https://www.w3.org/TR/accname-1.2/",
      },
    ],
    starterCode: withStory(9, labelledByStarter),
    solutionCode: labelledBySolution,
    axeRules: ["button-name"],
  },
  {
    id: 10,
    section: "Hiding",
    chapter: "Hiding · 10",
    title: "Choose four hiding techniques",
    summary:
      "Visually hidden, unrendered, and accessibility-hidden content are not interchangeable.",
    instructions: [
      "Keep the first note in the accessibility tree inside a tiny clipped box.",
      "Hide the second with display: none and the fourth with the hidden attribute.",
      "Keep the third visibly boxed but remove it from the accessibility tree with aria-hidden.",
    ],
    hint:
      "Only the visually-hidden technique keeps content exposed while reducing its rendered box to about one pixel.",
    resources: [
      {
        title: "WAI-ARIA 1.2 — Excluding Elements from the Accessibility Tree",
        url: "https://www.w3.org/TR/wai-aria-1.2/#tree_exclusion",
      },
      {
        title: "WCAG Technique C7 — Visually hidden link text",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/css/C7",
      },
    ],
    starterCode: withStory(10, hidingStarter),
    solutionCode: hidingSolution,
    axeRules: ["aria-hidden-focus"],
  },
  {
    id: 11,
    section: "Hiding",
    chapter: "Hiding · 11",
    title: "Keep a custom checkbox touchable",
    summary:
      "A custom visual checkbox still needs a full-size native input for touch screen-reader exploration.",
    instructions: [
      "Keep the native checkbox named and present in the accessibility tree.",
      "Make it fully cover the 32×32 visual control.",
      "Use opacity: 0—not display: none—and preserve pointer interaction.",
    ],
    hint:
      "Stretch the native input over the custom square, then make it transparent. Manually verify drag-to-explore and double-tap with VoiceOver or TalkBack.",
    resources: [
      {
        title: "Sara Soueidan — Inclusively Hiding & Styling Checkboxes and Radio Buttons",
        url: "https://www.sarasoueidan.com/blog/inclusively-hiding-and-styling-checkboxes-and-radio-buttons/",
      },
      {
        title: "WCAG Technique H91 — Native form controls",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/html/H91",
      },
      {
        title: "WCAG 2.2 — Understanding SC 2.5.8 Target Size",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html",
      },
    ],
    starterCode: withStory(11, checkboxStarter),
    solutionCode: checkboxSolution,
    axeRules: ["label"],
  },
  {
    id: 12,
    section: "Widgets",
    chapter: "Widgets · 12",
    title: "Build a disclosure",
    summary:
      "A show-and-hide control must expose its state and keep the controlled content synchronized.",
    instructions: [
      "Use a native button named Delivery details.",
      "Connect it to the panel with aria-controls and start with aria-expanded=\"false\".",
      "Keep aria-expanded and the panel’s hidden state synchronized after activation.",
    ],
    hint:
      "The preview supplies the interaction logic. Give it a valid button, boolean state, and matching controlled ID.",
    resources: [
      {
        title: "WAI-ARIA APG — Disclosure Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
      },
    ],
    starterCode: withStory(12, disclosureStarter),
    solutionCode: disclosureSolution,
    axeRules: ["button-name", "aria-valid-attr-value"],
  },
  {
    id: 13,
    section: "Widgets",
    chapter: "Widgets · 13",
    title: "Structure an accordion",
    summary:
      "Accordion state belongs on buttons, and those buttons belong inside the section headings.",
    instructions: [
      "Create three native .accordion-trigger buttons, each as the only child of a heading.",
      "Give every trigger aria-expanded and a unique aria-controls target.",
      "Start panels hidden and keep Enter and Space activation working.",
    ],
    hint:
      "Each heading wraps its button, and each button points to one panel ID. The preview supplies the toggle logic; native buttons make Enter and Space activate it.",
    resources: [
      {
        title: "WAI-ARIA APG — Accordion Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/accordion/",
      },
    ],
    starterCode: withStory(13, accordionStarter),
    solutionCode: accordionSolution,
    axeRules: ["button-name", "aria-valid-attr-value"],
  },
  {
    id: 14,
    section: "Widgets",
    chapter: "Widgets · 14",
    title: "Make a navigation dropdown",
    summary:
      "A website dropdown is ordinary disclosure navigation, not a desktop-style ARIA menu.",
    instructions: [
      "Use nav, lists, a native trigger button, and real links—no menu roles or aria-haspopup.",
      "Connect Services to its hidden submenu and expose aria-expanded.",
      "When Escape closes the open submenu, return focus to Services.",
    ],
    hint:
      "The preview handles opening and Escape. Preserve native page-navigation semantics and valid control relationships.",
    resources: [
      {
        title: "WAI-ARIA APG — Disclosure Navigation Example",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/",
      },
    ],
    starterCode: withStory(14, dropdownStarter),
    solutionCode: dropdownSolution,
    axeRules: ["button-name", "link-name", "list", "listitem"],
  },
  {
    id: 15,
    section: "Forms",
    chapter: "Forms · 15",
    title: "Give a form its structure",
    summary:
      "Visible prompts need explicit control associations, and related choices need a programmatic group name.",
    instructions: [
      "Connect Full name and Email address with label[for] and unique input IDs.",
      "Use autocomplete=\"name\" and autocomplete=\"email\".",
      "Place both radios in one fieldset with a legend, shared name, and individual labels.",
    ],
    hint:
      "Labels name individual controls; fieldset and legend name the choice as a group.",
    resources: [
      {
        title: "WCAG Technique H44 — label elements",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/html/H44.html",
      },
      {
        title: "WCAG Technique H71 — fieldset and legend",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/html/H71.html",
      },
      {
        title: "WCAG Technique H98 — autocomplete",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/html/H98.html",
      },
    ],
    starterCode: withStory(15, formSemanticsStarter),
    solutionCode: formSemanticsSolution,
    axeRules: ["label", "autocomplete-valid"],
  },
  {
    id: 16,
    section: "Forms",
    chapter: "Forms · 16",
    title: "Report validation errors",
    summary:
      "After an invalid submit, users need field state, specific descriptions, and a focused overview.",
    instructions: [
      "Connect each field to its dedicated error with aria-describedby.",
      "Let invalid submission set aria-invalid=\"true\" and visible error text.",
      "Make the error summary programmatically focusable with tabindex=\"-1\".",
    ],
    hint:
      "The preview performs validation. Your markup must provide stable error IDs and a summary that script can focus.",
    resources: [
      {
        title: "WCAG Technique ARIA21 — aria-invalid",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21.html",
      },
      {
        title: "WCAG Technique ARIA1 — aria-describedby",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA1.html",
      },
      {
        title: "WCAG Technique G139 — Mechanism to jump to errors",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/general/G139.html",
      },
    ],
    starterCode: withStory(16, validationStarter),
    solutionCode: validationSolution,
    axeRules: ["label", "aria-valid-attr-value"],
  },
  {
    id: 17,
    section: "Forms",
    chapter: "Forms · 17",
    title: "Prepare live regions before updates",
    summary:
      "A live region can announce inserted text only when its container already exists for assistive technology.",
    instructions: [
      "Add an initially empty role=\"status\" region with id=\"status-message\".",
      "Add an initially empty role=\"alert\" region with id=\"alert-message\".",
      "Keep both containers in place while the preview inserts routine and urgent messages.",
    ],
    hint:
      "Create empty live-region elements in the original HTML. Do not create or replace them only after a button click.",
    resources: [
      {
        title: "WCAG Technique ARIA22 — role=status",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html",
      },
      {
        title: "WCAG Technique ARIA19 — Pre-existing alert/live region",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19.html",
      },
    ],
    starterCode: withStory(17, liveRegionsStarter),
    solutionCode: liveRegionsSolution,
    axeRules: ["aria-allowed-role"],
  },
  {
    id: 18,
    section: "Keyboard and color",
    chapter: "Keyboard and color · 18",
    title: "Draw a strong focus indicator",
    summary:
      "Keyboard focus needs a visible shape with enough contrast and area to remain easy to locate.",
    instructions: [
      "Keep a :focus-visible rule for #focus-target.",
      "Meet WCAG 2.2 AA SC 1.4.11: use a solid external outline with at least 3:1 contrast against the adjacent background.",
      "For this exercise, also meet the WCAG 2.2 AAA SC 2.4.13 area target: at least the area of a 2 CSS px perimeter.",
    ],
    hint:
      "A solid 2px or 3px dark outline with a non-negative offset satisfies this exercise's AA contrast and AAA area checks.",
    resources: [
      {
        title: "WCAG Technique C45 — :focus-visible",
        url: "https://www.w3.org/WAI/WCAG22/Techniques/css/C45.html",
      },
      {
        title:
          "WCAG 2.2 — Understanding SC 2.4.13 Focus Appearance (Level AAA)",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html",
      },
      {
        title:
          "WCAG 2.2 — Understanding SC 1.4.11 Non-text Contrast (Level AA)",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
      },
    ],
    starterCode: withStory(18, focusStarter),
    solutionCode: focusSolution,
    axeRules: ["button-name"],
  },
  {
    id: 19,
    section: "Keyboard and color",
    chapter: "Keyboard and color · 19",
    title: "Rove focus through a toolbar",
    summary:
      "A composite toolbar should occupy one Tab stop while arrow keys move focus among its controls.",
    instructions: [
      "Keep exactly one toolbar button at tabindex=\"0\".",
      "Set every other toolbar button to tabindex=\"-1\".",
      "Use Arrow Right and Arrow Left to move both focus and the zero tabindex.",
    ],
    hint:
      "Start Bold at 0 and the other three at -1. The preview’s roving-focus adapter handles arrow keys.",
    resources: [
      {
        title: "WAI-ARIA APG — Toolbar Pattern",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/",
      },
      {
        title: "WAI-ARIA APG — Managing Focus with a Roving tabindex",
        url: "https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_roving_tabindex",
      },
    ],
    starterCode: withStory(19, toolbarStarter),
    solutionCode: toolbarSolution,
    axeRules: ["button-name"],
  },
  {
    id: 20,
    section: "Keyboard and color",
    chapter: "Keyboard and color · 20",
    title: "Survive forced colors",
    summary:
      "Gradients and shadows can disappear in a forced-color palette, taking icons and boundaries with them.",
    instructions: [
      "Add an @media (forced-colors: active) repair for the button and icon.",
      "Use system colors and a real visible border; do not disable forced-color adjustment.",
      "Remove the icon background image in forced colors and reveal a system-colored fallback.",
    ],
    hint:
      "Use ButtonFace and ButtonText. Replace the gradient with background-image: none and let the existing glyph carry the icon.",
    resources: [
      {
        title: "CSS Color Adjustment 1 — Forced Color Palettes",
        url: "https://www.w3.org/TR/css-color-adjust-1/#forced",
      },
      {
        title: "Media Queries 5 — forced-colors",
        url: "https://www.w3.org/TR/mediaqueries-5/#forced-colors",
      },
      {
        title: "CSS Color 4 — System Colors",
        url: "https://www.w3.org/TR/css-color-4/#css-system-colors",
      },
    ],
    starterCode: withStory(20, forcedColorsStarter),
    solutionCode: forcedColorsSolution,
    axeRules: ["button-name"],
  },
];

export function getExercise(id: ExerciseId): Exercise {
  return exercises.find((exercise) => exercise.id === id) ?? exercises[0];
}
