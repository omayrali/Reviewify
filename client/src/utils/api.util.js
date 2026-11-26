import { ERROR_MESSAGES } from "@/constants";

export const getResponseData = (response) => {
  return response.data.data;
};

export const getErrorMessage = (error) => {
  if (!error.response) {
    return ERROR_MESSAGES.NETWORK;
  }

  return error.response.data?.message ?? ERROR_MESSAGES.UNKNOWN;
};
