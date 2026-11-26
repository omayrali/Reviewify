import { LOGIN_CYCLE_STAGES, LOGO_PATHS } from "@/constants";

const CENTER_X = 260;
const CENTER_Y = 190;
const RING_RADIUS = 118;
const LABEL_RADIUS = 146;
const STAGE_GAP_DEGREES = 7;
const DRAW_DELAY_SECONDS = 0.35;

const STAGE_COLORS = ["var(--cycle-1)", "var(--cycle-2)", "var(--cycle-3)", "var(--cycle-4)"];

const toPoint = (angleDegrees, radius) => {
  const angleRadians = ((angleDegrees - 90) * Math.PI) / 180;

  return {
    x: CENTER_X + radius * Math.cos(angleRadians),
    y: CENTER_Y + radius * Math.sin(angleRadians),
  };
};

const getArcPath = (startDegrees, endDegrees) => {
  const start = toPoint(startDegrees, RING_RADIUS);
  const end = toPoint(endDegrees, RING_RADIUS);

  return `M ${start.x} ${start.y} A ${RING_RADIUS} ${RING_RADIUS} 0 0 1 ${end.x} ${end.y}`;
};

const buildStages = () => {
  const sweep = 360 / LOGIN_CYCLE_STAGES.length;

  return LOGIN_CYCLE_STAGES.map((label, index) => {
    const startAngle = index * sweep + STAGE_GAP_DEGREES / 2;
    const endAngle = (index + 1) * sweep - STAGE_GAP_DEGREES / 2;
    const middleAngle = (startAngle + endAngle) / 2;
    const labelPoint = toPoint(middleAngle, LABEL_RADIUS);

    return {
      label,
      color: STAGE_COLORS[index],
      path: getArcPath(startAngle, endAngle),
      node: toPoint(endAngle, RING_RADIUS),
      labelPoint,
      labelAnchor: labelPoint.x > CENTER_X ? "start" : "end",
      delay: `${0.3 + index * DRAW_DELAY_SECONDS}s`,
    };
  });
};

const STAGES = buildStages();

const ReviewCycleRing = () => {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div
        aria-hidden="true"
        className="absolute inset-x-16 top-10 bottom-16 rounded-full bg-primary/25 blur-3xl"
      />

      <svg viewBox="0 0 520 380" className="relative w-full" aria-hidden="true">
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={RING_RADIUS}
          fill="none"
          stroke="rgb(255 255 255 / 0.06)"
          strokeWidth="18"
        />

        {STAGES.map((stage) => (
          <path
            key={stage.label}
            d={stage.path}
            pathLength="100"
            strokeDasharray="100"
            fill="none"
            stroke={stage.color}
            strokeWidth="10"
            strokeLinecap="round"
            className="animate-draw"
            style={{ animationDelay: stage.delay }}
          />
        ))}

        {STAGES.map((stage) => (
          <g
            key={`${stage.label}-node`}
            className="animate-in fill-mode-both fade-in zoom-in-50 animation-duration-500"
            style={{ animationDelay: stage.delay, transformOrigin: `${stage.node.x}px ${stage.node.y}px` }}
          >
            <circle cx={stage.node.x} cy={stage.node.y} r="9" fill="var(--nav)" />
            <circle cx={stage.node.x} cy={stage.node.y} r="4.5" fill={stage.color} />
          </g>
        ))}

        {STAGES.map((stage) => (
          <text
            key={`${stage.label}-label`}
            x={stage.labelPoint.x}
            y={stage.labelPoint.y}
            textAnchor={stage.labelAnchor}
            dominantBaseline="middle"
            className="animate-in fill-mode-both fade-in animation-duration-700"
            style={{ animationDelay: stage.delay }}
            fill="var(--nav-text)"
            fontSize="12.5"
            fontWeight="500"
            letterSpacing="0.06em"
          >
            {stage.label.toUpperCase()}
          </text>
        ))}
      </svg>

      <div className="absolute top-[50%] left-1/2 flex size-24 -translate-x-1/2 -translate-y-[50%] items-center justify-center rounded-[26px] bg-white/[0.04] ring-1 ring-white/10">
        <img src={LOGO_PATHS.ICON} alt="" className="size-14 rounded-[16px] shadow-lg shadow-primary/30" />
      </div>
    </div>
  );
};

export default ReviewCycleRing;
