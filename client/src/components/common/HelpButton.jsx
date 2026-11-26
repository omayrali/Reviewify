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
          className="fixed right-5 bottom-5 z-40 flex h-10 items-center gap-2 rounded-full bg-success px-4 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <CircleHelp className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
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
