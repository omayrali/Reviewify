import { useFormik } from "formik";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import FormField from "@/components/common/FormField";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  GOAL_DESCRIPTION_MAX_LENGTH,
  GOAL_TITLE_MAX_LENGTH,
  GOAL_VERIFICATION_MESSAGES,
  MANAGER_MESSAGES,
} from "@/constants";
import { createGoalSchema, goalSchema } from "@/schemas/goal.schema";
import { createGoal, updateGoal } from "@/services/goal.service";
import { getErrorMessage } from "@/utils/api.util";

const EMPTY_FORM = {
  title: "",
  description: "",
  targetDate: "",
  subGoals: [""],
};

const toFormValues = (goal) => {
  return {
    title: goal.title,
    description: goal.description ?? "",
    targetDate: goal.targetDate.slice(0, 10),
  };
};

const buildCreateData = (reviewId, values) => {
  const data = {
    reviewId,
    title: values.title.trim(),
    targetDate: values.targetDate,
    subGoals: values.subGoals.map((title) => ({ title: title.trim() })),
  };

  if (values.description.trim()) {
    data.description = values.description.trim();
  }

  return data;
};

const buildUpdateData = (values) => {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    targetDate: values.targetDate,
  };
};

const SubGoalInputs = ({ formik }) => {
  const subGoals = formik.values.subGoals;

  const getError = (index) => {
    const touched = formik.touched.subGoals && formik.touched.subGoals[index];
    const error = formik.errors.subGoals && formik.errors.subGoals[index];

    if (!touched) {
      return null;
    }

    return error;
  };

  const handleAdd = () => {
    formik.setFieldValue("subGoals", [...subGoals, ""]);
  };

  const handleRemove = (index) => {
    formik.setFieldValue(
      "subGoals",
      subGoals.filter((title, itemIndex) => itemIndex !== index),
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {subGoals.map((title, index) => (
        <div key={index} className="flex items-end gap-2">
          <FormField
            id={`subGoal-${index}`}
            name={`subGoals.${index}`}
            label={GOAL_VERIFICATION_MESSAGES.SUB_GOAL_LABEL(index + 1)}
            value={title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={getError(index)}
            disabled={formik.isSubmitting}
            maxLength={GOAL_TITLE_MAX_LENGTH}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => handleRemove(index)}
            disabled={formik.isSubmitting || subGoals.length === 1}
            aria-label={GOAL_VERIFICATION_MESSAGES.REMOVE}
            className="h-12 rounded-band"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={handleAdd}
        disabled={formik.isSubmitting}
        className="h-10 w-fit rounded-band"
      >
        <Plus aria-hidden="true" />
        {GOAL_VERIFICATION_MESSAGES.ADD_SUB_GOAL}
      </Button>
    </div>
  );
};

const GoalFormDialog = ({ reviewId, goal, onClose, onSaved }) => {
  const isEditing = Boolean(goal);

  const handleSave = async (values) => {
    try {
      if (isEditing) {
        const updated = await updateGoal(goal.id, buildUpdateData(values));
        toast.success(GOAL_VERIFICATION_MESSAGES.GOAL_UPDATED);
        onSaved(updated);
      } else {
        const created = await createGoal(buildCreateData(reviewId, values));
        toast.success(GOAL_VERIFICATION_MESSAGES.GOAL_CREATED);
        onSaved(created);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: isEditing ? toFormValues(goal) : EMPTY_FORM,
    validationSchema: isEditing ? goalSchema : createGoalSchema,
    onSubmit: handleSave,
  });

  return (
    <Dialog open onOpenChange={formik.isSubmitting ? undefined : onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-card sm:max-w-lg">
        <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="text-lg">
              {isEditing ? GOAL_VERIFICATION_MESSAGES.EDIT_GOAL_TITLE : GOAL_VERIFICATION_MESSAGES.NEW_GOAL}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? GOAL_VERIFICATION_MESSAGES.EDIT_GOAL_DESCRIPTION
                : GOAL_VERIFICATION_MESSAGES.NEW_GOAL_DESCRIPTION}
            </DialogDescription>
          </DialogHeader>

          <FormField
            id="goalTitle"
            name="title"
            label={GOAL_VERIFICATION_MESSAGES.TITLE_LABEL}
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.title && formik.errors.title}
            disabled={formik.isSubmitting}
            maxLength={GOAL_TITLE_MAX_LENGTH}
          />
          <FormField
            id="goalDescription"
            name="description"
            label={GOAL_VERIFICATION_MESSAGES.DESCRIPTION_LABEL}
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.description && formik.errors.description}
            disabled={formik.isSubmitting}
            maxLength={GOAL_DESCRIPTION_MAX_LENGTH}
          />
          <FormField
            id="goalTargetDate"
            name="targetDate"
            type="date"
            label={GOAL_VERIFICATION_MESSAGES.TARGET_DATE_LABEL}
            value={formik.values.targetDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.targetDate && formik.errors.targetDate}
            disabled={formik.isSubmitting}
          />

          {!isEditing && <SubGoalInputs formik={formik} />}

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={formik.isSubmitting}
              className="h-10 rounded-band"
            >
              {MANAGER_MESSAGES.CANCEL}
            </Button>
            <Button type="submit" disabled={formik.isSubmitting || !formik.dirty} className="h-10 rounded-band">
              {formik.isSubmitting && <Spinner className="size-4" />}
              {formik.isSubmitting ? GOAL_VERIFICATION_MESSAGES.SAVING : GOAL_VERIFICATION_MESSAGES.SAVE_GOAL}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default GoalFormDialog;
