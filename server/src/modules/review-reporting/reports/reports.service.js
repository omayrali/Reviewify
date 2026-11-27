
import { prisma } from "../../../common/database/prisma.js";
import {
  CYCLE_STATUS,
  REVIEW_STATUS,
  ROLES,
} from "../../../common/constants/index.js";
import {
  NotFoundException,
  ForbiddenException,
} from "../../../common/utils/errorHandler.util.js";
import { startOfTodayUtc } from "../../../common/utils/date.util.js";
import { callModule } from "../../../common/modules/call-module.js";
import {
  getReviewStatus,
  getEffectiveSelfDeadline,
} from "../review-status.js";

const getCycle = async (cycleId) => {
  const cycle = cycleId
    ? await callModule("cycle-org", "getCycle", { cycleId })
    : await prisma.cycle.findFirst({
        where: { status: CYCLE_STATUS.ACTIVE },
      });

  if (!cycle) {
    throw new NotFoundException();
  }

  return cycle;
};

const getReviewData = (review) => {
  const reopenRequests = review.selfAssessment?.reopenRequests ?? [];

  const { status, isLate } = getReviewStatus({
    cycle: review.cycle,
    selfAssessment: review.selfAssessment,
    managerReview: review.managerReview,
    reopenRequests,
  });

  return { status, isLate, reopenRequests };
};

const getLateStages = (review, status, reopenRequests, today) => {
  if (status === REVIEW_STATUS.COMPLETED) {
    return {
      isSelfLate: false,
      isManagerLate: false,
    };
  }

  const effectiveSelfDeadline = getEffectiveSelfDeadline(
    review.cycle,
    reopenRequests
  );

  const isSelfLate =
    (status === REVIEW_STATUS.NOT_STARTED ||
      status === REVIEW_STATUS.SELF_DRAFT) &&
    today > effectiveSelfDeadline;

  const isManagerLate = today > review.cycle.managerReviewDeadline;

  return { isSelfLate, isManagerLate };
};

const getReviewsForCycle = async (where) =>
  prisma.review.findMany({
    where,
    include: {
      cycle: true,
      employee: {
        select: {
          id: true,
          fullName: true,
          departmentId: true,
        },
      },
      selfAssessment: {
        include: {
          reopenRequests: true,
        },
      },
      managerReview: true,
    },
  });

const getCompletionCounts = (reviews) => {
  const counts = {
    totalReviews: reviews.length,
    notStarted: 0,
    selfDraft: 0,
    selfSubmitted: 0,
    completed: 0,
    late: 0,
  };

  for (const review of reviews) {
    const { status, isLate } = getReviewData(review);

    if (status === REVIEW_STATUS.NOT_STARTED) {
      counts.notStarted += 1;
    }

    if (status === REVIEW_STATUS.SELF_DRAFT) {
      counts.selfDraft += 1;
    }

    if (status === REVIEW_STATUS.SELF_SUBMITTED) {
      counts.selfSubmitted += 1;
    }

    if (status === REVIEW_STATUS.COMPLETED) {
      counts.completed += 1;
    }

    if (isLate) {
      counts.late += 1;
    }
  }

  return counts;
};

export const getCompletionReport = async ({ user, cycleId }) => {
  const cycle = await getCycle(cycleId);

  const where = {
    cycleId: cycle.id,
  };

  if (user.role === ROLES.MANAGER) {
    where.managerId = user.id;
  }

  const [reviews, cycleDepartments] = await Promise.all([
    getReviewsForCycle(where),
    user.role === ROLES.HR
      ? prisma.cycleDepartment.findMany({
          where: { cycleId: cycle.id },
          include: {
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  if (user.role === ROLES.MANAGER) {
    return [
      {
        department: null,
        ...getCompletionCounts(reviews),
      },
    ];
  }

  return cycleDepartments.map(({ department }) => {
    const departmentReviews = reviews.filter(
      (review) => review.employee.departmentId === department.id
    );

    return {
      department,
      ...getCompletionCounts(departmentReviews),
    };
  });
};

export const getLateReport = async ({
  user,
  cycleId,
  departmentId,
  stage,
}) => {
  const cycle = await getCycle(cycleId);

  const where = {
    cycleId: cycle.id,
  };

  if (user.role === ROLES.MANAGER) {
    where.managerId = user.id;
  }

  if (departmentId) {
    where.employee = { departmentId };
  }

  const reviews = await getReviewsForCycle(where);
  const today = startOfTodayUtc();

  const lateReviews = reviews.map((review) => {
    const { status, isLate, reopenRequests } = getReviewData(review);
    const { isSelfLate, isManagerLate } = getLateStages(
      review,
      status,
      reopenRequests,
      today
    );

    return {
      reviewId: review.id,
      employee: review.employee,
      cycle: {
        id: review.cycle.id,
        name: review.cycle.name,
      },
      status,
      isLate,
      isSelfLate,
      isManagerLate,
    };
  });

  return lateReviews.filter((review) => {
    if (stage === "self") {
      return review.isSelfLate;
    }

    if (stage === "manager") {
      return review.isManagerLate;
    }

    return review.isLate;
  });
};

export const getEmployeeHistory = async ({ user, employeeId }) => {
  if (user.role === ROLES.EMPLOYEE && user.id !== employeeId) {
    throw new ForbiddenException();
  }

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: {
      id: true,
      fullName: true,
    },
  });

  if (!employee) {
    throw new NotFoundException();
  }

  const where = { employeeId };

  if (user.role === ROLES.MANAGER) {
    where.managerId = user.id;

    const managedReview = await prisma.review.findFirst({
      where,
      select: { id: true },
    });

    if (!managedReview) {
      throw new ForbiddenException();
    }
  }

  const reviews = await prisma.review.findMany({
    where,
    orderBy: {
      cycle: {
        startDate: "desc",
      },
    },
    include: {
      cycle: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
        },
      },
      selfAssessment: {
        include: {
          reopenRequests: true,
        },
      },
      managerReview: true,
    },
  });

  return {
    employee,
    reviews: reviews.map((review) => {
      const { status, isLate } = getReviewData(review);

      return {
        reviewId: review.id,
        cycle: review.cycle,
        status,
        isLate,
        overallRating: review.managerReview?.overallRating ?? null,
        managerComments: review.managerReview?.comments ?? null,
      };
    }),
  };
};
