import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  ASSESSMENT_STATUS,
  CYCLE_STATUS,
  EVIDENCE_MAX_FILES,
  EVIDENCE_MESSAGES,
  REOPEN_STATUS,
  ROLES,
  SELF_ASSESSMENT_MESSAGES,
} from "../../common/constants/index.js";
import {
  deleteAsset,
  deleteAssets,
  getAsset,
  uploadAsset,
} from "../../common/aws/s3.util.js";
import { prisma } from "../../common/database/prisma.js";
import { callModule } from "../../common/modules/call-module.js";
import { assertReviewAccess } from "../../common/utils/access.util.js";
import { startOfTodayUtc } from "../../common/utils/date.util.js";
import {
  activityLogger,
  serverLogger,
} from "../../common/utils/logger.util.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../common/utils/errorHandler.util.js";

export const getReviewContext = async (reviewId) => {
  const context = await callModule("cycle-org", "getReviewContext", {
    reviewId,
  });

  if (!context) {
    throw new NotFoundException(SELF_ASSESSMENT_MESSAGES.REVIEW_NOT_FOUND);
  }

  return context;
};

export const findSelfAssessment = (reviewId) => {
  return prisma.selfAssessment.findUnique({
    where: { reviewId },
    include: {
      ratings: { select: { criterionId: true, score: true } },
      evidenceFiles: {
        select: { id: true, fileName: true, mimeType: true, sizeBytes: true },
      },
    },
  });
};

export const getEffectiveDeadline = async (reviewId, cycle) => {
  const cycleDeadline = new Date(cycle.selfAssessmentDeadline);

  const latestApprovedReopen = await prisma.reopenRequest.findFirst({
    where: { reviewId, status: REOPEN_STATUS.APPROVED },
    orderBy: { decidedAt: "desc" },
  });

  if (!latestApprovedReopen || !latestApprovedReopen.newDeadline) {
    return cycleDeadline;
  }

  const reopenDeadline = new Date(latestApprovedReopen.newDeadline);

  return reopenDeadline > cycleDeadline ? reopenDeadline : cycleDeadline;
};

export const getEditState = ({ cycle, status, effectiveDeadline }) => {
  const cycleIsActive = cycle.status === CYCLE_STATUS.ACTIVE;
  const isDraft = status === ASSESSMENT_STATUS.DRAFT;
  const deadlineNotPassed = startOfTodayUtc() <= effectiveDeadline;

  const canEdit = cycleIsActive && isDraft && deadlineNotPassed;
  const isLocked = cycleIsActive && !canEdit;

  return { canEdit, isLocked };
};

const buildResponse = ({ selfAssessment, context, effectiveDeadline }) => {
  const status = selfAssessment
    ? selfAssessment.status
    : ASSESSMENT_STATUS.DRAFT;
  const { canEdit, isLocked } = getEditState({
    cycle: context.cycle,
    status,
    effectiveDeadline,
  });

  return {
    reviewId: context.review.id,
    status,
    achievements: selfAssessment ? selfAssessment.achievements : null,
    challenges: selfAssessment ? selfAssessment.challenges : null,
    submittedAt: selfAssessment ? selfAssessment.submittedAt : null,
    ratings: selfAssessment ? selfAssessment.ratings : [],
    evidenceFiles: selfAssessment ? selfAssessment.evidenceFiles : [],
    effectiveDeadline,
    canEdit,
    isLocked,
    criteria: context.criteria,
  };
};

const assertCanEdit = ({ selfAssessment, context, effectiveDeadline }) => {
  const status = selfAssessment
    ? selfAssessment.status
    : ASSESSMENT_STATUS.DRAFT;
  const { canEdit } = getEditState({
    cycle: context.cycle,
    status,
    effectiveDeadline,
  });

  if (!canEdit) {
    throw new ConflictException(SELF_ASSESSMENT_MESSAGES.NOT_EDITABLE);
  }
};

const assertRatingsBelongToCycle = (ratings, criteria) => {
  const cycleCriterionIds = criteria.map((criterion) => criterion.id);
  const ratedCriterionIds = ratings.map((rating) => rating.criterionId);

  const duplicates = ratedCriterionIds.filter(
    (id, index) => ratedCriterionIds.indexOf(id) !== index,
  );
  if (duplicates.length > 0) {
    throw new BadRequestException(SELF_ASSESSMENT_MESSAGES.DUPLICATE_CRITERIA, {
      details: [...new Set(duplicates)].map((criterionId) => ({ criterionId })),
    });
  }

  const invalid = ratedCriterionIds.filter(
    (id) => !cycleCriterionIds.includes(id),
  );
  if (invalid.length > 0) {
    throw new BadRequestException(SELF_ASSESSMENT_MESSAGES.INVALID_CRITERIA, {
      details: invalid.map((criterionId) => ({ criterionId })),
    });
  }
};

export const getSelfAssessment = async ({ user, reviewId }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, {
    allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  });

  const selfAssessment = await findSelfAssessment(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, context.cycle);

  return buildResponse({ selfAssessment, context, effectiveDeadline });
};

const findActiveReviewId = async (employeeId) => {
  const review = await prisma.review.findFirst({
    where: { employeeId, cycle: { status: CYCLE_STATUS.ACTIVE } },
    select: { id: true },
  });

  if (!review) {
    throw new NotFoundException(SELF_ASSESSMENT_MESSAGES.NO_ACTIVE_REVIEW);
  }

  return review.id;
};

export const getCurrentSelfAssessment = async ({ user }) => {
  const reviewId = await findActiveReviewId(user.id);

  return getSelfAssessment({ user, reviewId });
};

export const saveDraft = async ({
  user,
  reviewId,
  achievements,
  challenges,
  ratings,
}) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });

  const existing = await findSelfAssessment(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, context.cycle);
  assertCanEdit({ selfAssessment: existing, context, effectiveDeadline });

  if (ratings) {
    assertRatingsBelongToCycle(ratings, context.criteria);
  }

  await prisma.$transaction(async (tx) => {
    await tx.selfAssessment.upsert({
      where: { reviewId },
      create: { reviewId, achievements, challenges },
      update: { achievements, challenges },
    });

    if (!ratings) {
      return;
    }

    for (const rating of ratings) {
      await tx.selfAssessmentRating.upsert({
        where: {
          reviewId_criterionId: { reviewId, criterionId: rating.criterionId },
        },
        create: {
          reviewId,
          cycleId: context.cycle.id,
          criterionId: rating.criterionId,
          score: rating.score,
        },
        update: { score: rating.score },
      });
    }
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.SELF_ASSESSMENT_DRAFT_SAVED,
    targetType: ACTIVITY_TARGETS.SELF_ASSESSMENT,
    targetId: reviewId,
    message: ACTIVITY_MESSAGES.SELF_ASSESSMENT_DRAFT_SAVED,
  });

  const selfAssessment = await findSelfAssessment(reviewId);
  return buildResponse({ selfAssessment, context, effectiveDeadline });
};

export const submitSelfAssessment = async ({ user, reviewId }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });

  const selfAssessment = await findSelfAssessment(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, context.cycle);
  assertCanEdit({ selfAssessment, context, effectiveDeadline });

  const ratedCriterionIds = selfAssessment
    ? selfAssessment.ratings.map((rating) => rating.criterionId)
    : [];
  const missingCriteria = context.criteria.filter(
    (criterion) => !ratedCriterionIds.includes(criterion.id),
  );

  if (missingCriteria.length > 0) {
    throw new BadRequestException(SELF_ASSESSMENT_MESSAGES.MISSING_RATINGS, {
      details: missingCriteria.map((criterion) => ({
        criterionId: criterion.id,
        name: criterion.name,
      })),
    });
  }

  if (
    !selfAssessment.achievements ||
    selfAssessment.achievements.trim() === ""
  ) {
    throw new BadRequestException(
      SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_REQUIRED,
    );
  }

  const submitted = await prisma.selfAssessment.update({
    where: { reviewId },
    data: { status: ASSESSMENT_STATUS.SUBMITTED, submittedAt: new Date() },
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.SELF_ASSESSMENT_SUBMITTED,
    targetType: ACTIVITY_TARGETS.SELF_ASSESSMENT,
    targetId: reviewId,
    message: ACTIVITY_MESSAGES.SELF_ASSESSMENT_SUBMITTED,
  });

  return { status: submitted.status, submittedAt: submitted.submittedAt };
};

const findEvidenceFile = async ({ reviewId, fileId }) => {
  const evidenceFile = await prisma.evidenceFile.findFirst({
    where: { id: fileId, reviewId },
  });

  if (!evidenceFile) {
    throw new NotFoundException(EVIDENCE_MESSAGES.NOT_FOUND);
  }

  return evidenceFile;
};

const assertEvidenceLimit = async ({ reviewId, newFilesCount }) => {
  const existingFilesCount = await prisma.evidenceFile.count({
    where: { reviewId },
  });

  if (existingFilesCount + newFilesCount > EVIDENCE_MAX_FILES) {
    throw new BadRequestException(EVIDENCE_MESSAGES.TOO_MANY_FILES, {
      details: {
        existingFiles: existingFilesCount,
        maxFiles: EVIDENCE_MAX_FILES,
      },
    });
  }
};

export const uploadEvidence = async ({ user, reviewId, files }) => {
  if (!files || files.length === 0) {
    throw new BadRequestException(EVIDENCE_MESSAGES.NO_FILES);
  }

  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });

  const selfAssessment = await findSelfAssessment(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, context.cycle);
  assertCanEdit({ selfAssessment, context, effectiveDeadline });

  await assertEvidenceLimit({ reviewId, newFilesCount: files.length });

  const uploadedKeys = [];

  try {
    for (const file of files) {
      const key = await uploadAsset({
        file,
        path: `self-assessments/${reviewId}`,
      });
      uploadedKeys.push(key);
    }

    const evidenceFiles = await prisma.$transaction(async (tx) => {
      await tx.selfAssessment.upsert({
        where: { reviewId },
        create: { reviewId },
        update: {},
      });

      const created = [];
      for (const [index, file] of files.entries()) {
        const evidenceFile = await tx.evidenceFile.create({
          data: {
            reviewId,
            s3Key: uploadedKeys[index],
            fileName: file.originalname,
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
          select: { id: true, fileName: true, mimeType: true, sizeBytes: true },
        });
        created.push(evidenceFile);
      }

      return created;
    });

    await activityLogger({
      actor: user.id,
      action: ACTIVITY_ACTIONS.EVIDENCE_UPLOADED,
      targetType: ACTIVITY_TARGETS.SELF_ASSESSMENT,
      targetId: reviewId,
      message: ACTIVITY_MESSAGES.EVIDENCE_UPLOADED,
    });

    return evidenceFiles;
  } catch (error) {
    if (uploadedKeys.length > 0) {
      await deleteAssets(uploadedKeys).catch((cleanupError) => {
        serverLogger.error(
          { err: cleanupError, keys: uploadedKeys },
          EVIDENCE_MESSAGES.S3_DELETE_FAILED,
        );
      });
    }
    throw error;
  }
};

export const getEvidenceLink = async ({ user, reviewId, fileId }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, {
    allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  });

  const evidenceFile = await findEvidenceFile({ reviewId, fileId });
  const url = await getAsset({ Key: evidenceFile.s3Key });

  return { url };
};

export const deleteEvidence = async ({ user, reviewId, fileId }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });

  const selfAssessment = await findSelfAssessment(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, context.cycle);
  assertCanEdit({ selfAssessment, context, effectiveDeadline });

  const evidenceFile = await findEvidenceFile({ reviewId, fileId });

  await prisma.evidenceFile.delete({ where: { id: evidenceFile.id } });

  try {
    await deleteAsset({ Key: evidenceFile.s3Key });
  } catch (error) {
    serverLogger.error(
      { err: error, key: evidenceFile.s3Key },
      EVIDENCE_MESSAGES.S3_DELETE_FAILED,
    );
  }

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.EVIDENCE_DELETED,
    targetType: ACTIVITY_TARGETS.EVIDENCE_FILE,
    targetId: evidenceFile.id,
    message: ACTIVITY_MESSAGES.EVIDENCE_DELETED,
  });
};
