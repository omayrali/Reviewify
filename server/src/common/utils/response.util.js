export const successRes = ({ res, message, status, data }) => {
  const body =
    data !== undefined
      ? { statusCode: status, message, data }
      : { statusCode: status, message };
  res.status(status).json(body);
};

export const errorRes = ({ res, message, status, error }) => {
  const body =
    error !== undefined
      ? { statusCode: status, message, error }
      : { statusCode: status, message };
  res.status(status).json(body);
};
