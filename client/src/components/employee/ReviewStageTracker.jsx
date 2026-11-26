import { Check } from "lucide-react";

import { REVIEW_STAGES } from "@/constants";
import { cn } from "@/lib/utils";

const STAGE_COLORS = ["bg-cycle-1", "bg-cycle-2", "bg-cycle-3", "bg-cycle-4"];

const ReviewStageTracker = ({ currentIndex, onDark = false }) => {
  return (
    <ol className="grid grid-cols-4 gap-2">
      {REVIEW_STAGES.map((stage, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isUpcoming = !isDone && !isCurrent;

        return (
          <li key={stage} aria-current={isCurrent ? "step" : undefined} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  isDone && cn(STAGE_COLORS[index], "text-white"),
                  isCurrent && "bg-primary text-primary-foreground ring-4",
                  isCurrent && (onDark ? "ring-primary/35" : "ring-primary/15"),
                  isUpcoming && (onDark ? "bg-white/[0.08] text-nav-text" : "bg-track text-muted-foreground"),
                )}
              >
                {isCurrent && (
                  <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
                )}
                {isDone ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
              </span>
              {index < REVIEW_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    isDone ? STAGE_COLORS[index] : onDark ? "bg-white/[0.08]" : "bg-track",
                  )}
                />
              )}
            </div>
            <span
              className={cn(
                "text-[13px] leading-tight",
                isCurrent && (onDark ? "font-semibold text-white" : "font-semibold text-foreground"),
                !isCurrent && (onDark ? "text-nav-text/80" : "text-muted-foreground"),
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
