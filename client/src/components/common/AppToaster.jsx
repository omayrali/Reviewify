import { Check, Info, TriangleAlert, X } from "lucide-react";
import { Toaster } from "sonner";

import { cn } from "@/lib/utils";

import Spinner from "./Spinner";

const TOAST_DURATION_MS = 4000;

const ToastIcon = ({ icon: Icon, className }) => {
  return (
    <span className={cn("flex size-8 items-center justify-center rounded-[10px] text-white shadow-sm", className)}>
      <Icon className="size-4" strokeWidth={2.5} aria-hidden="true" />
    </span>
  );
};

const toastIcons = {
  success: <ToastIcon icon={Check} className="bg-success shadow-success/30" />,
  error: <ToastIcon icon={X} className="bg-destructive shadow-destructive/30" />,
  warning: <ToastIcon icon={TriangleAlert} className="bg-chip-orange-text shadow-chip-orange-text/30" />,
  info: <ToastIcon icon={Info} className="bg-primary shadow-primary/30" />,
  loading: (
    <span className="flex size-8 items-center justify-center rounded-[10px] bg-secondary text-primary">
      <Spinner className="size-4" />
    </span>
  ),
  close: <X className="size-3.5" strokeWidth={2} aria-hidden="true" />,
};

const toastClassNames = {
  toast: cn(
    "group relative flex w-[min(calc(100vw-2rem),380px)] items-center gap-3 rounded-[14px] border p-3 pr-11",
    "border-border bg-card shadow-[0_12px_32px_-12px_rgb(10_10_42/0.25)]",
  ),
  icon: "flex shrink-0 self-start",
  content: "flex min-w-0 flex-col gap-0.5",
  title: "text-sm font-semibold text-foreground",
  description: "text-[13px] leading-snug text-muted-foreground",
  closeButton: cn(
    "absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md",
    "text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground",
  ),
  success: "border-success/20 bg-chip-green",
  error: "border-destructive/20 bg-chip-red",
  warning: "border-chip-orange-text/25 bg-chip-orange",
  info: "border-primary/15 bg-secondary",
};

const AppToaster = () => {
  return (
    <Toaster
      position="top-center"
      offset={20}
      duration={TOAST_DURATION_MS}
      closeButton
      icons={toastIcons}
      toastOptions={{ unstyled: true, classNames: toastClassNames }}
    />
  );
};

export default AppToaster;
