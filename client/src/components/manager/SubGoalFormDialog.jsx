import { useFormik } from "formik";
import { toast } from "sonner";

import FormField from "@/components/common/FormField";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GOAL_TITLE_MAX_LENGTH, GOAL_VERIFICATION_MESSAGES } from "@/constants";
import { subGoalSchema } from "@/schemas/goal.schema";
import { addSubGoal, updateSubGoal } from "@/services/goal.service";
import { getErrorMessage } from "@/utils/api.util";

const SubGoalFormDialog = ({ goalId, subGoal, onClose, onSaved }) => {
  const isEditing = Boolean(subGoal);

  const handleSave = async (values) => {
    const title = values.title.trim();

    try {
      if (isEditing) {
        const goal = await updateSubGoal(goalId, subGoal.id, { title });
        toast.success(GOAL_VERIFICATION_MESSAGES.SUB_GOAL_UPDATED);
        onSaved(goal);
      } else {
        const goal = await addSubGoal(goalId, { title });
        toast.success(GOAL_VERIFICATION_MESSAGES.SUB_GOAL_ADDED);
        onSaved(goal);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { title: isEditing ? subGoal.title : "" },
    validationSchema: subGoalSchema,
    onSubmit: handleSave,
  });

  return (
    <Dialog open onOpenChange={formik.isSubmitting ? undefined : onClose}>
      <DialogContent className="rounded-card sm:max-w-md">
        <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="text-lg">
              {isEditing ? GOAL_VERIFICATION_MESSAGES.RENAME_SUB_GOAL_TITLE : GOAL_VERIFICATION_MESSAGES.ADD_SUB_GOAL_TITLE}
            </DialogTitle>
          </DialogHeader>

          <FormField
            id="subGoalTitle"
            name="title"
            label={GOAL_VERIFICATION_MESSAGES.SUB_GOAL_TITLE_LABEL}
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.title && formik.errors.title}
            disabled={formik.isSubmitting}
            maxLength={GOAL_TITLE_MAX_LENGTH}
          />

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={formik.isSubmitting}
              className="h-10 rounded-band"
            >
              {GOAL_VERIFICATION_MESSAGES.CANCEL}
            </Button>
            <Button type="submit" disabled={formik.isSubmitting || !formik.dirty} className="h-10 rounded-band">
              {formik.isSubmitting && <Spinner className="size-4" />}
              {formik.isSubmitting ? GOAL_VERIFICATION_MESSAGES.SAVING_GOAL : GOAL_VERIFICATION_MESSAGES.SAVE_GOAL}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SubGoalFormDialog;
