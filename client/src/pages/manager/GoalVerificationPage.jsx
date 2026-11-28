import { FileSearch, Flag, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import GoalFormDialog from "@/components/manager/GoalFormDialog";
import GoalVerificationCard from "@/components/manager/GoalVerificationCard";
import SubGoalFormDialog from "@/components/manager/SubGoalFormDialog";
import { Button } from "@/components/ui/button";
import { GOAL_VERIFICATION_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { deleteGoal, deleteSubGoal, listGoals, setManagerOutcome } from "@/services/goal.service";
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
  const [isGoalFormOpen, setIsGoalFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [subGoalForm, setSubGoalForm] = useState(null);
  const [deletingGoal, setDeletingGoal] = useState(null);
  const [deletingSubGoal, setDeletingSubGoal] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const replaceGoal = (updatedGoal) => {
    const goals = data.goals.map((goal) => (goal.id === updatedGoal.id ? updatedGoal : goal));
    setData({ ...data, goals });
  };

  const openNewGoal = () => {
    setEditingGoal(null);
    setIsGoalFormOpen(true);
  };

  const openEditGoal = (goal) => {
    setEditingGoal(goal);
    setIsGoalFormOpen(true);
  };

  const closeGoalForm = () => {
    setIsGoalFormOpen(false);
    setEditingGoal(null);
  };

  const handleGoalSaved = (savedGoal) => {
    if (editingGoal) {
      replaceGoal(savedGoal);
    } else {
      setData({ ...data, goals: [...data.goals, savedGoal] });
    }
    closeGoalForm();
  };

  const handleSubGoalSaved = (updatedGoal) => {
    replaceGoal(updatedGoal);
    setSubGoalForm(null);
  };

  const handleDeleteGoal = async () => {
    setIsDeleting(true);

    try {
      await deleteGoal(deletingGoal.id);
      setData({ ...data, goals: data.goals.filter((goal) => goal.id !== deletingGoal.id) });
      toast.success(GOAL_VERIFICATION_MESSAGES.GOAL_DELETED);
      setDeletingGoal(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteSubGoal = async () => {
    setIsDeleting(true);

    try {
      const updatedGoal = await deleteSubGoal(deletingSubGoal.goal.id, deletingSubGoal.subGoal.id);
      replaceGoal(updatedGoal);
      toast.success(GOAL_VERIFICATION_MESSAGES.SUB_GOAL_DELETED);
      setDeletingSubGoal(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setIsDeleting(false);
    }
  };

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

  const newGoalButton = (
    <Button onClick={openNewGoal} className="h-10 rounded-band">
      <Plus aria-hidden="true" />
      {GOAL_VERIFICATION_MESSAGES.NEW_GOAL}
    </Button>
  );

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
          title={GOAL_VERIFICATION_MESSAGES.NO_GOALS_TITLE}
          description={GOAL_VERIFICATION_MESSAGES.NO_GOALS_TEXT}
          action={newGoalButton}
        />
      );
    }

    return (
      <div className="mt-8 flex flex-col gap-6">
        {data.goals.map((goal) => (
          <GoalVerificationCard
            key={goal.id}
            goal={goal}
            savingSubGoalId={savingSubGoalId}
            onVerify={handleVerify}
            onEdit={openEditGoal}
            onDelete={setDeletingGoal}
            onAddSubGoal={(selectedGoal) => setSubGoalForm({ goal: selectedGoal, subGoal: null })}
            onRenameSubGoal={(selectedGoal, subGoal) => setSubGoalForm({ goal: selectedGoal, subGoal })}
            onDeleteSubGoal={(selectedGoal, subGoal) => setDeletingSubGoal({ goal: selectedGoal, subGoal })}
          />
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
      <PageHeader
        title={GOAL_VERIFICATION_MESSAGES.PAGE_TITLE}
        description={getDescription()}
        actions={data && data.goals.length > 0 && newGoalButton}
      />
      {renderBody()}

      {isGoalFormOpen && (
        <GoalFormDialog reviewId={reviewId} goal={editingGoal} onClose={closeGoalForm} onSaved={handleGoalSaved} />
      )}

      {subGoalForm && (
        <SubGoalFormDialog
          goalId={subGoalForm.goal.id}
          subGoal={subGoalForm.subGoal}
          onClose={() => setSubGoalForm(null)}
          onSaved={handleSubGoalSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingGoal)}
        onOpenChange={() => setDeletingGoal(null)}
        icon={Trash2}
        tone="red"
        title={GOAL_VERIFICATION_MESSAGES.DELETE_GOAL_TITLE}
        description={deletingGoal ? GOAL_VERIFICATION_MESSAGES.DELETE_GOAL_TEXT(deletingGoal.title) : ""}
        confirmLabel={GOAL_VERIFICATION_MESSAGES.DELETE}
        busyLabel={GOAL_VERIFICATION_MESSAGES.DELETING}
        cancelLabel={GOAL_VERIFICATION_MESSAGES.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleDeleteGoal}
      />

      <ConfirmDialog
        open={Boolean(deletingSubGoal)}
        onOpenChange={() => setDeletingSubGoal(null)}
        icon={Trash2}
        tone="red"
        title={GOAL_VERIFICATION_MESSAGES.DELETE_SUB_GOAL_TITLE}
        description={deletingSubGoal ? GOAL_VERIFICATION_MESSAGES.DELETE_SUB_GOAL_TEXT(deletingSubGoal.subGoal.title) : ""}
        confirmLabel={GOAL_VERIFICATION_MESSAGES.DELETE}
        busyLabel={GOAL_VERIFICATION_MESSAGES.DELETING}
        cancelLabel={GOAL_VERIFICATION_MESSAGES.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleDeleteSubGoal}
      />
    </div>
  );
};

export default GoalVerificationPage;