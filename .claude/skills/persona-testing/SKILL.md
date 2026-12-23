---
name: persona-testing
description: Use to have invented users click through the running local app the way a real person would, and report where they get stuck. Each persona is a separate agent that sees only the screen. Trigger words: persona test, simulate users, user testing, try it as a beginner, walk the app like a user, usability run, exploratory test. For judging lesson text without the app, use lesson-review.
---

# Persona testing

Invented users drive the real app in a browser and say what happened to them. It finds broken flows,
dead ends and unclear screens. It does **not** replace real users: a model reads English far better
than many of ours, knows how web apps work, and never really gets bored. Report comprehension
findings as "to verify with a real person", and never state success rates.

## Rules

- **Local app only**, on the throwaway database, with accounts from `browser.mjs account`. Never
  production, never a real person's account or data.
- **Report only.** No code changes during a run.
- A persona agent sees **screenshots only**: no source, tests, docs, lesson files or DOM.

## Run

1. Postgres and Redis up (`docker compose up -d`). Start the app in the background:
   `node .claude/skills/persona-testing/stack.mjs`, and wait until `http://localhost:5211` answers.
2. Pick personas from [`personas.md`](./personas.md) (default: all, at most two agents at a time)
   and what to try (a new feature, or each persona's own goal).
3. One `general-purpose` agent per persona, with the brief below.
4. Merge the reports; then stop the stack and the browsers you started.

## The persona agent's brief

Fill in the persona's section from `personas.md`, then:

> You are this person, using an app you have never seen. Your goal: … Act only through these
> commands (run from `.claude/skills/persona-testing/`): `node browser.mjs account` (your login),
> `node browser.mjs open <name> phone|desktop` (in the background), then
> `node browser.mjs <name> look|tap X Y|type "…"|key Enter|scroll 500|drag X1 Y1 X2 Y2|back`.
> Each answers with a screenshot path: read the image before the next action. Read no other file.
> Use only what is on screen and what this person knows; say so if you catch yourself using expert
> knowledge. Before each action write one line: what I see, what I expect. After it: did that happen?
> Stop when the goal is done, your patience is used up, or after 60 actions. Close the browser.
> Then report in the person's words and in yours.

## Report

One file in the git-ignored `guided-learning-topics/notes/` (next free number):

1. Per persona: goal reached (yes, partly, no), where they stopped, one line of how it felt.
2. Findings table: # | persona | screen | what happened | **bug** or **confusing** | priority
   (P0 stuck or wrong, P1 likely drop-off, P2 polish) | screenshot | steps.
3. Confirm every "bug" yourself before reporting it as one; a confirmed bug gets an e2e test when
   fixed (`.claude/rules/testing.md`). Findings two personas hit rank first.
4. What was not covered.
