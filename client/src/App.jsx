import { APP_NAME } from "@/constants";

const App = () => {
  return (
    <main className="flex min-h-svh items-center justify-center bg-page">
      <div className="rounded-card bg-card p-8 shadow-sm">
        <h1 className="text-title">{APP_NAME}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Theme tokens are ready.</p>
        <div className="mt-6 flex items-center gap-2">
          <span className="rounded-chip bg-chip-green px-2 py-1 text-xs text-chip-green-text">In progress</span>
          <span className="rounded-band bg-band px-3 py-2 text-band font-semibold uppercase text-muted-foreground">Goals</span>
          <span className="rounded-band bg-nav px-3 py-2 text-sm text-nav-text">Nav</span>
        </div>
      </div>
    </main>
  );
};

export default App;
