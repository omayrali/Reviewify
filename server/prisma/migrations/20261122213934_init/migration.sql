-- CreateEnum
CREATE TYPE "Role" AS ENUM ('HR', 'MANAGER', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "CycleStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED');

-- CreateEnum
CREATE TYPE "AssessmentStatus" AS ENUM ('DRAFT', 'SUBMITTED');

-- CreateEnum
CREATE TYPE "ReopenStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "GoalStatus" AS ENUM ('IN_PROGRESS', 'ACHIEVED', 'PARTIALLY_ACHIEVED', 'NOT_ACHIEVED');

-- CreateEnum
CREATE TYPE "Outcome" AS ENUM ('ACHIEVED', 'PARTIALLY_ACHIEVED', 'NOT_ACHIEVED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('SELF_REMINDER', 'MANAGER_REMINDER', 'REOPEN_DECISION');

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "department_id" TEXT,
    "manager_id" TEXT,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cycles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "self_assessment_deadline" DATE NOT NULL,
    "manager_review_deadline" DATE NOT NULL,
    "goals_weight" INTEGER NOT NULL DEFAULT 0,
    "status" "CycleStatus" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cycle_departments" (
    "cycle_id" TEXT NOT NULL,
    "department_id" TEXT NOT NULL,

    CONSTRAINT "cycle_departments_pkey" PRIMARY KEY ("cycle_id","department_id")
);

-- CreateTable
CREATE TABLE "criteria" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "criteria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cycle_criteria" (
    "cycle_id" TEXT NOT NULL,
    "criterion_id" TEXT NOT NULL,

    CONSTRAINT "cycle_criteria_pkey" PRIMARY KEY ("cycle_id","criterion_id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "cycle_id" TEXT NOT NULL,
    "employee_id" TEXT NOT NULL,
    "manager_id" TEXT NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "review_id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_assessments" (
    "review_id" TEXT NOT NULL,
    "achievements" TEXT,
    "challenges" TEXT,
    "status" "AssessmentStatus" NOT NULL DEFAULT 'DRAFT',
    "submitted_at" TIMESTAMPTZ(6),

    CONSTRAINT "self_assessments_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "self_assessment_ratings" (
    "review_id" TEXT NOT NULL,
    "cycle_id" TEXT NOT NULL,
    "criterion_id" TEXT NOT NULL,
    "score" INTEGER NOT NULL,

    CONSTRAINT "self_assessment_ratings_pkey" PRIMARY KEY ("review_id","criterion_id")
);

-- CreateTable
CREATE TABLE "evidence_files" (
    "id" TEXT NOT NULL,
    "review_id" TEXT NOT NULL,
    "s3_key" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidence_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reopen_requests" (
    "id" TEXT NOT NULL,
    "review_id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "ReopenStatus" NOT NULL DEFAULT 'PENDING',
    "new_deadline" DATE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decided_at" TIMESTAMPTZ(6),
    "decided_by_id" TEXT,

    CONSTRAINT "reopen_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goals" (
    "id" TEXT NOT NULL,
    "review_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "target_date" DATE NOT NULL,
    "status" "GoalStatus" NOT NULL DEFAULT 'IN_PROGRESS',

    CONSTRAINT "goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_goals" (
    "id" TEXT NOT NULL,
    "goal_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "employee_outcome" "Outcome",
    "employee_marked_at" TIMESTAMPTZ(6),
    "manager_outcome" "Outcome",
    "manager_comment" TEXT,
    "manager_verified_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sub_goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manager_reviews" (
    "review_id" TEXT NOT NULL,
    "comments" TEXT,
    "submitted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "overallRating" INTEGER NOT NULL,

    CONSTRAINT "manager_reviews_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "manager_review_ratings" (
    "review_id" TEXT NOT NULL,
    "cycle_id" TEXT NOT NULL,
    "criterion_id" TEXT NOT NULL,
    "score" INTEGER NOT NULL,

    CONSTRAINT "manager_review_ratings_pkey" PRIMARY KEY ("review_id","criterion_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "employee_id" TEXT NOT NULL,
    "refresh_jti" TEXT NOT NULL,
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_logs" (
    "id" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'info',
    "message" TEXT NOT NULL,
    "actor" TEXT,
    "action" TEXT,
    "targetType" TEXT,
    "targetId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "departments_name_key" ON "departments"("name");

-- CreateIndex
CREATE UNIQUE INDEX "employees_email_key" ON "employees"("email");

-- CreateIndex
CREATE INDEX "employees_department_id_idx" ON "employees"("department_id");

-- CreateIndex
CREATE INDEX "employees_manager_id_idx" ON "employees"("manager_id");

-- CreateIndex
CREATE UNIQUE INDEX "criteria_name_key" ON "criteria"("name");

-- CreateIndex
CREATE INDEX "reviews_manager_id_idx" ON "reviews"("manager_id");

-- CreateIndex
CREATE INDEX "reviews_employee_id_idx" ON "reviews"("employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_cycle_id_employee_id_key" ON "reviews"("cycle_id", "employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_id_cycle_id_key" ON "reviews"("id", "cycle_id");

-- CreateIndex
CREATE INDEX "notifications_review_id_type_idx" ON "notifications"("review_id", "type");

-- CreateIndex
CREATE INDEX "self_assessment_ratings_cycle_id_criterion_id_idx" ON "self_assessment_ratings"("cycle_id", "criterion_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_files_s3_key_key" ON "evidence_files"("s3_key");

-- CreateIndex
CREATE INDEX "evidence_files_review_id_idx" ON "evidence_files"("review_id");

-- CreateIndex
CREATE INDEX "reopen_requests_review_id_status_idx" ON "reopen_requests"("review_id", "status");

-- CreateIndex
CREATE INDEX "goals_review_id_idx" ON "goals"("review_id");

-- CreateIndex
CREATE INDEX "sub_goals_goal_id_idx" ON "sub_goals"("goal_id");

-- CreateIndex
CREATE INDEX "manager_review_ratings_cycle_id_criterion_id_idx" ON "manager_review_ratings"("cycle_id", "criterion_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_refresh_jti_key" ON "sessions"("refresh_jti");

-- CreateIndex
CREATE INDEX "sessions_employee_id_idx" ON "sessions"("employee_id");

-- CreateIndex
CREATE INDEX "activity_logs_actor_idx" ON "activity_logs"("actor");

-- CreateIndex
CREATE INDEX "activity_logs_targetType_targetId_idx" ON "activity_logs"("targetType", "targetId");

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_departments" ADD CONSTRAINT "cycle_departments_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "cycles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_departments" ADD CONSTRAINT "cycle_departments_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_criteria" ADD CONSTRAINT "cycle_criteria_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "cycles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cycle_criteria" ADD CONSTRAINT "cycle_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "criteria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "cycles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessments" ADD CONSTRAINT "self_assessments_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessment_ratings" ADD CONSTRAINT "self_assessment_ratings_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "self_assessments"("review_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessment_ratings" ADD CONSTRAINT "self_assessment_ratings_review_id_cycle_id_fkey" FOREIGN KEY ("review_id", "cycle_id") REFERENCES "reviews"("id", "cycle_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_assessment_ratings" ADD CONSTRAINT "self_assessment_ratings_cycle_id_criterion_id_fkey" FOREIGN KEY ("cycle_id", "criterion_id") REFERENCES "cycle_criteria"("cycle_id", "criterion_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "self_assessments"("review_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_decided_by_id_fkey" FOREIGN KEY ("decided_by_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "self_assessments"("review_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_goals" ADD CONSTRAINT "sub_goals_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_reviews" ADD CONSTRAINT "manager_reviews_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_review_ratings" ADD CONSTRAINT "manager_review_ratings_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "manager_reviews"("review_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_review_ratings" ADD CONSTRAINT "manager_review_ratings_review_id_cycle_id_fkey" FOREIGN KEY ("review_id", "cycle_id") REFERENCES "reviews"("id", "cycle_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_review_ratings" ADD CONSTRAINT "manager_review_ratings_cycle_id_criterion_id_fkey" FOREIGN KEY ("cycle_id", "criterion_id") REFERENCES "cycle_criteria"("cycle_id", "criterion_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
