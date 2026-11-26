import { UploadCloud } from "lucide-react";
import { useId, useRef, useState } from "react";

import { EVIDENCE_ACCEPT, EVIDENCE_MAX_FILES, EVIDENCE_MAX_SIZE_MB, EVIDENCE_UI_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";

const EvidenceDropzone = ({ onFiles, disabled }) => {
  const inputId = useId();
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      onFiles([...event.dataTransfer.files]);
    }
  };

  const handleInputChange = (event) => {
    onFiles([...event.target.files]);
    event.target.value = "";
  };

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center rounded-card border-2 border-dashed px-6 py-9 text-center transition-colors",
        "has-focus-visible:ring-4 has-focus-visible:ring-primary/20",
        isDragging ? "border-primary bg-secondary" : "border-border bg-band/40 hover:border-primary/40 hover:bg-secondary/40",
        disabled && "cursor-wait opacity-60",
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={EVIDENCE_ACCEPT}
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
      />
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-[14px] transition-colors",
          isDragging ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
        )}
      >
        <UploadCloud className="size-6" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="mt-4 text-[15px] text-foreground">
        {isDragging ? (
          <span className="font-semibold">{EVIDENCE_UI_MESSAGES.DROP_ACTIVE}</span>
        ) : (
          <>
            {EVIDENCE_UI_MESSAGES.DROP_TITLE}{" "}
            <span className="font-semibold text-primary underline-offset-2 hover:underline">
              {EVIDENCE_UI_MESSAGES.BROWSE}
            </span>
          </>
        )}
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {EVIDENCE_UI_MESSAGES.HINT(EVIDENCE_MAX_SIZE_MB, EVIDENCE_MAX_FILES)}
      </p>
    </label>
  );
};

export default EvidenceDropzone;
