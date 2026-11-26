import {
  EVIDENCE_ALLOWED_TYPES,
  EVIDENCE_IMAGE_TYPES,
  EVIDENCE_MAX_FILES,
  EVIDENCE_MAX_SIZE_BYTES,
  EVIDENCE_MAX_SIZE_MB,
  EVIDENCE_UI_MESSAGES,
} from "@/constants";

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

export const formatFileSize = (bytes) => {
  if (bytes >= BYTES_PER_MB) {
    return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`;
};

export const isImageFile = (mimeType) => {
  return EVIDENCE_IMAGE_TYPES.includes(mimeType);
};

export const splitEvidenceFiles = (files, existingCount) => {
  const accepted = [];
  const rejected = [];

  for (const file of files) {
    if (!EVIDENCE_ALLOWED_TYPES.includes(file.type)) {
      rejected.push(EVIDENCE_UI_MESSAGES.WRONG_TYPE(file.name));
    } else if (file.size > EVIDENCE_MAX_SIZE_BYTES) {
      rejected.push(EVIDENCE_UI_MESSAGES.TOO_LARGE(file.name, EVIDENCE_MAX_SIZE_MB));
    } else if (existingCount + accepted.length >= EVIDENCE_MAX_FILES) {
      rejected.push(EVIDENCE_UI_MESSAGES.OVER_LIMIT(file.name, EVIDENCE_MAX_FILES));
    } else {
      accepted.push(file);
    }
  }

  return { accepted, rejected };
};
