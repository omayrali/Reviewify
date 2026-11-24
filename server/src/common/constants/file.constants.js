export const MB = 1024 * 1024;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const MULTER_MESSAGES = Object.freeze({
  LIMIT_FILE_SIZE: "File is too large",
  LIMIT_FILE_COUNT: "Too many files",
  LIMIT_UNEXPECTED_FILE: "Unexpected file field",
  FILE_TYPE_NOT_ALLOWED: "File type is not allowed",
});

export const MULTER_FILE_TOO_LARGE_CODE = "LIMIT_FILE_SIZE";

export const EVIDENCE_MAX_FILES = 5;
export const EVIDENCE_MAX_SIZE_MB = 5;
export const EVIDENCE_FIELD_NAME = "files";
