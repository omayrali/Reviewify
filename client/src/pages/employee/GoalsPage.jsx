import { CalendarRange, Flag } from "lucide-react";
import { toast } from "sonner";

import ErrorState from "@/components/common/ErrorState";
import GoalStatusChip from "@/components/common/GoalStatusChip";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import { GOALS_MESSAGES, OUTCOME_OPTIONS, PAGE_TITLES, STATE_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listGoals, setEmployeeOutcome } from "@/services/goal.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { getErrorMessage, isNotFoundError } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";
import { getGoalProgress, isTargetDatePassed } from "@/utils/goal.util";

const loadGoals = async () => {
  const { reviewId } = await getCurrentSelfAssessment();

  return listGoals(reviewId);
};

const getOutcomeLabel = (outcome, emptyLabel) => {
  const option = OUTCOME_OPTIONS.find((item) => item.value === outcome);

  return option ? option.label : emptyLabel;
};

const SubGoalOutcome = ({ subGoal, isLocked, onChange }) => {
  if (isLocked) {
    return getOutcomeLabel(subGoal.employeeOutcome, GOALS_MESSAGES.NOT_MARKED);
  }

  return (
    <select
      value={subGoal.employeeOutcome ?? ""}
      onChange={(event) => onChange(event.target.value)}
      aria-label={GOALS_MESSAGES.OUTCOME_LABEL(subGoal.title)}
      className="h-9 rounded-band border border-input bg-card px-3 text-sm"
    >
      <option value="" disabled>
        {GOALS_MESSAGES.CHOOSE_OUTCOME}
      </option>
      {OUTCOME_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

const GoalCard = ({ goal, onOutcomeChange }) => {
  const isLocked = isTargetDatePassed(goal.targetDate);
  const { marked, total } = getGoalProgress(goal);

  return (
    <SectionCard title={goal.title} action={<GoalStatusChip status={goal.status} />}>
      {goal.description && <p className="text-sm text-muted-foreground">{goal.description}</p>}
      <p className="mt-2 text-sm text-foreground">
        {GOALS_MESSAGES.TARGET_DATE(formatShortDate(goal.targetDate))} · {GOALS_MESSAGES.PROGRESS(marked, total)}
      </p>
      {isLocked && <p className="mt-1 text-sm text-muted-foreground">{GOALS_MESSAGES.LOCKED}</p>}

      <table className="mt-5 w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="pb-3 font-medium">{GOALS_MESSAGES.SUB_GOAL}</th>
            <th className="pb-3 font-medium">{GOALS_MESSAGES.YOUR_OUTCOME}</th>
            <th className="pb-3 font-medium">{GOALS_MESSAGES.MANAGER_OUTCOME}</th>
          </tr>
        </thead>
        <tbody>
          {goal.subGoals.map((subGoal) => (
            <tr key={subGoal.id} className="border-t align-top">
              <td className="py-3 font-medium text-foreground">{subGoal.title}</td>
              <td className="py-3">
                <SubGoalOutcome
                  subGoal={subGoal}
                  isLocked={isLocked}
                  onChange={(outcome) => onOutcomeChange(goal.id, subGoal.id, outcome)}
                />
              </td>
              <td className="py-3">
                <p>{getOutcomeLabel(subGoal.managerOutcome, GOALS_MESSAGES.NOT_VERIFIED)}</p>
                {subGoal.managerComment && <p className="mt-1 text-muted-foreground">{subGoal.managerComment}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  );
};

const GoalsPage = () => {
  const { data: goals, error, isLoading, reload, setData } = useApiData(loadGoals);

  const handleOutcomeChange = async (goalId, subGoalId, outcome) => {
    try {
      const updatedGoal = await setEmployeeOutcome({ goalId, subGoalId, outcome });
      setData(goals.map((goal) => (goal.id === updatedGoal.id ? updatedGoal : goal)));
      toast.success(GOALS_MESSAGES.OUTCOME_SAVED);
    } catch (saveError) {
      toast.error(getErrorMessage(saveError));
    }
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      );
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          icon={CalendarRange}
          title={STATE_MESSAGES.NO_ACTIVE_REVIEW_TITLE}
          description={STATE_MESSAGES.NO_ACTIVE_REVIEW_TEXT}
        />
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (goals.length === 0) {
      return <StateMessage icon={Flag} title={GOALS_MESSAGES.EMPTY_TITLE} description={GOALS_MESSAGES.EMPTY_TEXT} />;
    }

    return (
      <div className="flex flex-col gap-6">
        {goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} onOutcomeChange={handleOutcomeChange} />
        ))}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.GOALS} description={GOALS_MESSAGES.DESCRIPTION} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default GoalsPage;
