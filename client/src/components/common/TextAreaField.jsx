import { CircleAlert } from "lucide-react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const TextAreaField = ({ id, label, hint, error, maxLength, value, counterText, className, ...textareaProps }) => {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const isNearLimit = maxLength && value.length > maxLength * 0.9;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-[15px] font-semibold text-foreground">
          {label}
        </Label>
        {error && (
          <p id={errorId} className="flex items-center gap-1 text-[13px] font-medium text-destructive">
            <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
      {hint && (
        <p id={hintId} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}

      <div className="relative">
        <textarea
          id={id}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={cn(hint && hintId, error && errorId) || undefined}
          className={cn(
            "block min-h-40 w-full resize-y rounded-band border border-input bg-card px-4 pt-3 pb-8 text-[15px] leading-relaxed text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70",
            "hover:border-primary/40 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10",
            "aria-invalid:border-destructive/60 aria-invalid:focus-visible:ring-destructive/10",
            "disabled:cursor-default disabled:border-transparent disabled:bg-band disabled:text-foreground",
          )}
          {...textareaProps}
        />
        {counterText && (
          <span
            className={cn(
              "pointer-events-none absolute right-3 bottom-2.5 text-xs tabular-nums",
              isNearLimit ? "font-medium text-chip-orange-text" : "text-muted-foreground",
            )}
          >
            {counterText}
          </span>
        )}
      </div>
    </div>
  );
};

export default TextAreaField;
