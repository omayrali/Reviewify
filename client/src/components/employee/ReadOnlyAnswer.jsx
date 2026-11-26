import { SELF_ASSESSMENT_MESSAGES } from "@/constants";

const ReadOnlyAnswer = ({ label, value }) => {
  const hasAnswer = Boolean(value?.trim());

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-[15px] font-semibold text-foreground">{label}</h3>
      <div className="bg-hatch rounded-band border border-border/70 bg-band/50 px-5 py-4">
        {hasAnswer ? (
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">{value}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">{SELF_ASSESSMENT_MESSAGES.NO_ANSWER}</p>
        )}
      </div>
    </div>
  );
};

export default ReadOnlyAnswer;
