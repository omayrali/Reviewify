import { useFormik } from "formik";
import { CircleAlert, LockKeyhole, Save, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import Spinner from "@/components/common/Spinner";
import TextAreaField from "@/components/common/TextAreaField";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_TEXT_MAX_LENGTH, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";
import { buildSelfAssessmentSubmitSchema, selfAssessmentDraftSchema } from "@/schemas/self-assessment.schema";
import { saveSelfAssessmentDraft, submitSelfAssessment } from "@/services/self-assessment.service";
import { getErrorMessage } from "@/utils/api.util";
import { toRatingsList, toRatingsMap } from "@/utils/review.util";

import LockedFooter from "./LockedFooter";
import RatingScale from "./RatingScale";
import ReadOnlyAnswer from "./ReadOnlyAnswer";
import ReadOnlyRating from "./ReadOnlyRating";
import SubmitConfirmDialog from "./SubmitConfirmDialog";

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

const getValidationMessages = (validationError) => {
  return validationError.inner.map((issue) => issue.message);
};

const hasSavedContent = (selfAssessment) => {
  return Boolean(selfAssessment.ratings.length || selfAssessment.achievements || selfAssessment.challenges);
};

const SectionBand = ({ title, hint, isLocked }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-band bg-band px-4 py-3">
      <h2 className="text-band font-semibold text-muted-foreground uppercase">{title}</h2>
      {isLocked ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-border">
          <LockKeyhole className="size-3" strokeWidth={2.25} aria-hidden="true" />
          {SELF_ASSESSMENT_MESSAGES.READ_ONLY}
        </span>
      ) : (
        hint && <p className="text-[13px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
};

const SaveStatus = ({ isDirty, hasSaved }) => {
  const label = isDirty
    ? SELF_ASSESSMENT_MESSAGES.UNSAVED
    : hasSaved
      ? SELF_ASSESSMENT_MESSAGES.SAVED_JUST_NOW
      : SELF_ASSESSMENT_MESSAGES.SAVED_NEVER;

  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", isDirty ? "bg-chip-orange-text" : hasSaved ? "bg-success" : "bg-track")}
      />
      {label}
    </p>
  );
};

const SelfAssessmentForm = ({ selfAssessment, state, onSaved, onSubmitted }) => {
  const { reviewId, criteria, canEdit } = selfAssessment;

  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [submitIssues, setSubmitIssues] = useState([]);

  const submitSchema = useMemo(() => buildSelfAssessmentSubmitSchema(criteria), [criteria]);

  const formik = useFormik({
    initialValues: toFormValues(selfAssessment),
    validationSchema: selfAssessmentDraftSchema,
    onSubmit: () => {},
  });

  const { values, errors, dirty, setFieldValue, resetForm } = formik;
  const isBusy = isSaving || isSubmitting;

  const saveDraft = async () => {
    const updated = await saveSelfAssessmentDraft(reviewId, toRequestBody(values));
    onSaved(updated);
    resetForm({ values: toFormValues(updated) });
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
    try {
      await submitSchema.validate(values, { abortEarly: false });
      setSubmitIssues([]);
      setIsConfirmOpen(true);
    } catch (validationError) {
      setSubmitIssues(getValidationMessages(validationError));
    }
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);

    try {
      await saveDraft();
      await submitSelfAssessment(reviewId);
      setIsConfirmOpen(false);
      toast.success(SELF_ASSESSMENT_MESSAGES.SUBMITTED_TOAST, {
        description: SELF_ASSESSMENT_MESSAGES.SUBMITTED_TOAST_TEXT,
      });
      onSubmitted();
    } catch (error) {
      setIsConfirmOpen(false);
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateRating = (criterionId, score) => {
    setFieldValue(`ratings.${criterionId}`, score);
    setSubmitIssues([]);
  };

  return (
    <form noValidate onSubmit={(event) => event.preventDefault()} className="mt-8">
      {submitIssues.length > 0 && (
        <div role="alert" className="mb-6 rounded-card border border-destructive/20 bg-chip-red/50 p-5">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <CircleAlert className="size-[18px] text-destructive" strokeWidth={2} aria-hidden="true" />
            {SELF_ASSESSMENT_MESSAGES.FIX_BEFORE_SUBMIT}
          </p>
          <ul className="mt-2 ml-7 list-disc space-y-1 text-sm text-muted-foreground">
            {submitIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      <fieldset disabled={!canEdit || isBusy} className="flex flex-col gap-10">
        <section className="flex flex-col gap-1">
          <SectionBand
            title={SELF_ASSESSMENT_MESSAGES.RATINGS_TITLE}
            hint={SELF_ASSESSMENT_MESSAGES.RATINGS_HINT}
            isLocked={!canEdit}
          />
          <ol>
            {criteria.map((criterion, index) => (
              <li
                key={criterion.id}
                className="flex flex-col gap-4 border-b border-border/70 px-4 py-5 last:border-b-0 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-baseline gap-4">
                  <span className="w-6 text-sm font-semibold text-muted-foreground/60 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-base font-semibold text-foreground">{criterion.name}</span>
                </div>
                <div className="pl-10 lg:pl-0">
                  {canEdit ? (
                    <RatingScale
                      name={`rating-${criterion.id}`}
                      label={criterion.name}
                      value={values.ratings[criterion.id]}
                      onChange={(score) => updateRating(criterion.id, score)}
                      disabled={isBusy}
                      hasError={submitIssues.length > 0}
                    />
                  ) : (
                    <ReadOnlyRating value={values.ratings[criterion.id]} />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-6">
          {canEdit ? (
            <>
              <TextAreaField
                id="achievements"
                name="achievements"
                label={SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_LABEL}
                hint={SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_HINT}
                value={values.achievements}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={errors.achievements}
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
                maxLength={ASSESSMENT_TEXT_MAX_LENGTH}
                counterText={SELF_ASSESSMENT_MESSAGES.CHARACTER_COUNT(values.challenges.length, ASSESSMENT_TEXT_MAX_LENGTH)}
              />
            </>
          ) : (
            <>
              <ReadOnlyAnswer label={SELF_ASSESSMENT_MESSAGES.ACHIEVEMENTS_LABEL} value={values.achievements} />
              <ReadOnlyAnswer label={SELF_ASSESSMENT_MESSAGES.CHALLENGES_LABEL} value={values.challenges} />
            </>
          )}
        </section>
      </fieldset>

      {canEdit && (
        <div className="sticky bottom-0 z-10 -mx-5 mt-10 -mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-card border-t border-border/80 bg-card/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:-mb-8 sm:px-8 lg:-mx-10 lg:px-10">
          <SaveStatus isDirty={dirty} hasSaved={hasSavedContent(selfAssessment)} />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isBusy || !dirty}
              className="h-10 rounded-band"
            >
              {isSaving ? <Spinner className="size-4" /> : <Save aria-hidden="true" />}
              {isSaving ? SELF_ASSESSMENT_MESSAGES.SAVING : SELF_ASSESSMENT_MESSAGES.SAVE_DRAFT}
            </Button>
            <Button type="button" onClick={handleSubmitClick} disabled={isBusy} className="h-10 rounded-band">
              <Send aria-hidden="true" />
              {SELF_ASSESSMENT_MESSAGES.SUBMIT}
            </Button>
          </div>
        </div>
      )}

      {!canEdit && <LockedFooter state={state} />}

      <SubmitConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={handleConfirmSubmit}
        isSubmitting={isSubmitting}
      />
    </form>
  );
};

export default SelfAssessmentForm;
