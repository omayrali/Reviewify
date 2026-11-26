import { useFormik } from "formik";
import { CircleAlert, LockKeyhole, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import SectionCard from "@/components/common/SectionCard";
import Spinner from "@/components/common/Spinner";
import TextAreaField from "@/components/common/TextAreaField";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_STATE, REOPEN_PAGE_MESSAGES, REOPEN_REASON_MAX_LENGTH, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { reopenRequestSchema } from "@/schemas/reopen.schema";
import { createReopenRequest } from "@/services/reopen.service";
import { getErrorMessage } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";

const getLockedReason = (selfAssessment, state) => {
  if (state === ASSESSMENT_STATE.SUBMITTED) {
    return REOPEN_PAGE_MESSAGES.LOCKED_SUBMITTED(formatShortDate(selfAssessment.submittedAt));
  }

  return REOPEN_PAGE_MESSAGES.LOCKED_DEADLINE(formatShortDate(selfAssessment.effectiveDeadline));
};

const ReopenRequestForm = ({ selfAssessment, state, onSent }) => {
  const [sendError, setSendError] = useState(null);

  const handleSend = async ({ reason }) => {
    setSendError(null);

    try {
      await createReopenRequest({ reviewId: selfAssessment.reviewId, reason: reason.trim() });
      toast.success(REOPEN_PAGE_MESSAGES.SENT, { description: REOPEN_PAGE_MESSAGES.SENT_TEXT });
      onSent();
    } catch (error) {
      setSendError(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { reason: "" },
    validationSchema: reopenRequestSchema,
    onSubmit: handleSend,
  });

  const { values, touched, errors, isSubmitting } = formik;

  return (
    <SectionCard>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-lg font-semibold text-foreground">{REOPEN_PAGE_MESSAGES.FORM_TITLE}</h2>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <LockKeyhole className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          {getLockedReason(selfAssessment, state)}
        </p>
      </div>

      {sendError && (
        <div
          role="alert"
          className="mt-5 flex gap-3 rounded-band border border-destructive/20 bg-destructive/5 px-4 py-3 animate-in fade-in"
        >
          <CircleAlert className="mt-0.5 size-[18px] shrink-0 text-destructive" strokeWidth={1.75} aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-foreground">{REOPEN_PAGE_MESSAGES.SEND_FAILED}</p>
            <p className="mt-0.5 text-muted-foreground">{sendError}</p>
          </div>
        </div>
      )}

      <form noValidate onSubmit={formik.handleSubmit} className="mt-6 flex flex-col gap-5">
        <TextAreaField
          id="reason"
          name="reason"
          label={REOPEN_PAGE_MESSAGES.REASON_LABEL}
          hint={REOPEN_PAGE_MESSAGES.REASON_HINT}
          placeholder={REOPEN_PAGE_MESSAGES.REASON_PLACEHOLDER}
          value={values.reason}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={touched.reason ? errors.reason : undefined}
          disabled={isSubmitting}
          maxLength={REOPEN_REASON_MAX_LENGTH}
          counterText={SELF_ASSESSMENT_MESSAGES.CHARACTER_COUNT(values.reason.length, REOPEN_REASON_MAX_LENGTH)}
          className="[&_textarea]:min-h-32"
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting} className="h-10 rounded-band">
            {isSubmitting ? <Spinner className="size-4" /> : <Send aria-hidden="true" />}
            {isSubmitting ? REOPEN_PAGE_MESSAGES.SENDING : REOPEN_PAGE_MESSAGES.SEND}
          </Button>
        </div>
      </form>
    </SectionCard>
  );
};

export default ReopenRequestForm;
