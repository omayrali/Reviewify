import multer from "multer";

import {
  DOCUMENT_TYPES,
  EVIDENCE_MAX_FILES,
  EVIDENCE_MAX_SIZE_MB,
  IMAGE_TYPES,
  MB,
  MULTER_MESSAGES,
} from "../constants/index.js";
import { BadRequestException } from "../utils/errorHandler.util.js";

export const cloudUpload = ({ maxSizeMB, maxFiles, allowedMimeTypes }) => {
  const fileFilter = (_req, file, callback) => {
    if (allowedMimeTypes && !allowedMimeTypes.includes(file.mimetype)) {
      return callback(new BadRequestException(MULTER_MESSAGES.FILE_TYPE_NOT_ALLOWED));
    }
    callback(null, true);
  };

  return multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: maxSizeMB * MB, files: maxFiles },
  });
};

export const uploadEvidence = cloudUpload({
  maxSizeMB: EVIDENCE_MAX_SIZE_MB,
  maxFiles: EVIDENCE_MAX_FILES,
  allowedMimeTypes: [...DOCUMENT_TYPES, ...IMAGE_TYPES],
});
