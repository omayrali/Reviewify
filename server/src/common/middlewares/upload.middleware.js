import multer from "multer";

import { DOCUMENT_TYPES, IMAGE_TYPES, MB } from "../constants/index.js";
import { BadRequestException } from "../utils/errorHandler.util.js";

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
