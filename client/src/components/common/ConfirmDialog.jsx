import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import Spinner from "./Spinner";

const ConfirmDialog = ({
  open,
  onOpenChange,
  icon: Icon,
  tone = "indigo",
  title,
  description,
  confirmLabel,
  busyLabel,
  cancelLabel,
  isBusy,
  onConfirm,
}) => {
  return (
    <Dialog open={open} onOpenChange={isBusy ? undefined : onOpenChange}>
      <DialogContent className="rounded-card sm:max-w-md">
        <DialogHeader>
          {Icon && (
            <span
              className={cn(
                "mb-2 flex size-11 items-center justify-center rounded-[12px]",
                tone === "red" ? "bg-chip-red text-destructive" : "bg-secondary text-primary",
              )}
            >
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
          )}
          <DialogTitle className="text-lg">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2 gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isBusy} className="h-10 rounded-band">
            {cancelLabel}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isBusy}
            className={cn("h-10 rounded-band", tone === "red" && "bg-destructive text-white hover:bg-destructive/90")}
          >
            {isBusy && <Spinner className="size-4" />}
            {isBusy ? busyLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
