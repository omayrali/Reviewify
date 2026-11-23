import { prisma } from "../src/common/database/prisma.js";
import { securityService } from "../src/common/services/security.service.js";

const SEED_PASSWORD = "Password123!";
const CRITERIA_NAMES = ["Quality of Work", "Teamwork", "Communication"];

const TABLES = [
  "activity_logs",
  "sessions",
  "notifications",
  "evidence_files",
  "reopen_requests",
  "self_assessment_ratings",
  "self_assessments",
  "manager_review_ratings",
  "manager_reviews",
  "sub_goals",
  "goals",
  "reviews",
  "cycle_criteria",
  "cycle_departments",
  "cycles",
  "criteria",
  "employees",
  "departments",
];

const day = (isoDate) => new Date(`${isoDate}T00:00:00.000Z`);
const moment = (isoDateTime) => new Date(isoDateTime);

const resetDatabase = async () => {
  const tableList = TABLES.map((table) => `"${table}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
};

const createEmployee = async ({ fullName, email, role, passwordHash, departmentId, managerId }) => {
  return prisma.employee.create({
    data: { fullName, email, role, passwordHash, departmentId, managerId },
  });
};

const createPeople = async () => {
  const passwordHash = await securityService.hash(SEED_PASSWORD);

  const engineering = await prisma.department.create({ data: { name: "Engineering" } });
  const sales = await prisma.department.create({ data: { name: "Sales" } });

  const hr = await createEmployee({
    fullName: "Hana Rashed",
    email: "hr@reviewify.test",
    role: "HR",
    passwordHash,
  });

  const engineeringManager = await createEmployee({
    fullName: "Mostafa Adel",
    email: "mgr.eng@reviewify.test",
    role: "MANAGER",
    passwordHash,
    departmentId: engineering.id,
    managerId: hr.id,
  });

  const salesManager = await createEmployee({
    fullName: "Laila Samir",
    email: "mgr.sales@reviewify.test",
    role: "MANAGER",
    passwordHash,
    departmentId: sales.id,
    managerId: hr.id,
  });

  const employeeDetails = [
    { number: 1, fullName: "Sara Ali", department: engineering, manager: engineeringManager },
    { number: 2, fullName: "Youssef Hany", department: engineering, manager: engineeringManager },
    { number: 3, fullName: "Nour Khaled", department: engineering, manager: engineeringManager },
    { number: 4, fullName: "Omar Fathy", department: sales, manager: salesManager },
    { number: 5, fullName: "Mariam Tarek", department: sales, manager: salesManager },
    { number: 6, fullName: "Karim Nabil", department: sales, manager: salesManager },
  ];

  const employees = [];
  for (const details of employeeDetails) {
    const employee = await createEmployee({
      fullName: details.fullName,
      email: `emp${details.number}@reviewify.test`,
      role: "EMPLOYEE",
      passwordHash,
      departmentId: details.department.id,
      managerId: details.manager.id,
    });
    employees.push(employee);
  }

  return {
    departments: { engineering, sales },
    hr,
    managers: { engineering: engineeringManager, sales: salesManager },
    employees,
  };
};

const createCriteria = async () => {
  const criteria = [];
  for (const name of CRITERIA_NAMES) {
    criteria.push(await prisma.criterion.create({ data: { name } }));
  }
  return criteria;
};

const createCycle = async ({ name, status, dates, goalsWeight, departments, criteria }) => {
  return prisma.cycle.create({
    data: {
      name,
      status,
      goalsWeight,
      startDate: day(dates.start),
      selfAssessmentDeadline: day(dates.selfAssessmentDeadline),
      managerReviewDeadline: day(dates.managerReviewDeadline),
      endDate: day(dates.end),
      departments: {
        create: departments.map((department) => ({ departmentId: department.id })),
      },
      criteria: {
        create: criteria.map((criterion) => ({ criterionId: criterion.id })),
      },
    },
  });
};

const createReview = async ({ cycle, employee }) => {
  return prisma.review.create({
    data: { cycleId: cycle.id, employeeId: employee.id, managerId: employee.managerId },
  });
};

const toRatings = ({ review, cycle, criteria, scores }) => {
  return scores.map((score, index) => ({
    reviewId: review.id,
    cycleId: cycle.id,
    criterionId: criteria[index].id,
    score,
  }));
};

const addSelfAssessment = async ({ review, cycle, criteria, scores, status, submittedAt }) => {
  await prisma.selfAssessment.create({
    data: {
      reviewId: review.id,
      achievements: "Delivered my planned work for the cycle and supported the team on urgent tasks.",
      challenges: "Balancing new features with maintenance work.",
      status,
      submittedAt: submittedAt ? moment(submittedAt) : null,
    },
  });

  if (scores.length > 0) {
    await prisma.selfAssessmentRating.createMany({
      data: toRatings({ review, cycle, criteria, scores }),
    });
  }
};

const addManagerReview = async ({ review, cycle, criteria, scores, overallRating, submittedAt }) => {
  await prisma.managerReview.create({
    data: {
      reviewId: review.id,
      comments: "Solid contribution this cycle. Keep improving cross-team communication.",
      overallRating,
      submittedAt: moment(submittedAt),
    },
  });

  await prisma.managerReviewRating.createMany({
    data: toRatings({ review, cycle, criteria, scores }),
  });
};

const addGoal = async ({ review, title, description, targetDate, status, subGoals }) => {
  return prisma.goal.create({
    data: {
      reviewId: review.id,
      title,
      description,
      targetDate: day(targetDate),
      status,
      subGoals: { create: subGoals },
    },
  });
};

const seedClosedCycle = async ({ people, criteria }) => {
  const cycle = await createCycle({
    name: "Q2 2026",
    status: "CLOSED",
    goalsWeight: 30,
    dates: {
      start: "2026-04-01",
      selfAssessmentDeadline: "2026-06-05",
      managerReviewDeadline: "2026-06-15",
      end: "2026-06-30",
    },
    departments: [people.departments.engineering, people.departments.sales],
    criteria,
  });

  const selfScores = [4, 3, 4];
  const managerScores = [4, 4, 3];

  for (const employee of people.employees) {
    const review = await createReview({ cycle, employee });

    await addSelfAssessment({
      review,
      cycle,
      criteria,
      scores: selfScores,
      status: "SUBMITTED",
      submittedAt: "2026-06-03T10:00:00.000Z",
    });

    await addManagerReview({
      review,
      cycle,
      criteria,
      scores: managerScores,
      overallRating: 4,
      submittedAt: "2026-06-12T14:00:00.000Z",
    });

    await addGoal({
      review,
      title: "Complete the quarterly training plan",
      description: "Finish the assigned courses and share the key lessons with the team.",
      targetDate: "2026-06-20",
      status: "ACHIEVED",
      subGoals: [
        {
          title: "Finish the assigned courses",
          employeeOutcome: "ACHIEVED",
          employeeMarkedAt: moment("2026-06-02T09:00:00.000Z"),
          managerOutcome: "ACHIEVED",
          managerComment: "Done on time.",
          managerVerifiedAt: moment("2026-06-12T14:00:00.000Z"),
        },
        {
          title: "Present the lessons to the team",
          employeeOutcome: "ACHIEVED",
          employeeMarkedAt: moment("2026-06-02T09:00:00.000Z"),
          managerOutcome: "ACHIEVED",
          managerComment: "Clear and useful presentation.",
          managerVerifiedAt: moment("2026-06-12T14:00:00.000Z"),
        },
      ],
    });
  }

  return cycle;
};

const seedActiveCycle = async ({ people, criteria }) => {
  const cycle = await createCycle({
    name: "Q4 2026",
    status: "ACTIVE",
    goalsWeight: 30,
    dates: {
      start: "2026-10-01",
      selfAssessmentDeadline: "2026-12-05",
      managerReviewDeadline: "2026-12-15",
      end: "2026-12-31",
    },
    departments: [people.departments.engineering, people.departments.sales],
    criteria,
  });

  const [emp1, emp2, emp3, emp4, emp5, emp6] = people.employees;
  const reviews = {};

  for (const manager of [people.managers.engineering, people.managers.sales]) {
    await createReview({ cycle, employee: manager });
  }

  reviews.emp1 = await createReview({ cycle, employee: emp1 });

  reviews.emp2 = await createReview({ cycle, employee: emp2 });
  await addSelfAssessment({
    review: reviews.emp2,
    cycle,
    criteria,
    scores: [4, 3],
    status: "DRAFT",
  });
  await addGoal({
    review: reviews.emp2,
    title: "Improve automated test coverage",
    description: "Raise test coverage of the billing module.",
    targetDate: "2026-12-20",
    status: "IN_PROGRESS",
    subGoals: [
      {
        title: "Add unit tests for invoice calculation",
        employeeOutcome: "ACHIEVED",
        employeeMarkedAt: moment("2026-11-15T09:00:00.000Z"),
      },
      { title: "Add integration tests for payments" },
    ],
  });
  await addGoal({
    review: reviews.emp2,
    title: "Mentor a new team member",
    description: "Help the new joiner get productive in their first month.",
    targetDate: "2026-12-20",
    status: "IN_PROGRESS",
    subGoals: [{ title: "Hold weekly pairing sessions" }, { title: "Review their first three pull requests" }],
  });

  reviews.emp3 = await createReview({ cycle, employee: emp3 });
  await addSelfAssessment({
    review: reviews.emp3,
    cycle,
    criteria,
    scores: [5, 4, 4],
    status: "SUBMITTED",
    submittedAt: "2026-11-18T11:00:00.000Z",
  });

  reviews.emp4 = await createReview({ cycle, employee: emp4 });
  await addSelfAssessment({
    review: reviews.emp4,
    cycle,
    criteria,
    scores: [4, 4, 5],
    status: "SUBMITTED",
    submittedAt: "2026-11-10T10:00:00.000Z",
  });
  await addManagerReview({
    review: reviews.emp4,
    cycle,
    criteria,
    scores: [4, 5, 4],
    overallRating: 4,
    submittedAt: "2026-11-20T15:00:00.000Z",
  });

  reviews.emp5 = await createReview({ cycle, employee: emp5 });
  await addSelfAssessment({
    review: reviews.emp5,
    cycle,
    criteria,
    scores: [3, 4, 3],
    status: "SUBMITTED",
    submittedAt: "2026-11-12T09:30:00.000Z",
  });
  await prisma.reopenRequest.create({
    data: {
      reviewId: reviews.emp5.id,
      reason: "I forgot to add the results of the client project I finished last week.",
      status: "PENDING",
      createdAt: moment("2026-11-21T08:00:00.000Z"),
    },
  });

  reviews.emp6 = await createReview({ cycle, employee: emp6 });
  await addSelfAssessment({
    review: reviews.emp6,
    cycle,
    criteria,
    scores: [3, 3, 3],
    status: "DRAFT",
  });
  await prisma.reopenRequest.create({
    data: {
      reviewId: reviews.emp6.id,
      reason: "I need to correct my ratings after feedback from my team lead.",
      status: "APPROVED",
      newDeadline: day("2026-11-20"),
      createdAt: moment("2026-11-08T10:00:00.000Z"),
      decidedAt: moment("2026-11-10T12:00:00.000Z"),
      decidedById: people.managers.sales.id,
    },
  });

  return { cycle, reviews };
};

const printSummary = ({ people, activeCycle, closedCycle, reviews }) => {
  console.log("\nSeed complete. Every password is", SEED_PASSWORD);
  console.log("\nAccounts");
  console.table([
    { role: "HR", email: people.hr.email, id: people.hr.id },
    { role: "MANAGER", email: people.managers.engineering.email, id: people.managers.engineering.id },
    { role: "MANAGER", email: people.managers.sales.email, id: people.managers.sales.id },
    ...people.employees.map((employee) => ({ role: "EMPLOYEE", email: employee.email, id: employee.id })),
  ]);

  console.log("Cycles");
  console.table([
    { name: activeCycle.name, status: activeCycle.status, id: activeCycle.id },
    { name: closedCycle.name, status: closedCycle.status, id: closedCycle.id },
  ]);

  console.log("Q4 2026 reviews");
  console.table([
    { employee: "emp1", state: "NOT_STARTED", reviewId: reviews.emp1.id },
    { employee: "emp2", state: "SELF_DRAFT, 2 goals", reviewId: reviews.emp2.id },
    { employee: "emp3", state: "SELF_SUBMITTED", reviewId: reviews.emp3.id },
    { employee: "emp4", state: "COMPLETED", reviewId: reviews.emp4.id },
    { employee: "emp5", state: "SUBMITTED + PENDING reopen", reviewId: reviews.emp5.id },
    { employee: "emp6", state: "late (reopened, deadline passed)", reviewId: reviews.emp6.id },
  ]);
};

const main = async () => {
  await resetDatabase();

  const people = await createPeople();
  const criteria = await createCriteria();
  const closedCycle = await seedClosedCycle({ people, criteria });
  const { cycle: activeCycle, reviews } = await seedActiveCycle({ people, criteria });

  printSummary({ people, activeCycle, closedCycle, reviews });
};

try {
  await main();
} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
