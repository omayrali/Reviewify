import { Menu, PanelLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { APP_NAME, SHELL_MESSAGES } from "@/constants";

const MobileTopBar = ({ onOpenNav, onOpenPanel }) => {
  return (
    <header className="flex h-14 items-center gap-2 border-b bg-card px-3 lg:hidden">
      <Button variant="ghost" size="icon" onClick={onOpenNav} aria-label={SHELL_MESSAGES.OPEN_MENU}>
        <Menu strokeWidth={1.75} aria-hidden="true" />
      </Button>
      <span className="font-semibold">{APP_NAME}</span>
      {onOpenPanel && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenPanel}
          aria-label={SHELL_MESSAGES.OPEN_PANEL}
          className="ml-auto"
        >
          <PanelLeft strokeWidth={1.75} aria-hidden="true" />
        </Button>
      )}
    </header>
  );
};

export default MobileTopBar;
