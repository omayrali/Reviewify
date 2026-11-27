import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import SectionCard from "@/components/common/SectionCard";
import Spinner from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { EVIDENCE_ACCEPT, EVIDENCE_MAX_FILES, EVIDENCE_MAX_SIZE_MB, EVIDENCE_UI_MESSAGES } from "@/constants";
import { deleteEvidenceFile, getEvidenceLink, uploadEvidenceFiles } from "@/services/self-assessment.service";
import { getErrorMessage } from "@/utils/api.util";
import { formatFileSize, splitEvidenceFiles } from "@/utils/file.util";

const EvidenceSection = ({ reviewId, files, canEdit, onFilesChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const canAddMore = canEdit && files.length < EVIDENCE_MAX_FILES;

  const handleFileInput = async (event) => {
    const selectedFiles = [...event.target.files];
    event.target.value = "";

    const { accepted, rejected } = splitEvidenceFiles(selectedFiles, files.length);

    for (const reason of rejected) {
      toast.error(reason);
    }

    if (accepted.length === 0) {
      return;
    }

    setIsUploading(true);

    try {
      const uploaded = await uploadEvidenceFiles(reviewId, accepted);
      onFilesChange([...files, ...uploaded]);
      toast.success(EVIDENCE_UI_MESSAGES.UPLOADED(uploaded.length));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpen = async (file) => {
    try {
      const url = await getEvidenceLink(reviewId, file.id);
      window.open(url, "_blank", "noopener");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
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
    <SectionCard title={EVIDENCE_UI_MESSAGES.TITLE(files.length, EVIDENCE_MAX_FILES)}>
      {canAddMore && (
        <div className="mb-5">
          <input
            type="file"
            multiple
            accept={EVIDENCE_ACCEPT}
            onChange={handleFileInput}
            disabled={isUploading}
            className="block text-sm file:mr-3 file:rounded-band file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-sm file:font-medium"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {EVIDENCE_UI_MESSAGES.HINT(EVIDENCE_MAX_SIZE_MB, EVIDENCE_MAX_FILES)}
          </p>
          {isUploading && (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              {EVIDENCE_UI_MESSAGES.UPLOADING}
            </p>
          )}
        </div>
      )}

      {canEdit && !canAddMore && (
        <p className="mb-5 text-sm text-muted-foreground">{EVIDENCE_UI_MESSAGES.LIMIT_REACHED}</p>
      )}

      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">{EVIDENCE_UI_MESSAGES.EMPTY}</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{EVIDENCE_UI_MESSAGES.FILE}</th>
              <th className="pb-3 font-medium">{EVIDENCE_UI_MESSAGES.SIZE}</th>
              <th className="pb-3" />
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id} className="border-t">
                <td className="py-3 font-medium text-foreground">{file.fileName}</td>
                <td className="py-3">{file.sizeBytes ? formatFileSize(file.sizeBytes) : ""}</td>
                <td className="py-3">
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => handleOpen(file)}>
                      {EVIDENCE_UI_MESSAGES.OPEN}
                    </Button>
                    {canEdit && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setFileToDelete(file)}>
                        {EVIDENCE_UI_MESSAGES.DELETE}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog
        open={Boolean(fileToDelete)}
        onOpenChange={() => setFileToDelete(null)}
        icon={Trash2}
        tone="red"
        title={EVIDENCE_UI_MESSAGES.CONFIRM_DELETE_TITLE}
        description={fileToDelete ? EVIDENCE_UI_MESSAGES.CONFIRM_DELETE_TEXT(fileToDelete.fileName) : ""}
        confirmLabel={EVIDENCE_UI_MESSAGES.CONFIRM_DELETE}
        busyLabel={EVIDENCE_UI_MESSAGES.DELETING}
        cancelLabel={EVIDENCE_UI_MESSAGES.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleDelete}
      />
    </SectionCard>
  );
};

export default EvidenceSection;
