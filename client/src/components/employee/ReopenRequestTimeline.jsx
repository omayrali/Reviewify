import { Inbox } from "lucide-react";

import StatusChip from "@/components/common/StatusChip";
import { REOPEN_PAGE_MESSAGES, REOPEN_STATUS, REOPEN_STATUS_CHIPS } from "@/constants";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/utils/date.util";

const DOT_COLORS = {
  [REOPEN_STATUS.PENDING]: "bg-chip-orange-text",
  [REOPEN_STATUS.APPROVED]: "bg-success",
  [REOPEN_STATUS.REJECTED]: "bg-destructive",
};

const getDecisionLine = (request) => {
  if (request.status === REOPEN_STATUS.APPROVED && request.newDeadline) {
    return REOPEN_PAGE_MESSAGES.APPROVED_UNTIL(formatShortDate(request.newDeadline));
  }

  if (request.decidedAt) {
    return REOPEN_PAGE_MESSAGES.DECIDED_ON(formatShortDate(request.decidedAt));
  }

  return null;
};

const ReopenRequestTimeline = ({ requests }) => {
  if (requests.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-card border border-dashed border-border bg-band/60 px-5 py-6 text-sm text-muted-foreground">
        <Inbox className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {REOPEN_PAGE_MESSAGES.HISTORY_EMPTY}
      </p>
    );
  }

  return (
    <ol className="relative flex flex-col gap-5 pl-7 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-border">
      {requests.map((request) => {
        const chip = REOPEN_STATUS_CHIPS[request.status];
        const decisionLine = getDecisionLine(request);

        return (
          <li key={request.id} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1.5 -left-7 size-[15px] rounded-full ring-4 ring-card",
                DOT_COLORS[request.status],
              )}
            />
            <div className="rounded-card border border-border/80 bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusChip tone={chip.tone} icon={chip.icon}>
                  {chip.label}
                </StatusChip>
                <span className="text-[13px] text-muted-foreground">
                  {REOPEN_PAGE_MESSAGES.REQUESTED_ON(formatShortDate(request.createdAt))}
                </span>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">“{request.reason}”</p>
              {decisionLine && <p className="mt-3 text-[13px] font-medium text-muted-foreground">{decisionLine}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default ReopenRequestTimeline;
