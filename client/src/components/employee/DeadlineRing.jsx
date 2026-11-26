import { cn } from "@/lib/utils";

const SIZE = 132;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const DeadlineRing = ({ remainingShare, value, caption, tone = "indigo" }) => {
  const visibleShare = Math.min(Math.max(remainingShare, 0), 1);
  const dashOffset = CIRCUMFERENCE * (1 - visibleShare);

  return (
    <div className="relative size-[132px] shrink-0">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden="true">
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="var(--track)" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={tone === "red" ? "var(--destructive)" : tone === "green" ? "var(--success)" : "var(--primary)"}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={cn(
            "text-[34px] leading-none font-semibold tracking-tight tabular-nums",
            tone === "red" ? "text-destructive" : "text-foreground",
          )}
        >
          {value}
        </span>
        <span className="mt-1 max-w-[84px] text-xs leading-tight text-muted-foreground">{caption}</span>
      </div>
    </div>
  );
};

export default DeadlineRing;
