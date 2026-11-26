import { RATING_LABELS, SCORE_VALUES, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";

const MAX_SCORE = SCORE_VALUES.at(-1);

const ReadOnlyRating = ({ value }) => {
  if (!value) {
    return <span className="w-40 text-sm text-muted-foreground">{SELF_ASSESSMENT_MESSAGES.NOT_RATED}</span>;
  }

  return (
    <div className="flex items-center gap-4">
      <div aria-hidden="true" className="flex gap-1">
        {SCORE_VALUES.map((score) => (
          <span
            key={score}
            className={cn("h-2 w-6 rounded-full", score <= value ? "bg-primary" : "bg-track")}
          />
        ))}
      </div>
      <span className="w-12 text-sm font-semibold text-foreground tabular-nums">
        {SELF_ASSESSMENT_MESSAGES.SCORE_OUT_OF(value, MAX_SCORE)}
      </span>
      <span className="w-40 text-sm text-muted-foreground">{RATING_LABELS[value]}</span>
    </div>
  );
};

export default ReadOnlyRating;
