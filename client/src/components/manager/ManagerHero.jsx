import { MANAGER_DASHBOARD_MESSAGES } from "@/constants";

const formatDate = (value) => {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
};

const ManagerHero = ({ greeting, cycle, pendingCount, lateCount }) => {
  const summary =
    pendingCount === 0
      ? MANAGER_DASHBOARD_MESSAGES.NOTHING_PENDING
      : MANAGER_DASHBOARD_MESSAGES.PENDING_COUNT(pendingCount);

  return (
    <section className="rounded-card border border-border bg-card p-6 sm:p-8">
      <p className="text-sm text-muted-foreground">{cycle.name}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{greeting}</h1>

      <p className="mt-5 text-base">{summary}</p>
      {lateCount > 0 && (
        <p className="mt-1 text-sm font-medium text-red-600 dark:text-red-400">
          {MANAGER_DASHBOARD_MESSAGES.LATE_COUNT(lateCount)}
        </p>
      )}
      <p className="mt-1 text-sm text-muted-foreground">
        {MANAGER_DASHBOARD_MESSAGES.DUE_DATE(formatDate(cycle.managerReviewDeadline))}
      </p>
    </section>
  );
};

export default ManagerHero;