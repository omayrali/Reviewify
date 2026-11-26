import { LockKeyhole } from "lucide-react";

import { SELF_ASSESSMENT_MESSAGES } from "@/constants";

const SectionBand = ({ title, hint, isLocked }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-band bg-band px-4 py-3">
      <h2 className="text-band font-semibold text-muted-foreground uppercase">{title}</h2>
      {isLocked ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-border">
          <LockKeyhole className="size-3" strokeWidth={2.25} aria-hidden="true" />
          {SELF_ASSESSMENT_MESSAGES.READ_ONLY}
        </span>
      ) : (
        hint && <p className="text-[13px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
};

export default SectionBand;
