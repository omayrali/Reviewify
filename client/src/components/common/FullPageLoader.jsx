import { LOADING_MESSAGES, LOGO_PATHS } from "@/constants";

import Spinner from "./Spinner";

const FullPageLoader = () => {
  return (
    <div role="status" className="flex min-h-svh flex-col items-center justify-center gap-5 bg-page">
      <div className="relative flex size-20 items-center justify-center">
        <Spinner className="absolute inset-0 size-20 text-primary" />
        <img src={LOGO_PATHS.ICON} alt="" className="size-10 rounded-band" />
      </div>
      <p className="text-sm text-muted-foreground">{LOADING_MESSAGES.SESSION}</p>
    </div>
  );
};

export default FullPageLoader;
