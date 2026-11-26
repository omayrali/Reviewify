import { ERROR_MESSAGES, HTTP_STATUS } from "@/constants";

export const getResponseData = (response) => {
  return response.data.data;
};

export const getErrorMessage = (error) => {
  if (!error.response) {
    return ERROR_MESSAGES.NETWORK;
  }

  return error.response.data?.message ?? ERROR_MESSAGES.UNKNOWN;
};

export const isNotFoundError = (error) => {
  return error?.response?.status === HTTP_STATUS.NOT_FOUND;
};
