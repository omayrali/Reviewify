import { RATING_LABELS, SCORE_VALUES, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";

const RatingScale = ({ name, label, value, onChange, disabled, hasError }) => {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-5">
      <legend className="sr-only">{label}</legend>

      <div className="flex gap-1.5" role="presentation">
        {SCORE_VALUES.map((score) => {
          const isSelected = value === score;
          const inputId = `${name}-${score}`;

          return (
            <label
              key={score}
              htmlFor={inputId}
              className={cn(
                "relative flex size-10 cursor-pointer items-center justify-center rounded-band border text-sm font-semibold tabular-nums transition-all",
                "has-focus-visible:ring-4 has-focus-visible:ring-primary/20",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-[0_6px_14px_-6px_var(--primary)]"
                  : "border-input bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground",
                hasError && !value && "border-destructive/50",
                disabled && "cursor-default hover:border-input hover:text-muted-foreground",
                disabled && isSelected && "hover:border-primary hover:text-primary-foreground",
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={score}
                checked={isSelected}
                onChange={() => onChange(score)}
                className="sr-only"
                aria-label={`${score}: ${RATING_LABELS[score]}`}
              />
              {score}
            </label>
          );
        })}
      </div>

      <span
        aria-live="polite"
        className={cn("w-40 text-sm", value ? "font-medium text-foreground" : "text-muted-foreground")}
      >
        {value ? RATING_LABELS[value] : SELF_ASSESSMENT_MESSAGES.NOT_RATED}
      </span>
    </fieldset>
  );
};

export default RatingScale;
