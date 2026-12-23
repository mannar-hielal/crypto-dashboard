---
name: lesson-review
description: "Use to audit a written guided lesson on cryptopapertrade.com, or to sweep all lessons in path order, for how well it teaches a beginner. Six checks: (1) concept breakdown, (2) sequence of delivery, (3) engagement, (4) language and terms, (5) a blind beginner simulation that captures the learner's feedback, (6) a senior UX and user-journey review of the screens as seen, with new ideas for engagement, attractiveness and visual teaching. Report only: it never edits lessons.ts. Fixes go through lesson-authoring after the owner picks them. Trigger words: review a lesson, audit lessons, sweep the lessons, lesson quality, is this lesson clear, concept breakdown, sequence check, prerequisites, engagement check, where do learners quit, jargon check, reading level, term explained, simulate a beginner, learner test, beginner walkthrough, where do learners get lost, UX review, user journey, make lessons attractive, visual storytelling, engagement ideas."
---

# Lesson review — cryptopapertrade.com

How to judge a lesson that is already written: does a true beginner understand it, in the right
order, and stay with it. `lesson-authoring` says how to write a lesson; this skill reads one and
reports. Owner 2026-12-19: checks 1 to 5 below; owner 2026-12-23: check 6.

## Ground rules

- **Report only.** Never edit `lessons.ts`, tests or docs during a review. Findings go to a new,
  numbered file in the git-ignored `guided-learning-topics/notes/` (next free number, e.g.
  `NN-review-lesson-ownership.md`). Fixes wait for the owner's pick (`session-bootstrap`
  non-negotiable #1), then follow `lesson-authoring`.
- **Don't re-check what a test already holds:** the caps (cards, words, terms a card), the one
  label set, nested terms, the sneak peek opening: `lessons.test.ts` enforces them. Judge only what
  a test can't.
- **Don't repeat the fact check.** Facts, numbers and quiz answers belong to the technical-writer
  agent (`lesson-authoring` > Fact check). A factual error found here goes in the report under
  "Send to fact check", not in the findings.
- **The benchmark course is never a yardstick or an input** (`lesson-authoring` > Hard rule). Never
  give its text or screens to a reviewer or to the simulated learner, and never justify a finding
  with "the benchmark does X". Cite our own screens: lesson id, card number, a short phrase.
- **Evidence, not taste.** Each finding says what the beginner experiences, quotes the card, and
  gives a concrete fix. Also list what works, so good cards aren't rewritten.
- **Path order is the owner's call** (the topic order, 2026-11-14). A concern about it is a note
  for the owner, never a reshuffle to apply. Order _inside_ a lesson is ours to propose.

## Inputs

- The lesson(s): ids in `apps/client/src/guide/lessons.ts`; a sweep takes all of them in path order
  (`learn/path.ts`).
- Read each lesson **as the learner meets it**: the `lessonScreens` order, with every card, quiz
  (options and Whys), the peek, analogy and math cards, practice offers, the recap and the close.
- Earlier lessons' recaps (what the learner already knows), the concepts (`learn/concepts.ts`) and
  the Blog's `posts.ts` for term consistency.

## The six checks

### 1. Concept breakdown

List the lesson's concepts (the peek and recap promise them). Then, per card:

- **One idea per card.** Count the new ideas; two means split or cut.
- **Plain words first, then the term** (our tone rule): is what it does said before its name?
- **Built on something the learner has:** an earlier card, an everyday thing, an analogy. A jump
  from nothing to a new idea is a finding.
- **Shown, not told:** a hard step has a worked example, the sum (`math`) or a picture that carries
  it. A percent or a gain with no sum is a finding.
- **Analogies:** is a hard idea given one, and does it say where it stops matching? Could it teach
  something wrong?
- **Misconceptions:** per concept, name the beginner's likely wrong belief and the card or quiz
  option that confronts it. Wrong quiz options should be real misconceptions, not silly ones.
- **Promise vs delivery:** every peek line and recap point maps to a card; every card's idea shows
  up in the recap or is deliberately minor.

Output: a table, concept | taught on | checked by | verdict (clear, thin, missing).

### 2. Sequence of delivery

- **Inside the lesson:** every term and idea is explained before it is used. List each _forward
  reference_ (used on card N, explained on card M > N).
- **Difficulty curve:** gentle start, the hardest idea in the middle with support around it. Flag
  two hard cards in a row with no learner response between them.
- **Teach, then ask:** a quiz soon after the idea it checks, not only at the end; the learner is
  shown a thing before being asked to do it; the example comes before the rule or with it.
- **Across lessons:** does this lesson rely on anything the path hasn't taught yet? Is something
  taught before the learner has a reason to care? Terms reused from earlier say "Lesson N".
  Gaps and overlaps between neighbouring lessons.

### 3. Engagement

Write the lesson's rhythm as one line per card with its kind: read, picture, chat, analogy, math,
quiz (its format), Your call, practice trade, recap. Then check:

- **The longest run of cards with no response** from the learner (more than 3 in a row is a
  finding; quizzes can sit between cards).
- **Variety:** the same quiz format 3 times running; no draw, pick, order or match where one would
  fit; a trade action taught with no practice offer (`lesson-authoring` > Practise it for real).
- **Active vs passive:** how often the learner predicts, chooses, draws or trades rather than reads.
- **Why now:** a hook at the start, a stake in the learner's own life (never hype), a payoff in
  the close.
- **Feedback:** the Why teaches the idea, not only "correct"; "Not quite." is kind; Try again and
  the reveal after three tries behave as written.
- **Pace:** words per card, the lesson's `minutes` against its real length, pictures that carry
  meaning versus decorate.
- **Where a learner most likely quits:** name the card and why.

Fixes we can use: move a quiz earlier, split a card, add an analogy or a math card, swap in
another quiz format, offer a practice trade, tighten text. A fix that breaks a cap is told to the
owner as a choice (raise the cap or split the lesson), never done silently.

### 4. Language and terms

- **Sentences:** run a throwaway script over the card texts for sentence length and list every
  sentence over 20 words. Judge the rest by reading. No invented grade scores.
- **Jargon inventory:** every term in the lesson with where it first appears, where it is
  explained (before, on, or after), whether it is a `[[term]]` with a concept entry, and whether
  later cards keep the same word. Unexplained at first use is a finding. So is drifting between
  words for one thing (coin, token, asset) unless the lesson teaches the difference.
- **Consistency:** the same term, spelling and numbers as earlier lessons and the Blog (e.g.
  "Berwyn").
- **Translatability:** idioms, phrasal verbs, wordplay, sarcasm, ambiguous pronouns a translation
  app or a non-native reader would trip on.
- **Tone:** encouraging, no hype, no fear, no profit promise, no blame in a Why; jokes only where
  `lesson-authoring` allows them.
- **Quiz wording:** an unambiguous stem, parallel options, nothing that needs knowledge the cards
  haven't given.

### 5. Blind beginner simulation

Run it **last, in a separate subagent** (Agent tool, `general-purpose`) that has not seen findings
1–4 or any author reasoning, as the fact check does.

1. **Prepare two files outside tracked paths** with a throwaway script that reads the lesson data
   (never hand-retype): the _blind screens_ (card texts and quiz stems and options, in order, with
   **no correct answers and no Whys**), and the _Whys_. For lesson N > 1, add the earlier recaps
   as "what I already learned".
2. **The persona:** an adult who has never traded or held crypto, has heard of Bitcoin in the news,
   reads English as a second language, is on a phone in a five-minute gap, curious and a little
   afraid of scams.
3. **The task:** go card by card, writing the notes for a card **before reading the next one**.
   For each card, in the persona's voice and in a few lines:
   - what this card says, in my own words (teach-back);
   - words I don't know, or would guess wrong;
   - what I expected to see or do next, and what I'd want to ask;
   - do I know what the card wants me to do (read, tap, drag, draw)? Did I notice the key point?
   - how I feel (interested, fine, bored, lost, worried), and would I keep going (yes, maybe,
     no, and why).
     For each quiz: its answer, how sure it is, and the reasoning using only what the cards said.
     Then read the Whys: did the reason make sense, and does it change anything it believed?
4. **Guardrails for the subagent:** stay in character; use only the cards and everyday knowledge;
   say so when it catches itself using outside knowledge a real beginner would not have; read no
   code, tests, docs, Blog or other lessons; edit no files; use no benchmark content.
5. **Read the log against the intended concepts:** a teach-back that misses the concept is a
   check-1 finding; a confident wrong quiz answer is an unaddressed misconception or an ambiguous
   quiz (read the options before blaming the learner); a wrongly guessed word is a check-4
   finding; a lost, bored or "no" card is a check-2 or check-3 finding. Tag each finding with the
   check it supports.
6. **Say what this is:** an AI imagining a beginner, and it knows crypto. A finding that also shows
   up in checks 1–4 is strong; one that only the simulation raises is marked "to verify". Never
   state predicted success rates or percentages. The real signal is the learn funnel (events per
   step); if the owner can share it, put it beside the simulation, and suggest 3–5 real beginners
   reading a lesson aloud.

### 6. UX and user journey

Act as a **senior UX designer and user-journey expert**. Checks 1 to 5 read the text; this one judges
what the learner **sees**, so it needs screenshots of every screen at phone size (never judge from
`lessons.ts` alone), taken from the local app and laid out as one contact sheet per lesson. Run it in
its own subagent when sweeping.

- **Check:** does each screen have one clear focal point; can the point be got from the picture
  before the text; is there a wall of text, a picture that only decorates, the same picture or layout
  again and again; contrast, text size, tap targets, scrolling needed to reach the answer or button.
- **Journey:** the way in (map to first card), the rhythm through the lesson, the peak, the ending
  (summary, close, what pulls the learner to the next one), the way back to the path. Name the moment
  a learner would leave.
- **Improve:** a concrete change per problem, with the cheapest form first.
- **Invent:** at least three out-of-the-box ideas for engagement, attractiveness and visual teaching,
  each with what the learner sees, which lessons it serves, rough effort (small, medium, large),
  whether it moves screens, and the risk. Prefer ideas that work across many lessons.
- **Limits:** no dark patterns (fake urgency, shame, paid streak repair), nothing that rewards trading
  more or promises profit, reduced motion respected, `design.md` tokens. An idea is a proposal: any
  visual change still needs the visual Q&A before it is built.

Output: a table per chapter, screen | what the learner sees | problem | fix | priority | effort, then
the ideas ranked by value for effort, and what already works.

## Report

One file in `guided-learning-topics/notes/` (git-ignored):

1. **Verdict:** 3–5 lines per lesson: what works, the main problems.
2. **Findings table:** # | check (1–6) | card | what the beginner experiences (short quote) | fix |
   priority | moves screens (yes or no).
   - **P0:** the learner gets a wrong idea or gets stuck. **P1:** likely friction or drop-off.
     **P2:** polish.
   - "Moves screens: yes" means the fix adds, removes or reorders cards: a `stepBase` bump and a
     progress reset (`lesson-authoring` > Tests and docs). Say so in the finding.
3. **Tables:** concepts (check 1), jargon (check 4), the rhythm strip (check 3).
4. **Simulation log**, one line per card.
5. **Send to fact check**, and **notes for the owner** (path order, cap changes).

In chat: the top three to five findings and what needs the owner's decision. A sweep adds one page
that ranks the lessons, worst first.

## After the review

The owner picks the findings to apply. Apply them through `lesson-authoring` (outline, draft, fact
check, build). A fix that changes a fact, a number or a quiz answer gets the technical-writer check
again on those screens. Then re-run checks 1–4 on the changed cards and the simulation on the
changed lesson, so the report ends with a before and after.
