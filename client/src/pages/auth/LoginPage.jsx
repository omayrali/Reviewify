import { useFormik } from "formik";
import { AlertCircle, ArrowRight, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import AppLogo from "@/components/common/AppLogo";
import FormField from "@/components/common/FormField";
import PasswordField from "@/components/common/PasswordField";
import ReviewCycleRing from "@/components/common/ReviewCycleRing";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { LOGIN_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { loginSchema } from "@/schemas/auth.schema";
import { getErrorMessage } from "@/utils/api.util";

const initialValues = { email: "", password: "" };

const CURRENT_YEAR = new Date().getFullYear();

const LoginPage = () => {
  const { login } = useAuth();
  const [loginError, setLoginError] = useState(null);

  const handleLogin = async (values) => {
    setLoginError(null);

    try {
      const user = await login({ email: values.email.trim(), password: values.password });
      toast.success(LOGIN_MESSAGES.WELCOME(user.fullName));
    } catch (error) {
      setLoginError(getErrorMessage(error));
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
    <main className="grid min-h-svh grid-cols-1 bg-page lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section className="bg-dot-grid relative hidden flex-col overflow-hidden bg-nav px-12 py-10 lg:flex xl:px-16">
        <AppLogo onDark className="h-8 self-start animate-in fade-in fill-mode-both animation-duration-500" />

        <div className="flex flex-1 items-center py-10">
          <ReviewCycleRing />
        </div>

        <div className="max-w-md animate-in fade-in slide-in-from-bottom-3 fill-mode-both delay-700 animation-duration-700">
          <p className="text-band font-semibold text-cycle-label uppercase">{LOGIN_MESSAGES.EYEBROW}</p>
          <h2 className="mt-3 text-[34px] leading-[1.15] font-semibold tracking-tight text-white">
            {LOGIN_MESSAGES.PANEL_TITLE}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-nav-text">{LOGIN_MESSAGES.PANEL_TEXT}</p>
        </div>
      </section>

      <section className="flex flex-col px-6 py-10 sm:px-12">
        <AppLogo className="h-8 self-start lg:hidden" />

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">
            <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500">
              <h1 className="text-[32px] leading-tight font-semibold tracking-tight">{LOGIN_MESSAGES.TITLE}</h1>
              <p className="mt-2 text-[15px] text-muted-foreground">{LOGIN_MESSAGES.SUBTITLE}</p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="mt-8 flex gap-3 rounded-band border border-destructive/20 bg-destructive/5 px-4 py-3 animate-in fade-in slide-in-from-top-1"
              >
                <AlertCircle className="mt-0.5 size-[18px] shrink-0 text-destructive" strokeWidth={1.75} aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-foreground">{LOGIN_MESSAGES.FAILED}</p>
                  <p className="mt-0.5 text-muted-foreground">{loginError}</p>
                </div>
              </div>
            )}

            <form
              noValidate
              onSubmit={formik.handleSubmit}
              className="mt-8 flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-150 animation-duration-500"
            >
              <fieldset disabled={formik.isSubmitting} className="flex flex-col gap-5">
                <FormField
                  id="email"
                  name="email"
                  type="email"
                  icon={Mail}
                  label={LOGIN_MESSAGES.EMAIL_LABEL}
                  placeholder={LOGIN_MESSAGES.EMAIL_PLACEHOLDER}
                  autoComplete="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={getFieldError("email")}
                />

                <PasswordField
                  id="password"
                  name="password"
                  label={LOGIN_MESSAGES.PASSWORD_LABEL}
                  placeholder={LOGIN_MESSAGES.PASSWORD_PLACEHOLDER}
                  autoComplete="current-password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={getFieldError("password")}
                />
              </fieldset>

              <Button
                type="submit"
                size="lg"
                disabled={formik.isSubmitting}
                className="group mt-2 h-12 rounded-band text-[15px] font-semibold shadow-sm shadow-primary/25"
              >
                {formik.isSubmitting ? (
                  <>
                    <Spinner className="size-[18px]" />
                    {LOGIN_MESSAGES.SUBMITTING}
                  </>
                ) : (
                  <>
                    {LOGIN_MESSAGES.SUBMIT}
                    <ArrowRight
                      className="size-[18px] transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground lg:text-left">{LOGIN_MESSAGES.FOOTER(CURRENT_YEAR)}</p>
      </section>
    </main>
  );
};

export default LoginPage;
