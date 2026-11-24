export const startOfTodayUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

export const toUtcDate = (date) => {
  return new Date(`${date}T00:00:00.000Z`);
};
