import { BadgeCheck, Flag, ListChecks } from "lucide-react";

import { GOALS_MESSAGES } from "@/constants";
import { getGoalsSummary } from "@/utils/goal.util";

const SummaryTile = ({ icon: Icon, label, value }) => {
  return (
    <div className="flex items-center gap-4 rounded-card border border-border/80 bg-card px-5 py-4">
      <span className="flex size-10 items-center justify-center rounded-band bg-secondary text-primary">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl leading-none font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
};

const GoalsSummary = ({ goals }) => {
  const { goalCount, subGoalCount, markedCount, verifiedCount } = getGoalsSummary(goals);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SummaryTile icon={Flag} label={GOALS_MESSAGES.SUMMARY_GOALS} value={goalCount} />
      <SummaryTile
        icon={ListChecks}
        label={GOALS_MESSAGES.SUMMARY_MARKED}
        value={GOALS_MESSAGES.OUT_OF(markedCount, subGoalCount)}
      />
      <SummaryTile
        icon={BadgeCheck}
        label={GOALS_MESSAGES.SUMMARY_VERIFIED}
        value={GOALS_MESSAGES.OUT_OF(verifiedCount, subGoalCount)}
      />
    </div>
  );
};

export default GoalsSummary;
