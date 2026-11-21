import multer from "multer";

import { BadRequestException } from "../utils/errorHandler.util.js";

const MB = 1024 * 1024;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const cloudUpload = ({ maxSizeMB = 5, allowedMimeTypes }) => {
  const fileFilter = (_req, file, callback) => {
    if (allowedMimeTypes && !allowedMimeTypes.includes(file.mimetype)) {
      return callback(new BadRequestException("File type is not allowed"));
    }
    callback(null, true);
  };

  return multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: maxSizeMB * MB },
  });
};

export const uploadEvidence = cloudUpload({
  maxSizeMB: 5,
  allowedMimeTypes: [...DOCUMENT_TYPES, ...IMAGE_TYPES],
});
