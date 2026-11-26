import { CircleAlert } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const FormField = ({ id, label, error, icon: Icon, trailing, className, ...inputProps }) => {
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex min-h-5 items-center justify-between gap-3">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </Label>

        {hasError && (
          <p
            id={errorId}
            className="flex items-center gap-1 text-[13px] font-medium text-destructive animate-in fade-in slide-in-from-right-1 animation-duration-200"
          >
            <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            {error}
          </p>
        )}
      </div>

      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 transition-colors",
              hasError ? "text-destructive" : "text-muted-foreground",
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}

        <Input
          id={id}
          className={cn(
            "h-12 rounded-band border-input bg-card px-3.5 text-[15px] shadow-none transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground/70",
            "hover:border-primary/40 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10",
            "aria-invalid:border-destructive/60 aria-invalid:bg-destructive/[0.025] aria-invalid:ring-0",
            "aria-invalid:hover:border-destructive/80 aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-4 aria-invalid:focus-visible:ring-destructive/10",
            Icon && "pl-11",
            trailing && "pr-12",
          )}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          {...inputProps}
        />

        {trailing && <div className="absolute top-1/2 right-1.5 -translate-y-1/2">{trailing}</div>}
      </div>
    </div>
  );
};

export default FormField;
