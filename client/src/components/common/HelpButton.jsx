import { CircleHelp } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HELP_MESSAGES } from "@/constants";

const HelpButton = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="fixed right-8 bottom-8 z-40 flex h-9 items-center gap-1.5 rounded-full bg-success pr-3.5 pl-2.5 text-sm font-medium text-white shadow-[0_6px_16px_-6px_rgb(45_141_119/0.6)] transition-transform hover:-translate-y-0.5"
        >
          <CircleHelp className="size-4" strokeWidth={2} aria-hidden="true" />
          {HELP_MESSAGES.BUTTON}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{HELP_MESSAGES.TITLE}</DialogTitle>
          <DialogDescription>{HELP_MESSAGES.DESCRIPTION}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export default HelpButton;
