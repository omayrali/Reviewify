import { ERROR_MESSAGES, HTTP_STATUS, ROUTE_NOT_FOUND_PATTERN } from "@/constants";

export const getResponseData = (response) => {
  return response.data.data;
};

const isServerError = (response) => {
  return response.status >= HTTP_STATUS.INTERNAL_SERVER_ERROR;
};

const getUserFacingMessage = (response) => {
  const message = response.data?.message;

  if (typeof message !== "string" || ROUTE_NOT_FOUND_PATTERN.test(message)) {
    return null;
  }

  return message;
};

export const getErrorMessage = (error) => {
  const { response } = error;

  if (!response) {
    console.error(error);
    return ERROR_MESSAGES.NETWORK;
  }

  const userFacingMessage = isServerError(response) ? null : getUserFacingMessage(response);

  if (!userFacingMessage) {
    console.error(error);
    return ERROR_MESSAGES.SERVER;
  }

  return userFacingMessage;
};

export const isNotFoundError = (error) => {
  return error?.response?.status === HTTP_STATUS.NOT_FOUND && Boolean(getUserFacingMessage(error.response));
};
