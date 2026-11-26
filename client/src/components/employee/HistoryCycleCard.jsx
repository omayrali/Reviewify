import { CalendarRange, Quote } from "lucide-react";

import StatusChip from "@/components/common/StatusChip";
import { DASHBOARD_MESSAGES, HISTORY_MESSAGES, RATING_LABELS, REVIEW_STATUS_CHIPS, SCORE_VALUES } from "@/constants";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/utils/date.util";
import { isCurrentCycle } from "@/utils/history.util";

const MAX_SCORE = SCORE_VALUES.at(-1);

const OverallRating = ({ rating }) => {
  if (!rating) {
    return (
      <div>
        <p className="text-lg font-semibold text-muted-foreground">{HISTORY_MESSAGES.NOT_RATED_YET}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{HISTORY_MESSAGES.NOT_RATED_HINT}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-[40px] leading-none font-semibold tracking-tight tabular-nums">{rating}</span>
        <span className="text-lg text-muted-foreground">/ {MAX_SCORE}</span>
      </p>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {SCORE_VALUES.map((score) => (
          <span key={score} className={cn("h-1.5 w-7 rounded-full", score <= rating ? "bg-primary" : "bg-track")} />
        ))}
      </div>
      <p className="mt-2 text-sm font-medium text-foreground">{RATING_LABELS[rating]}</p>
    </div>
  );
};

const HistoryCycleCard = ({ review }) => {
  const chip = REVIEW_STATUS_CHIPS[review.status];
  const isCurrent = isCurrentCycle(review.cycle);

  return (
    <article
      className={cn(
        "grid gap-6 rounded-card border bg-card p-6 md:grid-cols-[minmax(0,1fr)_auto]",
        isCurrent ? "border-primary/30 ring-4 ring-primary/5" : "border-border/80",
      )}
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">{review.cycle.name}</h2>
          {isCurrent && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
              {HISTORY_MESSAGES.CURRENT_CYCLE}
            </span>
          )}
        </div>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarRange className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {DASHBOARD_MESSAGES.CYCLE_DATES(formatShortDate(review.cycle.startDate), formatShortDate(review.cycle.endDate))}
        </p>

        <div className="flex flex-wrap gap-2">
          <StatusChip tone={chip.tone} icon={chip.icon}>
            {chip.label}
          </StatusChip>
          {review.isLate && <StatusChip tone="red">{HISTORY_MESSAGES.LATE}</StatusChip>}
        </div>

        {review.managerComments && (
          <figure className="mt-1 rounded-band border-l-4 border-primary/40 bg-secondary/40 px-4 py-3">
            <figcaption className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Quote className="size-3.5" strokeWidth={2} aria-hidden="true" />
              {HISTORY_MESSAGES.MANAGER_COMMENTS}
            </figcaption>
            <blockquote className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">
              {review.managerComments}
            </blockquote>
          </figure>
        )}
      </div>

      <div className="flex flex-col justify-center border-t border-border/70 pt-5 md:w-64 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        <p className="mb-3 text-band font-semibold text-muted-foreground uppercase">{HISTORY_MESSAGES.OVERALL_RATING}</p>
        <OverallRating rating={review.overallRating} />
      </div>
    </article>
  );
};

export default HistoryCycleCard;
