import { Check } from "lucide-react";

import { REVIEW_STAGES } from "@/constants";
import { cn } from "@/lib/utils";

const STAGE_COLORS = ["bg-cycle-1", "bg-cycle-2", "bg-cycle-3", "bg-cycle-4"];

const ReviewStageTracker = ({ currentIndex }) => {
  return (
    <ol className="grid grid-cols-4 gap-2">
      {REVIEW_STAGES.map((stage, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li key={stage} aria-current={isCurrent ? "step" : undefined} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  isDone && cn(STAGE_COLORS[index], "text-white"),
                  isCurrent && "bg-primary text-primary-foreground ring-4 ring-primary/15",
                  !isDone && !isCurrent && "bg-track text-muted-foreground",
                )}
              >
                {isDone ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
              </span>
              {index < REVIEW_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn("h-1 flex-1 rounded-full", isDone ? STAGE_COLORS[index] : "bg-track")}
                />
              )}
            </div>
            <span
              className={cn(
                "text-[13px] leading-tight",
                isCurrent ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {stage}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default ReviewStageTracker;
