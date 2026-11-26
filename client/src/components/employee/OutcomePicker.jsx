import Spinner from "@/components/common/Spinner";
import { GOALS_MESSAGES, OUTCOME_OPTIONS } from "@/constants";
import { cn } from "@/lib/utils";

const SELECTED_TONES = {
  green: "border-success/40 bg-chip-green text-chip-green-text shadow-[0_4px_12px_-6px_var(--success)]",
  orange: "border-chip-orange-text/40 bg-chip-orange text-chip-orange-text shadow-[0_4px_12px_-6px_var(--chip-orange-text)]",
  red: "border-destructive/40 bg-chip-red text-chip-red-text shadow-[0_4px_12px_-6px_var(--destructive)]",
};

const OutcomePicker = ({ name, title, value, onChange, isSaving }) => {
  return (
    <fieldset disabled={isSaving} className="flex items-center gap-2">
      <legend className="sr-only">{GOALS_MESSAGES.OUTCOME_GROUP(title)}</legend>

      <div className="flex flex-wrap gap-1.5">
        {OUTCOME_OPTIONS.map(({ value: optionValue, label, tone, icon: Icon }) => {
          const isSelected = value === optionValue;
          const inputId = `${name}-${optionValue}`;

          return (
            <label
              key={optionValue}
              htmlFor={inputId}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-1.5 rounded-band border px-3 text-[13px] font-semibold transition-all",
                "has-focus-visible:ring-4 has-focus-visible:ring-primary/20",
                isSelected
                  ? SELECTED_TONES[tone]
                  : "border-input bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                isSaving && "cursor-wait opacity-70",
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={optionValue}
                checked={isSelected}
                onChange={() => onChange(optionValue)}
                className="sr-only"
              />
              <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
              {label}
            </label>
          );
        })}
      </div>

      {isSaving && (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
          <Spinner className="size-3.5 text-primary" />
          {GOALS_MESSAGES.SAVING}
        </span>
      )}
    </fieldset>
  );
};

export default OutcomePicker;
