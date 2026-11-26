import { Send } from "lucide-react";

import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SELF_ASSESSMENT_MESSAGES } from "@/constants";

const SubmitConfirmDialog = ({ open, onOpenChange, onConfirm, isSubmitting }) => {
  return (
    <Dialog open={open} onOpenChange={isSubmitting ? undefined : onOpenChange}>
      <DialogContent className="rounded-card sm:max-w-md">
        <DialogHeader>
          <span className="mb-2 flex size-11 items-center justify-center rounded-[12px] bg-secondary text-primary">
            <Send className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <DialogTitle className="text-lg">{SELF_ASSESSMENT_MESSAGES.CONFIRM_TITLE}</DialogTitle>
          <DialogDescription>{SELF_ASSESSMENT_MESSAGES.CONFIRM_TEXT}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2 gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="h-10 rounded-band"
          >
            {SELF_ASSESSMENT_MESSAGES.CONFIRM_CANCEL}
          </Button>
          <Button onClick={onConfirm} disabled={isSubmitting} className="h-10 rounded-band">
            {isSubmitting && <Spinner className="size-4" />}
            {isSubmitting ? SELF_ASSESSMENT_MESSAGES.SUBMITTING : SELF_ASSESSMENT_MESSAGES.CONFIRM_SUBMIT}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SubmitConfirmDialog;
