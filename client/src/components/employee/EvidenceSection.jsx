import { CircleAlert, Paperclip, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionBand from "@/components/common/SectionBand";
import { EVIDENCE_MAX_FILES, EVIDENCE_UI_MESSAGES } from "@/constants";
import { deleteEvidenceFile, getEvidenceLink, uploadEvidenceFiles } from "@/services/self-assessment.service";
import { getErrorMessage } from "@/utils/api.util";
import { splitEvidenceFiles } from "@/utils/file.util";

import EvidenceDropzone from "./EvidenceDropzone";
import EvidenceFileRow from "./EvidenceFileRow";

const UploadProgress = ({ count, progress }) => {
  return (
    <div role="status" className="rounded-band border border-primary/15 bg-secondary/50 px-4 py-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">
          {EVIDENCE_UI_MESSAGES.UPLOADING_COUNT(count)}
        </span>
        <span className="text-xs font-semibold text-primary tabular-nums">{Math.round(progress * 100)}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
};

const RejectedFiles = ({ reasons }) => {
  return (
    <div role="alert" className="rounded-band border border-destructive/20 bg-chip-red/50 px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <CircleAlert className="size-4 text-destructive" strokeWidth={2} aria-hidden="true" />
        {EVIDENCE_UI_MESSAGES.REJECTED_TITLE}
      </p>
      <ul className="mt-1.5 ml-6 list-disc space-y-0.5 text-[13px] text-muted-foreground">
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </div>
  );
};

const EvidenceSection = ({ reviewId, files, canEdit, onFilesChange }) => {
  const [upload, setUpload] = useState(null);
  const [rejected, setRejected] = useState([]);
  const [openingId, setOpeningId] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isFull = files.length >= EVIDENCE_MAX_FILES;

  const handleNewFiles = async (selectedFiles) => {
    const { accepted, rejected: rejectedReasons } = splitEvidenceFiles(selectedFiles, files.length);
    setRejected(rejectedReasons);

    if (accepted.length === 0) {
      return;
    }

    setUpload({ count: accepted.length, progress: 0 });

    try {
      const uploaded = await uploadEvidenceFiles(reviewId, accepted, (progress) => {
        setUpload({ count: accepted.length, progress });
      });
      onFilesChange([...files, ...uploaded]);
      toast.success(EVIDENCE_UI_MESSAGES.UPLOADED(uploaded.length));
    } catch (error) {
      toast.error(EVIDENCE_UI_MESSAGES.UPLOAD_FAILED, { description: getErrorMessage(error) });
    } finally {
      setUpload(null);
    }
  };

  const handleOpen = async (file) => {
    const newTab = window.open("", "_blank");
    setOpeningId(file.id);

    try {
      const url = await getEvidenceLink(reviewId, file.id);
      newTab.opener = null;
      newTab.location.href = url;
    } catch (error) {
      newTab.close();
      toast.error(EVIDENCE_UI_MESSAGES.OPEN_FAILED, { description: getErrorMessage(error) });
    } finally {
      setOpeningId(null);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);

    try {
      await deleteEvidenceFile(reviewId, fileToDelete.id);
      onFilesChange(files.filter((file) => file.id !== fileToDelete.id));
      toast.success(EVIDENCE_UI_MESSAGES.DELETED);
      setFileToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <SectionBand
        title={EVIDENCE_UI_MESSAGES.TITLE}
        hint={EVIDENCE_UI_MESSAGES.COUNT(files.length, EVIDENCE_MAX_FILES)}
        isLocked={!canEdit}
      />

      {canEdit && !isFull && <EvidenceDropzone onFiles={handleNewFiles} disabled={Boolean(upload)} />}

      {canEdit && isFull && (
        <p className="flex items-center gap-2 rounded-band bg-band/60 px-4 py-3 text-sm text-muted-foreground">
          <Paperclip className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {EVIDENCE_UI_MESSAGES.LIMIT_REACHED}
        </p>
      )}

      {upload && <UploadProgress count={upload.count} progress={upload.progress} />}
      {rejected.length > 0 && <RejectedFiles reasons={rejected} />}

      {files.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {files.map((file) => (
            <EvidenceFileRow
              key={file.id}
              file={file}
              canDelete={canEdit}
              isOpening={openingId === file.id}
              onOpen={() => handleOpen(file)}
              onDelete={() => setFileToDelete(file)}
            />
          ))}
        </ul>
      ) : (
        !canEdit && <p className="px-1 text-sm text-muted-foreground italic">{EVIDENCE_UI_MESSAGES.EMPTY_LOCKED}</p>
      )}

      <ConfirmDialog
        open={Boolean(fileToDelete)}
        onOpenChange={(isOpen) => !isOpen && setFileToDelete(null)}
        icon={Trash2}
        tone="red"
        title={EVIDENCE_UI_MESSAGES.CONFIRM_DELETE_TITLE}
        description={fileToDelete ? EVIDENCE_UI_MESSAGES.CONFIRM_DELETE_TEXT(fileToDelete.fileName) : ""}
        confirmLabel={EVIDENCE_UI_MESSAGES.CONFIRM_DELETE}
        busyLabel={EVIDENCE_UI_MESSAGES.DELETING}
        cancelLabel={EVIDENCE_UI_MESSAGES.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};

export default EvidenceSection;
