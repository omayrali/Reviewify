import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";

import { LOGIN_MESSAGES } from "@/constants";

import FormField from "./FormField";

const PasswordField = (props) => {
  const [isVisible, setIsVisible] = useState(false);
  const ToggleIcon = isVisible ? EyeOff : Eye;

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible((visible) => !visible)}
      aria-label={isVisible ? LOGIN_MESSAGES.HIDE_PASSWORD : LOGIN_MESSAGES.SHOW_PASSWORD}
      aria-pressed={isVisible}
      className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <ToggleIcon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );

  return (
    <FormField {...props} type={isVisible ? "text" : "password"} icon={LockKeyhole} trailing={toggleButton} />
  );
};

export default PasswordField;
