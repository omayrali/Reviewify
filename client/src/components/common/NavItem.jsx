import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const NavItem = ({ label, path, icon: Icon, isHome, onNavigate }) => {
  return (
    <NavLink
      to={path}
      end={isHome}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-10 items-center gap-3 rounded-band px-3 text-sm transition-colors",
          isActive
            ? "bg-white/[0.07] font-medium text-nav-active-text"
            : "text-nav-text/80 hover:bg-white/[0.04] hover:text-nav-active-text",
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-linear-to-b from-cycle-1 to-cycle-4 transition-opacity",
              isActive ? "opacity-100" : "opacity-0",
            )}
          />
          <Icon
            className={cn(
              "size-[18px] shrink-0 transition-colors",
              isActive ? "text-cycle-label" : "text-nav-text/70 group-hover:text-nav-active-text",
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
};

export default NavItem;
