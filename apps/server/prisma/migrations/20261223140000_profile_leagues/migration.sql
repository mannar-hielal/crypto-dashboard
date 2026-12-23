-- Profile, leagues and daily-return features (docs/PROFILE_AND_LEAGUES.md). Additive only: new
-- columns are nullable or defaulted and the rest are new tables, so either side can be rolled back.

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarId" VARCHAR(8),
ADD COLUMN     "dailyGoalMinutes" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "ladderHidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lastReminderOn" VARCHAR(10),
ADD COLUMN     "reminderHour" INTEGER,
ADD COLUMN     "timeZone" VARCHAR(64);

-- CreateTable
CREATE TABLE "LearningTime" (
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "seconds" INTEGER NOT NULL,
    "lastAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningTime_pkey" PRIMARY KEY ("userId","day")
);

-- CreateTable
CREATE TABLE "XpEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "key" VARCHAR(60) NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XpEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeagueWeek" (
    "weekStart" DATE NOT NULL,

    CONSTRAINT "LeagueWeek_pkey" PRIMARY KEY ("weekStart")
);

-- CreateTable
CREATE TABLE "LeagueMember" (
    "userId" TEXT NOT NULL,
    "weekStart" DATE NOT NULL,
    "league" INTEGER NOT NULL,
    "groupNo" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "xpAt" TIMESTAMP(3),

    CONSTRAINT "LeagueMember_pkey" PRIMARY KEY ("userId","weekStart")
);

-- CreateIndex
CREATE UNIQUE INDEX "XpEvent_userId_key_key" ON "XpEvent"("userId", "key");

-- CreateIndex
CREATE INDEX "XpEvent_userId_createdAt_idx" ON "XpEvent"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "LeagueMember_weekStart_league_groupNo_idx" ON "LeagueMember"("weekStart", "league", "groupNo");

-- AddForeignKey
ALTER TABLE "LearningTime" ADD CONSTRAINT "LearningTime_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XpEvent" ADD CONSTRAINT "XpEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueMember" ADD CONSTRAINT "LeagueMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
