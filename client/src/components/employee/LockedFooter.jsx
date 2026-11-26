import { LockKeyhole } from "lucide-react";

import { ASSESSMENT_STATE, SELF_ASSESSMENT_MESSAGES } from "@/constants";

const LockedFooter = ({ state }) => {
  const message =
    state === ASSESSMENT_STATE.SUBMITTED
      ? SELF_ASSESSMENT_MESSAGES.LOCKED_FOOTER_SUBMITTED
      : SELF_ASSESSMENT_MESSAGES.LOCKED_FOOTER_CLOSED;

  return (
    <p className="mt-10 flex items-center justify-center gap-2.5 border-t border-dashed border-border pt-6 text-sm text-muted-foreground">
      <LockKeyhole className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {message}
    </p>
  );
};

export default LockedFooter;
