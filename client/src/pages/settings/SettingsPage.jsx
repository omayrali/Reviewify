import { useFormik } from "formik";
import { toast } from "sonner";

import FormField from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { CHANGE_PASSWORD_MESSAGES, PAGE_TITLES, SETTINGS_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { changePasswordSchema } from "@/schemas/auth.schema";
import { getErrorMessage } from "@/utils/api.util";

const EMPTY_FORM = { currentPassword: "", newPassword: "", confirmPassword: "" };

const ChangePasswordCard = () => {
  const { changePassword } = useAuth();

  const handleChangePassword = async (values) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success(CHANGE_PASSWORD_MESSAGES.CHANGED);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: EMPTY_FORM,
    validationSchema: changePasswordSchema,
    onSubmit: handleChangePassword,
  });

  const { values, touched, errors, isSubmitting } = formik;

  return (
    <SectionCard title={CHANGE_PASSWORD_MESSAGES.TITLE} className="max-w-lg">
      <p className="mb-5 text-sm text-muted-foreground">{CHANGE_PASSWORD_MESSAGES.HINT}</p>

      <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5">
        <FormField
          id="currentPassword"
          name="currentPassword"
          type="password"
          label={CHANGE_PASSWORD_MESSAGES.CURRENT_LABEL}
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={touched.currentPassword && errors.currentPassword}
          disabled={isSubmitting}
        />

        <FormField
          id="newPassword"
          name="newPassword"
          type="password"
          label={CHANGE_PASSWORD_MESSAGES.NEW_LABEL}
          placeholder={CHANGE_PASSWORD_MESSAGES.NEW_PLACEHOLDER}
          autoComplete="new-password"
          value={values.newPassword}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={touched.newPassword && errors.newPassword}
          disabled={isSubmitting}
        />

        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label={CHANGE_PASSWORD_MESSAGES.CONFIRM_LABEL}
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={touched.confirmPassword && errors.confirmPassword}
          disabled={isSubmitting}
        />

        <Button type="submit" disabled={isSubmitting} className="mt-2 h-10 self-start rounded-band">
          {isSubmitting && <Spinner className="size-4" />}
          {isSubmitting ? CHANGE_PASSWORD_MESSAGES.SUBMITTING : CHANGE_PASSWORD_MESSAGES.SUBMIT}
        </Button>
      </form>
    </SectionCard>
  );
};

const SettingsPage = () => {
  return (
    <div>
      <PageHeader title={PAGE_TITLES.SETTINGS} description={SETTINGS_MESSAGES.DESCRIPTION} />

      <div className="mt-8">
        <ChangePasswordCard />
      </div>
    </div>
  );
};

export default SettingsPage;
