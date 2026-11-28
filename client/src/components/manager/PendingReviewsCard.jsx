import { Link } from "react-router-dom";

import { MANAGER_DASHBOARD_MESSAGES, MANAGER_MESSAGES, managerReviewPath, ROUTES } from "@/constants";
import { formatShortDate } from "@/utils/date.util";

const PREVIEW_LIMIT = 5;

const getSelfAssessmentText = (selfSubmittedAt) => {
  if (!selfSubmittedAt) {
    return MANAGER_DASHBOARD_MESSAGES.SELF_NOT_SUBMITTED;
  }

  return MANAGER_DASHBOARD_MESSAGES.SELF_SUBMITTED_ON(formatShortDate(selfSubmittedAt));
};

const PendingReviewRow = ({ item }) => {
  const { reviewId, employee, status, isLate, selfSubmittedAt, goalsSummary } = item;

  return (
    <li>
      <Link
        to={managerReviewPath(reviewId)}
        className="flex flex-col gap-1 rounded-lg px-3 py-3 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="font-medium">{employee.fullName}</span>
          {isLate && (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
              {MANAGER_MESSAGES.LATE}
            </span>
          )}
        </span>
        <span className="text-sm text-muted-foreground">
          {employee.department.name}. {MANAGER_MESSAGES.STATUS_LABELS[status]}.
        </span>
        <span className="text-sm text-muted-foreground">
          {getSelfAssessmentText(selfSubmittedAt)}.{" "}
          {MANAGER_MESSAGES.GOALS_ACHIEVED(goalsSummary.achieved, goalsSummary.total)}.
        </span>
      </Link>
    </li>
  );
};

const PendingReviewsCard = ({ items }) => {
  const visibleItems = items.slice(0, PREVIEW_LIMIT);
  const hiddenCount = items.length - visibleItems.length;

  return (
    <section className="h-full rounded-card border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{MANAGER_DASHBOARD_MESSAGES.PENDING_TITLE}</h2>
        <Link to={ROUTES.MANAGER_REVIEWS} className="text-sm font-medium text-primary hover:underline">
          {MANAGER_MESSAGES.VIEW_ALL}
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{MANAGER_MESSAGES.ALL_REVIEWED}</p>
      ) : (
        <>
          <ul className="-mx-3 mt-3 flex flex-col">
            {visibleItems.map((item) => (
              <PendingReviewRow key={item.reviewId} item={item} />
            ))}
          </ul>
          {hiddenCount > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              {MANAGER_DASHBOARD_MESSAGES.MORE_PENDING(hiddenCount)}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default PendingReviewsCard;
