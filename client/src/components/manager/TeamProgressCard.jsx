import { MANAGER_DASHBOARD_MESSAGES, MANAGER_MESSAGES, REVIEW_STATUS } from "@/constants";

const SEGMENTS = [
  { key: "completed", status: REVIEW_STATUS.COMPLETED, color: "bg-emerald-500" },
  { key: "selfSubmitted", status: REVIEW_STATUS.SELF_SUBMITTED, color: "bg-sky-500" },
  { key: "selfDraft", status: REVIEW_STATUS.SELF_DRAFT, color: "bg-amber-400" },
  { key: "notStarted", status: REVIEW_STATUS.NOT_STARTED, color: "bg-slate-300 dark:bg-slate-600" },
];

const getPercent = (count, total) => {
  return `${(count / total) * 100}%`;
};

const TeamProgressCard = ({ team }) => {
  const hasReviews = team && team.total > 0;

  return (
    <section className="h-full rounded-card border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{MANAGER_DASHBOARD_MESSAGES.TEAM_TITLE}</h2>

      {!hasReviews ? (
        <p className="mt-4 text-sm text-muted-foreground">{MANAGER_DASHBOARD_MESSAGES.TEAM_EMPTY}</p>
      ) : (
        <>
          <div
            role="img"
            aria-label={MANAGER_DASHBOARD_MESSAGES.TEAM_BAR_LABEL(team.completed, team.total)}
            className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted"
          >
            {SEGMENTS.map(({ key, color }) => (
              <div key={key} className={color} style={{ width: getPercent(team[key], team.total) }} />
            ))}
          </div>

          <ul className="mt-5 flex flex-col gap-3">
            {SEGMENTS.map(({ key, status, color }) => (
              <li key={key} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${color}`} aria-hidden="true" />
                  {MANAGER_MESSAGES.STATUS_LABELS[status]}
                </span>
                <span className="font-medium tabular-nums">{team[key]}</span>
              </li>
            ))}
          </ul>

          {team.late > 0 && (
            <p className="mt-5 border-t border-border pt-4 text-sm font-medium text-red-600 dark:text-red-400">
              {MANAGER_DASHBOARD_MESSAGES.LATE_COUNT(team.late)}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default TeamProgressCard;