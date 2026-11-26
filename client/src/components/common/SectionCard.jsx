import { cn } from "@/lib/utils";

const SectionCard = ({ title, action, children, className }) => {
  return (
    <section className={cn("rounded-card border border-border/80 bg-card p-6", className)}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="text-band font-semibold text-muted-foreground uppercase">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

export default SectionCard;
