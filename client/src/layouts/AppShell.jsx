import { useState } from "react";
import { Outlet, useMatches } from "react-router-dom";

import HelpButton from "@/components/common/HelpButton";
import MobileTopBar from "@/components/common/MobileTopBar";
import SecondaryPanel from "@/components/common/SecondaryPanel";
import ShellHeader from "@/components/common/ShellHeader";
import SideNav from "@/components/common/SideNav";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SHELL_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";

const useRoutePanel = () => {
  const matches = useMatches();
  const matchWithPanel = matches.findLast((match) => match.handle?.panel);

  return matchWithPanel?.handle.panel ?? null;
};

const AppShell = () => {
  const { user, logout } = useAuth();
  const { role } = user;

  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const panel = useRoutePanel();
  const closeNav = () => setIsNavOpen(false);

  return (
    <div className="flex h-svh overflow-hidden bg-page">
      <aside className="hidden w-60 shrink-0 lg:block">
        <SideNav role={role} user={user} onLogout={logout} />
      </aside>

      {panel && (
        <aside className="hidden w-64 shrink-0 lg:block">
          <SecondaryPanel user={user}>
            {panel}
          </SecondaryPanel>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar
          onOpenNav={() => setIsNavOpen(true)}
          onOpenPanel={panel ? () => setIsPanelOpen(true) : null}
        />

        <main className="flex-1 overflow-y-auto p-3 lg:p-4">
          <div className="relative min-h-full rounded-card bg-card p-5 shadow-[0_1px_2px_rgb(10_10_42/0.04),0_8px_24px_-12px_rgb(10_10_42/0.08)] ring-1 ring-border/60 sm:p-8 lg:px-10">
            <ShellHeader role={role} />
            <Outlet />
          </div>
        </main>
      </div>

      <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
        <SheetContent side="left" className="w-60 border-none bg-nav p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">{SHELL_MESSAGES.MAIN_NAVIGATION}</SheetTitle>
          <SheetDescription className="sr-only">{SHELL_MESSAGES.MAIN_NAVIGATION}</SheetDescription>
          <SideNav role={role} user={user} onLogout={logout} onNavigate={closeNav} />
        </SheetContent>
      </Sheet>

      {panel && (
        <Sheet open={isPanelOpen} onOpenChange={setIsPanelOpen}>
          <SheetContent side="left" className="w-64 border-none bg-panel p-0">
            <SheetTitle className="sr-only">{SHELL_MESSAGES.SIDE_PANEL}</SheetTitle>
            <SheetDescription className="sr-only">{SHELL_MESSAGES.SIDE_PANEL}</SheetDescription>
            <SecondaryPanel user={user}>
              {panel}
            </SecondaryPanel>
          </SheetContent>
        </Sheet>
      )}

      <HelpButton />
    </div>
  );
};

export default AppShell;
