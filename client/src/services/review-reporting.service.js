import { apiClient } from "@/utils/axios.util";

export const getPendingReviews = async (cycleId) => {
  const { data } = await apiClient.get("/review-reporting/manager-reviews/pending", {
    params: { cycleId },
  });

  return data.data;
};

export const getCompletionReport = async (cycleId) => {
  const { data } = await apiClient.get("/review-reporting/reports/completion", {
    params: { cycleId },
  });

  return data.data;
};