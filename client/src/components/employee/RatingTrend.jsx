import { HISTORY_MESSAGES, SCORE_VALUES } from "@/constants";

const WIDTH = 160;
const HEIGHT = 44;
const PADDING = 5;
const MIN_SCORE = SCORE_VALUES.at(0);
const MAX_SCORE = SCORE_VALUES.at(-1);

const toPoint = (rating, index, count) => {
  const x = count === 1 ? WIDTH / 2 : PADDING + (index * (WIDTH - PADDING * 2)) / (count - 1);
  const y = HEIGHT - PADDING - ((rating - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * (HEIGHT - PADDING * 2);

  return { x, y };
};

const RatingTrend = ({ ratings }) => {
  if (ratings.length === 0) {
    return <p className="text-[13px] text-muted-foreground">{HISTORY_MESSAGES.TREND_EMPTY}</p>;
  }

  const points = ratings.map((rating, index) => toPoint(rating, index, ratings.length));
  const path = points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  const last = points.at(-1);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-11 w-40"
      role="img"
      aria-label={HISTORY_MESSAGES.TREND_LABEL(ratings)}
    >
      <line x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} stroke="var(--track)" strokeDasharray="3 4" />
      {points.length > 1 && (
        <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {points.map(({ x, y }, index) => (
        <circle key={index} cx={x} cy={y} r={index === points.length - 1 ? 4.5 : 3} fill="var(--primary)" />
      ))}
      <circle cx={last.x} cy={last.y} r="8" fill="var(--primary)" opacity="0.15" />
    </svg>
  );
};

export default RatingTrend;
