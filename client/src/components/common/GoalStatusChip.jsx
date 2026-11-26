import { GOAL_STATUS_CHIPS } from "@/constants";

import StatusChip from "./StatusChip";

const GoalStatusChip = ({ status }) => {
  const chip = GOAL_STATUS_CHIPS[status];

  return (
    <StatusChip tone={chip.tone} icon={chip.icon}>
      {chip.label}
    </StatusChip>
  );
};

export default GoalStatusChip;
