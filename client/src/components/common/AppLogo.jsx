import { APP_NAME, LOGO_PATHS } from "@/constants";
import { cn } from "@/lib/utils";

const AppLogo = ({ onDark = false, className }) => {
  const src = onDark ? LOGO_PATHS.LOGO_WHITE : LOGO_PATHS.LOGO;

  return <img src={src} alt={APP_NAME} className={cn("h-8 w-auto", className)} />;
};

export default AppLogo;
