import { cn } from "@/lib/utils";

const TONES = {
  indigo: { box: "border-primary/15 bg-secondary/70", icon: "bg-primary" },
  orange: { box: "border-chip-orange-text/20 bg-chip-orange/70", icon: "bg-chip-orange-text" },
};

const ReopenNotice = ({ tone, icon: Icon, title, children, action }) => {
  const colors = TONES[tone];

  return (
    <div role="status" className={cn("flex flex-col gap-4 rounded-card border p-5 sm:flex-row sm:items-start", colors.box)}>
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-band text-white", colors.icon)}>
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="font-semibold text-foreground">{title}</p>
        <div className="mt-1 text-sm text-muted-foreground">{children}</div>
      </div>
      {action && <div className="sm:self-center">{action}</div>}
    </div>
  );
};

export default ReopenNotice;
