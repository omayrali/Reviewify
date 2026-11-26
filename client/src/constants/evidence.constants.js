export const EVIDENCE_MAX_FILES = 5;
export const EVIDENCE_MAX_SIZE_MB = 5;
export const EVIDENCE_MAX_SIZE_BYTES = EVIDENCE_MAX_SIZE_MB * 1024 * 1024;
export const EVIDENCE_FIELD_NAME = "files";

export const EVIDENCE_IMAGE_TYPES = Object.freeze(["image/jpeg", "image/png", "image/webp"]);

export const EVIDENCE_DOCUMENT_TYPES = Object.freeze([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const EVIDENCE_ALLOWED_TYPES = Object.freeze([...EVIDENCE_DOCUMENT_TYPES, ...EVIDENCE_IMAGE_TYPES]);

export const EVIDENCE_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp";
