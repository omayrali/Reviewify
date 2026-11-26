import { useFormik } from "formik";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import AppLogo from "@/components/common/AppLogo";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { LOGIN_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { loginSchema } from "@/schemas/auth.schema";
import { getErrorMessage } from "@/utils/api.util";

const initialValues = { email: "", password: "" };

const LoginPage = () => {
  const { login } = useAuth();

  const handleLogin = async (values) => {
    try {
      const user = await login({ email: values.email.trim(), password: values.password });
      toast.success(LOGIN_MESSAGES.WELCOME(user.fullName));
    } catch (error) {
      toast.error(LOGIN_MESSAGES.FAILED, { description: getErrorMessage(error) });
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: handleLogin,
  });

  const getFieldError = (name) => {
    return formik.touched[name] ? formik.errors[name] : undefined;
  };

  return (
    <main className="flex min-h-svh items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-md rounded-card bg-card p-8 shadow-sm sm:p-10">
        <AppLogo className="h-9" />

        <h1 className="mt-8 text-title">{LOGIN_MESSAGES.TITLE}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{LOGIN_MESSAGES.SUBTITLE}</p>

        <form noValidate onSubmit={formik.handleSubmit} className="mt-8 flex flex-col gap-5">
          <FormField
            id="email"
            name="email"
            type="email"
            label={LOGIN_MESSAGES.EMAIL_LABEL}
            autoComplete="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={getFieldError("email")}
          />

          <FormField
            id="password"
            name="password"
            type="password"
            label={LOGIN_MESSAGES.PASSWORD_LABEL}
            autoComplete="current-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={getFieldError("password")}
          />

          <Button type="submit" size="lg" className="mt-2 h-11 rounded-band" disabled={formik.isSubmitting}>
            {formik.isSubmitting && <LoaderCircle className="animate-spin" aria-hidden="true" />}
            {formik.isSubmitting ? LOGIN_MESSAGES.SUBMITTING : LOGIN_MESSAGES.SUBMIT}
          </Button>
        </form>
      </div>
    </main>
  );
};

export default LoginPage;
