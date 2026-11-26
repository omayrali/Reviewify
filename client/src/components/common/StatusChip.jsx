import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  green: "bg-chip-green text-chip-green-text",
  red: "bg-chip-red text-chip-red-text",
  orange: "bg-chip-orange text-chip-orange-text",
  neutral: "bg-chip-neutral text-chip-neutral-text",
  indigo: "bg-secondary text-primary",
};

const StatusChip = ({ tone = "neutral", icon: Icon, children, className }) => {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-chip px-2 text-xs font-semibold whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {Icon && <Icon className="size-3.5" strokeWidth={2.25} aria-hidden="true" />}
      {children}
    </span>
  );
};

export default StatusChip;
