import { cn } from "@/lib/utils";
import { getInitials } from "@/utils/name.util";

const UserAvatar = ({ fullName, className }) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary",
        className,
      )}
    >
      {getInitials(fullName)}
    </span>
  );
};

export default UserAvatar;
