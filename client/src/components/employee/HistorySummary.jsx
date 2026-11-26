import { CircleCheck, Layers, Star, TrendingUp } from "lucide-react";

import { HISTORY_MESSAGES, SCORE_VALUES } from "@/constants";
import { getHistorySummary } from "@/utils/history.util";

import RatingTrend from "./RatingTrend";

const MAX_SCORE = SCORE_VALUES.at(-1);

const Tile = ({ icon: Icon, label, children }) => {
  return (
    <div className="flex items-center gap-4 rounded-card border border-border/80 bg-card px-5 py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-band bg-secondary text-primary">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="text-2xl leading-none font-semibold tracking-tight tabular-nums">{children}</div>
        <p className="mt-1 text-[13px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
};

const HistorySummary = ({ reviews }) => {
  const { reviewCount, completedCount, averageRating, ratings } = getHistorySummary(reviews);
  const averageText = averageRating ? HISTORY_MESSAGES.OUT_OF(averageRating.toFixed(1), MAX_SCORE) : HISTORY_MESSAGES.NO_RATING_YET;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tile icon={Layers} label={HISTORY_MESSAGES.SUMMARY_REVIEWS}>
        {reviewCount}
      </Tile>
      <Tile icon={CircleCheck} label={HISTORY_MESSAGES.SUMMARY_COMPLETED}>
        {completedCount}
      </Tile>
      <Tile icon={Star} label={HISTORY_MESSAGES.SUMMARY_AVERAGE}>
        {averageText}
      </Tile>
      <div className="flex items-center gap-4 rounded-card border border-border/80 bg-card px-5 py-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-band bg-secondary text-primary">
          <TrendingUp className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <RatingTrend ratings={ratings} />
          <p className="mt-1 text-[13px] text-muted-foreground">{HISTORY_MESSAGES.SUMMARY_TREND}</p>
        </div>
      </div>
    </div>
  );
};

export default HistorySummary;
