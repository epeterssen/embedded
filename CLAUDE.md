# Project context

Claude Code loads this file at the start of every chat in this repo.

**Keep it current:** after a major change (new feature, changed structure,
deployment change, or a decision worth remembering), update the relevant section
and add a line to the change log in the same piece of work. Skip small edits such
as adding a few questions. This repo is public, so never put private information
here.

## What this is

A static practice test for embedded systems interviews, for the owner to study
from. Live at https://epeterssen.github.io/embedded/. See `README.md` for features,
running locally, and the question format.

## How it works

- `docs/index.html`: all markup, styles and quiz logic. Plain JavaScript, with no
  dependencies or build step.
- `docs/questions.js`: the `QUESTIONS` array. Topics on the start page come from it.
- In multiple choice questions, **the first option is the correct one**; the page
  shuffles them. Explanations must therefore not refer to option order.
- Keep wrong options plausible and similar in length to the correct one, so that
  length does not give the answer away.
- Text in backticks is rendered as code. Question text is never inserted as HTML.
- Results are not saved between page loads.

## Deployment

GitHub Pages is meant to publish the `docs/` folder of `main` directly ("Deploy
from a branch"), so pushing to `main` updates the site.

## Checking changes

There is no test suite in the repo. After changing the quiz logic, go through a
test in a browser in both feedback modes, and check the layout at phone width.
Compile any C code used in model answers.

## Open items

- `.github/workflows/pages.yml` is left over from the first setup. It points at the
  old `public/` folder and is safe to delete. The owner has not yet decided.

## Change log

- 2026-12-30: Built the test with 39 questions (30 multiple choice, 9 written).
- 2026-12-30: Renamed `public/` to `docs/` so that Pages can publish it directly.
- 2026-12-30: Site went live. Wrote the README and added this file.
