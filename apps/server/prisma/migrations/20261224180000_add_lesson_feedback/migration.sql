-- CreateTable
CREATE TABLE "LessonFeedback" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" VARCHAR(40) NOT NULL,
    "lessonNumber" INTEGER NOT NULL,
    "text" VARCHAR(500) NOT NULL,
    "tags" TEXT[],
    "rating" SMALLINT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LessonFeedback_createdAt_idx" ON "LessonFeedback"("createdAt");

-- CreateIndex
CREATE INDEX "LessonFeedback_status_createdAt_idx" ON "LessonFeedback"("status", "createdAt");

-- CreateIndex
CREATE INDEX "LessonFeedback_lessonNumber_createdAt_idx" ON "LessonFeedback"("lessonNumber", "createdAt");

-- CreateIndex
CREATE INDEX "LessonFeedback_userId_idx" ON "LessonFeedback"("userId");

-- AddForeignKey
ALTER TABLE "LessonFeedback" ADD CONSTRAINT "LessonFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

