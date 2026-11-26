import { StatusCodes } from "http-status-codes";

import { EVIDENCE_MESSAGES, SELF_ASSESSMENT_MESSAGES } from "../../common/constants/index.js";
import { successRes } from "../../common/utils/response.util.js";
import * as selfAssessmentService from "./self-assessment.service.js";

export const getSelfAssessment = async (req, res) => {
  const selfAssessment = await selfAssessmentService.getSelfAssessment({
    user: req.user,
    reviewId: req.params.reviewId,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.FETCHED, data: { selfAssessment } });
};

export const getCurrentSelfAssessment = async (req, res) => {
  const selfAssessment = await selfAssessmentService.getCurrentSelfAssessment({ user: req.user });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.FETCHED, data: { selfAssessment } });
};

export const saveDraft = async (req, res) => {
  const selfAssessment = await selfAssessmentService.saveDraft({
    user: req.user,
    reviewId: req.params.reviewId,
    achievements: req.body.achievements,
    challenges: req.body.challenges,
    ratings: req.body.ratings,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.DRAFT_SAVED, data: { selfAssessment } });
};

export const submitSelfAssessment = async (req, res) => {
  const result = await selfAssessmentService.submitSelfAssessment({
    user: req.user,
    reviewId: req.params.reviewId,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.SUBMITTED, data: result });
};

export const uploadEvidence = async (req, res) => {
  const evidenceFiles = await selfAssessmentService.uploadEvidence({
    user: req.user,
    reviewId: req.params.reviewId,
    files: req.files,
  });

  successRes({ res, status: StatusCodes.CREATED, message: EVIDENCE_MESSAGES.UPLOADED, data: { evidenceFiles } });
};

export const getEvidenceLink = async (req, res) => {
  const result = await selfAssessmentService.getEvidenceLink({
    user: req.user,
    reviewId: req.params.reviewId,
    fileId: req.params.fileId,
  });

  successRes({ res, status: StatusCodes.OK, message: EVIDENCE_MESSAGES.LINK_CREATED, data: result });
};

export const deleteEvidence = async (req, res) => {
  await selfAssessmentService.deleteEvidence({
    user: req.user,
    reviewId: req.params.reviewId,
    fileId: req.params.fileId,
  });

  successRes({ res, status: StatusCodes.OK, message: EVIDENCE_MESSAGES.DELETED });
};
