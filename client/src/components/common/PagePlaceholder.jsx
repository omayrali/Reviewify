import { Hammer } from "lucide-react";

import { PLACEHOLDER_MESSAGES } from "@/constants";

const PagePlaceholder = ({ title, owner }) => {
  return (
    <div>
      <h1 className="text-title">{title}</h1>
      <div className="mt-8 flex flex-col items-center rounded-card bg-band px-6 py-16 text-center">
        <Hammer className="size-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-4 font-semibold">{PLACEHOLDER_MESSAGES.TITLE}</p>
        <p className="mt-1 text-sm text-muted-foreground">{PLACEHOLDER_MESSAGES.OWNER(owner)}</p>
      </div>
    </div>
  );
};

export default PagePlaceholder;
