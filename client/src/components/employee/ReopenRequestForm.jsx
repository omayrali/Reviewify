import { useFormik } from "formik";
import { toast } from "sonner";

import SectionCard from "@/components/common/SectionCard";
import Spinner from "@/components/common/Spinner";
import TextAreaField from "@/components/common/TextAreaField";
import { Button } from "@/components/ui/button";
import { REOPEN_PAGE_MESSAGES, REOPEN_REASON_MAX_LENGTH, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { reopenRequestSchema } from "@/schemas/reopen.schema";
import { createReopenRequest } from "@/services/reopen.service";
import { getErrorMessage } from "@/utils/api.util";

const ReopenRequestForm = ({ reviewId, onSent }) => {
  const handleSend = async ({ reason }) => {
    try {
      await createReopenRequest({ reviewId, reason: reason.trim() });
      toast.success(REOPEN_PAGE_MESSAGES.SENT);
      onSent();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { reason: "" },
    validationSchema: reopenRequestSchema,
    onSubmit: handleSend,
  });

  return (
    <SectionCard title={REOPEN_PAGE_MESSAGES.FORM_TITLE}>
      <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
        <TextAreaField
          id="reason"
          name="reason"
          label={REOPEN_PAGE_MESSAGES.REASON_LABEL}
          hint={REOPEN_PAGE_MESSAGES.REASON_HINT}
          value={formik.values.reason}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.reason && formik.errors.reason}
          disabled={formik.isSubmitting}
          maxLength={REOPEN_REASON_MAX_LENGTH}
          counterText={SELF_ASSESSMENT_MESSAGES.CHARACTER_COUNT(formik.values.reason.length, REOPEN_REASON_MAX_LENGTH)}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={formik.isSubmitting} className="h-10 rounded-band">
            {formik.isSubmitting && <Spinner className="size-4" />}
            {formik.isSubmitting ? REOPEN_PAGE_MESSAGES.SENDING : REOPEN_PAGE_MESSAGES.SEND}
          </Button>
        </div>
      </form>
    </SectionCard>
  );
};

export default ReopenRequestForm;
