import { useFormik } from "formik";
import { toast } from "sonner";

import AppLogo from "@/components/common/AppLogo";
import FormField from "@/components/common/FormField";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { LOGIN_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { loginSchema } from "@/schemas/auth.schema";
import { getErrorMessage } from "@/utils/api.util";

const LoginPage = () => {
  const { login } = useAuth();

  const handleLogin = async (values) => {
    try {
      const user = await login({ email: values.email.trim(), password: values.password });
      toast.success(LOGIN_MESSAGES.WELCOME(user.fullName));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: loginSchema,
    onSubmit: handleLogin,
  });

  return (
    <main className="flex min-h-svh items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-md rounded-card border bg-card p-8 shadow-sm">
        <AppLogo className="h-8" />

        <h1 className="mt-8 text-title">{LOGIN_MESSAGES.TITLE}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{LOGIN_MESSAGES.SUBTITLE}</p>

        <form noValidate onSubmit={formik.handleSubmit} className="mt-8 flex flex-col gap-5">
          <FormField
            id="email"
            name="email"
            type="email"
            label={LOGIN_MESSAGES.EMAIL_LABEL}
            placeholder={LOGIN_MESSAGES.EMAIL_PLACEHOLDER}
            autoComplete="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && formik.errors.email}
            disabled={formik.isSubmitting}
          />

          <FormField
            id="password"
            name="password"
            type="password"
            label={LOGIN_MESSAGES.PASSWORD_LABEL}
            placeholder={LOGIN_MESSAGES.PASSWORD_PLACEHOLDER}
            autoComplete="current-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && formik.errors.password}
            disabled={formik.isSubmitting}
          />

          <Button type="submit" disabled={formik.isSubmitting} className="mt-2 h-11 rounded-band">
            {formik.isSubmitting && <Spinner className="size-4" />}
            {formik.isSubmitting ? LOGIN_MESSAGES.SUBMITTING : LOGIN_MESSAGES.SUBMIT}
          </Button>
        </form>
      </div>
    </main>
  );
};

export default LoginPage;
