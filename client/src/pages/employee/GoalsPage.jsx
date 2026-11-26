import { CalendarRange, Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import GoalCard from "@/components/employee/GoalCard";
import GoalsSummary from "@/components/employee/GoalsSummary";
import { GOALS_MESSAGES, PAGE_TITLES, STATE_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listGoals, setEmployeeOutcome } from "@/services/goal.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { getErrorMessage, isNotFoundError } from "@/utils/api.util";

const loadGoals = async () => {
  const { reviewId } = await getCurrentSelfAssessment();

  return listGoals(reviewId);
};

const GoalsSkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
      </div>
      <Skeleton className="h-64 rounded-card" />
      <Skeleton className="h-64 rounded-card" />
    </div>
  );
};

const GoalsPage = () => {
  const { data: goals, error, isLoading, reload, setData } = useApiData(loadGoals);
  const [savingSubGoalId, setSavingSubGoalId] = useState(null);

  const handleOutcomeChange = async (goalId, subGoalId, outcome) => {
    setSavingSubGoalId(subGoalId);

    try {
      const updatedGoal = await setEmployeeOutcome({ goalId, subGoalId, outcome });
      setData(goals.map((goal) => (goal.id === updatedGoal.id ? updatedGoal : goal)));
      toast.success(GOALS_MESSAGES.OUTCOME_SAVED);
    } catch (saveError) {
      toast.error(getErrorMessage(saveError));
    } finally {
      setSavingSubGoalId(null);
    }
  };

  const renderBody = () => {
    if (isLoading) {
      return <GoalsSkeleton />;
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          className="mt-8"
          icon={CalendarRange}
          title={STATE_MESSAGES.NO_ACTIVE_REVIEW_TITLE}
          description={STATE_MESSAGES.NO_ACTIVE_REVIEW_TEXT}
        />
      );
    }

    if (error) {
      return (
        <div className="mt-8">
          <ErrorState error={error} onRetry={reload} />
        </div>
      );
    }

    if (goals.length === 0) {
      return (
        <StateMessage
          className="mt-8"
          icon={Flag}
          title={GOALS_MESSAGES.EMPTY_TITLE}
          description={GOALS_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    return (
      <div className="mt-8 flex flex-col gap-6">
        <GoalsSummary goals={goals} />
        {goals.map((goal, index) => (
          <div
            key={goal.id}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <GoalCard goal={goal} savingSubGoalId={savingSubGoalId} onOutcomeChange={handleOutcomeChange} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.GOALS} description={GOALS_MESSAGES.DESCRIPTION} />
      {renderBody()}
    </div>
  );
};

export default GoalsPage;
