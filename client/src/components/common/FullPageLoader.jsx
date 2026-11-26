import { LoaderCircle } from "lucide-react";

import { LOADING_MESSAGES } from "@/constants";

const FullPageLoader = () => {
  return (
    <div role="status" className="flex min-h-svh items-center justify-center bg-page">
      <LoaderCircle className="size-8 animate-spin text-primary" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">{LOADING_MESSAGES.SESSION}</span>
    </div>
  );
};

export default FullPageLoader;
