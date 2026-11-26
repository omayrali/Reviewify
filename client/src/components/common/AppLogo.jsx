import { ClipboardCheck } from "lucide-react";

import { APP_NAME } from "@/constants";

const AppLogo = () => {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <span className="flex size-8 items-center justify-center rounded-band bg-primary text-primary-foreground">
        <ClipboardCheck className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold text-nav-active-text">{APP_NAME}</span>
    </div>
  );
};

export default AppLogo;
