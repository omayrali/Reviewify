import { useFormik } from "formik";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import Spinner from "@/components/common/Spinner";
import TextAreaField from "@/components/common/TextAreaField";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_TEXT_MAX_LENGTH, RATING_LABELS, SCORE_VALUES, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { buildSelfAssessmentSubmitSchema, selfAssessmentDraftSchema } from "@/schemas/self-assessment.schema";
import { saveSelfAssessmentDraft, submitSelfAssessment } from "@/services/self-assessment.service";
import { getErrorMessage } from "@/utils/api.util";
import { toRatingsList, toRatingsMap } from "@/utils/review.util";

const toFormValues = (selfAssessment) => ({
  achievements: selfAssessment.achievements ?? "",
  challenges: selfAssessment.challenges ?? "",
  ratings: toRatingsMap(selfAssessment.ratings),
});

const toRequestBody = (values) => ({
  achievements: values.achievements,
  challenges: values.challenges,
  ratings: toRatingsList(values.ratings),
});

const SelfAssessmentForm = ({ selfAssessment, onSaved, onSubmitted }) => {
  const { reviewId, criteria, canEdit } = selfAssessment;

  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [submitIssues, setSubmitIssues] = useState([]);

  const formik = useFormik({
    initialValues: toFormValues(selfAssessment),
    validationSchema: selfAssessmentDraftSchema,
    onSubmit: () => {},
  });

  const { values, errors } = formik;
  const isBusy = isSaving || isSubmitting;

  const saveDraft = async () => {
    const updated = await saveSelfAssessmentDraft(reviewId, toRequestBody(values));
    onSaved(updated);
    formik.resetForm({ values: toFormValues(updated) });
  };

  const handleSaveDraft = async () => {
    const draftErrors = await formik.validateForm();

    if (Object.keys(draftErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      await saveDraft();
      toast.success(SELF_ASSESSMENT_MESSAGES.DRAFT_SAVED);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitClick = async () => {
    const submitSchema = buildSelfAssessmentSubmitSchema(criteria);

    try {
      await submitSchema.validate(values, { abortEarly: false });
      setSubmitIssues([]);
      setIsConfirmOpen(true);
    } catch (validationError) {
      setSubmitIssues(validationError.inner.map((issue) => issue.message));
    }
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);

    try {
      await saveDraft();
      await submitSelfAssessment(reviewId);
      setIsConfirmOpen(false);
      toast.success(SELF_ASSESSMENT_MESSAGES.SUBMITTED_TOAST);
      onSubmitted();
    } catch (error) {
      setIsConfirmOpen(false);
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingChange = (criterionId, event) => {
    const score = event.target.value ? Number(event.target.value) : undefined;
    formik.setFieldValue(`ratings.${criterionId}`, score);
  };

  return (
    <form noValidate onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-6">
      <SectionCard title={SELF_ASSESSMENT_MESSAGES.RATINGS_TITLE}>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{SELF_ASSESSMENT_MESSAGES.CRITERION}</th>
              <th className="pb-3 font-medium">{SELF_ASSESSMENT_MESSAGES.YOUR_RATING}</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion) => (
              <tr key={criterion.id} className="border-t">
                <td className="py-3 font-medium text-foreground">{criterion.name}</td>
                <td className="py-3">
                  <select
                    value={values.ratings[criterion.id] ?? ""}
                    onChange={(event) => handleRatingChange(criterion.id, event)}
                    disabled={!canEdit || isBusy}
                    aria-label={SELF_ASSESSMENT_MESSAGES.RATING_LABEL(criterion.name)}
                    className="h-10 w-full max-w-64 rounded-band border border-input bg-card px-3 text-sm disabled:bg-band"
                  >
                    <option value="">{SELF_ASSESSMENT_MESSAGES.NOT_RATED}</option>
                    {SCORE_VALUES.map((score) => (
                      <option key={score} value={score}>
                        {SELF_ASSESSMENT_MESSAGES.RATING_OPTION(score, RATING_LABELS[score])}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>

      <SectionCard title={SELF_ASSESSMENT_MESSAGES.ANSWERS_TITLE}>
        <div className="flex flex-col gap-6">
          <TextAreaField
            id="achievements"
            name="achievements"
            label={SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_LABEL}
            hint={SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_HINT}
            value={values.achievements}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={errors.achievements}
            disabled={!canEdit || isBusy}
            maxLength={ASSESSMENT_TEXT_MAX_LENGTH}
            counterText={SELF_ASSESSMENT_MESSAGES.CHARACTER_COUNT(values.achievements.length, ASSESSMENT_TEXT_MAX_LENGTH)}
          />
          <TextAreaField
            id="challenges"
            name="challenges"
            label={SELF_ASSESSMENT_MESSAGES.CHALLENGES_LABEL}
            hint={SELF_ASSESSMENT_MESSAGES.CHALLENGES_HINT}
            value={values.challenges}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={errors.challenges}
            disabled={!canEdit || isBusy}
            maxLength={ASSESSMENT_TEXT_MAX_LENGTH}
            counterText={SELF_ASSESSMENT_MESSAGES.CHARACTER_COUNT(values.challenges.length, ASSESSMENT_TEXT_MAX_LENGTH)}
          />
        </div>
      </SectionCard>

      {submitIssues.length > 0 && (
        <div role="alert" className="rounded-card border border-destructive/20 bg-chip-red/50 p-5 text-sm">
          <p className="font-semibold text-foreground">{SELF_ASSESSMENT_MESSAGES.FIX_BEFORE_SUBMIT}</p>
          <ul className="mt-2 ml-5 list-disc text-muted-foreground">
            {submitIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {canEdit && (
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isBusy || !formik.dirty}
            className="h-10 rounded-band"
          >
            {isSaving && <Spinner className="size-4" />}
            {isSaving ? SELF_ASSESSMENT_MESSAGES.SAVING : SELF_ASSESSMENT_MESSAGES.SAVE_DRAFT}
          </Button>
          <Button type="button" onClick={handleSubmitClick} disabled={isBusy} className="h-10 rounded-band">
            {SELF_ASSESSMENT_MESSAGES.SUBMIT}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        icon={Send}
        title={SELF_ASSESSMENT_MESSAGES.CONFIRM_TITLE}
        description={SELF_ASSESSMENT_MESSAGES.CONFIRM_TEXT}
        confirmLabel={SELF_ASSESSMENT_MESSAGES.CONFIRM_SUBMIT}
        busyLabel={SELF_ASSESSMENT_MESSAGES.SUBMITTING}
        cancelLabel={SELF_ASSESSMENT_MESSAGES.CONFIRM_CANCEL}
        isBusy={isSubmitting}
        onConfirm={handleConfirmSubmit}
      />
    </form>
  );
};

export default SelfAssessmentForm;
