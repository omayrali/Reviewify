import { FileSearch, Flag } from "lucide-react";
import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import GoalVerificationCard from "@/components/manager/GoalVerificationCard";
import { GOAL_VERIFICATION_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listGoals, setManagerOutcome } from "@/services/goal.service";
import { getReviewDetails } from "@/services/review-reporting.service";
import { getErrorMessage, isNotFoundError } from "@/utils/api.util";

const loadGoalVerification = async (reviewId) => {
  const [details, goals] = await Promise.all([getReviewDetails(reviewId), listGoals(reviewId)]);

  return { employee: details.employee, goals };
};

const countSubGoals = (goals) => {
  const subGoals = goals.flatMap((goal) => goal.subGoals);
  const verified = subGoals.filter((subGoal) => subGoal.managerOutcome).length;

  return { verified, total: subGoals.length };
};

const GoalVerificationSkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <Skeleton className="h-72 rounded-card" />
      <Skeleton className="h-72 rounded-card" />
    </div>
  );
};

const GoalVerificationPage = () => {
  const { reviewId } = useParams();
  const load = useCallback(() => loadGoalVerification(reviewId), [reviewId]);
  const { data, error, isLoading, reload, setData } = useApiData(load);
  const [savingSubGoalId, setSavingSubGoalId] = useState(null);

  const handleVerify = async ({ goalId, subGoalId, outcome, comment }) => {
    setSavingSubGoalId(subGoalId);

    try {
      const updatedGoal = await setManagerOutcome({ goalId, subGoalId, outcome, comment });
      const goals = data.goals.map((goal) => (goal.id === updatedGoal.id ? updatedGoal : goal));
      setData({ ...data, goals });
      toast.success(GOAL_VERIFICATION_MESSAGES.SAVED);
    } catch (saveError) {
      toast.error(getErrorMessage(saveError));
    } finally {
      setSavingSubGoalId(null);
    }
  };

  const renderBody = () => {
    if (isLoading) {
      return <GoalVerificationSkeleton />;
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          className="mt-8"
          icon={FileSearch}
          title={GOAL_VERIFICATION_MESSAGES.REVIEW_NOT_FOUND_TITLE}
          description={GOAL_VERIFICATION_MESSAGES.REVIEW_NOT_FOUND_TEXT}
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

    if (data.goals.length === 0) {
      return (
        <StateMessage
          className="mt-8"
          icon={Flag}
          title={GOAL_VERIFICATION_MESSAGES.EMPTY_TITLE}
          description={GOAL_VERIFICATION_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    return (
      <div className="mt-8 flex flex-col gap-6">
        {data.goals.map((goal, index) => (
          <div
            key={goal.id}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <GoalVerificationCard goal={goal} savingSubGoalId={savingSubGoalId} onVerify={handleVerify} />
          </div>
        ))}
      </div>
    );
  };

  const getDescription = () => {
    if (!data) {
      return undefined;
    }

    const { verified, total } = countSubGoals(data.goals);

    return GOAL_VERIFICATION_MESSAGES.DESCRIPTION(data.employee.fullName, verified, total);
  };

  return (
    <div>
      <PageHeader title={GOAL_VERIFICATION_MESSAGES.TITLE} description={getDescription()} />
      {renderBody()}
    </div>
  );
};

export default GoalVerificationPage;