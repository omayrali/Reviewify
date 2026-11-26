import { ExternalLink, FileText, ImageIcon, Trash2 } from "lucide-react";

import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { EVIDENCE_UI_MESSAGES } from "@/constants";
import { formatFileSize, isImageFile } from "@/utils/file.util";

const EvidenceFileRow = ({ file, canDelete, isOpening, onOpen, onDelete }) => {
  const Icon = isImageFile(file.mimeType) ? ImageIcon : FileText;

  return (
    <li className="flex items-center gap-4 rounded-band border border-border/80 bg-card px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-band bg-secondary text-primary">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{file.fileName}</p>
        {file.sizeBytes && <p className="text-xs text-muted-foreground">{formatFileSize(file.sizeBytes)}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-1" role="group" aria-label={EVIDENCE_UI_MESSAGES.FILE_ACTIONS(file.fileName)}>
        <Button type="button" variant="ghost" size="sm" onClick={onOpen} disabled={isOpening} className="rounded-band">
          {isOpening ? <Spinner className="size-4" /> : <ExternalLink aria-hidden="true" />}
          {EVIDENCE_UI_MESSAGES.OPEN}
        </Button>
        {canDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            aria-label={`${EVIDENCE_UI_MESSAGES.DELETE} ${file.fileName}`}
            className="rounded-band text-muted-foreground hover:bg-chip-red hover:text-destructive"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  );
};

export default EvidenceFileRow;
