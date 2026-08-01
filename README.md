# Accessibility exercises

**→ [a11y-exercises.github.io](https://a11y-exercises.github.io/)**

Twenty broken pages, waiting to be fixed. Each one drops you into an editor with
markup that looks fine and reads badly — a heading that skips a level, a `div`
pretending to be a button, an error message no screen reader will ever announce.
You repair it in the browser; nothing to install.

## How it works

Your code renders in a sandboxed preview, and the checks inspect the resulting
accessibility tree rather than matching text. That means there is rarely a single
correct answer: if your markup produces the right semantics, it passes, even if
it looks nothing like the sample solution.

Two extras are worth reaching for once an exercise goes green. A screen reader
simulation replays how the page is actually announced, and an axe audit sweeps
for anything the exercise wasn't asking about. Passing checks and a usable page
are not the same thing, and the difference is the interesting part.

## What you'll practise

| Exercises | Topic |
| --- | --- |
| 1–2 | Semantic structure and heading order |
| 3 | Landmark regions |
| 4–5 | Buttons versus links, and navigation that survives contact |
| 6–9 | How accessible names are computed, and which source wins |
| 10–11 | Hiding content four different ways; custom controls that stay usable |
| 12–14 | Disclosures, accordions, dropdown menus |
| 15–17 | Form structure, validation errors, live regions |
| 18–19 | Focus indicators and roving tabindex |
| 20 | Surviving forced-colors mode |

Difficulty climbs steadily, so working straight through beats cherry-picking.
Every exercise cites the WCAG technique or ARIA pattern behind it — those links
are the actual curriculum, and the editor is just where you find out whether you
believed them.

One bias worth stating up front: where a native element exists, the expected
answer uses it. ARIA is for the gaps.

## Local development

```bash
npm install
npm run dev
npm test
```

New exercises are welcome. Definitions live in
[`app/lib/exercises.ts`](app/lib/exercises.ts), with their checks beside them in
`app/lib/validators*.ts`.
