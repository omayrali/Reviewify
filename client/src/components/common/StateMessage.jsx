import { cn } from "@/lib/utils";

const StateMessage = ({ icon: Icon, title, description, action, tone = "neutral", className }) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-card border border-dashed px-6 py-14 text-center",
        tone === "error" ? "border-destructive/25 bg-destructive/[0.02]" : "border-border bg-band/60",
        className,
      )}
    >
      {Icon && (
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-[14px]",
            tone === "error" ? "bg-chip-red text-destructive" : "bg-secondary text-primary",
          )}
        >
          <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <p className="mt-4 text-base font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default StateMessage;
