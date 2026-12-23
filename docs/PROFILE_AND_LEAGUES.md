# Profile, leagues and daily-return features

Owner-approved 2026-12-23: build all of it and release. Everyone is in the ladder (a switch leaves it). The
old "no leaderboard or XP" rule is cancelled. Others see initials only. Five leagues. No photo upload, no
paid rewards, no certificates. Never rank by profit or trading.

## Data (one migration, additive only, so either side can be rolled back)

- `User`: `avatarId String? @db.VarChar(8)`, `dailyGoalMinutes Int @default(10)`, `ladderHidden Boolean
@default(false)`, `reminderHour Int?` (null = off), `timeZone String? @db.VarChar(64)`, `lastReminderOn
String? @db.VarChar(10)`.
- `LearningTime { userId, day DateTime @db.Date, seconds Int, lastAt DateTime, @@id([userId, day]) }`
- `XpEvent { id, userId, key VarChar(60), amount Int, createdAt, @@unique([userId, key]), @@index([userId, createdAt]) }`
- `LeagueWeek { weekStart DateTime @id @db.Date }` (marks a week as rolled over)
- `LeagueMember { userId, weekStart, league Int, groupNo Int, xp Int @default(0), xpAt DateTime?, @@id([userId, weekStart]), @@index([weekStart, league, groupNo]) }`
- All cascade with the user. All in Export My Data.

## Rules

- **XP** (server-awarded, once per key, never twice after a lesson reset): lesson first finish 15
  (`lesson:<id>`), checkpoint first pass 30 (`checkpoint:<id>`), daily review 10 (`review:<UTC date>`).
  No backfill: everyone starts at 0. A lesson pays only if the learner's total tracked seconds are at least
  60 × (lesson awards already held + 1). A finish refused for this is noted as owed
  (an event of 0) and paid by a later replay of that lesson once the time covers it.
- **Time:** `POST /api/learn/time { seconds: 1..60 }`; the server credits no more than the wall-clock time
  since the last report (first report of a day: the seconds sent). UTC day.
- **League week:** Monday 00:00 UTC. Groups of 30. A job on every
  machine checks each minute and at boot; when a week has no `LeagueWeek` row it enrols every eligible user
  (email verified, no pending deletion, not `ladderHidden`) in one transaction guarded by that row's primary
  key, then sets right any XP paid meanwhile. No request does this work: until it is done, nobody joins;
  someone who becomes eligible later joins on their next request. Ranks 1–10 move
  up if they earned XP; rank 21 and below move down, only in groups of 10 or more. Leagues 0..4. A week with
  no membership keeps the last league. Ties: whoever reached the XP first, then a stable order.
- **Ladder privacy:** a row is `{ rank, initials, avatarId, xp, me }`. Never username, user id or email.
  Initials = the first two characters of the username, upper-cased.
- **Avatars:** ids `av-01`…`av-24`. `av-01`…`av-16` open; `av-17`…`av-24` open after checkpoints ch3, ch6,
  ch9, ch12, ch15, ch18, ch21, ch24. The server checks on save.
- **Badges:** one per chapter, earned by passing its checkpoint (read from progress; nothing stored).
- **Streak freeze:** derived from the learning days: every 7 active days in a row earn one (hold at most 2);
  a missed day uses one and keeps the streak. Nothing stored.
- **Daily review:** five multiple-choice questions from finished lessons, picked on the client by date.
- **Reminder:** email, off by default, at most one a day at the chosen hour in the user's time zone, only if
  nothing was learned that day; it links to the profile page where it is turned off. No phone push yet.

## API (JWT on all; `additionalProperties: false`; rate limited)

- `GET /api/profile` → `{ avatarId, dailyGoalMinutes, ladderVisible, reminderHour, totalSeconds,
todaySeconds, totalXp, weekXp, league, lessonsCompleted, passedCheckpoints: string[], streakDays,
streakFreezes, percentile: number | null }` (percentile only when 50 or more users have a finished lesson)
- `PATCH /api/profile` `{ avatarId?, dailyGoalMinutes?: 5|10|15, ladderVisible?, reminderHour?: 0..23 | null }`
  → the same profile. Time zone is taken from the `X-Time-Zone` header.
- `POST /api/learn/time` → `{ todaySeconds, totalSeconds }`
- `POST /api/learn/review` → `{ awarded }`
- `GET /api/leaderboard` → `{ league, endsAt, visible, rows, lastWeek: { weekStart, rank, league,
outcome: 'up'|'stay'|'down' } | null }`
- `PUT /api/learn/progress/:id` also answers `xpAwarded` when it paid.
- `User` (login, `/me`) gains `avatarId`.

## Screens

- Top bar: the avatar replaces the letter (letter when none). Menu: **Profile**, **Leaderboard**.
- `/profile`: avatar and a **Change avatar** button that opens the picker (locked ones name their chapter), username, streak and freezes, daily-goal ring
  and choice, league, XP, lessons, checkpoints, minutes, percentile, the badges earned, ladder and reminder
  switches, the artwork credit.
- `/leaderboard`: league name and shield, time left, rows with promotion and demotion zones, crown and medals
  for the top three, own row highlighted, last week's result once.
- End of a lesson and checkpoint: XP gained. Daily review from the profile.
- League names (ours): Seedling, Sprout, Sapling, Oak, Summit.

## Badge look (approved sample v4)

Heraldic shield `M100 6 C126 22 154 28 186 26 C190 34 190 42 188 52 V104 C188 160 148 196 100 218 C52 196 12 160
12 104 V52 C10 42 10 34 14 26 C46 28 74 22 100 6 Z`, bronze/silver/gold rim, bright face with a faint pattern,
centre ridge (left lit, right shaded), three rivets, drop shadow and a soft glow; only earned badges are shown.
Symbols: game-icons.net, CC BY 3.0 (credit in the app). Avatars: DiceBear Pixel Art, CC0.

## Steps

- [x] 1 Server: migration, profile, time, XP, leaderboard, review, reminder, SDK, tests
- [x] 2 Art: 24 avatars, 27 badges
- [x] 3 Client: avatar in top bar, profile page, badges
- [x] 4 Client: time tracking, XP messages, leaderboard page
- [x] 5 Client: daily goal, daily review, streak freeze, recap
- [ ] 6 Privacy, Terms, docs, screenshots, release (all done but the release)
